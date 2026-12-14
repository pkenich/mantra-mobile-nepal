"use client";

import { useEffect, useState } from "react";
import s from "./home.module.css";

/**
 * A small fixed caption on wide screens that climbs with the visitor:
 * reads data-altitude="metres|place|time" from the section nearest the middle of the viewport.
 */
export function Altimeter() {
  const [reading, setReading] = useState<{ m: number; place: string; time: string } | null>(null);

  useEffect(() => {
    const sections = Array.from(document.querySelectorAll<HTMLElement>("[data-altitude]"));
    if (!sections.length) return;
    const io = new IntersectionObserver(
      (entries) => {
        const hit = entries.filter((e) => e.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (!hit) return;
        const [m, place, time] = (hit.target as HTMLElement).dataset.altitude!.split("|");
        setReading({ m: Number(m), place, time });
      },
      // A band across the middle of the screen.
      { rootMargin: "-45% 0px -45% 0px", threshold: [0, 0.01] },
    );
    sections.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  if (!reading) return null;
  const metres = new Intl.NumberFormat("en-IN").format(reading.m);
  return (
    <div className={s.altimeter} aria-hidden="true">
      <span className={s.altimeterM}>{metres} m</span>
      <span>
        {reading.place} · {reading.time} NPT
      </span>
    </div>
  );
}
