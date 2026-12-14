import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { ButtonLink } from "@/components/ds/primitives";
import { PageHead, Sections } from "@/components/shop/PageHead";
import s from "@/components/shop/page.module.css";

export async function generateMetadata({ params }: PageProps<"/[lang]/gift">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const t = await getDictionary(lang);
  return { title: t.gift.metaTitle, description: t.gift.line, alternates: { canonical: `/${lang}/gift` } };
}

export default async function GiftPage({ params }: PageProps<"/[lang]/gift">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const t = await getDictionary(lang);
  return (
    <section className={s.wrap} aria-labelledby="gift-title">
      <PageHead id="gift-title" kicker={t.gift.kicker} title={t.gift.title} accent={t.gift.titleAccent} line={t.gift.line} />
      <Sections items={t.gift.steps} />
      <div style={{ marginTop: 32 }}>
        <ButtonLink href={`/${lang}#rooms`}>{t.gift.start}</ButtonLink>
      </div>
    </section>
  );
}
