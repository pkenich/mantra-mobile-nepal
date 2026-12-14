import type { ComponentProps, CSSProperties, ReactNode } from "react";
import s from "./gallery.module.css";

export type PhoneKind = "pro" | "air" | "base" | "galaxy" | "pixel" | "fold" | "flip";

/** Proportions (height / width) and corner radius (em, out of 100em width) per body. */
const BODY: Record<PhoneKind, { ratio: number; r: number }> = {
  pro: { ratio: 2.095, r: 20 },
  air: { ratio: 2.09, r: 20 },
  base: { ratio: 2.09, r: 20 },
  galaxy: { ratio: 2.1, r: 7 },
  pixel: { ratio: 2.12, r: 18 },
  fold: { ratio: 1.1, r: 6 },
  flip: { ratio: 1.18, r: 14 },
};

const P = (style: CSSProperties) => style;

function Parts({ kind }: { kind: PhoneKind }) {
  const lens = (x: number, y: number, d: number) => (
    <span className={s.lens} style={P({ left: `${x}em`, top: `${y}em`, width: `${d}em`, height: `${d}em` })} />
  );
  switch (kind) {
    case "pro":
      return (
        <>
          <span className={`${s.part} ${s.plateau}`} style={P({ left: "5.5em", top: "5.5em", width: "89em", height: "56em", borderRadius: "15em" })} />
          {lens(11, 10, 21)}
          {lens(11, 33, 21)}
          {lens(35, 21.5, 21)}
        </>
      );
    case "air":
      return (
        <>
          <span className={`${s.part} ${s.plateau}`} style={P({ left: "5em", top: "6em", width: "90em", height: "22em", borderRadius: "11em" })} />
          {lens(10, 9.5, 15)}
        </>
      );
    case "base":
      return (
        <>
          <span className={`${s.part} ${s.plateau}`} style={P({ left: "8em", top: "8em", width: "25em", height: "45em", borderRadius: "12.5em" })} />
          {lens(12, 12, 17)}
          {lens(12, 33, 17)}
        </>
      );
    case "galaxy":
      return (
        <>
          {lens(12, 10, 17)}
          {lens(12, 31, 17)}
          {lens(12, 52, 17)}
          {lens(36, 13, 9)}
        </>
      );
    case "pixel":
      return (
        <>
          <span className={`${s.part} ${s.visor}`} style={P({ left: "0", top: "17em", width: "100em", height: "24em", borderRadius: "12em" })} />
          {lens(14, 21.5, 15)}
          {lens(34, 21.5, 15)}
          {lens(55, 24, 10)}
        </>
      );
    case "fold":
      return (
        <>
          <span className={`${s.part} ${s.screen}`} style={P({ inset: "2.4em", borderRadius: "4em" })} />
          <span className={`${s.part} ${s.crease}`} style={P({ left: "50%", top: "2.4em", bottom: "2.4em", width: "1px" })} />
        </>
      );
    case "flip":
      return (
        <>
          <span className={`${s.part} ${s.screen}`} style={P({ inset: "4em", borderRadius: "10em" })} />
          {lens(12, 60, 18)}
          {lens(36, 60, 18)}
        </>
      );
  }
}

/**
 * CSS-drawn stand-in for a phone. Not a likeness of any real product: replace with
 * licensed renders (lazy-loaded 3D, with this or an image as the fallback).
 */
export function PhoneArt({
  kind,
  finish,
  width,
  label,
  rotate = 0,
  className,
  style,
}: {
  kind: PhoneKind;
  /** CSS background for the body, e.g. a linear-gradient for the finish. */
  finish: string;
  /** Rendered width: px number, or any CSS length such as "var(--hero-w)". */
  width: number | string;
  /** Accessible name, e.g. "iPhone 17 Pro Max in Cosmic Orange". Omit for decorative use. */
  label?: string;
  /** In-plane rotation in degrees. */
  rotate?: number;
  className?: string;
  style?: CSSProperties;
}) {
  const body = BODY[kind];
  const vars = {
    "--w": typeof width === "number" ? `${width}px` : width,
    "--ratio": body.ratio,
    "--r": `${body.r}em`,
    "--finish": finish,
    "--rot": `${rotate}deg`,
    ...style,
  } as CSSProperties;
  return (
    <div
      className={`${s.phone} ${className ?? ""}`}
      style={vars}
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      <Parts kind={kind} />
    </div>
  );
}

/** Height in px of a PhoneArt of a given kind and width. */
export const phoneHeight = (kind: PhoneKind, width: number) => Math.round(width * BODY[kind].ratio);

export function Plinth({ children, className, style }: { children?: ReactNode; className?: string; style?: CSSProperties }) {
  return (
    <div className={`${s.plinth} ${className ?? ""}`} style={style}>
      {children}
    </div>
  );
}

export function Swatch({
  name,
  finish,
  selected,
  size = 38,
  ...rest
}: {
  name: string;
  finish: string;
  selected: boolean;
  size?: number;
} & Omit<ComponentProps<"button">, "children">) {
  return (
    <button
      type="button"
      className={s.swatch}
      aria-pressed={selected}
      style={{ "--size": `${size}px`, "--finish": finish } as CSSProperties}
      {...rest}
    >
      <span className={s.swatchRing}>
        <span className={s.swatchDot} />
      </span>
      <span className={s.swatchName}>{name}</span>
    </button>
  );
}
