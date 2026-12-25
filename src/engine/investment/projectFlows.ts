/**
 * Flows of a project at Final level: working capital that moves with sales, tax with losses that wait, percentages of
 * accelerated depreciation (MACRS), and the difference between a new machine and the old one.
 * Flows run from today (index 0) unless a comment says otherwise. Money comes back unrounded.
 */
const at = (xs: readonly number[], i: number): number => xs[i] ?? 0;
const sum = (xs: readonly number[]): number => xs.reduce((a, b) => a + b, 0);

/**
 * Cash that goes into (minus) or comes out of (plus) working capital, from today to the end of the last year. Before each
 * year the firm holds `pct`% of that year's sales. At the end it gets back `backPct`% of what it still holds.
 */
export function workingCapitalFlows(sales: readonly number[], pct: number, backPct = 100): number[] {
  const held = sales.map((s) => (s * pct) / 100);
  const last = at(held, held.length - 1);
  return [...held.map((h, i) => (i === 0 ? 0 : at(held, i - 1)) - h), (last * backPct) / 100];
}

/** Tax of each year (years 1 to n). A loss is set against other profits at once, or waits for later profits of the project itself. */
export function yearlyTax(profits: readonly number[], ratePct: number, losses: 'at once' | 'wait'): number[] {
  if (losses === 'at once') return profits.map((p) => (p * ratePct) / 100);
  let waiting = 0;
  return profits.map((p) => {
    if (p <= 0) {
      waiting -= p;
      return 0;
    }
    const used = Math.min(waiting, p);
    waiting -= used;
    return ((p - used) * ratePct) / 100;
  });
}

/** Percentages of cost for assets of the 3-year and 5-year classes in the United States, half-year convention. */
export const MACRS = { 3: [33.33, 44.45, 14.81, 7.41], 5: [20, 32, 19.2, 11.52, 11.52, 5.76] } as const;

/** Yearly charges for an asset sold at the end of year `soldIn`: in that year only half of the percentage is allowed. */
export function macrsCharges(cost: number, percents: readonly number[], soldIn = percents.length): number[] {
  return percents.slice(0, soldIn).map((p, i) => ((cost * p) / 100) * (i === soldIn - 1 && soldIn < percents.length ? 0.5 : 1));
}

/** Value for tax that is left after the charges. */
export const leftForTax = (cost: number, charges: readonly number[]): number => cost - sum(charges);

/** Cash of a sale after tax on the gain, or with tax saved by the loss. */
export const cashOfSale = (price: number, valueForTax: number, taxPct: number): number => price - ((price - valueForTax) * taxPct) / 100;

/** Present value of flows that begin today, with the factors of years 1 to n. */
export const worthToday = (flows: readonly number[], factors: readonly number[]): number => at(flows, 0) + sum(flows.slice(1).map((f, i) => f * at(factors, i)));
