import type { ReactNode } from "react";
import { Kicker } from "@/components/ds/primitives";
import { Contours, Grain } from "@/components/ds/atmosphere";
import s from "./page.module.css";

/** Kicker, two-part serif title, one line. The opening of most shop pages. */
export function PageHead({ kicker, title, accent, line, id }: { kicker?: ReactNode; title: string; accent: string; line?: ReactNode; id: string }) {
  return (
    <>
      <Contours variant="b" />
      {kicker ? <Kicker>{kicker}</Kicker> : null}
      <h1 id={id} className={s.title}>
        {title} <em>{accent}</em>
      </h1>
      {line ? <p className={s.line}>{line}</p> : null}
      <Grain />
    </>
  );
}

/** Numbered sections (I, II, III…) for help pages. */
export function Sections({ items }: { items: { h: string; p: string }[] }) {
  const roman = ["I", "II", "III", "IV", "V", "VI"];
  return (
    <ol className={s.sections}>
      {items.map((x, i) => (
        <li key={x.h} className={s.section}>
          <span className={s.sectionNum} aria-hidden="true">
            {roman[i]}
          </span>
          <h2 className={s.sectionH}>{x.h}</h2>
          <p className={s.sectionP}>{x.p}</p>
        </li>
      ))}
    </ol>
  );
}
