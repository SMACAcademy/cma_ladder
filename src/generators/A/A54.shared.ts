/** A54 shared pieces: names of departments that go together, and departments that supply one another. */
import type { Rng } from '../rng';

export { pct, pickOffice, twoMarks, whole } from './A52.shared';

/** Three departments of one shop. */
const SHOPS = [
  ['Clothing', 'Footwear', 'Toys'],
  ['Lighting', 'Crockery', 'Carpets'],
  ['Books', 'Stationery', 'Games'],
  ['Groceries', 'Cosmetics', 'Kitchenware'],
] as const;
export type Three = [string, string, string];
export const pickThree = (rng: Rng): Three => rng.shuffle([...rng.pick(SHOPS)]) as Three;

/** A department that supplies, and the one that works on its goods. */
const PAIRS = [['Cloth', 'Tailoring'], ['Timber', 'Furniture'], ['Leather', 'Footwear'], ['Flour', 'Bakery'], ['Yarn', 'Knitwear']] as const;
export const pickPair = (rng: Rng): readonly [string, string] => rng.pick(PAIRS);

/** Three departments in a row, each supplying the next. */
const CHAINS = [['Cotton', 'Weaving', 'Garments'], ['Timber', 'Joinery', 'Furniture'], ['Milling', 'Dough', 'Bakery'], ['Tanning', 'Cutting', 'Footwear']] as const;
export const pickChain = (rng: Rng): readonly [string, string, string] => rng.pick(CHAINS);

export const total = (xs: readonly number[]): number => xs.reduce((s, x) => s + x, 0);
/** One amount shared in the ratio of some weights. */
export const shareOut = (amount: number, weights: readonly number[]): number[] => weights.map((w) => (amount * w) / total(weights));
