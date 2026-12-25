/** Shared by the written questions of R18 to R20: money bands, percentages, and an index into the rows that a sheet prints. */
import { roundTo } from '@/engine/math/round';
import type { Quote } from '@/generators/R/R18.shared';
import type { DeskSheet } from '../types';

/** Bid and ask in the row of the first tables that begins with this label. */
export function printedQuote(s: DeskSheet, label: string): Quote {
  const row = (s.prompt.tables ?? []).flatMap((t) => t.rows).find((r) => r[0] === label) ?? [];
  return { bid: Number(row[1]), ask: Number(row[2]) };
}
/** All figures of a printed row, without its label. */
export const printedRow = (s: DeskSheet, label: string): number[] =>
  ((s.prompt.tables ?? []).flatMap((t) => t.rows).find((r) => r[0] === label) ?? []).slice(1).map((x) => Number(x.replace(/[₹,%\s]/g, '').replace('−', '-').replace('—', '0')));
/** Rounded to the nearest multiple of `to` rupees. */
export const evenTo = (x: number, to: number): number => Math.round(x / to) * to;
/** '3.5%' or '4%'. */
export const pctText = (x: number): string => `${roundTo(x, 2)}%`;
/** '+ 1,20,000' and '− 1,20,000' for the cells of a table. */
export const plusMinus = (x: number): string => (x === 0 ? 'Nil' : `${x < 0 ? '−' : '+'}${Math.abs(x).toLocaleString('en-IN')}`);
