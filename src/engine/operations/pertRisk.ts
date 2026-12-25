/**
 * PERT for decisions: every path with its spread, the chance of a date read from a table of the normal curve, the chance
 * that several paths are all in time, the date for a wanted chance, and the estimates behind an average and a spread.
 */
import { jobPaths, type Job } from './network';
import { pathSpread, tableArea, type Estimate } from './pert';

export interface PathRisk {
  path: string[];
  mean: number;
  variance: number;
  sd: number;
}

/** All paths with expected length and spread. The longest comes first; of equal ones, the one with the larger variance. */
export function pathRisks(jobs: readonly (Job & Estimate)[]): PathRisk[] {
  return jobPaths(jobs)
    .map((path) => ({ path, ...pathSpread(path.map((id) => jobs.find((j) => j.id === id) as Job & Estimate)) }))
    .sort((a, b) => b.mean - a.mean || b.variance - a.variance);
}

/** Distance of a date from the expected end in standard deviations, with the two places of a printed table. */
export function zOf(date: number, mean: number, sd: number): number {
  if (!(sd > 0)) throw new RangeError(`the standard deviation must be above 0, got ${sd}`);
  return Math.round(((date - mean) / sd) * 100) / 100;
}

/** The chance of ending by `date`: one half, and the area of the table on top or taken off. */
export function chanceBy(date: number, mean: number, sd: number): number {
  const z = zOf(date, mean, sd);
  return Math.round((0.5 + Math.sign(z) * tableArea(z)) * 1e4) / 1e4;
}

/** True if no activity lies on two of the paths; only then may their chances be multiplied. */
export const apart = (paths: readonly (readonly string[])[]): boolean => new Set(paths.flat()).size === paths.flat().length;

/** The chance that all paths are in time. They must not share any activity. */
export function chanceAll(risks: readonly PathRisk[], date: number): number {
  if (!apart(risks.map((r) => r.path))) throw new RangeError('paths that share an activity do not vary apart from each other');
  return risks.reduce((c, r) => c * chanceBy(date, r.mean, r.sd), 1);
}

/** The date that is kept with the chance that belongs to `z`. */
export const dateFor = (z: number, mean: number, sd: number): number => mean + z * sd;

/** The two extreme estimates behind a most likely time, an expected time and a standard deviation. */
export function extremes(likely: number, mean: number, sd: number): { optimistic: number; pessimistic: number } {
  const sum = 6 * mean - 4 * likely;
  const [optimistic, pessimistic] = [(sum - 6 * sd) / 2, (sum + 6 * sd) / 2];
  if (optimistic > likely || pessimistic < likely) throw new RangeError('no three estimates in rising order give these figures');
  return { optimistic, pessimistic };
}
