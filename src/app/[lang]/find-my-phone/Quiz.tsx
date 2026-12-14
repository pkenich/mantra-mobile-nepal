"use client";

import Link from "next/link";
import { useState } from "react";
import type { Locale } from "@/i18n/config";
import { fill } from "@/i18n/config";
import type { Dict } from "@/i18n/en";
import type { Product } from "@/lib/catalogue";
import { formatNPR } from "@/lib/format";
import { Phone } from "@/components/ds/Phone";
import { Button, Kicker, Price } from "@/components/ds/primitives";
import { rank, type Answers } from "./score";
import s from "./quiz.module.css";

const KEYS = ["budget", "camera", "battery", "size"] as const;

export function Quiz({ lang, t, products }: { lang: Locale; t: Dict; products: Product[] }) {
  const q = t.quiz;
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<(number | null)[]>([null, null, null, null]);
  const done = step === KEYS.length;

  if (done) {
    const picks = rank(products, answers as Answers);
    return (
      <div className={s.results} aria-live="polite">
        <h2 className={s.resultsTitle}>{q.results}</h2>
        <ol className={s.picks}>
          {picks.map(({ p, price, reasons }, i) => (
            <li key={p.slug} className={`${s.pick} ${i === 0 ? s.pickBest : ""}`}>
              <Link href={`/${lang}/phones/${p.slug}`} className={s.pickLink}>
                <span className={s.pickObject}>
                  <Phone slug={p.slug} finishId={p.finishes[0].id} kind={p.kind} finish={p.finishes[0].body} width={i === 0 ? "var(--best-w)" : "var(--pick-w)"} sizes="260px" />
                </span>
                <span className={s.pickText}>
                  <Kicker tone={i === 0 ? "copper" : "muted"}>{i === 0 ? q.best : `0${i + 1}`}</Kicker>
                  <span className={s.pickName}>{p.name}</span>
                  <Price paisa={price} from fromLabel={t.price.from} className={s.pickPrice} />
                  <span className={s.why}>{q.why}</span>
                  <ul className={s.reasons}>
                    {reasons.map((r) => (
                      <li key={r}>{fill(q.reasons[r], { price: formatNPR(price) })}</li>
                    ))}
                  </ul>
                </span>
              </Link>
            </li>
          ))}
        </ol>
        <Button
          variant="outline"
          onClick={() => {
            setAnswers([null, null, null, null]);
            setStep(0);
          }}
        >
          {q.again}
        </Button>
      </div>
    );
  }

  const key = KEYS[step];
  const current = answers[step];
  return (
    <form
      className={s.quiz}
      onSubmit={(e) => {
        e.preventDefault();
        if (current !== null) setStep(step + 1);
      }}
    >
      <div className={s.progress} aria-hidden="true">
        {KEYS.map((k, i) => (
          <span key={k} data-on={i <= step} />
        ))}
      </div>
      <fieldset className={s.question}>
        <legend>
          <Kicker tone="muted">{fill(q.step, { n: step + 1, total: KEYS.length })}</Kicker>
          <span className={s.q}>{q[key].q}</span>
        </legend>
        <div className={s.options}>
          {q[key].a.map((label, i) => (
            <label key={label} className={s.option}>
              <input
                type="radio"
                name={key}
                checked={current === i}
                onChange={() => setAnswers((a) => a.map((v, j) => (j === step ? i : v)))}
              />
              <span>{label}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <div className={s.nav}>
        {step > 0 ? (
          <Button type="button" variant="ghost" onClick={() => setStep(step - 1)}>
            ← {q.back}
          </Button>
        ) : (
          <span />
        )}
        <Button type="submit" disabled={current === null}>
          {step === KEYS.length - 1 ? q.see : q.next} →
        </Button>
      </div>
    </form>
  );
}
