import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { formatNPR } from "@/lib/format";
import s from "./primitives.module.css";

const cx = (...c: (string | false | undefined | null)[]) => c.filter(Boolean).join(" ");

/* ---------- Button ---------- */

type ButtonVariant = "copper" | "outline" | "ghost";
type ButtonBase = { variant?: ButtonVariant; block?: boolean; icon?: boolean; className?: string };

export function Button({
  variant = "copper",
  block,
  icon,
  className,
  ...rest
}: ButtonBase & ComponentProps<"button">) {
  return (
    <button
      className={cx(s.button, s[variant], block && s.block, icon && s.iconButton, className)}
      {...rest}
    />
  );
}

export function ButtonLink({
  variant = "copper",
  block,
  icon,
  className,
  ...rest
}: ButtonBase & ComponentProps<typeof Link>) {
  return (
    <Link
      className={cx(s.button, s[variant], block && s.block, icon && s.iconButton, className)}
      {...rest}
    />
  );
}

/* ---------- Kicker ---------- */

export function Kicker({
  tone = "copper",
  as: Tag = "span",
  children,
  className,
}: {
  tone?: "copper" | "muted" | "faint";
  as?: "span" | "p" | "div";
  children: ReactNode;
  className?: string;
}) {
  const toneClass = tone === "copper" ? s.kickerCopper : tone === "muted" ? s.kickerMuted : s.kickerFaint;
  return <Tag className={cx(s.kicker, toneClass, className)}>{children}</Tag>;
}

/** "3,440 M · NAMCHE · 20:05" */
export function Altitude({ m, place, time, className }: { m: number; place: string; time?: string; className?: string }) {
  const metres = new Intl.NumberFormat("en-IN").format(m);
  return (
    <Kicker tone="faint" className={className}>
      {metres} m · {place}
      {time ? ` · ${time}` : ""}
    </Kicker>
  );
}

/* ---------- Price ---------- */

export function Price({
  paisa,
  from,
  fromLabel = "From",
  vatLabel,
  className,
}: {
  paisa: number;
  from?: boolean;
  fromLabel?: string;
  /** e.g. "incl. VAT". Omit to hide. */
  vatLabel?: string;
  className?: string;
}) {
  return (
    <span className={cx(s.price, className)}>
      {from ? `${fromLabel} ` : ""}
      {formatNPR(paisa)}
      {vatLabel ? <span className={s.priceNote}> {vatLabel}</span> : null}
    </span>
  );
}

/* ---------- Plaque: museum caption under an object ---------- */

export function Plaque({
  kicker,
  title,
  price,
  className,
}: {
  kicker?: ReactNode;
  title: ReactNode;
  price?: ReactNode;
  className?: string;
}) {
  return (
    <div className={cx(s.plaque, className)}>
      {kicker ? <Kicker tone="muted">{kicker}</Kicker> : null}
      <span className={s.plaqueTitle}>{title}</span>
      {price ? <span className={s.plaquePrice}>{price}</span> : null}
    </div>
  );
}

/* ---------- Spec list ---------- */

export function SpecList({ rows, className }: { rows: [ReactNode, ReactNode][]; className?: string }) {
  return (
    <dl className={cx(s.specs, className)}>
      {rows.map(([k, v], i) => (
        <div key={i} style={{ display: "contents" }}>
          <dt>{k}</dt>
          <dd>{v}</dd>
        </div>
      ))}
    </dl>
  );
}

/* ---------- Field ---------- */

export function Field({
  label,
  hint,
  error,
  id,
  children,
}: {
  label: ReactNode;
  hint?: ReactNode;
  error?: ReactNode;
  id: string;
  children: ReactNode;
}) {
  return (
    <div className={s.field}>
      <label htmlFor={id} className={s.fieldLabel}>
        {label}
      </label>
      {children}
      {error ? (
        <p id={`${id}-error`} className={s.errorText} role="alert">
          {error}
        </p>
      ) : hint ? (
        <p id={`${id}-hint`} className={s.hint}>
          {hint}
        </p>
      ) : null}
    </div>
  );
}

export function Input({ className, ...rest }: ComponentProps<"input">) {
  return <input className={cx(s.input, className)} {...rest} />;
}

export function Select({ className, ...rest }: ComponentProps<"select">) {
  return <select className={cx(s.input, className)} {...rest} />;
}

export function Textarea({ className, ...rest }: ComponentProps<"textarea">) {
  return <textarea className={cx(s.input, className)} {...rest} />;
}

/* ---------- Status tag (always a word, never colour alone) ---------- */

export function Tag({ tone = "neutral", children }: { tone?: "neutral" | "ok" | "warn" | "error"; children: ReactNode }) {
  const t = tone === "ok" ? s.tagOk : tone === "warn" ? s.tagWarn : tone === "error" ? s.tagError : undefined;
  return <span className={cx(s.tag, t)}>{children}</span>;
}

export { cx };
