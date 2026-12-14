import Image from "next/image";
import type { CSSProperties } from "react";
import images from "@/lib/catalogue/images.json";
import { PhoneArt, type PhoneKind } from "./gallery";
import s from "./gallery.module.css";

type Photo = { src: string; w: number; h: number };
const manifest = images as Record<string, Record<string, { back?: Photo; front?: Photo }>>;

/** The licensed photo of a product in a finish, if one has been supplied (see scripts/scan-phone-images.mjs). */
export function phonePhoto(slug: string, finishId: string, side: "back" | "front" = "back"): Photo | undefined {
  return manifest[slug]?.[finishId]?.[side];
}

/**
 * A product's phone: the licensed photo when there is one, else the drawn stand-in.
 * Both take the same width, so layouts don't change when photos arrive.
 */
export function Phone({
  slug,
  finishId,
  kind,
  finish,
  width,
  side = "back",
  label,
  rotate = 0,
  preload = false,
  sizes = "(max-width: 760px) 60vw, 420px",
  className,
}: {
  slug: string;
  finishId: string;
  kind: PhoneKind;
  /** The finish's CSS body, used by the drawn fallback. */
  finish: string;
  width: number | string;
  side?: "back" | "front";
  label?: string;
  rotate?: number;
  /** For the page's main image (LCP). */
  preload?: boolean;
  sizes?: string;
  className?: string;
}) {
  const photo = phonePhoto(slug, finishId, side);
  if (!photo) return <PhoneArt kind={kind} finish={finish} width={width} label={label} rotate={rotate} className={className} />;
  const style = {
    "--w": typeof width === "number" ? `${width}px` : width,
    "--rot": `${rotate}deg`,
    aspectRatio: `${photo.w} / ${photo.h}`,
  } as CSSProperties;
  return (
    <span className={`${s.photo} ${className ?? ""}`} style={style}>
      <Image
        src={photo.src}
        alt={label ?? ""}
        fill
        sizes={sizes}
        preload={preload}
        loading={preload ? "eager" : "lazy"}
        className={s.photoImg}
      />
    </span>
  );
}
