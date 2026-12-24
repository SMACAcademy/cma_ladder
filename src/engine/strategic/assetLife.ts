/** Cost of owning a machine over its life, in today's money, with factors taken from a printed table. */

export interface Ownership {
  price: number;
  /** Cost of running it, paid at the end of each year. Its length is the life in years. */
  running: readonly number[];
  /** Single payments at the end of a year (counted from 1), such as an overhaul. */
  single?: Readonly<Record<number, number>>;
  /** What it brings when it is sold at the end, less what its removal costs. May be negative. */
  end: number;
}

/** Present value of all payments less the value at the end. `factors[k]` belongs to the end of year k + 1. */
export function costToday(o: Ownership, factors: readonly number[]): number {
  if (factors.length < o.running.length) throw new RangeError('give a factor for each year');
  const f = (year: number) => factors[year - 1] as number;
  const running = o.running.reduce((a, c, i) => a + c * f(i + 1), 0);
  const single = Object.entries(o.single ?? {}).reduce((a, [y, c]) => a + c * f(Number(y)), 0);
  return o.price + running + single - o.end * f(o.running.length);
}

export const factorSum = (factors: readonly number[], years: number): number => factors.slice(0, years).reduce((a, b) => a + b, 0);

/** The equal sum at the end of each year that has the same present value. */
export const equalYearly = (o: Ownership, factors: readonly number[]): number => costToday(o, factors) / factorSum(factors, o.running.length);

/** What it costs at the end of the year to keep a machine for that year: money tied up with interest, upkeep, less its later value. */
export const costOfKeeping = (valueNow: number, valueLater: number, upkeep: number, ratePct: number): number => valueNow * (1 + ratePct / 100) + upkeep - valueLater;

/** Years to keep an old machine: as long as the next year costs less than a year of the new one. */
export function yearsToKeep(costs: readonly number[], yearlyOfNew: number): number {
  const i = costs.findIndex((c) => c > yearlyOfNew);
  return i < 0 ? costs.length : i;
}
