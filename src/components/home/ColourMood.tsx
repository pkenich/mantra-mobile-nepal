"use client";

import Link from "next/link";
import { useState, type CSSProperties } from "react";
import type { Mood } from "@/lib/tokens";
import { formatNPR } from "@/lib/format";
import { useMood, ScrollTilt, EdgeLit } from "@/components/ds/interactive";
import { Swatch, type PhoneKind } from "@/components/ds/gallery";
import { Phone } from "@/components/ds/Phone";
import { Glow } from "@/components/ds/atmosphere";
import { Altitude, Kicker } from "@/components/ds/primitives";
import s from "./home.module.css";

export type MoodOption = {
  id: string;
  /** Product shown in this finish. */
  slug: string;
  name: string;
  body: string;
  mood: Mood;
  model: string;
  kind: PhoneKind;
  pricePaisa: number;
  href: string;
};

/** Splits "Cosmic Orange" into a roman first word and an italic remainder for the headline. */
function splitName(name: string): [string, string] {
  const i = name.indexOf(" ");
  return i === -1 ? ["", name] : [name.slice(0, i), name.slice(i + 1)];
}

export function ColourMood({
  options,
  t,
}: {
  options: MoodOption[];
  t: { kicker: string; line: string; finishGroup: string; from: string; inclVat: string };
}) {
  const { setMood } = useMood();
  const [picked, setPicked] = useState(options[0].id);
  const current = options.find((o) => o.id === picked) ?? options[0];
  const [first, rest] = splitName(current.name);

  return (
    <section className={s.mood} aria-labelledby="mood-title" data-altitude="3440|Namche|20:05" style={{ "--glow-x": "28%", "--glow-y": "50%" } as CSSProperties}>
      <Glow />
      <div className={s.moodObject}>
        <ScrollTilt max={8}>
          <EdgeLit>
            <Phone slug={current.slug} finishId={current.id} kind={current.kind} finish={current.body} width="var(--mood-w)" rotate={-4} className={s.moodPhone} label={`${current.model}, ${current.name}`} />
          </EdgeLit>
        </ScrollTilt>
        <div className={s.moodLedge} aria-hidden="true" />
      </div>
      <div className={s.moodText}>
        <div className={s.kickerRow}>
          <Kicker>{t.kicker}</Kicker>
          <Altitude m={3440} place="Namche" time="20:05" />
        </div>
        <h2 id="mood-title" className={s.moodTitle} aria-live="polite">
          {first ? `${first} ` : ""}
          <em>{rest}</em>
        </h2>
        <p className={s.moodLine}>{t.line}</p>
        <div role="group" aria-label={t.finishGroup} className={s.swatches}>
          {options.map((o) => (
            <Swatch
              key={o.id}
              name={o.name}
              finish={o.body}
              selected={o.id === picked}
              size={38}
              onClick={() => {
                setPicked(o.id);
                setMood(o.mood);
              }}
            />
          ))}
        </div>
        <div className={s.moodFoot}>
          <span className={s.moodModel}>{current.model}</span>
          <Link href={current.href} className={s.moodPrice}>
            {t.from} {formatNPR(current.pricePaisa)} {t.inclVat} →
          </Link>
        </div>
      </div>
    </section>
  );
}
