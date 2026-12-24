/**
 * Pieces shared by the written questions of Paper 8: the cast, money as it is written in an account,
 * ledger accounts as tables, and readers that let `verify` work from the printed question.
 */
import type { CourseId, RichText, Table } from '@/content/types';
import { formatRupees, isWhole } from '@/engine/math/money';
import type { Rng } from '@/generators/rng';
import type { Checkpoint, DeskSheet, DeskUnit, GuideStep } from '../types';

/** '₹ 1,20,000' */
export const inr = (n: number): string => formatRupees(n);
/** '1,20,000', for units and for the money column of an account. */
export const num = (n: number): string => formatRupees(n).replace('₹ ', '');

/** Names that say nothing of the trade, as each firm may make anything. */
const FIRMS = ['Arunodaya Works', 'Kesari Enterprises', 'Narmada Products', 'Sahyadri Products', 'Tapti Industries', 'Vaigai Industries', 'Ganga Enterprises', 'Malwa Works', 'Indravati Industries', 'Kaveri Products'] as const;
const MONTHS = ['April 2026', 'May 2026', 'June 2026', 'July 2026', 'August 2026', 'September 2026', 'October 2026', 'November 2026'] as const;
export const pickFirm = (rng: Rng): string => rng.pick(FIRMS);
export const pickMonth = (rng: Rng): string => rng.pick(MONTHS);

/** The fixed facts of a 7-mark written unit of one topic: `const unitOf = unitsFor('C19')`. Another paper has a kit of its own. */
export const unitsFor =
  (topicId: string, paperId: CourseId = 'P08') =>
  (n: number, title: string, asks: string, rest: Pick<DeskUnit, 'build' | 'verify'>): DeskUnit => ({
    id: `${topicId}.d${n}`,
    paperId,
    topicId,
    title,
    asks,
    marks: 7,
    minutes: 12.5,
    version: 1,
    ...rest,
  });
export const unitOf = unitsFor('C10');

export const step = (marks: GuideStep['marks'], text: string): GuideStep => ({ text, marks });

/** How far a value may be off when a learner's rate, rounded to paise, is multiplied by `units`. */
export const slack = (units: number): number => Math.max(1, Math.ceil(units * 0.005));
/** A rate per unit: a few paise either way. */
export const RATE_SLACK = 0.05;

/** Every figure is a whole number above zero. */
export const clean = (...xs: number[]): boolean => xs.every((x) => isWhole(x) && x > 0);

// ---------------------------------------------------------------- ledger accounts

/** A line of an account: its name, then its columns (units and money, or cost, profit and total). A null column is blank. */
export type Entry = readonly [label: string, ...columns: (number | null)[]];

const cells = (e: Entry | undefined, width: number): string[] =>
  e ? [e[0], ...e.slice(1).map((c) => (c === null ? '' : num(c as number)))] : Array.from({ length: width + 1 }, () => '');

/**
 * A ledger account with the debit side on the left and the credit side on the right. Lines named
 * 'Less: …' are deducted; lines in `**bold**` are running totals. Both sides end in a total.
 */
export function account(caption: string, columns: readonly string[], debit: readonly Entry[], credit: readonly Entry[]): Table {
  const width = columns.length;
  const total = (side: readonly Entry[], col: number) => side.reduce((sum, e) => sum + (e[0].startsWith('**') ? 0 : (e[0].startsWith('Less') ? -1 : 1) * ((e[col + 1] as number | null) ?? 0)), 0);
  const last = (side: readonly Entry[]) => ['**Total**', ...columns.map((_, i) => `**${num(total(side, i))}**`)];
  const lines = Array.from({ length: Math.max(debit.length, credit.length) }, (_, i) => [...cells(debit[i], width), ...cells(credit[i], width)]);
  return { caption, head: ['Dr. Particulars', ...columns, 'Cr. Particulars', ...columns], rows: [...lines, [...last(debit), ...last(credit)]] };
}

export const UNITS_AND_MONEY = ['Units', '₹'] as const;

/** What is wrong with a printed account: a side that does not add up, or sides that differ. Empty when it balances. */
export function accountFaults(t: Table): string[] {
  if (!t.head[0]?.startsWith('Dr.')) return [];
  const half = t.head.length / 2;
  const read = (s: string | undefined) => Number((s ?? '').replace(/[*,]/g, ''));
  const faults: string[] = [];
  const closing = t.rows[t.rows.length - 1] ?? [];
  for (let col = 1; col < half; col++) {
    for (const from of [0, half]) {
      const sum = t.rows.slice(0, -1).reduce((acc, r) => {
        const label = r[from] ?? '';
        return label.startsWith('**') ? acc : acc + (label.startsWith('Less') ? -1 : 1) * read(r[from + col]);
      }, 0);
      if (sum !== read(closing[from + col])) faults.push(`${t.caption}: column ${from + col + 1} adds to ${sum}`);
    }
    if (closing[col] !== closing[half + col]) faults.push(`${t.caption}: the sides differ in ${t.head[col]}`);
  }
  return faults;
}

// ---------------------------------------------------------------- reading the printed question

/** All numbers in the cell beside a label of the question's tables. */
export function printed(s: DeskSheet, label: string, col = 1): number[] {
  const row = s.prompt.tables?.flatMap((t) => t.rows).find((r) => r[0] === label);
  return [...(row?.[col] ?? '').matchAll(/\d[\d,]*(?:\.\d+)?/g)].map((m) => Number(m[0].replace(/,/g, '')));
}
export const figure = (s: DeskSheet, label: string, col = 1): number => printed(s, label, col)[0] ?? NaN;

const written = (parts: readonly RichText[]) => parts.map((p) => `${p.text}\n${(p.tables ?? []).flatMap((t) => t.rows.map((r) => r.join(' | '))).join('\n')}`).join('\n');
export const holds = (parts: readonly RichText[], n: number): boolean => new RegExp(`(?<![\\d,])${num(n)}(?![\\d,]*\\d)`).test(written(parts));

/** Checks that hold for every numeric unit, whatever it is about: marks, accounts that balance, and figures that match `expected`. */
export function agrees(s: DeskSheet, expected: Readonly<Record<string, number>>): boolean {
  return (
    s.guide.reduce((sum, g) => sum + g.marks, 0) === 7 &&
    s.answer.flatMap((p) => p.tables ?? []).every((t) => accountFaults(t).length === 0) &&
    s.checkpoints.length === Object.keys(expected).length &&
    s.checkpoints.every((c: Checkpoint) => Math.abs(c.value - (expected[c.id] ?? NaN)) < 1e-6 && holds(s.answer, c.value))
  );
}
