/**
 * Straight-line demand, written as P = top − Q ÷ perRupee: at a price of `top` nobody buys, and each rupee
 * off the price brings `perRupee` more units. Marginal revenue is top − 2Q ÷ perRupee.
 */
export interface LinearDemand {
  top: number;
  perRupee: number;
}

/** The line through two prices and the units sold at each. */
export function demandThrough(p1: number, q1: number, p2: number, q2: number): LinearDemand {
  if (p1 === p2 || q1 === q2 || p1 < p2 === q1 < q2) throw new Error('Fewer units must be sold at the higher price.');
  const perRupee = (q1 - q2) / (p2 - p1);
  return { top: p1 + q1 / perRupee, perRupee };
}

export const priceFor = (d: LinearDemand, units: number): number => d.top - units / d.perRupee;
export const unitsAt = (d: LinearDemand, price: number): number => Math.max(0, d.perRupee * (d.top - price));
export const contributionAt = (d: LinearDemand, units: number, marginalCost: number): number => units * (priceFor(d, units) - marginalCost);

/** The units at which marginal revenue equals marginal cost, or the limit if there is a lower one. */
export function bestUnits(d: LinearDemand, marginalCost: number, limit = Infinity): number {
  return Math.min(limit, Math.max(0, (d.perRupee * (d.top - marginalCost)) / 2));
}
/** The price at the best output. Without a limit it lies halfway between marginal cost and the price at which nobody buys. */
export const bestPrice = (d: LinearDemand, marginalCost: number, limit = Infinity): number => priceFor(d, bestUnits(d, marginalCost, limit));
