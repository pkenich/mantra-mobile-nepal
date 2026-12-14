import type { Product } from "@/lib/catalogue";

/** Answers are option indexes for: budget, camera, battery, size. */
export type Answers = [number, number, number, number];
export type ReasonKey = "budget" | "overBudget" | "camera" | "battery" | "compact" | "big" | "fold" | "value";
export type Pick = { p: Product; score: number; price: number; reasons: ReasonKey[] };

const BUDGET_NPR = [150_000, 200_000, 260_000, Infinity];
const WEIGHT = [0.5, 1.5, 3];

const fromPrice = (p: Product) => Math.min(...p.storage.map((s) => s.pricePaisa));

/** Transparent scoring: every point can be explained by one of the reasons shown. */
export function rank(products: Product[], [b, cam, bat, size]: Answers): Pick[] {
  const budget = BUDGET_NPR[b] * 100;
  const picks = products.map((p) => {
    const price = fromPrice(p);
    const folds = p.kind === "fold" || p.kind === "flip";
    let score = WEIGHT[cam] * p.scores.camera + WEIGHT[bat] * p.scores.battery;
    if (size === 0) score += 2 * p.scores.compact - (p.kind === "fold" ? 6 : 0);
    if (size === 2) score += 2 * (6 - p.scores.compact) - (p.kind === "flip" ? 4 : 0);
    if (size === 3) score += folds ? 12 : -6;
    if (price > budget) score -= 4 + (40 * (price - budget)) / budget;
    else if (Number.isFinite(budget)) score += 2 * (1 - price / budget);

    const reasons: ReasonKey[] = [price <= budget ? "budget" : "overBudget"];
    if (size === 3 && folds) reasons.push("fold");
    if (cam >= 1 && p.scores.camera >= 5) reasons.push("camera");
    if (bat >= 1 && p.scores.battery >= 5) reasons.push("battery");
    if (size === 0 && p.scores.compact >= 4) reasons.push("compact");
    if (size === 2 && p.scores.compact <= 2 && !folds) reasons.push("big");
    if (Number.isFinite(budget) && price <= budget * 0.75) reasons.push("value");
    return { p, score, price, reasons: reasons.slice(0, 3) };
  });
  return picks.sort((a, z) => z.score - a.score).slice(0, 3);
}
