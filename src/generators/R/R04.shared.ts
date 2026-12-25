/** R04 to R07 shared pieces: listed shares and investors, sums with paise, signed results, tables of quotes and their readers. */
import { formatRupees, isWhole } from '@/engine/math/money';
import { toDecimals } from '@/engine/math/round';
import { rich } from '@/content/rich';
import type { CommonError, McqQuestion } from '@/content/types';
import type { Template } from '../api';
import { answerText, meta, withRetries, type FigureParts, type Head } from '../C/costing.shared';
import { tidy } from '../K/K16.shared';
import type { Rng } from '../rng';
import { figureMcq, solution, type FigureFormat, type McqBody, type OptionFormat } from '../shared/objective';

export { classifyTemplate, computedTextTemplate, err, fact, factTemplate, figureTemplate, grab, item, matchTemplate, sceneTemplate, statementsTemplate, tfTemplate, type Category, type Fact, type Item, type Scene } from '../C/costing.shared';
export { at, dec, keyed, tidy, twoMarks } from '../K/K16.shared';
export { patiently, rowsOf } from '../K/K19.shared';
export { evenly } from '../K/K20.shared';

/** ₹ 42 or ₹ 42.50, with a true minus sign. */
export const rs = (x: number): string => {
  const v = tidy(x);
  return `${v < 0 ? '−' : ''}${formatRupees(Math.abs(v), { paise: !isWhole(v) })}`;
};
/** ₹ 42.50 always with paise. */
export const p2 = (x: number): string => `${tidy(x) < 0 ? '−' : ''}${formatRupees(Math.abs(tidy(x)), { paise: true })}`;
export const PAISE: OptionFormat = { dp: 2, text: (n) => formatRupees(n, { paise: true }), roundingNote: 'Amounts in the options are rounded to two decimal places.' };
export const RUPEE: OptionFormat = { dp: 0, text: (n) => formatRupees(n), roundingNote: 'Amounts in the options are rounded to the nearest rupee.' };
/** A result with its direction in words. */
export const GAIN_OR_LOSS: FigureFormat = { dp: 0, signed: true, text: (n) => `${n < 0 ? 'Loss' : 'Gain'} of ${formatRupees(Math.abs(n))}`, roundingNote: 'Amounts in the options are rounded to the nearest rupee.' };
export const way = (x: number): string => (tidy(x) === 0 ? 'neither gain nor loss' : `${x < 0 ? 'a loss' : 'a gain'} of ${rs(Math.abs(x))}`);

/** The figure an option prints, below nil for a loss. */
export const printedResult = (s: string): number => (/^Loss/.test(s) ? -1 : 1) * Number((/₹ ([\d,]+(?:\.\d+)?)/.exec(s)?.[1] ?? 'NaN').replace(/,/g, ''));

/** A question whose options are gains and losses; `check` recomputes the signed answer from the printed question. */
export function resultTemplate(h: Head & { format?: FigureFormat; build: (rng: Rng) => FigureParts | null; check: (q: McqQuestion) => number }): Template<McqQuestion> {
  const format = h.format ?? GAIN_OR_LOSS;
  return {
    ...meta(h, 'mcq', 1),
    generate: withRetries((rng): McqBody | null => {
      const p = h.build(rng);
      if (p === null) return null;
      return figureMcq(rng, { prompt: rich(p.text, p.tables), conventions: p.conventions ?? [], ...solution(p), answer: p.answer, errors: p.errors, format });
    }),
    verify: (q) => q.options.length === 4 && q.errors.length === 3 && q.errors.filter((e) => e.key === true).length === 1 && q.errors.every((e) => e.value !== q.answer) && answerText(q) === format.text(h.check(q)),
  };
}

/** Listed companies, all invented. */
const SHARES = ['Suparna Airways', 'Girnar Locks', 'Amoda Paints', 'Trishul Bearings', 'Sindhura Tea', 'Padmaja Sugars', 'Vetravati Cement', 'Tarangini Motors', 'Ujjayini Power', 'Chaitra Hotels', 'Aparajita Shipping', 'Mandara Pipes'] as const;
export const pickShare = (rng: Rng): string => rng.pick(SHARES);
const PEOPLE = ['Anvita', 'Farhan', 'Gurleen', 'Ishaan', 'Kavya', 'Lobsang', 'Meher', 'Nikhil', 'Pranali', 'Rehan', 'Sanjana', 'Tenzin'] as const;
export const pickPerson = (rng: Rng): string => rng.pick(PEOPLE);
export const twoPeople = (rng: Rng): [string, string] => rng.shuffle(PEOPLE).slice(0, 2) as [string, string];

export const PER_SHARE = 'Prices and premiums are per share. Ignore interest on the premium, tax and dealing costs.';
export const LOTS = [50, 100, 125, 150, 200, 250, 400, 500] as const;
export const pickLot = (rng: Rng): number => rng.pick(LOTS);
/** A share price that is a multiple of `by`. */
export const pickSpot = (rng: Rng, from = 200, to = 900, by = 10): number => rng.step(from, to, by);
/** A believable premium for a call or a put: the inner value plus a part for time, in whole rupees. */
export const premiumFor = (rng: Rng, spot: number, inner: number, away = 0): number => Math.max(3, Math.round(inner + spot * rng.pick([0.02, 0.025, 0.03, 0.035, 0.04, 0.05]) - 0.45 * away));

/** 1,500 */
export const nos = (n: number): string => formatRupees(n).replace('₹ ', '');

type Q = Pick<McqQuestion, 'prompt'>;
/** Every rupee amount of the text in order, with its sign. */
export const sums = (q: Q): number[] => [...q.prompt.text.matchAll(/(−?)₹ (\d[\d,]*(?:\.\d+)?)/g)].map((m) => (m[1] === '−' ? -1 : 1) * Number((m[2] as string).replace(/,/g, '')));
/** A printed cell such as '₹ 1,240', '−₹ 12.50' or '0.9753' as a figure. */
export const cellValue = (s: string | undefined): number => (/−/.test(s ?? '') ? -1 : 1) * Number((/\d[\d,]*(?:\.\d+)?/.exec(s ?? '')?.[0] ?? 'NaN').replace(/,/g, ''));
export const f4 = (x: number): string => toDecimals(x, 4);
export type Slip = CommonError<number>;
