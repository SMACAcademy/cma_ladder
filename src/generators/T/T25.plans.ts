/**
 * Projects for the questions of T25: small networks whose activities can be shortened for money, and lists of
 * activities with the people they need. Tables as they are printed, and readers that build the project again.
 */
import type { Question, Table } from '@/content/types';
import { table } from '@/content/rich';
import { cheapestPlans, crashByDays, type CrashJob, type CrashStep } from '@/engine/operations/crashing';
import { dailyNeed, toJobs } from '@/engine/operations/network';
import { rupees } from '../C/costing.shared';
import { readNumber } from '../shared/objective';
import type { Rng } from '../rng';
import { after, arrowsOf, readJobs } from './T24.networks';

/** Five activities and two paths, so that the work by hand stays short. */
export const SMALL = [
  [[1, 2], [2, 3], [2, 4], [3, 4], [4, 5]],
  [[1, 2], [1, 3], [2, 4], [3, 4], [4, 5]],
  [[1, 2], [2, 3], [2, 4], [3, 5], [4, 5]],
  [[1, 2], [1, 3], [2, 3], [3, 4], [2, 4]],
] as const;

/** A small project with different costs for each day saved. An activity with `most` 0 cannot be done faster. */
export function drawCrash(rng: Rng): CrashJob[] {
  const jobs = toJobs(arrowsOf(rng.pick(SMALL), () => rng.int(4, 12)));
  const slopes = rng.shuffle(Array.from({ length: 18 }, (_, i) => (i + 3) * 100)).slice(0, jobs.length);
  return jobs.map((j, i) => ({ ...j, slope: slopes[i] as number, most: rng.next() < 0.15 ? 0 : rng.int(1, Math.min(4, Math.floor(j.time / 2))) }));
}

const CANNOT = 'Cannot be cut';
export const crashTable = (jobs: readonly CrashJob[]): Table =>
  table(
    ['Activity', 'Comes right after', 'Normal time (days)', 'Shortest time (days)', 'Extra cost for each day saved'],
    jobs.map((j) => [j.id, after(j), String(j.time), String(j.time - j.most), j.most === 0 ? CANNOT : rupees(j.slope)]),
  );

type Asked = Pick<Question, 'prompt'>;
export function readCrash(q: Asked): CrashJob[] {
  const rows = q.prompt.tables?.find((t) => t.head[1]?.startsWith('Comes'))?.rows ?? [];
  return readJobs(q).map((j, i) => {
    const row = rows[i] ?? [];
    return { ...j, most: j.time - Number(row[3]), slope: row[4] === CANNOT ? 0 : readNumber(row[4]) };
  });
}

/** The steps of the method by hand, if no two choices cost the same and no plan is cheaper at any duration; otherwise null. */
export function cleanSteps(jobs: readonly CrashJob[]): CrashStep[] | null {
  const { steps, tie } = crashByDays(jobs);
  if (tie || steps.length === 0) return null;
  const best = new Map(cheapestPlans(jobs).map((p) => [p.duration, p.extra]));
  let extra = 0;
  for (const s of steps) {
    extra += s.cost;
    if (best.get(s.duration) !== extra) return null;
  }
  return steps;
}

/** The least extra cost of finishing in `days`, from all combinations. */
export const leastExtra = (jobs: readonly CrashJob[], days: number): number => cheapestPlans(jobs).find((p) => p.duration === days)?.extra ?? NaN;

/** 'Cut B by one day', 'Cut C and D by one day each' */
export const stepText = (s: CrashStep): string => (s.ids.length === 1 ? `Cut ${s.ids[0]} by one day` : `Cut ${s.ids.slice(0, -1).join(', ')} and ${s.ids.at(-1)} by one day each`);

// ---------------------------------------------------------------- people

export interface Team {
  id: string;
  start: number;
  time: number;
  need: number;
}
export const teamTable = (xs: readonly Team[], head = 'Start (after day)'): Table =>
  table(['Activity', head, 'Time (days)', 'Workers each day'], xs.map((x) => [x.id, String(x.start), String(x.time), String(x.need)]));
export const readTeams = (q: Asked): Team[] =>
  (q.prompt.tables?.find((t) => t.head[3] === 'Workers each day')?.rows ?? []).map(([id = '', start, time, need]) => ({ id, start: Number(start), time: Number(time), need: Number(need) }));

/** Workers needed on each day; the first entry is day 1. */
export const needByDay = (xs: readonly Team[]): number[] => dailyNeed(xs, Object.fromEntries(xs.map((x) => [x.id, x.start])));

/** Days that follow each other with the same activities under way, taken together. Equal totals of different teams stay apart. */
export function stretches(xs: readonly Team[]): { from: number; to: number; need: number; ids: string[] }[] {
  const out: { from: number; to: number; need: number; ids: string[] }[] = [];
  needByDay(xs).forEach((need, i) => {
    const ids = xs.filter((x) => x.start <= i && i < x.start + x.time).map((x) => x.id);
    const last = out.at(-1);
    if (last && last.ids.join() === ids.join()) last.to = i + 1;
    else out.push({ from: i + 1, to: i + 1, need, ids });
  });
  return out;
}
/** 'B 4 + C 3' */
export const teamsText = (xs: readonly Team[], ids: readonly string[]): string => xs.filter((x) => ids.includes(x.id)).map((x) => `${x.id} ${x.need}`).join(' + ');
export const dayText = (x: { from: number; to: number }): string => (x.from === x.to ? `day ${x.from}` : `days ${x.from} to ${x.to}`);
