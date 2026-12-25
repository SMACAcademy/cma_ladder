/** A77 shared pieces: extracts of two balance sheets and their readers. */
import { table } from '@/content/rich';
import type { McqQuestion, Table } from '@/content/types';
import { rupees as r, val } from '../C/costing.shared';

/** Balances at the beginning and at the end of the year, as they stand in two balance sheets. */
export const twoYears = (lines: readonly (readonly [label: string, before: number, now: number])[], caption?: string): Table[] => [
  table(['Balance', '31 March 2026', '31 March 2027'], lines.map(([l, a, b]) => [l, a === 0 ? '–' : r(a), b === 0 ? '–' : r(b)]), caption),
];
export const before = (q: McqQuestion, label: string): number => val(q, label, 1);
export const now = (q: McqQuestion, label: string): number => val(q, label, 2);
/** The rise of a balance over the year. */
export const rise = (q: McqQuestion, label: string): number => now(q, label) - before(q, label);
