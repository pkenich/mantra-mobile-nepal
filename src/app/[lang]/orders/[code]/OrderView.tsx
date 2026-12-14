import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { hasLocale } from "@/i18n/config";
import { fill, getDictionary } from "@/i18n/dictionaries";
import { storageLabel } from "@/lib/catalogue";
import { maxTxnPaisa } from "@/lib/connectips/config";
import { getZone } from "@/lib/delivery";
import { formatNPR, formatNPTDateTime, splitVat } from "@/lib/format";
import { getLines, getOrderByCode } from "@/lib/orders";
import { checkPayment, paymentsFor, type PaymentStatus } from "@/lib/payments";
import { whatsapp } from "@/lib/site";
import { Button, ButtonLink, Kicker, Tag } from "@/components/ds/primitives";
import { Contours, Grain } from "@/components/ds/atmosphere";
import p from "@/components/shop/page.module.css";
import { AutoRefresh } from "./AutoRefresh";
import s from "./order.module.css";

const TXN_KEYS: PaymentStatus[] = ["success", "failed", "abandoned", "pending", "initiated", "error"];

export async function OrderView({ params, searchParams }: Pick<PageProps<"/[lang]/orders/[code]">, "params" | "searchParams">) {
  await connection();
  const { lang, code } = await params;
  const sp = await searchParams;
  if (!hasLocale(lang)) notFound();
  const t = await getDictionary(lang);
  let order = getOrderByCode(code);
  if (!order) notFound();

  // Rendered per request (behind connection()), so the clock is read once here on purpose.
  const now = requestTime();

  // Viewing the page is a good moment to ask connectIPS about anything unresolved and due.
  for (const pay of paymentsFor(order.id)) {
    if ((pay.status === "initiated" || pay.status === "pending") && (pay.next_check_at ?? 0) <= now) await checkPayment(pay.txn_id, "recheck");
  }
  order = getOrderByCode(code)!;
  const lines = getLines(order.id);
  const payments = paymentsFor(order.id);
  const latest = payments[0];
  const inFlight = payments.some((x) => x.status === "initiated" || x.status === "pending");
  const o = t.order;

  const holding = order.status === "awaiting_payment" || order.status === "reserved";
  // An "initiated" attempt (customer left the bank page) doesn't block a retry: startPayment re-checks
  // it first. A "pending" one might still be processing, so no second payment until it settles.
  const processing = payments.some((x) => x.status === "pending");
  const canPay = holding && !processing && (order.hold_until ?? 0) > now;
  const overLimit = order.total_paisa > maxTxnPaisa();
  const zone = getZone(order.zone);
  const txnParam = typeof sp.txn === "string" ? sp.txn : undefined;
  const txnShown = (txnParam && (TXN_KEYS as string[]).includes(txnParam) ? txnParam : latest?.status) as PaymentStatus | undefined;
  const payParam = typeof sp.pay === "string" && sp.pay in o.payMsg ? (sp.pay as keyof typeof o.payMsg) : undefined;

  return (
    <section className={p.wrap} aria-labelledby="order-title">
      <Contours variant="a" />
      {inFlight ? <AutoRefresh /> : null}
      <Kicker>
        {o.kicker} · <span className="num">{order.code}</span>
      </Kicker>
      <h1 id="order-title" className={p.title}>
        {o.status[order.status]}
      </h1>
      <p className={p.line}>{fill(o.line[order.status], { time: order.hold_until ? formatNPTDateTime(order.hold_until) : "" })}</p>

      <div className={s.notices}>
        {txnShown && (txnParam || inFlight || txnShown === "error") ? (
          <p className={txnShown === "success" ? s.ok : txnShown === "failed" || txnShown === "abandoned" ? s.bad : s.wait} role="status">
            {o.txn[txnShown]}
          </p>
        ) : null}
        {payParam ? <p className={s.wait}>{o.payMsg[payParam]}</p> : null}
        {order.flag ? <p className={s.wait}>{o.help}</p> : null}
      </div>

      {canPay ? (
        <div className={s.pay}>
          {overLimit ? <p className={s.wait}>{fill(t.checkout.limitWarn, { limit: formatNPR(maxTxnPaisa()) })}</p> : null}
          <form method="POST" action="/api/connectips/pay" className={s.payForm}>
            <input type="hidden" name="code" value={order.code} />
            {overLimit ? <input type="hidden" name="over" value="1" /> : null}
            <Button type="submit" variant={overLimit ? "outline" : "copper"}>
              {overLimit ? o.payOver : fill(o.pay, { amount: formatNPR(order.total_paisa) })}
            </Button>
            {overLimit ? (
              <ButtonLink href={whatsapp.href} prefetch={false}>
                {o.reserveInstead}
              </ButtonLink>
            ) : null}
          </form>
        </div>
      ) : null}

      <div className={s.grid}>
        <div>
          <h2 className={s.h2}>{o.items}</h2>
          <ul className={s.items}>
            {lines.map((l) => (
              <li key={l.id}>
                <Link href={`/${lang}/phones/${l.slug}`} className={s.itemName}>
                  {l.name}
                </Link>
                <span className={s.itemSub}>
                  {l.finish_name} · {storageLabel(l.gb)} · ×{l.qty}
                </span>
                <span className={s.itemPrice}>{formatNPR(l.unit_paisa * l.qty)}</span>
              </li>
            ))}
          </ul>
          <dl className={s.sums}>
            <dt>{t.checkout.delivery}</dt>
            <dd>{order.delivery_paisa ? formatNPR(order.delivery_paisa) : t.checkout.free}</dd>
            <dt>{t.checkout.total}</dt>
            <dd className={s.total}>{formatNPR(order.total_paisa)}</dd>
            <dt>{t.checkout.vat}</dt>
            <dd>{formatNPR(splitVat(order.total_paisa).vat)}</dd>
          </dl>
        </div>
        <div className={s.side}>
          <div>
            <h2 className={s.h3}>{o.deliverTo}</h2>
            <p className={p.body}>
              {order.gift ? fill(o.giftFor, { name: order.gift_to_name ?? "" }) : order.name.split(" ")[0]}
              <br />
              {zone ? (lang === "ne" ? zone.nameNe : zone.name) : order.zone} · {zone ? (lang === "ne" ? zone.timeNe : zone.time) : ""}
            </p>
          </div>
          {payments.length ? (
            <div>
              <h2 className={s.h3}>{o.payments}</h2>
              <ul className={s.payments}>
                {payments.map((x) => (
                  <li key={x.txn_id}>
                    <span className="num">{x.txn_id}</span>
                    <Tag tone={x.status === "success" ? "ok" : x.status === "pending" || x.status === "initiated" ? "warn" : x.status === "error" ? "error" : "neutral"}>
                      {x.status}
                    </Tag>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
          <p className={p.fine}>{fill(o.keep, { code: order.code })}</p>
          <ButtonLink variant="outline" href={whatsapp.href} prefetch={false}>
            {t.cta.whatsapp}
          </ButtonLink>
        </div>
      </div>
      <Grain />
    </section>
  );
}

function requestTime() {
  return Date.now();
}
