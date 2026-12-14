"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import type { ReactNode } from "react";
import type { Locale } from "@/i18n/config";
import { fill } from "@/i18n/config";
import type { Dict } from "@/i18n/en";
import type { Product } from "@/lib/catalogue";
import { formatNPR } from "@/lib/format";
import { Phone } from "@/components/ds/Phone";
import { Kicker, Select } from "@/components/ds/primitives";
import s from "./compare.module.css";

const fromPrice = (p: Product) => Math.min(...p.storage.map((x) => x.pricePaisa));

export function CompareView({ lang, t, products }: { lang: Locale; t: Dict; products: Product[] }) {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const find = (slug: string | null) => products.find((p) => p.slug === slug);
  const a = find(params.get("a")) ?? products[0];
  const b = (() => {
    const x = find(params.get("b"));
    return x && x.slug !== a.slug ? x : (products.find((p) => p.slug !== a.slug && p.room !== a.room) ?? products[1]);
  })();

  const set = (key: "a" | "b", slug: string) => {
    const next = new URLSearchParams(params.toString());
    next.set("a", key === "a" ? slug : a.slug);
    next.set("b", key === "b" ? slug : b.slug);
    router.replace(`${pathname}?${next}`, { scroll: false });
  };

  // True relative size: one scale for both, fitted to the taller phone.
  const pxPerMm = 1.5;
  const cmp = (x: number, y: number, higherIsBetter = true): [boolean, boolean] =>
    x === y ? [false, false] : higherIsBetter ? [x > y, y > x] : [x < y, y < x];

  const scoreRow = (label: string, k: keyof Product["scores"]): [string, ReactNode, ReactNode, [boolean, boolean]] => [
    label,
    fill(t.compare.score, { n: a.scores[k] }),
    fill(t.compare.score, { n: b.scores[k] }),
    cmp(a.scores[k], b.scores[k]),
  ];

  const rows: [string, ReactNode, ReactNode, [boolean, boolean]][] = [
    [t.compare.row.price, formatNPR(fromPrice(a)), formatNPR(fromPrice(b)), cmp(fromPrice(a), fromPrice(b), false)],
    [
      t.compare.row.size,
      `${a.dimensionsMm.h} × ${a.dimensionsMm.w} mm`,
      `${b.dimensionsMm.h} × ${b.dimensionsMm.w} mm`,
      [false, false],
    ],
    [t.compare.row.weight, `${a.weightG} g`, `${b.weightG} g`, cmp(a.weightG, b.weightG, false)],
    scoreRow(t.compare.row.camera, "camera"),
    scoreRow(t.compare.row.battery, "battery"),
    scoreRow(t.compare.row.compact, "compact"),
  ];
  // Then every specification either phone lists, in the first phone's order.
  const keys = [...new Set([...a.specs.map(([k]) => k), ...b.specs.map(([k]) => k)])];
  const spec = (p: Product, k: string) => p.specs.find(([x]) => x === k)?.[1] ?? "—";
  for (const k of keys) rows.push([k, spec(a, k), spec(b, k), [false, false]]);

  const col = (p: Product, which: "a" | "b") => (
    <div className={s.col}>
      <label className={s.pick}>
        <Kicker tone="muted">{which === "a" ? t.compare.pickA : t.compare.pickB}</Kicker>
        <Select value={p.slug} onChange={(e) => set(which, e.target.value)}>
          {products.map((o) => (
            <option key={o.slug} value={o.slug} disabled={o.slug === (which === "a" ? b.slug : a.slug)}>
              {o.name}
            </option>
          ))}
        </Select>
      </label>
      <Link href={`/${lang}/phones/${p.slug}`} className={s.object} aria-label={p.name}>
        <Phone slug={p.slug} finishId={p.finishes[0].id} kind={p.kind} finish={p.finishes[0].body} width={p.dimensionsMm.w * pxPerMm * (p.kind === "fold" ? 1.9 : 1)} sizes="240px" />
      </Link>
      <span className={s.name}>{p.name}</span>
    </div>
  );

  return (
    <div className={s.view}>
      <div className={s.pair}>
        {col(a, "a")}
        {col(b, "b")}
      </div>
      <table className={s.table}>
        <caption className="visually-hidden">
          {a.name} / {b.name}
        </caption>
        <thead>
          <tr>
            <th scope="col">
              <span className="visually-hidden">—</span>
            </th>
            <th scope="col">{a.shortName}</th>
            <th scope="col">{b.shortName}</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(([label, va, vb, [winA, winB]]) => (
            <tr key={label}>
              <th scope="row">{label}</th>
              <td data-win={winA}>{va}</td>
              <td data-win={winB}>{vb}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
