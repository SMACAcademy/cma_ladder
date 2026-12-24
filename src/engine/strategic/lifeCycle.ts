/** The life of a product in figures: its phases, repairs under guarantee, and the period in which the money is back. */

export interface PhaseFigures {
  units: number;
  price: number;
  variable: number;
  other: number;
}

/** Contribution of a phase less its other cost. */
export const phaseProfit = (p: PhaseFigures): number => p.units * (p.price - p.variable) - p.other;

export interface LifeResult {
  units: number;
  sales: number;
  cost: number;
  profit: number;
}

/** The whole life in one statement: what is spent before the first sale, all phases, and the last costs. */
export function lifeResult(before: number, phases: readonly PhaseFigures[], after: number): LifeResult {
  const add = (f: (p: PhaseFigures) => number) => phases.reduce((a, p) => a + f(p), 0);
  const sales = add((p) => p.units * p.price);
  const cost = before + add((p) => p.units * p.variable + p.other) + after;
  return { units: add((p) => p.units), sales, cost, profit: sales - cost };
}

/** Running totals of a row of cash flows. */
export function runningTotals(flows: readonly number[]): number[] {
  let total = 0;
  return flows.map((f) => (total += f));
}

/** Index of the first period from which the running total is no longer negative and never becomes so again; −1 if there is none. */
export function turnsPositive(flows: readonly number[]): number {
  const totals = runningTotals(flows);
  const lastRed = totals.reduce((last, t, i) => (t < 0 ? i : last), -1);
  return lastRed === totals.length - 1 ? -1 : lastRed + 1;
}

/** Repairs in year `year` (counted from 0): units sold in a year fail at `rates[age]` percent in each year of their guarantee. */
export function repairsIn(year: number, sold: readonly number[], rates: readonly number[]): number {
  return rates.reduce((a, r, age) => a + ((sold[year - age] ?? 0) * r) / 100, 0);
}
