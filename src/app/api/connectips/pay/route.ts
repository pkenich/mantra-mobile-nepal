import { connection } from "next/server";
import { isConfigured } from "@/lib/connectips/config";
import { getOrderByCode } from "@/lib/orders";
import { startPayment } from "@/lib/payments";

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

/**
 * POST { code, over? } from the order page. Creates the TXNID, signs the request on the
 * server, and returns a page that posts the signed fields to connectIPS.
 */
export async function POST(req: Request) {
  await connection();
  const form = await req.formData();
  const code = String(form.get("code") ?? "");
  const order = getOrderByCode(code);
  if (!order) return new Response("Order not found", { status: 404 });
  const back = (reason: string) => Response.redirect(new URL(`/${order.lang}/orders/${order.code}?pay=${reason}`, req.url), 303);
  if (!isConfigured()) return back("unavailable");

  const r = await startPayment(order.id, { allowOverLimit: form.get("over") === "1" });
  if (!r.ok) return back(r.reason);

  const ne = order.lang === "ne";
  const inputs = Object.entries(r.form.fields)
    .map(([k, v]) => `<input type="hidden" name="${esc(k)}" value="${esc(v)}">`)
    .join("");
  const html = `<!doctype html><html lang="${ne ? "ne-NP" : "en-NP"}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>connectIPS</title>
<style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#07090D;color:#F2F5F7;font:16px/1.5 system-ui,sans-serif;text-align:center}p{color:#9aa3ae;font-size:14px}button{margin-top:16px;min-height:52px;padding:0 24px;border:0;border-radius:4px;background:#C9885A;color:#07090D;font:inherit;cursor:pointer}</style></head>
<body><form id="f" method="POST" action="${esc(r.form.action)}">${inputs}
<h1 style="font-weight:400">${ne ? "connectIPS मा लैजाँदै…" : "Taking you to connectIPS…"}</h1>
<p>${ne ? "रकम" : "Amount"}: Rs ${(order.total_paisa / 100).toLocaleString("en-IN")} · ${esc(order.code)}</p>
<noscript><button type="submit">${ne ? "जारी राख्नुहोस्" : "Continue"}</button></noscript></form>
<script>document.getElementById("f").submit()</script></body></html>`;
  return new Response(html, { headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" } });
}
