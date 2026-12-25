/**
 * Lives of assets and projects: what a cycle of replacement costs a year, what an endless chain is worth, how a chain
 * grows when prices rise, how long to keep an old machine, and when to give a project up.
 *
 * Factors are listed from the end of year 1 (factors[0]). Costs are positive sums. Money comes back unrounded.
 */
const total = (xs: readonly number[]): number => xs.reduce((a, b) => a + b, 0);
/** Sum of the factors of years 1 to n. */
export const level = (factors: readonly number[], n: number): number => total(factors.slice(0, n));

/** Cost of one cycle in money of today: buy, run for `years`, sell. `running[i]` and `resale[i]` belong to the end of year i + 1. */
export const cycleCost = (price: number, running: readonly number[], resale: readonly number[], factors: readonly number[], years: number): number =>
  price + total(running.slice(0, years).map((x, i) => x * (factors[i] as number))) - (resale[years - 1] as number) * (factors[years - 1] as number);

/** The same sum for each year of the cycle. */
export const cycleYearly = (price: number, running: readonly number[], resale: readonly number[], factors: readonly number[], years: number): number =>
  cycleCost(price, running, resale, factors, years) / level(factors, years);

/** The number of years with the lowest yearly cost, from 1 up to the length of the lists. */
export function bestCycle(price: number, running: readonly number[], resale: readonly number[], factors: readonly number[]): number {
  const costs = running.map((_, i) => cycleYearly(price, running, resale, factors, i + 1));
  return costs.indexOf(Math.min(...costs)) + 1;
}

/** Worth today of an endless chain of cycles, each with the same value `perCycle` on its first day. */
export const endlessChain = (perCycle: number, years: number, ratePct: number): number => perCycle / (1 - (1 + ratePct / 100) ** -years);

/** The same, if the value of each cycle is `growthPct` a year higher than that of the one before (growth below the rate). */
export const risingChain = (perCycle: number, years: number, ratePct: number, growthPct: number): number => perCycle / (1 - ((100 + growthPct) / (100 + ratePct)) ** years);

/**
 * An old asset kept for `years` more, then a new one for ever at `newYearly` a year (paid at the end of each year).
 * Money of today, over `horizon` years, counted as cost. `sale[0]` is its price today, `sale[i]` that after i years.
 */
export function keepThenReplace(sale: readonly number[], running: readonly number[], newYearly: number, factors: readonly number[], years: number, horizon: number): number {
  const kept = total(running.slice(0, years).map((x, i) => x * (factors[i] as number)));
  const sold = years === 0 ? (sale[0] as number) : (sale[years] as number) * (factors[years - 1] as number);
  return kept - sold + newYearly * (level(factors, horizon) - level(factors, years));
}

/** Net present value if a project is given up at the end of year `year` for `exits[year - 1]`, after that year's flow. */
export const valueWithExit = (outlay: number, flows: readonly number[], exits: readonly number[], factors: readonly number[], year: number): number =>
  total(flows.slice(0, year).map((x, i) => x * (factors[i] as number))) + (exits[year - 1] as number) * (factors[year - 1] as number) - outlay;

/** The year in which giving up is worth most. */
export function bestExit(outlay: number, flows: readonly number[], exits: readonly number[], factors: readonly number[]): number {
  const values = flows.map((_, i) => valueWithExit(outlay, flows, exits, factors, i + 1));
  return values.indexOf(Math.max(...values)) + 1;
}

/** Worth at the end of year `now` of all that is still to come, if the project runs to its end. */
export const stillToCome = (flows: readonly number[], ratePct: number, now: number): number => total(flows.slice(now).map((x, i) => x / (1 + ratePct / 100) ** (i + 1)));
