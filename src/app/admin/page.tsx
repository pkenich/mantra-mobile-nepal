import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { requireAdmin } from "@/lib/admin-auth";
import { counts } from "@/lib/admin-data";
import { listOrders } from "@/lib/orders";
import { Tag } from "@/components/ds/primitives";
import { npr, when } from "./fmt";
import s from "./admin.module.css";

const FILTERS = ["", "awaiting_payment", "reserved", "paid", "dispatched", "delivered", "expired", "cancelled", "refunded", "flagged"];
const tone = (st: string) => (st === "paid" || st === "dispatched" || st === "delivered" ? "ok" : st === "awaiting_payment" || st === "reserved" ? "warn" : "neutral");

async function Orders({ searchParams }: { searchParams: PageProps<"/admin">["searchParams"] }) {
  await connection();
  await requireAdmin();
  const sp = await searchParams;
  const status = typeof sp.status === "string" ? sp.status : "";
  const q = typeof sp.q === "string" ? sp.q : "";
  const orders = listOrders({ status: status || undefined, q: q || undefined });
  const c = counts();
  return (
    <>
      <div className={s.cards}>
        {[
          ["To pay", (c.byStatus.awaiting_payment ?? 0) + (c.byStatus.reserved ?? 0)],
          ["Paid, to send", c.byStatus.paid ?? 0],
          ["On the way", c.byStatus.dispatched ?? 0],
          ["Flagged", c.flagged],
          ["Payments to check", c.pendingPay],
        ].map(([k, v]) => (
          <div key={k} className={s.card}>
            <span className={s.muted}>{k}</span>
            <span className={s.cardN}>{v}</span>
          </div>
        ))}
      </div>
      <form className={s.row}>
        {status ? <input type="hidden" name="status" value={status} /> : null}
        <input className={s.inlineInput} style={{ width: 260 }} name="q" defaultValue={q} placeholder="Code, phone or name" aria-label="Search orders" />
        <button className={s.chip}>Search</button>
      </form>
      <nav className={s.chips} aria-label="Filter by status">
        {FILTERS.map((f) => (
          <Link key={f} className={s.chip} aria-current={f === status} href={f ? `/admin?status=${f}` : "/admin"}>
            {f ? f.replace("_", " ") : "all"}
          </Link>
        ))}
      </nav>
      <div className={s.tableWrap}>
        <table className={s.table}>
          <thead>
            <tr>
              <th>Order</th>
              <th>Placed</th>
              <th>Customer</th>
              <th>City</th>
              <th>Pay</th>
              <th>Status</th>
              <th className={s.right}>Total</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((o) => (
              <tr key={o.id}>
                <td className={s.mono}>
                  <Link href={`/admin/orders/${o.id}`}>{o.code}</Link> {o.flag ? <span className={s.flag}>⚑ {o.flag}</span> : null} {o.gift ? <span className={s.muted}>gift</span> : null}
                </td>
                <td className={s.mono}>{when(o.created_at)}</td>
                <td>
                  {o.name} <span className={`${s.mono} ${s.muted}`}>{o.phone}</span>
                </td>
                <td>{o.zone}</td>
                <td>{o.pay_method}</td>
                <td>
                  <Tag tone={tone(o.status)}>{o.status.replace("_", " ")}</Tag>
                </td>
                <td className={`${s.mono} ${s.right}`}>{npr(o.total_paisa)}</td>
              </tr>
            ))}
            {!orders.length ? (
              <tr>
                <td colSpan={7} className={s.muted}>
                  No orders.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </>
  );
}

export default function AdminHome({ searchParams }: PageProps<"/admin">) {
  return (
    <>
      <h1 className={s.h1}>Orders</h1>
      <Suspense fallback={<p className={s.muted}>Loading…</p>}>
        <Orders searchParams={searchParams} />
      </Suspense>
    </>
  );
}
