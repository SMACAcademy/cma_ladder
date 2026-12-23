/**
 * Batch costing arithmetic: the economic batch quantity, and what a batch size costs in a year.
 *
 *   economic batch quantity = √(2 × yearly demand × set-up cost of a batch ÷ carrying cost of a unit for a year)
 *
 * Demand is even, a batch arrives whole, and no spare stock is held, so the average stock is half a
 * batch. Pure functions on exact figures; the caller rounds.
 */

function above(name: string, n: number): number {
  if (!Number.isFinite(n) || n <= 0) throw new RangeError(`${name} must be above zero, got ${n}`);
  return n;
}

export const economicBatch = (demand: number, setUp: number, carrying: number): number =>
  Math.sqrt((2 * above('demand', demand) * above('set-up cost', setUp)) / above('carrying cost', carrying));

export interface BatchPlan {
  batches: number;
  setUp: number;
  carrying: number;
  total: number;
}

/** Set-up and carrying cost of a year when every batch holds `size` units. */
export function batchPlan(demand: number, setUp: number, carrying: number, size: number): BatchPlan {
  const batches = above('demand', demand) / above('batch size', size);
  const plan = { batches, setUp: batches * above('set-up cost', setUp), carrying: (size / 2) * above('carrying cost', carrying) };
  return { ...plan, total: plan.setUp + plan.carrying };
}
