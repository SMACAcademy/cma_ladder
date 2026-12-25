/** V09 shared pieces: ventures that run over several years, and small readers. */
import type { McqQuestion } from '@/content/types';
import type { Rng } from '../rng';
import { readNumber } from '../shared/objective';
import { rowsOf } from './V07.shared';

export { INDEX, LAKH, at, dec, f3, keyed, patiently, rowsOf, signed, signedTemplate, tidy, twoMarks, whole } from './V07.shared';
export { towards } from './V08.shared';

export interface Venture {
  firm: string;
  /** 'a chain of tea rooms' */
  plan: string;
  /** What can be sold: 'the rooms' */
  it: string;
  /** Second stage: 'open rooms in three more towns' */
  grow: string;
}
export const VENTURES: readonly Venture[] = [
  { firm: 'Atreyi Tea Rooms', plan: 'a tea room in a railway station', it: 'the room', grow: 'open rooms in three more stations' },
  { firm: 'Barak Bakers', plan: 'a bakery for rye bread', it: 'the bakery', grow: 'add a second oven hall' },
  { firm: 'Chitravati Climbing', plan: 'a climbing hall', it: 'the hall', grow: 'add an outdoor wall and a second hall' },
  { firm: 'Damodar Laundries', plan: 'a laundry for hostels', it: 'the laundry', grow: 'double the number of machines' },
  { firm: 'Gandak Mushrooms', plan: 'a mushroom cellar', it: 'the cellar', grow: 'dig two more cellars' },
  { firm: 'Hemavati Honeycombs', plan: 'a works for beeswax cloth', it: 'the works', grow: 'add a line for candles' },
  { firm: 'Kabini Camps', plan: 'a camp site by a lake', it: 'the site', grow: 'add wooden huts' },
  { firm: 'Mahananda Mats', plan: 'a workshop for reed mats', it: 'the workshop', grow: 'add a dyeing shed and more looms' },
  { firm: 'Penna Papads', plan: 'a drying plant for papads', it: 'the plant', grow: 'add a second plant' },
  { firm: 'Tunga Toys', plan: 'a works for wooden trains', it: 'the works', grow: 'add a line for wooden animals' },
];
export const pickVenture = (rng: Rng): Venture => rng.pick(VENTURES);

export const p1 = (x: number): string => String(Math.round(x * 1e6) / 1e6);
type Q = Pick<McqQuestion, 'prompt'>;
/** A cell of a table, with its sign. */
export const cell = (q: Q, t: number, r: number, c: number): number => {
  const s = rowsOf(q, t)[r]?.[c] ?? '';
  return (s.startsWith('−') ? -1 : 1) * readNumber(s);
};
/** The factors that a question states: 'Factors at 10%: 0.909, 0.826 and 0.751 …'. */
export const FACTORS = (rate: number, fs: readonly string[]): string => `Factors at ${rate}% for years 1 to ${fs.length}: ${fs.join(', ')}.`;
export const readFactors = (q: Pick<McqQuestion, 'conventions'>): number[] => (/Factors at \d+% for years 1 to \d: ([\d., ]+)\./.exec((q.conventions ?? []).join(' '))?.[1] ?? '').split(', ').map(Number);
export const DATES = 'Each flow comes at the end of its year. The outlay is paid now.';
export const BEST = 'The firm takes the way with the higher expected worth.';
