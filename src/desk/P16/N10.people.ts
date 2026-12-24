/** N10.d4: a plan with too many people on some days. Two moves within the float, the use of a steady team, and what the lost float is worth. */
import { type Job } from '@/engine/operations/network';
import { plansWithin, type Task } from '@/engine/operations/projectPlan';
import type { Rng } from '@/generators/rng';
import { dayText, needByDay, stretches, teamsText, type Team } from '@/generators/T/T25.plans';
import type { DeskSheet } from '../types';
import { FINISH_START, OVERLAPS, after, at, drawFrom, drawUntil, grab, jobPath, jobsOf, lengthOf, longestFirst, pickPlan, plainCheck, rowOf, rupeeCheck, schedule, span } from './N10.kit';
import { agrees, inr, num, step, unitsFor } from './kit';

const days = (n: number) => span(n, 'days');
const sum = (xs: readonly number[]) => xs.reduce((a, b) => a + b, 0);
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** The most people needed on one day, in one pass: this runs for hundreds of plans. */
function highest(tasks: readonly Task[], starts: Readonly<Record<string, number>>, end: number): number {
  const need = new Array<number>(end).fill(0);
  let top = 0;
  for (const t of tasks) for (let d = starts[t.id] ?? 0, stop = d + t.time; d < stop; d += 1) top = Math.max(top, (need[d] = (need[d] ?? 0) + t.need));
  return top;
}

function build(rng: Rng): DeskSheet | null {
  const jobs = jobsOf(drawFrom(rng, OVERLAPS, 2, 8));
  const s = schedule(jobs);
  if (s.duration > 24 || at(longestFirst(jobs), 0).t === at(longestFirst(jobs), 1).t) return null;
  const tasks: Task[] = jobs.map((j) => ({ ...j, need: rng.int(2, 9) }));
  const teams = (starts: Readonly<Record<string, number>>): Team[] => tasks.map((t) => ({ id: t.id, start: starts[t.id] ?? 0, time: t.time, need: t.need }));
  const early = teams(Object.fromEntries(s.rows.map((r) => [r.id, r.es])));
  const peak = Math.max(...needByDay(early));
  let plans = 0;
  let found: { peak: number; starts: Record<string, number>; moved: string[] } | null = null;
  for (const starts of plansWithin(tasks, s.duration)) {
    plans += 1;
    if (plans > 600) return null;
    const high = highest(tasks, starts, s.duration);
    if (found && high > found.peak) continue;
    const moved = early.filter((e) => starts[e.id] !== e.start).map((e) => e.id);
    const size = moved.reduce((a, id) => a + (starts[id] ?? 0) - rowOf(s, id).es, 0);
    const old = found?.moved.reduce((a, id) => a + (found?.starts[id] ?? 0) - rowOf(s, id).es, 0) ?? Infinity;
    if (!found || high < found.peak || (high === found.peak && (moved.length < found.moved.length || (moved.length === found.moved.length && size < old)))) found = { peak: high, starts: { ...starts }, moved };
  }
  if (!found || found.moved.length !== 2 || peak - found.peak < 3) return null;
  const [low, starts, [x, y]] = [found.peak, found.starts, found.moved as [string, string]];
  const later = teams(starts);
  const needs = needByDay(early);
  const work = sum(needs);
  const extra = sum(needs.map((n) => Math.max(0, n - low)));
  // What is left of the float of each moved activity, with all other work where the new plan puts it.
  const spare = (id: string) => {
    const js = jobs.map((j) => ({ ...j, time: j.time }));
    const tail = (k: string): number => (js.find((j) => j.id === k) as Job).time + Math.max(0, ...js.filter((j) => j.after.includes(k)).map((j) => tail(j.id)));
    return s.duration - (starts[id] ?? 0) - tail(id);
  };
  const z = [x, y].reduce((a, b) => (spare(b) < spare(a) ? b : a));
  const slip = rowOf(s, z).total;
  const late = slip - spare(z);
  if (late < 1 || spare(z) > 2) return null;
  const chance = rng.pick([10, 20, 25, 30, 40]);
  const [rate, p] = [rng.step(500, 900, 50), rng.step(5000, 20000, 1000)];
  const [cost, risk] = [extra * rate, (chance * late * p) / 100];
  if (Math.abs(cost - risk) < 1000 || cost > 6 * risk || risk > 6 * cost) return null;
  const move = cost > risk;
  if (!move && rng.bool(0.5)) return null; // Both answers should come up often.
  const plan = pickPlan(rng);
  const share = (n: number) => Math.round((100 * work) / (n * s.duration));
  if ([peak, low].some((n) => Math.abs(((100 * work) / (n * s.duration)) % 1 - 0.5) < 0.01)) return null;
  const chart = (xs: readonly Team[], caption: string) => ({ caption, head: ['Days', 'Work', 'Workers'], rows: stretches(xs).map((k) => [cap(dayText(k)), teamsText(xs, k.ids), k.need === Math.max(...needByDay(xs)) ? `**${k.need}**` : String(k.need)]) });
  const row = (id: string) => rowOf(s, id);
  return {
    prompt: {
      text: `${plan.who} is to ${plan.job}, as fast as the work allows. The table shows the plan, and how many workers each activity needs on each of its days. Any worker can do any of the work.\n\n(a) How long does the project take? How many workers are needed on each day if all work starts as early as it can?\n(b) The planner proposes to start **${x}** after day ${starts[x]} and **${y}** after day ${starts[y]}, and all else as early as it can. Show that the project still ends on time and never needs more than ${low} workers.\n(c) The firm pays one team from the first to the last day. What share of the paid days would a team of ${peak} be needed, and what share a team of ${low}?\n(d) The firm keeps a team of ${low}. With all work as early as it can, it would hire helpers for each worker above ${low}, at ${inr(rate)} a day. With the planner’s proposal, no helpers are needed. But there is a chance of ${chance}% that ${z} takes ${days(slip)} longer than planned. A delay of the project costs ${inr(p)} a day. Compare the two plans, and advise the firm.`,
      tables: [{ head: ['Activity', 'Comes right after', 'Time (days)', 'Workers each day'], rows: tasks.map((t) => [t.id, after(t), String(t.time), String(t.need)]) }],
    },
    conventions: [FINISH_START, 'Work that starts “after day 4” begins on day 5 and is not interrupted.', `Shares in part (c) are rounded to a whole per cent. In part (d), a longer ${z} needs no extra helpers, all other times are certain, and the firm chooses between these two plans only.`],
    checkpoints: [
      plainCheck('peak', 'Most workers on one day, all work started early', peak, 'Add up the workers of all work that is under way on the same day.'),
      plainCheck('work', 'Worker-days of the whole project', work, 'Days times workers for each activity, all added.'),
      plainCheck('extra', `Worker-days above ${low}, all work started early`, extra, `Only days with more than ${low} workers count, and only the part above.`),
      rupeeCheck('cost', 'Cost of the helpers', cost, 'Worker-days of the helpers times their daily rate.', (own) => (own.extra ?? 0) * rate),
      plainCheck('late', `Days late if ${z} takes longer in the planner’s plan`, late, `How much float does ${z} have left there?`),
      rupeeCheck('risk', 'Expected cost of the delay in the planner’s plan', risk, 'Chance times days late times the cost of a day.', (own) => ((own.late ?? 0) * p * chance) / 100),
    ],
    answer: [
      { text: `**(a) All work as early as it can**\nThe longest path is ${jobPath(at(longestFirst(jobs), 0).p)} with **${days(s.duration)}**. On the busiest day, **${peak}** workers are needed.`, tables: [chart(early, 'Workers with early starts')] },
      { text: `**(b) The planner’s proposal**\n${[x, y].map((id) => `- ${id} moves from day ${row(id).es} to day ${starts[id]}. It has a total float of ${days(row(id).total)}, so ${days((starts[id] ?? 0) - row(id).es)} ${(starts[id] ?? 0) - row(id).es === 1 ? 'fits' : 'fit'}.`).join('\n')}\nNo later work has to start before the work it waits for is finished, and the critical path is untouched. The project still takes ${days(s.duration)}. On no day are more than **${low}** workers needed.`, tables: [chart(later, 'Workers with the planner’s starts')] },
      { text: `**(c) Use of a steady team**\nThe work takes ${tasks.map((t) => `${t.time} × ${t.need}`).join(' + ')} = **${num(work)}** worker-days. Moving work does not change this.\nTeam of ${peak}: ${num(work)} ÷ (${peak} × ${s.duration}) = **${share(peak)}%**\nTeam of ${low}: ${num(work)} ÷ (${low} × ${s.duration}) = **${share(low)}%**` },
      { text: `**(d) Two plans**\nEarly starts: above ${low}, ${stretches(early).filter((k) => k.need > low).map((k) => `${k.to - k.from + 1} × ${k.need - low}`).join(' + ')} = **${extra}** worker-days of helpers. They cost ${extra} × ${inr(rate)} = **${inr(cost)}**. If ${z} takes ${days(slip)} longer, its total float of ${days(slip)} covers this, and the project ends on time.\nPlanner’s plan: no helpers. But ${z} has ${spare(z) === 0 ? 'no float' : `only ${days(spare(z))} of float`} left. If it takes ${days(slip)} longer, the project is **${days(late)}** late. Expected cost: ${chance}% × ${late} × ${inr(p)} = **${inr(risk)}**.\n**Advice:** ${move ? `take the planner’s plan. On average it costs ${inr(cost - risk)} less than the helpers. The firm should watch ${z} from its first day, as it has little or no time to spare there, and ${chance === 40 ? 'four times in ten' : `with a chance of ${chance}%`} it must bear ${inr(late * p)}.` : `start all work early and pay the helpers. This costs ${inr(risk - cost)} less than the delay does on average, and the float stays there for bad days.`}` },
    ],
    guide: [
      step(0.5, `Length of ${days(s.duration)}`),
      step(1, `Need of workers day by day, with a peak of ${peak}`),
      step(1, 'Both moves checked against the float and the order of the work'),
      step(1, `Need day by day after the moves, never above ${low}`),
      step(1, `Shares of ${share(peak)}% and ${share(low)}%`),
      step(1, `Helpers for ${extra} worker-days, ${inr(cost)}`),
      step(1, `Days late and expected cost of ${inr(risk)} in the planner’s plan`),
      step(0.5, `Advice: ${move ? 'the planner’s plan' : 'early starts with helpers'}`),
    ],
    watch: [
      'Moved work needs the same worker-days as before. Only the days change.',
      'Float that is used to flatten the need for people is gone. It cannot cover a delay as well.',
      `Helpers are needed only for the part above ${low}, not for the whole need of the busy days.`,
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const tasks = (s.prompt.tables?.[0]?.rows ?? []).map(([id = '', list = '', t, n]) => ({ id, after: list === 'None' ? [] : list.split(', '), time: Number(t), need: Number(n) }));
  const es = (id: string): number => Math.max(0, ...(tasks.find((t) => t.id === id)?.after ?? []).map((q) => es(q) + (tasks.find((t) => t.id === q)?.time ?? 0)));
  const moves = [...s.prompt.text.matchAll(/\*\*(\w)\*\* after day (\d+)/g)].map((m) => [m[1] as string, Number(m[2])] as const);
  const fixed = Object.fromEntries(moves);
  const need = (start: (id: string) => number) => Array.from({ length: lengthOf(tasks) }, (_, d) => sum(tasks.filter((t) => start(t.id) <= d && d < start(t.id) + t.time).map((t) => t.need)));
  const [low, rate, p, chance, slip] = [grab(s, /more than (\d+) workers/), grab(s, /, at ₹ ([\d,]+) a day/), grab(s, /project costs ₹ ([\d,]+) a day/), grab(s, /chance of (\d+)%/), grab(s, /takes (\d+) days? longer than planned/)];
  const z = /% that (\w) takes/.exec(s.prompt.text)?.[1] ?? '';
  const start = (id: string) => fixed[id] ?? es(id);
  // The proposal keeps the order of the work and the end.
  if (tasks.some((t) => t.after.some((q) => start(q) + (tasks.find((k) => k.id === q)?.time ?? 0) > start(t.id)) || start(t.id) + t.time > lengthOf(tasks))) return false;
  if (Math.max(...need(start)) !== low) return false;
  // With z longer, every other activity starts by the proposal or as soon as it can after that.
  const slow = (id: string): number => Math.max(start(id), ...(tasks.find((t) => t.id === id)?.after ?? []).map((q) => slow(q) + (tasks.find((t) => t.id === q)?.time ?? 0) + (q === z ? slip : 0)));
  const late = Math.max(...tasks.map((t) => slow(t.id) + t.time + (t.id === z ? slip : 0))) - lengthOf(tasks);
  const extra = sum(need(es).map((n) => Math.max(0, n - low)));
  return agrees(s, { peak: Math.max(...need(es)), work: sum(tasks.map((t) => t.time * t.need)), extra, cost: extra * rate, late, risk: (chance * late * p) / 100 });
}
export const peopleUnit = unitsFor('N10')(4, 'Fewer workers, less float', 'Workers needed day by day, two moves within the float, the use of a steady team, and what the lost float may cost', { build: drawUntil(build, 60), verify });
