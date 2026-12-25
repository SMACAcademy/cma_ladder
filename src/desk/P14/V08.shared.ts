/** Shared by the written questions of V08: areas of the normal curve as a table prints them, and chances counted in 10,000 cases. */
import type { Table } from '@/content/types';
import { f2, f4, mid, twoPlaces } from '@/generators/V/V08.shared';
import type { Checkpoint, DeskSheet } from '../types';
import { toDecimals } from '@/engine/math/round';

export { f2, f4, mid, twoPlaces } from '@/generators/V/V08.shared';

export const FROM_MIDDLE = 'Take the NPV as normally spread. Round z to two decimal places. The areas run from the middle of the curve.';
/** Areas for the wanted z values and two neighbours of the first one, in order. */
export function areas(zs: readonly number[]): Table {
  const first = Math.abs(zs[0] ?? 0);
  const all = [...zs.map(Math.abs), first + 0.1, Math.max(0.05, first - 0.1)].map((z) => Math.round(z * 100) / 100);
  return { caption: 'Normal curve: area between the middle and z', head: ['z', 'Area'], rows: [...new Set(all)].sort((a, b) => a - b).map((z) => [f2(z), f4(mid(z))]) };
}
/** The chance below a level that lies `z` standard deviations from the mean (negative: below the mean), in cases out of 10,000. */
export const casesBelow = (z: number): number => Math.round(10000 * (z < 0 ? 0.5 - mid(z) : 0.5 + mid(z)));
/** 0.0968 as '9.68%'. */
export const share = (cases: number): string => `${toDecimals(cases / 100, 2)}%`;
/** z of a level to two places; NaN near the edge of rounding. */
export const zOf = (level: number, mean: number, sd: number): number => twoPlaces((level - mean) / sd) ?? NaN;
/** A chance to be typed in as cases out of 10,000. */
export const cases = (id: string, label: string, value: number, look: string): Checkpoint => ({ id, label: `${label}, in cases out of 10,000`, unit: 'plain', value, tolerance: 0, look });
export const printedArea = (s: DeskSheet, t: number, z: number): number => Number((s.prompt.tables?.[t]?.rows ?? []).find((r) => Number(r[0]) === Math.round(Math.abs(z) * 100) / 100)?.[1]);
