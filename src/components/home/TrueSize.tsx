"use client";

import { useCallback, useEffect, useId, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react";
import { type PhoneKind } from "@/components/ds/gallery";
import { Phone } from "@/components/ds/Phone";
import { Altitude, Kicker, Select } from "@/components/ds/primitives";
import { fill } from "@/i18n/config";
import s from "./home.module.css";

export type SizeModel = { slug: string; finishId: string; name: string; kind: PhoneKind; body: string; h: number; w: number; note?: string };

type Strings = {
  kicker: string;
  title: string;
  titleAccent: string;
  line: string;
  compareA: string;
  compareB: string;
  height: string;
  width: string;
  confirm: string;
  slider: string;
};

const fmt = (n: number) => n.toFixed(1);

/**
 * Two phones at real relative size. The solid one stands still; drag (or arrow-key) the
 * dashed outline across until it sits on top of it.
 */
export function TrueSize({ models, t }: { models: SizeModel[]; t: Strings }) {
  const id = useId();
  const stage = useRef<HTMLDivElement>(null);
  const [aSlug, setA] = useState(models[0].slug);
  const [bSlug, setB] = useState(models[1].slug);
  const [scale, setScale] = useState(2); // px per mm
  const [maxTravel, setMaxTravel] = useState(200);
  const [offset, setOffset] = useState(0);
  const drag = useRef<{ x: number; start: number } | null>(null);

  const a = models.find((m) => m.slug === aSlug) ?? models[0];
  const b = models.find((m) => m.slug === bSlug) ?? models[1];

  // Fit the scale to the stage: the taller phone fills ~78% of its height.
  const measure = useCallback(() => {
    const el = stage.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const tallest = Math.max(a.h, b.h);
    const sc = Math.min(2, (r.height * 0.78) / tallest);
    setScale(sc);
    const left = r.width * 0.08;
    const bLeft = r.width * 0.92 - b.w * sc;
    const travel = Math.max(0, bLeft - left);
    setMaxTravel(travel);
    setOffset((o) => Math.min(o, travel));
  }, [a.h, b.h, b.w]);

  useEffect(() => {
    measure();
    const ro = new ResizeObserver(measure);
    if (stage.current) ro.observe(stage.current);
    return () => ro.disconnect();
  }, [measure]);

  const step = Math.max(8, maxTravel / 12);
  const onKey = (e: KeyboardEvent) => {
    const k = e.key;
    if (k === "ArrowLeft" || k === "ArrowDown") setOffset((o) => Math.min(maxTravel, o + step));
    else if (k === "ArrowRight" || k === "ArrowUp") setOffset((o) => Math.max(0, o - step));
    else if (k === "Home") setOffset(0);
    else if (k === "End") setOffset(maxTravel);
    else return;
    e.preventDefault();
  };
  const onDown = (e: PointerEvent<HTMLDivElement>) => {
    drag.current = { x: e.clientX, start: offset };
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!drag.current) return;
    const next = drag.current.start + (drag.current.x - e.clientX);
    setOffset(Math.max(0, Math.min(maxTravel, next)));
  };
  const onUp = () => {
    drag.current = null;
  };

  const pct = maxTravel ? Math.round((offset / maxTravel) * 100) : 0;
  const dh = Math.abs(a.h - b.h);
  const dw = Math.abs(a.w - b.w);
  // Outline radius tracks the body kind (roughly 20% of width for rounded phones).
  const radius = b.kind === "galaxy" || b.kind === "fold" ? 0.07 : 0.2;

  return (
    <section id="true-size" className={s.trueSize} aria-labelledby="ts-title" data-altitude="4410|Dingboche|20:50">
      <div className={s.tsText}>
        <div className={s.kickerRow}>
          <Kicker>{t.kicker}</Kicker>
          <Altitude m={4410} place="Dingboche" time="20:50" className={s.desktopInline} />
        </div>
        <h2 id="ts-title" className={s.tsTitle}>
          {t.title} <em>{t.titleAccent}</em>
        </h2>
        <p className={s.tsLine}>{t.line}</p>
        <div className={s.tsPickers}>
          <label className={s.tsPicker}>
            <Kicker tone="muted">{t.compareA}</Kicker>
            <Select value={aSlug} onChange={(e) => setA(e.target.value)}>
              {models.map((m) => (
                <option key={m.slug} value={m.slug} disabled={m.slug === bSlug}>
                  {m.name}
                </option>
              ))}
            </Select>
          </label>
          <label className={s.tsPicker}>
            <Kicker tone="muted">{t.compareB}</Kicker>
            <Select value={bSlug} onChange={(e) => setB(e.target.value)}>
              {models.map((m) => (
                <option key={m.slug} value={m.slug} disabled={m.slug === aSlug}>
                  {m.name}
                </option>
              ))}
            </Select>
          </label>
        </div>
        <p className={s.tsReadout} aria-live="polite">
          {t.height} <span className={s.copperNum}>{fmt(dh)} mm</span> · {t.width} <span className={s.copperNum}>{fmt(dw)} mm</span>
        </p>
        <p className={s.tsConfirm}>{t.confirm}</p>
      </div>

      <div ref={stage} className={s.tsStage}>
        <div className={s.tsPhoneA} style={{ left: "8%" }}>
          <Phone slug={a.slug} finishId={a.finishId} kind={a.kind} finish={a.body} width={a.w * scale} label={`${a.name}, ${fmt(a.h)} mm`} sizes="240px" />
          <span className={s.tsCaption}>
            {a.name} · {fmt(a.h)} mm
          </span>
        </div>
        <div
          className={s.tsPhoneB}
          style={{ right: "8%", transform: `translateX(${-offset}px)` } as CSSProperties}
          role="slider"
          tabIndex={0}
          aria-label={fill(t.slider, { name: b.name })}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={pct}
          aria-valuetext={`${pct}%`}
          aria-describedby={`${id}-cap`}
          onKeyDown={onKey}
          onPointerDown={onDown}
          onPointerMove={onMove}
          onPointerUp={onUp}
          onPointerCancel={onUp}
        >
          <div
            className={s.tsOutline}
            style={{ width: b.w * scale, height: b.h * scale, borderRadius: b.w * scale * radius }}
          />
          <span id={`${id}-cap`} className={`${s.tsCaption} ${s.tsCaptionTop}`}>
            {b.name} · {fmt(b.h)} mm
          </span>
        </div>
      </div>
    </section>
  );
}
