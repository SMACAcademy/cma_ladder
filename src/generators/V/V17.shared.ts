/** V17 to V20 shared pieces: listed companies with their trade, money in crore, prices with paise, and readers. */
import type { McqQuestion } from '@/content/types';
import { formatRupees } from '@/engine/math/money';
import type { Rng } from '../rng';
import type { OptionFormat } from '../shared/objective';
import { tidy } from '../K/K16.shared';

export * from './V01.shared';
export { PAISE, rate as price } from '../K/K16.shared';

export const PERCENT_0: OptionFormat = { dp: 0, text: (n) => `${n}%`, roundingNote: 'Rates in the options are rounded to whole per cents.' };
/** '₹ 1,240 crore'; one decimal where it is needed. */
export const crore = (n: number): string => `₹ ${tidy(n).toLocaleString('en-IN', { maximumFractionDigits: 2 })} crore`;
export const CRORE: OptionFormat = { dp: 0, text: (n) => crore(n), roundingNote: 'Amounts in the options are rounded to the nearest whole crore.' };
/** Always two decimals: '₹ 40.00'. */
export const paise = (n: number): string => formatRupees(tidy(n), { paise: true });

export interface Listed {
  firm: string;
  /** 'makes tyres' */
  does: string;
  /** 'the tyre industry' */
  industry: string;
}
export const LISTED: readonly Listed[] = [
  { firm: 'Chakradhar Tyres Ltd', does: 'makes tyres', industry: 'the tyre industry' },
  { firm: 'Nabhas Airways Ltd', does: 'runs an airline', industry: 'air travel' },
  { firm: 'Vastu Homes Ltd', does: 'builds flats', industry: 'home building' },
  { firm: 'Aushadhi Pharma Ltd', does: 'makes medicines', industry: 'the medicine industry' },
  { firm: 'Shakat Tractors Ltd', does: 'makes tractors', industry: 'the tractor industry' },
  { firm: 'Prakash Watches Ltd', does: 'makes watches', industry: 'the watch industry' },
  { firm: 'Dhatu Steel Ltd', does: 'makes steel rods', industry: 'the steel industry' },
  { firm: 'Snigdha Oils Ltd', does: 'sells cooking oil', industry: 'the cooking oil trade' },
  { firm: 'Vidyut Meters Ltd', does: 'makes electricity meters', industry: 'the meter industry' },
  { firm: 'Atithi Inns Ltd', does: 'runs hotels', industry: 'the hotel trade' },
  { firm: 'Kavach Helmets Ltd', does: 'makes helmets', industry: 'the helmet industry' },
  { firm: 'Taraka Software Ltd', does: 'writes software for banks', industry: 'bank software' },
];
export const pickListed = (rng: Rng): Listed => rng.pick(LISTED);

type Q = Pick<McqQuestion, 'prompt'>;
/** Every amount in crore in the text, in order. */
export const crores = (q: Q): number[] => [...q.prompt.text.matchAll(/₹ ([\d,]+(?:\.\d+)?) crore/g)].map((m) => Number((m[1] as string).replace(/,/g, '')));
/** The numbers of a table column, by its place. */
export const column = (q: Q, col: number, t = 0): number[] => (q.prompt.tables?.[t]?.rows ?? []).map((r) => Number((/\d[\d,]*(?:\.\d+)?/.exec(r[col] ?? '')?.[0] ?? 'NaN').replace(/,/g, '')) * (/^\s*−/.test(r[col] ?? '') ? -1 : 1));
/** 'Priced above its estimated value by ₹ 40' for a figure above nil: price less value. */
export const against = (gap: number): string => `Priced ${gap > 0 ? 'above' : 'below'} its estimated value by ${formatRupees(Math.abs(tidy(gap)))}`;
/** The mistake of naming the wrong side. */
export const WRONG_SIDE = { mistake: 'Took the two sides the wrong way round.', why: 'A share is priced above its estimated value if it costs more than the estimate, and below it if it costs less.' };
