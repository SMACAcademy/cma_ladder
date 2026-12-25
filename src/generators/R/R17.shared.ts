/** R17 shared pieces: prices of currency futures, option terms, and the wording of the conventions. */
import type { Rng } from '../rng';
import { EUR, GBP, SGD, USD, type Ccy } from './R13.shared';

export { SIMPLE, monthsText, pct } from './R15.shared';
export * from './R13.shared';

/** Currencies in which futures and options are dealt in the questions. */
export const DEALT: readonly Ccy[] = [USD, USD, EUR, GBP, SGD];
/** A price on a tick of ₹ 0.0025. */
export const onTick = (x: number): number => Math.round(x / 0.0025 + 1e-7) / 400;
/** Spot rate on a step of five paise. */
export const spotRate = (rng: Rng, c: Ccy): number => rng.int(c.mid[0] * 20, c.mid[1] * 20) / 20;
export const PER_UNIT = (c: Ccy): string => `Rates, futures prices, exercise prices and premiums are in rupees for one ${c.one}.`;
export const NO_FEES = 'Charges of the exchange and interest on the margin are left out.';
export const PREMIUM_RULE = 'The premium is paid today and carries simple interest until the day of payment, whether the option is used or not. A month is a twelfth of a year.';
export const cap1 = (s: string): string => s.charAt(0).toUpperCase() + s.slice(1);
