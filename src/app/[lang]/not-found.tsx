"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import en from "@/i18n/en";
import ne from "@/i18n/ne";
import { Contours, Grain, Mist } from "@/components/ds/atmosphere";
import s from "./not-found.module.css";

export default function NotFound() {
  const lang = usePathname()?.startsWith("/ne") ? "ne" : "en";
  const t = (lang === "ne" ? ne : en).notFound;
  return (
    <section className={s.wrap} aria-labelledby="nf-title">
      <Contours variant="b" />
      <span className={s.code} aria-hidden="true">
        404
      </span>
      <h1 id="nf-title" className={s.title}>
        {t.title} <em>{t.titleAccent}</em>
      </h1>
      <p className={s.line}>{t.line}</p>
      <Link href={`/${lang}`} className={s.home}>
        {t.home} →
      </Link>
      <Mist />
      <Grain />
    </section>
  );
}
