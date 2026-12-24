/** N11.d4: a project with uncertain times, half done. What is finished has no spread any more; the critical path may have changed; a later date is for sale. */
import { expectedTime, variance } from '@/engine/operations/pert';
import { chanceBy, pathRisks, zOf } from '@/engine/operations/pertRisk';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { FORMULA, HALF, ROUND, at, chain, chanceCheck, chanceLine, drawUntil, estimatesWorked, four, jobPath, money, normalTable, pct, pertTable, pickPlan, plainCheck, printedChance, readPert, root, rupeeCheck, span, steady, two, unclear, type PertJob } from './N11.kit';
import { agrees, inr, step, unitsFor } from './kit';

const weeks = (n: number) => span(n, 'weeks');
const sum = (xs: readonly number[]) => xs.reduce((a, x) => a + x, 0);

function build(rng: Rng): DeskSheet | null {
  const sd = () => rng.pick([1, 2, 2, 3, 4]);
  const draw = (id: string, after: string[], time: number, s: number): PertJob => ({ ...at(chain(rng, [[time, s]]), 0), id, after });
  const jobs = [
    draw('A', [], rng.int(5, 9), sd()), draw('B', ['A'], rng.int(6, 12), sd()), draw('C', ['B'], rng.int(7, 13), sd()),
    draw('D', ['A'], rng.int(9, 15), sd()), draw('E', ['D'], rng.int(5, 10), sd()), draw('F', ['C', 'E'], rng.int(5, 9), sd()),
  ];
  const [A, B, C, , E, F] = jobs as [PertJob, PertJob, PertJob, PertJob, PertJob, PertJob];
  if (jobs.some((j) => j.optimistic < 1)) return null;
  const [first, second] = pathRisks(jobs) as [ReturnType<typeof pathRisks>[number], ReturnType<typeof pathRisks>[number]];
  if (first.mean - second.mean < 2) return null;
  // The review: A and B are finished, D is under way.
  const [doneA, doneB] = [A.time + rng.int(-1, 2), B.time + rng.int(-2, 3)];
  if (doneA < A.optimistic || doneA > A.pessimistic || doneB < B.optimistic || doneB > B.pessimistic) return null;
  const today = doneA + doneB;
  const rest = draw('D', [], rng.int(4, 10), rng.pick([1, 2, 2, 3]));
  if (rest.optimistic < 1 || doneB + rest.time < 6) return null;
  const open = [[C, F], [rest, E, F]] as const;
  const ends = open.map((p) => today + sum(p.map((j) => j.time)));
  const sds = open.map((p) => root(p.map((j) => Math.sqrt(variance(j)))));
  const now = at(ends, 0) > at(ends, 1) ? 0 : 1;
  const [end, spread] = [at(ends, now), at(sds, now)];
  const other = at(ends, 1 - now);
  const date = first.mean + rng.int(1, 4);
  const later = rng.int(2, 4);
  if (end - other < 2 || end === first.mean || end === date || end === date + later) return null;
  if (!steady(date, first.mean, first.sd) || !steady(date, end, spread) || !steady(date + later, end, spread)) return null;
  if ((date - other) / at(sds, 1 - now) < (date - end) / spread) return null;
  const chances = [chanceBy(date, first.mean, first.sd), chanceBy(date, end, spread), chanceBy(date + later, end, spread)] as const;
  if (chances.some((x) => unclear(pct(x)) || x > 0.985 || x < 0.05) || Math.abs(chances[1] - chances[0]) < 0.05) return null;
  const penalty = rng.step(1500000, 5000000, 500000);
  const fines = chances.map((x) => money((1 - x) * penalty));
  const saved = at(fines, 1) - at(fines, 2);
  const fee = Math.round((saved * rng.pick([0.5, 0.6, 0.7, 0.8, 1.2, 1.3, 1.5, 1.7])) / 10000) * 10000;
  if (Math.abs(saved - fee) < 15000 || fee < 50000) return null;
  const take = saved > fee;
  const exact = end + 1.645 * spread;
  if (Math.abs(exact - Math.round(exact)) < 0.06) return null;
  const promise = Math.ceil(exact);
  const plan = pickPlan(rng);
  const wasPath = jobPath(first.path);
  const nowPath = now === 0 ? 'C – F' : 'the rest of D, then E and F';
  const same = first.path.includes('B') === (now === 0);
  const openJobs = at(open, now);
  return {
    prompt: {
      text: `${plan.who} is to ${plan.job}. The table shows the three estimates made at the start, in weeks. The client was promised the end within **${date} weeks**. If the firm misses this date, it pays a fixed penalty of ${inr(penalty)}.\n\nToday is the end of **week ${today}**. The head of the project reports:\n- A took ${weeks(doneA)}, and then B took ${weeks(doneB)}. Both are finished.\n- D began right after A and is still under way. From today on, it needs ${weeks(rest.optimistic)} at best, ${rest.likely} most likely and ${rest.pessimistic} at worst.\n- C can begin now. The estimates for C, E and F still hold.\n- “The chance to be in time is the same as at the start, as the date has not changed.”\n\n(a) Which path was critical at the start, and how likely was the project then to be in time?\n(b) Which path is critical now? Find the new expected end and its standard deviation.\n(c) How likely is the project to be in time, as seen today? What is wrong with the last sentence of the report?\n(d) Which end, in whole weeks from the start, could the firm promise today with a chance of at least 95%?\n(e) For ${inr(fee)}, the client would move the date by ${weeks(later)}. The penalty would stay the same. Should the firm accept?`,
      tables: [pertTable(jobs), normalTable(rng, [zOf(date, first.mean, first.sd), zOf(date, end, spread), zOf(date + later, end, spread)])],
    },
    conventions: [FORMULA, HALF, 'Only the critical path is looked at, with its own variance.', 'The length of a path follows a normal curve. No activity depends on another in how long it takes.', '95% of a normal curve lies below z = 1.645, and 95% lies within z = 1.96 on both sides of the middle.', ROUND, 'The firm goes by the expected penalty.'],
    checkpoints: [
      plainCheck('start', 'Expected length at the start, in weeks', first.mean, 'Add the expected times along the longest path.'),
      chanceCheck('was', 'Chance to be in time, as seen at the start', pct(at(chances, 0)), 'All activities of the critical path add to the variance.', (own) => { const m = own.start ?? 0; return m === date ? 50 : 100 * chanceBy(date, m, first.sd); }),
      plainCheck('end', 'Expected end as seen today, in weeks from the start', end, 'Begin with the weeks that have passed. Compare the two ways that are left.'),
      chanceCheck('now', 'Chance to be in time, as seen today', pct(at(chances, 1)), 'Which activities can still stray?', (own) => { const m = own.end ?? 0; return m === date ? 50 : 100 * chanceBy(date, m, spread); }),
      plainCheck('promise', 'End to promise with 95%, in whole weeks from the start', promise, 'One side only, and round up.', (own) => Math.ceil((own.end ?? 0) + 1.645 * spread)),
      rupeeCheck('saved', 'Fall in the expected penalty if the date is moved', saved, 'Penalty times the change in the chance to be late.'),
    ],
    answer: [
      { text: '**(a) At the start**', tables: [estimatesWorked(jobs, 'weeks')] },
      { text: `${wasPath}: ${first.path.map((id) => at(jobs.filter((j) => j.id === id), 0).time).join(' + ')} = **${first.mean}** weeks, against ${second.mean} on ${jobPath(second.path)}.\nVariance: ${first.path.map((id) => variance(at(jobs.filter((j) => j.id === id), 0))).join(' + ')} = ${first.variance}. Standard deviation: √${first.variance} = ${two(first.sd)}.\n${chanceLine(date, first.mean, first.sd)}, or about **${Math.round(pct(at(chances, 0)))}%**.` },
      { text: `**(b) Today**\nRest of D: (${rest.optimistic} + 4 × ${rest.likely} + ${rest.pessimistic}) ÷ 6 = ${expectedTime(rest)} weeks, standard deviation (${rest.pessimistic} − ${rest.optimistic}) ÷ 6 = ${Math.sqrt(variance(rest))}.\n- C, then F: ${today} + ${C.time} + ${F.time} = ${at(ends, 0)}\n- Rest of D, then E and F: ${today} + ${rest.time} + ${E.time} + ${F.time} = ${at(ends, 1)}\nCritical now: **${nowPath}**. ${same ? 'It belongs to the same path as at the start.' : `The critical path has changed. At the start, it was ${wasPath}.`}\nExpected end: **week ${end}**. Only open work can stray. Variance: ${openJobs.map((j) => variance(j)).join(' + ')} = ${two(spread * spread)}. Standard deviation: √${two(spread * spread)} = **${two(spread)}** weeks.` },
      { text: `**(c) The chance as seen today**\n${chanceLine(date, end, spread)}, or about **${Math.round(pct(at(chances, 1)))}%**, against ${Math.round(pct(at(chances, 0)))}% at the start.\nThe sentence is wrong. The date is the same, but the expected end has moved from week ${first.mean} to week ${end}. ${Math.abs(spread - first.sd) < 0.005 ? `The spread is ${two(spread)} weeks as before` : `The spread has ${spread < first.sd ? 'fallen' : 'risen'} from ${two(first.sd)} to ${two(spread)} weeks`}. Finished work can stray no more, and the open work is judged anew${spread < first.sd ? '' : same ? ', with a less certain rest of D' : ', on another path than before'}.` },
      { text: `**(d) A promise with 95%**\n${end} + 1.645 × ${two(spread)} = ${two(end + 1.645 * Number(two(spread)))}. In whole weeks: **week ${promise}**.` },
      { text: `**(e) A later date**\nWithin ${date + later} weeks: ${chanceLine(date + later, end, spread)}.\nExpected penalty now: (1 − ${four(at(chances, 1))}) × ${inr(penalty)} = ${inr(at(fines, 1))}\nWith the later date: (1 − ${four(at(chances, 2))}) × ${inr(penalty)} = ${inr(at(fines, 2))}\nThe later date saves **${inr(saved)}** on average and costs ${inr(fee)}.\n${take ? `The firm should **accept**. It is better off by ${inr(saved - fee)} on average. Some risk is left, so the open work still needs care.` : `The firm should **not accept** at this price. It would lose ${inr(fee - saved)} on average. Up to ${inr(saved)}, the later date would be worth its price.`}` },
    ],
    guide: [
      step(1, `At the start: ${wasPath} with ${first.mean} weeks, and a chance of about ${Math.round(pct(at(chances, 0)))}%`),
      step(1, `Both open ways compared from week ${today} on, with the end in week ${end}`),
      step(1, 'Variance of open activities only'),
      step(1, `Chance of about ${Math.round(pct(at(chances, 1)))}% as seen today`),
      step(0.5, 'The wrong sentence corrected'),
      step(1, `z of 1.645 for one side, and week ${promise}`),
      step(1, `Fall in the expected penalty of ${inr(saved)}`),
      step(0.5, `Decision: ${take ? 'accept' : 'do not accept'}`),
    ],
    watch: [
      'Finished work adds its real time to the end, and nothing to the variance.',
      'The path that was critical at the start need not be critical today.',
      'For D, use the new estimates of what is left, and not the ones from the start.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const jobs = readPert({ prompt: s.prompt });
  const e = (o: number, m: number, p: number) => ({ m: (o + 4 * m + p) / 6, v: ((p - o) / 6) ** 2 });
  const by = Object.fromEntries(jobs.map((j) => [j.id, e(j.optimistic, j.likely, j.pessimistic)]));
  const t = s.prompt.text;
  const n = (r: RegExp) => Number((r.exec(t)?.[1] ?? '').replace(/,/g, ''));
  const [date, today, later, fine] = [n(/within \*\*(\d+) weeks/), n(/week (\d+)\*\*/), n(/move the date by (\d+)/), n(/fixed penalty of ₹ ([\d,]+)/)] as [number, number, number, number];
  const d = /needs (\d+) weeks? at best, (\d+) most likely and (\d+) at worst/.exec(t);
  by.R = e(Number(d?.[1]), Number(d?.[2]), Number(d?.[3]));
  const way = (from: number, ids: string) => ({ m: from + sum([...ids].map((i) => by[i]?.m ?? NaN)), sd: Number(two(Math.sqrt(sum([...ids].map((i) => by[i]?.v ?? NaN))))) });
  const longer = (x: string, y: string, from: number) => { const [p, q] = [way(from, x), way(from, y)]; return p.m > q.m ? p : q; };
  const was = longer('ABCF', 'ADEF', 0);
  const now = longer('CF', 'REF', today);
  const [c0, c1, c2] = [printedChance(s, date, was.m, was.sd), printedChance(s, date, now.m, now.sd), printedChance(s, date + later, now.m, now.sd)];
  return agrees(s, { start: was.m, was: Math.round(100 * c0), end: now.m, now: Math.round(100 * c1), promise: Math.ceil(now.m + 1.645 * now.sd), saved: Math.round(fine * (1 - c1)) - Math.round(fine * (1 - c2)) });
}
export const reviewUnit = unitsFor('N11')(4, 'Half done: what is the chance now?', 'A project brought up to date: the critical path of today, the chance seen from today, a safe promise, and a later date for a price', { build: drawUntil(build, 1500), verify });
