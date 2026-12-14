"use client";

import { useState, type CSSProperties } from "react";
import { finishes } from "@/lib/finishes";
import { EdgeLit, ScrollTilt, useMood } from "@/components/ds/interactive";
import { PhoneArt, Swatch } from "@/components/ds/gallery";
import { Glow } from "@/components/ds/atmosphere";
import { Kicker } from "@/components/ds/primitives";

const demo = [finishes.cosmicOrange, finishes.deepBlue, finishes.titaniumSilverblue, finishes.obsidian, finishes.lavender];

export function MoodDemo() {
  const { setMood } = useMood();
  const [picked, setPicked] = useState(demo[0].id);
  const current = demo.find((f) => f.id === picked) ?? demo[0];

  return (
    <div style={{ position: "relative", display: "grid", gap: 32, justifyItems: "center", padding: "48px 0", "--glow-x": "50%", "--glow-y": "40%" } as CSSProperties}>
      <Glow />
      <ScrollTilt>
        <EdgeLit>
          <PhoneArt kind="pro" finish={current.body} width={180} rotate={-4} label={`Placeholder phone in ${current.name}`} />
        </EdgeLit>
      </ScrollTilt>
      <div role="group" aria-label="Finish" style={{ display: "flex", flexWrap: "wrap", gap: "8px 4px", justifyContent: "center" }}>
        {demo.map((f) => (
          <Swatch
            key={f.id}
            name={f.name}
            finish={f.body}
            selected={f.id === picked}
            onClick={() => {
              setPicked(f.id);
              setMood(f.mood);
            }}
          />
        ))}
      </div>
      <Kicker tone="muted">Tap a finish: the whole page re-themes</Kicker>
    </div>
  );
}
