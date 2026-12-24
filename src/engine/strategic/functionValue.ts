/**
 * Value as function for its cost: the rise in value, what each function of a product costs, the cheapest choice that still
 * does the work, the cost of owning a part, and the price at which a buyer is as well off as with a rival's product. Pure
 * functions on exact figures; the caller rounds.
 */
const above = (name: string, ...xs: number[]) => {
  for (const x of xs) if (!(x > 0)) throw new RangeError(`${name} must be above zero, got ${x}`);
};

/** Rise in value, in percent, when function and cost change by percentages. */
export const valueRise = (functionPct: number, costPct: number): number => {
  above('the new cost', 100 + costPct);
  return 100 * ((100 + functionPct) / (100 + costPct) - 1);
};

/** Cost of each function: the cost of every part, shared by what the part does. `shares[part][function]` add up to 100. */
export function functionCosts(costs: readonly number[], shares: readonly (readonly number[])[]): number[] {
  const functions = shares[0]?.length ?? 0;
  if (shares.length !== costs.length || shares.some((r) => r.length !== functions || Math.abs(r.reduce((a, b) => a + b, 0) - 100) > 1e-9)) {
    throw new RangeError('each part needs shares that add up to 100');
  }
  return Array.from({ length: functions }, (_, f) => costs.reduce((sum, c, p) => sum + (c * (shares[p]?.[f] ?? 0)) / 100, 0));
}

export interface Choice {
  cost: number;
  /** Results of the tests, in the order of the limits. */
  results: readonly number[];
}
/** Place of the cheapest choice that meets every least value; −1 if none does. */
export function cheapestThatServes(choices: readonly Choice[], least: readonly number[]): number {
  let best = -1;
  choices.forEach((c, i) => {
    if (c.results.every((x, t) => x >= (least[t] ?? 0)) && (best < 0 || c.cost < (choices[best]?.cost ?? Infinity))) best = i;
  });
  return best;
}

/** Yearly cost of a part that has to be replaced: price and work at each change, and the output lost by it. */
export const yearlyOwning = (p: { price: number; change: number; stop: number; lifeHours: number; hours: number }): number => {
  above('hours', p.lifeHours, p.hours);
  return (p.hours / p.lifeHours) * (p.price + p.change + p.stop);
};

/** Price at which a buyer pays as much over the life as with the rival's product. */
export const equalPrice = (p: { rival: number; savedAYear: number; years: number; extraOnce: number }): number => p.rival + p.savedAYear * p.years - p.extraOnce;
