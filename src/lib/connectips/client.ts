import "server-only";
import { getConfig } from "./config";
import { signToken } from "./sign";

/**
 * connectIPS wire format. VERIFY against doc.connectips.com before go-live:
 *  - payment: browser POSTs the form fields to the gateway login page
 *  - TOKEN signs "MERCHANTID=..,APPID=..,APPNAME=..,TXNID=..,TXNDATE=..,TXNCRNCY=..,TXNAMT=..,
 *    REFERENCEID=..,REMARKS=..,PARTICULARS=..,TOKEN=TOKEN"
 *  - validation and detail APIs: JSON POST, HTTP Basic (appId : app password), token signs
 *    "MERCHANTID=..,APPID=..,REFERENCEID=<TXNID>,TXNAMT=.."
 *  - success and failure redirects carry ?TXNID=..
 */

export type PaymentForm = { action: string; fields: Record<string, string> };

/** dd-MM-yyyy in Nepal time. */
export function txnDate(d = new Date()): string {
  const parts = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Kathmandu", day: "2-digit", month: "2-digit", year: "numeric" }).formatToParts(d);
  const g = (t: string) => parts.find((p) => p.type === t)!.value;
  return `${g("day")}-${g("month")}-${g("year")}`;
}

/** Keep free text inside the gateway's limits and character set. */
const clean = (s: string, max: number) => s.replace(/[^A-Za-z0-9 .\-]/g, " ").replace(/\s+/g, " ").trim().slice(0, max);

export function buildPaymentForm(p: { txnId: string; amountPaisa: number; referenceId: string; remarks: string; particulars: string; date?: Date }): PaymentForm {
  const c = getConfig();
  const fields = {
    MERCHANTID: c.merchantId,
    APPID: c.appId,
    APPNAME: c.appName,
    TXNID: p.txnId,
    TXNDATE: txnDate(p.date),
    TXNCRNCY: "NPR",
    TXNAMT: String(p.amountPaisa),
    REFERENCEID: clean(p.referenceId, 20),
    REMARKS: clean(p.remarks, 50),
    PARTICULARS: clean(p.particulars, 100),
  };
  const message = Object.entries(fields)
    .map(([k, v]) => `${k}=${v}`)
    .concat("TOKEN=TOKEN")
    .join(",");
  return { action: c.gatewayUrl, fields: { ...fields, TOKEN: signToken(message) } };
}

export type GatewayStatus = "SUCCESS" | "FAILED" | "ERROR";
export type ValidationResult = {
  /** What the gateway said, or NETWORK if we could not get an answer. */
  status: GatewayStatus | "NETWORK";
  statusDesc: string;
  referenceId?: string;
  txnAmt?: number;
  raw: unknown;
};

async function call(url: string, txnId: string, amountPaisa: number): Promise<ValidationResult> {
  const c = getConfig();
  const token = signToken(`MERCHANTID=${c.merchantId},APPID=${c.appId},REFERENCEID=${txnId},TXNAMT=${amountPaisa}`);
  const body = { merchantId: Number(c.merchantId), appId: c.appId, referenceId: txnId, txnAmt: amountPaisa, token };
  try {
    const res = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Basic ${Buffer.from(`${c.appId}:${c.appPassword}`).toString("base64")}`,
      },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(15_000),
      cache: "no-store",
    });
    const raw = await res.json().catch(() => null);
    if (!res.ok || !raw) return { status: "NETWORK", statusDesc: `HTTP ${res.status}`, raw };
    const status = String(raw.status ?? "").toUpperCase();
    return {
      status: status === "SUCCESS" || status === "FAILED" ? status : "ERROR",
      statusDesc: String(raw.statusDesc ?? ""),
      referenceId: raw.referenceId != null ? String(raw.referenceId) : undefined,
      txnAmt: raw.txnAmt != null ? Number(raw.txnAmt) : undefined,
      raw,
    };
  } catch (e) {
    return { status: "NETWORK", statusDesc: e instanceof Error ? e.message : String(e), raw: null };
  }
}

/** The only source of truth for "paid". */
export const validateTxn = (txnId: string, amountPaisa: number) => call(getConfig().validationUrl, txnId, amountPaisa);
/** Fuller record, used by the daily reconciliation. */
export const getTxnDetail = (txnId: string, amountPaisa: number) => call(getConfig().detailUrl, txnId, amountPaisa);
