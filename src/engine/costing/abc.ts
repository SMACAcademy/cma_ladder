/**
 * Activity based costing: a rate for each driver, the overhead that each cost object draws through its
 * use of the activities, and the split of an activity's cost between capacity used and unused. Pure
 * functions on exact figures; the caller rounds.
 */
export interface ActivityPool {
  cost: number;
  /** How much of the driver each cost object uses, in one fixed order of objects. */
  use: readonly number[];
}

const add = (xs: readonly number[]) => xs.reduce((a, b) => a + b, 0);

/** Cost of one unit of the driver. */
export function driverRate(cost: number, quantity: number): number {
  if (!(quantity > 0)) throw new RangeError('the driver quantity must be above zero');
  return cost / quantity;
}

/** Overhead charged to each cost object by each pool: one row for each pool. */
export function chargesByPool(pools: readonly ActivityPool[]): number[][] {
  return pools.map((p) => {
    const rate = driverRate(p.cost, add(p.use));
    return p.use.map((u) => rate * u);
  });
}

/** Total overhead charged to each cost object. */
export function activityCharges(pools: readonly ActivityPool[]): number[] {
  const rows = chargesByPool(pools);
  return (rows[0] ?? []).map((_, i) => add(rows.map((r) => r[i] as number)));
}

export interface CapacityCost {
  /** Committed cost ÷ practical capacity, and the flexible cost of one more unit of the activity. */
  fixedRate: number;
  rate: number;
  usedCost: number;
  unusedUnits: number;
  unusedCost: number;
  /** What was spent on the activity: used and unused together. */
  supplied: number;
}

/** Split the cost of an activity between what was used and what was not, with rates set on practical capacity. */
export function capacityCost(p: { committed: number; flexiblePerUnit: number; practical: number; used: number }): CapacityCost {
  if (!(p.practical > 0) || p.used < 0 || p.used > p.practical) throw new RangeError('use must lie between zero and practical capacity');
  const fixedRate = p.committed / p.practical;
  const rate = fixedRate + p.flexiblePerUnit;
  const unusedUnits = p.practical - p.used;
  return { fixedRate, rate, usedCost: rate * p.used, unusedUnits, unusedCost: fixedRate * unusedUnits, supplied: p.committed + p.flexiblePerUnit * p.used };
}
