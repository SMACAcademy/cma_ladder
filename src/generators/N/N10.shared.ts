/**
 * N10 shared pieces, also used by N11 and N12: firms with their projects, networks that need two or three dummies, letters
 * given in a new order, and tables that name an activity by its letter and its two events.
 */
import type { McqQuestion, Table } from '@/content/types';
import { table } from '@/content/rich';
import { toJobs, type Arrow, type Job } from '@/engine/operations/network';
import type { Rng } from '../rng';
import { SHAPES, arrowsOf, span, type TimeUnit } from '../T/T24.networks';

export { twoMarks } from '../C/C10.shared';
export { TIMES } from '../T/T24.figures';
export { FINISH_START, NO_DUMMY, START_ZERO, after, arrowId, arrowTable, draw, eventPath, jobPath, jobTable, lateAndEarly, oneOf, pickUnit, readArrows, readJobs, rowOf, schedule, span, type TimeUnit } from '../T/T24.networks';

export const at = <T>(xs: readonly T[], i: number): T => xs[i] as T;
export const listed = (ids: readonly string[]): string => (ids.length < 2 ? ids.join('') : `${ids.slice(0, -1).join(', ')} and ${ids.at(-1)}`);
export const distinct = (xs: readonly (number | string)[]): boolean => new Set(xs).size === xs.length;
/** Tried again until a case shows what the question needs. */
export const again = <T>(rng: Rng, make: (rng: Rng) => T | null, tries = 60): T | null => {
  for (let i = 0; i < tries; i += 1) {
    const x = make(rng);
    if (x !== null) return x;
  }
  return null;
};

// ---------------------------------------------------------------- firms and projects

export interface Plan {
  who: string;
  /** After “plans to”. */
  job: string;
}
const PLANS: readonly Plan[] = [
  { who: 'Himshikhar Ropeways', job: 'build a ropeway to a hill temple' }, { who: 'Neelambar Shipyard', job: 'overhaul a river ferry' },
  { who: 'Suryodaya Power', job: 'connect a wind farm to the grid' }, { who: 'Panchavati Hotels', job: 'add a wing to its hotel' },
  { who: 'Amritdhara Dairies', job: 'set up a milk drying plant' }, { who: 'Vanaraja Cement', job: 'reline a kiln during the yearly stop' },
  { who: 'Jalsetu Pipelines', job: 'lay a water main across a town' }, { who: 'Rangoli Studios', job: 'build the set of a film' },
  { who: 'Trinetra Hospitals', job: 'open an eye clinic' }, { who: 'Dhanvantari Labs', job: 'move its laboratory to a new block' },
  { who: 'Chitrakoot Metals', job: 'put up a small rolling mill' }, { who: 'Megharaj Cold Chain', job: 'build a cold store at a port' },
  { who: 'Saptarang Fairs', job: 'stage a national craft fair' }, { who: 'Vidyut Metro Works', job: 'fit out a metro station' },
  { who: 'Girnar Software', job: 'bring in a new payroll system' }, { who: 'Kalpataru Farms', job: 'set up twelve glasshouses' },
];
export const pickPlan = (rng: Rng): Plan => rng.pick(PLANS);

// ---------------------------------------------------------------- networks with several dummies

export type Shape = readonly (readonly [number, number, 'dummy'?])[];

/** Conditions that overlap, drawn with as few dummies as they allow. From each event where an activity ends another one starts. */
export const OVERLAPS: readonly Shape[] = [
  [[1, 2], [1, 3], [2, 4, 'dummy'], [3, 4, 'dummy'], [2, 5], [4, 5], [3, 6], [5, 7], [6, 7]],
  [[1, 2], [1, 3], [1, 4], [2, 3, 'dummy'], [2, 4, 'dummy'], [2, 5], [3, 6], [4, 5], [5, 7], [6, 7]],
  [[1, 2], [2, 3], [2, 4], [3, 4, 'dummy'], [3, 5], [4, 6], [5, 6, 'dummy'], [5, 7], [6, 7]],
  [[1, 2], [1, 3], [2, 3, 'dummy'], [2, 4], [3, 5], [4, 5, 'dummy'], [4, 6], [5, 7], [6, 7, 'dummy'], [6, 8], [7, 8]],
  [[1, 2], [1, 3], [2, 3, 'dummy'], [2, 4], [3, 5], [4, 5, 'dummy'], [4, 6], [5, 6], [6, 7]],
];
/** Here an event leads on by dummies only, or twins need one to tell them apart. */
const MORE: readonly Shape[] = [
  [[1, 2], [1, 3], [1, 4], [2, 5, 'dummy'], [3, 4, 'dummy'], [3, 5, 'dummy'], [2, 6], [5, 6], [4, 7], [6, 7]],
  [[1, 2], [2, 3], [2, 4], [3, 4, 'dummy'], [4, 5], [4, 6], [5, 6, 'dummy'], [6, 7], [2, 7]],
];
export const ALL_DUMMY: readonly Shape[] = [...OVERLAPS, ...MORE];
export const dummiesIn = (s: Shape): number => s.filter((a) => a[2] === 'dummy').length;
export const ONE_DUMMY: readonly Shape[] = SHAPES.filter((s) => dummiesIn(s) === 1);

/** Letters handed out along a chance order in which every activity still comes after those it waits for. */
export function relabelled(rng: Rng, arrows: readonly Arrow[]): Arrow[] {
  const left = toJobs(arrows);
  const names = new Map<string, string>();
  while (names.size < left.length) names.set(rng.pick(left.filter((j) => !names.has(j.id) && j.after.every((p) => names.has(p)))).id, 'ABCDEFGHIJ'.charAt(names.size));
  return arrows.map((a) => (a.dummy === true ? a : { ...a, id: names.get(a.id) as string }));
}
export const drawFrom = (rng: Rng, shapes: readonly Shape[], low = 2, high = 12): Arrow[] => relabelled(rng, arrowsOf(rng.pick(shapes), () => rng.int(low, high)));
/** The list of activities behind a drawing, in the order of their letters. */
export const jobsOf = (arrows: readonly Arrow[]): Job[] => toJobs(arrows).sort((a, b) => a.id.localeCompare(b.id));
export const real = (arrows: readonly Arrow[]): Arrow[] => arrows.filter((a) => a.dummy !== true);

/** Letter, from event, to event, time; a dummy has a line of its own. */
export const drawnTable = (arrows: readonly Arrow[], u: TimeUnit): Table =>
  table(['Activity', 'From event', 'To event', `Time (${u})`], [...real(arrows)].sort((a, b) => a.id.localeCompare(b.id)).concat(arrows.filter((a) => a.dummy === true)).map((a) => [a.id, String(a.from), String(a.to), String(a.time)]));
export const readDrawn = (q: Pick<McqQuestion, 'prompt'>): Arrow[] =>
  (q.prompt.tables?.find((t) => t.head[1] === 'From event')?.rows ?? []).map(([id = '', from, to, time]) => ({ id, from: Number(from), to: Number(to), time: Number(time), ...(id === 'Dummy' ? { dummy: true } : {}) }));
export const EVENT_FLOATS = 'Floats are worked out from the earliest and latest times of the two events of an activity.';
export const lateText = (n: number, u: TimeUnit): string => (n === 0 ? 'On time' : `${span(n, u)} late`);
/** Ids of all activities that must be finished before `id`. */
export const before = (jobs: readonly Job[], id: string): string[] => {
  const j = jobs.find((x) => x.id === id) as Job;
  return [...new Set(j.after.flatMap((p) => [p, ...before(jobs, p)]))].sort();
};

/** What each dummy is there for: 'From the end of B to the start of D and E.' */
export function dummyLines(arrows: readonly Arrow[]): string[] {
  const list = real(arrows);
  return arrows.filter((a) => a.dummy === true).map((d) => {
    const ends = list.filter((a) => a.to === d.from).map((a) => a.id);
    const starts = list.filter((a) => a.from === d.to).map((a) => a.id);
    const twin = list.filter((a) => a.to === d.from).flatMap((x) => list.filter((y) => y.to === d.to && y.from === x.from).map((y) => [x.id, y.id]))[0];
    const text = `From the end of ${ends.length > 0 ? listed(ends) : `event ${d.from}`} to the start of ${starts.length > 0 ? listed(starts) : `event ${d.to}`}`;
    return twin && !list.some((a) => a.from === d.from) ? `${text}, as ${listed(twin)} would otherwise share both their events` : text;
  });
}
