import "server-only";
import { mkdirSync } from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import { allProducts } from "@/lib/catalogue";

/**
 * The shop's database: stock, orders, payments, IMEIs, events, reconciliation.
 *
 * SQLite (built into Node 22) in DATA_DIR, which must be on a persistent disk. Hosts with
 * no persistent disk (Vercel functions) need this module ported to Postgres; every query
 * lives in src/lib/db and src/lib/orders.ts / payments.ts, so that is a contained change.
 */

const SCHEMA = `
PRAGMA journal_mode = WAL;
PRAGMA foreign_keys = ON;
PRAGMA busy_timeout = 5000;

CREATE TABLE IF NOT EXISTS stock (
  slug TEXT NOT NULL,
  finish_id TEXT NOT NULL,
  gb INTEGER NOT NULL,
  on_hand INTEGER NOT NULL DEFAULT 0 CHECK (on_hand >= 0),
  held INTEGER NOT NULL DEFAULT 0 CHECK (held >= 0),
  PRIMARY KEY (slug, finish_id, gb)
);

CREATE TABLE IF NOT EXISTS orders (
  id INTEGER PRIMARY KEY,
  code TEXT NOT NULL UNIQUE,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL,
  status TEXT NOT NULL,
  pay_method TEXT NOT NULL,
  lang TEXT NOT NULL,
  name TEXT NOT NULL,
  phone TEXT NOT NULL,
  email TEXT,
  zone TEXT NOT NULL,
  address TEXT NOT NULL,
  gift INTEGER NOT NULL DEFAULT 0,
  gift_to_name TEXT,
  gift_to_phone TEXT,
  gift_message TEXT,
  hide_price INTEGER NOT NULL DEFAULT 0,
  subtotal_paisa INTEGER NOT NULL,
  delivery_paisa INTEGER NOT NULL,
  total_paisa INTEGER NOT NULL,
  hold_until INTEGER,
  paid_txn_id TEXT,
  paid_at INTEGER,
  flag TEXT,
  notes TEXT
);
CREATE INDEX IF NOT EXISTS orders_status ON orders (status, hold_until);

CREATE TABLE IF NOT EXISTS order_lines (
  id INTEGER PRIMARY KEY,
  order_id INTEGER NOT NULL REFERENCES orders (id),
  slug TEXT NOT NULL,
  finish_id TEXT NOT NULL,
  gb INTEGER NOT NULL,
  qty INTEGER NOT NULL CHECK (qty > 0),
  unit_paisa INTEGER NOT NULL,
  name TEXT NOT NULL,
  finish_name TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS payments (
  txn_id TEXT PRIMARY KEY,
  order_id INTEGER NOT NULL REFERENCES orders (id),
  amount_paisa INTEGER NOT NULL,
  created_at INTEGER NOT NULL,
  status TEXT NOT NULL,
  status_desc TEXT,
  returned TEXT,
  checks INTEGER NOT NULL DEFAULT 0,
  last_checked_at INTEGER,
  next_check_at INTEGER,
  raw TEXT
);
CREATE INDEX IF NOT EXISTS payments_due ON payments (status, next_check_at);
CREATE INDEX IF NOT EXISTS payments_order ON payments (order_id);

CREATE TABLE IF NOT EXISTS imeis (
  imei TEXT PRIMARY KEY,
  imei2 TEXT,
  slug TEXT NOT NULL,
  finish_id TEXT NOT NULL,
  gb INTEGER NOT NULL,
  status TEXT NOT NULL DEFAULT 'in_stock',
  mdms TEXT NOT NULL DEFAULT 'pending',
  order_id INTEGER REFERENCES orders (id),
  added_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS events (
  id INTEGER PRIMARY KEY,
  order_id INTEGER,
  at INTEGER NOT NULL,
  kind TEXT NOT NULL,
  detail TEXT
);
CREATE INDEX IF NOT EXISTS events_order ON events (order_id, at);

CREATE TABLE IF NOT EXISTS recon_reports (
  id INTEGER PRIMARY KEY,
  day TEXT NOT NULL,
  run_at INTEGER NOT NULL,
  checked INTEGER NOT NULL,
  mismatches INTEGER NOT NULL,
  detail TEXT NOT NULL
);
`;

let db: DatabaseSync | undefined;

export function getDb(): DatabaseSync {
  if (db) return db;
  const dir = path.resolve(/* turbopackIgnore: true */ process.cwd(), process.env.DATA_DIR ?? ".data");
  mkdirSync(dir, { recursive: true });
  db = new DatabaseSync(path.join(dir, "mantra.db"));
  db.exec(SCHEMA);
  seedStock(db);
  return db;
}

/** First run only: copy the catalogue's starting stock into the database. */
function seedStock(d: DatabaseSync) {
  const { n } = d.prepare("SELECT COUNT(*) AS n FROM stock").get() as { n: number };
  if (n > 0) return;
  const ins = d.prepare("INSERT OR IGNORE INTO stock (slug, finish_id, gb, on_hand) VALUES (?, ?, ?, ?)");
  tx(d, () => {
    for (const p of allProducts())
      for (const f of p.finishes) for (const s of p.storage) ins.run(p.slug, f.id, s.gb, p.stock[`${f.id}:${s.gb}`] ?? 0);
  });
}

/** Run fn in one transaction (IMMEDIATE, so concurrent checkouts can't both take the last phone). */
export function tx<T>(d: DatabaseSync, fn: () => T): T {
  d.exec("BEGIN IMMEDIATE");
  try {
    const out = fn();
    d.exec("COMMIT");
    return out;
  } catch (e) {
    d.exec("ROLLBACK");
    throw e;
  }
}

export function logEvent(orderId: number | null, kind: string, detail?: unknown) {
  getDb()
    .prepare("INSERT INTO events (order_id, at, kind, detail) VALUES (?, ?, ?, ?)")
    .run(orderId, Date.now(), kind, detail === undefined ? null : typeof detail === "string" ? detail : JSON.stringify(detail));
}

/** Available = on hand minus held for unpaid orders. Keyed `${finishId}:${gb}`. */
export function availableFor(slug: string): Record<string, number> {
  const rows = getDb().prepare("SELECT finish_id, gb, on_hand - held AS a FROM stock WHERE slug = ?").all(slug) as {
    finish_id: string;
    gb: number;
    a: number;
  }[];
  return Object.fromEntries(rows.map((r) => [`${r.finish_id}:${r.gb}`, Math.max(0, r.a)]));
}
