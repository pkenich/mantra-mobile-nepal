import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { hasLocale, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import type { Dict } from "@/i18n/en";
import { PageHead, Sections } from "./PageHead";
import s from "./page.module.css";

type Key = "returns" | "warrantyPage" | "payInfo";
const PATH: Record<Key, string> = { returns: "returns", warrantyPage: "warranty", payInfo: "paying-with-connectips" };

export async function infoMetadata(params: Promise<{ lang: string }>, key: Key): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const t = await getDictionary(lang);
  return { title: t[key].metaTitle, alternates: { canonical: `/${lang}/${PATH[key]}` } };
}

/** A help page: header, then numbered plain-language sections. */
export async function InfoPage({ params, k, after }: { params: Promise<{ lang: string }>; k: Key; after?: (t: Dict, lang: Locale) => ReactNode }) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const t = await getDictionary(lang);
  const d = t[k];
  return (
    <section className={s.wrap} aria-labelledby="info-title">
      <PageHead id="info-title" kicker={d.kicker} title={d.title} accent={d.titleAccent} />
      <Sections items={d.sections} />
      {"placeholder" in d ? <p className={s.fine}>{d.placeholder}</p> : null}
      {after?.(t, lang)}
    </section>
  );
}
