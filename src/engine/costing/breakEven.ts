/**
 * Break-even beyond one straight line: fixed cost that rises in steps, units that contribute less after a
 * certain volume, and several products drawn one after another on a P/V chart.
 *
 * Pure functions on exact figures; the caller rounds.
 */

function above(name: string, n: number): number {
  if (!Number.isFinite(n) || n <= 0) throw new RangeError(`${name} must be above zero, got ${n}`);
  return n;
}

/** Fixed cost that is paid in full for any output above the range before it and up to `upTo`. */
export interface CostRange {
  upTo: number;
  fixed: number;
}

/** Outputs at which contribution equals the fixed cost of the range they lie in, lowest first. */
export function breakEvensInSteps(ranges: readonly CostRange[], contribution: number): number[] {
  above('contribution', contribution);
  let from = 0;
  const points: number[] = [];
  for (const r of ranges) {
    if (r.upTo <= from) throw new RangeError('ranges must rise');
    const point = r.fixed / contribution;
    if (point > from && point <= r.upTo) points.push(point);
    from = r.upTo;
  }
  return points;
}

/** Units needed for a profit when the first units contribute `first.contribution` each and all later ones `later`. */
export function unitsAtTwoRates(fixed: number, first: { units: number; contribution: number }, later: number, profit = 0): number {
  const need = fixed + profit;
  const early = first.units * above('contribution', first.contribution);
  return need <= early ? need / first.contribution : first.units + (need - early) / above('later contribution', later);
}

export interface ProductSales {
  sales: number;
  contribution: number;
}

/** The corners of a P/V chart on which products are drawn one after another, highest P/V ratio first: running sales and profit. */
export function profitPath(products: readonly ProductSales[], fixed: number): { sales: number; profit: number }[] {
  const order = [...products].sort((a, b) => b.contribution / above('sales', b.sales) - a.contribution / above('sales', a.sales));
  let at = { sales: 0, profit: -fixed };
  return [at, ...order.map((p) => (at = { sales: at.sales + p.sales, profit: at.profit + p.contribution }))];
}

/** Sales at which that path first meets the axis; undefined when even all the sales leave a loss. */
export function pathBreakEven(products: readonly ProductSales[], fixed: number): number | undefined {
  const path = profitPath(products, fixed);
  for (let i = 1; i < path.length; i++) {
    const [a, b] = [path[i - 1] as { sales: number; profit: number }, path[i] as { sales: number; profit: number }];
    if (a.profit < 0 && b.profit >= 0) return a.sales + (-a.profit * (b.sales - a.sales)) / (b.profit - a.profit);
  }
  return undefined;
}
