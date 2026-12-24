/** T03 shared pieces: works with stages in a row, and small helpers for sums and machines. */
import type { Rng } from '../rng';

export { twoMarks } from '../C/C10.shared';
export { ONE_PLACE, UNITS, column, dec, drawUntil, numbersIn, plus } from './T02.shared';

export interface Works {
  firm: string;
  goods: string;
  /** Four stages in the order of the work, and what one machine or bench of each is called. */
  stages: readonly [string, string, string, string];
}
const WORKS: Works[] = [
  { firm: 'Chitrakoot Furniture', goods: 'folding tables', stages: ['Sawing', 'Drilling', 'Painting', 'Fitting'] },
  { firm: 'Rushikulya Castings', goods: 'pump housings', stages: ['Melting', 'Casting', 'Turning', 'Testing'] },
  { firm: 'Bhavani Garments', goods: 'school uniforms', stages: ['Cutting', 'Sewing', 'Pressing', 'Packing'] },
  { firm: 'Narmada Bakers', goods: 'loaves of bread', stages: ['Mixing', 'Shaping', 'Baking', 'Wrapping'] },
  { firm: 'Zanskar Bottles', goods: 'steel flasks', stages: ['Pressing', 'Welding', 'Polishing', 'Sealing'] },
  { firm: 'Mandovi Printers', goods: 'diaries', stages: ['Printing', 'Folding', 'Sewing', 'Binding'] },
  { firm: 'Shyok Batteries', goods: 'lanterns', stages: ['Moulding', 'Wiring', 'Fitting', 'Testing'] },
  { firm: 'Penna Ceramics', goods: 'dinner plates', stages: ['Shaping', 'Glazing', 'Firing', 'Sorting'] },
];
export const pickWorks = (rng: Rng): Works => rng.pick(WORKS);
/** For goods with a contribution of ₹ 50 or more a unit, which a loaf of bread never has. */
export const pickDearWorks = (rng: Rng): Works => rng.pick(WORKS.filter((w) => !w.goods.startsWith('loaves')));

export const whole = (...xs: number[]): boolean => xs.every((x) => Math.abs(x - Math.round(x)) < 1e-9);
export const distinct = (xs: readonly number[]): boolean => new Set(xs).size === xs.length;
export const machines = (n: number): string => (n === 1 ? '1 machine' : `${n} machines`);
/** Rounds up, without being led astray by the last decimals of a division. */
export const roundUp = (x: number): number => Math.ceil(x - 1e-9);
