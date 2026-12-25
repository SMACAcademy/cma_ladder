/** R03 shared pieces: what is hedged, lots in words, and money in crore. */
import { formatRupees } from '@/engine/math/money';
import type { Rng } from '../rng';
import { level, tidy } from './R02.shared';

export * from './R02.shared';

/** Goods, unit, range of prices, step, units of one lot. */
export const GOODS = [
  { what: 'copper', unit: 'kilogram', many: 'kilograms', lo: 780, hi: 960, by: 5, lot: 2500 },
  { what: 'silver', unit: 'gram', many: 'grams', lo: 90, hi: 140, by: 1, lot: 5000 },
  { what: 'cotton', unit: 'quintal', many: 'quintals', lo: 6000, hi: 7600, by: 50, lot: 25 },
  { what: 'aluminium', unit: 'kilogram', many: 'kilograms', lo: 230, hi: 310, by: 2, lot: 5000 },
  { what: 'zinc', unit: 'kilogram', many: 'kilograms', lo: 240, hi: 320, by: 2, lot: 5000 },
  { what: 'turmeric', unit: 'quintal', many: 'quintals', lo: 12000, hi: 16000, by: 100, lot: 50 },
] as const;
export const SELLERS = ['A supplier', 'A dealer', 'A producer', 'A trading firm'] as const;
export const BUYERS = ['A factory', 'A manufacturer', 'A processing firm', 'A user'] as const;
export const pickGoods = (rng: Rng) => rng.pick(GOODS);

export const count = (x: number): string => x.toLocaleString('en-IN');
export const lots = (x: number): string => `${count(x)} ${x === 1 ? 'lot' : 'lots'}`;
export const crore = (x: number): string => `₹ ${tidy(x / 1e7).toLocaleString('en-IN', { maximumFractionDigits: 3 })} crore`;
/** '₹ 12,34,567' for a whole sum. */
export const inrOf = (x: number): string => formatRupees(Math.round(x));
/** 'Sell 24 lots' for −24. */
export const order = (x: number): string => `${x < 0 ? 'Sell' : 'Buy'} ${lots(Math.abs(Math.round(x)))}`;
export const FUND = ['Kumudini Fund', 'Shephali Fund', 'Ketaki Fund', 'Aparajita Fund', 'Chakora Fund', 'Nilgai Fund'] as const;
export const pickFund = (rng: Rng): string => rng.pick(FUND);
/** Far enough from a half for the rounding to be plain. */
export const clearRound = (x: number): boolean => Math.abs(Math.abs(x) % 1 - 0.5) > 0.08;
export const contractText = (futures: number, point: number): string => `Futures stand at ${level(futures)}, and one lot stands for ₹ ${point} for each point`;
export const NEAREST = 'Round to the nearest whole lot.';
export const PLAIN = 'Leave out interest on margins, tax and dealing costs.';
