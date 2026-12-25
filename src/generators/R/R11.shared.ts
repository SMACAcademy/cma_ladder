/** R11 shared pieces: sums in billions of dollars, balances with their direction in words, invented countries and scenes. */
import type { McqQuestion } from '@/content/types';
import { rich } from '@/content/rich';
import { isWhole } from '@/engine/math/money';
import { toDecimals } from '@/engine/math/round';
import type { Template } from '../api';
import type { Rng } from '../rng';
import { answerText, meta, withRetries, type FigureParts, type Head, type OptionFormat } from '../C/costing.shared';
import { tidy } from '../K/K16.shared';
import { figureMcq, solution, type FigureFormat, type McqBody } from '../shared/objective';
import { unitsText } from '../V/V23.shared';

export { classifyTemplate, err, fact, factTemplate, figureTemplate, grab, item, matchTemplate, percents, sceneTemplate, statementsTemplate, tfTemplate, type Fact, type Item, type Scene } from '../C/costing.shared';
export { keyed, tidy, twoMarks } from '../K/K16.shared';
export { patiently, rowsOf } from '../K/K19.shared';
export { listOf, scene, unitsText } from '../V/V23.shared';

/** Countries that exist on no map. */
const COUNTRIES = ['Aruvania', 'Belmora', 'Corvina', 'Daluria', 'Estovia', 'Farunda', 'Gavaria', 'Hestonia'] as const;
export const pickCountry = (rng: Rng): string => rng.pick(COUNTRIES);

const plain = (x: number): string => { const v = tidy(Math.abs(x)); return isWhole(v) ? unitsText(v, 0) : toDecimals(v, 1); };
/** $ 42 billion, or $ 42.5 billion. */
export const bn = (x: number): string => `$ ${plain(x)} billion`;
/** A cell of an account: 420, or −35. */
export const cellOf = (x: number): string => `${tidy(x) < 0 ? '−' : ''}${plain(x)}`;
export const readCell = (s: string | undefined): number => (/^\s*−/.test(s ?? '') ? -1 : 1) * Number((/[\d,]+(?:\.\d+)?/.exec(s ?? '')?.[0] ?? 'NaN').replace(/,/g, ''));
export const BILLION: OptionFormat = { dp: 0, text: (n) => bn(n), roundingNote: 'Amounts in the options are rounded to whole billions.' };
/** Terms of a sum with true signs: 420 − 610 + 150. */
export const chain = (xs: readonly number[]): string => xs.map((x, i) => `${i === 0 ? (x < 0 ? '−' : '') : x < 0 ? ' − ' : ' + '}${plain(x)}`).join('');

export const balance = (x: number): string => `${x < 0 ? 'Deficit' : 'Surplus'} of ${bn(x)}`;
export const BALANCE: FigureFormat = { dp: 0, signed: true, text: balance };
export const RESERVES: FigureFormat = { dp: 0, signed: true, text: (n) => `${n < 0 ? 'Fall' : 'Rise'} of ${bn(n)}` };

/** A question whose options are signed sums, printed by `format`; `check` recomputes the answer from the printed question. */
export function signedFigure(h: Head & { format: FigureFormat; build: (rng: Rng) => FigureParts | null; check: (q: McqQuestion) => number }): Template<McqQuestion> {
  return {
    ...meta(h, 'mcq', 1),
    generate: withRetries((rng): McqBody | null => {
      const p = h.build(rng);
      if (p === null || Math.abs(p.answer) < 1) return null;
      return figureMcq(rng, { prompt: rich(p.text, p.tables), conventions: p.conventions ?? [], ...solution(p), answer: tidy(p.answer), errors: p.errors, format: h.format });
    }),
    verify: (q) => q.options.length === 4 && q.errors.length === 3 && q.errors.filter((e) => e.key === true).length === 1 && answerText(q) === h.format.text(tidy(h.check(q))),
  };
}
