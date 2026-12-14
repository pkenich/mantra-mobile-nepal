"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { Kicker } from "@/components/ds/primitives";
import s from "./home.module.css";

const NUMERALS = ["I", "II", "III", "IV", "V", "VI"];

/**
 * Horizontal walk through the rooms. Native scroll-snap does the work (touch, trackpad, keyboard);
 * this adds arrows, the "I / IV" indicator and mouse drag on desktop.
 */
export function RoomsTrack({
  children,
  total,
  indicatorTemplate,
  prevLabel,
  nextLabel,
  makers,
}: {
  children: ReactNode;
  total: number;
  indicatorTemplate: string;
  prevLabel: string;
  nextLabel: string;
  makers: string;
}) {
  const track = useRef<HTMLOListElement>(null);
  const [active, setActive] = useState(0);

  // Track which room is most in view.
  useEffect(() => {
    const el = track.current;
    if (!el) return;
    const items = Array.from(el.children) as HTMLElement[];
    const ratios = new Map<Element, number>();
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) ratios.set(e.target, e.intersectionRatio);
        let best = 0;
        let bestRatio = -1;
        items.forEach((it, i) => {
          const r = ratios.get(it) ?? 0;
          if (r > bestRatio + 0.01) {
            best = i;
            bestRatio = r;
          }
        });
        setActive(best);
      },
      { root: el, threshold: [0, 0.25, 0.5, 0.75, 1] },
    );
    items.forEach((it) => io.observe(it));
    return () => io.disconnect();
  }, []);

  // Mouse drag to scroll (touch and trackpads already scroll natively).
  useEffect(() => {
    const el = track.current;
    if (!el) return;
    let startX = 0;
    let startScroll = 0;
    let dragging = false;
    let moved = false;
    const down = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || e.button !== 0) return;
      dragging = true;
      moved = false;
      startX = e.clientX;
      startScroll = el.scrollLeft;
    };
    const move = (e: PointerEvent) => {
      if (!dragging) return;
      const dx = e.clientX - startX;
      if (!moved && Math.abs(dx) > 6) {
        moved = true;
        el.dataset.dragging = "true";
        el.setPointerCapture(e.pointerId);
      }
      if (moved) el.scrollLeft = startScroll - dx;
    };
    const up = (e: PointerEvent) => {
      if (!dragging) return;
      dragging = false;
      if (el.hasPointerCapture(e.pointerId)) el.releasePointerCapture(e.pointerId);
      delete el.dataset.dragging;
    };
    // A drag must not also click the link under the pointer.
    const click = (e: MouseEvent) => {
      if (moved) {
        e.preventDefault();
        e.stopPropagation();
        moved = false;
      }
    };
    el.addEventListener("pointerdown", down);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", up);
    el.addEventListener("click", click, true);
    return () => {
      el.removeEventListener("pointerdown", down);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", up);
      el.removeEventListener("pointercancel", up);
      el.removeEventListener("click", click, true);
    };
  }, []);

  const go = (dir: -1 | 1) => {
    const el = track.current;
    if (!el) return;
    const next = Math.max(0, Math.min(total - 1, active + dir));
    const target = el.children[next] as HTMLElement | undefined;
    if (!target) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const pad = parseFloat(getComputedStyle(el).scrollPaddingInlineStart) || 0;
    el.scrollTo({ left: target.offsetLeft - el.offsetLeft - pad, behavior: reduce ? "auto" : "smooth" });
  };

  const indicator = indicatorTemplate.replace("{n}", String(active + 1)).replace("{total}", String(total));

  return (
    <>
      <div className={s.roomsControls}>
        <Kicker tone="muted" className={s.desktopInline}>
          {makers}
        </Kicker>
        <span className={s.roomsIndicator} aria-live="polite">
          <span aria-hidden="true">
            {NUMERALS[active]} / {NUMERALS[total - 1]}
          </span>
          <span className="visually-hidden">{indicator}</span>
        </span>
        <button type="button" className={s.squareButton} onClick={() => go(-1)} disabled={active === 0} aria-label={prevLabel}>
          ←
        </button>
        <button type="button" className={s.squareButton} onClick={() => go(1)} disabled={active === total - 1} aria-label={nextLabel}>
          →
        </button>
      </div>
      <ol ref={track} className={s.roomsTrack}>
        {children}
      </ol>
    </>
  );
}
