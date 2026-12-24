/**
 * A process and a supply chain in figures: time with steps side by side, passes when cases come back, people needed, capital
 * on the road, and the stock at which holding cost and lost sales together are lowest. Pure functions; the caller rounds.
 */
const positive = (name: string, ...xs: number[]) => {
  for (const x of xs) if (!(x > 0)) throw new RangeError(`${name} must be above zero, got ${x}`);
};

/** Time of a process: groups follow each other, and the steps within a group run side by side. */
export const flowTime = (groups: readonly (readonly number[])[]): number => groups.reduce((t, g) => t + Math.max(...g), 0);

/** Average number of times a case is worked on if `backPct` percent of all cases come back after each pass. */
export const passes = (backPct: number): number => {
  if (!(backPct >= 0 && backPct < 100)) throw new RangeError('the share that comes back must lie from 0 to below 100');
  return 100 / (100 - backPct);
};

/** People needed for a day's cases. */
export const peopleNeeded = (p: { cases: number; minutes: number; backPct: number; minutesADay: number }): number => {
  positive('the working day', p.minutesADay);
  return Math.ceil((p.cases * p.minutes * passes(p.backPct)) / p.minutesADay - 1e-9);
};

/** Capital in goods that are under way: value sent in a day × days. */
export const onTheRoad = (yearlyValue: number, days: number, yearDays = 360): number => {
  positive('the days of the year', yearDays);
  return (yearlyValue / yearDays) * days;
};

export interface StockLevel {
  stock: number;
  /** Units that buyers ask for in vain in a year. */
  missed: number;
}
/** Yearly cost of a stock level: holding it, and the contribution of the units missed. */
export const levelCost = (l: StockLevel, holding: number, contribution: number): number => l.stock * holding + l.missed * contribution;
/** Place of the stock level with the lowest yearly cost. */
export function bestLevel(levels: readonly StockLevel[], holding: number, contribution: number): number {
  const costs = levels.map((l) => levelCost(l, holding, contribution));
  return costs.indexOf(Math.min(...costs));
}
