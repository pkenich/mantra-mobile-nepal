import {
  Instrument_Serif,
  Hanken_Grotesk,
  JetBrains_Mono,
  Tiro_Devanagari_Hindi,
  Mukta,
} from "next/font/google";

/** Headlines: high-contrast serif, roman and italic. */
export const instrument = Instrument_Serif({
  weight: "400",
  style: ["normal", "italic"],
  subsets: ["latin"],
  variable: "--ff-instrument",
  display: "swap",
});

/** Body: clean modern sans. */
export const hanken = Hanken_Grotesk({
  weight: ["400", "500", "600"],
  subsets: ["latin"],
  variable: "--ff-hanken",
  display: "swap",
});

/** Specs, prices and labels: mono with tabular digits. */
export const jetbrains = JetBrains_Mono({
  weight: ["400", "500"],
  subsets: ["latin"],
  variable: "--ff-jetbrains",
  display: "swap",
});

/** Nepali headlines. Loaded without preload so English pages don't pay for it. */
export const tiro = Tiro_Devanagari_Hindi({
  weight: "400",
  style: ["normal", "italic"],
  subsets: ["devanagari"],
  variable: "--ff-tiro",
  display: "swap",
  preload: false,
});

/** Nepali UI and body text. */
export const mukta = Mukta({
  weight: ["400", "500"],
  subsets: ["devanagari"],
  variable: "--ff-mukta",
  display: "swap",
  preload: false,
});

export const fontVariables = [instrument, hanken, jetbrains, tiro, mukta]
  .map((f) => f.variable)
  .join(" ");
