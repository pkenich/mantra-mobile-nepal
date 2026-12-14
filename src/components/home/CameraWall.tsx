"use client";

import { useState } from "react";
import { Altitude, Kicker } from "@/components/ds/primitives";
import s from "./home.module.css";

/**
 * Before/after comparison. Scenes are painted stand-ins until licensed sample photos from
 * Nepal arrive: give a scene `photos` and the painted layers are replaced by <img>s.
 */
type Scene = {
  id: string;
  name: string;
  place: string;
  label: string;
  ridge: string;
  before: string;
  after: string;
  water: string;
  photos?: { before: string; after: string; alt: string };
};

const RIDGE_A = "M0 900 V560 L180 470 L300 520 L470 360 L560 410 L720 250 L800 300 L900 220 L1010 330 L1160 290 L1300 380 L1460 340 L1600 420 V900 Z";
const RIDGE_B = "M0 900 V600 L160 520 L330 560 L520 420 L640 470 L800 380 L950 450 L1120 400 L1300 470 L1600 430 V900 Z";

const scenes: Scene[] = [
  { id: "phewa", name: "Phewa at dawn", place: "Pokhara · 05:40", label: "Night mode · new phone", ridge: RIDGE_A, before: "linear-gradient(180deg,#5A5C60,#46484C 55%,#3A3C40)", after: "linear-gradient(180deg,#1D2045 0%,#5B3E6E 45%,#C88C8C 68%,#E8B49A 72%)", water: "#4A3550" },
  { id: "boudha", name: "Boudha after dark", place: "Kathmandu · 21:10", label: "Low light · new phone", ridge: RIDGE_B, before: "linear-gradient(180deg,#38393C,#2C2D30)", after: "radial-gradient(ellipse 30% 40% at 50% 60%,#F0C27A,transparent 70%),linear-gradient(180deg,#0E1230,#24214A 70%)", water: "#1A1830" },
  { id: "bhaktapur", name: "Portrait, Bhaktapur", place: "Durbar Square · 16:30", label: "Portrait · new phone", ridge: RIDGE_B, before: "linear-gradient(180deg,#6A6460,#4E4A46)", after: "linear-gradient(180deg,#E3B58A,#A8603C 60%,#6A3420)", water: "#4A2618" },
];

function Painted({ bg, ridge, ground, water }: { bg: string; ridge: string; ground: string; water: string }) {
  return (
    <div className={s.camLayer} style={{ background: bg }}>
      <svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMax slice" className={s.camSvg} aria-hidden="true">
        <path d={ridge} fill={ground} />
        <path d="M0 900 V640 H1600 V900 Z" fill={water} />
      </svg>
    </div>
  );
}

export function CameraWall({
  t,
}: {
  t: { kicker: string; title: string; titleAccent: string; drag: string; placeholder: string; old: string; compare: string; sceneGroup: string };
}) {
  const [sceneId, setScene] = useState(scenes[0].id);
  const [split, setSplit] = useState(50);
  const scene = scenes.find((x) => x.id === sceneId) ?? scenes[0];

  return (
    <section className={s.camera} aria-labelledby="cam-title" data-altitude="5364|Base Camp|21:30">
      <div className={s.sectionHead}>
        <div>
          <Kicker>{t.kicker}</Kicker>
          <h2 id="cam-title" className={s.h2}>
            {t.title} <em>{t.titleAccent}</em>
          </h2>
        </div>
        <div className={s.headAside}>
          <Altitude m={5364} place="Base Camp" time="21:30" />
          <Kicker tone="faint">{t.drag}</Kicker>
        </div>
      </div>

      <div className={s.camFrame}>
        {scene.photos ? (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className={s.camLayer} src={scene.photos.before} alt="" loading="lazy" />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className={s.camLayer} src={scene.photos.after} alt={scene.photos.alt} loading="lazy" style={{ clipPath: `inset(0 0 0 ${split}%)` }} />
          </>
        ) : (
          <>
            <Painted bg={scene.before} ridge={scene.ridge} ground="#2B2D31" water="#3A3C40" />
            <div className={s.camLayer} style={{ clipPath: `inset(0 0 0 ${split}%)` }}>
              <Painted bg={scene.after} ridge={scene.ridge} ground="#121528" water={scene.water} />
            </div>
            <span className={s.camPlaceholder}>{t.placeholder}</span>
          </>
        )}
        <div className={s.camDivider} style={{ left: `${split}%` }} aria-hidden="true">
          <span className={s.camKnob}>⇆</span>
        </div>
        <span className={`${s.camTag} ${s.camTagLeft}`}>{t.old}</span>
        <span className={`${s.camTag} ${s.camTagRight}`}>{scene.label}</span>
        <input
          className={s.camRange}
          type="range"
          min={0}
          max={100}
          value={split}
          onChange={(e) => setSplit(Number(e.target.value))}
          aria-label={t.compare}
          aria-valuetext={`${split}%`}
        />
      </div>

      <div role="group" aria-label={t.sceneGroup} className={s.camScenes}>
        {scenes.map((x) => (
          <button key={x.id} type="button" className={s.camScene} aria-pressed={x.id === sceneId} onClick={() => setScene(x.id)}>
            <span className={s.camSceneName}>{x.name}</span>
            <span className={s.camScenePlace}>{x.place}</span>
          </button>
        ))}
      </div>
    </section>
  );
}
