/** V25, V26, V35 and V36 shared pieces: invented funds and people, questions whose figures keep clear of a rounding edge, signed options and short scenes. */
import { rich } from '@/content/rich';
import type { CommonError, McqQuestion, Table } from '@/content/types';
import { roundTo, toDecimals } from '@/engine/math/round';
import type { Template } from '../api';
import type { Rng } from '../rng';
import { answerText, figureTemplate, meta, withRetries, type FigureParts, type Head, type OptionFormat, type Scene } from '../C/costing.shared';
import { figureMcq, solution, type FigureFormat, type McqBody } from '../shared/objective';
import { err, patiently } from './V22.shared';

export * from './V22.shared';

const FUNDS = ['Girija', 'Nirjhar', 'Kesar', 'Abhinav', 'Swarali', 'Champak', 'Vasudha', 'Manthan', 'Pankhuri', 'Tejas'] as const;
/** `n` different invented funds: 'Kesar Fund'. */
export const pickFunds = (rng: Rng, n: number): string[] => rng.shuffle([...FUNDS]).slice(0, n).map((x) => `${x} Fund`);
export const pickFund = (rng: Rng): string => `${rng.pick(FUNDS)} Fund`;
const PEOPLE = ['Ritika', 'Salim', 'Gurpreet', 'Anand', 'Teresa', 'Karthik', 'Zoya', 'Bhavna', 'Dorji', 'Murali'] as const;
export const pickHolder = (rng: Rng): string => rng.pick(PEOPLE);

/** The figure lies too close to a half of its last place to be rounded safely. */
export const onEdge = (x: number, dp: number, margin = 0.03): boolean => {
  const v = Math.abs(x) * 10 ** dp;
  const part = v - Math.floor(v);
  return Math.abs(part - 0.5) < margin;
};
/** A figure question that draws again when the answer lies on a rounding edge or the build refuses. */
export const figures = (h: Head & { format: OptionFormat; build: (rng: Rng) => FigureParts | null; check: (q: McqQuestion) => number; tries?: number }): Template<McqQuestion> =>
  figureTemplate({ ...h, build: patiently((rng: Rng) => { const p = h.build(rng); return p === null || onEdge(p.answer, h.format.dp) ? null : p; }, h.tries ?? 30) });

/** '−2.35%', '4.10%' */
export const SIGNED_PERCENT: FigureFormat = { dp: 2, signed: true, text: (n) => `${n < 0 ? '−' : ''}${toDecimals(Math.abs(n), 2)}%`, roundingNote: 'Rates in the options are rounded to two decimal places.' };
export const signedPct = (x: number, dp = 2): string => `${roundTo(x, dp) < 0 ? '−' : ''}${toDecimals(Math.abs(x), dp)}%`;
/** '−1.4' as −1.4 */
export const readSigned = (s: string | undefined): number => {
  const m = /[−-]?\s?(?:₹ )?\d[\d,]*(?:\.\d+)?/.exec(s ?? '');
  return m ? (/^[−-]/.test(m[0]) ? -1 : 1) * Number(m[0].replace(/[−₹,\s-]/g, '')) : NaN;
};
/** A figure question whose options may lie below nil. */
export function signedFigures(h: Head & { format: FigureFormat; build: (rng: Rng) => FigureParts | null; check: (q: McqQuestion) => number; tries?: number }): Template<McqQuestion> {
  return {
    ...meta(h, 'mcq', 1),
    generate: withRetries((rng): McqBody | null => {
      const p = h.build(rng);
      if (p === null || onEdge(p.answer, h.format.dp)) return null;
      return figureMcq(rng, { prompt: rich(p.text, p.tables), conventions: p.conventions ?? [], ...solution(p), answer: p.answer, errors: p.errors, format: h.format });
    }, h.tries ?? 30),
    verify: (q) => q.options.length === 4 && q.errors.length === 3 && q.errors.filter((e) => e.key === true).length === 1 && answerText(q) === h.format.text(roundTo(h.check(q), h.format.dp)),
  };
}
/** One of the first `among` word slips becomes the key mistake. */
export const keyedWords = (rng: Rng, es: readonly CommonError<string>[], among = 2): CommonError<string>[] => {
  const k = rng.int(0, among - 1);
  return es.map((e, i) => ({ value: e.value, mistake: e.mistake, why: e.why, ...(i === k ? { key: true as const } : {}) }));
};

/** A scene: the first wrong option is the usual mistake. */
export const scene = (stem: string, right: string, why: string, ...wrong: readonly (readonly [text: string, mistake: string, reason: string])[]): Scene =>
  ({ stem, correct: right, why, wrong: wrong.map(([t, m, w], i) => (i === 0 ? err(t, m, w, true) : err(t, m, w))) });

/** The cell beside a label in any table, as a figure with its sign. */
export function inRow(q: { prompt: { tables?: Table[] } }, label: string | RegExp, col = 1): number {
  for (const t of q.prompt.tables ?? []) {
    const row = t.rows.find((r) => (typeof label === 'string' ? r[0] === label : label.test(r[0] ?? '')));
    if (row) return readSigned(row[col]);
  }
  return NaN;
}
/** '1,250.375', or '1,250' for a whole number. */
export const unitsText = (n: number, dp = 3): string => {
  const [a = '0', b = ''] = toDecimals(n, dp).split('.');
  const head = Number(a).toLocaleString('en-IN');
  return /^0*$/.test(b) ? head : `${head}.${b}`;
};
export const UNITS3: OptionFormat = {
  dp: 3,
  text: (n) => { const t = unitsText(n); return `${t.includes('.') ? t : `${t}.000`} units`; },
  roundingNote: 'Units in the options are rounded to three decimal places.',
};
export const NO_TAX = 'Ignore tax and dealing costs.';
