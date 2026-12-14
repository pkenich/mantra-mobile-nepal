import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { requireAdmin } from "@/lib/admin-auth";
import { listImeis } from "@/lib/admin-data";
import { allProducts, getProduct, storageLabel } from "@/lib/catalogue";
import { mdmsAction } from "../actions";
import { when } from "../fmt";
import { AddImei } from "./AddImei";
import s from "../admin.module.css";

async function Imeis({ searchParams }: { searchParams: PageProps<"/admin/imei">["searchParams"] }) {
  await connection();
  await requireAdmin();
  const sp = await searchParams;
  const status = typeof sp.status === "string" ? sp.status : "";
  const rows = listImeis(status || undefined);
  const variants = allProducts().flatMap((p) =>
    p.finishes.flatMap((f) => p.storage.map((st) => ({ value: `${p.slug}|${f.id}|${st.gb}`, label: `${p.name} · ${f.name} · ${storageLabel(st.gb)}` }))),
  );
  return (
    <>
      <AddImei variants={variants} />
      <nav className={s.chips} aria-label="Filter">
        {["", "in_stock", "assigned", "sold"].map((f) => (
          <Link key={f} className={s.chip} aria-current={f === status} href={f ? `/admin/imei?status=${f}` : "/admin/imei"}>
            {f ? f.replace("_", " ") : "all"}
          </Link>
        ))}
      </nav>
      <div className={s.tableWrap}>
        <table className={s.table}>
          <thead>
            <tr>
              <th>IMEI 1</th>
              <th>IMEI 2</th>
              <th>Phone</th>
              <th>Status</th>
              <th>NTA MDMS</th>
              <th>Order</th>
              <th>Added</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => {
              const p = getProduct(r.slug);
              return (
                <tr key={r.imei}>
                  <td className={s.mono}>{r.imei}</td>
                  <td className={s.mono}>{r.imei2 ?? "—"}</td>
                  <td>
                    {p?.name} · {p?.finishes.find((f) => f.id === r.finish_id)?.name} · {storageLabel(r.gb)}
                  </td>
                  <td>{r.status.replace("_", " ")}</td>
                  <td>
                    <form action={mdmsAction}>
                      <input type="hidden" name="imei" value={r.imei} />
                      <input type="hidden" name="registered" value={r.mdms === "registered" ? "0" : "1"} />
                      <button className={s.chip}>{r.mdms === "registered" ? "registered ✓" : "pending, mark registered"}</button>
                    </form>
                  </td>
                  <td className={s.mono}>{r.order_id ? <Link href={`/admin/orders/${r.order_id}`}>{r.order_code}</Link> : "—"}</td>
                  <td className={s.mono}>{when(r.added_at)}</td>
                </tr>
              );
            })}
            {!rows.length ? (
              <tr>
                <td colSpan={7} className={s.muted}>
                  No IMEIs recorded yet.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </>
  );
}

export default function ImeiPage({ searchParams }: PageProps<"/admin/imei">) {
  return (
    <>
      <h1 className={s.h1}>IMEI</h1>
      <p className={s.sub}>Record each phone as it arrives. Assign it to a paid order from the order page; it is marked sold on dispatch.</p>
      <Suspense fallback={<p className={s.muted}>Loading…</p>}>
        <Imeis searchParams={searchParams} />
      </Suspense>
    </>
  );
}
