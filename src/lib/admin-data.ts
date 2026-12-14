import "server-only";
import { getProduct } from "@/lib/catalogue";
import { getDb, logEvent, tx } from "@/lib/db";
import type { Payment } from "@/lib/payments";

export type StockRow = { slug: string; finish_id: string; gb: number; on_hand: number; held: number };
export type ImeiRow = { imei: string; imei2: string | null; slug: string; finish_id: string; gb: number; status: string; mdms: string; order_id: number | null; added_at: number; order_code?: string | null };

export const listStock = () => getDb().prepare("SELECT * FROM stock ORDER BY slug, finish_id, gb").all() as StockRow[];

/** Set what's physically on the shelf. Held units can't be taken below what unpaid orders hold. */
export function setOnHand(slug: string, finishId: string, gb: number, onHand: number) {
  const db = getDb();
  return tx(db, () => {
    const row = db.prepare("SELECT * FROM stock WHERE slug = ? AND finish_id = ? AND gb = ?").get(slug, finishId, gb) as StockRow | undefined;
    if (!row) throw new Error("No such variant");
    const n = Math.max(row.held, Math.floor(onHand));
    db.prepare("UPDATE stock SET on_hand = ? WHERE slug = ? AND finish_id = ? AND gb = ?").run(n, slug, finishId, gb);
    logEvent(null, "stock_set", { slug, finishId, gb, from: row.on_hand, to: n });
    return n;
  });
}

/** 15 digits with a valid Luhn check digit. */
export function validImei(s: string): boolean {
  if (!/^\d{15}$/.test(s)) return false;
  let sum = 0;
  for (let i = 0; i < 15; i++) {
    let d = Number(s[14 - i]);
    if (i % 2 === 1) d = d * 2 > 9 ? d * 2 - 9 : d * 2;
    sum += d;
  }
  return sum % 10 === 0;
}

export function addImei(r: { imei: string; imei2?: string; slug: string; finishId: string; gb: number }) {
  const p = getProduct(r.slug);
  if (!p || !p.finishes.some((f) => f.id === r.finishId) || !p.storage.some((s) => s.gb === r.gb)) throw new Error("Unknown variant");
  if (!validImei(r.imei) || (r.imei2 && !validImei(r.imei2))) throw new Error("Not a valid IMEI (15 digits, Luhn check)");
  getDb()
    .prepare("INSERT INTO imeis (imei, imei2, slug, finish_id, gb, added_at) VALUES (?, ?, ?, ?, ?, ?)")
    .run(r.imei, r.imei2 || null, r.slug, r.finishId, r.gb, Date.now());
  logEvent(null, "imei_added", { imei: r.imei, slug: r.slug });
}

export const listImeis = (status?: string) =>
  getDb()
    .prepare(
      `SELECT i.*, o.code AS order_code FROM imeis i LEFT JOIN orders o ON o.id = i.order_id
       ${status ? "WHERE i.status = ?" : ""} ORDER BY i.added_at DESC LIMIT 500`,
    )
    .all(...(status ? [status] : [])) as ImeiRow[];

export const imeisForOrder = (orderId: number) => getDb().prepare("SELECT * FROM imeis WHERE order_id = ?").all(orderId) as ImeiRow[];

/** In-stock IMEIs that fit a line of an order. */
export const freeImeisFor = (slug: string, finishId: string, gb: number) =>
  getDb().prepare("SELECT * FROM imeis WHERE status = 'in_stock' AND slug = ? AND finish_id = ? AND gb = ? ORDER BY added_at").all(slug, finishId, gb) as ImeiRow[];

export function assignImei(imei: string, orderId: number) {
  const db = getDb();
  tx(db, () => {
    const r = db.prepare("UPDATE imeis SET status = 'assigned', order_id = ? WHERE imei = ? AND status = 'in_stock'").run(orderId, imei);
    if (r.changes !== 1) throw new Error("IMEI not available");
  });
  logEvent(orderId, "imei_assigned", imei);
}

export function unassignImei(imei: string) {
  const row = getDb().prepare("SELECT order_id FROM imeis WHERE imei = ?").get(imei) as { order_id: number | null } | undefined;
  getDb().prepare("UPDATE imeis SET status = 'in_stock', order_id = NULL WHERE imei = ? AND status = 'assigned'").run(imei);
  logEvent(row?.order_id ?? null, "imei_unassigned", imei);
}

export function setMdms(imei: string, registered: boolean) {
  getDb().prepare("UPDATE imeis SET mdms = ? WHERE imei = ?").run(registered ? "registered" : "pending", imei);
}

/** On dispatch, the order's IMEIs are sold. */
export function sellOrderImeis(orderId: number) {
  getDb().prepare("UPDATE imeis SET status = 'sold' WHERE order_id = ? AND status = 'assigned'").run(orderId);
}

export const listPayments = (status?: string) =>
  getDb()
    .prepare(
      `SELECT p.*, o.code AS order_code FROM payments p JOIN orders o ON o.id = p.order_id
       ${status ? "WHERE p.status = ?" : ""} ORDER BY p.created_at DESC LIMIT 300`,
    )
    .all(...(status ? [status] : [])) as (Payment & { order_code: string })[];

export const listReports = () =>
  getDb().prepare("SELECT * FROM recon_reports ORDER BY run_at DESC LIMIT 30").all() as {
    id: number;
    day: string;
    run_at: number;
    checked: number;
    mismatches: number;
    detail: string;
  }[];

export function counts() {
  const db = getDb();
  const byStatus = db.prepare("SELECT status, COUNT(*) AS n FROM orders GROUP BY status").all() as { status: string; n: number }[];
  const flagged = (db.prepare("SELECT COUNT(*) AS n FROM orders WHERE flag IS NOT NULL").get() as { n: number }).n;
  const pendingPay = (db.prepare("SELECT COUNT(*) AS n FROM payments WHERE status IN ('pending','error')").get() as { n: number }).n;
  return { byStatus: Object.fromEntries(byStatus.map((r) => [r.status, r.n])), flagged, pendingPay };
}
