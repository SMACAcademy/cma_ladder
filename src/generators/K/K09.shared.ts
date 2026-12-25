/** Pieces shared by K09, K10 and K11: the cast, wrong options in random order, and answers that are a rise or a fall. */
import type { CommonError } from '@/content/types';
import { isWhole } from '@/engine/math/money';
import type { Rng } from '../rng';
import { count, err, rupees } from '../C/costing.shared';
import type { OptionFormat } from '../shared/objective';

const FIRMS = [
  'Betwa Works', 'Luni Makers', 'Girnar Products', 'Kalindi Industries', 'Palar Works', 'Manjira Makers',
  'Tawa Enterprises', 'Sileru Products', 'Barak Works', 'Ghataprabha Industries', 'Shetrunji Makers', 'Rushikulya Products',
] as const;
export const pickFirm = (rng: Rng): string => rng.pick(FIRMS);

/** The usable slips in random order, one of them the main mistake, so that the right figure is not always the largest or the smallest. */
export function mix(rng: Rng, answer: number, slips: readonly CommonError<number>[]): CommonError<number>[] | null {
  const good: CommonError<number>[] = [];
  for (const e of rng.shuffle(slips)) {
    if (isWhole(e.value) && e.value > 0 && Math.abs(e.value - answer) >= Math.max(2, answer * 0.006) && good.every((g) => g.value !== e.value)) good.push(e);
  }
  return good.length < 3 ? null : good.map((e, i) => err(e.value, e.mistake, e.why, i === 0 ? true : undefined));
}

/** 'Profit rises by ₹ 4,000' for a figure above zero. */
export const profitMoves = (n: number): string => `Profit ${n > 0 ? 'rises' : 'falls'} by ${rupees(Math.abs(n))}`;
/** 'Cost rises by ₹ 4,000' for a figure above zero. */
export const costMoves = (n: number): string => `Cost ${n > 0 ? 'rises' : 'falls'} by ${rupees(Math.abs(n))}`;
export const lower = (s: string): string => s.charAt(0).toLowerCase() + s.slice(1);

export const PROFIT_FLIP = { mistake: 'Took a fall in profit for a rise, or a rise for a fall.', why: 'Profit rises only if the change brings in more than it costs or gives up.' };
export const COST_FLIP = { mistake: 'Took a saving for an extra cost, or an extra cost for a saving.', why: 'Cost falls only if what stops is more than what begins.' };

/** A share of sales: the answer is a whole per cent, and so are the slips. */
export const WHOLE_PERCENT: OptionFormat = { dp: 0, text: (n) => `${count(n)}%`, roundingNote: 'Percentages in the options are rounded to the nearest whole number.' };

/** 'one', 'two' … for small counts in a sentence. */
export const word = (n: number): string => ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'][n] ?? String(n);
