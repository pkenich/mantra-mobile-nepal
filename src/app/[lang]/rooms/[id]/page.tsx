import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ViewTransition } from "react";
import { hasLocale } from "@/i18n/config";
import { fill, getDictionary } from "@/i18n/dictionaries";
import { fromPrice, getRoom, phoneTransitionName, productsInRoom, rooms, type Product, type RoomId } from "@/lib/catalogue";
import { Altitude, Kicker, Price } from "@/components/ds/primitives";
import { Phone } from "@/components/ds/Phone";
import { Contours, DhakaBand, Grain, Mist, Spotlight } from "@/components/ds/atmosphere";
import { EdgeLit, ScrollTilt } from "@/components/ds/interactive";
import s from "./room.module.css";

export async function generateStaticParams() {
  return rooms.map((r) => ({ id: r.id }));
}

const ALTITUDE: Record<RoomId, [number, string, string]> = {
  apple: [2860, "Lukla", "19:40"],
  samsung: [3440, "Namche", "20:05"],
  google: [4410, "Dingboche", "20:50"],
  other: [5164, "Gorak Shep", "22:10"],
};

/** Relative width of each body, so a Fold reads wider and a Flip smaller than a slab. */
const SCALE: Record<Product["kind"], number> = { pro: 1, air: 0.98, base: 0.94, galaxy: 0.98, pixel: 0.96, fold: 1.7, flip: 0.86 };

export async function generateMetadata({ params }: PageProps<"/[lang]/rooms/[id]">): Promise<Metadata> {
  const { lang, id } = await params;
  const room = getRoom(id);
  if (!hasLocale(lang) || !room) return {};
  const t = await getDictionary(lang);
  return {
    title: fill(t.room.metaTitle, { room: room.title }),
    description: room.blurb,
    alternates: { canonical: `/${lang}/rooms/${id}`, languages: { "en-NP": `/en/rooms/${id}`, "ne-NP": `/ne/rooms/${id}` } },
  };
}

export default async function RoomPage({ params }: PageProps<"/[lang]/rooms/[id]">) {
  const { lang, id } = await params;
  const room = getRoom(id);
  if (!hasLocale(lang) || !room) notFound();
  const t = await getDictionary(lang);
  const items = productsInRoom(room.id);
  const idx = rooms.findIndex((r) => r.id === room.id);
  const next = rooms[(idx + 1) % rooms.length];
  const [m, place, time] = ALTITUDE[room.id];

  return (
    <>
      <header className={s.head}>
        <Spotlight />
        <Contours variant={idx % 2 ? "b" : "a"} />
        <span className={s.numeral} aria-hidden="true">
          {room.numeral}
        </span>
        <nav className={s.crumbs} aria-label="Breadcrumb">
          <Link href={`/${lang}#rooms`}>{t.room.back}</Link>
          <span aria-hidden="true"> / </span>
          <span aria-current="page">{room.title}</span>
        </nav>
        <Kicker>
          {t.label.room} {room.numeral} · {room.maker}
        </Kicker>
        <h1 className={s.title}>{room.title}</h1>
        <p className={s.blurb}>{room.blurb}</p>
        <div className={s.meta}>
          <Kicker tone="muted">{fill(t.room.objects, { n: items.length })}</Kicker>
          <Altitude m={m} place={place} time={time} />
        </div>
        <Mist />
        <Grain />
      </header>

      <ol className={s.bays}>
        {items.map((p, i) => {
          const finish = p.finishes[0];
          return (
            <li key={p.slug} className={`${s.bay} ${i % 2 ? s.bayRight : ""} ${i === 0 ? s.bayLead : ""}`}>
              <Link href={`/${lang}/phones/${p.slug}`} className={s.bayLink}>
                <span className={s.object}>
                  <ScrollTilt max={14}>
                    <EdgeLit>
                      <ViewTransition name={phoneTransitionName(p.slug)} share="morph" default="none">
                        <Phone slug={p.slug} finishId={finish.id} kind={p.kind} finish={finish.body} width={`calc(var(--bay-w) * ${SCALE[p.kind]})`} sizes="(max-width: 760px) 50vw, 300px" preload={i === 0} />
                      </ViewTransition>
                    </EdgeLit>
                  </ScrollTilt>
                  <span className={s.floor} aria-hidden="true" />
                </span>
                <span className={s.caption}>
                  <Kicker tone="muted">
                    {String(i + 1).padStart(2, "0")} · {p.brand}
                  </Kicker>
                  <span className={s.name}>{p.name}</span>
                  <span className={s.note}>{p.highlights[0]}</span>
                  <span className={s.dots} aria-label={fill(t.room.finishes, { n: p.finishes.length })}>
                    {p.finishes.map((f) => (
                      <span key={f.id} className={s.dot} style={{ background: f.body }} title={f.name} />
                    ))}
                  </span>
                  <span className={s.row}>
                    <Price paisa={fromPrice(p)} from fromLabel={t.price.from} vatLabel={t.price.inclVat} className={s.price} />
                    <span className={s.view} aria-hidden="true">
                      {t.room.view} →
                    </span>
                  </span>
                </span>
              </Link>
            </li>
          );
        })}
      </ol>

      <DhakaBand />
      <nav className={s.next} aria-label={t.room.nextRoom}>
        <Link href={`/${lang}/rooms/${next.id}`} className={s.nextLink}>
          <Kicker tone="muted">
            {t.room.nextRoom} · {next.numeral}
          </Kicker>
          <span className={s.nextTitle}>{next.title} →</span>
        </Link>
        <Link href={`/${lang}/compare?a=${items[0].slug}`} className={s.compareLink}>
          {t.room.compare} →
        </Link>
      </nav>
    </>
  );
}
