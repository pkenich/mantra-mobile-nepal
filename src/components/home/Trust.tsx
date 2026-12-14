import type { Dict } from "@/i18n/en";
import { Altitude, Kicker, SpecList } from "@/components/ds/primitives";
import s from "./home.module.css";

export function Trust({ t }: { t: Dict }) {
  const x = t.home.trust;
  return (
    <section className={s.trust} aria-labelledby="trust-title" data-altitude="6119|Lobuche|22:40">
      <div className={s.trustText}>
        <Kicker>{x.kicker}</Kicker>
        <h2 id="trust-title" className={s.h2}>
          {x.title} <em>{x.titleAccent}</em>
        </h2>
        <p className={s.body}>{x.line}</p>
        <Altitude m={6119} place="Lobuche" time="22:40" />
      </div>
      <div className={s.trustStage}>
        <figure className={s.card}>
          <figcaption className={s.cardHead}>
            <Kicker tone="muted">{x.card}</Kicker>
            <Kicker tone="muted">No. 0142</Kicker>
          </figcaption>
          <p className={s.cardTitle}>Galaxy S26 Ultra, 256 GB</p>
          <SpecList
            rows={[
              [x.imei, "35 ●●●●●● ●●●● 4821"],
              [x.mdms, x.mdmsValue],
              [x.warranty, "12 months · [PROVIDER]"],
              [x.seal, x.sealValue],
            ]}
          />
        </figure>
        <ul className={s.provenance}>
          {[
            [x.p1t, x.p1],
            [x.p2t, x.p2],
            [x.p3t, x.p3],
          ].map(([title, body]) => (
            <li key={title}>
              <Kicker tone="muted">{title}</Kicker>
              <p>{body}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
