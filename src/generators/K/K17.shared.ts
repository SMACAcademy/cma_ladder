/** K17 shared pieces: new products with a short life, their size, and the phases. */
import type { Rng } from '../rng';

export interface Novelty {
  firm: string;
  thing: string;
  one: string;
  many: string;
  /** Usual price in rupees. */
  price: readonly number[];
}

export const NOVELTIES: readonly Novelty[] = [
  { firm: 'Nirjhar Meters', thing: 'a smart water meter', one: 'meter', many: 'meters', price: [1500, 2000, 2500] },
  { firm: 'Gagan Drones', thing: 'a folding drone', one: 'drone', many: 'drones', price: [8000, 10000, 12000] },
  { firm: 'Spandan Bands', thing: 'a fitness band', one: 'band', many: 'bands', price: [1200, 1600, 2000] },
  { firm: 'Akshar Tablets', thing: 'a reading tablet', one: 'tablet', many: 'tablets', price: [6000, 7500, 8000] },
  { firm: 'Mudra Printers', thing: 'a pocket printer', one: 'printer', many: 'printers', price: [4000, 5000, 6000] },
  { firm: 'Prahari Alarms', thing: 'a video doorbell', one: 'doorbell', many: 'doorbells', price: [2500, 3000, 4000] },
  { firm: 'Dvibhasha Devices', thing: 'a pocket translator', one: 'translator', many: 'translators', price: [5000, 6000, 8000] },
  { firm: 'Nidra Monitors', thing: 'a baby monitor', one: 'monitor', many: 'monitors', price: [2000, 2500, 3000] },
];
export const pickNovelty = (rng: Rng): Novelty => rng.pick(NOVELTIES);
export const LAKH = 1_00_000;
/** Rounds to whole lakhs. */
export const lakhs = (x: number): number => Math.round(x / LAKH) * LAKH;
export const PHASES = ['Introduction', 'Growth', 'Maturity', 'Decline'] as const;
/** 'the whole life' figures are easier to read with this. */
export const NO_TIME_VALUE = 'Ignore the time value of money.';
