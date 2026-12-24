/** Shared by the written questions on accounting standards (A59 to A64): a journal with narrations, statements, dated accounts and readers. */
import type { Table } from '@/content/types';
import type { Checkpoint, DeskSheet } from '../types';
import { num } from './kit';

export { pickCompany } from '@/generators/A/A60.shared';

export interface Posting {
  /** '1 April 2026' */
  on?: string;
  dr: readonly (readonly [string, number])[];
  cr: readonly (readonly [string, number])[];
  /** What the entry records: 'machine bought'. It is printed as '(Being machine bought)'. */
  being: string;
}

/** Journal entries with dates and narrations; lines of nothing are left out. */
export function journal(caption: string, entries: readonly Posting[]): Table {
  for (const e of entries) {
    const [d, c] = [e.dr, e.cr].map((side) => side.reduce((s, [, x]) => s + x, 0)) as [number, number];
    if (Math.abs(d - c) > 1e-6) throw new Error(`${e.being}: ${d} against ${c}`);
  }
  return {
    caption,
    head: ['Date and particulars', 'Dr. ₹', 'Cr. ₹'],
    rows: entries.flatMap((e) => [
      ...e.dr.filter(([, x]) => x !== 0).map(([name, x], i) => [`${i === 0 && e.on ? `${e.on}: ` : ''}${name} A/c Dr.`, num(x), '']),
      ...e.cr.filter(([, x]) => x !== 0).map(([name, x]) => [`To ${name} A/c`, '', num(x)]),
      [`(Being ${e.being})`, '', ''],
    ]),
  };
}

/** Lines with one or more money columns. A string is printed as it stands, and null leaves the cell blank. */
export const statement = (caption: string, lines: readonly (readonly [string, ...(number | string | null)[]])[], columns: readonly string[] = ['₹'], first = 'Particulars'): Table => ({
  caption,
  head: [first, ...columns],
  rows: lines.map(([l, ...xs]) => {
    const bold = l.startsWith('**');
    return [l, ...xs.map((x) => (x === null ? '' : typeof x === 'string' ? x : bold ? `**${signed(x)}**` : signed(x)))];
  }),
});
const signed = (x: number) => (x < 0 ? `(${num(-x)})` : x === 0 ? 'Nil' : num(x));

/** A list of the question: no blank cells. */
export const given = (rows: readonly (readonly [string, number])[], head: readonly [string, string] = ['Particulars', '₹'], caption?: string): Table => ({
  ...(caption ? { caption } : {}),
  head: [...head],
  rows: rows.map(([l, x]) => [l, num(x)]),
});

/** A figure to be typed, in whole rupees. */
export const money = (id: string, label: string, value: number, look: string, fromOwn?: Checkpoint['fromOwn']): Checkpoint => ({
  id, label, unit: 'rupees', value, tolerance: 1, look, ...(fromOwn ? { fromOwn } : {}),
});

/** The number that a pattern finds in the question: its text first, then its conventions. */
export function grab(s: DeskSheet, re: RegExp): number {
  const m = re.exec(s.prompt.text) ?? re.exec(s.conventions.join('\n'));
  return Number((m?.[1] ?? 'NaN').replace(/,/g, ''));
}
/** All rupee amounts of the question's text, in order. */
export const inText = (s: DeskSheet): number[] => [...s.prompt.text.matchAll(/₹ ([\d,]*\d(?:\.\d+)?)/g)].map((m) => Number((m[1] ?? '').replace(/,/g, '')));
/** All rupee amounts of the notes under a question, in order. */
export const inNotes = (s: DeskSheet): number[] => [...s.conventions.join('\n').matchAll(/₹ ([\d,]*\d(?:\.\d+)?)/g)].map((m) => Number((m[1] ?? '').replace(/,/g, '')));
