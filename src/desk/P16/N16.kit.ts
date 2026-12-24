/** Shared by the written questions of N16: quarters and years, printed series, and readers that get the figures back from the page. */
import type { Table } from '@/content/types';
import { QUARTERS, SHORT, at, noise, sg, total, yearName } from '@/generators/N/N16.shared';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';

export { drawUntil, grab, guidePart, listPart, plainCheck, rupeeCheck, sevenPoints, type Part } from './N07.kit';
export { QUARTERS, SHORT, at, sg, total, yearName };

export const cap = (x: string) => x.charAt(0).toUpperCase() + x.slice(1);
/** Years as rows and quarters as columns. */
export const seriesTable = (xs: readonly number[], from: number, show: (n: number) => string = (n) => n.toLocaleString('en-IN')): Table => ({
  head: ['Year', ...SHORT],
  rows: Array.from({ length: xs.length / 4 }, (_, y) => [yearName(from + y), ...xs.slice(4 * y, 4 * y + 4).map(show)]),
});
/** The figures of table `t` in the order of time. */
export const readSeries = (s: DeskSheet, t = 0): number[] => (s.prompt.tables?.[t]?.rows ?? []).flatMap((r) => r.slice(1).map((x) => Number(x.replace(/[₹,%\s]/g, ''))));
export const quarterOf = (i: number, from: number) => `${at(QUARTERS, i % 4)} of ${yearName(from + Math.floor(i / 4))}`;
export const add = (xs: readonly (number | string)[]) => xs.join(' + ');

/**
 * Twelve quarters whose centred averages are whole numbers. The sums of four quarters move by even steps from an even
 * line, so two neighbours always add to a multiple of eight.
 */
export function twelveQuarters(rng: Rng, start: number, rise: number, amounts: readonly number[], wobble: number): number[] {
  const n = Array.from({ length: 9 }, () => rng.pick([-2, 0, 0, 2]) * wobble);
  const sums = n.map((e, i) => 4 * (start + i * rise + e));
  const xs = [0, 1, 2].map((q) => start + Math.round((q - 1.5) * rise) + at(amounts, q) + at(noise(rng, 1, 3 * wobble), 0));
  xs.push(at(sums, 0) - total(xs));
  for (let i = 0; i < 8; i++) xs.push(at(xs, i) + at(sums, i + 1) - at(sums, i));
  return xs;
}
