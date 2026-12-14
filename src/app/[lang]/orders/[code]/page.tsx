import type { Metadata } from "next";
import { Suspense } from "react";
import s from "@/components/shop/page.module.css";
import { OrderView } from "./OrderView";

export const metadata: Metadata = { title: "Order", robots: { index: false, follow: false } };

/** Order pages are personal and live: rendered per request, never prerendered. */
export default function OrderPage({ params, searchParams }: PageProps<"/[lang]/orders/[code]">) {
  return (
    <Suspense fallback={<section className={s.wrap} style={{ minHeight: 640 }} aria-busy="true" />}>
      <OrderView params={params} searchParams={searchParams} />
    </Suspense>
  );
}
