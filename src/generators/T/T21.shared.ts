/** T21 shared pieces: firms with an output that can be counted. */
import type { Rng } from '../rng';

export interface Maker {
  firm: string;
  /** 'sews' */
  does: string;
  many: string;
  one: string;
}
const MAKERS: Maker[] = [
  { firm: 'Paridhan Shirts', does: 'sews', many: 'shirts', one: 'shirt' },
  { firm: 'Annapurna Bakery', does: 'bakes', many: 'cakes', one: 'cake' },
  { firm: 'Kalash Pottery', does: 'makes', many: 'bowls', one: 'bowl' },
  { firm: 'Vayu Fans', does: 'assembles', many: 'fans', one: 'fan' },
  { firm: 'Mandakini Toys', does: 'makes', many: 'toys', one: 'toy' },
  { firm: 'Prakash Lamps', does: 'assembles', many: 'lamps', one: 'lamp' },
  { firm: 'Aksharam Books', does: 'binds', many: 'books', one: 'book' },
  { firm: 'Lohit Metals', does: 'presses', many: 'brackets', one: 'bracket' },
  { firm: 'Suraj Clocks', does: 'assembles', many: 'clocks', one: 'clock' },
];
export const pickMaker = (rng: Rng): Maker => rng.pick(MAKERS);
/** Two makers with different products. */
export function pickTwo(rng: Rng): [Maker, Maker] {
  const [a, b] = rng.shuffle(MAKERS) as [Maker, Maker];
  return [a, b];
}
export const near = (x: number, dp: number): number => Math.round(x * 10 ** dp) / 10 ** dp;
