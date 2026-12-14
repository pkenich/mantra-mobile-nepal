"use client";

import { useEffect, useRef } from "react";
import s from "./home.module.css";

const SEEN_KEY = "mmn_opened";

/** The ridge rises left to right, its summit becomes the top-left corner of a phone, then traces the phone. */
const RIDGE =
  "M0 330 L90 300 L150 318 L250 232 L300 252 L380 176 L425 200 L445 150 L445 130 Q445 100 475 100 L525 100 Q555 100 555 130 L555 315 Q555 345 525 345 L475 345 Q445 345 445 315 L445 150";
const RIDGE_RIGHT = "M555 210 L620 250 L700 186 L760 226 L860 160 L930 200 L1000 180";

/**
 * Opening: black screen, one copper line draws a ridge that becomes the edge of a phone.
 * Runs once per browser, under 1.8 s, skippable, never with reduced motion.
 *
 * The server renders it hidden. An inline script, run while the HTML is parsed, reveals it
 * before first paint only when it should play, so the hero never flashes first.
 */
export function Opening({ skipLabel, label }: { skipLabel: string; label: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || el.hidden) return;
    const done = () => {
      try {
        localStorage.setItem(SEEN_KEY, "1");
      } catch {}
      el.dataset.state = "leaving";
      window.setTimeout(() => {
        el.hidden = true;
      }, 500);
    };
    const timer = window.setTimeout(done, 1800);
    const skip = el.querySelector("button");
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && done();
    skip?.addEventListener("click", done);
    document.addEventListener("keydown", onKey);
    skip?.focus({ preventScroll: true });
    return () => {
      window.clearTimeout(timer);
      skip?.removeEventListener("click", done);
      document.removeEventListener("keydown", onKey);
    };
  }, []);

  const reveal = `(function(){try{var e=document.getElementById("opening");if(!e)return;if(localStorage.getItem("${SEEN_KEY}"))return;if(matchMedia("(prefers-reduced-motion: reduce)").matches)return;e.hidden=false;}catch(_){}})();`;

  return (
    <>
      <div id="opening" ref={ref} className={s.opening} hidden suppressHydrationWarning>
        <svg className={s.openingSvg} viewBox="0 0 1000 420" role="img" aria-label={label}>
          <path className={s.openingLine} pathLength={1} d={RIDGE} />
          <path className={`${s.openingLine} ${s.openingLineDim}`} pathLength={1} d={RIDGE_RIGHT} />
        </svg>
        <div className={s.openingMark} aria-hidden="true">
          <span className={s.openingWord}>Mantra</span>
          <span className={s.openingSub}>MOBILE NEPAL</span>
        </div>
        <button type="button" className={s.openingSkip}>
          {skipLabel} →
        </button>
      </div>
      <script
        type={typeof window === "undefined" ? "text/javascript" : "text/plain"}
        suppressHydrationWarning
        dangerouslySetInnerHTML={{ __html: reveal }}
      />
    </>
  );
}
