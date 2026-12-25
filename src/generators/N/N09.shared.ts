/** N09 shared pieces: drawn events with their tables, and the small network of the project questions. */
import type { McqQuestion, Table } from '@/content/types';
import { table } from '@/content/rich';
import { drawn } from '@/engine/operations/simulation';
import type { Rng } from '../rng';
import { SHARING, drawChances, drawNumbers, lookUp, numberTable, rangesText, readChances, readNumbers, two } from '../T/T18.shared';
import { at } from './N07.shared';

export { twoMarks } from '../C/C10.shared';
export { at } from './N07.shared';
export { SHARING, numberTable, rangesText, two };

/** An event of chance with its own table and its own row of random numbers. */
export interface Event {
  name: string;
  /** How the row of its random numbers calls it: 'B', 'units'. */
  short: string;
  values: number[];
  chances: number[];
  numbers: number[];
  run: number[];
}
export function drawEvent(rng: Rng, name: string, values: number[], n: number, short = name.charAt(0).toLowerCase() + name.slice(1)): Event | null {
  const chances = drawChances(rng, values.length);
  if (!chances) return null;
  const numbers = drawNumbers(rng, n);
  return { name, short, values, chances, numbers, run: drawn(values, chances, numbers) };
}
/** Events with the same number of values, side by side: value and chance of the first, then of the second. */
export const eventTables = (events: readonly Event[], show: (v: number) => string = String): Table[] =>
  events.map((e) => table([e.name, 'Chance'], e.values.map((v, i) => [show(v), `${e.chances[i]}%`])));
export const drawsTable = (period: string, events: readonly Event[]): Table => numberTable(period, events.map((e) => [`Number for ${e.short}`, e.numbers] as const));
/** Reads event `t` of a printed question: its table is table `t`, its numbers are row `t` of the last table. */
export const readRun = (q: Pick<McqQuestion, 'prompt'>, t: number): number[] => {
  const last = (q.prompt.tables?.length ?? 1) - 1;
  const e = readChances(q, t);
  return readNumbers(q, last, t).map((n) => lookUp(e, n));
};
export const INDEPENDENT = 'The events do not depend on each other. Each has its own random numbers.';
export const steps = (from: number, by: number, n: number): number[] => Array.from({ length: n }, (_, i) => from + i * by);

/** A job in four activities: A first, then B and C side by side, D when both are done. */
export interface Job {
  who: string;
  job: string;
  names: readonly [string, string, string, string];
}
const JOBS: Job[] = [
  { who: 'Mandakini Stages', job: 'a stage for a festival', names: ['Clear the ground', 'Build the platform', 'Set up the lights', 'Test and hand over'] },
  { who: 'Purvi Interiors', job: 'a new showroom', names: ['Draw the plans', 'Make the shelves', 'Paint the walls', 'Fit and clean'] },
  { who: 'Sanchar Networks', job: 'a new phone mast', names: ['Get the permit', 'Pour the base', 'Order the mast', 'Put up and switch on'] },
  { who: 'Udyan Landscapes', job: 'a hotel garden', names: ['Survey the land', 'Lay the pipes', 'Grow the plants', 'Plant and water'] },
  { who: 'Nirman Kitchens', job: 'a canteen kitchen', names: ['Agree the layout', 'Lay gas and water', 'Buy the ovens', 'Install and test'] },
  { who: 'Akshaya Print House', job: 'a school atlas', names: ['Collect the maps', 'Write the text', 'Draw the plates', 'Print and bind'] },
];
export const pickJob = (rng: Rng): Job => rng.pick(JOBS);
/** The two ways through the job, as positions of the activities. */
export const PATHS = [[0, 1, 3], [0, 2, 3]] as const;
export const jobText = (j: Job): string => `**${at(j.names, 0)}** (A) comes first. Then **${at(j.names, 1)}** (B) and **${at(j.names, 2)}** (C) run side by side. **${at(j.names, 3)}** (D) begins when both are done.`;
