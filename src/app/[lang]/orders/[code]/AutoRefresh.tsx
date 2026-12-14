"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

/** While a payment is being confirmed, look again every 20 seconds. */
export function AutoRefresh({ every = 20_000 }: { every?: number }) {
  const router = useRouter();
  useEffect(() => {
    const id = setInterval(() => router.refresh(), every);
    return () => clearInterval(id);
  }, [router, every]);
  return null;
}
