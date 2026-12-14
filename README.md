# Mantra Mobile Nepal

Storefront for an independent premium phone store in Nepal. Design concept: **Himalayan Night Gallery**: every phone is a rare object in a dark gallery above the clouds, and the page climbs from Kathmandu at dusk to the summit at sunrise.

Independent retailer. Not affiliated with or endorsed by Apple, Samsung or Google.

## Status

| Step | State |
|---|---|
| Homepage direction (2a, plus remaining sections) | Approved |
| Design system | **Done**: tokens, fonts, components, `/en/design-system` |
| Pages (home, rooms, product, quiz, cart, checkout, tracking, returns, admin) | Next |
| connectIPS payment | After pages |

## Run it

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open http://localhost:3000. You're redirected to `/en` or `/ne` (saved choice, then browser language). The design system is at `/en/design-system`.

## Stack

- Next.js 16 (App Router, Turbopack), TypeScript, React 19.
- CSS Modules plus CSS custom properties. No CSS framework, and no animation library: motion is CSS plus small hooks, to stay light on slow 4G.
- `next/font` self-hosts the fonts, so the browser makes no requests to Google.
- Routes live under `src/app/[lang]` for English (`/en`) and Nepali (`/ne`). `src/proxy.ts` redirects bare paths and remembers the choice in a cookie.

## Design system

### Tokens: `src/styles/tokens.css` (mirrored for JS in `src/lib/tokens.ts`)

| Token | Value | Rule |
|---|---|---|
| `--ink` | `#07090D` | Page background |
| `--slate` / `--slate-alt` | `#121722` / `#0E121A` | Rooms, cards, inputs |
| `--glacier` | `#F2F5F7` | Primary text |
| `--text-2`, `--text-3`, `--muted`, `--muted-2` | `#C4CBD3` … `#7D8693` | All pass 4.5:1 on ink and slate |
| `--line`, `--line-soft` | `#2A313C`, `#1E2530` | 1px rules only |
| `--copper` | `#C9885A` | **Buttons and prices only** (plus small kicker labels). Never a flood. |
| `--blush` | `#E9D6C6` | Italic accent words |
| `--dawn` | indigo → rose | Big moments only |
| `--mood-*` | set at runtime | Colour Mood re-theming (see below) |

Radius is 4px. Depth comes from 1px edges, spotlights and one dark ambient drop shadow, never heavy shadows. The grid is 4 columns with 20px gutters on phones and 12 columns with 24px gaps from 760px, with 56px page margins from 1200px. Touch targets are at least 44×44.

**Type:** Instrument Serif for headlines (tight, −0.03 to −0.04em), Hanken Grotesk for body, JetBrains Mono with tabular digits for specs, prices and labels, Tiro Devanagari Hindi and Mukta for Nepali. The Nepali stacks put the Latin font first, so English words on Nepali pages keep the Latin design.

**Motion:** easing `cubic-bezier(.2,.7,.2,1)`; 400ms for hover and focus, 600ms for panels, 800ms for re-themes and page glides; the opening animation runs under 1.8s. Under `prefers-reduced-motion`, drift, mist, tilt and cursor light switch off and transitions become instant.

### Components: `src/components/ds/`

| File | Components |
|---|---|
| `primitives.tsx` | `Button`, `ButtonLink` (copper / outline / ghost), `Kicker`, `Altitude`, `Price`, `Plaque`, `SpecList`, `Field`, `Input`, `Select`, `Textarea`, `Tag` |
| `atmosphere.tsx` | `DhakaBand`, `Grain`, `Spotlight`, `Glow`, `Mist`, `Contours` (decorative layers, `aria-hidden`) |
| `gallery.tsx` | `PhoneArt` (CSS placeholder bodies: pro, air, base, galaxy, pixel, fold, flip), `Plinth`, `Swatch` |
| `interactive.tsx` (client) | `CursorLight`, `EdgeLit` (phone rims catch the pointer), `ScrollTilt`, `MoodProvider` / `useMood`, `useReducedMotion` |
| `layout.tsx` | `Grid`, `Section`, `SectionHeader`, `Wordmark`, `SummitFooter` |
| `SiteHeader.tsx` (client) | Sticky header, language switch, cart count, accessible mobile drawer |

**Colour Mood:** `useMood().setMood(finish.mood)` sets `--mood-bg`, `--mood-glow` and `--mood-accent` on `<html>`, and the whole page cross-fades. Finishes and their moods live in `src/lib/finishes.ts`.

### Money

Prices are stored as integer **paisa** and always include 13% VAT. `formatNPR(paisa)` gives `Rs 2,49,999` (South Asian grouping); `splitVat` gives net and VAT parts. connectIPS amounts are sent in paisa.

## i18n

Dictionaries are in `src/i18n/en.ts` and `src/i18n/ne.ts`. The `Dict` type keeps their shapes in step. **The Nepali copy is a draft and needs review by a native speaker before launch.** Brand and model names stay in Latin script.

## Placeholders to replace before launch

Phone art (CSS stand-ins → licensed renders, with lazy-loaded 3D and an image fallback), Camera Wall sample photos, prices, finish names and dimensions, warranty provider, WhatsApp number, delivery times and fees. Brand names appear as text only, with no logos.
