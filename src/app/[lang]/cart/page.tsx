import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { allProducts } from "@/lib/catalogue";
import { whatsapp } from "@/lib/site";
import { CartView } from "./CartView";
import s from "./cart.module.css";

export async function generateMetadata({ params }: PageProps<"/[lang]/cart">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const t = await getDictionary(lang);
  return { title: t.cart.metaTitle, robots: { index: false } };
}

export default async function CartPage({ params }: PageProps<"/[lang]/cart">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const t = await getDictionary(lang);
  return (
    <section className={s.wrap} aria-labelledby="cart-title">
      <h1 id="cart-title" className={s.title}>
        {t.cart.title} <em>{t.cart.titleAccent}</em>
      </h1>
      <CartView lang={lang} t={t} products={allProducts()} whatsappHref={whatsapp.href} />
    </section>
  );
}
