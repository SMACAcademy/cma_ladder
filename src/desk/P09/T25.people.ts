/** T25.d3: people needed from day to day, workers hired for the busy days, and an activity moved within its float. */
import { toJobs } from '@/engine/operations/network';
import type { Table } from '@/content/types';
import type { Rng } from '@/generators/rng';
import { dayText, needByDay, stretches, type Team } from '@/generators/T/T25.plans';
import type { DeskSheet } from '../types';
import { NO_DUMMY, after, draw, grab, jobPath, lateAndEarly, longestFirst, pickProject, readJobs, rupeeCheck, schedule, timeCheck } from './T24.kit';
import { agrees, inr, pickFirm, step, unitsFor } from './kit';

const sum = (xs: readonly number[]) => xs.reduce((a, b) => a + b, 0);
const over = (need: readonly number[], own: number) => sum(need.map((n) => Math.max(0, n - own)));
const cap = (t: string) => t.replace(/^d/, 'D');

function build(rng: Rng): DeskSheet | null {
  const jobs = toJobs(draw(rng, NO_DUMMY.slice(0, 3), 2, 7));
  const s = schedule(jobs);
  const teams: Team[] = s.rows.map((r) => ({ id: r.id, start: r.es, time: r.time, need: rng.int(2, 9) }));
  const need = needByDay(teams);
  const top = Math.max(...need);
  const fit = s.rows.filter((r) => r.free === r.total && r.free > 1);
  const paths = longestFirst(jobs);
  if (fit.length === 0 || paths[0]?.t === paths[1]?.t || s.duration > 22) return null;
  const x = rng.pick(fit);
  const move = (by: number) => needByDay(teams.map((t) => (t.id === x.id ? { ...t, start: t.start + by } : t)));
  const peaks = Array.from({ length: x.free + 1 }, (_, by) => Math.max(...move(by)));
  const low = Math.min(...peaks);
  const by = peaks.indexOf(low);
  if (by === 0 || top - low < 2 || stretches(need).length > 8) return null;
  const own = low;
  const hired = over(need, own);
  const rate = rng.int(12, 24) * 50;
  const team = teams.find((t) => t.id === x.id) as Team;
  const now = teams.map((t) => (t.id === x.id ? { ...t, start: t.start + by } : t));
  const work = sum(teams.map((t) => t.time * t.need));
  const busy = (list: readonly Team[], day: number) => list.filter((t) => t.start < day && day <= t.start + t.time).map((t) => `${t.id} ${t.need}`).join(' + ');
  const needTable = (list: readonly Team[], caption: string): Table => ({
    caption,
    head: ['Days', 'Activities and workers', 'Workers each day'],
    rows: stretches(needByDay(list)).map((p) => [cap(dayText(p)), busy(list, p.from), String(p.need)]),
  });
  const parts = stretches(need).filter((p) => p.need > own);
  return {
    prompt: {
      text: `${pickFirm(rng)} plans to ${pickProject(rng)}. The table shows the activities and the workers each of them needs on every day it goes on. The firm has ${own} workers of its own. On days on which more are needed, it hires the missing ones for ${inr(rate)} each a day.\n\n(a) Find the critical path. How long does the project take?\n(b) Every activity starts as early as it can. Work out how many workers are needed on each day, and prove your figures by the worker-days of all activities.\n(c) What do the hired workers cost in this plan?\n(d) Show how a later start of activity ${x.id} alone makes hiring needless, without delaying the project. Which start is the earliest that does it?`,
      tables: [{ caption: 'Activities and workers', head: ['Activity', 'Comes right after', 'Time (days)', 'Workers each day'], rows: jobs.map((j, i) => [j.id, after(j), String(j.time), String(teams[i]?.need)]) }],
    },
    conventions: ['Work that starts “after day 4” begins on day 5. An activity is not interrupted once it has begun.', 'All workers can do all the work.', 'The firm’s own workers are paid in any case.'],
    checkpoints: [
      timeCheck('length', 'Time of the project (days)', s.duration, 'The longest path through the table.'),
      timeCheck('peak', 'Highest number of workers on one day', top, 'Draw a bar for each activity from its earliest start. Add up what stands above each other.'),
      timeCheck('hired', 'Worker-days to be hired', hired, `Count only what goes beyond ${own} on each day.`),
      rupeeCheck('cost', 'Cost of the hired workers', hired * rate, 'Worker-days hired times the daily rate.', (o) => (o.hired ?? 0) * rate),
      timeCheck('start', `Day after which ${x.id} starts in the better plan`, team.start + by, `Try one start after another, from ${team.start} on. The need must not go above ${own} on any day.`),
      timeCheck('finish', `Day with which ${x.id} ends in the better plan`, team.start + by + team.time, 'Its new start and its time.', (o) => (o.start ?? 0) + team.time),
    ],
    answer: [
      { text: `**(a) Critical path**\n${paths.map((p) => `${jobPath(p.p)}: ${p.t}`).join('. ')}.\nThe critical path is ${jobPath(paths[0]?.p ?? [])}, and the project takes **${s.duration} days**.` },
      { text: '**(b) Workers needed**', tables: [{ caption: 'Earliest starts and floats (days)', head: ['Activity', 'Starts after day', 'Ends with day', 'Total float'], rows: s.rows.map((r) => [r.id, String(r.es), String(r.ef), String(r.total)]) }, needTable(teams, 'Workers needed with every activity at its earliest start')] },
      { text: `The highest need is **${top}** workers.\nProof: the activities take ${teams.map((t) => `${t.time} × ${t.need}`).join(' + ')} = **${work}** worker-days, and the daily figures add up to the same.` },
      { text: `**(c) Hired workers**\n${parts.map((p) => `${cap(dayText(p))}: ${p.need} − ${own} = ${p.need - own}, for ${p.to - p.from + 1 === 1 ? 'one day' : `${p.to - p.from + 1} days`}`).join('. ')}.\nTogether **${hired}** worker-days. Cost: ${hired} × ${inr(rate)} = **${inr(hired * rate)}**.` },
      { text: `**(d) ${x.id} at a later start**\n${x.id} has a float of ${x.free} days, and none of them touches another activity. Starting after day ${team.start}, it adds to the peak. Starting after **day ${team.start + by}**, it gives:`, tables: [needTable(now, `Workers needed with ${x.id} starting after day ${team.start + by}`)] },
      { text: `No day needs more than ${low}, so nobody has to be hired, and ${inr(hired * rate)} is saved. ${by === 1 ? `The only start before this one is that of (b), with a need of ${peaks[0]}.` : `With an earlier start of ${x.id}, some day needs ${Math.min(...peaks.slice(0, by))} workers or more.`} ${x.id} ends with day ${team.start + by + team.time}, and the project still takes ${s.duration} days.` },
    ],
    guide: [
      step(1, `Critical path ${jobPath(paths[0]?.p ?? [])}, ${s.duration} days`),
      step(1, 'Earliest start and finish of every activity'),
      step(1, `Need for each day added up from the activities under way, with a peak of ${top}`),
      step(1, `Proof by worker-days: ${work} both ways`),
      step(1, `${hired} worker-days hired, for ${inr(hired * rate)}`),
      step(1, `Float of ${x.id} found, and ${x.id} moved to start after day ${team.start + by}`),
      step(1, `New daily need shown, with no day above ${low} and the same end`),
    ],
    watch: [
      'An activity that ends with day 4 does not need its workers on day 5.',
      'Moving an activity does not change the worker-days. If your sums differ, a day is missing.',
      'Move only work with float, and only as far as its float goes.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const rows = s.prompt.tables?.[0]?.rows ?? [];
  const jobs = readJobs({ prompt: s.prompt });
  const list = jobs.map((j, i) => ({ id: j.id, time: j.time, start: lateAndEarly(jobs, j.id).es, need: Number(rows[i]?.[3]) }));
  const { duration } = lateAndEarly(jobs, 'A');
  const on = (day: number, xs = list) => sum(xs.filter((t) => t.start < day && day <= t.start + t.time).map((t) => t.need));
  const days = Array.from({ length: duration }, (_, i) => i + 1);
  const own = grab(s, /The firm has (\d+) workers/);
  const id = /start of activity ([A-J]) alone/.exec(s.prompt.text)?.[1] ?? '';
  const x = list.find((t) => t.id === id);
  if (!x) return false;
  const limit = Math.min(duration, ...jobs.filter((j) => j.after.includes(id)).map((j) => lateAndEarly(jobs, j.id).es));
  let start = x.start;
  while (start + x.time <= limit && days.some((d) => on(d, list.map((t) => (t.id === id ? { ...t, start } : t))) > own)) start += 1;
  const hired = sum(days.map((d) => Math.max(0, on(d) - own)));
  return start + x.time <= limit && agrees(s, { length: duration, peak: Math.max(...days.map((d) => on(d))), hired, cost: hired * grab(s, /missing ones for ₹ ?([\d,]+)/), start, finish: start + x.time });
}

export const peopleUnit = unitsFor('T25')(3, 'Workers for each day, and an activity moved', 'The daily need of workers, the cost of hired ones, and a later start that makes hiring needless', { build, verify });
