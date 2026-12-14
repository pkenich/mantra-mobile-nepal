import "server-only";
import { randomBytes } from "node:crypto";
import { getProduct, storageLabel } from "@/lib/catalogue";
import { getZone } from "@/lib/delivery";
import { getDb, logEvent, tx } from "@/lib/db";

/**
 * Orders and stock holds. All money is integer paisa, VAT included, priced here from the
 * catalogue: nothing the browser sends about prices is trusted.
 *
 * Status flow:
 *   awaiting_payment (connectIPS, 30 min hold) ─┬─> paid ─> dispatched ─> delivered
 *   reserved (pay later, 48 h hold) ────────────┘
 *   either ─> expired (hold lapsed) | cancelled (by us or the customer)
 *   paid ─> refunded
 */
export type OrderStatus = "awaiting_payment" | "reserved" | "paid" | "dispatched" | "delivered" | "expired" | "cancelled" | "refunded";
export type PayMethod = "connectips" | "later";

export const HOLD_MS: Record<PayMethod, number> = { connectips: 30 * 60_000, later: 48 * 3_600_000 };
export const MAX_UNITS = 5;

export type Order = {
  id: number;
  code: string;
  created_at: number;
  updated_at: number;
  status: OrderStatus;
  pay_method: PayMethod;
  lang: "en" | "ne";
  name: string;
  phone: string;
  email: string | null;
  zone: string;
  address: string;
  gift: number;
  gift_to_name: string | null;
  gift_to_phone: string | null;
  gift_message: string | null;
  hide_price: number;
  subtotal_paisa: number;
  delivery_paisa: number;
  total_paisa: number;
  hold_until: number | null;
  paid_txn_id: string | null;
  paid_at: number | null;
  flag: string | null;
  notes: string | null;
};
export type OrderLine = { id: number; order_id: number; slug: string; finish_id: string; gb: number; qty: number; unit_paisa: number; name: string; finish_name: string };

export type NewOrder = {
  lines: { slug: string; finishId: string; gb: number; qty: number }[];
  payMethod: PayMethod;
  lang: "en" | "ne";
  name: string;
  phone: string;
  email?: string;
  zone: string;
  address: string;
  gift?: { toName: string; toPhone: string; message: string; hidePrice: boolean };
};

export class OrderError extends Error {
  constructor(
    public code: "empty" | "unknown_item" | "too_many" | "out_of_stock" | "bad_zone" | "bad_contact",
    public detail?: string,
  ) {
    super(code);
  }
}

/** "MMN-7QK2-XD9F": unguessable, easy to read out on the phone (no 0/O, 1/I). */
function newCode(): string {
  const abc = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";
  const b = randomBytes(8);
  const s = Array.from(b, (x) => abc[x % abc.length]).join("");
  return `MMN-${s.slice(0, 4)}-${s.slice(4)}`;
}

export const normalisePhone = (p: string) => p.replace(/[^\d+]/g, "").replace(/^\+?977/, "");
const validPhone = (p: string) => /^9[678]\d{8}$/.test(normalisePhone(p)) || /^0\d{6,9}$/.test(normalisePhone(p));

export function createOrder(input: NewOrder): Order {
  const db = getDb();
  if (!input.lines.length) throw new OrderError("empty");
  const zone = getZone(input.zone);
  if (!zone) throw new OrderError("bad_zone");
  if (input.name.trim().length < 2 || !validPhone(input.phone) || input.address.trim().length < 6) throw new OrderError("bad_contact");
  if (input.gift && (input.gift.toName.trim().length < 2 || !validPhone(input.gift.toPhone))) throw new OrderError("bad_contact", "gift");

  // Merge duplicate lines and price each from the catalogue.
  const merged = new Map<string, NewOrder["lines"][number]>();
  for (const l of input.lines) {
    const k = `${l.slug}|${l.finishId}|${l.gb}`;
    const prev = merged.get(k);
    merged.set(k, { ...l, qty: (prev?.qty ?? 0) + Math.max(0, Math.floor(l.qty)) });
  }
  const priced = [...merged.values()].map((l) => {
    const p = getProduct(l.slug);
    const f = p?.finishes.find((x) => x.id === l.finishId);
    const s = p?.storage.find((x) => x.gb === l.gb);
    if (!p || !f || !s || l.qty < 1) throw new OrderError("unknown_item", `${l.slug} ${l.finishId} ${l.gb}`);
    return { ...l, unit: s.pricePaisa, name: p.name, finishName: f.name };
  });
  if (priced.reduce((n, l) => n + l.qty, 0) > MAX_UNITS) throw new OrderError("too_many");

  const subtotal = priced.reduce((n, l) => n + l.unit * l.qty, 0);
  const delivery = zone.feePaisa;
  const now = Date.now();
  const status: OrderStatus = input.payMethod === "connectips" ? "awaiting_payment" : "reserved";

  return tx(db, () => {
    // Hold stock: fails (and rolls back) if any variant would go below zero available.
    const hold = db.prepare("UPDATE stock SET held = held + ? WHERE slug = ? AND finish_id = ? AND gb = ? AND on_hand - held >= ?");
    for (const l of priced) {
      const r = hold.run(l.qty, l.slug, l.finishId, l.gb, l.qty);
      if (r.changes !== 1) throw new OrderError("out_of_stock", `${l.name} · ${l.finishName} · ${storageLabel(l.gb)}`);
    }
    const code = newCode();
    const g = input.gift;
    const { lastInsertRowid } = db
      .prepare(
        `INSERT INTO orders (code, created_at, updated_at, status, pay_method, lang, name, phone, email, zone, address,
          gift, gift_to_name, gift_to_phone, gift_message, hide_price, subtotal_paisa, delivery_paisa, total_paisa, hold_until)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      )
      .run(
        code, now, now, status, input.payMethod, input.lang, input.name.trim(), normalisePhone(input.phone), input.email?.trim() || null,
        zone.id, input.address.trim(), g ? 1 : 0, g?.toName.trim() ?? null, g ? normalisePhone(g.toPhone) : null,
        g?.message.trim().slice(0, 240) || null, g?.hidePrice ? 1 : 0, subtotal, delivery, subtotal + delivery, now + HOLD_MS[input.payMethod],
      );
    const id = Number(lastInsertRowid);
    const ins = db.prepare("INSERT INTO order_lines (order_id, slug, finish_id, gb, qty, unit_paisa, name, finish_name) VALUES (?, ?, ?, ?, ?, ?, ?, ?)");
    for (const l of priced) ins.run(id, l.slug, l.finishId, l.gb, l.qty, l.unit, l.name, l.finishName);
    logEvent(id, "created", { status, total: subtotal + delivery, pay: input.payMethod });
    return getOrderById(id)!;
  });
}

export const getOrderById = (id: number) => getDb().prepare("SELECT * FROM orders WHERE id = ?").get(id) as Order | undefined;
export const getOrderByCode = (code: string) =>
  getDb().prepare("SELECT * FROM orders WHERE code = ?").get(code.trim().toUpperCase()) as Order | undefined;
export const getLines = (orderId: number) => getDb().prepare("SELECT * FROM order_lines WHERE order_id = ? ORDER BY id").all(orderId) as OrderLine[];
export const getEvents = (orderId: number) =>
  getDb().prepare("SELECT * FROM events WHERE order_id = ? ORDER BY at DESC, id DESC").all(orderId) as {
    id: number;
    at: number;
    kind: string;
    detail: string | null;
  }[];

/** Order lookup for the public tracking form: code plus the phone number it was placed with. */
export function findOrderForCustomer(code: string, phone: string): Order | undefined {
  const o = getOrderByCode(code);
  if (!o) return undefined;
  const p = normalisePhone(phone);
  return o.phone === p || o.gift_to_phone === p ? o : undefined;
}

const HOLDING: OrderStatus[] = ["awaiting_payment", "reserved"];

/** Give held stock back. Only from a holding status; safe to call twice. */
export function releaseOrder(orderId: number, to: "expired" | "cancelled", why: string): boolean {
  const db = getDb();
  return tx(db, () => {
    const o = getOrderById(orderId);
    if (!o || !HOLDING.includes(o.status)) return false;
    const rel = db.prepare("UPDATE stock SET held = MAX(0, held - ?) WHERE slug = ? AND finish_id = ? AND gb = ?");
    for (const l of getLines(orderId)) rel.run(l.qty, l.slug, l.finish_id, l.gb);
    db.prepare("UPDATE orders SET status = ?, updated_at = ?, hold_until = NULL WHERE id = ?").run(to, Date.now(), orderId);
    logEvent(orderId, to, why);
    return true;
  });
}

/**
 * Mark an order paid. Called ONLY after connectIPS's validation API returned SUCCESS for this
 * TXNID and this amount (see payments.ts). Idempotent for the same TXNID.
 */
export function markPaid(orderId: number, txnId: string, amountPaisa: number): "paid" | "already" | "duplicate" | "amount_mismatch" | "late" {
  const db = getDb();
  return tx(db, () => {
    const o = getOrderById(orderId);
    if (!o) throw new Error(`order ${orderId} not found`);
    if (amountPaisa !== o.total_paisa) {
      db.prepare("UPDATE orders SET flag = 'amount_mismatch', updated_at = ? WHERE id = ?").run(Date.now(), orderId);
      logEvent(orderId, "flag", { flag: "amount_mismatch", txnId, amountPaisa, expected: o.total_paisa });
      return "amount_mismatch";
    }
    if (o.paid_txn_id === txnId) return "already";
    if (o.paid_txn_id) {
      // A second successful payment for an order already paid: refund it.
      db.prepare("UPDATE orders SET flag = 'duplicate_payment', updated_at = ? WHERE id = ?").run(Date.now(), orderId);
      logEvent(orderId, "flag", { flag: "duplicate_payment", txnId, firstTxn: o.paid_txn_id });
      return "duplicate";
    }
    const lines = getLines(orderId);
    let late = false;
    if (HOLDING.includes(o.status)) {
      // Turn the hold into a sale.
      const sell = db.prepare("UPDATE stock SET on_hand = on_hand - ?, held = MAX(0, held - ?) WHERE slug = ? AND finish_id = ? AND gb = ?");
      for (const l of lines) sell.run(l.qty, l.qty, l.slug, l.finish_id, l.gb);
    } else {
      // The hold had lapsed before the money arrived. Sell from free stock if there is any.
      const take = db.prepare("UPDATE stock SET on_hand = on_hand - ? WHERE slug = ? AND finish_id = ? AND gb = ? AND on_hand - held >= ?");
      for (const l of lines) if (take.run(l.qty, l.slug, l.finish_id, l.gb, l.qty).changes !== 1) late = true;
    }
    db.prepare("UPDATE orders SET status = 'paid', paid_txn_id = ?, paid_at = ?, hold_until = NULL, updated_at = ?, flag = ? WHERE id = ?").run(
      txnId,
      Date.now(),
      Date.now(),
      late ? "paid_without_stock" : o.flag,
      orderId,
    );
    logEvent(orderId, "paid", { txnId, amountPaisa });
    if (late) logEvent(orderId, "flag", { flag: "paid_without_stock", note: "Hold lapsed and stock was taken. Source a unit or refund." });
    return late ? "late" : "paid";
  });
}

export function setStatus(orderId: number, status: "dispatched" | "delivered" | "refunded", note?: string) {
  getDb().prepare("UPDATE orders SET status = ?, updated_at = ? WHERE id = ?").run(status, Date.now(), orderId);
  logEvent(orderId, status, note);
}

export function listOrders(filter: { status?: string; q?: string; limit?: number } = {}): Order[] {
  const where: string[] = [];
  const args: (string | number)[] = [];
  if (filter.status) {
    if (filter.status === "flagged") where.push("flag IS NOT NULL");
    else {
      where.push("status = ?");
      args.push(filter.status);
    }
  }
  if (filter.q) {
    where.push("(code LIKE ? OR phone LIKE ? OR name LIKE ?)");
    const q = `%${filter.q.trim()}%`;
    args.push(q.toUpperCase(), q, q);
  }
  return getDb()
    .prepare(`SELECT * FROM orders ${where.length ? `WHERE ${where.join(" AND ")}` : ""} ORDER BY created_at DESC LIMIT ?`)
    .all(...args, filter.limit ?? 200) as Order[];
}
