/**
 * Projects when prices rise: rates in money terms and in real terms, amounts that rise at a rate of their own,
 * working capital that has to grow with prices, and the after-tax flows of a project whose depreciation stays as it is.
 * Rates are percentages a year. Money comes back unrounded.
 */
import { realRate } from '../finance/timeValue';

const sum = (xs: readonly number[]): number => xs.reduce((a, b) => a + b, 0);
const at = (xs: readonly number[], i: number): number => xs[i] as number;

/** (1 + real) × (1 + inflation) − 1, in percent. */
export const moneyRate = (realPct: number, inflationPct: number): number => realPct + inflationPct + (realPct * inflationPct) / 100;

/** (1 + money rate) ÷ (1 + real rate) − 1, in percent: the inflation that lies between two rates, by the division that also gives a real rate. */
export const inflationBetween = (moneyPct: number, realPct: number): number => realRate(moneyPct, realPct);

/** An amount at the prices of today, as it will be in money at the end of year `year`. */
export const risen = (today: number, pct: number, year: number): number => today * (1 + pct / 100) ** year;

/** Amounts of years 1 to `years`, each at the prices of its own year. */
export const risingFlows = (today: number, pct: number, years: number): number[] => Array.from({ length: years }, (_, i) => risen(today, pct, i + 1));

/** Price level at the end of each year, today = 1, when inflation differs from year to year. */
export function priceLevels(rates: readonly number[]): number[] {
  let level = 1;
  return rates.map((r) => (level *= 1 + r / 100));
}

/** What money of later years would buy at the prices of today. */
export const inTodaysPrices = (flows: readonly number[], rates: readonly number[]): number[] => {
  const levels = priceLevels(rates);
  return flows.map((f, i) => f / at(levels, i));
};

/**
 * Cash flows of working capital. `needs[t]` is what must be tied up from the end of year t (0 = now) on; the last need is
 * set free one year later. Only a change of the need is a flow: −needs[0], −(needs[1] − needs[0]), …, +last need.
 */
export function workingCapitalFlows(needs: readonly number[]): number[] {
  return [...needs.map((n, i) => (i === 0 ? 0 : at(needs, i - 1)) - n), at(needs, needs.length - 1)];
}

export interface PriceLine {
  /** Yearly amount at the prices of today: a receipt is positive, a payment negative. */
  today: number;
  /** Its own yearly rise. */
  rise: number;
}

/** Cash before tax in each year, in money terms, every line with its own rise. */
export const cashInMoney = (lines: readonly PriceLine[], years: number): number[] =>
  Array.from({ length: years }, (_, i) => sum(lines.map((l) => risen(l.today, l.rise, i + 1))));

/** Cash after tax: tax falls on cash less the depreciation of the year, which is a share of an old price and does not rise. */
export const afterTax = (cash: readonly number[], depreciation: readonly number[], taxPct: number): number[] =>
  cash.map((c, i) => c - ((c - at(depreciation, i)) * taxPct) / 100);

/** Σ flow × factor. */
export const worthToday = (flows: readonly number[], factors: readonly number[]): number => sum(flows.map((f, i) => f * at(factors, i)));
