/** V23 shared pieces: invented funds, units with three decimals, and scenes written in one line each. */
import type { Rng } from '../rng';
import { toDecimals } from '@/engine/math/round';
import { err, type OptionFormat, type Scene } from '../C/costing.shared';

export { keyed, patiently, rowsOf, tidy, twoMarks, whole } from './V07.shared';
export { PAISE } from '../K/K16.shared';

const FUNDS = ['Parijat', 'Kadamba', 'Shalmali', 'Ketaki', 'Tamala', 'Malati', 'Bakula', 'Nagkesar'] as const;
export const pickFund = (rng: Rng): string => `${rng.pick(FUNDS)} Mutual Fund`;

/** '1,250.375': a number with Indian grouping and up to three decimals. */
export const unitsText = (n: number, dp = 3): string => {
  const [a = '0', b] = toDecimals(n, dp).split('.');
  const head = a.length > 3 ? `${a.slice(0, -3).replace(/\B(?=(\d\d)+(?!\d))/g, ',')},${a.slice(-3)}` : a;
  return b === undefined || /^0+$/.test(b) ? head : `${head}.${b}`;
};
/** Units, always with three decimals so that no option looks odd beside the others. */
export const UNITS3: OptionFormat = {
  dp: 3,
  text: (n) => { const t = unitsText(n); return `${t.includes('.') ? t : `${t}.000`} units`; },
  roundingNote: 'Units in the options are rounded to three decimal places.',
};
export const UNITS: OptionFormat = { dp: 0, text: (n) => `${unitsText(n, 0)} units`, roundingNote: 'Units in the options are rounded to the nearest whole number.' };

/** A scene: the first wrong option is the usual mistake. */
export const scene = (stem: string, right: string, why: string, ...wrong: readonly (readonly [string, string, string])[]): Scene =>
  ({ stem, correct: right, why, wrong: wrong.map(([t, m, w], i) => (i === 0 ? err(t, m, w, true) : err(t, m, w))) });

/** Numbers that follow a label in the text: 'NAV: ₹ 40, ₹ 50 and ₹ 60.' */
export const listOf = (s: string): number[] => [...s.matchAll(/₹ ([\d,]+(?:\.\d+)?)/g)].map((m) => Number((m[1] ?? '').replace(/,/g, '')));
