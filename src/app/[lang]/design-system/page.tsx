import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { CSSProperties, ReactNode } from "react";
import { hasLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { finishes } from "@/lib/finishes";
import { toPaisa } from "@/lib/format";
import { Grid, Section, SectionHeader } from "@/components/ds/layout";
import { Button, Field, Input, Kicker, Plaque, Price, Select, SpecList, Tag } from "@/components/ds/primitives";
import { Contours, DhakaBand, Grain, Mist, Spotlight } from "@/components/ds/atmosphere";
import { CursorLight, EdgeLit } from "@/components/ds/interactive";
import { PhoneArt, Plinth, type PhoneKind } from "@/components/ds/gallery";
import { MoodDemo } from "./MoodDemo";
import s from "./page.module.css";

export const metadata: Metadata = {
  title: "Design system",
  robots: { index: false, follow: false },
};

const colours: { name: string; token: string; hex: string; use: string }[] = [
  { name: "Night ink", token: "--ink", hex: "#07090D", use: "Page background" },
  { name: "Slate", token: "--slate", hex: "#121722", use: "Cards, rooms" },
  { name: "Slate alt", token: "--slate-alt", hex: "#0E121A", use: "Alternate rooms, inputs" },
  { name: "Glacier", token: "--glacier", hex: "#F2F5F7", use: "Primary text" },
  { name: "Text 2", token: "--text-2", hex: "#C4CBD3", use: "Navigation" },
  { name: "Text 3", token: "--text-3", hex: "#B4BCC6", use: "Body copy" },
  { name: "Muted", token: "--muted", hex: "#9AA3AE", use: "Captions" },
  { name: "Muted 2", token: "--muted-2", hex: "#7D8693", use: "Museum labels, legal" },
  { name: "Line", token: "--line", hex: "#2A313C", use: "1px rules, outline buttons" },
  { name: "Copper", token: "--copper", hex: "#C9885A", use: "Buttons and prices only" },
  { name: "Blush", token: "--blush", hex: "#E9D6C6", use: "Italic accent words" },
];

const kinds: { kind: PhoneKind; label: string; finish: string; width: number }[] = [
  { kind: "pro", label: "pro", finish: finishes.cosmicOrange.body, width: 96 },
  { kind: "air", label: "air", finish: finishes.mistBlue.body, width: 92 },
  { kind: "base", label: "base", finish: finishes.lavender.body, width: 90 },
  { kind: "galaxy", label: "galaxy", finish: finishes.titaniumSilverblue.body, width: 96 },
  { kind: "pixel", label: "pixel", finish: finishes.porcelain.body, width: 92 },
  { kind: "flip", label: "flip", finish: finishes.titaniumBlack.body, width: 104 },
  { kind: "fold", label: "fold", finish: finishes.titaniumBlack.body, width: 150 },
];

function Block({ title, note, children, wide }: { title: string; note?: string; children?: ReactNode; wide?: boolean }) {
  return (
    <div className={wide ? s.blockWide : s.block}>
      <div className={s.blockHead}>
        <Kicker tone="muted">{title}</Kicker>
        {note ? <p className={s.note}>{note}</p> : null}
      </div>
      {children}
    </div>
  );
}

export default async function DesignSystemPage({ params }: PageProps<"/[lang]/design-system">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const t = await getDictionary(lang);

  return (
    <>
      {/* Atmosphere specimen doubles as the page intro */}
      <section className={s.intro} aria-labelledby="ds-title">
        <Contours />
        <Spotlight />
        <Mist />
        <CursorLight />
        <Grain />
        <Grid className={s.introGrid}>
          <Kicker>Design system · v1</Kicker>
          <h1 id="ds-title" className={s.introTitle}>
            Himalayan <em>Night Gallery</em>
          </h1>
          <p className={s.lede}>
            Tokens and components for Mantra Mobile Nepal. Every phone is a rare object in a dark gallery above the clouds.
          </p>
        </Grid>
      </section>
      <DhakaBand />

      <Section labelledBy="ds-colour">
        <Grid>
          <SectionHeader id="ds-colour" kicker="01" title={<>Colour</>} altitude={{ m: 1400, place: "Kathmandu", time: "18:40" }} />
          <ul className={s.colours}>
            {colours.map((c) => (
              <li key={c.token} className={s.colour}>
                <span className={s.chip} style={{ background: c.hex }} />
                <span className={s.colourName}>{c.name}</span>
                <span className={s.mono}>
                  {c.hex} · {c.token}
                </span>
                <span className={s.note}>{c.use}</span>
              </li>
            ))}
            <li className={`${s.colour} ${s.colourWide}`}>
              <span className={s.chip} style={{ background: "var(--dawn)" }} />
              <span className={s.colourName}>Dawn</span>
              <span className={s.mono}>#0B0E1F → #131536 → #3A2A60 → #9A6080 → #E3A99A</span>
              <span className={s.note}>Big moments only: the summit footer, order confirmed.</span>
            </li>
          </ul>
        </Grid>
      </Section>

      <Section labelledBy="ds-type" className={s.alt}>
        <Grid>
          <SectionHeader id="ds-type" kicker="02" title={<>Type</>} altitude={{ m: 2000, place: "Chandragiri", time: "19:12" }} />
          <div className={s.typeStack}>
            <div className={s.typeRow}>
              <Kicker tone="faint">Display · Instrument Serif · 80–188 / 0.84 · −0.04em</Kicker>
              <p className={s.display}>
                The <em>Night</em>
              </p>
            </div>
            <div className={s.typeRow}>
              <Kicker tone="faint">H2 · 44–88 / 0.9 · −0.03em</Kicker>
              <p className={s.h2}>
                Walk the <em>rooms</em>
              </p>
            </div>
            <div className={s.typeRow}>
              <Kicker tone="faint">Body · Hanken Grotesk · 15 / 1.6</Kicker>
              <p className={s.body}>
                One room for each maker, starting with iPhone. Walk through, or tell us what you need.
              </p>
            </div>
            <div className={s.typeRow}>
              <Kicker tone="faint">Spec and price · JetBrains Mono · tabular digits</Kicker>
              <p className={s.monoBig}>
                Rs 2,49,999 · Rs 1,14,999 · 163.4 mm · 5,000 mAh
              </p>
            </div>
            <div className={s.typeRow} lang="ne">
              <Kicker tone="faint">Nepali · Tiro Devanagari Hindi (headlines) · Mukta (UI)</Kicker>
              <p className={s.h2Deva}>बादलमाथिको रात्रि संग्रहालय</p>
              <p className={s.bodyDeva}>हरेक फोन सिल गरिएको, IMEI दर्ता भएको र नेपालभर डेलिभरी हुने।</p>
            </div>
          </div>
        </Grid>
      </Section>

      <Section labelledBy="ds-components">
        <Grid>
          <SectionHeader id="ds-components" kicker="03" title={<>Components</>} altitude={{ m: 3440, place: "Namche", time: "20:05" }} />
          <div className={s.blocks}>
            <Block title="Buttons" note="Copper fill for the one main action. 52px tall on phones, 48px on desktop.">
              <div className={s.row}>
                <Button>{t.cta.explore}</Button>
                <Button variant="outline">{t.cta.findMyPhone}</Button>
                <Button variant="ghost">{t.cta.enterRoom} →</Button>
                <Button disabled>{t.cta.buyConnectIps}</Button>
              </div>
            </Block>

            <Block title="Prices" note="Integer paisa in, Rs with South Asian grouping out. VAT always included.">
              <div className={s.stackTight}>
                <Price paisa={toPaisa(249999)} from fromLabel={t.price.from} vatLabel={t.price.inclVat} />
                <Price paisa={toPaisa(114999)} />
                <Price paisa={toPaisa(84999.5)} />
              </div>
            </Block>

            <Block title="Museum caption (plaque)">
              <Plinth style={{ maxWidth: 340 }}>
                <Plaque
                  kicker={`${t.label.room} I · Apple · ${t.label.onView}`}
                  title="iPhone 17 Pro Max, Cosmic Orange"
                  price={<Price paisa={toPaisa(249999)} from fromLabel={t.price.from} vatLabel={t.price.inclVat} />}
                />
              </Plinth>
            </Block>

            <Block title="Status" note="Always a word with the dot; colour is never the only signal.">
              <div className={s.stackTight}>
                <Tag tone="ok">{t.label.inStock}</Tag>
                <Tag tone="warn">{t.label.lowStock.replace("{n}", "2")}</Tag>
                <Tag tone="error">{t.label.outOfStock}</Tag>
                <Tag>{t.label.sealed}</Tag>
              </div>
            </Block>

            <Block title="Spec list">
              <SpecList
                rows={[
                  ["Display", "6.9″ · 120 Hz"],
                  ["Battery", "4,832 mAh"],
                  ["Height", "163.4 mm"],
                  ["Warranty", "12 months · [PROVIDER]"],
                ]}
              />
            </Block>

            <Block title="Fields">
              <form className={s.stack} action="#">
                <Field id="ds-phone" label="Mobile number" hint="We send delivery updates by SMS.">
                  <Input id="ds-phone" inputMode="tel" autoComplete="tel" placeholder="98XXXXXXXX" aria-describedby="ds-phone-hint" />
                </Field>
                <Field id="ds-city" label="City">
                  <Select id="ds-city" defaultValue="ktm">
                    <option value="ktm">Kathmandu Valley</option>
                    <option value="pkr">Pokhara</option>
                  </Select>
                </Field>
                <Field id="ds-imei" label="IMEI" error="An IMEI has 15 digits.">
                  <Input id="ds-imei" inputMode="numeric" defaultValue="3512" aria-invalid="true" aria-describedby="ds-imei-error" />
                </Field>
              </form>
            </Block>
          </div>
        </Grid>
      </Section>

      <DhakaBand />

      <Section labelledBy="ds-objects" className={s.objects}>
        <Spotlight />
        <Grid>
          <SectionHeader
            id="ds-objects"
            kicker="04"
            title={
              <>
                Objects on <em>view</em>
              </>
            }
            altitude={{ m: 5364, place: "Base Camp", time: "21:30" }}
          />
          <p className={s.note} style={{ gridColumn: "1 / -1", marginTop: -16, marginBottom: 32 }}>
            Placeholder phone bodies, drawn in CSS. Move the pointer: the rims catch the light. Replace with licensed renders.
          </p>
          <ul className={s.kinds}>
            {kinds.map((k) => (
              <li key={k.kind} className={s.kind}>
                <EdgeLit>
                  <PhoneArt kind={k.kind} finish={k.finish} width={k.width} label={`Placeholder, ${k.label} body`} />
                </EdgeLit>
                <span className={s.mono}>{k.label}</span>
              </li>
            ))}
          </ul>
        </Grid>
      </Section>

      <Section labelledBy="ds-mood" className={s.alt}>
        <Grid>
          <SectionHeader
            id="ds-mood"
            kicker="05"
            title={
              <>
                Colour <em>mood</em>
              </>
            }
            altitude={{ m: 6119, place: "Lobuche", time: "22:40" }}
          />
          <div style={{ gridColumn: "1 / -1" }}>
            <MoodDemo />
          </div>
        </Grid>
      </Section>

      <Section labelledBy="ds-motion">
        <Grid>
          <SectionHeader id="ds-motion" kicker="06" title={<>Motion</>} altitude={{ m: 7906, place: "South Col", time: "03:10" }} />
          <div className={s.blocks}>
            <Block title="Easing" note="cubic-bezier(.2,.7,.2,1) for everything that settles.">
              <div className={s.easeDemo} style={{ "--d": "800ms" } as CSSProperties}>
                <span />
              </div>
            </Block>
            <Block title="Durations" note="400 hover and focus · 600 panels · 800 re-theme and page glide.">
              <SpecList
                rows={[
                  ["--dur-1", "400 ms"],
                  ["--dur-2", "600 ms"],
                  ["--dur-3", "800 ms"],
                  ["Opening", "≤ 1,800 ms, skippable"],
                ]}
              />
            </Block>
            <Block title="Reduced motion" note="Drift, mist, tilt and cursor light switch off. Re-themes and page glides become instant cross-fades. The opening ridge is drawn at once." />
          </div>
        </Grid>
      </Section>
    </>
  );
}
