/** T06 shared pieces: firms with a product, a sub-assembly and parts, weeks, and planning tables. */
import type { Table } from '@/content/types';
import { table } from '@/content/rich';
import type { Rng } from '../rng';
import { count } from '../C/costing.shared';

export { twoMarks } from '../C/C10.shared';
export { UNITS, column, dec, drawUntil, numbersIn, plus, signed } from './T02.shared';
export { distinct, whole } from './T03.shared';

export interface Works {
  firm: string;
  goods: string;
  /** Sub-assembly, the part that goes into it, and a small part that is used in many places. */
  sub: string;
  part: string;
  small: string;
}
const WORKS: Works[] = [
  { firm: 'Suvarna Trolleys', goods: 'tea carts', sub: 'axle sets', part: 'wheels', small: 'bolts' },
  { firm: 'Narmada Lights', goods: 'desk lamps', sub: 'lamp heads', part: 'diodes', small: 'screws' },
  { firm: 'Kaveri Schoolware', goods: 'pupils’ desks', sub: 'drawers', part: 'runners', small: 'screws' },
  { firm: 'Godavari Breeze', goods: 'wall fans', sub: 'motor units', part: 'coils', small: 'screws' },
  { firm: 'Bhima Riders', goods: 'tricycles', sub: 'wheel sets', part: 'spokes', small: 'nuts' },
  { firm: 'Krishna Playthings', goods: 'toy trains', sub: 'wagons', part: 'axles', small: 'pins' },
  { firm: 'Manjira Safeguards', goods: 'door locks', sub: 'bolt cases', part: 'springs', small: 'rivets' },
  { firm: 'Vamsadhara Timepieces', goods: 'wall clocks', sub: 'clockworks', part: 'gears', small: 'screws' },
  { firm: 'Indravati Camping', goods: 'folding beds', sub: 'side frames', part: 'tubes', small: 'rivets' },
  { firm: 'Penna Waterworks', goods: 'hand pumps', sub: 'valve sets', part: 'washers', small: 'bolts' },
];
export const pickMakerOf = (rng: Rng): Works => rng.pick(WORKS);
/** 'axle sets' → 'axle set'. All names here end in a plain s. */
export const one = (plural: string): string => plural.slice(0, -1);
export const cap1 = (s: string): string => s.charAt(0).toUpperCase() + s.slice(1);

export const weeks = (n: number, from = 1): number[] => Array.from({ length: n }, (_, i) => from + i);
/** One row for each week, with one or more columns of figures. */
export const weekTable = (ws: readonly number[], cols: readonly (readonly [string, readonly number[]])[]): Table =>
  table(['Week', ...cols.map(([h]) => h)], ws.map((w, i) => [String(w), ...cols.map(([, xs]) => count(xs[i] as number))]));
