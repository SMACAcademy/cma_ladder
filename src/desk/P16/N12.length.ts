/** N12.d1, a whole question: from normal speed to the cheapest length and on to the shortest, with two or more critical paths and a daily penalty. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import {
  FINISH_START, SAME_EACH_DAY, at, clearWay, costOf, cutsText, days, drawNet, drawUntil, grab, jobPath, listed, pathList, pathTable, pathsOf, pickPlan, rupeeCheck, sum, timeCheck, type CrashJob,
} from './N12.kit';
import { leastCosts } from '@/engine/operations/crashPlans';
import { readJobs } from '@/generators/N/N10.shared';
import { agrees, inr, num, step, unitsFor } from './kit';

const HEAD = ['Activity', 'Comes right after', 'Normal time (days)', 'Normal cost', 'Crash time (days)', 'Crash cost'];

function build(rng: Rng): DeskSheet | null {
  const jobs = drawNet(rng, undefined, 6, 14);
  const [one, two] = pathsOf(jobs) as [ReturnType<typeof pathsOf>[number], ReturnType<typeof pathsOf>[number]];
  if (one.t === two.t || one.t - two.t > 4 || jobs.filter((j) => j.most === 0).length > 1) return null;
  const way = clearWay(jobs);
  if (!way || way.steps.length < 5 || way.steps.length > 8 || at(way.plans, way.steps.length).ways > 1) return null;
  const { steps, plans } = way;
  if (!steps.some((s) => s.ids.length > 1)) return null;
  const normal = one.t;
  const agreed = normal - rng.int(2, 4);
  const [indirect, fine] = [rng.step(3000, 14000, 500) + 200, rng.step(2000, 9000, 500)];
  const costs = jobs.map(() => rng.step(20000, 90000, 5000));
  const direct = sum(costs);
  const late = (d: number) => Math.max(0, d - agreed);
  const total = (k: number) => direct + at(plans, k).extra + indirect * (normal - k) + fine * late(normal - k);
  const totals = plans.map((_, k) => total(k));
  const best = totals.indexOf(Math.min(...totals));
  const last = steps.length;
  if (best < 2 || best > last - 1 || totals.filter((t) => t === at(totals, best)).length > 1 || !steps.slice(0, best + 1).some((s) => s.critical.length > 1)) return null;
  const gap = at(totals, last) - at(totals, best);
  const offer = Math.round((gap * rng.pick([0.6, 0.75, 0.85, 1.15, 1.3, 1.5])) / 1000) * 1000;
  if (Math.abs(offer - gap) < 500 || offer <= 0) return null;
  const take = offer > gap;
  const plan = pickPlan(rng);
  const worth = (k: number) => indirect + (normal - k > agreed ? fine : 0);
  const next = at(steps, best);
  const full = at(plans, last);
  const stuck = pathsOf(jobs).filter((p) => p.t - sum(p.ids.map((id) => at(full.cut, jobs.findIndex((j) => j.id === id)))) === normal - last && p.ids.every((id) => { const i = jobs.findIndex((j) => j.id === id); return at(full.cut, i) === at(jobs, i).most; }))[0];
  if (!stuck) return null;
  const crash = (j: CrashJob, i: number) => at(costs, i) + j.most * j.slope;
  const sample = jobs.findIndex((j) => j.most > 1);
  if (sample < 0) return null;
  const s0 = at(jobs, sample);
  return {
    prompt: {
      text: `${plan.who} plans to ${plan.job}. The table shows what each activity takes and costs at normal speed and at full speed. Indirect costs are ${inr(indirect)} for each day of the project. The project is promised for the end of **day ${agreed}**. For each later day, the firm pays a penalty of ${inr(fine)}.\n\n(a) List the paths. How long does the project take at normal speed, and what does it cost in all?\n(b) What does one day saved cost for each activity?\n(c) Shorten the project in the cheapest way, a day at a time. At which length is the total cost lowest, and how high is it then?\n(d) What is the shortest possible length, and what does the project cost at this length? Why can it not get shorter?\n(e) The client offers ${inr(offer)} on top of the price if the project is finished in the shortest possible length. Should the firm accept?`,
      tables: [{ caption: 'Activities of the project (costs in ₹)', head: HEAD, rows: jobs.map((j, i) => [j.id, j.after.length === 0 ? 'None' : j.after.join(', '), String(j.time), num(at(costs, i)), String(j.time - j.most), num(crash(j, i))]) }],
    },
    conventions: [SAME_EACH_DAY, 'An activity with the same normal and crash time cannot be done faster.', FINISH_START],
    checkpoints: [
      timeCheck('time', 'Length at normal speed (days)', normal, 'The longest path through the table.'),
      rupeeCheck('cost', 'Total cost at normal speed', at(totals, 0), 'Normal costs, indirect costs for the whole time, and the penalty for the late days.', (o) => direct + indirect * (o.time ?? 0) + fine * late(o.time ?? 0)),
      timeCheck('best', 'Length with the lowest total cost (days)', normal - best, 'What does a day bring before the agreed date is met, and what after it?'),
      rupeeCheck('least', 'Lowest total cost', at(totals, best), 'Normal costs, extra cost of the days saved, indirect cost and any penalty that is left.', (o) => at(totals, Math.min(last, Math.max(0, normal - Math.round(o.best ?? 0))))),
      timeCheck('short', 'Shortest possible length (days)', normal - last, 'Go on until a critical path has nothing left to cut.'),
      rupeeCheck('gap', 'Extra cost of the shortest length over the cheapest one', gap, 'Compare the two total costs.', (o) => at(totals, last) - (o.least ?? 0)),
    ],
    answer: [
      { text: '**(a) At normal speed**', tables: [pathTable(jobs, 'Paths through the network')] },
      { text: `The project takes **${normal} days**, with ${jobPath(one.ids)} as the critical path.\nDirect cost: ${costs.map((c) => inr(c)).join(' + ')} = ${inr(direct)}\nIndirect cost: ${normal} × ${inr(indirect)} = ${inr(normal * indirect)}\nPenalty: ${late(normal)} × ${inr(fine)} = ${inr(late(normal) * fine)}\nTotal: **${inr(at(totals, 0))}**` },
      { text: `**(b) Cost of one day saved**\nFor example ${s0.id}: (${inr(crash(s0, sample))} − ${inr(at(costs, sample))}) ÷ (${s0.time} − ${s0.time - s0.most}) = ${inr(s0.slope)}`, tables: [{ caption: 'Cost slopes', head: ['Activity', 'Days that can be saved', 'Cost of one day (₹)'], rows: jobs.map((j) => [j.id, String(j.most), j.most === 0 ? 'Cannot be cut' : num(j.slope)]) }] },
      {
        text: '**(c) One day after another**',
        tables: [{
          caption: 'Days saved, what each costs and what it brings (₹)', head: ['Down to day', 'Critical before', 'Cheapest cut', 'It costs', 'It brings', 'Total cost'],
          rows: [[String(normal), '', 'None', '', '', num(at(totals, 0))], ...steps.map((s, k) => [String(s.duration), pathList(s.critical), listed(s.ids), num(s.cost), num(worth(k)), k + 1 === best ? `**${num(at(totals, k + 1))}**` : num(at(totals, k + 1))])],
        }],
      },
      { text: `${agreed > normal - last ? `Down to day ${agreed}, a day saved brings ${inr(indirect)} + ${inr(fine)} = ${inr(indirect + fine)}. Beyond it, only ${inr(indirect)}. ` : `A day saved brings ${inr(indirect)} + ${inr(fine)} = ${inr(indirect + fine)}, as the project is still late. `}The day after the first ${days(best)} would cost ${costOf(jobs, next.ids).replace(/^[^:]+: /, '')} for ${listed(next.ids)}, and bring only ${inr(worth(best))}.\nThe total cost is lowest at **${normal - best} days**: ${inr(direct)} + ${inr(at(plans, best).extra)} + ${normal - best} × ${inr(indirect)}${late(normal - best) > 0 ? ` + ${late(normal - best)} × ${inr(fine)}` : ''} = **${inr(at(totals, best))}**. Cut ${cutsText(jobs, at(plans, best).cut, days)}.` },
      { text: `**(d) The shortest length**\nThe table ends at **${normal - last} days**. On ${jobPath(stuck.ids)}, every activity is then at its crash time. As this path cannot get shorter, the project cannot either.\nTotal cost: ${inr(direct)} + ${inr(full.extra)} + ${normal - last} × ${inr(indirect)}${late(normal - last) > 0 ? ` + ${late(normal - last)} × ${inr(fine)}` : ''} = **${inr(at(totals, last))}**` },
      { text: `**(e) The offer of the client**\nThe shortest length costs ${inr(at(totals, last))} − ${inr(at(totals, best))} = **${inr(gap)}** more than the cheapest one. The client offers ${inr(offer)}.\n${take ? `The firm should **accept**. It gains ${inr(offer - gap)}. But no activity on ${jobPath(stuck.ids)} may lose a day, as there is no way left to win it back.` : `The firm should **not accept** at this price. It would lose ${inr(gap - offer)}. It can name its own price: more than ${inr(gap)}.`}` },
    ],
    guide: [
      step(1, `Paths listed, ${normal} days, and a total cost of ${inr(at(totals, 0))} with the penalty`),
      step(1, 'Cost of a day saved for each activity that can be cut'),
      step(1, 'Only critical activities cut, the cheapest way first, and none beyond its crash time'),
      step(1, 'Every critical path cut once there are several, by a pair or by a shared step'),
      step(1, `Cheapest length of ${normal - best} days, with ${inr(at(totals, best))}`),
      step(1, `Shortest length of ${normal - last} days with its cost, and the path that is stuck`),
      step(1, `Extra cost of ${inr(gap)} set against the offer: ${take ? 'accept' : 'do not accept'}`),
    ],
    watch: [
      'Work out all paths again after each day saved.',
      'The penalty is saved only down to the agreed date.',
      'For the offer, compare with the cheapest length, and not with normal speed.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const rows = s.prompt.tables?.[0]?.rows ?? [];
  const money = (x: string | undefined) => Number((x ?? '').replace(/[^\d]/g, ''));
  const jobs: CrashJob[] = readJobs({ prompt: s.prompt }).map((j, i) => {
    const r = at(rows, i);
    const most = j.time - Number(r[4]);
    return { ...j, most, slope: most === 0 ? 0 : (money(r[5]) - money(r[3])) / most };
  });
  const [indirect, fine, agreed] = [grab(s, /Indirect costs are ₹ ?([\d,]+)/), grab(s, /penalty of ₹ ?([\d,]+)/), grab(s, /end of \*\*day (\d+)/)];
  const direct = sum(rows.map((r) => money(r[3])));
  const plans = leastCosts(jobs).map((p) => ({ d: p.duration, t: direct + p.extra + indirect * p.duration + fine * Math.max(0, p.duration - agreed) }));
  const low = [...plans].sort((a, b) => a.t - b.t);
  const [first, lowest, last] = [at(plans, 0), at(low, 0), at(plans, plans.length - 1)];
  return at(low, 1).t > lowest.t && agrees(s, { time: first.d, cost: first.t, best: lowest.d, least: lowest.t, short: last.d, gap: last.t - lowest.t });
}
export const lengthUnit = unitsFor('N12')(1, 'The cheapest length and the shortest', 'Paths, cost slopes, days saved one after another with several critical paths, the cheapest and the shortest length, and an offer for an earlier end', { build: drawUntil(build, 3000), verify });
