"use client";

import { useSyncExternalStore } from "react";

/**
 * The bag lives in the browser until checkout. It stores only what was chosen, never a price:
 * the server prices every line again from the catalogue, and checks stock, when the order is made.
 */
export type CartLine = { slug: string; finishId: string; gb: number; qty: number };

const KEY = "mmn_cart";
const MAX_QTY = 3;
const EMPTY: CartLine[] = [];

let cache: CartLine[] | null = null;
const listeners = new Set<() => void>();

function read(): CartLine[] {
  if (cache) return cache;
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    cache = Array.isArray(raw)
      ? raw.filter(
          (l): l is CartLine =>
            typeof l?.slug === "string" && typeof l?.finishId === "string" && Number.isInteger(l?.gb) && Number.isInteger(l?.qty),
        )
      : [];
  } catch {
    cache = [];
  }
  return cache;
}

function write(lines: CartLine[]) {
  cache = lines;
  try {
    localStorage.setItem(KEY, JSON.stringify(lines));
  } catch {
    /* private mode: the bag lasts for this visit */
  }
  listeners.forEach((l) => l());
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY) {
      cache = null;
      cb();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(cb);
    window.removeEventListener("storage", onStorage);
  };
}

const same = (a: CartLine, b: Omit<CartLine, "qty">) => a.slug === b.slug && a.finishId === b.finishId && a.gb === b.gb;

export const cart = {
  add(line: Omit<CartLine, "qty">, qty = 1) {
    const lines = read();
    const found = lines.find((l) => same(l, line));
    write(
      found
        ? lines.map((l) => (l === found ? { ...l, qty: Math.min(MAX_QTY, l.qty + qty) } : l))
        : [...lines, { ...line, qty: Math.min(MAX_QTY, qty) }],
    );
  },
  setQty(line: Omit<CartLine, "qty">, qty: number) {
    if (qty <= 0) return cart.remove(line);
    write(read().map((l) => (same(l, line) ? { ...l, qty: Math.min(MAX_QTY, qty) } : l)));
  },
  remove(line: Omit<CartLine, "qty">) {
    write(read().filter((l) => !same(l, line)));
  },
  clear() {
    write([]);
  },
  MAX_QTY,
};

/** Lines in the bag. Empty during server rendering and the first client render. */
export function useCart(): CartLine[] {
  return useSyncExternalStore(subscribe, read, () => EMPTY);
}

export function useCartCount(): number {
  return useCart().reduce((n, l) => n + l.qty, 0);
}
