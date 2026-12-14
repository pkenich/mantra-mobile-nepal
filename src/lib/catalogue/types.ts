import type { Finish } from "../finishes";
import type { PhoneKind } from "@/components/ds/gallery";

export type RoomId = "apple" | "samsung" | "google" | "other";

export type StorageOption = {
  /** e.g. 256 */
  gb: number;
  /** Price in paisa, VAT included. */
  pricePaisa: number;
};

/** Stock is per finish and storage: key `${finishId}:${gb}`. */
export type StockMap = Record<string, number>;

export type Product = {
  slug: string;
  room: RoomId;
  brand: string;
  name: string;
  /** Short name for tight captions, e.g. "17 Pro Max". */
  shortName: string;
  kind: PhoneKind;
  finishes: Finish[];
  storage: StorageOption[];
  stock: StockMap;
  dimensionsMm: { h: number; w: number; d: number; note?: string };
  weightG: number;
  /** Plain-language highlights: what it means for you, not marketing copy. */
  highlights: string[];
  specs: [string, string][];
  inTheBox: string[];
  warranty: { months: number; provider: string };
  /** For the quiz. 1..5 */
  scores: { camera: number; battery: number; compact: number };
  /** Featured position in its room (lower first). */
  order: number;
};

export type Room = {
  id: RoomId;
  numeral: string;
  title: string;
  maker: string;
  blurb: string;
};
