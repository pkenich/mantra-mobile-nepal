/**
 * JS mirror of src/styles/tokens.css for values that code needs (motion, mood themes).
 * Keep the two in step.
 */

export const color = {
  ink: "#07090D",
  slate: "#121722",
  glacier: "#F2F5F7",
  copper: "#C9885A",
  copperHover: "#E0A57B",
  blush: "#E9D6C6",
  muted: "#9AA3AE",
  line: "#2A313C",
} as const;

export const motion = {
  ease: [0.2, 0.7, 0.2, 1] as const,
  easeCss: "cubic-bezier(.2,.7,.2,1)",
  fast: 400,
  base: 600,
  slow: 800,
  /** Opening ridge animation must stay under 2 s. */
  opening: 1800,
} as const;

/** A Colour Mood theme. Applied to the page through CSS variables. */
export type Mood = {
  /** Page background. Kept very dark so every text token still passes contrast. */
  bg: string;
  /** Spotlight glow behind objects. */
  glow: string;
  /** Italic accent words in headlines. */
  accent: string;
};

export const defaultMood: Mood = {
  bg: color.ink,
  glow: "rgba(242,245,247,.09)",
  accent: color.blush,
};

/** Altitude captions climb from Kathmandu at dusk to the summit at sunrise. */
export const altitudes = [
  { m: 1400, place: "Kathmandu", time: "18:40" },
  { m: 2000, place: "Chandragiri", time: "19:12" },
  { m: 2860, place: "Lukla", time: "19:40" },
  { m: 3440, place: "Namche", time: "20:05" },
  { m: 4410, place: "Dingboche", time: "20:50" },
  { m: 5364, place: "Base Camp", time: "21:30" },
  { m: 6119, place: "Lobuche", time: "22:40" },
  { m: 7906, place: "South Col", time: "03:10" },
  { m: 8848, place: "Summit", time: "05:52" },
] as const;
