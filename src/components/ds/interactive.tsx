"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";
import { defaultMood, type Mood } from "@/lib/tokens";
import a from "./atmosphere.module.css";

/* ---------- Motion preferences ---------- */

function canAnimatePointer(): boolean {
  if (typeof window === "undefined") return false;
  return (
    window.matchMedia("(hover: hover) and (pointer: fine)").matches &&
    !window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

export function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);
  return reduced;
}

/* ---------- Cursor light: a copper pool following the pointer over its parent ---------- */

export function CursorLight() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    const host = el?.parentElement;
    if (!el || !host || !canAnimatePointer()) return;
    let frame = 0;
    const onMove = (e: PointerEvent) => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const r = host.getBoundingClientRect();
        el.style.setProperty("--mx", `${e.clientX - r.left}px`);
        el.style.setProperty("--my", `${e.clientY - r.top}px`);
      });
    };
    const onLeave = () => {
      el.style.setProperty("--mx", "-999px");
      el.style.setProperty("--my", "-999px");
    };
    host.addEventListener("pointermove", onMove);
    host.addEventListener("pointerleave", onLeave);
    return () => {
      cancelAnimationFrame(frame);
      host.removeEventListener("pointermove", onMove);
      host.removeEventListener("pointerleave", onLeave);
    };
  }, []);
  return <div ref={ref} className={`${a.layer} ${a.cursorLight}`} aria-hidden="true" />;
}

/* ---------- Edge light: phone edges catch the pointer ---------- */

/**
 * Wraps a <PhoneArt>. Sets --lx / --ly (percent, relative to the phone) from the pointer
 * anywhere on the page, so the highlight on the phone's rim moves as you move.
 */
export function EdgeLit({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || !canAnimatePointer()) return;
    let frame = 0;
    const onMove = (e: PointerEvent) => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const r = el.getBoundingClientRect();
        const x = ((e.clientX - r.left) / r.width) * 100;
        const y = ((e.clientY - r.top) / r.height) * 100;
        el.style.setProperty("--lx", `${Math.max(-40, Math.min(140, x))}%`);
        el.style.setProperty("--ly", `${Math.max(-40, Math.min(140, y))}%`);
      });
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", onMove);
    };
  }, []);
  return (
    <div ref={ref} className={className} style={{ display: "inline-block" }}>
      {children}
    </div>
  );
}

/* ---------- Scroll tilt: objects turn a few degrees as they pass through the viewport ---------- */

export function ScrollTilt({
  children,
  max = 12,
  className,
  style,
}: {
  children: ReactNode;
  /** Maximum rotateY in degrees at the viewport edges. */
  max?: number;
  className?: string;
  style?: CSSProperties;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let frame = 0;
    let visible = false;
    const update = () => {
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight;
      // -1 when the element's centre is at the bottom edge, +1 at the top edge.
      const p = 1 - ((r.top + r.height / 2) / vh) * 2;
      const clamped = Math.max(-1, Math.min(1, p));
      el.style.setProperty("--tilt", `${(-clamped * max).toFixed(2)}deg`);
    };
    const onScroll = () => {
      if (!visible) return;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(update);
    };
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) update();
    });
    io.observe(el);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      io.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
    };
  }, [max]);
  return (
    <div ref={ref} className={className} style={{ perspective: "1200px", ...style }}>
      {children}
    </div>
  );
}

/* ---------- Colour Mood: re-theme the whole page ---------- */

type MoodCtx = { mood: Mood; setMood: (m: Mood) => void; resetMood: () => void };
const MoodContext = createContext<MoodCtx | null>(null);

export function MoodProvider({ children }: { children: ReactNode }) {
  const [mood, setMoodState] = useState<Mood>(defaultMood);
  useEffect(() => {
    const root = document.documentElement.style;
    root.setProperty("--mood-bg", mood.bg);
    root.setProperty("--mood-glow", mood.glow);
    root.setProperty("--mood-accent", mood.accent);
  }, [mood]);
  const setMood = useCallback((m: Mood) => setMoodState(m), []);
  const resetMood = useCallback(() => setMoodState(defaultMood), []);
  const value = useMemo(() => ({ mood, setMood, resetMood }), [mood, setMood, resetMood]);
  return <MoodContext.Provider value={value}>{children}</MoodContext.Provider>;
}

export function useMood(): MoodCtx {
  const ctx = useContext(MoodContext);
  if (!ctx) throw new Error("useMood must be used inside <MoodProvider>");
  return ctx;
}
