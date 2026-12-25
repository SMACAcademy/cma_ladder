/**
 * Social cost benefit analysis: the social rate of discount, what a rupee saved is worth, weights for the income of the
 * people who gain, the shadow wage, home goods split into parts with conversion factors, and the gain from a better road.
 * Rates are percentages a year. Money comes back unrounded.
 */
const sum = (xs: readonly number[]): number => xs.reduce((a, b) => a + b, 0);

/** Pure time preference + elasticity of the value of consumption × growth of consumption per head. */
export const socialRate = (preferencePct: number, elasticity: number, growthPct: number): number => preferencePct + elasticity * growthPct;

/**
 * Present value, in consumption, of a rupee saved and invested for good. It yields `returnPct` a year. The share `again`
 * of the yield is invested again, and the rest is consumed. NaN if the yield invested again grows as fast as the social rate.
 */
export function valueOfSaving(returnPct: number, again: number, socialPct: number): number {
  const net = socialPct - again * returnPct;
  return net > 0 ? ((1 - again) * returnPct) / net : NaN;
}

/** Weight of a rupee for people with `income`, when a rupee at `base` income counts as 1. */
export const incomeWeight = (base: number, income: number, elasticity = 1): number => (base / income) ** elasticity;

export interface Share {
  gain: number;
  weight: number;
}
/** What has to be added to the plain sum of gains when they are weighted. */
export const weightAdjustment = (groups: readonly Share[]): number => sum(groups.map((g) => g.gain * (g.weight - 1)));

export interface Source {
  /** Share of the workers, 0 to 1. */
  part: number;
  /** What each of them would have produced elsewhere. */
  forgone: number;
}
/** Output given up elsewhere, on the average of all sources, and what the move costs. */
export const shadowWage = (sources: readonly Source[], move = 0): number => sum(sources.map((s) => s.part * s.forgone)) + move;

/** A home good at accounting prices: each part of its cost × the conversion factor of that part. */
export const atBorderPrices = (parts: readonly { cost: number; factor: number }[]): number => sum(parts.map((p) => p.cost * p.factor));

/** Yearly gain of road users: the full fall in the cost of a trip for old trips, half of it for trips that are made only because of the fall. */
export const roadGain = (before: number, after: number, oldTrips: number, newTrips: number): number => (before - after) * (oldTrips + newTrips / 2);
