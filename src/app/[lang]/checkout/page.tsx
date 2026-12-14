import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { allProducts } from "@/lib/catalogue";
import { maxTxnPaisa } from "@/lib/connectips/config";
import { PageHead } from "@/components/shop/PageHead";
import s from "@/components/shop/page.module.css";
import { CheckoutForm } from "./CheckoutForm";

export async function generateMetadata({ params }: PageProps<"/[lang]/checkout">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const t = await getDictionary(lang);
  return { title: t.checkout.metaTitle, robots: { index: false } };
}

export default async function CheckoutPage({ params }: PageProps<"/[lang]/checkout">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const t = await getDictionary(lang);
  return (
    <section className={s.wrap} aria-labelledby="checkout-title">
      <PageHead id="checkout-title" title={t.checkout.title} accent={t.checkout.titleAccent} />
      <CheckoutForm lang={lang} t={t} products={allProducts()} limitPaisa={maxTxnPaisa()} />
    </section>
  );
}
