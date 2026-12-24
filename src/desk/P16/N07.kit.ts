/** Shared by the written questions of N07 and N08: pay-off tables with their lows and highs, and readers of printed games. */
import type { Table } from '@/content/types';
import { columnHighs, rowLows, type PayOffs } from '@/engine/operations/games';
import { at, readSigned, sg } from '@/generators/N/N07.shared';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';

export { grab, listPart, guidePart, plainCheck, rupeeCheck, sevenPoints, type Part } from '../P09/T16.kit';
export { at, sg } from '@/generators/N/N07.shared';

export interface Side {
  rows: readonly string[];
  cols: readonly string[];
  /** Head of the first column: "Plan of Gomti". */
  head: string;
  caption: string;
}
export const gameTable = (s: Side, m: PayOffs): Table => ({ caption: s.caption, head: [s.head, ...s.cols.slice(0, at(m, 0).length)], rows: m.map((r, i) => [at(s.rows, i), ...r.map(sg)]) });
/** The table again with the low of each row and the high of each column. */
export const solvedTable = (s: Side, m: PayOffs): Table => ({
  head: [s.head, ...s.cols.slice(0, at(m, 0).length), 'Row low'],
  rows: [...m.map((r, i) => [at(s.rows, i), ...r.map(sg), `**${sg(at(rowLows(m), i))}**`]), ['Column high', ...columnHighs(m).map((v) => `**${sg(v)}**`), '']],
});
/** The pay-offs of table `t` of the question; `skip` leaves out columns at the end. */
export const readTable = (s: DeskSheet, t = 0, skip = 0): number[][] => (s.prompt.tables?.[t]?.rows ?? []).map((r) => r.slice(1, r.length - skip).map(readSigned));
export const names = (s: DeskSheet, t = 0): string[] => (s.prompt.tables?.[t]?.rows ?? []).map((r) => at(r, 0));

/** Fitting games are rare, so each attempt draws many of them. */
export const drawUntil = (build: (rng: Rng) => DeskSheet | null, tries = 400) => (rng: Rng): DeskSheet | null => {
  for (let i = 0; i < tries; i++) {
    const sheet = build(rng);
    if (sheet) return sheet;
  }
  return null;
};
export const RULES = 'What one side gains, the other loses. Both know the table, choose at the same time and do not talk to each other.';
