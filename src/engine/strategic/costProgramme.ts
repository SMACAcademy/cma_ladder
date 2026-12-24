/**
 * Judging a plan to cut cost: how much spending on control is worth while, what sales a cheaper product may lose, how far
 * fixed costs must fall for a planned break-even, what part of a lower unit cost is a real saving, and several proposals
 * worked together. Pure functions on exact figures; the caller rounds.
 */
const above = (name: string, ...xs: number[]) => {
  for (const x of xs) if (!(x > 0)) throw new RangeError(`${name} must be above zero, got ${x}`);
};

export interface ControlLevel {
  /** What checks, reports and people for control cost. */
  control: number;
  /** What waste, errors and theft still cost at this level. */
  loss: number;
}
/** The place of the level at which control and loss together cost least. */
export function bestControl(levels: readonly ControlLevel[]): number {
  const totals = levels.map((x) => x.control + x.loss);
  return totals.indexOf(Math.min(...totals));
}

/** Percentage of the units that may be lost before a saving on each unit is used up. */
export const lossThatUndoes = (saving: number, contribution: number): number => {
  above('saving and contribution', saving, contribution);
  return (100 * saving) / (contribution + saving);
};

/** Fixed costs that a break-even at a given number of units leaves room for. */
export const fixedForBreakEven = (units: number, contribution: number): number => units * contribution;

/** Unit cost that prices and volume alone would have led to: variable cost at the new prices, fixed cost over the new units. */
export const costToBeExpected = (p: { variable: number; priceChange: number; fixed: number; units: number }): number => {
  above('units', p.units);
  return p.variable + p.priceChange + p.fixed / p.units;
};

/** Yearly profit of a plan: units × (price − variable cost) − fixed costs. */
export const yearlyProfit = (p: { units: number; price: number; variable: number; fixed: number }): number => p.units * (p.price - p.variable) - p.fixed;
