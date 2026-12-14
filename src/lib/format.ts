/**
 * Money and time formatting for Nepal.
 * Prices are stored as integer paisa (1 rupee = 100 paisa) and always include 13% VAT.
 * Display uses South Asian grouping: Rs 2,49,999.
 */

export const VAT_RATE = 0.13;

const npr = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 });
const nprPaisa = new Intl.NumberFormat("en-IN", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

/** Rupees (number) to integer paisa. */
export function toPaisa(rupees: number): number {
  return Math.round(rupees * 100);
}

/** Integer paisa to rupees. */
export function fromPaisa(paisa: number): number {
  return paisa / 100;
}

/** "Rs 2,49,999" from paisa. Shows paisa only when they are not zero. */
export function formatNPR(paisa: number, opts: { withPaisa?: boolean } = {}): string {
  const rupees = fromPaisa(paisa);
  const showPaisa = opts.withPaisa ?? paisa % 100 !== 0;
  return `Rs ${showPaisa ? nprPaisa.format(rupees) : npr.format(rupees)}`;
}

/** Split a VAT-inclusive amount (paisa) into net and VAT parts (paisa), rounding VAT to the paisa. */
export function splitVat(grossPaisa: number): { net: number; vat: number } {
  const net = Math.round(grossPaisa / (1 + VAT_RATE));
  return { net, vat: grossPaisa - net };
}

/** Devanagari digits for Nepali-language display of plain numbers (prices stay Latin, see README). */
const DEVA = ["०", "१", "२", "३", "४", "५", "६", "७", "८", "९"];
export function toDevanagariDigits(s: string): string {
  return s.replace(/[0-9]/g, (d) => DEVA[Number(d)]);
}

/** Nepal Time is UTC+5:45. Returns HH:MM in NPT. */
export function formatNPT(date: Date): string {
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Kathmandu",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(date);
}

/** "14 Dec, 19:40 NPT" */
export function formatNPTDateTime(ms: number): string {
  const d = new Date(ms);
  const day = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Kathmandu", day: "numeric", month: "short" }).format(d);
  return `${day}, ${formatNPT(d)} NPT`;
}
