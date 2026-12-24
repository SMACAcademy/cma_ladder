/**
 * Networks for the questions of T24 to T26: shapes with numbered events, random times, tables as they are printed,
 * and readers that build the project again from a printed table.
 */
import type { Question, Table } from '@/content/types';
import { table } from '@/content/rich';
import { schedule, type Arrow, type Job, type Schedule } from '@/engine/operations/network';
import type { Rng } from '../rng';

/** Arrows as [from, to]; a third entry marks a dummy. In every shape each event has a real activity coming in and going out. */
type Shape = readonly (readonly [number, number, 'dummy'?])[];

export const SHAPES: readonly Shape[] = [
  [[1, 2], [1, 3], [2, 4], [3, 4], [3, 5], [4, 6], [5, 6]],
  [[1, 2], [1, 3], [1, 4], [2, 5], [3, 5], [4, 6], [5, 6], [6, 7]],
  [[1, 2], [2, 3], [2, 4], [3, 5], [4, 5], [4, 6], [5, 7], [6, 7]],
  [[1, 2], [1, 3], [2, 3, 'dummy'], [2, 4], [3, 5], [4, 6], [5, 6], [6, 7]],
  [[1, 2], [2, 3], [2, 4], [3, 4, 'dummy'], [3, 5], [4, 6], [5, 7], [6, 7]],
  [[1, 2], [1, 3], [2, 4], [2, 5], [3, 5], [4, 6], [5, 6], [6, 7]],
  [[1, 2], [1, 3], [1, 4], [2, 5], [3, 5], [3, 6], [4, 6], [5, 7], [6, 7]],
  [[1, 2], [1, 3], [2, 4], [3, 4], [4, 5], [4, 6], [5, 7], [6, 7]],
];
export const NO_DUMMY = SHAPES.filter((s) => s.every((a) => a[2] !== 'dummy'));

const LETTERS = 'ABCDEFGHIJ';

/** A shape with activities A, B, C, … in order, and a time for each. */
export function arrowsOf(shape: Shape, time: (i: number) => number): Arrow[] {
  let n = 0;
  return shape.map(([from, to, dummy]) => (dummy ? { id: 'Dummy', from, to, time: 0, dummy: true } : { id: LETTERS.charAt(n), from, to, time: time(n++) }));
}

export const draw = (rng: Rng, shapes: readonly Shape[] = SHAPES, low = 2, high = 12): Arrow[] => arrowsOf(rng.pick(shapes), () => rng.int(low, high));

export type TimeUnit = 'days' | 'weeks';
export const pickUnit = (rng: Rng): TimeUnit => rng.pick(['days', 'weeks'] as const);
export const oneOf = (u: TimeUnit): string => u.slice(0, -1);
export const span = (n: number, u: TimeUnit): string => `${n} ${n === 1 ? oneOf(u) : u}`;

const PROJECTS = [
  'open a new clinic', 'fit out a school library', 'move its office to another floor', 'build a cold store', 'launch a mobile app for its customers',
  'lay a cycle track round a lake', 'set up a solar plant on its roof', 'stage a trade fair', 'renovate a heritage hotel', 'install a bottling line',
  'publish a book of recipes', 'build a small footbridge', 'change over to new billing software', 'restore an old theatre', 'set up a fish hatchery', 'open a training centre',
] as const;
export const pickProject = (rng: Rng): string => rng.pick(PROJECTS);

// ---------------------------------------------------------------- tables

const NONE = 'None';
export const after = (j: Pick<Job, 'after'>): string => (j.after.length === 0 ? NONE : j.after.join(', '));

export const jobTable = (jobs: readonly Job[], u: TimeUnit): Table =>
  table(['Activity', 'Comes right after', `Time (${u})`], jobs.map((j) => [j.id, after(j), String(j.time)]));

/** '2–4' */
export const arrowId = (a: Pick<Arrow, 'from' | 'to'>): string => `${a.from}–${a.to}`;
export const arrowTable = (arrows: readonly Arrow[], u: TimeUnit): Table =>
  table(['Activity', `Time (${u})`], arrows.map((a) => [a.dummy === true ? `${arrowId(a)} (dummy)` : arrowId(a), String(a.time)]));

/** 'A – C – F' for activities, '1–2–4–6' for events. */
export const jobPath = (p: readonly string[]): string => p.join(' – ');
export const eventPath = (p: readonly number[]): string => p.join('–');

// ---------------------------------------------------------------- reading a printed question

type Asked = Pick<Question, 'prompt'>;
const rowsOf = (q: Asked, head: string): string[][] => q.prompt.tables?.find((t) => t.head[0] === 'Activity' && t.head[1]?.startsWith(head))?.rows ?? [];

export const readJobs = (q: Asked): Job[] =>
  rowsOf(q, 'Comes').map(([id = '', before = '', time = '']) => ({ id, time: Number(time), after: before === NONE ? [] : before.split(', ') }));

export const readArrows = (q: Asked): Arrow[] =>
  rowsOf(q, 'Time').map(([name = '', time = '']) => {
    const [from = NaN, to = NaN] = (name.split(' ')[0] ?? '').split('–').map(Number);
    const plain = { id: `${from}–${to}`, from, to, time: Number(time) };
    return name.endsWith('(dummy)') ? { ...plain, dummy: true } : plain;
  });

export const rowOf = (s: Schedule, id: string) => s.rows.find((r) => r.id === id) as Schedule['rows'][number];

/** The longest way from the start to the beginning of each activity, by listing paths: a route apart from the forward pass. */
export function lateAndEarly(jobs: readonly Job[], id: string): { es: number; tail: number; duration: number } {
  const time = (x: string) => (jobs.find((j) => j.id === x) as Job).time;
  const before = (x: string): number => Math.max(0, ...(jobs.find((j) => j.id === x) as Job).after.map((p) => before(p) + time(p)));
  const rest = (x: string): number => time(x) + Math.max(0, ...jobs.filter((j) => j.after.includes(x)).map((j) => rest(j.id)));
  return { es: before(id), tail: rest(id), duration: Math.max(...jobs.map((j) => before(j.id) + time(j.id))) };
}

export { schedule };
export const FINISH_START = 'An activity can start as soon as all the activities it comes right after are finished.';
export const START_ZERO = 'The project starts at time 0.';
