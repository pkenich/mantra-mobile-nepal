import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { requireAdmin } from "@/lib/admin-auth";
import { listStock } from "@/lib/admin-data";
import { allProducts, rooms, storageLabel } from "@/lib/catalogue";
import { phonePhoto } from "@/components/ds/Phone";
import { npr } from "../fmt";
import s from "../admin.module.css";

async function Products() {
  await connection();
  await requireAdmin();
  const stock = listStock();
  return (
    <div className={s.tableWrap}>
      <table className={s.table}>
        <thead>
          <tr>
            <th>Phone</th>
            <th>Room</th>
            <th>Prices (incl. VAT)</th>
            <th>Finishes</th>
            <th>Photos</th>
            <th className={s.right}>Available</th>
            <th>Warranty</th>
          </tr>
        </thead>
        <tbody>
          {allProducts().map((p) => {
            const avail = stock.filter((r) => r.slug === p.slug).reduce((n, r) => n + r.on_hand - r.held, 0);
            const photos = p.finishes.filter((f) => phonePhoto(p.slug, f.id)).length;
            return (
              <tr key={p.slug}>
                <td>
                  <Link href={`/en/phones/${p.slug}`}>{p.name}</Link>
                </td>
                <td>{rooms.find((r) => r.id === p.room)?.title}</td>
                <td className={s.mono}>{p.storage.map((x) => `${storageLabel(x.gb)} ${npr(x.pricePaisa)}`).join(" · ")}</td>
                <td>{p.finishes.map((f) => f.name).join(", ")}</td>
                <td className={s.mono}>{photos ? `${photos}/${p.finishes.length}` : <span className={s.flag}>drawn</span>}</td>
                <td className={`${s.mono} ${s.right}`}>{avail}</td>
                <td>
                  {p.warranty.months} mo · {p.warranty.provider}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

export default function ProductsPage() {
  return (
    <>
      <h1 className={s.h1}>Products</h1>
      <p className={s.sub}>
        The catalogue (names, prices, finishes, specs) is edited in <code>src/lib/catalogue/data.ts</code> and published with a deploy, so every price change is reviewed.
        Photos go in <code>public/phones</code>, then run <code>npm run images</code>. Stock is edited live on the Stock page.
      </p>
      <Suspense fallback={<p className={s.muted}>Loading…</p>}>
        <Products />
      </Suspense>
    </>
  );
}
