/** V28 to V31 shared pieces: invented shares and funds, tables of weights, risks and correlations, and options that may lie below nil. */
import { rich, table } from '@/content/rich';
import type { CommonError, McqQuestion, Table } from '@/content/types';
import { roundTo, toDecimals } from '@/engine/math/round';
import type { Template } from '../api';
import type { Rng } from '../rng';
import { answerText, meta, withRetries, type FigureParts, type Head } from '../C/costing.shared';
import { figureMcq, solution, type FigureFormat, type McqBody } from '../shared/objective';

export * from '../F/F03.shared';
export { keyed } from '../K/K16.shared';
export { patiently } from '../K/K19.shared';

export const LAKH = 1_00_000;
export const at = <T>(xs: readonly T[], i: number): T => xs[i] as T;

const SHARES = ['Vanaja Tea', 'Suvarna Pumps', 'Tarangini Boats', 'Ashwini Pharma', 'Kadamba Paper', 'Jyotsna Lamps', 'Pallavi Textiles', 'Indradhanu Paints', 'Rohini Dairy', 'Bhavya Hotels', 'Chirag Power', 'Malhar Audio'] as const;
/** `n` different shares, named for their trade. */
export const pickShares = (rng: Rng, n: number): string[] => rng.shuffle(SHARES).slice(0, n);
const PEOPLE = ['Sudha', 'Imran', 'Lakshmi', 'Joseph', 'Harpreet', 'Nandita', 'Raghav', 'Yasmin', 'Devika', 'Arvind', 'Mary', 'Kabir'] as const;
export const pickPerson = (rng: Rng): string => rng.pick(PEOPLE);
const FUNDS = ['Ujjwal', 'Samriddhi', 'Vatika', 'Dhruva', 'Pragati', 'Nakshatra', 'Sarovar', 'Aarohan'] as const;
/** Invented funds: 'Dhruva Fund'. */
export const pickFunds = (rng: Rng, n: number): string[] => rng.shuffle(FUNDS).slice(0, n).map((x) => `${x} Fund`);

/** '−0.35', '144', '1,369.5': a plain figure with Indian grouping and a true minus sign, and no brackets. */
export const plain = (x: number, dp = 4): string => {
  const v = roundTo(x, dp);
  const [whole, part] = String(Number(toDecimals(Math.abs(v), dp))).split('.') as [string, string?];
  return `${v < 0 ? '−' : ''}${Number(whole).toLocaleString('en-IN')}${part === undefined ? '' : `.${part}`}`;
};
/** 0.3 as '30%', free of noise. */
export const percent = (part: number): string => `${Number(toDecimals(part * 100, 2))}%`;
export const signedNumber = (s: string | undefined): number => Number((s ?? 'x').replace('−', '-').replace(/[%₹,\s*]/g, ''));
/** Column `i` of printed table `t`, signs kept. */
export const columnOf = (q: Pick<McqQuestion, 'prompt'>, i: number, t = 0): number[] => (q.prompt.tables?.[t]?.rows ?? []).map((r) => signedNumber(r[i]));

/** One line for each pair: 'Vanaja Tea and Suvarna Pumps | 0.4'. */
export const pairsTable = (names: readonly string[], values: readonly number[], head = 'Correlation'): Table => {
  const rows: string[][] = [];
  let k = 0;
  for (let i = 0; i < names.length; i++) for (let j = i + 1; j < names.length; j++) rows.push([`${names[i]} and ${names[j]}`, plain(values[k++] as number)]);
  return table(['Pair', head], rows);
};
/** A square table of variances and covariances. */
export const matrixTable = (names: readonly string[], m: readonly (readonly number[])[], caption = 'Variances and covariances, in percent squared'): Table =>
  table(['', ...names].map((x) => x || 'Security'), m.map((r, i) => [names[i] as string, ...r.map((x) => plain(x))]), caption);

export const SQUARED_UNIT = 'Returns are taken in percent, as 12 and not 0.12.';
export const NO_COSTS = 'Ignore tax and dealing costs.';

/** A plain figure with two decimals that may lie below nil. */
export const SIGNED_2: FigureFormat = { dp: 2, signed: true, text: (n) => `${n < 0 ? '−' : ''}${toDecimals(Math.abs(n), 2)}`, roundingNote: 'Figures in the options are rounded to two decimal places.' };
export const SIGNED_1: FigureFormat = { dp: 1, signed: true, text: (n) => `${n < 0 ? '−' : ''}${toDecimals(Math.abs(n), 1)}`, roundingNote: 'Figures in the options are rounded to one decimal place.' };
/** '+1.5 points', '−0.8 points' */
export const SIGNED_POINTS: FigureFormat = { dp: 2, signed: true, text: (n) => `${n < 0 ? '−' : '+'}${toDecimals(Math.abs(n), 2)} points`, roundingNote: 'Figures in the options are rounded to two decimal places.' };

const halfWay = (x: number, dp: number): boolean => Math.abs(((Math.abs(x) * 10 ** dp) % 1) - 0.5) < 1e-6;
/** A question whose options may lie below nil; `check` works the answer out again from the printed question. */
export function signedTemplate(h: Head & { format: FigureFormat; build: (rng: Rng) => FigureParts | null; check: (q: McqQuestion) => number }): Template<McqQuestion> {
  return {
    ...meta(h, 'mcq', 1),
    generate: withRetries((rng): McqBody | null => {
      const p = h.build(rng);
      if (p === null || halfWay(p.answer, h.format.dp)) return null;
      return figureMcq(rng, { prompt: rich(p.text, p.tables), conventions: p.conventions ?? [], ...solution(p), answer: p.answer, errors: p.errors, format: h.format });
    }),
    verify: (q) => q.options.length === 4 && q.errors.length === 3 && q.errors.filter((e) => e.key === true).length === 1 && answerText(q) === h.format.text(roundTo(h.check(q), h.format.dp)),
  };
}
/** Slips that give a figure outside the range which that kind of figure can take are dropped. */
export const within = (es: readonly CommonError<number>[], lo: number, hi: number): CommonError<number>[] => es.filter((e) => e.value >= lo && e.value <= hi);
/** One of the word slips becomes the key mistake. */
export const keyedText = (rng: Rng, es: readonly CommonError<string>[], among = 2): CommonError<string>[] => {
  const k = rng.int(0, among - 1);
  return es.map((e, i) => ({ value: e.value, mistake: e.mistake, why: e.why, ...(i === k ? { key: true as const } : {}) }));
};
