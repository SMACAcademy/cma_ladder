/** Shared by the written questions on banks, insurers and electricity companies (A78 to A82): lakhs, statements with a schedule column, and theory in points. */
import type { Table } from '@/content/types';
import type { DeskSheet } from '../types';
import { num, step } from './kit';

export { pickBank } from '@/generators/A/A78.shared';

/** '₹ 1,240 lakh' */
export const lakh = (n: number): string => `₹ ${num(n)} lakh`;

const cell = (label: string, x: number | string | null): string => {
  if (x === null) return '';
  if (typeof x === 'string') return x;
  const text = x < 0 ? `(${num(-x)})` : x === 0 ? 'Nil' : num(x);
  return label.startsWith('**') ? `**${text}**` : text;
};
/** Lines with a column for the number of the schedule, and one for the amount. `null` leaves a cell blank. */
export const withSchedules = (caption: string, lines: readonly (readonly [label: string, schedule: string | null, amount: number | string | null])[], unit = '₹ lakh'): Table => ({
  caption,
  head: ['Particulars', 'Schedule', unit],
  rows: lines.map(([l, s, x]) => [l, s ?? '', cell(l, x)]),
});
/** Lines with one or more columns of figures. */
export const lines = (caption: string, rows: readonly (readonly [string, ...(number | string | null)[]])[], columns: readonly string[] = ['₹ lakh'], first = 'Particulars'): Table => ({
  caption,
  head: [first, ...columns],
  rows: rows.map(([l, ...xs]) => [l, ...xs.map((x) => cell(l, x))]),
});

export interface Point { head: string; text: string; marks?: 0.5 | 1 }
export interface Part { ask: string; title: string; points: readonly Point[] }
const LETTERS = ['a', 'b', 'c'] as const;

/** A theory question in two or three parts whose points add up to 7 marks. */
export function theorySheet(p: { story?: string; parts: readonly Part[]; conventions: string[]; watch: string[] }): DeskSheet {
  const marks = (x: Part) => x.points.reduce((s, q) => s + (q.marks ?? 1), 0);
  const asks = p.parts.map((x, i) => `(${LETTERS[i as 0]}) ${x.ask} (${marks(x)} marks)`).join('\n');
  return {
    prompt: { text: p.story ? `${p.story}\n\n${asks}` : asks },
    conventions: p.conventions,
    checkpoints: [],
    answer: p.parts.map((x, i) => ({ text: [`**(${LETTERS[i as 0]}) ${x.title}**`, ...x.points.map((q, k) => `${k + 1}. **${q.head}.** ${q.text}`)].join('\n') })),
    guide: p.parts.flatMap((x, i) => x.points.map((q) => step(q.marks ?? 1, `Part (${LETTERS[i as 0]}): ${q.head.charAt(0).toLowerCase()}${q.head.slice(1)}`))),
    watch: p.watch,
  };
}
export const theoryOk = (s: DeskSheet, parts: number): boolean => s.checkpoints.length === 0 && s.answer.length === parts && s.guide.reduce((x, g) => x + g.marks, 0) === 7;
