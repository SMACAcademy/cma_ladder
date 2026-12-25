/**
 * Parity relationships between two currencies: purchasing power parity in its absolute and relative form, the Fisher
 * effect between two countries, the return of an open deposit abroad, and the real exchange rate. A rate gives units of
 * home money for one unit of foreign money. Inflation and interest are in per cent a year. Results come back unrounded.
 */
import { realRate } from '../finance/timeValue';
import { moneyRate } from '../investment/inflation';

const growth = (pct: number): number => 1 + pct / 100;

/** Rate at which one basket costs the same in both countries. */
export const basketRate = (homePrice: number, foreignPrice: number): number => homePrice / foreignPrice;
/** Change from one rate to another in per cent of the first one. */
export const changePct = (from: number, to: number): number => (to / from - 1) * 100;

/** Rate that keeps pace with prices (or, with interest rates put in, the rate that the international Fisher effect expects). */
export const paceRate = (spot: number, homePct: number, foreignPct: number, years = 1): number => spot * (growth(homePct) / growth(foreignPct)) ** years;
/** The same year by year, with rates that differ from year to year. The first figure is that after one year. */
export function pacePath(spot: number, home: readonly number[], foreign: readonly number[]): number[] {
  let rate = spot;
  return home.map((h, i) => (rate = paceRate(rate, h, foreign[i] as number)));
}
/** Inflation at home (or abroad) that fits a change of the rate, in per cent. */
export const homeInflation = (from: number, to: number, foreignPct: number): number => ((to / from) * growth(foreignPct) - 1) * 100;
export const foreignInflation = (from: number, to: number, homePct: number): number => ((from / to) * growth(homePct) - 1) * 100;

/** Nominal interest abroad if the real rate is the same in both countries. */
export const sameRealAbroad = (homeNominal: number, homeInfl: number, foreignInfl: number): number => moneyRate(realRate(homeNominal, homeInfl), foreignInfl);

/** Return in home money on foreign money lent at `foreignPct` (or cost of a loan) for one year without cover. */
export const openReturn = (foreignPct: number, from: number, to: number): number => ((growth(foreignPct) * to) / from - 1) * 100;

/** Real exchange rate as an index, start = 100. Above 100: home goods have become cheaper against foreign goods. */
export const realIndex = (from: number, to: number, homePct: number, foreignPct: number): number => ((to / from) * growth(foreignPct) * 100) / growth(homePct);
