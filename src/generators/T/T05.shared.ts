/** T05 shared pieces: firms with seasonal goods that keep, periods, demand that swings, and tables of a plan. */
import type { Table } from '@/content/types';
import { table } from '@/content/rich';
import type { Rng } from '../rng';
import { count } from '../C/costing.shared';

export { twoMarks } from '../C/C10.shared';
export { UNITS, column, dec, drawUntil, numbersIn, plus, signed } from './T02.shared';
export { distinct, whole } from './T03.shared';

export interface Maker { firm: string; goods: string }
const MAKERS: Maker[] = [
  { firm: 'Kedar Appliances', goods: 'room heaters' },
  { firm: 'Savitri Rainwear', goods: 'umbrellas' },
  { firm: 'Mahi Coolers', goods: 'desert coolers' },
  { firm: 'Sharavathi Sports', goods: 'cricket bats' },
  { firm: 'Tista Stationers', goods: 'geometry boxes' },
  { firm: 'Ghaggar Tyres', goods: 'cycle tyres' },
  { firm: 'Purna Lamps', goods: 'festive lamps' },
  { firm: 'Banas Quilts', goods: 'cotton quilts' },
  { firm: 'Hemavati Fans', goods: 'ceiling fans' },
  { firm: 'Chambal Trunks', goods: 'steel trunks' },
];
export const pickMaker = (rng: Rng): Maker => rng.pick(MAKERS);

export const QUARTERS = ['Q1', 'Q2', 'Q3', 'Q4'] as const;
/** Four quarters of demand in steps of 100, far enough apart to need a plan. */
export function pickDemand(rng: Rng, low = 6, high = 24): number[] {
  return QUARTERS.map(() => 100 * rng.int(low, high));
}
export const demandTable = (periods: readonly string[], xs: readonly number[], head = 'Quarter', what = 'Demand (units)'): Table => table([head, what], periods.map((p, i) => [p, count(xs[i] as number)]));
/** '−300' for a shortage. */
export const minus = (n: number): string => (n < 0 ? `−${count(-n)}` : count(n));
