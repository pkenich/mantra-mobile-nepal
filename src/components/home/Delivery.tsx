"use client";

import Link from "next/link";
import { useState } from "react";
import type { Locale } from "@/i18n/config";
import { NEPAL_OUTLINE, zones } from "@/lib/delivery";
import { Altitude, Kicker } from "@/components/ds/primitives";
import s from "./home.module.css";

type Strings = {
  kicker: string;
  title: string;
  titleAccent: string;
  to: string;
  gift: string;
  giftLink: string;
  giftRest: string;
  confirm: string;
  mapLabel: string;
};

export function Delivery({ lang, t }: { lang: Locale; t: Strings }) {
  const [id, setId] = useState("ktm");
  const zone = zones.find((z) => z.id === id) ?? zones[0];
  const ne = lang === "ne";
  const name = (z: (typeof zones)[number]) => (ne ? z.nameNe : z.name);
  const time = (z: (typeof zones)[number]) => (ne ? z.timeNe : z.time);
  const onMap = zones.filter((z) => z.x >= 0);

  return (
    <section className={s.delivery} aria-labelledby="del-title" data-altitude="7906|South Col|03:10">
      <div className={s.sectionHead}>
        <div>
          <Kicker>{t.kicker}</Kicker>
          <h2 id="del-title" className={s.h2}>
            {t.title} <em>{t.titleAccent}</em>
          </h2>
        </div>
        <div className={s.headAside}>
          <Altitude m={7906} place="South Col" time="03:10" />
        </div>
      </div>

      <div className={s.mapWrap}>
        <div className={s.map}>
          <svg viewBox="0 0 830 490" className={s.mapSvg} role="img" aria-label={t.mapLabel}>
            <polygon points={NEPAL_OUTLINE} fill="#121722" stroke="#3A4250" strokeWidth="1" />
            <g className={s.mapContours} fill="none" stroke="#2A313C" strokeWidth="1">
              <path d="M60 200 L140 120 L220 110 L320 170 L420 240 L540 270 L680 300 L790 330" />
              <path d="M120 235 L200 190 L300 205 L420 280 L560 310 L700 340 L800 370" />
            </g>
            <path d="M150 20 L210 57 L300 136 L360 158 L420 215 L500 226 L540 260 L600 283 L670 283 L720 311 L800 305" fill="none" stroke="#C4CBD3" strokeWidth="1" strokeDasharray="2 5" opacity=".5" />
          </svg>
          {onMap.map((z) => {
            const sel = z.id === id;
            return (
              <button
                key={z.id}
                type="button"
                className={s.city}
                data-selected={sel}
                style={{ left: `${(z.x / 830) * 100}%`, top: `${(z.y / 490) * 100}%` }}
                aria-pressed={sel}
                aria-label={`${name(z)}, ${time(z)}`}
                onClick={() => setId(z.id)}
              >
                <span className={s.cityDot} />
                <span className={s.cityLabel} aria-hidden="true">
                  {name(z)}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className={s.delPanel}>
        <Kicker tone="muted">{t.to.replace("{city}", name(zone))}</Kicker>
        <p className={s.delTime} aria-live="polite">
          {time(zone)}
        </p>
        <p className={s.body}>{ne ? zone.noteNe : zone.note}</p>
        <ul className={s.cityList}>
          {zones.map((z) => (
            <li key={z.id}>
              <button type="button" className={s.cityRow} aria-pressed={z.id === id} onClick={() => setId(z.id)}>
                <span>{name(z)}</span>
                <span>{time(z)}</span>
              </button>
            </li>
          ))}
        </ul>
        <p className={s.body}>
          {t.gift} <Link href={`/${lang}/gift`}>{t.giftLink}</Link> {t.giftRest}
        </p>
        <p className={s.fine}>{t.confirm}</p>
      </div>
    </section>
  );
}
