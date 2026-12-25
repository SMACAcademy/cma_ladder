/** N12.d2: a project that was put on full speed everywhere. Days without effect are given back, and then days that cost more than they bring. */
import { floatsWith, giveBack, leastCosts } from '@/engine/operations/crashPlans';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import {
  FINISH_START, SAME_EACH_DAY, at, clearWay, costOf, crashTable, cutsText, days, drawNet, drawUntil, grab, jobsIn, listed, pathTable, pathsOf, pickPlan, rupeeCheck, slopeOf, sum, timeCheck,
} from './N12.kit';
import { agrees, inr, num, step, unitsFor } from './kit';

function build(rng: Rng): DeskSheet | null {
  const jobs = drawNet(rng, undefined, 6, 14);
  if (jobs.some((j) => j.most === 0)) return null;
  const back = giveBack(jobs);
  if (back.steps.length < 2 || back.steps.length > 3) return null;
  const way = clearWay(jobs);
  if (!way || way.steps.length < 4) return null;
  const { steps, plans } = way;
  const last = steps.length;
  const short = at(plans, last);
  if (short.ways > 1 || short.extra !== back.extra) return null;
  const direct = rng.step(200000, 600000, 10000);
  const indirect = rng.step(4000, 20000, 500) + 200;
  const total = (k: number) => direct + at(plans, k).extra + indirect * at(plans, k).duration;
  // Days given up from the shortest length while the day costs more than a day of the project.
  const kept = steps.filter((s) => s.cost < indirect).length;
  const given = last - kept;
  if (given < 1 || given > 4 || kept < 1) return null;
  const all = sum(jobs.map((j) => j.most * j.slope));
  const full = jobs.map((j) => ({ ...j, time: j.time - j.most }));
  const floats = floatsWith(jobs, full.map((j) => j.time));
  const loose = jobs.filter((_, i) => at(floats, i) > 0);
  const now = direct + all + indirect * short.duration;
  const waste = all - short.extra;
  const plan = pickPlan(rng);
  const up = steps.slice(kept).reverse();
  return {
    prompt: {
      text: `${plan.who} plans to ${plan.job}. In a hurry, the site office has put **every** activity on its shortest time. No work has begun yet, so each order for speed can still be taken back, day by day. At normal speed, the activities cost ${inr(direct)} together. Indirect costs are ${inr(indirect)} for each day of the project.\n\n(a) How long does the project take now, and what does it cost in all?\n(b) Which activities have float now, and how much?\n(c) The project should keep this length. Take back speed step by step, so that as much money as possible is saved. How much is saved?\n(d) Is it worth letting the project take longer? Go on until the total cost is at its lowest. At which length is this, and how high is the cost?\n(e) Write down the orders for speed that you recommend, and say how much the firm saves against the plan of the site office.`,
      tables: [crashTable(jobs)],
    },
    conventions: [SAME_EACH_DAY, 'Speed that is taken back saves its extra cost in full.', FINISH_START],
    checkpoints: [
      timeCheck('now', 'Length with every activity at its shortest time (days)', short.duration, 'The longest path with the shortest times.'),
      rupeeCheck('all', 'Total cost of the plan of the site office', now, 'Normal cost, extra cost of all days bought, and indirect cost.', (o) => direct + all + indirect * (o.now ?? 0)),
      rupeeCheck('waste', 'Saving without a longer project', waste, 'Begin with the dearest activity that has float. Then work out the floats again.', (o) => (o.all ?? 0) - total(last)),
      timeCheck('best', 'Length with the lowest total cost (days)', at(plans, kept).duration, 'Give up a day while it has cost more than a day of the project does.'),
      rupeeCheck('least', 'Lowest total cost', total(kept), 'Normal cost, the extra cost that is left, and indirect cost.', (o) => total(Math.min(last, Math.max(0, at(plans, 0).duration - Math.round(o.best ?? 0))))),
    ],
    answer: [
      { text: `**(a) The plan of the site office**`, tables: [pathTable(full, 'Paths at full speed')] },
      { text: `The project takes **${short.duration} days**.\nExtra cost: ${jobs.map((j) => `${j.most} × ${inr(j.slope)}`).join(' + ')} = ${inr(all)}\nTotal: ${inr(direct)} + ${inr(all)} + ${short.duration} × ${inr(indirect)} = **${inr(now)}**` },
      { text: `**(b) Float at full speed**\n${loose.map((j) => `- ${j.id}: ${days(at(floats, jobs.indexOf(j)))}`).join('\n')}\nAll other activities are critical.` },
      { text: `**(c) Take back what brings nothing**\nThe dearest activity with float comes first. After each step, the floats are worked out again.`, tables: [{ caption: 'Speed taken back at the same length', head: ['Activity', 'Float before', 'Days bought', 'Days taken back', 'Saved (₹)'], rows: back.steps.map((b) => [b.id, String(b.float), String(at(jobs, jobs.findIndex((j) => j.id === b.id)).most), String(b.days), num(b.saved)]) }] },
      { text: `Together, **${inr(waste)}** is saved. The extra cost falls to ${inr(short.extra)}, and the project still takes ${short.duration} days.` },
      {
        text: `**(d) A longer project**\nA day more costs ${inr(indirect)}. It is worth it while the day given up has cost more than that. The dearest day goes first. All critical paths may then take a day longer.`,
        tables: [{ caption: 'Days given up', head: ['Up to day', 'Speed taken back by a day each', 'It saves (₹)', 'Total cost (₹)'], rows: [[String(short.duration), 'None', '', num(total(last))], ...up.map((s, i) => [String(s.duration + 1), listed(s.ids), num(s.cost), i === up.length - 1 ? `**${num(total(last - i - 1))}**` : num(total(last - i - 1))])] }],
      },
      { text: `The next day up would take back ${costOf(jobs, at(steps, kept - 1).ids)}. That is less than ${inr(indirect)}, so the firm stops here.\nThe total cost is lowest at **${at(plans, kept).duration} days**: ${inr(direct)} + ${inr(at(plans, kept).extra)} + ${at(plans, kept).duration} × ${inr(indirect)} = **${inr(total(kept))}**.` },
      { text: `**(e) Recommendation**\nOrder speed only for these activities: **${cutsText(jobs, at(plans, kept).cut, days)}**. All others run at normal speed. The firm saves ${inr(now)} − ${inr(total(kept))} = **${inr(now - total(kept))}** against the plan of the site office. If the client needs the end on day ${short.duration}, the plan of part (c) is the right one, at ${inr(total(last))}.` },
    ],
    guide: [
      step(1, `Paths at full speed, ${short.duration} days, and a cost of ${inr(now)}`),
      step(1, 'Float of each activity that is not critical'),
      step(1, 'Speed taken back from the dearest activity with float first, within the float and the days bought'),
      step(1, `Floats worked out again, and ${inr(waste)} saved in all`),
      step(1, 'Days given up while they cost more than a day of the project, on all critical paths'),
      step(1, `Lowest cost of ${inr(total(kept))} at ${at(plans, kept).duration} days`),
      step(1, 'Orders for speed listed, with the saving against the first plan'),
    ],
    watch: [
      'Activities on the same path share their float. After one of them has taken days back, the others have less.',
      'On the way down, the cheapest day is bought first. On the way back, the dearest is given up first.',
      'A longer project is not worse by itself. Compare what a day costs with what it brings.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const jobs = jobsIn(s);
  const [direct, indirect] = [grab(s, /activities cost ₹ ?([\d,]+)/), grab(s, /Indirect costs are ₹ ?([\d,]+)/)];
  const plans = leastCosts(jobs);
  const last = at(plans, plans.length - 1);
  const all = sum(jobs.map((j) => j.most * slopeOf(jobs, j.id)));
  const low = plans.map((p) => ({ d: p.duration, t: direct + p.extra + indirect * p.duration })).sort((a, b) => a.t - b.t);
  if (pathsOf(jobs.map((j) => ({ ...j, time: j.time - j.most })))[0]?.t !== last.duration) return false;
  return at(low, 1).t > at(low, 0).t && agrees(s, { now: last.duration, all: direct + all + indirect * last.duration, waste: all - last.extra, best: at(low, 0).d, least: at(low, 0).t });
}
export const backUnit = unitsFor('N12')(2, 'Full speed everywhere: what can go back?', 'A project crashed in full: its cost, the float, speed taken back without a longer project, and the cheapest length found backwards', { build: drawUntil(build, 3000), verify });
