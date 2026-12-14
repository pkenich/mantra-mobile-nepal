import "server-only";
import { getOrderById } from "@/lib/orders";
import { checkPayment, getPayment } from "@/lib/payments";

/**
 * The gateway sends the customer back with ?TXNID=. That alone proves nothing: we look the
 * TXNID up, ask the validation API, and only then show the result.
 */
export async function handleReturn(req: Request, which: "success" | "failure") {
  const url = new URL(req.url);
  let txnId = url.searchParams.get("TXNID") ?? url.searchParams.get("txnId");
  if (!txnId && req.method === "POST") {
    const form = await req.formData().catch(() => null);
    txnId = (form?.get("TXNID") as string | null) ?? null;
  }
  const p = txnId ? getPayment(txnId) : undefined;
  if (!p) return Response.redirect(new URL("/en/orders/track?missing=1", req.url), 303);
  const after = await checkPayment(p.txn_id, which === "success" ? "success_return" : "failure_return");
  const o = getOrderById(p.order_id)!;
  return Response.redirect(new URL(`/${o.lang}/orders/${o.code}?txn=${after?.status ?? "unknown"}`, req.url), 303);
}
