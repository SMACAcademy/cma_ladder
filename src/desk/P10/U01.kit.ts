/**
 * The written theory questions of the auditing topics (U01 onwards). A sheet is put together from parts; each
 * part prints its points in the answer and gives each of them a step of the guide, so that answer and guide
 * cannot part ways. `theoryUnit` checks that the marks printed beside each part agree with its steps.
 */
import type { Table } from '@/content/types';
import type { Rng } from '@/generators/rng';
import type { DeskSheet, DeskUnit, GuideStep } from '../types';
import { step, unitsFor } from './kit';

export const low = (t: string) => t.charAt(0).toLowerCase() + t.slice(1);
export const up = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);
export const numbered = (xs: readonly string[]) => xs.map((x, i) => `${i + 1}. ${x}`).join('\n');
const inWords = (n: number) => `${n} ${n === 1 ? 'mark' : 'marks'}`;

/** One point of an answer: its head in bold, the sentence that earns the mark, and what the guide says (else the head). */
export interface Point {
  head: string;
  text: string;
  guide?: string;
  marks?: GuideStep['marks'];
}
export const point = (head: string, text: string, guide?: string, marks: GuideStep['marks'] = 1): Point => (guide === undefined ? { head, text, marks } : { head, text, guide, marks });

export interface Part {
  /** What is asked, as printed in the question, without the letter and the marks. */
  ask: string;
  /** Cases to be answered one by one, printed under the question as (i), (ii), ... */
  items?: readonly string[];
  /** The heading over this part of the answer. */
  title: string;
  points: readonly Point[];
  /** Print the points as a table under these heads: the head of the point, then the cells of its text parted by '|'. */
  table?: { caption: string; head: readonly string[] };
  /** A sentence before or after the points. */
  before?: string;
  after?: string;
}

const ROMAN = ['i', 'ii', 'iii', 'iv', 'v', 'vi'] as const;
const LETTERS = ['a', 'b', 'c', 'd'] as const;
const total = (p: Part) => p.points.reduce((sum, x) => sum + (x.marks ?? 1), 0);

/** `story` stands before the parts. Tables of the question go beside it. */
export function sheet(p: { story?: string; tables?: Table[]; parts: readonly Part[]; conventions?: string[]; watch: string[] }): DeskSheet {
  const asks = p.parts.map((x, i) => `(${LETTERS[i as 0]}) ${x.ask} (${inWords(total(x))})${(x.items ?? []).map((t, n) => `\n(${ROMAN[n as 0]}) ${t}`).join('')}`).join('\n');
  return {
    prompt: { text: p.story ? `${p.story}\n\n${asks}` : asks, ...(p.tables ? { tables: p.tables } : {}) },
    conventions: p.conventions ?? ['One or two sentences for each point are enough.'],
    checkpoints: [],
    answer: p.parts.map((x, i) => {
      const lines = x.table ? '' : numbered(x.points.map((q) => `**${q.head}**: ${q.text}`));
      const text = [`**(${LETTERS[i as 0]}) ${x.title}**`, x.before, lines, x.after].filter((t) => t !== undefined && t !== '').join('\n');
      return x.table ? { text, tables: [{ caption: x.table.caption, head: [...x.table.head], rows: x.points.map((q) => [q.head, ...q.text.split('|').map((c) => c.trim())]) }] } : { text };
    }),
    guide: p.parts.flatMap((x, i) => x.points.map((q) => step(q.marks ?? 1, `Part (${LETTERS[i as 0]}): ${q.guide ?? (x.table ? `both sides of “${low(q.head)}”` : low(q.head))}`))),
    watch: p.watch,
  };
}

/** The marks printed in each part agree with the steps of the guide, and each part of the question has its answer. */
export function partsAgree(s: DeskSheet): boolean {
  const asked = [...s.prompt.text.matchAll(/^\(([a-d])\) .*\((\d+(?:\.\d)?) marks?\)$/gm)].map((m) => [m[1] as string, Number(m[2])] as const);
  return (
    asked.length > 0 &&
    asked.reduce((sum, [, n]) => sum + n, 0) === 7 &&
    asked.length === s.answer.length &&
    asked.every(([letter, marks], i) => {
      const steps = s.guide.filter((g) => g.text.startsWith(`Part (${letter}): `));
      return (s.answer[i]?.text ?? '').startsWith(`**(${letter}) `) && steps.reduce((sum, g) => sum + g.marks, 0) === marks;
    })
  );
}

/** A theory unit: `check` reads the printed question again and says whether the answer fits it. */
export const theoryUnit = (topicId: string, n: number, title: string, asks: string, build: (rng: Rng) => DeskSheet, check: (s: DeskSheet) => boolean): DeskUnit =>
  unitsFor(topicId)(n, title, asks, { build, verify: (s) => s.checkpoints.length === 0 && partsAgree(s) && check(s) });
