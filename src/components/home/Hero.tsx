import Link from "next/link";
import { ViewTransition } from "react";
import type { Locale } from "@/i18n/config";
import type { Dict } from "@/i18n/en";
import { fromPrice, getProduct, phoneTransitionName } from "@/lib/catalogue";
import { ButtonLink, Plaque, Price, Altitude } from "@/components/ds/primitives";
import { Plinth } from "@/components/ds/gallery";
import { Phone } from "@/components/ds/Phone";
import { Grain, Mist, Spotlight } from "@/components/ds/atmosphere";
import { CursorLight, EdgeLit, ScrollTilt } from "@/components/ds/interactive";
import s from "./home.module.css";

export function Hero({ lang, t }: { lang: Locale; t: Dict }) {
  const p = getProduct("iphone-17-pro-max")!;
  const finish = p.finishes[0];
  return (
    <section className={s.hero} aria-labelledby="hero-title">
      <Spotlight />
      <Mist />
      <CursorLight />
      <h1 id="hero-title" className={s.heroTitle}>
        <span className={s.heroLine1}>{t.home.hero.line1}</span> <em className={s.heroLine2}>{t.home.hero.line2}</em>
      </h1>

      <div className={s.heroObject}>
        <Link href={`/${lang}/phones/${p.slug}`} className={s.heroPhoneLink} aria-label={`${p.name}, ${finish.name}`}>
          <ScrollTilt max={10}>
            <EdgeLit>
              <ViewTransition name={phoneTransitionName(p.slug)} share="morph" default="none">
                <Phone slug={p.slug} finishId={finish.id} kind={p.kind} finish={finish.body} width="var(--hero-w)" preload sizes="(max-width: 760px) 55vw, 340px" />
              </ViewTransition>
            </EdgeLit>
          </ScrollTilt>
        </Link>
        <Plinth className={s.heroPlinth}>
          <Plaque
            kicker={<span className={s.desktopInline}>{`${t.label.room} I · Apple · ${t.label.onView}`}</span>}
            title={
              <>
                {p.name}
                <span className={s.desktopInline}>, {finish.name}</span>
              </>
            }
            price={<Price paisa={fromPrice(p)} from fromLabel={t.price.from} vatLabel={t.price.inclVat} />}
          />
        </Plinth>
      </div>

      <div className={s.heroFoot}>
        <p className={s.heroIntro}>{t.home.hero.intro}</p>
        <div className={s.heroCtas}>
          <ButtonLink href="#rooms">{t.cta.explore}</ButtonLink>
          <ButtonLink href={`/${lang}/find-my-phone`} variant="outline">
            {t.cta.findMyPhone}
          </ButtonLink>
        </div>
      </div>
      <Altitude m={2000} place="Chandragiri" time="19:12 NPT" className={s.heroAltitude} />
      <Grain />
    </section>
  );
}
