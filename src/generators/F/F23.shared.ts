/**
 * Pieces shared by the topics on working capital (F22 to F27): goods, a year of weeks, months or days, the unit cost
 * table and the conventions that these questions print. Companies and the builders come from the finance topics.
 */
import { toDecimals } from '@/engine/math/round';
import { table } from '@/content/rich';
import type { McqQuestion, Table } from '@/content/types';
import { formatRupees, isWhole, roundTo } from '@/engine/math/money';
import type { Rng } from '../rng';
import { err, type Category, type OptionFormat, type Scene } from './finance.shared';

export * from './finance.shared';

// ---------------------------------------------------------------- how figures are shown

export const DAYS: OptionFormat = { dp: 0, text: (n) => `${roundTo(n, 0)} days`, roundingNote: 'Days in the options are rounded to the nearest whole day.' };
export const DAYS_1: OptionFormat = { dp: 1, text: (n) => `${toDecimals(n, 1)} days`, roundingNote: 'Days in the options are rounded to one decimal place.' };
/** '1.65:1' */
export const RATIO: OptionFormat = { dp: 2, text: (n) => `${toDecimals(n, 2)}:1`, roundingNote: 'Ratios in the options are rounded to two decimal places.' };
/** '₹ 45 lakh' */
export const LAKH: OptionFormat = { dp: 2, text: (n) => lakh(n), roundingNote: 'Amounts in the options are rounded to two decimal places of a lakh.' };

/** '₹ 45 lakh' or '₹ 45.5 lakh' */
export const lakh = (n: number): string => `₹ ${String(roundTo(n, 2))} lakh`;
/** A price or rate: '₹ 42' or '₹ 42.50'. */
export const price = (n: number): string => (isWhole(n) ? formatRupees(n) : formatRupees(n, { paise: true }));
export const whole = (...xs: number[]): boolean => xs.every((x) => isWhole(x) && x > 0);
/** The sentence among the conventions that a pattern finds, or an empty string. */
export const note = (q: { conventions: string[] }, re: RegExp): string => q.conventions.find((c) => re.test(c)) ?? '';

// ---------------------------------------------------------------- goods, and the year

export interface Goods {
  one: string;
  many: string;
}
const GOODS: Goods[] = [
  { one: 'kettle', many: 'kettles' },
  { one: 'helmet', many: 'helmets' },
  { one: 'rucksack', many: 'rucksacks' },
  { one: 'tiffin box', many: 'tiffin boxes' },
  { one: 'bedsheet', many: 'bedsheets' },
  { one: 'stool', many: 'stools' },
  { one: 'lantern', many: 'lanterns' },
  { one: 'raincoat', many: 'raincoats' },
  { one: 'floor mat', many: 'floor mats' },
  { one: 'wall shelf', many: 'wall shelves' },
];
export const pickGoods = (rng: Rng): Goods => rng.pick(GOODS);

export interface Calendar {
  per: 'weeks' | 'months';
  inYear: 52 | 12;
  note: string;
}
export const WEEKS: Calendar = { per: 'weeks', inYear: 52, note: 'Take a year of 52 weeks. Work goes on evenly through the year.' };
export const MONTHS_12: Calendar = { per: 'months', inYear: 12, note: 'Work goes on evenly through the 12 months of the year.' };
export const pickCalendar = (rng: Rng): Calendar => rng.pick([WEEKS, MONTHS_12]);
/** '1 week', '3 months', 'half a month' */
export const span = (n: number, c: Pick<Calendar, 'per'>): string => (n === 0.5 ? `half a ${c.per.slice(0, -1)}` : `${n} ${n === 1 ? c.per.slice(0, -1) : c.per}`);
/** Periods in the year, read back from the conventions. */
export const inYearOf = (q: { conventions: string[] }): number => (note(q, /52 weeks/) ? 52 : 12);

/** Cost of a unit, line by line. */
export const costTable = (rows: readonly (readonly [string, number])[], head = 'Per unit'): Table => table([head, 'Amount'], rows.map(([l, n]) => [l, price(n)]));

/** The first number in the text of a convention. */
export const noted = (q: Pick<McqQuestion, 'conventions'>, re: RegExp): number => Number((re.exec(q.conventions.join('\n'))?.[1] ?? 'NaN').replace(/,/g, ''));

// ---------------------------------------------------------------- short forms for the word templates

/** A scene: the stem, the right option, three wrong ones (the first is the main mistake), and why. */
export const scene = (stem: string, correct: string, wrong: readonly [readonly [string, string, string], readonly [string, string, string], readonly [string, string, string]], why: string): Scene => ({
  stem,
  correct,
  wrong: wrong.map(([value, mistake, reason], i) => err(value, mistake, reason, i === 0 ? true : undefined)),
  why,
});
export const cat = (label: string, means: string): Category => ({ label, means });
