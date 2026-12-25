/** Shared by the written questions of V11: goods sold in small numbers at high prices, and the note on the annuity factor. */
import type { Rng } from '@/generators/rng';
import { dec } from './V10.kit';

export * from './V10.kit';

export interface Ware {
  firm: string;
  /** 'water pumps' */
  many: string;
  /** 'pump' */
  one: string;
  price: readonly [number, number];
}
const WARES: readonly Ware[] = [
  { firm: 'Drutgati Cycles', many: 'electric bicycles', one: 'bicycle', price: [24_000, 40_000] },
  { firm: 'Kavata Doors', many: 'steel doors', one: 'door', price: [6_000, 12_000] },
  { firm: 'Varidhi Pumps', many: 'water pumps', one: 'pump', price: [8_000, 16_000] },
  { firm: 'Shayana Beds', many: 'hospital beds', one: 'bed', price: [14_000, 30_000] },
  { firm: 'Prabhasa Ovens', many: 'bakery ovens', one: 'oven', price: [30_000, 60_000] },
  { firm: 'Dvarika Looms', many: 'hand looms', one: 'loom', price: [10_000, 24_000] },
];
export const pickWare = (rng: Rng): Ware => rng.pick(WARES);
export const p2 = (x: number): string => `${dec(x, 2)}%`;
export const factorLine = (years: number, ratePct: number, A: number): string => `Cost of capital ${ratePct}%. ₹ 1 a year for ${years} years is worth ₹ ${dec(A, 3)} today.`;
export const FACTOR = /is worth ₹ ([\d.]+) today/;
