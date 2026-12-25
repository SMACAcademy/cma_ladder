/** N11.d1, a whole question: three chains of uncertain work, one of them steady, one wide and one short, and three dates with a price each. */
import { chanceBy, pathRisks, zOf } from '@/engine/operations/pertRisk';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { FORMULA, HALF, at, chain, chanceCheck, chanceLine, drawUntil, estimatesWorked, four, jobPath, normalTable, ownChance, pct, pertTable, pickPlan, plainCheck, printedChance, readPert, root, rupeeCheck, span, unclear } from './N11.kit';
import { agrees, inr, num, step, unitsFor } from './kit';

const weeks = (n: number) => span(n, 'weeks');
const STEADY = [[1, 1, 1, 1], [2, 2, 2, 2], [2, 2, 2, 2]] as const;
const WIDE = [[3, 4], [2, 4, 4], [2, 4, 4], [3, 6, 6], [2, 3, 6], [4, 4, 4, 4]] as const;

function build(rng: Rng): DeskSheet | null {
  const [sa, sb] = [rng.pick(STEADY), rng.shuffle(rng.pick(WIDE))];
  if (sa.length + sb.length > 7) return null;
  const [da, db] = [root(sa), root(sb)];
  const a = chain(rng, rng.shuffle(sa).map((s) => [rng.int(6, 12), s] as const));
  const lengthA = a.reduce((x, j) => x + j.time, 0);
  const lengthB = lengthA - rng.int(2, 5);
  const parts = sb.map((s) => s + rng.int(3, 6));
  parts[0] = lengthB - parts.slice(1).reduce((x, t) => x + t, 0);
  if (at(parts, 0) < at(sb, 0) + 3 || at(parts, 0) > 18) return null;
  const b = chain(rng, sb.map((s, i) => [at(parts, i), s] as const), a.length);
  const start = lengthA + rng.int(1, 3);
  // The third chain is a single activity, four or more of its deviations away from the first date.
  const c = chain(rng, [[start - rng.int(8, 11), 2]], a.length + b.length);
  const jobs = [...a, ...b, ...c];
  if (jobs.some((j) => j.optimistic < 1)) return null;
  const risks = pathRisks(jobs);
  const [first, second, third] = [at(risks, 0), at(risks, 1), at(risks, 2)];
  const dates = [start, start + rng.int(2, 3), start + rng.int(5, 7)];
  const one = dates.map((d) => chanceBy(d, first.mean, da));
  const two = dates.map((d) => chanceBy(d, second.mean, db));
  const both = dates.map((_, i) => Math.round(at(one, i) * at(two, i) * 1e4) / 1e4);
  if ([at(one, 0), at(two, 0), at(both, 0)].some((x) => unclear(pct(x))) || zOf(at(dates, 0), third.mean, 2) < 4 || zOf(at(dates, 2), first.mean, da) > 3 || at(one, 0) - at(two, 0) < 0.04) return null;
  if (Math.abs(Math.round(pct(at(one, 0))) * pct(at(two, 0)) / 100 - Math.round(pct(at(both, 0)))) > 0.49) return null;
  const penalty = rng.step(1000000, 4000000, 200000);
  const top = rng.step(6000000, 9000000, 500000);
  const prices = [top, top - rng.step(100000, 700000, 50000)];
  prices.push(at(prices, 1) - rng.step(100000, 900000, 50000));
  const net = dates.map((_, i) => Math.round(at(prices, i) - (1 - at(both, i)) * penalty));
  const best = net.indexOf(Math.max(...net));
  const gap = [...net].sort((x, y) => y - x);
  if (at(gap, 0) - at(gap, 1) < 20000 || (best !== 1 && rng.bool(0.3))) return null;
  // By the usual rule, another date would look best in some cases; this is worth a sentence.
  const usual = dates.map((_, i) => at(prices, i) - (1 - at(one, i)) * penalty);
  const lured = usual.indexOf(Math.max(...usual));
  const plan = pickPlan(rng);
  const [np, nq, nr] = [first, second, third].map((r) => jobPath(r.path)) as [string, string, string];
  const sum = (xs: readonly number[]) => xs.join(' + ');
  const times = (ids: readonly string[]) => sum(ids.map((id) => at(jobs.filter((j) => j.id === id), 0).time));
  const vars = (ids: readonly string[]) => sum(ids.map((id) => { const j = at(jobs.filter((x) => x.id === id), 0); return ((j.pessimistic - j.optimistic) / 6) ** 2; }));
  return {
    prompt: {
      text: `${plan.who} is to ${plan.job}. The work goes on in three chains that share no activity and all begin at once. The project is finished when all three are. The first table shows three estimates for each activity, in weeks.\n\n(a) Find the expected length and the standard deviation of each path. Which path is critical?\n(b) How likely is the project to be finished within ${weeks(at(dates, 0))}, if only the critical path is looked at?\n(c) How likely is it if the second longest path is taken into account too? Show that the third path can be left out.\n(d) Which path is the greater danger to this date, and why?\n(e) The client offers a choice of three dates, each with its price:\n${dates.map((d, i) => `- within ${weeks(d)}: ${inr(at(prices, i))}`).join('\n')}\nIf the firm misses the date it has chosen, it pays a fixed penalty of ${inr(penalty)}. Which date should it choose, if both long paths are taken into account?\n(f) Name two things that these figures take for granted.`,
      tables: [pertTable(jobs), normalTable(rng, [...dates.map((d) => zOf(d, first.mean, da)), ...dates.map((d) => zOf(d, second.mean, db))])],
    },
    conventions: [FORMULA, HALF, 'The length of each path follows a normal curve, and no activity depends on another in how long it takes.', 'In part (b), only the critical path and its variance are used. In parts (c) and (e), chances of the two paths are multiplied, and the product is rounded to four decimal places.', 'The cost of the work is the same for all three dates. The firm goes by expected amounts.'],
    checkpoints: [
      plainCheck('first', `Expected length of ${np}, in weeks`, first.mean, 'Add the expected times of its activities.'),
      plainCheck('second', `Expected length of ${nq}, in weeks`, second.mean, 'Add the expected times of its activities.'),
      plainCheck('spread', `Standard deviation of ${nq}, in weeks`, db, 'Add the variances, and take the root of the sum.'),
      chanceCheck('one', `Chance of ${np} within ${weeks(at(dates, 0))}`, pct(at(one, 0)), 'One half, and the area of the table on top.', ownChance(at(dates, 0), da, 'first')),
      chanceCheck('both', `Chance of both long paths within ${weeks(at(dates, 0))}`, pct(at(both, 0)), 'Multiply the chances of the two paths.', (own) => ((own.one ?? 0) * pct(at(two, 0))) / 100),
      rupeeCheck('best', 'Expected receipt at the best date: price less expected penalty', at(net, best), 'For each date: price, less penalty times the chance of being late.'),
    ],
    answer: [
      { text: '**(a) The three paths**', tables: [estimatesWorked(jobs, 'weeks')] },
      { text: `${np}: length ${times(first.path)} = **${first.mean}**, variance ${vars(first.path)} = ${first.variance}, standard deviation **${da}**.\n${nq}: length ${times(second.path)} = **${second.mean}**, variance ${vars(second.path)} = ${second.variance}, standard deviation **${db}**.\n${nr}: length ${third.mean}, standard deviation 2.\n${np} is critical, as its expected length is the highest.` },
      { text: `**(b) The critical path alone**\n${np}: ${chanceLine(at(dates, 0), first.mean, da)}, or about **${Math.round(pct(at(one, 0)))}%**.` },
      { text: `**(c) The second path as well**\n${nq}: ${chanceLine(at(dates, 0), second.mean, db)}.\nBoth: ${four(at(one, 0))} × ${four(at(two, 0))} = ${four(at(both, 0))}, or about **${Math.round(pct(at(both, 0)))}%**.\n${nr} has z = (${at(dates, 0)} − ${third.mean}) ÷ 2 = ${(at(dates, 0) - third.mean) / 2}. Beyond z = 3, the chance to be late is nearly zero. Its factor is close to 1 and changes nothing.` },
      { text: `**(d) The greater danger**\n${nq}, though it is ${weeks(first.mean - second.mean)} shorter. It strays ${db} weeks against ${da}. The date lies only ${zOf(at(dates, 0), second.mean, db)} of its standard deviations after its expected end, against ${zOf(at(dates, 0), first.mean, da)} on ${np}.` },
      {
        text: `**(e) Three dates and their prices**\n${dates.slice(1).map((d) => `Within ${d} weeks:\n- ${np}: ${chanceLine(d, first.mean, da)}\n- ${nq}: ${chanceLine(d, second.mean, db)}`).join('\n')}\nThe firm should choose **${weeks(at(dates, best))}**. After the expected penalty, **${inr(at(net, best))}** is left. ${best === 0 ? 'The higher price is worth the greater risk.' : best === 1 ? 'The first date is missed too often, and the last one gives away more of the price than it saves in penalty.' : 'The lower price is made up for by the smaller risk.'}${lured !== best ? ` By the critical path alone, ${weeks(at(dates, lured))} would have looked better. That figure is too hopeful.` : ''}`,
        tables: [{ caption: 'Price less expected penalty (₹)', head: ['Weeks', 'Both in time', 'Late', 'Price', 'Expected penalty', 'Left'], rows: dates.map((d, i) => [String(d), four(at(both, i)), four(1 - at(both, i)), num(at(prices, i)), num(at(prices, i) - at(net, i)), i === best ? `**${num(at(net, i))}**` : num(at(net, i))]) }],
      },
      { text: '**(f) Taken for granted**\n- The estimates are honest. The formulas cannot put wrong ones right.\n- No common cause delays several activities. Otherwise the true spread is larger, and the chances of the paths may not be multiplied.\n- The length of a path follows a normal curve. With so few activities, this is only roughly so.' },
    ],
    guide: [
      step(1, 'Expected times and variances of all activities'),
      step(1, `Lengths of ${first.mean} and ${second.mean} weeks, with standard deviations of ${da} and ${db}`),
      step(0.5, `About ${Math.round(pct(at(one, 0)))}% by the critical path alone`),
      step(1, `About ${Math.round(pct(at(both, 0)))}% with both paths, by multiplying`),
      step(0.5, 'Third path left out, with a reason'),
      step(0.5, `${nq} named as the greater danger, because of its spread`),
      step(1, 'Chances of both paths for the other two dates'),
      step(1, `Prices less expected penalties compared, and ${weeks(at(dates, best))} chosen`),
      step(0.5, 'Two assumptions, each in a sentence'),
    ],
    watch: [
      'Add variances along a path only. The variances of paths side by side are never added.',
      'For “both in time”, multiply. Do not take the average of the chances.',
      'The date with the highest price is not always the best one, and neither is the safest one.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const jobs = readPert({ prompt: s.prompt });
  const chains: { m: number; v: number }[] = [];
  for (const j of jobs) {
    if (j.after.length === 0) chains.push({ m: 0, v: 0 });
    const c = at(chains, chains.length - 1);
    c.m += (j.optimistic + 4 * j.likely + j.pessimistic) / 6;
    c.v += (j.pessimistic - j.optimistic) ** 2 / 36;
  }
  const [a, b] = [...chains].sort((x, y) => y.m - x.m) as [{ m: number; v: number }, { m: number; v: number }];
  const offers = [...s.prompt.text.matchAll(/- within (\d+) weeks: ₹ ([\d,]+)/g)].map((m) => ({ d: Number(m[1]), p: Number((m[2] as string).replace(/,/g, '')) }));
  const fine = Number((/fixed penalty of ₹ ([\d,]+)/.exec(s.prompt.text)?.[1] ?? '').replace(/,/g, ''));
  const c = offers.map((o) => ({ one: printedChance(s, o.d, a.m, Math.sqrt(a.v)), two: printedChance(s, o.d, b.m, Math.sqrt(b.v)) }));
  const left = offers.map((o, i) => o.p - fine * (1 - Math.round(at(c, i).one * at(c, i).two * 1e4) / 1e4));
  return agrees(s, { first: a.m, second: b.m, spread: Math.sqrt(b.v), one: Math.round(100 * at(c, 0).one), both: Math.round(100 * at(c, 0).one * at(c, 0).two), best: Math.round(Math.max(...left)) });
}
export const datesUnit = unitsFor('N11')(1, 'Two long paths and three dates', 'Lengths and spreads of three paths, the chance with one path and with two, the greater danger, and the best of three dates with a price each', { build: drawUntil(build, 200), verify });
