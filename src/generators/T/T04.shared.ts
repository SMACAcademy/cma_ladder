/** T04 shared pieces: firms that look for a site or a layout, factors with weights, towns on a map, and rooms in a row. */
import type { Flow } from '@/engine/operations/location';
import type { Rng } from '../rng';

export { twoMarks } from '../C/C10.shared';
export { ONE_PLACE, UNITS, column, dec, drawUntil, numbersIn, plus } from './T02.shared';
export { distinct, whole } from './T03.shared';

export interface Seeker { firm: string; plans: string; departments: readonly [string, string, string, string] }
const SEEKERS: Seeker[] = [
  { firm: 'Kailash Glass', plans: 'a new glass works', departments: ['Melting', 'Blowing', 'Cooling', 'Packing'] },
  { firm: 'Indus Pharma', plans: 'a new tablet works', departments: ['Weighing', 'Mixing', 'Pressing', 'Filling'] },
  { firm: 'Lohit Foods', plans: 'a new canning works', departments: ['Washing', 'Cooking', 'Canning', 'Labelling'] },
  { firm: 'Subarna Shoes', plans: 'a new shoe works', departments: ['Cutting', 'Stitching', 'Gluing', 'Boxing'] },
  { firm: 'Vamsa Motors', plans: 'a new motor works', departments: ['Casting', 'Turning', 'Winding', 'Testing'] },
  { firm: 'Barak Carpets', plans: 'a new carpet works', departments: ['Dyeing', 'Weaving', 'Trimming', 'Rolling'] },
  { firm: 'Koyna Doors', plans: 'a new door works', departments: ['Sawing', 'Planing', 'Painting', 'Fitting'] },
  { firm: 'Pinakin Books', plans: 'a new printing works', departments: ['Printing', 'Folding', 'Binding', 'Dispatch'] },
];
export const pickSeeker = (rng: Rng): Seeker => rng.pick(SEEKERS);

const FACTORS = ['Nearness to materials', 'Nearness to customers', 'Skilled labour', 'Power and water', 'Roads and railways', 'Support of the community', 'Rules on waste', 'Schools and housing'] as const;
/** Four factors with weights that add up to 100. */
export function pickFactors(rng: Rng): { names: string[]; weights: number[] } {
  const weights = rng.pick([[40, 30, 20, 10], [35, 30, 20, 15], [45, 25, 20, 10], [40, 25, 20, 15], [50, 20, 20, 10], [35, 25, 25, 15]] as const);
  return { names: rng.shuffle(FACTORS).slice(0, 4), weights: rng.shuffle(weights) };
}

const TOWNS = ['Amba', 'Belur', 'Chandi', 'Dhara', 'Erode', 'Firoza', 'Ganga Ghat', 'Hampi'] as const;
export const pickTowns = (rng: Rng, n: number): string[] => rng.shuffle(TOWNS).slice(0, n).sort();

/** Rooms in a row, numbered from 0, with the same distance between the middles of neighbours. */
export const rowDistance = (metres: number) => (p: number, q: number): number => Math.abs(p - q) * metres;
export const PAIRS: readonly (readonly [number, number])[] = [[0, 1], [0, 2], [0, 3], [1, 2], [1, 3], [2, 3]];
export const pairName = (d: readonly string[], f: Flow): string => `${d[f.a]} – ${d[f.b]}`;
/** Flows between two departments, read from the rows of a printed table. */
export const readFlows = (d: readonly string[], rows: readonly (readonly string[])[]): Flow[] =>
  rows.map((r) => {
    const [a, b] = (r[0] as string).split(' – ') as [string, string];
    return { a: d.indexOf(a), b: d.indexOf(b), trips: Number((r[1] as string).replace(/,/g, '')) };
  });
