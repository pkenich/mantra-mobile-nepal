"use server";

import { createOrder, OrderError, type NewOrder } from "@/lib/orders";

export type PlaceResult = { ok: true; code: string; method: NewOrder["payMethod"]; lang: "en" | "ne" } | { ok: false; error: OrderError["code"] | "generic"; item?: string };

/**
 * Create the order: re-prices every line from the catalogue and holds stock in one
 * transaction. The browser sends choices only (product, finish, storage, quantity).
 */
export async function placeOrder(input: NewOrder): Promise<PlaceResult> {
  try {
    const lang = input.lang === "ne" ? "ne" : "en";
    const order = createOrder({
      lines: (Array.isArray(input.lines) ? input.lines : []).slice(0, 10).map((l) => ({
        slug: String(l.slug),
        finishId: String(l.finishId),
        gb: Number(l.gb),
        qty: Number(l.qty),
      })),
      payMethod: input.payMethod === "later" ? "later" : "connectips",
      lang,
      name: String(input.name ?? "").slice(0, 80),
      phone: String(input.phone ?? "").slice(0, 20),
      email: input.email ? String(input.email).slice(0, 120) : undefined,
      zone: String(input.zone ?? ""),
      address: String(input.address ?? "").slice(0, 300),
      gift: input.gift
        ? {
            toName: String(input.gift.toName ?? "").slice(0, 80),
            toPhone: String(input.gift.toPhone ?? "").slice(0, 20),
            message: String(input.gift.message ?? "").slice(0, 240),
            hidePrice: !!input.gift.hidePrice,
          }
        : undefined,
    });
    return { ok: true, code: order.code, method: order.pay_method, lang };
  } catch (e) {
    if (e instanceof OrderError) return { ok: false, error: e.code, item: e.code === "out_of_stock" ? e.detail : undefined };
    console.error("placeOrder failed", e);
    return { ok: false, error: "generic" };
  }
}
