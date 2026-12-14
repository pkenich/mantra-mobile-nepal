import { connection } from "next/server";
import { Suspense } from "react";
import { requireAdmin } from "@/lib/admin-auth";
import { listStock } from "@/lib/admin-data";
import { getProduct, storageLabel } from "@/lib/catalogue";
import { setStockAction } from "../actions";
import s from "../admin.module.css";

async function Stock() {
  await connection();
  await requireAdmin();
  const rows = listStock();
  return (
    <div className={s.tableWrap}>
      <table className={s.table}>
        <thead>
          <tr>
            <th>Phone</th>
            <th>Finish</th>
            <th>Storage</th>
            <th className={s.right}>Held</th>
            <th className={s.right}>Available</th>
            <th>On the shelf</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => {
            const p = getProduct(r.slug);
            const f = p?.finishes.find((x) => x.id === r.finish_id);
            const avail = r.on_hand - r.held;
            return (
              <tr key={`${r.slug}:${r.finish_id}:${r.gb}`}>
                <td>{p?.name ?? r.slug}</td>
                <td>{f?.name ?? r.finish_id}</td>
                <td className={s.mono}>{storageLabel(r.gb)}</td>
                <td className={`${s.mono} ${s.right}`}>{r.held}</td>
                <td className={`${s.mono} ${s.right}`}>{avail <= 0 ? <span className={s.flag}>0</span> : avail}</td>
                <td>
                  <form action={setStockAction} className={s.row}>
                    <input type="hidden" name="slug" value={r.slug} />
                    <input type="hidden" name="finishId" value={r.finish_id} />
                    <input type="hidden" name="gb" value={r.gb} />
                    <input className={s.inlineInput} type="number" name="onHand" min={r.held} defaultValue={r.on_hand} aria-label={`On the shelf, ${p?.name} ${f?.name} ${storageLabel(r.gb)}`} />
                    <button className={s.chip}>Save</button>
                  </form>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

export default function StockPage() {
  return (
    <>
      <h1 className={s.h1}>Stock</h1>
      <p className={s.sub}>On the shelf includes phones held for unpaid orders. Available is what customers can buy now. It can&apos;t go below what is held.</p>
      <Suspense fallback={<p className={s.muted}>Loading…</p>}>
        <Stock />
      </Suspense>
    </>
  );
}
