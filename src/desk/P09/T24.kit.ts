/** Shared by the written questions on projects (T24 to T26): times as checkpoints, tables of activities, and readers. */
import type { Table } from '@/content/types';
import { jobPaths, pathTime, type Job, type Schedule } from '@/engine/operations/network';
import type { Checkpoint, DeskSheet } from '../types';

export { grab, rupeeCheck, statement, type Row } from '../P08/C22.kit';
export {
  SHAPES, NO_DUMMY, after, arrowId, arrowTable, draw, eventPath, jobPath, jobTable, lateAndEarly, oneOf, pickProject, pickUnit, readArrows, readJobs, rowOf, schedule, span, type TimeUnit,
} from '@/generators/T/T24.networks';
export { ancestors, listed } from '@/generators/T/T24.figures';

/** A time in days or weeks: whole, and with the measure in its label. */
export const timeCheck = (id: string, label: string, value: number, look: string, fromOwn?: Checkpoint['fromOwn']): Checkpoint => ({
  id, label, unit: 'plain', value, tolerance: 0, look, ...(fromOwn ? { fromOwn } : {}),
});

/** All paths, the longest first. */
export const longestFirst = (jobs: readonly Job[]): { p: string[]; t: number }[] => jobPaths(jobs).map((p) => ({ p, t: pathTime(jobs, p) })).sort((a, b) => b.t - a.t);

export const pathsTable = (jobs: readonly Job[], unit: string): Table => ({
  caption: 'Paths through the network',
  head: ['Path', 'Working', `Length (${unit})`],
  rows: longestFirst(jobs).map((x, i) => [x.p.join(' – '), x.p.map((id) => jobs.find((j) => j.id === id)?.time).join(' + '), i === 0 ? `**${x.t}**` : String(x.t)]),
});

export const timesTable = (s: Schedule, unit: string): Table => ({
  caption: `Times of the activities (${unit} from the start)`,
  head: ['Activity', 'Time', 'Earliest start', 'Earliest finish', 'Latest start', 'Latest finish'],
  rows: s.rows.map((r) => [r.id, ...[r.time, r.es, r.ef, r.ls, r.lf].map(String)]),
});

/** The letter that a pattern finds in the text of the question. */
export const letter = (s: DeskSheet, re: RegExp): string => re.exec(s.prompt.text)?.[1] ?? '';
