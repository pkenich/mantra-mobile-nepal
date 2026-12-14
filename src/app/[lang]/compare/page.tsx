import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { hasLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { allProducts } from "@/lib/catalogue";
import { Kicker } from "@/components/ds/primitives";
import { CompareView } from "./CompareView";
import s from "./compare.module.css";

export async function generateMetadata({ params }: PageProps<"/[lang]/compare">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const t = await getDictionary(lang);
  return { title: t.compare.metaTitle, alternates: { canonical: `/${lang}/compare` } };
}

export default async function ComparePage({ params }: PageProps<"/[lang]/compare">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const t = await getDictionary(lang);
  const products = allProducts();
  return (
    <section className={s.wrap} aria-labelledby="compare-title">
      <Kicker>{t.product.compare}</Kicker>
      <h1 id="compare-title" className={s.title}>
        {t.compare.title} <em>{t.compare.titleAccent}</em>
      </h1>
      <p className={s.line}>{t.compare.line}</p>
      {/* The pair comes from the URL, which is only known in the browser for this prerendered page. */}
      <Suspense fallback={<div className={s.fallback} />}>
        <CompareView lang={lang} t={t} products={products} />
      </Suspense>
    </section>
  );
}
