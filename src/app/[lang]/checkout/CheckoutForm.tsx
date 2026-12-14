"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useSyncExternalStore, useTransition, type FormEvent } from "react";
import type { Locale } from "@/i18n/config";
import { fill } from "@/i18n/config";
import type { Dict } from "@/i18n/en";
import { storageLabel, type Product } from "@/lib/catalogue";
import { cart, useCart } from "@/lib/cart";
import { zones } from "@/lib/delivery";
import { formatNPR, splitVat } from "@/lib/format";
import { Button, ButtonLink, Field, Input, Kicker, Select, Textarea } from "@/components/ds/primitives";
import { placeOrder } from "./actions";
import s from "./checkout.module.css";

const noop = () => () => {};
const useHydrated = () => useSyncExternalStore(noop, () => true, () => false);

/** Post the order code to the server, which signs the connectIPS request and forwards the browser. */
function goToGateway(code: string) {
  const f = document.createElement("form");
  f.method = "POST";
  f.action = "/api/connectips/pay";
  const i = document.createElement("input");
  i.type = "hidden";
  i.name = "code";
  i.value = code;
  f.append(i);
  document.body.append(f);
  f.submit();
}

export function CheckoutForm({ lang, t, products, limitPaisa }: { lang: Locale; t: Dict; products: Product[]; limitPaisa: number }) {
  const c = t.checkout;
  const hydrated = useHydrated();
  const lines = useCart();
  const router = useRouter();
  const [pending, start] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [zone, setZone] = useState("ktm");
  const [method, setMethod] = useState<"connectips" | "later">("connectips");
  const [gift, setGift] = useState(false);

  if (!hydrated) return <div className={s.placeholder} aria-hidden="true" />;

  const priced = lines.flatMap((l) => {
    const p = products.find((x) => x.slug === l.slug);
    const f = p?.finishes.find((x) => x.id === l.finishId);
    const o = p?.storage.find((x) => x.gb === l.gb);
    return p && f && o ? [{ l, p, f, unit: o.pricePaisa }] : [];
  });
  if (!priced.length) {
    return (
      <div className={s.empty}>
        <p>{c.empty}</p>
        <ButtonLink href={`/${lang}#rooms`}>{t.cta.explore}</ButtonLink>
      </div>
    );
  }

  const subtotal = priced.reduce((n, x) => n + x.unit * x.l.qty, 0);
  const fee = zones.find((z) => z.id === zone)?.feePaisa ?? 0;
  const total = subtotal + fee;
  const overLimit = total > limitPaisa;

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const v = (k: string) => String(fd.get(k) ?? "");
    setError(null);
    start(async () => {
      const r = await placeOrder({
        lines,
        payMethod: method,
        lang,
        name: v("name"),
        phone: v("phone"),
        email: v("email") || undefined,
        zone,
        address: v("address"),
        gift: gift ? { toName: v("giftName"), toPhone: v("giftPhone"), message: v("giftMessage"), hidePrice: fd.get("hidePrice") === "on" } : undefined,
      });
      if (!r.ok) {
        setError(fill(c.errors[r.error], { item: r.item ?? "" }));
        return;
      }
      cart.clear();
      if (r.method === "connectips") goToGateway(r.code);
      else router.push(`/${lang}/orders/${r.code}`);
    });
  };

  return (
    <form className={s.layout} onSubmit={submit} noValidate={false}>
      <div className={s.fields}>
        <fieldset className={s.group}>
          <legend className={s.legend}>{c.you}</legend>
          <Field id="co-name" label={c.name}>
            <Input id="co-name" name="name" autoComplete="name" required minLength={2} maxLength={80} />
          </Field>
          <Field id="co-phone" label={c.phone} hint={c.phoneHint}>
            <Input id="co-phone" name="phone" type="tel" inputMode="tel" autoComplete="tel" required placeholder="98XXXXXXXX" aria-describedby="co-phone-hint" />
          </Field>
          <Field id="co-email" label={c.email}>
            <Input id="co-email" name="email" type="email" autoComplete="email" />
          </Field>
        </fieldset>

        <fieldset className={s.group}>
          <legend className={s.legend}>{c.deliverTo}</legend>
          <Field id="co-zone" label={c.city}>
            <Select id="co-zone" value={zone} onChange={(e) => setZone(e.target.value)}>
              {zones.map((z) => (
                <option key={z.id} value={z.id}>
                  {lang === "ne" ? z.nameNe : z.name} · {lang === "ne" ? z.timeNe : z.time} · {z.feePaisa ? formatNPR(z.feePaisa) : c.free}
                </option>
              ))}
            </Select>
          </Field>
          <Field id="co-address" label={c.address} hint={c.addressHint}>
            <Textarea id="co-address" name="address" rows={3} required minLength={6} maxLength={300} autoComplete="street-address" aria-describedby="co-address-hint" />
          </Field>
          <label className={s.check}>
            <input type="checkbox" checked={gift} onChange={(e) => setGift(e.target.checked)} />
            <span>
              <span className={s.checkTitle}>{c.gift}</span>
              <span className={s.checkLine}>{c.giftLine}</span>
            </span>
          </label>
          {gift ? (
            <div className={s.giftBox}>
              <Field id="co-gname" label={c.giftTo}>
                <Input id="co-gname" name="giftName" required minLength={2} maxLength={80} />
              </Field>
              <Field id="co-gphone" label={c.giftPhone}>
                <Input id="co-gphone" name="giftPhone" type="tel" inputMode="tel" required placeholder="98XXXXXXXX" />
              </Field>
              <Field id="co-gmsg" label={c.giftMessage} hint={c.giftMessageHint}>
                <Textarea id="co-gmsg" name="giftMessage" rows={3} maxLength={240} aria-describedby="co-gmsg-hint" />
              </Field>
              <label className={s.checkSmall}>
                <input type="checkbox" name="hidePrice" defaultChecked />
                <span>{c.hidePrice}</span>
              </label>
            </div>
          ) : null}
        </fieldset>

        <fieldset className={s.group}>
          <legend className={s.legend}>{c.pay}</legend>
          <div className={s.methods}>
            {(
              [
                ["connectips", c.payConnectIps, c.payConnectIpsLine],
                ["later", c.payLater, c.payLaterLine],
              ] as const
            ).map(([id, title, line]) => (
              <label key={id} className={s.method}>
                <input type="radio" name="method" value={id} checked={method === id} onChange={() => setMethod(id)} />
                <span className={s.methodTitle}>{title}</span>
                <span className={s.methodLine}>{line}</span>
              </label>
            ))}
          </div>
          {overLimit && method === "connectips" ? (
            <p className={s.warn} role="note">
              {fill(c.limitWarn, { limit: formatNPR(limitPaisa) })}
            </p>
          ) : null}
        </fieldset>
      </div>

      <aside className={s.summary} aria-label={c.summary}>
        <Kicker tone="muted">{c.summary}</Kicker>
        <ul className={s.items}>
          {priced.map(({ l, p, f, unit }) => (
            <li key={`${l.slug}:${l.finishId}:${l.gb}`}>
              <span>
                {p.name}
                <span className={s.itemSub}>
                  {f.name} · {storageLabel(l.gb)} · ×{l.qty}
                </span>
              </span>
              <span className={s.num}>{formatNPR(unit * l.qty)}</span>
            </li>
          ))}
        </ul>
        <dl className={s.sums}>
          <dt>{c.delivery}</dt>
          <dd>{fee ? formatNPR(fee) : c.free}</dd>
          <dt className={s.totalLabel}>{c.total}</dt>
          <dd className={s.total}>{formatNPR(total)}</dd>
          <dt>{c.vat}</dt>
          <dd>{formatNPR(splitVat(total).vat)}</dd>
        </dl>
        {error ? (
          <p className={s.error} role="alert">
            {error}
          </p>
        ) : null}
        <Button type="submit" block disabled={pending} aria-busy={pending}>
          {pending ? c.placing : method === "connectips" ? c.placePay : c.place}
        </Button>
        <p className={s.terms}>
          {c.terms} <Link href={`/${lang}/returns`}>{t.nav.returns}</Link> · <Link href={`/${lang}/warranty`}>{t.nav.warranty}</Link>
        </p>
      </aside>
    </form>
  );
}
