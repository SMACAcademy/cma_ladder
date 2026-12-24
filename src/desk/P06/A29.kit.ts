/** Shared by the written questions of module 1 (A29 to A34): a journal with narrations, statements, and readers of the printed question. */
import type { Table } from '@/content/types';
import type { Checkpoint, DeskSheet } from '../types';
import { inr, num } from './kit';

export { firstDay, lastDay, pickPeople, pickTrader } from '@/generators/A/A29.shared';

type Side = readonly (readonly [string, number])[];
export interface JournalEntry {
  /** '1 April 2026' or '(a)' */
  on?: string;
  dr: Side;
  cr: Side;
  /** 'machine bought', printed as '(Being machine bought)'. */
  being: string;
}

/** Journal entries with narrations; lines of nothing are left out. An entry that does not balance is a fault of ours. */
export function journal(caption: string, entries: readonly JournalEntry[]): Table {
  for (const e of entries) {
    const [d, c] = [e.dr, e.cr].map((side) => side.reduce((s, [, x]) => s + x, 0)) as [number, number];
    if (Math.abs(d - c) > 1e-6) throw new Error(`${e.being}: ${d} against ${c}`);
  }
  return {
    caption,
    head: ['Date and particulars', 'Dr. ₹', 'Cr. ₹'],
    rows: entries.flatMap((e) => [
      ...e.dr.filter(([, x]) => x !== 0).map(([name, x], i) => [`${i === 0 && e.on ? `${e.on} ` : ''}${name} A/c Dr.`, num(x), '']),
      ...e.cr.filter(([, x]) => x !== 0).map(([name, x]) => [`To ${name} A/c`, '', num(x)]),
      [`(Being ${e.being})`, '', ''],
    ]),
  };
}

const plain = (x: number) => (x < 0 ? `(${num(-x)})` : x === 0 ? 'Nil' : num(x));

/** Lines with money columns; a string is printed as it stands and null leaves the cell blank. A `**label**` sets its figures bold too. */
export const statement = (caption: string, lines: readonly (readonly [string, ...(number | string | null)[]])[], columns: readonly string[] = ['₹'], first = 'Particulars'): Table => ({
  caption,
  head: [first, ...columns],
  rows: lines.map(([l, ...xs]) => [l, ...xs.map((x) => (x === null ? '' : typeof x === 'string' ? x : l.startsWith('**') ? `**${plain(x)}**` : plain(x)))]),
});

/** A list of the question. */
export const given = (rows: Side, head: readonly [string, string] = ['Particulars', '₹'], caption?: string): Table => ({ ...(caption ? { caption } : {}), head: [...head], rows: rows.map(([l, x]) => [l, num(x)]) });
/** A list of the question in words. */
export const listed = (head: readonly [string, string], rows: readonly (readonly [string, string])[]): Table => ({ head: [...head], rows: rows.map((x) => [...x]) });

/** A figure to be typed, in whole rupees; traces of binary fractions are taken off. */
export function money(id: string, label: string, value: number, look: string, fromOwn?: Checkpoint['fromOwn']): Checkpoint {
  const whole = Math.round(value);
  if (Math.abs(whole - value) > 1e-6) throw new Error(`${id}: ${value} is not whole`);
  return { id, label, unit: 'rupees', value: whole, tolerance: 1, look, ...(fromOwn ? { fromOwn } : {}) };
}

export const signed = (x: number) => `${x < 0 ? '−' : '+'} ${inr(Math.abs(x))}`;

const all = (s: DeskSheet) => [s.prompt.text, ...(s.prompt.tables ?? []).flatMap((t) => t.rows.map((r) => r.join(' | '))), ...s.conventions].join('\n');
/** The number that a pattern finds in the question, its tables or its notes. */
export const grab = (s: DeskSheet, re: RegExp): number => Number((re.exec(all(s))?.[1] ?? 'NaN').replace(/,/g, ''));
/** The words that a pattern finds there. */
export const words = (s: DeskSheet, re: RegExp): string => re.exec(all(s))?.[1] ?? '';
/** The numbers in one line of a list of the question, found by its first cell. */
export const line = (s: DeskSheet, name: string): number[] => {
  const row = (s.prompt.tables ?? []).flatMap((t) => t.rows).find((r) => r[0] === name);
  return [...(row?.slice(1).join(' ') ?? '').matchAll(/₹ ([\d,]*\d)/g)].map((m) => Number((m[1] ?? '').replace(/,/g, '')));
};
