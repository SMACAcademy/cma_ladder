/** T25.d2: a project shortened a day at a time to its lowest total cost, and on to its shortest time. */
import { cheapestPlans, type CrashJob } from '@/engine/operations/crashing';
import type { Rng } from '@/generators/rng';
import { cleanSteps, drawCrash, stepText } from '@/generators/T/T25.plans';
import type { DeskSheet } from '../types';
import { after, grab, jobPath, longestFirst, pickProject, readJobs, rupeeCheck, schedule, timeCheck } from './T24.kit';
import { agrees, inr, num, pickFirm, step, unitsFor } from './kit';

const HEAD = ['Activity', 'Comes right after', 'Normal time (days)', 'Normal cost', 'Crash time (days)', 'Crash cost'];
const sum = (xs: readonly number[]) => xs.reduce((a, b) => a + b, 0);

function build(rng: Rng): DeskSheet | null {
  const jobs = drawCrash(rng);
  const steps = cleanSteps(jobs);
  if (!steps || steps.length < 4) return null;
  const normal = jobs.map(() => rng.int(12, 60) * 500);
  const day = rng.int(6, 32) * 100 + 50;
  const n = steps.filter((x) => x.cost < day).length;
  if (n < 2 || n === steps.length || steps.slice(n).some((x) => x.cost < day)) return null;
  // Two critical paths should come into play, so that costs have to be added.
  if (!steps.some((x) => x.critical.length > 1)) return null;
  const s = schedule(jobs);
  const direct = sum(normal);
  const extra = (k: number) => sum(steps.slice(0, k).map((x) => x.cost));
  const total = (k: number) => direct + extra(k) + day * (s.duration - k);
  const able = jobs.filter((j) => j.most > 1);
  if (able.length === 0) return null;
  const pick = rng.pick(able);
  const i = jobs.indexOf(pick);
  const best = s.duration - n;
  const last = steps.length;
  const paths = longestFirst(jobs);
  const slope = (id: string) => (jobs.find((j) => j.id === id) as CrashJob).slope;
  const nextStep = steps[n] as (typeof steps)[number];
  const cut = (id: string) => steps.slice(0, n).filter((x) => x.ids.includes(id)).length;
  const crashCost = (j: CrashJob, k: number) => (normal[k] as number) + j.most * j.slope;
  return {
    prompt: {
      text: `${pickFirm(rng)} plans to ${pickProject(rng)}. The table shows what each activity takes and costs at normal speed and at full speed. Indirect costs are ${inr(day)} for each day of the project.\n\n(a) Find the critical path at normal speed, and the total cost of the project.\n(b) Work out for each activity what one day saved costs.\n(c) Shorten the project a day at a time in the cheapest way. At which duration is the total cost lowest, and how high is it?\n(d) What is the shortest possible duration, and what does the project cost then?`,
      tables: [{ caption: 'Activities of the project', head: HEAD, rows: jobs.map((j, k) => [j.id, after(j), String(j.time), num(normal[k] as number), String(j.time - j.most), num(crashCost(j, k))]) }],
    },
    conventions: ['Costs in the table are in rupees. Any whole number of days between normal and crash time is possible, and each day saved on an activity costs the same.', 'An activity with the same normal and crash time cannot be done faster.', 'An activity can start as soon as all the activities it comes right after are finished.'],
    checkpoints: [
      timeCheck('time', 'Time of the project at normal speed (days)', s.duration, 'The longest path through the table.'),
      rupeeCheck('normal', 'Total cost at normal speed', total(0), 'Add the normal costs, and the indirect costs for the whole time of the critical path.', (o) => direct + day * (o.time ?? 0)),
      timeCheck('best', 'Duration with the lowest total cost (days)', best, 'Go on while a day costs less than the indirect costs it saves. Which paths are critical at each step?'),
      rupeeCheck('extra', 'Extra direct cost at that duration', extra(n), 'Cost of a day: extra cost of an activity divided by the days it can save. Add these costs for the days saved.'),
      rupeeCheck('least', 'Lowest total cost', total(n), 'Normal direct costs, extra direct cost, and indirect costs for the days that are left.', (o) => direct + (o.extra ?? 0) + day * (o.best ?? 0)),
      timeCheck('short', 'Shortest possible duration (days)', s.duration - last, 'Go on until one critical path cannot be cut any more.'),
    ],
    answer: [
      { text: '**(a) At normal speed**', tables: [{ caption: 'Paths through the network', head: ['Path', 'Days'], rows: paths.map((x, k) => [jobPath(x.p), k === 0 ? `**${x.t}**` : String(x.t)]) }] },
      { text: `The critical path is ${jobPath(paths[0]?.p ?? [])}, with **${s.duration} days**.\nDirect costs: ${normal.map((c) => inr(c)).join(' + ')} = ${inr(direct)}. Indirect costs: ${s.duration} × ${inr(day)} = ${inr(day * s.duration)}. Total: **${inr(total(0))}**.` },
      {
        text: '**(b) Cost of one day saved**',
        tables: [{ caption: 'Cost slopes', head: ['Activity', 'Extra cost (₹)', 'Days that can be saved', 'Cost of one day (₹)'], rows: jobs.map((j) => [j.id, num(j.most * j.slope), String(j.most), j.most === 0 ? 'Cannot be cut' : num(j.slope)]) }],
      },
      { text: `For example ${pick.id}: (${inr(crashCost(pick, i))} − ${inr(normal[i] as number)}) ÷ (${pick.time} − ${pick.time - pick.most}) = ${inr(pick.most * pick.slope)} ÷ ${pick.most} = **${inr(pick.slope)}**.` },
      {
        text: '**(c) One day after another**',
        tables: [
          {
            caption: 'Shortening the project',
            head: ['Duration (days)', 'Critical before', 'Cheapest cut', 'Cost of the day (₹)', 'Total cost (₹)'],
            rows: [
              [String(s.duration), '', 'None', '', num(total(0))],
              ...steps.map((x, k) => [String(x.duration), x.critical.map(jobPath).join('; '), x.ids.join(' and '), num(x.cost), k + 1 === n ? `**${num(total(k + 1))}**` : num(total(k + 1))]),
            ],
          },
        ],
      },
      {
        text: `A day is worth saving while it costs less than ${inr(day)}. The first ${n} days are. The next one, ${stepText(nextStep).toLowerCase().replace(/\b([a-e])\b(?= (?:by|and))/g, (m) => m.toUpperCase())}, would cost ${nextStep.ids.length > 1 ? `${nextStep.ids.map((id) => inr(slope(id))).join(' + ')} = ` : ''}${inr(nextStep.cost)}.\nLowest total cost: **${best} days**. ${jobs.filter((j) => cut(j.id) > 0).map((j) => `${j.id} is cut by ${cut(j.id)}`).join(', ')}. Extra direct cost: ${inr(extra(n))}.\nTotal: ${inr(direct)} + ${inr(extra(n))} + ${best} × ${inr(day)} = **${inr(total(n))}**. This is ${inr(total(0) - total(n))} less than at normal speed.`,
      },
      { text: `**(d) The shortest time**\nThe table ends at **${s.duration - last} days**, as a critical path then has no activity left that can be cut. Total cost: ${inr(direct)} + ${inr(extra(last))} + ${s.duration - last} × ${inr(day)} = **${inr(total(last))}**. The last ${last - n === 1 ? 'day makes' : `${last - n} days make`} the project ${inr(total(last) - total(n))} dearer. That is worth it only if finishing sooner brings something more.` },
    ],
    guide: [
      step(1, `Critical path and ${s.duration} days, with a total cost of ${inr(total(0))}`),
      step(1, 'Cost of a day saved for each activity that can be cut'),
      step(1, 'Only critical activities cut, the cheapest first, and none beyond its crash time'),
      step(1, 'Every critical path cut once there are two of them, with the costs added'),
      step(1, `Stop at ${best} days, since the next day costs more than ${inr(day)}`),
      step(1, `Lowest total cost ${inr(total(n))}, built up from direct, extra and indirect cost`),
      step(1, `Shortest time ${s.duration - last} days, and its total cost ${inr(total(last))}`),
    ],
    watch: [
      'Look for the critical paths again after every day saved.',
      'The cheapest activity in the table may not be critical at all. Then leave it alone.',
      'The shortest duration and the best duration are two answers to two questions.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const rows = s.prompt.tables?.[0]?.rows ?? [];
  const money = (x: string | undefined) => Number((x ?? '').replace(/[^\d]/g, ''));
  const jobs: CrashJob[] = readJobs({ prompt: s.prompt }).map((j, i) => {
    const r = rows[i] ?? [];
    const most = j.time - Number(r[4]);
    return { ...j, most, slope: most === 0 ? 0 : (money(r[5]) - money(r[3])) / most };
  });
  const day = grab(s, /Indirect costs are ₹ ?([\d,]+)/);
  const direct = sum(rows.map((r) => money(r[3])));
  const plans = cheapestPlans(jobs).map((p) => ({ ...p, total: direct + p.extra + day * p.duration }));
  const low = [...plans].sort((a, b) => a.total - b.total)[0];
  return low !== undefined && plans.filter((p) => p.total === low.total).length === 1 && agrees(s, {
    time: plans[0]?.duration ?? NaN,
    normal: plans[0]?.total ?? NaN,
    best: low.duration,
    extra: low.extra,
    least: low.total,
    short: plans.at(-1)?.duration ?? NaN,
  });
}

export const crashUnit = unitsFor('T25')(2, 'Shortening a project to its lowest cost', 'Cost slopes, days saved one after another, the best duration, and the shortest one', { build, verify });
