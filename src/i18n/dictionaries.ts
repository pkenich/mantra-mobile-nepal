import "server-only";
import type { Locale } from "./config";
import type { Dict } from "./en";

const dictionaries: Record<Locale, () => Promise<Dict>> = {
  en: () => import("./en").then((m) => m.default),
  ne: () => import("./ne").then((m) => m.default),
};

export const getDictionary = (locale: Locale): Promise<Dict> => dictionaries[locale]();

export { fill } from "./config";
