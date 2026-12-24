/** N12.d4: a bonus for an early end. The date can be met by paying for days, or with a machine at a lump sum that makes one activity much shorter; or the bonus is left. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import {
  FINISH_START, SAME_EACH_DAY, at, crashTable, days, drawNet, drawUntil, grab, jobPath, jobsIn, leastTo, pathsOf, pickPlan, rupeeCheck, stepTable, sum, timeCheck, wayTo, type CrashJob,
} from './N12.kit';
import { agrees, inr, num, step, unitsFor } from './kit';

const withMachine = (jobs: readonly CrashJob[], id: string, time: number): CrashJob[] => jobs.map((j) => (j.id === id ? { ...j, time, most: 0, slope: 0 } : j));

function build(rng: Rng): DeskSheet | null {
  const jobs = drawNet(rng, undefined, 6, 14);
  const paths = pathsOf(jobs);
  const first = at(paths, 0);
  const other = at(paths, 1);
  if (first.t === other.t || first.t - other.t > 4) return null;
  const date = first.t - rng.int(4, 6);
  const x = rng.pick(jobs.filter((j) => first.ids.includes(j.id) && j.time >= 8));
  if (!x) return null;
  const k = Math.max(x.most + 1, rng.int(4, 6));
  if (x.time - k < 2) return null;
  const quick = withMachine(jobs, x.id, x.time - k);
  const alone = at(pathsOf(quick), 0);
  // The machine alone does not do it, so days must be bought as well.
  if (alone.t <= date || first.t - alone.t >= k || alone.ids.includes(x.id)) return null;
  const [plain, mixed] = [wayTo(jobs, date), wayTo(quick, date)];
  if (!plain || !mixed || plain.steps.length < 4 || !plain.steps.some((s) => s.critical.length > 1) || plain.extra - mixed.extra < 8000) return null;
  const worth = plain.extra - mixed.extra;
  const hire = Math.round((worth * rng.pick([0.6, 0.75, 0.85, 1.15, 1.3])) / 1000) * 1000;
  if (Math.abs(hire - worth) < 1000) return null;
  const ways = [plain.extra, hire + mixed.extra] as const;
  const low = Math.min(...ways);
  const bonus = Math.round((low * rng.pick([0.7, 0.85, 1.15, 1.25, 1.4, 1.6])) / 1000) * 1000;
  if (Math.abs(bonus - low) < 1000) return null;
  const best = bonus < low ? 0 : ways[0] < ways[1] ? 1 : 2;
  if (best === 0 && rng.bool(0.3)) return null;
  const plan = pickPlan(rng);
  const gains = [0, bonus - ways[0], bonus - ways[1]];
  const show = (n: number) => (n < 0 ? `(${num(-n)})` : n === 0 ? 'Nil' : num(n));
  const NAMES = ['Leave the bonus', 'Buy days only', 'Hire the machine, and buy days'];
  return {
    prompt: {
      text: `${plan.who} plans to ${plan.job}. The project is planned at normal speed. Now the client offers a fixed bonus of ${inr(bonus)} if it is finished within **${days(date)}**. The table shows how far each activity can be shortened, and at what cost.\n\nFor **${x.id}**, there is another way. A special machine does it in ${days(x.time - k)} instead of ${x.time}. It is hired for a lump sum of ${inr(hire)}. With the machine, ${x.id} cannot be made any shorter.\n\n(a) How long does the project take at normal speed, and how long with the machine alone? Why does the machine not win all of its ${days(k)}?\n(b) What does it cost at the least to meet the date without the machine?\n(c) What does it cost with the machine, if further days are bought where they are needed?\n(d) Up to which lump sum is the machine worth its hire for this date?\n(e) What do you recommend to the firm?`,
      tables: [crashTable(jobs)],
    },
    conventions: [SAME_EACH_DAY, FINISH_START, 'No other cost depends on time. An end before the date brings no more than the bonus, and an end after it brings nothing.'],
    checkpoints: [
      timeCheck('normal', 'Length at normal speed (days)', first.t, 'The longest path through the table.'),
      timeCheck('alone', 'Length with the machine alone (days)', alone.t, `Work out every path with the shorter time of ${x.id}.`),
      rupeeCheck('plain', 'Least extra cost to meet the date without the machine', plain.extra, 'A day at a time, on all critical paths.'),
      rupeeCheck('mixed', 'Cost of the days that must be bought beside the machine', mixed.extra, 'Start from the paths with the machine.'),
      rupeeCheck('limit', 'Highest lump sum at which the machine is worth its hire', worth, 'What does the machine save in days bought?', (o) => (o.plain ?? 0) - (o.mixed ?? 0)),
      rupeeCheck('low', 'Cost of the cheaper way to the date, with any hire', low, 'Set both ways side by side, and add the lump sum to one of them.', (o) => Math.min(o.plain ?? 0, (o.mixed ?? 0) + hire)),
    ],
    answer: [
      { text: '**(a) Two lengths**', tables: [{ caption: 'Paths (days)', head: ['Path', 'Normal speed', 'With the machine'], rows: paths.map((p) => { const t = sum(p.ids.map((id) => at(quick, quick.findIndex((j) => j.id === id)).time)); return [jobPath(p.ids), p.t === first.t ? `**${p.t}**` : String(p.t), t === alone.t ? `**${t}**` : String(t)]; }) }] },
      { text: `At normal speed, the project takes **${first.t} days**. With the machine alone, it takes **${alone.t} days**. ${x.id} is ${days(k)} faster, but the project wins only ${first.t - alone.t}. ${jobPath(alone.ids)} does not hold ${x.id} and is then the longest path.` },
      { text: '**(b) Without the machine**', tables: [stepTable(plain.steps, 'Days bought without the machine')] },
      { text: `Extra cost: ${plain.steps.map((s) => inr(s.cost)).join(' + ')} = **${inr(plain.extra)}**` },
      { text: `**(c) With the machine**\nFrom ${alone.t} days, ${days(alone.t - date)} must still be bought.`, tables: [stepTable(mixed.steps, 'Days bought beside the machine')] },
      { text: `Days bought: ${mixed.steps.length > 1 ? `${mixed.steps.map((s) => inr(s.cost)).join(' + ')} = ` : ''}**${inr(mixed.extra)}**\nWith the hire: ${inr(mixed.extra)} + ${inr(hire)} = **${inr(ways[1])}**` },
      { text: `**(d) Limit for the lump sum**\nThe machine saves ${inr(plain.extra)} − ${inr(mixed.extra)} = **${inr(worth)}** of days bought. The hire of ${inr(hire)} is ${hire < worth ? 'below' : 'above'} this limit.` },
      {
        text: `**(e) Recommendation**\n${best === 0 ? `**Leave the bonus** and stay at normal speed. Even the cheaper way to the date costs ${inr(low)}, and the bonus brings only ${inr(bonus)}. The firm can answer that it would meet the date for more than ${inr(low)}.` : `**${best === 1 ? 'Meet the date by buying days, without the machine' : 'Hire the machine and buy the days that are missing'}.** This costs ${inr(low)} and brings ${inr(bonus)}, a gain of ${inr(bonus - low)}. The other way to the date costs ${inr(Math.abs(ways[0] - ways[1]))} more.`} A length in between makes no sense: it costs money and brings no bonus.`,
        tables: [{ caption: 'Three choices (₹)', head: ['Choice', 'Days', 'Cost', 'Bonus', 'Gain or (loss)'], rows: NAMES.map((n, i) => [n, String(i === 0 ? first.t : date), i === 0 ? 'Nil' : num(at(ways, i - 1)), i === 0 ? 'Nil' : num(bonus), i === best ? `**${show(at(gains, i))}**` : show(at(gains, i))]) }],
      },
    ],
    guide: [
      step(1, `Both lengths: ${first.t} days and ${alone.t} days`),
      step(0.5, 'Reason why the machine does not win all of its days'),
      step(1, 'Way to the date without the machine, with all critical paths cut'),
      step(0.5, `Extra cost of ${inr(plain.extra)}`),
      step(1, `Way to the date with the machine: ${inr(mixed.extra)} for days, and the hire`),
      step(1, `Limit of ${inr(worth)} for the lump sum`),
      step(1, 'Costs of both ways set against the bonus'),
      step(1, `Recommendation: ${best === 0 ? 'leave the bonus' : best === 1 ? 'buy days, no machine' : 'machine and days'}`),
    ],
    watch: [
      'With the machine, begin with new paths. The critical path may have changed.',
      'The lump sum is paid in full, even if only some of its days count.',
      'The cheaper way to a date is worth taking only if the bonus is higher still.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const jobs = jobsIn(s);
  const id = /For \*\*([A-F])\*\*/.exec(s.prompt.text)?.[1] as string;
  const [date, fast, hire, bonus] = [grab(s, /within \*\*(\d+) days/), grab(s, /does it in (\d+) day/), grab(s, /lump sum of ₹ ?([\d,]+)/), grab(s, /bonus of ₹ ?([\d,]+)/)];
  const quick = withMachine(jobs, id, fast);
  const [plain, mixed] = [leastTo(jobs, date), leastTo(quick, date)];
  const best = [0, bonus - plain, bonus - mixed - hire];
  const said = s.answer.map((p) => p.text).join('\n');
  const names = ['**Leave the bonus**', '**Meet the date by buying days, without the machine.**', '**Hire the machine and buy the days that are missing.**'];
  return said.includes(at(names, best.indexOf(Math.max(...best)))) && agrees(s, { normal: at(pathsOf(jobs), 0).t, alone: at(pathsOf(quick), 0).t, plain, mixed, limit: plain - mixed, low: Math.min(plain, mixed + hire) });
}
export const bonusUnit = unitsFor('N12')(4, 'A bonus, a machine and days for sale', 'The effect of a machine on the length, the cheapest way to a date with and without it, a limit for its lump sum, and what to recommend', { build: drawUntil(build, 3000), verify });
