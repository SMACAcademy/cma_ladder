/** Shared by the written questions of N10 to N12: networks with dummies as answer tables, conditions in words, and a second way to every length. */
import type { Table } from '@/content/types';
import { eventTimes, type Arrow, type Job } from '@/engine/operations/network';
import { fourFloats } from '@/engine/operations/projectPlan';
import { listed, real } from '@/generators/N/N10.shared';
import type { DeskSheet } from '../types';

export { FINISH_START, OVERLAPS, after, at, before, drawFrom, dummyLines, jobPath, jobTable, jobsOf, listed, pickPlan, readJobs, real, relabelled, rowOf, schedule, span } from '@/generators/N/N10.shared';
export { drawUntil, grab, plainCheck, rupeeCheck } from './N07.kit';
export { longestFirst, pathsTable, timeCheck } from '../P09/T24.kit';

/** 'A and B', 'A' with the verb that follows. */
const must = (ids: readonly string[]) => `${listed(ids)} must be finished`;
/** The conditions told from the side of the work that comes first: 'A must be finished before C and D can start.' */
export function conditionLines(jobs: readonly Job[]): string[] {
  const first = jobs.filter((j) => j.after.length === 0).map((j) => j.id);
  const last = jobs.filter((j) => !jobs.some((k) => k.after.includes(j.id))).map((j) => j.id);
  const groups = new Map<string, string[]>();
  for (const j of jobs) {
    const next = jobs.filter((k) => k.after.includes(j.id)).map((k) => k.id);
    if (next.length > 0) groups.set(listed(next), [...(groups.get(listed(next)) ?? []), j.id]);
  }
  return [
    `- ${listed(first)} can start at once.`,
    ...[...groups].map(([next, ids]) => `- ${must(ids)} before ${next} can start.`),
    `- The project is over when ${listed(last)} ${last.length === 1 ? 'is' : 'are'} finished.`,
  ];
}
/** The jobs again from these lines and the table of times. */
export function readConditions(s: DeskSheet): Job[] {
  const jobs = (s.prompt.tables?.[0]?.rows ?? []).map(([id = '', t = '']) => ({ id, time: Number(t), after: [] as string[] }));
  for (const m of s.prompt.text.matchAll(/- ([A-Z, and]+) must be finished before ([A-Z, and]+) can start/g)) {
    const ids = (x: string | undefined) => (x ?? '').match(/[A-Z]/g) ?? [];
    for (const b of ids(m[2])) jobs.find((j) => j.id === b)?.after.push(...ids(m[1]));
  }
  return jobs.map((j) => ({ ...j, after: [...j.after].sort() }));
}

export const eventsTable = (arrows: readonly Arrow[], unit = 'days'): Table => ({
  caption: `Times of the events (${unit} from the start)`,
  head: ['Event', 'Earliest', 'Latest', 'Slack'],
  rows: eventTimes(arrows).map((e) => [String(e.event), String(e.earliest), String(e.latest), String(e.slack)]),
});
export const floatsTable = (arrows: readonly Arrow[], unit = 'days'): Table => {
  const all = fourFloats(arrows);
  return {
    caption: `Floats (${unit})`,
    head: ['Activity', 'Events', 'Time', 'Total', 'Free', 'Independent', 'Interfering'],
    rows: arrows.map((a, i) => ({ a, f: all[i] })).filter((x) => x.a.dummy !== true).sort((x, y) => x.a.id.localeCompare(y.a.id))
      .map(({ a, f }) => [a.id, `${a.from}–${a.to}`, ...[a.time, f?.total, f?.free, f?.independent, f?.interfering].map(String)]),
  };
};
export const floatOf = (arrows: readonly Arrow[], id: string) => fourFloats(arrows)[arrows.findIndex((a) => a.id === id)] as ReturnType<typeof fourFloats>[number];
export const lettersOf = (arrows: readonly Arrow[]): string[] => real(arrows).map((a) => a.id).sort();

/** Length of the project by growing every chain, apart from the forward pass of the engine. */
export function lengthOf(jobs: readonly Job[]): number {
  const rest = (j: Job): number => j.time + Math.max(0, ...jobs.filter((k) => k.after.includes(j.id)).map(rest));
  return Math.max(0, ...jobs.map(rest));
}
export const longer = (jobs: readonly Job[], more: Readonly<Record<string, number>>): Job[] => jobs.map((j) => ({ ...j, time: j.time + (more[j.id] ?? 0) }));
/** Total and free float from the chains before and after an activity. */
export function floatsByChains(jobs: readonly Job[], id: string): { total: number; free: number } {
  const one = (x: string) => jobs.find((j) => j.id === x) as Job;
  const start = (x: string): number => Math.max(0, ...one(x).after.map((p) => start(p) + one(p).time));
  const rest = (x: string): number => one(x).time + Math.max(0, ...jobs.filter((k) => k.after.includes(x)).map((k) => rest(k.id)));
  const next = jobs.filter((k) => k.after.includes(id)).map((k) => start(k.id));
  const end = lengthOf(jobs);
  return { total: end - start(id) - rest(id), free: Math.min(end, ...next) - start(id) - one(id).time };
}
