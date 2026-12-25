/**
 * Target costing: the cost that a price leaves room for, the way back from the shop price to the factory, and the share of
 * a target cost that each part of a product deserves by what it does for the buyer.
 */
const tidy = (x: number): number => Math.round(x * 1e6) / 1e6;
const sum = (xs: readonly number[]): number => xs.reduce((a, b) => a + b, 0);

/** Allowable cost of a unit when the profit is a return on the money invested: price − investment × return ÷ units. */
export const allowableFromReturn = (p: { price: number; units: number; investment: number; returnPct: number }): number =>
  tidy(p.price - (p.investment * p.returnPct) / 100 / p.units);

/** Profit before tax that leaves `after` once tax is paid. */
export const beforeTax = (after: number, taxPct: number): number => tidy(after / (1 - taxPct / 100));

export interface ValuePart {
  /** Share of the value to the buyer, in percent. */
  importance: number;
  /** Share of the present cost, in percent. */
  costShare: number;
  /** Importance ÷ cost share: below 1 the part costs more than it gives. */
  index: number;
  /** The target cost shared out by importance. */
  target: number;
  /** Present cost less target; below nil the part may cost more than now. */
  cut: number;
}

/**
 * Weights of the functions (in percent, adding to 100), for each function the share of every part in it (also adding to
 * 100), the present costs of the parts, and the target cost of all parts together.
 */
export function valueParts(weights: readonly number[], shares: readonly (readonly number[])[], costs: readonly number[], target: number): ValuePart[] {
  if (Math.abs(sum(weights) - 100) > 1e-9 || shares.length !== weights.length || shares.some((r) => r.length !== costs.length || Math.abs(sum(r) - 100) > 1e-9)) {
    throw new RangeError('weights, and the shares of the parts in each function, must add up to 100');
  }
  const total = sum(costs);
  return costs.map((cost, j) => {
    const importance = tidy(sum(weights.map((w, i) => (w * (shares[i]?.[j] ?? 0)) / 100)));
    const costShare = tidy((100 * cost) / total);
    const own = tidy((target * importance) / 100);
    return { importance, costShare, index: tidy(importance / costShare), target: own, cut: tidy(cost - own) };
  });
}
