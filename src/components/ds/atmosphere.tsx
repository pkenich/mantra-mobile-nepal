import { useId } from "react";
import s from "./atmosphere.module.css";

/**
 * Thin divider inspired by Palpali Dhaka weaving: a band of lozenges and stepped
 * triangles in copper. Geometric reference only; no traditional motif is copied.
 */
export function DhakaBand({ className }: { className?: string }) {
  const id = useId().replace(/:/g, "");
  return (
    <svg className={`${s.dhaka} ${className ?? ""}`} aria-hidden="true" focusable="false" preserveAspectRatio="none">
      <defs>
        <pattern id={`dhaka-${id}`} width="18" height="12" patternUnits="userSpaceOnUse" y="0.5">
          <path d="M9 1.5 L14 6 L9 10.5 L4 6 Z" fill="none" stroke="#C9885A" strokeOpacity=".7" strokeWidth="1" />
          <path d="M9 4.5 L10.5 6 L9 7.5 L7.5 6 Z" fill="#C9885A" fillOpacity=".55" />
          <path d="M0 0 L2.5 2.5 L0 5 Z M18 0 L15.5 2.5 L18 5 Z M0 12 L2.5 9.5 L0 7 Z M18 12 L15.5 9.5 L18 7 Z" fill="#C9885A" fillOpacity=".35" />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#dhaka-${id})`} />
    </svg>
  );
}

/** SVG fractal-noise film grain. Place inside a positioned parent. */
export function Grain() {
  const id = useId().replace(/:/g, "");
  return (
    <svg className={`${s.layer} ${s.grain}`} aria-hidden="true" focusable="false">
      <filter id={`grain-${id}`}>
        <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" stitchTiles="stitch" />
        <feColorMatrix type="saturate" values="0" />
      </filter>
      <rect width="100%" height="100%" filter={`url(#grain-${id})`} />
    </svg>
  );
}

export function Spotlight() {
  return <div className={`${s.layer} ${s.spotlight}`} aria-hidden="true" />;
}

/** Colour Mood glow. Position with --glow-x / --glow-y on the parent. */
export function Glow() {
  return <div className={`${s.layer} ${s.glow}`} aria-hidden="true" />;
}

/** Two soft drifting clouds. Set --mist-top on the parent to place them. */
export function Mist() {
  return <div className={`${s.layer} ${s.mist}`} aria-hidden="true" />;
}

/** Slowly drifting mountain contour lines. */
export function Contours({ variant = "a" }: { variant?: "a" | "b" }) {
  const paths =
    variant === "a"
      ? [
          "M-20 420 C200 380 320 300 520 330 S860 250 1300 300",
          "M-20 460 C240 420 360 350 560 372 S900 300 1300 350",
          "M-20 380 C180 330 300 250 500 285 S840 200 1300 250",
          "M-20 340 C160 280 280 200 480 240 S820 150 1300 200",
          "M-20 500 C260 470 420 410 620 420 S960 360 1300 400",
        ]
      : [
          "M-20 200 C220 240 380 160 600 190 S980 120 1300 160",
          "M-20 250 C240 290 420 210 640 236 S1000 170 1300 210",
          "M-20 300 C260 330 440 260 680 284 S1020 220 1300 260",
          "M-20 150 C200 190 360 110 580 140 S960 70 1300 110",
        ];
  return (
    <svg
      className={`${s.layer} ${s.contours}`}
      viewBox="0 0 1280 520"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      focusable="false"
    >
      {paths.map((d) => (
        <path key={d} d={d} />
      ))}
    </svg>
  );
}

export { s as atmosphereStyles };
