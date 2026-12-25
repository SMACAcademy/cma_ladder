/** Pieces shared by the topics on reading financial statements (F09 to F14): companies, option formats for ratios and periods, and the builders of the costing topics. */
import { toDecimals } from '@/engine/math/round';
import { isWhole, roundTo } from '@/engine/math/money';
import type { Rng } from '../rng';
import type { OptionFormat } from '../shared/objective';

export * from '../C/costing.shared';
export { twoMarks } from '../C/C10.shared';

const COMPANIES = [
  'Sarayu Ltd', 'Pampa Ltd', 'Bhavani Ltd', 'Tungabhadra Ltd', 'Shivalik Ltd', 'Nilgiri Ltd', 'Chambal Ltd', 'Godavari Ltd',
  'Kutch Ltd', 'Mahanadi Ltd', 'Satpura Ltd', 'Periyar Ltd', 'Sutlej Ltd', 'Teesta Ltd', 'Vaigai Ltd', 'Aravalli Ltd',
] as const;
export const pickCompany = (rng: Rng): string => rng.pick(COMPANIES);

/** '2.25:1' */
export const RATIO: OptionFormat = { dp: 2, text: (n) => `${toDecimals(n, 2)}:1`, roundingNote: 'Ratios in the options are rounded to two decimal places.' };
/** '6.40 times' */
export const TIMES: OptionFormat = { dp: 2, text: (n) => `${toDecimals(n, 2)} times`, roundingNote: 'Figures in the options are rounded to two decimal places.' };
export const DAYS: OptionFormat = { dp: 0, text: (n) => `${roundTo(n, 0)} ${roundTo(n, 0) === 1 ? 'day' : 'days'}`, roundingNote: 'Days in the options are rounded to the nearest whole day.' };
export const MONTHS_LONG: OptionFormat = { dp: 1, text: (n) => `${toDecimals(n, 1)} months`, roundingNote: 'Months in the options are rounded to one decimal place.' };
/** '₹ 12.50' */
export const PAISE: OptionFormat = { dp: 2, text: (n) => `₹ ${toDecimals(n, 2)}`, roundingNote: 'Amounts in the options are rounded to two decimal places.' };

export const whole = (...xs: number[]): boolean => xs.every((x) => isWhole(x) && x > 0);
/** A figure without trailing zeros: 2.5, 12, 0.75. */
export const plain = (x: number, dp = 2): string => String(roundTo(x, dp));
/** The sentence among the conventions that holds a word. */
export const note = (q: { conventions: string[] }, re: RegExp): string => q.conventions.find((c) => re.test(c)) ?? '';
