/**
 * Rates of return beyond the plain case: every rate at which a project comes to nil, the crossover of two rivals,
 * and the modified rate when outflows are paid at one rate and inflows put to work at another.
 *
 * Flows start today: flows[0] is paid or received now, flows[1] at the end of year 1. Rates are percentages a year.
 */
const grow = (pct: number, n: number): number => (1 + pct / 100) ** n;

/** Net present value of flows that start today, without rounding. */
export const npvAt = (flows: readonly number[], pct: number): number => flows.reduce((v, x, i) => v + x / grow(pct, i), 0);

/** How often the flows change from plus to minus or back. Years without a flow do not count. */
export function signChanges(flows: readonly number[]): number {
  const signs = flows.filter((x) => x !== 0).map(Math.sign);
  return signs.slice(1).filter((s, i) => s !== signs[i]).length;
}

/** Every rate from nil to `top` at which the flows come to nil, in rising order. Rates closer than a quarter of a per cent may be missed. */
export function ratesOfReturn(flows: readonly number[], top = 400): number[] {
  const found: number[] = [];
  const step = 0.25;
  // Start a hair above nil so that a whole-number rate never falls on the edge of a step.
  for (let low = -0.013; low < top; low += step) {
    let [a, b] = [low, low + step];
    const sign = Math.sign(npvAt(flows, a));
    if (sign === Math.sign(npvAt(flows, b))) continue;
    for (let i = 0; i < 60; i++) {
      const mid = (a + b) / 2;
      if (Math.sign(npvAt(flows, mid)) === sign) a = mid;
      else b = mid;
    }
    found.push(b);
  }
  return found;
}

/** Flows of the second project less those of the first, year by year. */
export const extraFlows = (first: readonly number[], second: readonly number[]): number[] =>
  Array.from({ length: Math.max(first.length, second.length) }, (_, i) => (second[i] ?? 0) - (first[i] ?? 0));

/** The rates at which two rivals have the same net present value. */
export const crossovers = (first: readonly number[], second: readonly number[], top = 400): number[] => ratesOfReturn(extraFlows(first, second), top);

/** Inflows put to work at `reinvestPct` until the last year. */
export const finalSum = (flows: readonly number[], reinvestPct: number): number => flows.reduce((v, x, i) => v + Math.max(x, 0) * grow(reinvestPct, flows.length - 1 - i), 0);

/** All outflows in money of today, at the rate at which the firm raises money. */
export const outlayToday = (flows: readonly number[], financePct: number): number => flows.reduce((v, x, i) => v + Math.max(-x, 0) / grow(financePct, i), 0);

/** Modified rate (percent): the growth from the outlay in money of today to the final sum. */
export const modifiedRate = (flows: readonly number[], financePct: number, reinvestPct: number): number =>
  ((finalSum(flows, reinvestPct) / outlayToday(flows, financePct)) ** (1 / (flows.length - 1)) - 1) * 100;

/** Growth of a sum at a rate over some years. */
export const grown = (sum: number, pct: number, years: number): number => sum * grow(pct, years);

/** The rate (percent) at which `start` grows to `end` over some years. */
export const yearlyRate = (start: number, end: number, years: number): number => ((end / start) ** (1 / years) - 1) * 100;
