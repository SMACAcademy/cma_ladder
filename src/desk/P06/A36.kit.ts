/** Shared by the written questions on consignment, joint venture, bills and leases (A36, A37, A35, A51): figures to type, a journal and readers. */
import type { Table } from '@/content/types';
import type { Checkpoint, DeskSheet } from '../types';
import { account, num, type Entry } from './kit';

export { agents, pickPair, plus } from '@/generators/A/A36.shared';

export const whole = (...xs: number[]): boolean => xs.every((x) => Number.isInteger(x));
export const sum = (xs: readonly number[]): number => xs.reduce((a, b) => a + b, 0);

/** A figure to be typed, in whole rupees. */
export const money = (id: string, label: string, value: number, look: string, fromOwn?: Checkpoint['fromOwn'], tolerance = 0): Checkpoint => ({
  id, label, unit: 'rupees', value, tolerance, look, ...(fromOwn ? { fromOwn } : {}),
});

/** A ledger account with one money column; lines of 0 are left out. */
export const ledger = (caption: string, debit: readonly Entry[], credit: readonly Entry[]): Table =>
  account(caption, ['₹'], debit.filter((e) => e[1] !== 0), credit.filter((e) => e[1] !== 0));

export interface JournalLine {
  dr: readonly (readonly [string, number])[];
  cr: readonly (readonly [string, number])[];
  /** The narration. */
  why: string;
  date?: string;
}

/** Journal entries with narrations, and dates where they are given; lines of 0 are left out. */
export function journal(caption: string, entries: readonly JournalLine[]): Table {
  const dated = entries.some((e) => e.date !== undefined);
  const line = (date: string, ...cells: string[]) => (dated ? [date, ...cells] : cells);
  return {
    caption,
    head: line('Date', 'Particulars', 'Dr. ₹', 'Cr. ₹'),
    rows: entries.flatMap((e) => [
      ...e.dr.filter(([, x]) => x !== 0).map(([name, x], i) => line(i === 0 ? (e.date ?? '') : '', `${name} A/c Dr.`, num(x), '')),
      ...e.cr.filter(([, x]) => x !== 0).map(([name, x]) => line('', `To ${name} A/c`, '', num(x))),
      line('', `(${e.why})`, '', ''),
    ]),
  };
}

/** Debits less credits of a printed journal; 0 when it agrees. */
export function journalGap(t: Table): number {
  const [dr, cr] = [t.head.indexOf('Dr. ₹'), t.head.indexOf('Cr. ₹')];
  const read = (s: string | undefined) => Number((s ?? '').replace(/,/g, '') || 0);
  return sum(t.rows.map((r) => read(r[dr]) - read(r[cr])));
}

/** All the words of a question outside its tables. */
export const wordsOf = (s: DeskSheet): string => [s.prompt.text, ...s.conventions].join('\n');
/** The number that a pattern finds in the question. */
export const grab = (s: DeskSheet, re: RegExp): number => Number((re.exec(wordsOf(s))?.[1] ?? 'NaN').replace(/,/g, ''));

/** The rows of a table of labels and whole figures. */
export const rowsOf = <K extends string>(labels: Readonly<Record<K, string>>, p: Readonly<Record<K, number>>): string[][] => (Object.keys(labels) as K[]).map((k) => [labels[k], num(p[k])]);
