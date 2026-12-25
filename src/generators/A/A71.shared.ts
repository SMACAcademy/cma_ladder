/** A71 shared pieces: interest dates for purchases in the market, and the conventions that the questions print. */
import type { Rng } from '../rng';

export { NO_TAX, USES_AS, at, nos, pickCompany, pickRate, twoMarks, whole } from './A70.shared';

export const RULES = 'Use the Companies (Share Capital and Debentures) Rules, 2014, as in force in December 2026.';
export const HALF_YEARS = 'Interest is paid on 30 September and 31 March, for the six months that end on that day. Count whole months.';
export const TO_CAPITAL_RESERVE = 'A profit on cancellation is transferred to Capital Reserve.';

/** Days on which a company buys its own debentures, and the months since the last interest date. */
export const BUYS = [['31 May', 2], ['30 June', 3], ['31 July', 4], ['30 November', 2], ['31 December', 3], ['31 January', 4]] as const;
export const pickBuy = (rng: Rng): readonly [string, number] => rng.pick(BUYS);
export const monthsAt = (text: string): number => BUYS.find(([d]) => text.includes(`On ${d}`))?.[1] ?? NaN;
