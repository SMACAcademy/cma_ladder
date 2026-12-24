/** C20 shared pieces: common processes with the products that come out of them, and the wording of conventions. */
import type { Rng } from '../rng';

const PLANTS = [
  'Sagarika Works', 'Hemavati Industries', 'Devgiri Industries', 'Tilak Works', 'Amrit Processors', 'Vindhya Products',
  'Kalindi Enterprises', 'Shiprav Industries', 'Panchganga Products', 'Manas Processors', 'Raigad Enterprises', 'Bhairavi Works',
] as const;
export const pickPlant = (rng: Rng): string => rng.pick(PLANTS);

export interface Common {
  /** What the common process does: 'crushing oilseeds'. */
  work: string;
  /** Products of real value, in no order. */
  joint: readonly [string, string, string];
  /** A product of small value. */
  by: string;
  unit: 'kg' | 'litre';
}

const PROCESSES: readonly Common[] = [
  { work: 'crushing oilseeds', joint: ['Light Oil', 'Heavy Oil', 'Oil Cake'], by: 'Husk', unit: 'kg' },
  { work: 'heating pine resin', joint: ['Clear Spirit', 'Rosin', 'Pine Oil'], by: 'Bark Dust', unit: 'kg' },
  { work: 'separating raw milk', joint: ['Cream', 'Toned Milk', 'Milk Protein'], by: 'Whey', unit: 'litre' },
  { work: 'treating seaweed', joint: ['Agar', 'Algin', 'Plant Salt'], by: 'Seaweed Meal', unit: 'kg' },
  { work: 'milling rice', joint: ['Fine Rice', 'Table Rice', 'Rice Flour'], by: 'Bran', unit: 'kg' },
  { work: 'washing mineral sand', joint: ['Zircon', 'Rutile', 'Garnet'], by: 'Clay', unit: 'kg' },
  { work: 'steaming flowers', joint: ['Rose Oil', 'Rose Water', 'Flower Wax'], by: 'Petal Pulp', unit: 'litre' },
];
export const pickProcess = (rng: Rng): Common => rng.pick(PROCESSES);

export const NRV_IS = 'Net realisable value is the final sales value less all costs after split-off.';
export const units = (u: Common['unit'], n: number): string => (u === 'kg' ? 'kg' : n === 1 ? 'litre' : 'litres');
