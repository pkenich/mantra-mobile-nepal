import { products, rooms } from "./data";
import type { Product, RoomId } from "./types";

export type { Product, Room, RoomId, StorageOption } from "./types";
export { rooms };

export function allProducts(): Product[] {
  return products;
}

export function getProduct(slug: string): Product | undefined {
  return products.find((p) => p.slug === slug);
}

export function productsInRoom(room: RoomId): Product[] {
  return products.filter((p) => p.room === room).sort((a, b) => a.order - b.order);
}

export function getRoom(id: string) {
  return rooms.find((r) => r.id === id);
}

/** Lowest price across storage options, in paisa. */
export function fromPrice(p: Product): number {
  return Math.min(...p.storage.map((s) => s.pricePaisa));
}

export function stockFor(p: Product, finishId: string, gb: number): number {
  return p.stock[`${finishId}:${gb}`] ?? 0;
}

export function totalStock(p: Product): number {
  return Object.values(p.stock).reduce((a, b) => a + b, 0);
}

/** Shared-element transition name for a product's phone art. */
export const phoneTransitionName = (slug: string) => `phone-${slug}`;

/** "1 TB" for 1024, else "256 GB". */
export const storageLabel = (gb: number) => (gb >= 1024 ? `${gb / 1024} TB` : `${gb} GB`);
