import type { Mood } from "./tokens";

/**
 * Finish swatches and the Colour Mood each one sets.
 * Names are placeholders until the catalogue is confirmed. Every mood background stays dark
 * enough that all text tokens keep 4.5:1 contrast.
 */
export type Finish = {
  id: string;
  name: string;
  /** CSS background for swatches and placeholder phone bodies. */
  body: string;
  mood: Mood;
};

export const finishes = {
  cosmicOrange: {
    id: "cosmic-orange",
    name: "Cosmic Orange",
    body: "linear-gradient(160deg,#E39060,#B65A2E 60%,#86401F)",
    mood: { bg: "#0B0908", glow: "rgba(224,138,85,.20)", accent: "#F0D0B8" },
  },
  deepBlue: {
    id: "deep-blue",
    name: "Deep Blue",
    body: "linear-gradient(160deg,#4A5B80,#26324A 60%,#182032)",
    mood: { bg: "#070A12", glow: "rgba(96,128,200,.22)", accent: "#C9D6EE" },
  },
  silver: {
    id: "silver",
    name: "Silver",
    body: "linear-gradient(160deg,#E4E8EC,#B9C0C8 60%,#9AA2AB)",
    mood: { bg: "#090A0C", glow: "rgba(228,232,236,.14)", accent: "#EEF1F4" },
  },
  mistBlue: {
    id: "mist-blue",
    name: "Mist Blue",
    body: "linear-gradient(160deg,#D2E2EC,#A8BFCE 60%,#86A0B2)",
    mood: { bg: "#080B0E", glow: "rgba(168,200,222,.16)", accent: "#D8E6EF" },
  },
  lavender: {
    id: "lavender",
    name: "Lavender",
    body: "linear-gradient(160deg,#DCD0EA,#AE9CC6 60%,#8E7CA8)",
    mood: { bg: "#0A0810", glow: "rgba(196,166,236,.18)", accent: "#E6DAF2" },
  },
  titaniumSilverblue: {
    id: "titanium-silverblue",
    name: "Titanium Silverblue",
    body: "linear-gradient(160deg,#B4C2D0,#7C8C9E 60%,#5A6878)",
    mood: { bg: "#080B0F", glow: "rgba(170,196,224,.17)", accent: "#DCE6F0" },
  },
  titaniumBlack: {
    id: "titanium-black",
    name: "Titanium Black",
    body: "linear-gradient(160deg,#3E434B,#22262C 60%,#15171B)",
    mood: { bg: "#07090D", glow: "rgba(242,245,247,.08)", accent: "#E9D6C6" },
  },
  obsidian: {
    id: "obsidian",
    name: "Obsidian",
    body: "linear-gradient(160deg,#454951,#22252B 60%,#16181C)",
    mood: { bg: "#07090D", glow: "rgba(242,245,247,.09)", accent: "#E9D6C6" },
  },
  porcelain: {
    id: "porcelain",
    name: "Porcelain",
    body: "linear-gradient(160deg,#EFEAE1,#CFC7B9 60%,#ADA597)",
    mood: { bg: "#0B0A08", glow: "rgba(239,234,225,.14)", accent: "#F1E9DC" },
  },
  moonstone: {
    id: "moonstone",
    name: "Moonstone",
    body: "linear-gradient(160deg,#8C97A8,#5E6878 60%,#424A57)",
    mood: { bg: "#080A0E", glow: "rgba(140,151,168,.18)", accent: "#D5DCE6" },
  },
} satisfies Record<string, Finish>;

export type FinishKey = keyof typeof finishes;
