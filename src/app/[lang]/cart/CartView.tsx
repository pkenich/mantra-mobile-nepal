"use client";

import Link from "next/link";
import { useId, useState, useSyncExternalStore } from "react";
import type { Locale } from "@/i18n/config";
import type { Dict } from "@/i18n/en";
import { storageLabel, type Product } from "@/lib/catalogue";
import { cart, useCart } from "@/lib/cart";
import { formatNPR, splitVat } from "@/lib/format";
import { PhoneArt } from "@/components/ds/gallery";
import { Button, ButtonLink, Kicker, Textarea } from "@/components/ds/primitives";
import s from "./cart.module.css";

const noop = () => () => {};
/** False on the server and during hydration, so the bag is never shown empty by mistake. */
const useHydrated = () => useSyncExternalStore(noop, () => true, () => false);

export function CartView({ lang, t, products, whatsappHref }: { lang: Locale; t: Dict; products: Product[]; whatsappHref: string }) {
  const hydrated = useHydrated();
  const lines = useCart();
  const [gift, setGift] = useState(false);
  const giftId = useId();

  if (!hydrated) return <div className={s.placeholder} aria-hidden="true" />;

  // Price every line from the catalogue; the stored bag holds choices only.
  const priced = lines.flatMap((l) => {
    const p = products.find((x) => x.slug === l.slug);
    const f = p?.finishes.find((x) => x.id === l.finishId);
    const o = p?.storage.find((x) => x.gb === l.gb);
    return p && f && o ? [{ line: l, p, f, unit: o.pricePaisa }] : [];
  });

  if (priced.length === 0) {
    return (
      <div className={s.empty}>
        <p className={s.emptyLine}>{t.cart.empty}</p>
        <ButtonLink href={`/${lang}#rooms`}>{t.cta.explore}</ButtonLink>
      </div>
    );
  }

  const total = priced.reduce((n, x) => n + x.unit * x.line.qty, 0);
  const { vat } = splitVat(total);

  return (
    <div className={s.layout}>
      <ol className={s.lines}>
        {priced.map(({ line, p, f, unit }) => (
          <li key={`${line.slug}:${line.finishId}:${line.gb}`} className={s.line}>
            <Link href={`/${lang}/phones/${p.slug}`} className={s.thumb} aria-hidden="true" tabIndex={-1}>
              <PhoneArt kind={p.kind} finish={f.body} width={p.kind === "fold" ? 84 : 48} />
            </Link>
            <div className={s.info}>
              <Link href={`/${lang}/phones/${p.slug}`} className={s.name}>
                {p.name}
              </Link>
              <span className={s.variant}>
                {f.name} · {storageLabel(line.gb)}
              </span>
              <div className={s.controls}>
                <div className={s.qty} role="group" aria-label={`${t.cart.qty}, ${p.name}`}>
                  <button type="button" onClick={() => cart.setQty(line, line.qty - 1)} aria-label="−1">
                    −
                  </button>
                  <span className="num" aria-live="polite">
                    {line.qty}
                  </span>
                  <button type="button" onClick={() => cart.setQty(line, line.qty + 1)} disabled={line.qty >= cart.MAX_QTY} aria-label="+1">
                    +
                  </button>
                </div>
                <button type="button" className={s.remove} onClick={() => cart.remove(line)}>
                  {t.cart.remove}
                </button>
              </div>
            </div>
            <span className={s.linePrice}>{formatNPR(unit * line.qty)}</span>
          </li>
        ))}
      </ol>

      <aside className={s.summary} aria-label={t.cart.subtotal}>
        <dl className={s.sums}>
          <dt>{t.cart.subtotal}</dt>
          <dd className={s.total}>{formatNPR(total)}</dd>
          <dt>{t.cart.vat}</dt>
          <dd>{formatNPR(vat)}</dd>
          <dt>{t.cart.delivery}</dt>
          <dd className={s.muted}>{t.cart.deliveryLine}</dd>
        </dl>

        <div className={s.gift}>
          <label className={s.giftToggle}>
            <input type="checkbox" checked={gift} onChange={(e) => setGift(e.target.checked)} />
            <span>{t.cart.gift}</span>
          </label>
          <p className={s.small}>{t.cart.giftLine}</p>
          {gift ? <Textarea id={giftId} rows={3} maxLength={240} aria-label={t.cart.gift} /> : null}
        </div>

        <p className={s.small}>{t.cart.limitNote}</p>
        <Button block aria-disabled="true" aria-describedby={`${giftId}-soon`}>
          {t.cart.checkout}
        </Button>
        <p id={`${giftId}-soon`} className={s.small}>
          {t.cart.checkoutSoon}
        </p>
        <ButtonLink block variant="outline" href={whatsappHref} prefetch={false}>
          {t.cta.reserve}
        </ButtonLink>
        <Kicker tone="faint">{t.price.vatNote}</Kicker>
      </aside>
    </div>
  );
}
