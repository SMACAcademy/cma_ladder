/** N11 shared pieces: firms with new and uncertain projects, dates that lie a whole table step from the expected end, and the sentences that say what is taken for granted. */
import type { Table } from '@/content/types';
import { table } from '@/content/rich';
import { toDecimals } from '@/engine/math/round';
import { tableArea } from '@/engine/operations/pert';
import type { Rng } from '../rng';
import type { Plan } from './N10.shared';

export { again, at, distinct, jobPath, listed, oneOf, pickUnit, span, twoMarks, type Plan, type TimeUnit } from './N10.shared';
export { FORMULA, HALF, PLAIN, areaTable, estimateFor, estimateTable, pct, pertTable, readArea, readPert, type PertJob } from '../T/T26.plans';

const PLANS: readonly Plan[] = [
  { who: 'Sanjeevani Biotech', job: 'develop a vaccine for cattle' }, { who: 'Garuda Drones', job: 'develop a drone that carries medicine' },
  { who: 'Tejas Battery Works', job: 'develop a battery for tractors' }, { who: 'Varuna Marine', job: 'recover a sunken barge' },
  { who: 'Akshaya Seeds', job: 'breed a kind of rice for salty soil' }, { who: 'Nakshatra Instruments', job: 'build a telescope for a hill station' },
  { who: 'Vayu Engines', job: 'design an engine for small boats' }, { who: 'Sarasvat Software', job: 'write a program that reads old land records' },
  { who: 'Himgiri Tunnels', job: 'drive a tunnel through loose rock' }, { who: 'Ratnakar Salt Works', job: 'try out a new way to dry salt' },
  { who: 'Mayura Textiles', job: 'develop a dye without salt' }, { who: 'Prithvi Solar', job: 'develop a solar pump for deep wells' },
  { who: 'Dhruva Robotics', job: 'build a robot that cleans tanks' }, { who: 'Kasturi Fragrances', job: 'develop a perfume from local flowers' },
];
export const pickPlan = (rng: Rng): Plan => rng.pick(PLANS);

export const ONE_PATH = 'Only the critical path is looked at, with its own variance. Other paths are left out.';
export const CURVE = 'The time of a path follows a normal curve, and the times of the activities do not depend on each other.';
export const SINGLE = 'The project is a single chain of activities, one after another.';

/** '1.25', '1.645' */
export const zText = (z: number): string => String(Number(toDecimals(z, 3)));
/** '1 standard deviation', '1.25 standard deviations' */
export const sds = (z: number): string => `${zText(z)} standard deviation${z === 1 ? '' : 's'}`;
export const four = (x: number): string => toDecimals(x, 4);

/** Standard deviations with a step of the table that keeps dates whole. */
const STEPS: readonly (readonly [sd: number, step: number])[] = [[2, 0.5], [4, 0.25], [4, 0.25], [5, 0.2], [5, 0.2], [8, 0.25], [10, 0.2]];
/** A spread and a distance of `z` deviations that is a whole number of days or weeks. */
export function drawDistance(rng: Rng, low = 0.4, high = 2.1): { sd: number; step: number; z: number; gap: number } {
  const [sd, step] = rng.pick(STEPS);
  const zs = Array.from({ length: 12 }, (_, i) => Math.round((i + 1) * step * 100) / 100).filter((z) => z >= low && z <= high);
  const z = rng.pick(zs);
  return { sd, step, z, gap: Math.round(z * sd) };
}
export const lines = (z: number, step: number): number[] => [z - 2 * step, z - step, z, z + step].map((x) => Math.round(x * 100) / 100).filter((x) => x > 0);

/** Both meanings of a wanted chance: a date that is kept, and a stretch on both sides of the middle. */
export interface Level { chance: number; one: number; two: number }
export const LEVELS: readonly Level[] = [{ chance: 90, one: 1.28, two: 1.645 }, { chance: 95, one: 1.645, two: 1.96 }, { chance: 99, one: 2.33, two: 2.58 }];
export const levelText = (l: Level): string => `On a normal curve, ${l.chance}% lies below ${l.one} standard deviations after the middle. Within ${l.two} standard deviations on both sides of the middle, there is ${l.chance}% too.`;

export interface Side { name: string; mean: number; sd: number }
export const sidesTable = (xs: readonly Side[], u: string): Table =>
  table(['Path', `Expected length (${u})`, `Standard deviation (${u})`], xs.map((x) => [x.name, String(x.mean), String(x.sd)]));
export const area = tableArea;
