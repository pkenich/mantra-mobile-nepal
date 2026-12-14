import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { requireAdmin } from "@/lib/admin-auth";
import { freeImeisFor, imeisForOrder } from "@/lib/admin-data";
import { storageLabel } from "@/lib/catalogue";
import { getZone } from "@/lib/delivery";
import { getEvents, getLines, getOrderById } from "@/lib/orders";
import { paymentsFor } from "@/lib/payments";
import { Button, Tag } from "@/components/ds/primitives";
import { assignImeiAction, mdmsAction, noteAction, orderStatusAction, recheckAction, unassignImeiAction } from "../../actions";
import { npr, when } from "../../fmt";
import s from "../../admin.module.css";

async function Detail({ params }: { params: PageProps<"/admin/orders/[id]">["params"] }) {
  await connection();
  await requireAdmin();
  const id = Number((await params).id);
  const o = Number.isInteger(id) ? getOrderById(id) : undefined;
  if (!o) notFound();
  const lines = getLines(o.id);
  const pays = paymentsFor(o.id);
  const events = getEvents(o.id);
  const imeis = imeisForOrder(o.id);
  const zone = getZone(o.zone);
  const units = lines.reduce((n, l) => n + l.qty, 0);
  const statusBtn = (to: string, label: string, variant: "copper" | "outline" = "outline") => (
    <form action={orderStatusAction}>
      <input type="hidden" name="orderId" value={o.id} />
      <input type="hidden" name="to" value={to} />
      <Button variant={variant} className={s.small}>
        {label}
      </Button>
    </form>
  );

  return (
    <>
      <p className={s.sub}>
        <Link href="/admin">← Orders</Link>
      </p>
      <h1 className={`${s.h1} ${s.mono}`}>{o.code}</h1>
      <p className={s.sub}>
        <Tag tone={o.status === "paid" ? "ok" : "neutral"}>{o.status.replace("_", " ")}</Tag> · placed {when(o.created_at)} · {o.pay_method}
        {o.hold_until ? ` · held until ${when(o.hold_until)}` : ""} {o.flag ? <span className={s.flag}>⚑ {o.flag}</span> : null}
      </p>
      <div className={s.row}>
        {o.status === "paid" ? statusBtn("dispatched", `Mark dispatched${imeis.length < units ? " (IMEIs missing)" : ""}`, "copper") : null}
        {o.status === "dispatched" ? statusBtn("delivered", "Mark delivered", "copper") : null}
        {o.status === "awaiting_payment" || o.status === "reserved" ? statusBtn("cancel", "Cancel and release stock") : null}
        {["paid", "dispatched", "delivered"].includes(o.status) ? statusBtn("refunded", "Mark refunded") : null}
        <Link className={s.chip} href={`/${o.lang}/orders/${o.code}`}>
          Customer view ↗
        </Link>
      </div>

      <div className={s.grid2}>
        <div>
          <h2 className={s.h2}>Items</h2>
          <div className={s.tableWrap}>
            <table className={s.table}>
              <thead>
                <tr>
                  <th>Phone</th>
                  <th>Qty</th>
                  <th className={s.right}>Price</th>
                  <th>IMEI</th>
                </tr>
              </thead>
              <tbody>
                {lines.map((l) => {
                  const mine = imeis.filter((i) => i.slug === l.slug && i.finish_id === l.finish_id && i.gb === l.gb);
                  const free = mine.length < l.qty && o.status === "paid" ? freeImeisFor(l.slug, l.finish_id, l.gb) : [];
                  return (
                    <tr key={l.id}>
                      <td>
                        {l.name}
                        <br />
                        <span className={s.muted}>
                          {l.finish_name} · {storageLabel(l.gb)}
                        </span>
                      </td>
                      <td className={s.mono}>{l.qty}</td>
                      <td className={`${s.mono} ${s.right}`}>{npr(l.unit_paisa * l.qty)}</td>
                      <td>
                        {mine.map((i) => (
                          <div key={i.imei} className={s.row}>
                            <span className={s.mono}>{i.imei}</span>
                            <form action={mdmsAction}>
                              <input type="hidden" name="imei" value={i.imei} />
                              <input type="hidden" name="registered" value={i.mdms === "registered" ? "0" : "1"} />
                              <button className={s.chip}>MDMS: {i.mdms}</button>
                            </form>
                            {i.status === "assigned" ? (
                              <form action={unassignImeiAction}>
                                <input type="hidden" name="imei" value={i.imei} />
                                <button className={s.linkButton}>remove</button>
                              </form>
                            ) : null}
                          </div>
                        ))}
                        {free.length ? (
                          <form action={assignImeiAction} className={s.row}>
                            <input type="hidden" name="orderId" value={o.id} />
                            <select name="imei" className={s.inlineInput} style={{ width: 190 }} aria-label="IMEI to assign">
                              {free.map((i) => (
                                <option key={i.imei} value={i.imei}>
                                  {i.imei}
                                </option>
                              ))}
                            </select>
                            <button className={s.chip}>Assign</button>
                          </form>
                        ) : mine.length < l.qty && o.status === "paid" ? (
                          <span className={s.flag}>No IMEIs in stock for this variant</span>
                        ) : null}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <p className={`${s.sub} ${s.mono}`} style={{ marginTop: 12 }}>
            Subtotal {npr(o.subtotal_paisa)} · Delivery {npr(o.delivery_paisa)} · Total {npr(o.total_paisa)}
          </p>

          <h2 className={s.h2}>Payments</h2>
          <div className={s.tableWrap}>
            <table className={s.table}>
              <thead>
                <tr>
                  <th>TXNID</th>
                  <th>Started</th>
                  <th>Status</th>
                  <th>Gateway said</th>
                  <th>Checks</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {pays.map((p) => (
                  <tr key={p.txn_id}>
                    <td className={s.mono}>{p.txn_id}</td>
                    <td className={s.mono}>{when(p.created_at)}</td>
                    <td>
                      <Tag tone={p.status === "success" ? "ok" : p.status === "error" ? "error" : p.status === "pending" || p.status === "initiated" ? "warn" : "neutral"}>{p.status}</Tag>
                    </td>
                    <td className={s.muted}>{p.status_desc ?? "—"}</td>
                    <td className={s.mono}>
                      {p.checks} · last {when(p.last_checked_at)}
                    </td>
                    <td>
                      <form action={recheckAction}>
                        <input type="hidden" name="txnId" value={p.txn_id} />
                        <button className={s.chip}>Re-check with connectIPS</button>
                      </form>
                    </td>
                  </tr>
                ))}
                {!pays.length ? (
                  <tr>
                    <td colSpan={6} className={s.muted}>
                      No payment attempts.
                    </td>
                  </tr>
                ) : null}
              </tbody>
            </table>
          </div>
        </div>

        <div className={s.panel}>
          <strong>{o.name}</strong>
          <span className={s.mono}>{o.phone}</span>
          {o.email ? <span>{o.email}</span> : null}
          <span>
            {zone?.name ?? o.zone} · {o.address}
          </span>
          {o.gift ? (
            <>
              <strong>Gift for {o.gift_to_name}</strong>
              <span className={s.mono}>{o.gift_to_phone}</span>
              {o.gift_message ? <q>{o.gift_message}</q> : null}
              <span className={s.muted}>{o.hide_price ? "Price hidden on parcel and card" : "Price may show"}</span>
            </>
          ) : null}
          <form action={noteAction} className={s.row}>
            <input type="hidden" name="orderId" value={o.id} />
            <input name="note" className={s.inlineInput} style={{ flex: 1, minWidth: 160 }} placeholder="Add a note" aria-label="Note" />
            <button className={s.chip}>Add</button>
          </form>
          <h2 className={s.h2} style={{ marginTop: 8 }}>
            History
          </h2>
          <ol className={s.events}>
            {events.map((e) => (
              <li key={e.id}>
                <time>{when(e.at)}</time>
                <strong>{e.kind}</strong> {e.detail}
              </li>
            ))}
          </ol>
        </div>
      </div>
    </>
  );
}

export default function OrderDetail({ params }: PageProps<"/admin/orders/[id]">) {
  return (
    <Suspense fallback={<p className={s.muted}>Loading…</p>}>
      <Detail params={params} />
    </Suspense>
  );
}
