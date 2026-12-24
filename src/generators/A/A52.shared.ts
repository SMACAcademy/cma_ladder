/** A52 to A54 shared pieces: head offices, branch towns, and prices at which goods are invoiced. */
import type { Pricing } from '@/engine/accounting/branch';
import type { Rng } from '../rng';

export { pct, twoMarks, whole } from './A55.shared';

/** Names that say nothing of the goods. */
const OFFICES = ['Aravali Stores', 'Bhargavi Traders', 'Chandrika Stores', 'Deepam Traders', 'Kalinga Traders', 'Madhura Stores', 'Nirmal Traders', 'Ojas Stores', 'Pushkar Traders', 'Surabhi Stores'] as const;
const TOWNS = ['Nashik', 'Mysuru', 'Kota', 'Salem', 'Rajkot', 'Guntur', 'Indore', 'Madurai', 'Raipur', 'Jammu'] as const;
export const pickOffice = (rng: Rng): string => rng.pick(OFFICES);
export const pickTown = (rng: Rng): string => rng.pick(TOWNS);
/** Different towns. */
export const pickTowns = (rng: Rng, n: number): string[] => rng.shuffle([...TOWNS]).slice(0, n);

export interface Terms extends Pricing {
  /** 'cost plus 25%' or 'a price that gives a profit of 20% on that price'. */
  words: string;
  /** Profit as a percentage of cost, and of the invoice price. */
  onCost: number;
  onPrice: number;
}

const terms = (cost: number, price: number, byPrice = false): Terms => {
  const [onCost, onPrice] = [((price - cost) * 100) / cost, ((price - cost) * 100) / price];
  return { cost, price, onCost, onPrice, words: byPrice ? `a price that gives a profit of ${onPrice}% on that price` : `cost plus ${onCost}%` };
};
const COST_PLUS = [terms(4, 5), terms(5, 6), terms(2, 3), terms(5, 8), terms(5, 7)] as const;
const ON_PRICE = [terms(4, 5, true), terms(3, 4, true), terms(7, 10, true), terms(3, 5, true)] as const;
export const pickCostPlus = (rng: Rng): Terms => rng.pick(COST_PLUS);
export const pickTerms = (rng: Rng): Terms => (rng.bool() ? rng.pick(COST_PLUS) : rng.pick(ON_PRICE));

/** The share of the invoice price that is load, read from a printed phrase. */
export function loadShare(text: string): number {
  const plus = /cost plus (\d+(?:\.\d+)?)%/.exec(text);
  if (plus) return Number(plus[1]) / (100 + Number(plus[1]));
  return Number(/profit of (\d+(?:\.\d+)?)% on that price/.exec(text)?.[1]) / 100;
}

/** An invoice price near `target` whose cost and load are both whole hundreds. */
export const priceNear = (target: number, p: Pricing): number => p.price * 100 * Math.max(1, Math.round(target / (p.price * 100)));
/** A drawn invoice price between two figures, with cost and load in whole hundreds. */
export const drawPrice = (rng: Rng, low: number, high: number, p: Pricing): number => priceNear(low + (high - low) * rng.next(), p);
