import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { allProducts } from "@/lib/catalogue";
import { PageHead } from "@/components/shop/PageHead";
import s from "@/components/shop/page.module.css";
import { Quiz } from "./Quiz";

export async function generateMetadata({ params }: PageProps<"/[lang]/find-my-phone">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const t = await getDictionary(lang);
  return { title: t.quiz.metaTitle, description: t.quiz.line, alternates: { canonical: `/${lang}/find-my-phone` } };
}

export default async function FindMyPhonePage({ params }: PageProps<"/[lang]/find-my-phone">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const t = await getDictionary(lang);
  return (
    <section className={s.wrap} aria-labelledby="quiz-title">
      <PageHead id="quiz-title" kicker={t.nav.findMyPhone} title={t.quiz.title} accent={t.quiz.titleAccent} line={t.quiz.line} />
      <Quiz lang={lang} t={t} products={allProducts()} />
    </section>
  );
}
