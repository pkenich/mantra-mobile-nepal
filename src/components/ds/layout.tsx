import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import type { Locale } from "@/i18n/config";
import type { Dict } from "@/i18n/en";
import { Altitude, ButtonLink, Kicker } from "./primitives";
import { Mist } from "./atmosphere";
import s from "./layout.module.css";

export function Grid({
  as: Tag = "div",
  children,
  className,
  style,
}: {
  as?: "div" | "section" | "header" | "footer" | "ul";
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
}) {
  return (
    <Tag className={`${s.grid} ${className ?? ""}`} style={style}>
      {children}
    </Tag>
  );
}

/** A full-bleed section with standard vertical rhythm. Put a <Grid> inside. */
export function Section({
  id,
  labelledBy,
  children,
  className,
  style,
}: {
  id?: string;
  labelledBy?: string;
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
}) {
  return (
    <section id={id} aria-labelledby={labelledBy} className={`${s.section} ${className ?? ""}`} style={style}>
      {children}
    </section>
  );
}

/** Kicker + large serif title on the left, altitude caption (and optional controls) on the right. */
export function SectionHeader({
  id,
  kicker,
  title,
  altitude,
  aside,
}: {
  id: string;
  kicker: ReactNode;
  title: ReactNode;
  altitude?: { m: number; place: string; time?: string };
  aside?: ReactNode;
}) {
  return (
    <div className={s.sectionHeader}>
      <div>
        <Kicker>{kicker}</Kicker>
        <h2 id={id} className={s.sectionTitle}>
          {title}
        </h2>
      </div>
      {altitude || aside ? (
        <div className={s.sectionAside}>
          {altitude ? <Altitude {...altitude} /> : null}
          {aside}
        </div>
      ) : null}
    </div>
  );
}

export function Wordmark({ lang, className }: { lang: Locale; className?: string }) {
  return (
    <Link href={`/${lang}`} className={`${s.wordmark} ${className ?? ""}`} aria-label="Mantra Mobile Nepal, home">
      <span className={s.wordmarkName}>Mantra</span>
      <span className={s.wordmarkSub}>MOBILE NEPAL</span>
    </Link>
  );
}

/** Summit footer: dawn sky, WhatsApp, links, legal line. */
export function SummitFooter({ lang, t, whatsapp }: { lang: Locale; t: Dict; whatsapp: { display: string; href: string } }) {
  const L = (p: string) => `/${lang}${p}`;
  return (
    <footer className={s.footer} aria-labelledby="summit-title" data-altitude="8848|Summit|05:52">
      <div className={s.sky}>
      <div className={s.stars} aria-hidden="true" />
      <Mist />
      <Grid className={s.footerTop}>
        <div style={{ gridColumn: "1 / -1" }}>
          <Altitude m={8848} place="Summit" time="05:52 NPT · sunrise" />
        </div>
        <h2 id="summit-title" className={s.footerTitle}>
          {t.footer.summitTitle} <em>{t.footer.summitAccent}</em>
        </h2>
        <p className={s.footerLine}>{t.footer.whatsappLine}</p>
        <ButtonLink href={whatsapp.href} className={s.footerCta} prefetch={false}>
          <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
            <path d="M4 20l1.3-3.9A8 8 0 1 1 8 19z" />
          </svg>
          {t.cta.whatsapp} {whatsapp.display}
        </ButtonLink>
      </Grid>
      <svg className={s.ridge} viewBox="0 0 1280 220" preserveAspectRatio="none" aria-hidden="true" focusable="false">
        <path d="M0 220 V170 L140 140 L250 160 L380 96 L470 120 L560 60 L640 8 L720 70 L820 50 L930 110 L1040 90 L1160 140 L1280 120 V220 Z" fill="#07090D" />
      </svg>
      </div>
      <div style={{ background: "var(--ink)" }}>
        <Grid className={s.footerBottom}>
          <nav className={s.footerNav} aria-label="Footer">
            <div className={s.footerCol}>
              <Kicker tone="muted">{t.footer.shop}</Kicker>
              <Link href={L("/rooms/apple")}>iPhone</Link>
              <Link href={L("/rooms/samsung")}>Samsung Galaxy</Link>
              <Link href={L("/rooms/google")}>Google Pixel</Link>
              <Link href={L("/find-my-phone")}>{t.nav.findMyPhone}</Link>
            </div>
            <div className={s.footerCol}>
              <Kicker tone="muted">{t.footer.help}</Kicker>
              <Link href={L("/orders/track")}>{t.nav.track}</Link>
              <Link href={L("/returns")}>{t.nav.returns}</Link>
              <Link href={L("/warranty")}>{t.nav.warranty}</Link>
              <Link href={L("/paying-with-connectips")}>{t.nav.payingConnectIps}</Link>
            </div>
            <div className={s.footerCol}>
              <Kicker tone="muted">{t.a11y.language}</Kicker>
              <Link href="/en" hrefLang="en" lang="en">English</Link>
              <Link href="/ne" hrefLang="ne" lang="ne" className={s.deva}>नेपाली</Link>
            </div>
          </nav>
          <p className={s.legal}>
            {t.legal.independent} {t.price.vatNote}
          </p>
        </Grid>
      </div>
    </footer>
  );
}

export { s as layoutStyles };
