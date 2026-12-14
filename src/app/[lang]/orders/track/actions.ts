"use server";

import { redirect } from "next/navigation";
import { findOrderForCustomer } from "@/lib/orders";

export async function trackOrder(_prev: { notFound: boolean }, fd: FormData): Promise<{ notFound: boolean }> {
  const lang = fd.get("lang") === "ne" ? "ne" : "en";
  const o = findOrderForCustomer(String(fd.get("code") ?? "").slice(0, 20), String(fd.get("phone") ?? "").slice(0, 20));
  if (!o) return { notFound: true };
  redirect(`/${lang}/orders/${o.code}`);
}
