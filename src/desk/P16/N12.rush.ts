/** N12.d3: a site manager bought the cheapest days of the whole table. How long the project really takes, what was wasted, the right plan, and whether to pay the penalty instead. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import {
  FINISH_START, SAME_EACH_DAY, at, costOf, crashTable, days, drawNet, drawUntil, grab, jobPath, jobsIn, leastTo, listed, pathTable, pathsOf, pickPlan, rupeeCheck, slopeOf, stepTable, sum, timeCheck, wayTo, type CrashJob,
} from './N12.kit';
import { agrees, inr, num, step, unitsFor } from './kit';

/** Days bought from the top of the list, cheapest first, wherever they lie. */
function byPrice(jobs: readonly CrashJob[], n: number): number[] {
  const cut = jobs.map(() => 0);
  const order = jobs.map((j, i) => ({ i, j })).filter((x) => x.j.most > 0).sort((a, b) => a.j.slope - b.j.slope);
  let left = n;
  for (const { i, j } of order) {
    const d = Math.min(left, j.most);
    cut[i] = d;
    left -= d;
  }
  return left > 0 ? [] : cut;
}

function build(rng: Rng): DeskSheet | null {
  const jobs = drawNet(rng, undefined, 6, 14);
  const paths = pathsOf(jobs);
  const first = at(paths, 0);
  if (first.t === at(paths, 1).t || first.t - at(paths, 1).t > 3) return null;
  const n = rng.int(4, 5);
  const target = first.t - n;
  const cut = byPrice(jobs, n);
  if (cut.length === 0) return null;
  const now = jobs.map((j, i) => ({ ...j, time: j.time - at(cut, i) }));
  const real = at(pathsOf(now), 0).t;
  const won = first.t - real;
  if (won < 1 || won > n - 2) return null;
  const way = wayTo(jobs, target);
  const same = wayTo(jobs, real);
  if (!way || !same || way.steps.length < n || !way.steps.some((s) => s.critical.length > 1)) return null;
  const spent = sum(jobs.map((j, i) => at(cut, i) * j.slope));
  if (spent <= same.extra) return null;
  const penalty = Math.round((way.extra * rng.pick([0.7, 0.8, 0.9, 1.15, 1.3, 1.5])) / 1000) * 1000;
  if (Math.abs(penalty - way.extra) < 1000) return null;
  const meet = penalty > way.extra;
  const plan = pickPlan(rng);
  const bought = jobs.flatMap((j, i) => (at(cut, i) > 0 ? [{ j, d: at(cut, i) }] : []));
  const idle = bought.filter((b) => !first.ids.includes(b.j.id));
  // Both rules must be broken, and the plan must be the worst of the three. Work that becomes critical on the way to this length is no example of the first rule.
  if (idle.length === 0 || idle.some((b) => same.steps.some((s) => s.critical.some((p) => p.includes(b.j.id)))) || spent + penalty <= way.extra) return null;
  const long = pathsOf(now).filter((p) => p.t === real);
  return {
    prompt: {
      text: `${plan.who} plans to ${plan.job}. The project must be finished within **${days(target)}**. If it is late, the firm pays a fixed penalty of ${inr(penalty)}, however late it is. No other cost depends on time.\n\nThe site manager writes: “At normal speed, we need ${first.t} days. That is ${days(n)} too many. I have gone down the list of extra costs and bought the ${n} cheapest days: ${bought.map((b) => `${b.j.id} by ${days(b.d)}`).join(', ')}. Now we are in time.”\n\n(a) How long does the project really take with the plan of the manager, and what extra cost does it cause?\n(b) Explain the two rules that the manager has overlooked.\n(c) What would the length found in part (a) have cost at the least?\n(d) Find the cheapest way to finish within ${days(target)}.\n(e) Nothing has been ordered yet. Compare three choices: normal speed, the plan of the manager, and your plan of part (d). Which one do you recommend?`,
      tables: [crashTable(jobs)],
    },
    conventions: [SAME_EACH_DAY, FINISH_START, 'An end on the agreed day is in time.'],
    checkpoints: [
      timeCheck('real', 'Length with the plan of the manager (days)', real, 'Work out every path with the new times.'),
      rupeeCheck('spent', 'Extra cost of the plan of the manager', spent, 'Days bought, times the cost of a day.'),
      rupeeCheck('same', 'Least extra cost for this length', same.extra, 'Only critical activities, the cheapest way first.'),
      rupeeCheck('waste', 'What the manager spends too much for this length', spent - same.extra, 'Compare the two extra costs.', (o) => (o.spent ?? 0) - (o.same ?? 0)),
      rupeeCheck('right', `Least extra cost for ${days(target)}`, way.extra, 'Go on a day at a time, and look for new critical paths.'),
      rupeeCheck('gap', 'Difference between the cost of meeting the date and the penalty', Math.abs(penalty - way.extra), 'Which of the two is lower? This decides between your plan and normal speed.', (o) => Math.abs(penalty - (o.right ?? 0))),
    ],
    answer: [
      { text: '**(a) The plan of the manager**', tables: [pathTable(now, 'Paths with the plan of the manager')] },
      { text: `The project takes **${real} days**, and not ${target}. It is only ${days(won)} shorter than at normal speed.\nExtra cost: ${bought.map((b) => `${b.d} × ${inr(b.j.slope)}`).join(' + ')} = **${inr(spent)}**` },
      { text: `**(b) Two rules overlooked**\n- **Only critical activities count.** At normal speed, ${jobPath(first.ids)} is the critical path. ${listed(idle.map((b) => b.j.id))} ${idle.length === 1 ? 'does' : 'do'} not lie on it. Down to day ${real}, days bought there bring nothing.\n- **All long paths must get shorter.** The days bought on different paths do not add up. After the cuts, ${long.map((p) => jobPath(p.ids)).join(' and ')} still ${long.length === 1 ? 'takes' : 'take'} ${real} days. The paths have to be looked at again after each day.` },
      { text: `**(c) The same length at the least cost**\n${same.steps.map((s) => `- Down to day ${s.duration}: ${costOf(jobs, s.ids)}`).join('\n')}\nTogether **${inr(same.extra)}**. The manager would spend **${inr(spent - same.extra)}** more for the same length.` },
      { text: `**(d) The cheapest way to ${days(target)}**`, tables: [stepTable(way.steps, 'Days saved one after another')] },
      { text: `Extra cost: ${way.steps.map((s) => inr(s.cost)).join(' + ')} = **${inr(way.extra)}**` },
      {
        text: `**(e) Recommendation**\n${meet ? `Choose the **plan of part (d)**. It costs ${inr(way.extra)}, and the penalty would be ${inr(penalty)}. The firm saves **${inr(penalty - way.extra)}** and keeps its word.` : `Stay at **normal speed** and pay the penalty. The date can be met only for ${inr(way.extra)}, and the penalty is **${inr(way.extra - penalty)}** lower. The client should be told now. If its good will is worth more than this difference, the plan of part (d) is better.`} The plan of the manager is the worst of all: it pays for speed and for the penalty. A length in between is no better, as the penalty is fixed.`,
        tables: [{ caption: 'Three choices (₹)', head: ['Choice', 'Days', 'Extra cost', 'Penalty', 'Together'], rows: [['Normal speed', String(first.t), 'Nil', num(penalty), meet ? num(penalty) : `**${num(penalty)}**`], ['Plan of the manager', String(real), num(spent), num(penalty), num(spent + penalty)], ['Plan of part (d)', String(target), num(way.extra), 'Nil', meet ? `**${num(way.extra)}**` : num(way.extra)]] }],
      },
    ],
    guide: [
      step(1, `Every path worked out with the new times: ${real} days`),
      step(0.5, `Extra cost of ${inr(spent)}`),
      step(1, 'Both rules explained with the paths of this project'),
      step(1, `Least cost of ${inr(same.extra)} for the same length`),
      step(1, 'Steps to the date, with every critical path cut'),
      step(1, `Least extra cost of ${inr(way.extra)} for ${days(target)}`),
      step(1, 'Three choices compared, with the penalty where it is due'),
      step(0.5, `Recommendation: ${meet ? 'the plan of part (d)' : 'normal speed'}`),
    ],
    watch: [
      'The cheapest days of the table are not the cheapest days of the project.',
      'Two days bought on two paths side by side shorten the project by one day at the most.',
      'A fixed penalty is saved in full or not at all.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const jobs = jobsIn(s);
  const t = s.prompt.text;
  const [target, penalty] = [grab(s, /within \*\*(\d+) days/), grab(s, /penalty of ₹ ?([\d,]+)/)];
  const cuts = Object.fromEntries([...(/cheapest days: (.+?)\. Now/.exec(t)?.[1] ?? '').matchAll(/([A-F]) by (\d+)/g)].map((m) => [m[1] as string, Number(m[2])]));
  const real = at(pathsOf(jobs.map((j) => ({ ...j, time: j.time - (cuts[j.id] ?? 0) }))), 0).t;
  const right = leastTo(jobs, target);
  return real > target && agrees(s, { real, spent: sum(Object.entries(cuts).map(([id, d]) => d * slopeOf(jobs, id))), same: leastTo(jobs, real), waste: sum(Object.entries(cuts).map(([id, d]) => d * slopeOf(jobs, id))) - leastTo(jobs, real), right, gap: Math.abs(right - penalty) });
}
export const rushUnit = unitsFor('N12')(3, 'The cheapest days of the table', 'A plan that buys days in the wrong places: its true length and cost, the rules it breaks, the cheapest way to the date, and what to recommend', { build: drawUntil(build, 3000), verify });
