import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { hasLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { PageHead } from "@/components/shop/PageHead";
import s from "@/components/shop/page.module.css";
import { MissingNotice, TrackForm } from "./TrackForm";

export async function generateMetadata({ params }: PageProps<"/[lang]/orders/track">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const t = await getDictionary(lang);
  return { title: t.track.metaTitle, alternates: { canonical: `/${lang}/orders/track` } };
}

export default async function TrackPage({ params }: PageProps<"/[lang]/orders/track">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const t = await getDictionary(lang);
  return (
    <section className={s.wrap} aria-labelledby="track-title">
      <PageHead id="track-title" kicker={t.nav.track} title={t.track.title} accent={t.track.titleAccent} line={t.track.line} />
      <Suspense fallback={null}>
        <MissingNotice text={t.track.missing} />
      </Suspense>
      <TrackForm lang={lang} t={t.track} />
    </section>
  );
}
