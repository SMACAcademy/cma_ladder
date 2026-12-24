/**
 * Projects for the questions of T26: activities with three estimates, drawn so that expected times and the standard
 * deviation of the critical path come out whole, and small tables of the normal curve to work with.
 */
import { toDecimals } from '@/engine/math/round';
import type { Question, Table } from '@/content/types';
import { table } from '@/content/rich';
import { criticalPaths, jobPaths, pathTime, toJobs, type Job } from '@/engine/operations/network';
import { expectedTime, pathSpread, tableArea, type Estimate } from '@/engine/operations/pert';
import type { Rng } from '../rng';
import type { OptionFormat } from '../shared/objective';
import { NO_DUMMY, after, arrowsOf } from './T24.networks';
import { SMALL } from './T25.plans';

/** Whole numbers, or up to two decimals where they are needed. */
export const PLAIN: OptionFormat = { dp: 2, text: (n) => String(Number(toDecimals(n, 2))), roundingNote: 'Figures in the options are rounded to two decimal places.' };

/** Three estimates with the expected time `te` and the standard deviation `sd`, both whole. The optimistic one is below 1 when `te` is too small for `sd`. */
export function estimateFor(rng: Rng, te: number, sd: number): Estimate {
  const k = rng.int(1, Math.max(1, Math.min(2 * sd - 1, Math.floor((te - sd - 1) / 2))));
  const optimistic = te - sd - 2 * k;
  return { optimistic, likely: optimistic + 3 * k, pessimistic: optimistic + 6 * sd };
}

export interface PertJob extends Job, Estimate {}

/** Standard deviations whose squares add up to a square. */
const WHOLE: Record<number, readonly (readonly number[])[]> = { 2: [[3, 4]], 3: [[1, 2, 2], [2, 4, 4]], 4: [[1, 1, 1, 1], [2, 2, 2, 2], [1, 2, 2, 4], [1, 1, 3, 5]] };

/** A project with one critical path, whose standard deviation is whole; `time` is the expected time. */
export function drawPert(rng: Rng): PertJob[] | null {
  const jobs = toJobs(arrowsOf(rng.pick([...SMALL, NO_DUMMY[0] as (typeof NO_DUMMY)[number]]), () => rng.int(6, 16)));
  const critical = criticalPaths(jobs);
  const path = critical[0] ?? [];
  const pattern = WHOLE[path.length];
  if (critical.length > 1 || !pattern) return null;
  const sds = rng.shuffle(rng.pick(pattern));
  const out = jobs.map((j) => ({ ...j, ...estimateFor(rng, j.time, path.includes(j.id) ? (sds[path.indexOf(j.id)] as number) : rng.int(1, 3)) }));
  return out.every((j) => j.optimistic > 0) ? out : null;
}

const HEAD = ['Optimistic', 'Most likely', 'Pessimistic'] as const;
export const pertTable = (jobs: readonly PertJob[]): Table =>
  table(['Activity', 'Comes right after', ...HEAD], jobs.map((j) => [j.id, after(j), String(j.optimistic), String(j.likely), String(j.pessimistic)]));
export const estimateTable = (xs: readonly (Estimate & { id: string })[], first = 'Activity'): Table =>
  table([first, ...HEAD], xs.map((e) => [e.id, String(e.optimistic), String(e.likely), String(e.pessimistic)]));

type Asked = Pick<Question, 'prompt'>;
export function readPert(q: Asked): PertJob[] {
  const t = q.prompt.tables?.find((x) => x.head.includes('Optimistic'));
  const from = t?.head.indexOf('Optimistic') ?? 1;
  return (t?.rows ?? []).map((r) => {
    const [optimistic = NaN, likely = NaN, pessimistic = NaN] = r.slice(from, from + 3).map(Number);
    return { id: r[0] ?? '', time: expectedTime({ optimistic, likely, pessimistic }), after: from === 1 || r[1] === 'None' ? [] : (r[1] ?? '').split(', '), optimistic, likely, pessimistic };
  });
}

/** The longest path by expected times, with its spread; of equal paths the one with the larger variance. */
export function criticalSpread(jobs: readonly PertJob[]): { path: string[]; mean: number; variance: number; sd: number } {
  const all = jobPaths(jobs).map((path) => ({ path, ...pathSpread(path.map((id) => jobs.find((j) => j.id === id) as PertJob)) }));
  return all.sort((a, b) => b.mean - a.mean || b.variance - a.variance)[0] as (typeof all)[number];
}
export { jobPaths, pathTime };

// ---------------------------------------------------------------- the normal curve

const Z_HEAD = ['z', 'Area from the middle to z'];
/** A few lines of the table of the normal curve. */
export const areaTable = (zs: readonly number[]): Table =>
  table(Z_HEAD, [...new Set(zs)].sort((a, b) => a - b).map((z) => [toDecimals(z, 2), toDecimals(tableArea(z), 4)]));
/** The lines around z, so that the right one has to be looked for. */
export const around = (z: number, step = 0.25): number[] => [z - step, z, z + step, z + 2 * step].filter((x) => x > 0);
export const readArea = (q: Asked, z: number): number => Number(q.prompt.tables?.find((t) => t.head[0] === 'z')?.rows.find((r) => Math.abs(Number(r[0]) - z) < 1e-9)?.[1]);
export const pct = (share: number): number => Math.round(share * 1e4) / 100;

export const BELL = 'The time of the critical path follows a normal curve, and the times of the activities do not depend on each other.';
export const HALF = 'The table gives the share of a normal curve between its middle and z standard deviations. On each side of the middle lies 0.5.';
export const FORMULA = 'Expected times and spreads are worked out by the PERT formulas.';
export const ONE_PATH = 'Only the critical path is looked at.';
