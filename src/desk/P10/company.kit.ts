/** Shared by the written questions on company accounts (A65 onwards): journals with narrations, notes to accounts, extracts of a Balance Sheet, and readers. */
import type { Table } from '@/content/types';
import type { Checkpoint } from '../types';
import { statement } from '../P06/A60.kit';
import { num } from './kit';

/**
 * `journal(caption, [{ on, dr: [['Bank', 100]], cr: [['Share Application', 100]], being: 'application money received' }])`
 * prints the entries with narrations and throws when one does not balance. Lines of nothing are left out.
 * `statement` prints lines with one or more money columns, `given` a list of the question, `money` makes a checkpoint in
 * rupees, and `grab`, `inText` and `inNotes` read the printed question for `verify`.
 */
export { given, grab, inNotes, inText, journal, money, statement, type Posting } from '../P06/A60.kit';
export { pickCompany, pickPerson, pickTwoCompanies, pickTwoPeople } from '@/generators/A/company.shared';

/** A number of shares or options to be typed. Say in the label what is counted. */
export const count = (id: string, label: string, value: number, look: string, fromOwn?: Checkpoint['fromOwn']): Checkpoint => ({
  id, label, unit: 'plain', value, tolerance: value < 200 ? 0.4 : 1, look, ...(fromOwn ? { fromOwn } : {}),
});

type Line = readonly [label: string, amount: number | string | null];

/** A note to accounts: lines with one money column. Negative sums print in brackets; `**bold**` lines are totals. */
export const note = (n: number, title: string, lines: readonly Line[]): Table => statement(`Note ${n}. ${title}`, lines);

/** An extract of a Balance Sheet with a column for the number of the note. `null` leaves a cell blank. */
export const balanceSheetExtract = (caption: string, lines: readonly (readonly [label: string, note: number | null, amount: number | null])[]): Table => ({
  caption,
  head: ['Particulars', 'Note', '₹'],
  rows: lines.map(([label, n, x]) => [label, n === null ? '' : String(n), x === null ? '' : label.startsWith('**') ? `**${num(x)}**` : num(x)]),
});

/** A table of numbers of shares or of mixed content: strings print as they stand, numbers with Indian grouping, zero as 'Nil'. */
export const working = (caption: string, head: readonly string[], rows: readonly (readonly [string, ...(number | string)[]])[]): Table => ({
  caption,
  head: [...head],
  rows: rows.map(([label, ...xs]) => [label, ...xs.map((x) => (typeof x === 'string' ? x : x === 0 ? 'Nil' : label.startsWith('**') ? `**${num(x)}**` : num(x)))]),
});

/** All numbers of shares printed in the text as '12,000 shares' or '12,000 equity shares', in order. */
export const sharesInText = (s: { prompt: { text: string } }): number[] =>
  [...s.prompt.text.matchAll(/(\d[\d,]*) (?:(?:equity|new|such|fresh|forfeited|of these|of the|partly paid|fully paid|fully called) )*(?:shares|options)/g)].map((m) => Number((m[1] ?? '').replace(/,/g, '')));
