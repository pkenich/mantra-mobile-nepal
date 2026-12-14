"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ViewTransition, useEffect, useId, useRef, useState, type CSSProperties, type PointerEvent as RPointerEvent } from "react";
import type { Locale } from "@/i18n/config";
import { fill } from "@/i18n/config";
import type { Dict } from "@/i18n/en";
import { phoneTransitionName, stockFor, storageLabel, type Product } from "@/lib/catalogue";
import { cart } from "@/lib/cart";
import { formatNPR, splitVat } from "@/lib/format";
import { Swatch } from "@/components/ds/gallery";
import { Phone, phonePhoto } from "@/components/ds/Phone";
import { Button, ButtonLink, Kicker, Tag } from "@/components/ds/primitives";
import { useMood, useReducedMotion } from "@/components/ds/interactive";
import s from "./product.module.css";

/** Body radius as a fraction of width, matching PhoneArt, for the screen face. */
const FRONT_RADIUS: Record<Product["kind"], number> = {
  pro: 0.2, air: 0.2, base: 0.2, galaxy: 0.07, pixel: 0.18, fold: 0.06, flip: 0.14,
};

/* ---------- 360 view: drag, arrow keys, or Front/Back ---------- */

function Viewer({ product, finishId, finishBody, t }: { product: Product; finishId: string; finishBody: string; t: Dict }) {
  const frontPhoto = phonePhoto(product.slug, finishId, "front");
  const reduced = useReducedMotion();
  const [angle, setAngle] = useState(-22);
  const [dragging, setDragging] = useState(false);
  const drag = useRef<{ x: number; a: number } | null>(null);

  // A slow quarter turn on arrival shows it is an object, not a picture.
  useEffect(() => {
    if (reduced) return;
    const id = setTimeout(() => setAngle(0), 250);
    return () => clearTimeout(id);
  }, [reduced]);

  const onDown = (e: RPointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { x: e.clientX, a: angle };
    setDragging(true);
  };
  const onMove = (e: RPointerEvent<HTMLDivElement>) => {
    if (!drag.current) return;
    setAngle(drag.current.a + (e.clientX - drag.current.x) * 0.6);
  };
  const onUp = () => {
    drag.current = null;
    setDragging(false);
  };
  const norm = ((angle % 360) + 360) % 360;
  const showingFront = norm > 90 && norm < 270;
  const wide = product.kind === "fold";

  return (
    <div className={s.viewer}>
      <div
        className={s.turntable}
        role="slider"
        tabIndex={0}
        aria-label={t.product.turnLabel}
        aria-valuemin={0}
        aria-valuemax={359}
        aria-valuenow={Math.round(norm)}
        aria-valuetext={`${Math.round(norm)}°, ${showingFront ? t.product.front : t.product.back}`}
        data-dragging={dragging}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft") setAngle((a) => a - 15);
          else if (e.key === "ArrowRight") setAngle((a) => a + 15);
          else if (e.key === "Home") setAngle(0);
          else if (e.key === "End") setAngle(180);
          else return;
          e.preventDefault();
        }}
        style={{ "--angle": `${angle}deg`, "--stage-w": wide ? "var(--fold-w)" : "var(--phone-w)" } as CSSProperties}
      >
        <ViewTransition name={phoneTransitionName(product.slug)} share="morph" default="none">
          <div className={s.rotor}>
            <div className={s.faceBack}>
              <Phone slug={product.slug} finishId={finishId} kind={product.kind} finish={finishBody} width="var(--stage-w)" preload sizes="(max-width: 760px) 60vw, 460px" label={product.name} />
            </div>
            {frontPhoto ? (
              <div className={s.faceFrontPhoto}>
                <Phone slug={product.slug} finishId={finishId} side="front" kind={product.kind} finish={finishBody} width="var(--stage-w)" sizes="(max-width: 760px) 60vw, 460px" />
              </div>
            ) : (
              <div className={s.faceFront} style={{ "--fr": FRONT_RADIUS[product.kind], "--finish": finishBody } as CSSProperties}>
                <span className={s.screen} />
                <span className={s.island} />
              </div>
            )}
          </div>
        </ViewTransition>
        <span className={s.stageFloor} aria-hidden="true" />
      </div>
      <div className={s.viewerBar}>
        <Kicker tone="muted">⇆ {t.product.view360}</Kicker>
        <div className={s.faceButtons}>
          <button type="button" aria-pressed={!showingFront} onClick={() => setAngle(0)}>
            {t.product.back}
          </button>
          <button type="button" aria-pressed={showingFront} onClick={() => setAngle(180)}>
            {t.product.front}
          </button>
        </div>
      </div>
      <p className={s.fineCenter}>{t.product.view360Hint}</p>
    </div>
  );
}

/* ---------- The whole stage: object left, choices right ---------- */

export function ProductStage({ lang, product: p, t, whatsappHref }: { lang: Locale; product: Product; t: Dict; whatsappHref: string }) {
  const router = useRouter();
  const { setMood, resetMood } = useMood();
  const [finishId, setFinishId] = useState(p.finishes[0].id);
  const firstInStock = p.storage.find((x) => stockFor(p, p.finishes[0].id, x.gb) > 0) ?? p.storage[0];
  const [gb, setGb] = useState(firstInStock.gb);
  const [added, setAdded] = useState(0);
  const [barVisible, setBarVisible] = useState(false);
  const buyRef = useRef<HTMLDivElement>(null);
  const groupId = useId();

  // Starts from the catalogue so the page renders at once, then takes live stock from the shop.
  const [live, setLive] = useState<Record<string, number> | null>(null);
  useEffect(() => {
    const ctl = new AbortController();
    fetch(`/api/stock/${p.slug}`, { signal: ctl.signal, cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((j) => j?.stock && setLive(j.stock))
      .catch(() => {});
    return () => ctl.abort();
  }, [p.slug]);
  const stockOf = (fid: string, g: number) => (live ? (live[`${fid}:${g}`] ?? 0) : stockFor(p, fid, g));

  const finish = p.finishes.find((f) => f.id === finishId) ?? p.finishes[0];
  const option = p.storage.find((x) => x.gb === gb) ?? p.storage[0];
  const stock = stockOf(finish.id, option.gb);
  const { vat } = splitVat(option.pricePaisa);

  // The page takes on the chosen finish's light, and lets it go on the way out.
  useEffect(() => {
    setMood(finish.mood);
  }, [finish, setMood]);
  useEffect(() => resetMood, [resetMood]);

  // The sticky bar on small screens appears once the main buttons have scrolled away.
  useEffect(() => {
    const el = buyRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setBarVisible(!e.isIntersecting && e.boundingClientRect.top < 0));
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const line = { slug: p.slug, finishId: finish.id, gb: option.gb };
  const add = () => {
    cart.add(line);
    setAdded((n) => n + 1);
  };
  const buy = () => {
    cart.add(line);
    router.push(`/${lang}/cart`);
  };

  const stockTag =
    stock <= 0 ? (
      <Tag tone="error">{t.product.stockOut}</Tag>
    ) : stock <= 2 ? (
      <Tag tone="warn">{fill(t.product.stockLow, { n: stock })}</Tag>
    ) : (
      <Tag tone="ok">{t.product.stockIn}</Tag>
    );

  return (
    <div className={s.stage}>
      <Viewer product={p} finishId={finish.id} finishBody={finish.body} t={t} />

      <div className={s.panel}>
        <Kicker>{fill(t.product.room, { n: p.room === "apple" ? "I" : p.room === "samsung" ? "II" : p.room === "google" ? "III" : "IV", maker: p.brand })}</Kicker>
        <h1 id="product-title" className={s.title}>
          {p.name}
        </h1>
        <p className={s.finishName}>{finish.name}</p>

        <fieldset className={s.group}>
          <legend className={s.legend}>
            {t.product.finish} · <span className={s.legendValue}>{finish.name}</span>
          </legend>
          <div className={s.swatches}>
            {p.finishes.map((f) => (
              <Swatch key={f.id} name={f.name} finish={f.body} selected={f.id === finish.id} size={30} onClick={() => setFinishId(f.id)} />
            ))}
          </div>
        </fieldset>

        <fieldset className={s.group}>
          <legend className={s.legend}>{t.product.storage}</legend>
          <div className={s.storage}>
            {p.storage.map((x) => {
              const left = stockOf(finish.id, x.gb);
              return (
                <label key={x.gb} className={s.storageOpt} data-out={left <= 0}>
                  <input type="radio" name={`${groupId}-gb`} value={x.gb} checked={x.gb === option.gb} onChange={() => setGb(x.gb)} />
                  <span className={s.storageGb}>{storageLabel(x.gb)}</span>
                  <span className={s.storagePrice}>{formatNPR(x.pricePaisa)}</span>
                </label>
              );
            })}
          </div>
        </fieldset>

        <div className={s.priceBlock} aria-live="polite">
          <span className={s.bigPrice}>{formatNPR(option.pricePaisa)}</span>
          <span className={s.vat}>{fill(t.product.vatLine, { vat: formatNPR(vat) })}</span>
          <span className={s.stock}>{stockTag}</span>
        </div>

        <div ref={buyRef} className={s.actions}>
          {stock > 0 ? (
            <>
              <Button block onClick={buy}>
                {t.cta.buyConnectIps}
              </Button>
              <Button block variant="outline" onClick={add}>
                {t.cta.addToBag}
              </Button>
            </>
          ) : (
            <ButtonLink block variant="outline" href={whatsappHref} prefetch={false}>
              {t.product.notify}
            </ButtonLink>
          )}
        </div>
        <p className={s.reserve}>{t.product.reserveNote}</p>
        <p className={s.toast} role="status">
          {added > 0 ? (
            <>
              {t.product.added} · <Link href={`/${lang}/cart`}>{t.product.viewBag} →</Link>
            </>
          ) : null}
        </p>
      </div>

      <div className={s.bar} data-visible={barVisible && stock > 0} aria-hidden={!barVisible}>
        <div className={s.barText}>
          <span className={s.barName}>
            {p.shortName} · {storageLabel(option.gb)}
          </span>
          <span className={s.barPrice}>{formatNPR(option.pricePaisa)}</span>
        </div>
        <Button onClick={buy} tabIndex={barVisible ? 0 : -1}>
          {t.cta.buyConnectIps}
        </Button>
      </div>
    </div>
  );
}
