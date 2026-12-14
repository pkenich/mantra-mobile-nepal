import "server-only";
import { randomInt } from "node:crypto";
import { getDb, logEvent, tx } from "@/lib/db";
import { buildPaymentForm, getTxnDetail, validateTxn, type PaymentForm, type ValidationResult } from "@/lib/connectips/client";
import { maxTxnPaisa } from "@/lib/connectips/config";
import { getOrderById, markPaid, releaseOrder, type Order } from "@/lib/orders";

/**
 * connectIPS payments.
 *
 * Rules:
 *  - The server makes a fresh TXNID for every attempt and records it before the browser leaves.
 *  - An order becomes paid only when the validation API returns SUCCESS for the same TXNID and
 *    the same amount we recorded. The redirect back from the gateway is just a prompt to check.
 *  - While any attempt is unresolved, the order's stock stays held.
 *
 * Payment status:
 *   initiated  we sent the customer to the gateway
 *   pending    the gateway couldn't confirm yet (ERROR or no answer); we re-check on a backoff
 *   success    validation said SUCCESS for this TXNID and amount
 *   failed     validation said FAILED after the customer came back
 *   abandoned  the customer never came back and validation says it didn't go through
 *   error      still unresolved after a day of re-checks: needs a person
 */
export type PaymentStatus = "initiated" | "pending" | "success" | "failed" | "abandoned" | "error";
export type Payment = {
  txn_id: string;
  order_id: number;
  amount_paisa: number;
  created_at: number;
  status: PaymentStatus;
  status_desc: string | null;
  returned: string | null;
  checks: number;
  last_checked_at: number | null;
  next_check_at: number | null;
  raw: string | null;
};

const MIN = 60_000;
/** Re-check schedule after each unresolved check. */
const BACKOFF = [2, 5, 10, 20, 30, 60, 120, 240, 480, 720].map((m) => m * MIN);
/** Give up re-checking automatically after this long. */
const GIVE_UP_MS = 24 * 60 * MIN;
const IN_FLIGHT: PaymentStatus[] = ["initiated", "pending"];

export const paymentsFor = (orderId: number) =>
  getDb().prepare("SELECT * FROM payments WHERE order_id = ? ORDER BY created_at DESC").all(orderId) as Payment[];
export const getPayment = (txnId: string) => getDb().prepare("SELECT * FROM payments WHERE txn_id = ?").get(txnId) as Payment | undefined;

/** 20 characters, unique: MMN + yyMMddHHmmss (NPT) + 5 random digits. */
function newTxnId(): string {
  const p = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Kathmandu",
    year: "2-digit",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  }).formatToParts(new Date());
  const g = (t: string) => p.find((x) => x.type === t)!.value;
  return `MMN${g("year")}${g("month")}${g("day")}${g("hour")}${g("minute")}${g("second")}${String(randomInt(0, 100000)).padStart(5, "0")}`;
}

export type StartResult =
  | { ok: true; form: PaymentForm; txnId: string }
  | { ok: false; reason: "not_found" | "not_payable" | "expired" | "over_limit" | "already_paid" | "in_flight" };

/**
 * Start a connectIPS attempt for an order. Re-checks any earlier unresolved attempt first, so a
 * customer who paid but closed the tab isn't asked to pay twice.
 */
export async function startPayment(orderId: number, opts: { allowOverLimit?: boolean } = {}): Promise<StartResult> {
  let order = getOrderById(orderId);
  if (!order) return { ok: false, reason: "not_found" };

  for (const p of paymentsFor(orderId).filter((x) => IN_FLIGHT.includes(x.status))) await checkPayment(p.txn_id, "before_retry");
  order = getOrderById(orderId)!;
  if (order.status === "paid" || order.paid_txn_id) return { ok: false, reason: "already_paid" };
  if (paymentsFor(orderId).some((x) => x.status === "pending")) return { ok: false, reason: "in_flight" };
  if (order.status !== "awaiting_payment" && order.status !== "reserved") return { ok: false, reason: order.status === "expired" ? "expired" : "not_payable" };
  if (order.hold_until && order.hold_until < Date.now()) return { ok: false, reason: "expired" };
  if (order.total_paisa > maxTxnPaisa() && !opts.allowOverLimit) return { ok: false, reason: "over_limit" };

  const txnId = newTxnId();
  const db = getDb();
  tx(db, () => {
    db.prepare("INSERT INTO payments (txn_id, order_id, amount_paisa, created_at, status, next_check_at) VALUES (?, ?, ?, ?, 'initiated', ?)").run(
      txnId,
      orderId,
      order.total_paisa,
      Date.now(),
      Date.now() + 15 * MIN,
    );
    // Keep the phones held while the customer is at the bank.
    db.prepare("UPDATE orders SET hold_until = MAX(COALESCE(hold_until, 0), ?), updated_at = ? WHERE id = ?").run(Date.now() + 30 * MIN, Date.now(), orderId);
  });
  logEvent(orderId, "payment_started", { txnId, amount: order.total_paisa });

  const form = buildPaymentForm({
    txnId,
    amountPaisa: order.total_paisa,
    referenceId: order.code.replace(/-/g, ""),
    remarks: `Order ${order.code}`,
    particulars: `Mantra Mobile Nepal ${order.code}`,
  });
  return { ok: true, form, txnId };
}

/**
 * Ask connectIPS about one TXNID and act on the answer. Safe to call any number of times.
 * `why` is recorded: "success_return", "failure_return", "recheck", "before_retry", "admin".
 */
export async function checkPayment(txnId: string, why: string): Promise<Payment | undefined> {
  const p = getPayment(txnId);
  if (!p) return undefined;
  if (p.status === "success") {
    // Already settled; still let markPaid catch a lost update (idempotent).
    markPaid(p.order_id, p.txn_id, p.amount_paisa);
    return p;
  }

  const db = getDb();
  if (why === "success_return" || why === "failure_return") {
    db.prepare("UPDATE payments SET returned = ? WHERE txn_id = ?").run(why === "success_return" ? "success" : "failure", txnId);
  }

  const r = await validateTxn(txnId, p.amount_paisa);
  const now = Date.now();
  const checks = p.checks + 1;
  const matches = r.status === "SUCCESS" && (r.referenceId === undefined || r.referenceId === txnId) && (r.txnAmt === undefined || r.txnAmt === p.amount_paisa);

  let status: PaymentStatus;
  let next: number | null = null;
  if (matches) status = "success";
  else if (r.status === "SUCCESS") {
    // SUCCESS but for a different amount or reference: never mark paid; a person must look.
    status = "error";
    logEvent(p.order_id, "flag", { flag: "validation_mismatch", txnId, got: { ref: r.referenceId, amt: r.txnAmt }, expected: p.amount_paisa });
  } else if (r.status === "FAILED") {
    const returned = p.returned ?? (why === "failure_return" ? "failure" : why === "success_return" ? "success" : null);
    status = returned ? "failed" : now - p.created_at > 30 * MIN ? "abandoned" : "initiated";
    if (status === "initiated") next = now + BACKOFF[Math.min(checks - 1, BACKOFF.length - 1)];
  } else {
    // ERROR or no answer: money may be in flight. Keep holding and look again later.
    const gaveUp = now - p.created_at > GIVE_UP_MS;
    status = gaveUp ? "error" : "pending";
    next = gaveUp ? null : now + BACKOFF[Math.min(checks - 1, BACKOFF.length - 1)];
  }

  db.prepare("UPDATE payments SET status = ?, status_desc = ?, checks = ?, last_checked_at = ?, next_check_at = ?, raw = ? WHERE txn_id = ?").run(
    status,
    r.statusDesc.slice(0, 300),
    checks,
    now,
    next,
    JSON.stringify(r.raw ?? null).slice(0, 2000),
    txnId,
  );
  logEvent(p.order_id, "payment_checked", { txnId, why, gateway: r.status, desc: r.statusDesc, now: status });

  if (status === "success") {
    const out = markPaid(p.order_id, txnId, p.amount_paisa);
    logEvent(p.order_id, "payment_settled", { txnId, result: out });
  }
  if (status === "pending") {
    // Don't let the hold lapse while we're waiting on the bank.
    db.prepare("UPDATE orders SET hold_until = MAX(COALESCE(hold_until, 0), ?) WHERE id = ? AND status IN ('awaiting_payment','reserved')").run(next! + 5 * MIN, p.order_id);
  }
  return getPayment(txnId);
}

/** Every few minutes: re-check unresolved attempts that are due, then let lapsed holds go. */
export async function runDueChecks(now = Date.now()) {
  const due = getDb()
    .prepare("SELECT txn_id FROM payments WHERE status IN ('initiated','pending') AND next_check_at IS NOT NULL AND next_check_at <= ? ORDER BY next_check_at LIMIT 50")
    .all(now) as { txn_id: string }[];
  const checked: string[] = [];
  for (const { txn_id } of due) {
    await checkPayment(txn_id, "recheck");
    checked.push(txn_id);
  }
  const expired = expireHolds(now);
  return { checked, expired };
}

/** Release stock for holds that have lapsed with nothing in flight. */
export function expireHolds(now = Date.now()): string[] {
  const rows = getDb()
    .prepare(
      `SELECT o.id, o.code FROM orders o
       WHERE o.status IN ('awaiting_payment','reserved') AND o.hold_until IS NOT NULL AND o.hold_until < ?
         AND NOT EXISTS (SELECT 1 FROM payments p WHERE p.order_id = o.id AND p.status IN ('initiated','pending'))`,
    )
    .all(now) as { id: number; code: string }[];
  return rows.filter((r) => releaseOrder(r.id, "expired", "hold lapsed without payment")).map((r) => r.code);
}

/**
 * Daily reconciliation for one Nepal calendar day (yyyy-mm-dd): ask connectIPS about every
 * attempt made that day and compare with our records. Fixes what is safe to fix (a SUCCESS we
 * missed is settled through markPaid) and reports the rest.
 */
export async function reconcileDay(day: string) {
  const start = Date.parse(`${day}T00:00:00+05:45`);
  const end = start + 24 * 60 * MIN;
  const list = getDb().prepare("SELECT * FROM payments WHERE created_at >= ? AND created_at < ? ORDER BY created_at").all(start, end) as Payment[];
  const mismatches: { txnId: string; order: string; ours: PaymentStatus; theirs: ValidationResult["status"]; desc: string; action: string }[] = [];

  for (const p of list) {
    const r = await getTxnDetail(p.txn_id, p.amount_paisa);
    const order = getOrderById(p.order_id) as Order;
    const theirsPaid = r.status === "SUCCESS" && (r.txnAmt === undefined || r.txnAmt === p.amount_paisa);
    const oursPaid = p.status === "success";
    const odd = p.status === "error" || (r.status === "SUCCESS" && !theirsPaid);
    if (theirsPaid === oursPaid && r.status !== "NETWORK" && !odd) continue;
    let action = "review";
    if (theirsPaid && !oursPaid) {
      // Re-run the normal path: it validates again before marking paid.
      const after = await checkPayment(p.txn_id, "reconcile");
      action = after?.status === "success" ? "settled" : "review";
    } else if (r.status === "NETWORK") action = "retry tomorrow";
    mismatches.push({ txnId: p.txn_id, order: order.code, ours: p.status, theirs: r.status, desc: r.statusDesc, action });
  }

  getDb()
    .prepare("INSERT INTO recon_reports (day, run_at, checked, mismatches, detail) VALUES (?, ?, ?, ?, ?)")
    .run(day, Date.now(), list.length, mismatches.length, JSON.stringify(mismatches));
  logEvent(null, "reconciliation", { day, checked: list.length, mismatches: mismatches.length });
  return { day, checked: list.length, mismatches };
}

/** Yesterday's date in Nepal, yyyy-mm-dd. */
export function yesterdayNpt(now = new Date()): string {
  const d = new Date(now.getTime() - 24 * 60 * MIN);
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kathmandu" }).format(d);
}
