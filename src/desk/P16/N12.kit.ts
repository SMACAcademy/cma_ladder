/** Shared by the written questions of N12: tables of paths and of days bought one after another, ways to a date, and readers. */
import type { Table } from '@/content/types';
import { leastCosts } from '@/engine/operations/crashPlans';
import { crashByDays, type CrashJob, type CrashStep } from '@/engine/operations/crashing';
import { jobPath, listed, pathsOf, readCrash } from '@/generators/N/N12.shared';
import type { DeskSheet } from '../types';
import { at } from './N10.kit';
import { inr, num } from './kit';

export { at, drawUntil, grab, plainCheck, rupeeCheck, timeCheck } from './N10.kit';
export { FINISH_START, SAME_EACH_DAY, clearWay, crashTable, days, drawNet, jobPath, listed, pathsOf, pickPlan, stagesOf, type CrashJob, type CrashStep, type Stage, type Way } from '@/generators/N/N12.shared';

export const slopeOf = (jobs: readonly CrashJob[], id: string): number => (jobs.find((j) => j.id === id) as CrashJob).slope;
export const sum = (xs: readonly number[]): number => xs.reduce((a, x) => a + x, 0);
export const jobsIn = (s: DeskSheet): CrashJob[] => readCrash({ prompt: s.prompt });
export const pathTable = (jobs: readonly CrashJob[], caption: string): Table => ({
  caption, head: ['Path', 'Days'], rows: pathsOf(jobs).map((p, i, all) => [jobPath(p.ids), p.t === at(all, 0).t ? `**${p.t}**` : String(p.t)]),
});
/** 'B and E: ₹ 4,000 + ₹ 7,000 = ₹ 11,000' */
export const costOf = (jobs: readonly CrashJob[], ids: readonly string[]): string =>
  `${listed(ids)}: ${ids.length > 1 ? `${ids.map((id) => inr(slopeOf(jobs, id))).join(' + ')} = ` : ''}${inr(sum(ids.map((id) => slopeOf(jobs, id))))}`;
export const pathList = (ps: readonly (readonly string[])[]): string => ps.map((p) => jobPath(p)).join('; ');

export interface WayTo {
  steps: CrashStep[];
  extra: number;
  duration: number;
}
/** The cheapest way to an end by day `date`, a day at a time; null if the choice is not clear, or not the best of all plans. */
export function wayTo(jobs: readonly CrashJob[], date: number): WayTo | null {
  const start = at(pathsOf(jobs), 0).t;
  if (start <= date) return { steps: [], extra: 0, duration: start };
  const { steps, tie } = crashByDays(jobs);
  const n = start - date;
  if (tie || steps.length < n) return null;
  const extra = sum(steps.slice(0, n).map((s) => s.cost));
  return leastTo(jobs, date) === extra ? { steps: steps.slice(0, n), extra, duration: date } : null;
}
/** Least extra cost for an end by day `date`, from all plans. */
export const leastTo = (jobs: readonly CrashJob[], date: number): number => Math.min(...leastCosts(jobs).filter((p) => p.duration <= date).map((p) => p.extra));

/** Days bought one after another. */
export const stepTable = (steps: readonly CrashStep[], caption: string): Table => ({
  caption,
  head: ['Down to day', 'Critical before', 'Cheapest cut', 'Cost of the day (₹)'],
  rows: steps.map((s) => [String(s.duration), pathList(s.critical), listed(s.ids), num(s.cost)]),
});
/** 'B by 2 days, E by 1 day' */
export const cutsText = (jobs: readonly CrashJob[], cut: readonly number[], span: (n: number) => string): string =>
  jobs.flatMap((j, i) => (at(cut, i) > 0 ? [`${j.id} by ${span(at(cut, i))}`] : [])).join(', ');
