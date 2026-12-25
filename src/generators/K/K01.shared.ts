/** K01 to K04 shared pieces: makers whose names say nothing of their trade, goods, and the small helpers of the figure topics. */
import type { Rng } from '../rng';
import { anyKey as keyed } from './K27.shared';

export { at, cash, dec, pct, rate, tidy, twoMarks, whole } from './K16.shared';
export { scene } from '../S/S01.kit';
export { placed, sortTemplate, type Sorted } from '../S/S06.kit';

const MAKERS = [
  'Shipra Industries', 'Betwa Products', 'Ghataprabha Works', 'Tamirabarani Enterprises', 'Mahi Makers', 'Rapti Industries',
  'Bhagirathi Products', 'Netravati Works', 'Parvati Enterprises', 'Sonbhadra Makers', 'Wardha Industries', 'Ponnaiyar Products',
] as const;
export const pickMaker = (rng: Rng): string => rng.pick(MAKERS);

/** Goods that plain buyers can hardly tell apart. */
export const GOODS = [
  { one: 'ceiling fan', many: 'ceiling fans' }, { one: 'water pump', many: 'water pumps' }, { one: 'pressure cooker', many: 'pressure cookers' },
  { one: 'steel almirah', many: 'steel almirahs' }, { one: 'gas stove', many: 'gas stoves' }, { one: 'bicycle', many: 'bicycles' },
  { one: 'mixer', many: 'mixers' }, { one: 'room heater', many: 'room heaters' }, { one: 'sewing machine', many: 'sewing machines' },
] as const;
export type Goods = (typeof GOODS)[number];
/** True if a value lies exactly between two printed figures, so that nobody could say how it is rounded. */
export const isTie = (x: number, dp = 0): boolean => {
  const scaled = Math.abs(x) * 10 ** dp;
  return Math.abs(scaled - Math.floor(scaled) - 0.5) < 1e-6;
};
/** Any of the slips may be the one that is explained first. A slip that ends exactly between two printed figures is left out. */
export const anyKey = (rng: Rng, errors: Parameters<typeof keyed>[1], dp = 0) => keyed(rng, errors.filter((e) => !isTie(e.value, dp)));
/** Tries a build with narrow conditions many times before it gives the seed up. */
export const often = <T>(build: (rng: Rng) => T | null, tries = 60) => (rng: Rng): T | null => {
  for (let i = 0; i < tries; i++) {
    const made = build(rng);
    if (made) return made;
  }
  return null;
};
export const pickGoods = (rng: Rng): Goods => rng.pick(GOODS);
