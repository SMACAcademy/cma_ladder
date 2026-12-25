/** R12 shared pieces: invented firms with what they buy abroad, and sums in millions of dollars and crores of rupees. */
import { formatRupees } from '@/engine/math/money';
import { toDecimals } from '@/engine/math/round';
import type { McqQuestion } from '@/content/types';
import type { OptionFormat } from '../C/costing.shared';
import type { Rng } from '../rng';

export { PERCENT, classifyTemplate, computedTextTemplate, err, fact, factTemplate, figureTemplate, grab, item, matchTemplate, percents, sceneTemplate, statementsTemplate, tfTemplate, type Fact } from '../C/costing.shared';
export { PAISE, keyed, tidy, twoMarks } from '../K/K16.shared';
export { patiently, rowsOf } from '../K/K19.shared';
export { scene } from '../V/V23.shared';

/** Firms that need machines or money from abroad. */
export const FIRMS = [
  { name: 'Malaprabha Steels', plan: 'a rolling mill' }, { name: 'Suryamukhi Solar', plan: 'a cell factory' }, { name: 'Tapti Textiles', plan: 'new looms' }, { name: 'Bhadra Bearings', plan: 'grinding machines' },
  { name: 'Koyna Chemicals', plan: 'a chlorine plant' }, { name: 'Ajanta Tiles', plan: 'two kilns' }, { name: 'Kaveri Cables', plan: 'an extrusion line' }, { name: 'Nilgiri Foods', plan: 'a freezing plant' },
] as const;
export const pickFirm = (rng: Rng) => rng.pick(FIRMS);

const plain = (n: number, dp: number) => n.toLocaleString('en-US', { minimumFractionDigits: dp, maximumFractionDigits: dp });
export const usd = (n: number, dp = 0): string => `$ ${plain(n, dp)}`;
export const DOLLARS: OptionFormat = { dp: 0, text: (n) => usd(n), roundingNote: 'Amounts in the options are rounded to whole dollars.' };
export const CENTS: OptionFormat = { dp: 2, text: (n) => usd(n, 2), roundingNote: 'Amounts in the options are rounded to two decimal places.' };
export const MILLIONS: OptionFormat = { dp: 2, text: (n) => `$ ${toDecimals(n, 2)} million`, roundingNote: 'Amounts in the options are rounded to two decimal places.' };
export const WHOLE_MILLIONS: OptionFormat = { dp: 0, text: (n) => `${usd(n)} million`, roundingNote: 'Amounts in the options are rounded to whole millions.' };
export const CRORE: OptionFormat = { dp: 2, text: (n) => `${formatRupees(n, { paise: true })} crore`, roundingNote: 'Amounts in the options are rounded to two decimal places.' };
export const YEARS: OptionFormat = { dp: 2, text: (n) => `${toDecimals(n, 2)} years`, roundingNote: 'Years in the options are rounded to two decimal places.' };
export const RECEIPTS: OptionFormat = { dp: 2, text: (n) => `${toDecimals(n, 2)} million receipts`, roundingNote: 'Numbers in the options are rounded to two decimal places.' };
export const SHARES: OptionFormat = { dp: 0, text: (n) => `${plain(n, 0)} shares`, roundingNote: 'Numbers in the options are rounded to whole shares.' };

/** Amounts after a dollar sign, and exchange rates or prices after a rupee sign, in the order of the text. */
const numbers = (s: string, re: RegExp) => [...s.matchAll(re)].map((m) => Number((m[1] ?? '').replace(/,/g, '')));
export const dollarsOf = (q: McqQuestion): number[] => numbers(q.prompt.text, /\$ ([\d,]+(?:\.\d+)?)/g);
export const rupeesOf = (q: McqQuestion): number[] => numbers(q.prompt.text, /₹ ([\d,]+(?:\.\d+)?)/g);
/** True when rounding to `dp` places is no matter of a tie. */
export const clear = (x: number, dp = 2): boolean => Math.abs(((Math.abs(x) * 10 ** dp) % 1) - 0.5) > 0.04;
