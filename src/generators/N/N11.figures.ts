/**
 * N11 figure templates: estimates worked back, spreads of whole paths, chances for early, late and joint dates, a project
 * half done, bids and promises, and what a date is worth in rupees. Each `check` reads the printed figures again.
 */
import { table } from '@/content/rich';
import { toDecimals } from '@/engine/math/round';
import { expectedTime } from '@/engine/operations/pert';
import { chanceBy, dateFor, extremes, pathRisks, zOf } from '@/engine/operations/pertRisk';
import type { Template } from '../api';
import { PERCENT, RUPEES, amounts, computedTextTemplate, err, figureTemplate, grab, rupees, sum } from '../C/costing.shared';
import {
  CURVE, FORMULA, HALF, LEVELS, ONE_PATH, PLAIN, SINGLE, again, area, areaTable, at, distinct, drawDistance, estimateFor, four, jobPath, levelText, lines, oneOf, pct, pertTable, pickPlan, readArea,
  readPert, sidesTable, span, twoMarks, sds, zText, type Level, type PertJob, type TimeUnit,
} from './N11.shared';
import type { McqQuestion } from '@/content/types';

/** Work of this kind takes weeks and not days. */
const WEEKS = 'weeks' as TimeUnit;
const root = (xs: readonly number[]) => Math.sqrt(sum(xs.map((x) => x * x)));
const share = (p: number) => `${toDecimals(p, 2)}%`;
/** The chance of a date from the area printed in the question. */
const chanceFrom = (q: McqQuestion, date: number, mean: number, sd: number): number => {
  const z = zOf(date, mean, sd);
  return z === 0 ? 0.5 : 0.5 + Math.sign(z) * readArea(q, Math.abs(z));
};
const LEVEL_OF = (q: McqQuestion): Level => LEVELS.find((l) => q.conventions.some((c) => c.includes(`, ${l.chance}% lies below`))) as Level;

// ---------------------------------------------------------------- c1: estimates

const backwards = figureTemplate({
  id: 'N11.extreme-estimate-worked-back',
  conceptId: 'c1',
  difficulty: 'medium',
  format: PLAIN,
  build(rng) {
    const u = WEEKS;
    const [te, sd] = [rng.int(8, 30), rng.int(1, 4)];
    const e = estimateFor(rng, te, sd);
    if (e.optimistic < 1 || e.pessimistic - e.likely === e.likely - e.optimistic) return null;
    const late = rng.bool(0.6);
    const answer = late ? e.pessimistic : e.optimistic;
    const other = late ? e.optimistic : e.pessimistic;
    const s = late ? 1 : -1;
    const plan = pickPlan(rng);
    const name = late ? 'pessimistic' : 'optimistic';
    const total = 6 * te - 4 * e.likely;
    return {
      text: `${plan.who} is to ${plan.job}. The sheet with the estimates of one activity is torn. It still shows the most likely time of ${span(e.likely, u)}, the expected time of ${span(te, u)} and the standard deviation of ${span(sd, u)}. What was the **${name}** estimate, in ${u}?`,
      conventions: [FORMULA],
      hints: ['The two extremes have a known sum and a known difference.'],
      working: [
        { title: 'Sum of the extremes', text: `6 × ${te} − 4 × ${e.likely} = ${total}` },
        { title: 'Difference of the extremes', text: `6 × ${sd} = ${6 * sd}` },
        { title: `${late ? 'Pessimistic' : 'Optimistic'} estimate`, text: `(${total} ${late ? '+' : '−'} ${6 * sd}) ÷ 2 = ${answer}` },
      ],
      explanation: `The expected time gives the sum of the two extremes, and the standard deviation their distance. The other extreme is ${other}.`,
      answer,
      errors: [
        err(te + s * 3 * sd, 'Went three standard deviations from the expected time.', 'The extremes lie 6 standard deviations apart, but not equally far from the expected time when the curve leans.', true),
        err(e.likely + s * 3 * sd, 'Went three standard deviations from the most likely time.', 'That holds only if both extremes are equally far from it.'),
        err(other, `Gave the ${late ? 'optimistic' : 'pessimistic'} estimate.`, 'Read once more which end is asked for.'),
        err(total / 2, 'Halved the sum and left out the difference.', 'That is the middle between the two extremes.'),
        err((total + s * 3 * sd) / 2, 'Took three standard deviations for the whole distance.', 'From one extreme to the other there are six.'),
      ],
    };
  },
  check(q) {
    const [m, te, sd] = [grab(q, /most likely time of (\d+)/), grab(q, /expected time of (\d+)/), grab(q, /deviation of (\d+)/)];
    const x = extremes(m, te, sd);
    return /\*\*pess/.test(q.prompt.text) ? x.pessimistic : x.optimistic;
  },
});

// ---------------------------------------------------------------- c2: the critical path and its spread

const manyAlike = figureTemplate({
  id: 'N11.spread-of-many-equal-steps',
  conceptId: 'c2',
  difficulty: 'easy',
  format: PLAIN,
  build(rng) {
    const u = WEEKS;
    const n = rng.pick([4, 9, 16, 25]);
    const [sd, te] = [rng.int(1, 5), rng.int(9, 24)];
    const e = estimateFor(rng, te, sd);
    if (e.optimistic < 1) return null;
    const answer = Math.sqrt(n) * sd;
    const plan = pickPlan(rng);
    return {
      text: `${plan.who} is to ${plan.job}. The critical path has ${n} activities. Each of them has the estimates ${e.optimistic}, ${e.likely} and ${e.pessimistic} ${u}. What is the standard deviation of the length of this path, in ${u}?`,
      conventions: [FORMULA, 'The estimates are given as optimistic, most likely and pessimistic. The times of the activities do not depend on each other.'],
      hints: ['What may be added along a path?'],
      working: [{ title: 'One activity', text: `Standard deviation (${e.pessimistic} − ${e.optimistic}) ÷ 6 = ${sd}, variance ${sd * sd}` }, { title: 'Path', text: `Variance ${n} × ${sd * sd} = ${n * sd * sd}` }, { title: 'Root', text: `√${n * sd * sd} = ${answer}` }],
      explanation: `The variances are added, and the root comes last. So ${n} equal steps stray only ${Math.sqrt(n)} times as far as one of them.`,
      answer,
      errors: [
        err(n * sd, 'Added the standard deviations.', 'Slow and fast steps partly make up for each other. Only variances may be added.', true),
        err(n * sd * sd, 'Gave the variance.', 'The standard deviation is its root.'),
        err(sd, 'Gave the figure of one activity.', 'A path of several uncertain steps strays further than one step.'),
        err(Math.sqrt(n), 'Took the root of the number only.', 'It must be multiplied by the standard deviation of one step.'),
        err(6 * Math.sqrt(n) * sd / 3, 'Divided the distance of the extremes by 3.', 'Between the extremes lie six standard deviations.'),
      ],
    };
  },
  check(q) {
    const [, n, o, , p] = /path has (\d+) activities.*estimates (\d+), (\d+) and (\d+)/.exec(q.prompt.text)?.map(Number) ?? [];
    return root(Array.from({ length: n as number }, () => ((p as number) - (o as number)) / 6));
  },
});

const ROOTS: readonly (readonly number[])[] = [[1, 2, 2], [2, 4, 4], [2, 3, 6], [1, 4, 8], [4, 4, 7], [2, 6, 9], [1, 1, 3, 5], [2, 4, 5, 6], [1, 2, 2, 4], [2, 2, 3, 8], [1, 3, 5, 1], [4, 5, 20], [3, 4, 12]];
const roomForOne = figureTemplate({
  id: 'N11.spread-left-for-one-activity',
  conceptId: 'c2',
  difficulty: 'medium',
  format: PLAIN,
  build(rng) {
    const u = WEEKS;
    const xs = rng.shuffle(rng.pick(ROOTS));
    const whole = root(xs);
    const [last, ...rest] = xs as [number, ...number[]];
    if (last < 2 || !Number.isInteger(whole)) return null;
    const squares = sum(rest.map((x) => x * x));
    const plan = pickPlan(rng);
    return {
      text: `${plan.who} is to ${plan.job}. The length of the critical path may have a standard deviation of ${span(whole, u)} at the most. Its activities are ${rest.map((_, i) => 'ABCD'.charAt(i)).join(', ')} and ${'ABCD'.charAt(rest.length)}. The table shows what is known. How large may the standard deviation of **${'ABCD'.charAt(rest.length)}** be at the most, in ${u}?`,
      tables: [table(['Activity', `Standard deviation (${u})`], rest.map((x, i) => ['ABCD'.charAt(i), String(x)]))],
      conventions: [ONE_PATH, 'The times of the activities do not depend on each other.'],
      hints: ['Turn all figures into variances first.'],
      working: [{ title: 'Variance allowed', text: `${whole}² = ${whole * whole}` }, { title: 'Used by the others', text: `${rest.map((x) => `${x}²`).join(' + ')} = ${squares}` }, { title: 'Left', text: `${whole * whole} − ${squares} = ${last * last}; its root is ${last}` }],
      explanation: `The variances of a path add up. What the others leave of the variance is ${last * last}, so the standard deviation may be ${last}.`,
      answer: last,
      errors: [
        err(last * last, 'Gave the variance.', 'The standard deviation is its root.', true),
        err(whole - sum(rest), 'Took the standard deviations off each other.', 'Only variances may be added or taken off.'),
        err(whole - Math.sqrt(squares), 'Took the root too early.', 'Take the variances off each other, and the root last.'),
        err(root([whole, ...rest]), 'Added where a part had to be taken off.', 'The figure given is that of the whole path.'),
        err(whole / Math.sqrt(xs.length), 'Shared the spread out equally.', 'The table shows how much of it the others use.'),
        err(whole - Math.max(...rest), 'Looked at the largest of the others only.', 'All activities of the path count.'),
      ],
    };
  },
  check: (q) => Math.sqrt(grab(q, /deviation of (\d+)/) ** 2 - sum((q.prompt.tables?.[0]?.rows ?? []).map((r) => Number(r[1]) ** 2))),
});

const twoChains = (rng: Parameters<typeof pickPlan>[0]): PertJob[] => {
  const n = rng.pick([2, 3]);
  return Array.from({ length: n + rng.pick([2, 3]) }, (_, i) => {
    const e = estimateFor(rng, rng.int(7, 18), rng.int(1, 4));
    return { id: 'ABCDEF'.charAt(i), after: i === 0 || i === n ? [] : ['ABCDEF'.charAt(i - 1)], time: expectedTime(e), ...e };
  });
};
const likelyLies = figureTemplate({
  id: 'N11.path-that-is-longest-on-average',
  conceptId: 'c2',
  difficulty: 'medium',
  format: PLAIN,
  build(rng) {
    const u = WEEKS;
    const x = again(rng, (r) => {
      const jobs = twoChains(r);
      if (jobs.some((j) => j.optimistic < 1)) return null;
      const [a, b] = pathRisks(jobs) as [ReturnType<typeof pathRisks>[number], ReturnType<typeof pathRisks>[number]];
      const likely = (p: readonly string[]) => sum(p.map((id) => (jobs.find((j) => j.id === id) as PertJob).likely));
      return a.mean - b.mean >= 1 && likely(b.path) > likely(a.path) ? { jobs, a, b, la: likely(a.path), lb: likely(b.path) } : null;
    }, 300);
    if (!x) return null;
    const { jobs, a, b, la, lb } = x;
    const plan = pickPlan(rng);
    return {
      text: `${plan.who} is to ${plan.job}. Two chains of work go on side by side, and the project ends with the later one. The table shows the estimates in ${u}. What is the expected length of the project by PERT, in ${u}?`,
      tables: [pertTable(jobs)],
      conventions: [FORMULA, 'PERT takes the length of the path with the highest expected length.'],
      hints: ['Which figure of each activity goes into the network?'],
      working: [a, b].map((r) => ({ title: jobPath(r.path), text: `${r.path.map((id) => (jobs.find((j) => j.id === id) as PertJob).time).join(' + ')} = ${r.mean}` })),
      explanation: `${jobPath(a.path)} is critical with ${a.mean}. By the most likely times, ${jobPath(b.path)} would look longer, with ${lb} against ${la}. Its estimates lean less to the late side.`,
      answer: a.mean,
      errors: [
        err(b.mean, 'Chose the critical path by the most likely times.', `${jobPath(b.path)} is longer by these, but not on average.`, true),
        err(lb, 'Added the most likely times.', 'The network of PERT works with expected times.'),
        err(la, 'Added the most likely times of the critical path.', 'Work out the expected time of each activity first.'),
        err((a.mean + b.mean) / 2, 'Took the average of the two paths.', 'The project waits for the longer one.'),
        err(a.mean + b.mean, 'Added both paths.', 'They go on side by side.'),
      ],
    };
  },
  check: (q) => Math.max(...pathRisks(readPert(q)).map((r) => r.mean)),
});

// ---------------------------------------------------------------- c3: the chance of a date

const late = figureTemplate({
  id: 'N11.chance-of-a-penalty',
  conceptId: 'c3',
  difficulty: 'easy',
  format: PERCENT,
  build(rng) {
    const u = WEEKS;
    const { sd, step, z, gap } = drawDistance(rng, 0.4, 1.6);
    const early = rng.bool(0.4);
    const mean = rng.int(30, 80);
    // A step of the table is one week or two, so the time lost leads to another line of it.
    const lost = rng.int(2, 3) * Math.round(step * sd);
    const left = early ? mean - gap : mean + gap;
    const date = left + lost;
    const past = (d: number) => { const x = Math.round((Math.abs(d - mean) / sd) * 100) / 100; return pct(d < mean ? 0.5 + area(x) : 0.5 - area(x)); };
    const answer = past(left);
    const today = Math.round((Math.abs(date - mean) / sd) * 100) / 100;
    const plan = pickPlan(rng);
    return {
      text: `${plan.who} is to ${plan.job}. The critical path has an expected length of ${span(mean, u)} and a standard deviation of ${span(sd, u)}. A penalty is due if the work is not finished within ${span(date, u)} from today. But a permit is missing, and the work can begin only ${span(lost, u)} from today. How likely is the penalty?`,
      tables: [areaTable([...new Set([...lines(z, step), today])].filter((x) => x > 0).sort((a, b) => a - b))],
      conventions: [ONE_PATH, CURVE, HALF],
      hints: ['How much time is left once the work can begin? Set this against the expected length.'],
      working: [{ title: 'Time left for the work', text: `${date} − ${lost} = ${left}` }, { title: 'z', text: `(${left} − ${mean}) ÷ ${sd} = ${early ? '−' : ''}${zText(z)}` }, { title: 'Area', text: four(area(z)) }, { title: 'Late', text: `0.5 ${early ? '+' : '−'} ${four(area(z))} = ${four(answer / 100)}` }],
      explanation: `${span(left, u)} are left for work that takes ${mean} on average. ${early ? 'More than half of the curve lies beyond this.' : 'The part of the curve beyond this is what is left of the upper half.'}`,
      answer,
      errors: [
        err(past(date), 'Counted from today.', `The first ${span(lost, u)} pass before the work can begin.`, true),
        err(100 - answer, 'Gave the chance to be in time.', 'The penalty is due if the work is late.'),
        err(pct(area(z)), 'Gave the area of the table.', 'It covers only the stretch between the middle and the date.'),
        err(past(left - lost), 'Took the lost time off twice.', `Only ${span(lost, u)} are lost, so ${left} are left.`),
      ],
    };
  },
  check: (q) => pct(1 - chanceFrom(q, grab(q, /finished within (\d+)/) - grab(q, /begin only (\d+)/), grab(q, /expected length of (\d+)/), grab(q, /deviation of (\d+)/))),
});

const known = figureTemplate({
  id: 'N11.date-from-another-date',
  conceptId: 'c3',
  difficulty: 'medium',
  format: PLAIN,
  build(rng) {
    const u = WEEKS;
    const [z1, z2] = rng.pick([[0.5, 1], [0.5, 1.5], [1, 2], [1, 1.5], [0.5, 2], [1.5, 2], [1, 0.5], [2, 1]] as const);
    const sd = 2 * rng.int(1, 5);
    const mean = rng.int(24, 80);
    const [d1, answer] = [mean + z1 * sd, mean + z2 * sd];
    const [p1, p2] = [0.5 + area(z1), 0.5 + area(z2)];
    const plan = pickPlan(rng);
    return {
      text: `${plan.who} is to ${plan.job}. The planner says: “We expect to need ${span(mean, u)}, and with a chance of ${share(p1 * 100)} we are done within ${d1}.” Within how many ${u} will the work be finished with a chance of ${share(p2 * 100)}?`,
      tables: [areaTable([0.5, 1, 1.5, 2])],
      conventions: [ONE_PATH, CURVE, HALF],
      hints: ['The first date tells how long one standard deviation is.'],
      working: [{ title: 'z of the first date', text: `${four(p1)} − 0.5 = ${four(area(z1))}, so z = ${z1}` }, { title: 'Standard deviation', text: `(${d1} − ${mean}) ÷ ${z1} = ${sd}` }, { title: 'z of the second date', text: `${four(p2)} − 0.5 = ${four(area(z2))}, so z = ${z2}` }, { title: 'Second date', text: `${mean} + ${z2} × ${sd} = ${answer}` }],
      explanation: `The planner’s sentence hides the standard deviation of ${span(sd, u)}. With it, any other chance can be turned into a date.`,
      answer,
      errors: [
        err(mean + (d1 - mean) * (p2 / p1), 'Let the reserve grow in step with the chance.', 'The normal curve is no straight line. Go by z.', true),
        err((d1 * p2) / p1, 'Let the date grow in step with the chance.', 'Work with the distance from the expected end, measured in standard deviations.'),
        err(d1 + z2 * sd, 'Started from the first date.', 'z is counted from the expected end.'),
        err(mean + z2 * (d1 - mean), 'Took the first reserve for one standard deviation.', `The first date lies ${sds(z1)} after the expected end.`),
        err(mean + sd, 'Added one standard deviation.', `The wanted chance belongs to z = ${z2}.`),
      ],
    };
  },
  check(q) {
    const [mean, p1, d1, p2] = [grab(q, /need (\d+)/), grab(q, /chance of ([\d.]+)% we/), grab(q, /done within (\d+)/), grab(q, /with a chance of ([\d.]+)%\?/)];
    const zFor = (p: number) => Number(q.prompt.tables?.[0]?.rows.find((r) => Math.abs(Number(r[1]) - (p / 100 - 0.5)) < 1e-6)?.[0]);
    return mean + (zFor(p2) * (d1 - mean)) / zFor(p1);
  },
});

const halfDone = figureTemplate({
  id: 'N11.chance-seen-at-a-review',
  conceptId: 'c3',
  difficulty: 'complex',
  format: PERCENT,
  build(rng) {
    const u = WEEKS;
    const x = again(rng, (r) => {
      const n = r.pick([4, 5]);
      const steps = Array.from({ length: n }, (_, i) => ({ id: 'ABCDE'.charAt(i), te: r.int(6, 16), sd: r.int(1, 6) }));
      const cut = r.pick([1, 2]);
      const [gone, open] = [steps.slice(0, cut), steps.slice(cut)];
      const [rest, all] = [root(open.map((s) => s.sd)), root(steps.map((s) => s.sd))];
      if (![2, 4, 5].includes(rest)) return null;
      const step = rest === 2 ? 0.5 : rest === 4 ? 0.25 : 0.2;
      const planned = sum(gone.map((s) => s.te));
      const today = planned + r.pick([-3, -2, 2, 3, 4, 5]);
      const mean = sum(open.map((s) => s.te));
      const z = Math.round(r.int(1, Math.round(1.8 / step)) * step * 100) / 100 * r.pick([1, 1, -1]);
      const date = today + mean + z * rest;
      if (!Number.isInteger(Math.round(date * 1e6) / 1e6) || today < 3) return null;
      return { steps, cut, gone, open, rest, all, step, planned, today, mean, z, date: Math.round(date) };
    }, 200);
    if (!x) return null;
    const { steps, gone, open, rest, all, step, planned, today, mean, z, date } = x;
    const chance = (d: number, m: number, s: number) => pct(chanceBy(d, m, s));
    const answer = chance(date, today + mean, rest);
    const plan = pickPlan(rng);
    const word = oneOf(u);
    return {
      text: `${plan.who} is to ${plan.job}. The activities follow one after another. At the end of ${word} ${today}, ${gone.map((s) => s.id).join(' and ')} ${gone.length === 1 ? 'is' : 'are'} finished, and ${open[0]?.id} begins. The client wants the work finished by the end of ${word} ${date}. How likely is that, seen from today?`,
      tables: [table(['Activity', `Expected time (${u})`, `Standard deviation (${u})`], steps.map((s) => [s.id, String(s.te), String(s.sd)])), areaTable(lines(Math.abs(z), step))],
      conventions: [SINGLE, CURVE, HALF],
      hints: ['What is still uncertain today, and what is not?'],
      working: [
        { title: 'Expected end', text: `${today} + ${open.map((s) => s.te).join(' + ')} = ${today + mean}` },
        { title: 'Spread of what is left', text: `√(${open.map((s) => `${s.sd}²`).join(' + ')}) = √${Math.round(rest * rest)} = ${rest}` },
        { title: 'z', text: `(${date} − ${today + mean}) ÷ ${rest} = ${z < 0 ? '−' : ''}${zText(Math.abs(z))}` },
        { title: 'Chance', text: `0.5 ${z < 0 ? '−' : '+'} ${four(area(z))} = ${four(answer / 100)}` },
      ],
      explanation: `Finished work has no spread any more. Its real time counts, ${span(today, u)} and not the ${planned} of the plan. Only the rest can still stray.`,
      answer,
      errors: [
        err(chance(date, planned + mean, rest), 'Kept the planned time of the finished work.', `The finished work took ${span(today, u)}, and that is certain.`, true),
        err(chance(date, today + mean, all), 'Counted the variance of finished work.', 'What is finished cannot stray any more.'),
        err(pct(area(z)), 'Gave the area of the table.', 'It covers only the stretch between the middle and the date.'),
        err(100 - answer, 'Gave the chance on the wrong side of the date.', 'The question asks for the chance to be in time.'),
        err(chance(date, today + mean, sum(open.map((s) => s.sd))), 'Added the standard deviations.', 'Add the variances, and take the root last.'),
        err(50, 'Took the date for the middle of the curve.', `The new expected end is ${word} ${today + mean}.`),
      ],
    };
  },
  check(q) {
    const today = grab(q, /end of (?:day|week) (\d+),/);
    const done = (/, ([A-E](?: and [A-E])?) (?:is|are) finished/.exec(q.prompt.text)?.[1] ?? '').split(' and ');
    const open = (q.prompt.tables?.[0]?.rows ?? []).filter((r) => !done.includes(r[0] as string)).map((r) => [Number(r[1]), Number(r[2])] as const);
    return pct(chanceFrom(q, grab(q, /by the end of (?:day|week) (\d+)/), today + sum(open.map((o) => o[0])), root(open.map((o) => o[1]))));
  },
});

// ---------------------------------------------------------------- c4: more than one path

const TWO_WAYS = 'The two paths share no activity, so their lengths do not depend on each other.';
interface Pair { sd: number; step: number; z: number; gap: number }
const bothInTime = figureTemplate({
  id: 'N11.both-paths-in-time',
  conceptId: 'c4',
  difficulty: 'medium',
  format: PERCENT,
  build(rng) {
    const u = WEEKS;
    const x = again(rng, (r) => {
      const [p, q] = [drawDistance(r, 0.4, 2.1), drawDistance(r, 0.4, 2.1)] as [Pair, Pair];
      const date = r.int(40, 90);
      const [mp, mq] = [date - p.gap, date - q.gap];
      return mp !== mq && Math.abs(mp - mq) <= 8 && p.sd !== q.sd ? { date, p: { ...p, mean: mp }, q: { ...q, mean: mq } } : null;
    });
    if (!x) return null;
    const { date } = x;
    const [cp, cq] = [0.5 + area(x.p.z), 0.5 + area(x.q.z)];
    const answer = pct(cp * cq);
    const [first, second] = x.p.mean > x.q.mean ? [cp, cq] : [cq, cp];
    const plan = pickPlan(rng);
    return {
      text: `${plan.who} is to ${plan.job} within ${span(date, u)}. Two paths lead through the network. The project is finished when both are. How likely is it to be in time, if **both** paths are taken into account?`,
      tables: [sidesTable([{ name: 'P', ...x.p }, { name: 'Q', ...x.q }], u), areaTable([x.p.z, x.q.z])],
      conventions: [TWO_WAYS, CURVE, HALF],
      hints: ['How likely is each path to be in time? Then think of two coins that must both show heads.'],
      working: [{ title: 'Path P', text: `z = (${date} − ${x.p.mean}) ÷ ${x.p.sd} = ${zText(x.p.z)}, chance ${four(cp)}` }, { title: 'Path Q', text: `z = (${date} − ${x.q.mean}) ÷ ${x.q.sd} = ${zText(x.q.z)}, chance ${four(cq)}` }, { title: 'Both', text: `${four(cp)} × ${four(cq)} = ${four(cp * cq)}` }],
      explanation: 'Both paths have to be in time, so the chances are multiplied. The result lies below the chance of each path by itself.',
      answer,
      errors: [
        err(pct(first), 'Looked at the critical path only.', 'That is the usual figure of PERT. It leaves out that the other path can be late too.', true),
        err(pct(second), 'Looked at the shorter path only.', 'Both paths must be finished.'),
        err(pct((cp + cq) / 2), 'Took the average of the two chances.', 'For “both”, the chances are multiplied.'),
        err(pct(1 - (1 - cp) * (1 - cq)), 'Worked out the chance that at least one path is in time.', 'The project waits for the later one.'),
        err(pct(cp + cq - 1), 'Took both chances of being late off.', 'That counts the case twice in which both are late.'),
      ],
    };
  },
  check(q) {
    const date = grab(q, /within (\d+)/);
    return pct((q.prompt.tables?.[0]?.rows ?? []).reduce((c, r) => c * chanceFrom(q, date, Number(r[1]), Number(r[2])), 1));
  },
});

const riskiest = computedTextTemplate({
  id: 'N11.path-most-likely-to-be-late',
  conceptId: 'c4',
  difficulty: 'complex',
  build(rng) {
    const u = WEEKS;
    const x = again(rng, (r) => {
      const date = r.int(50, 90);
      const sides = ['P', 'Q', 'R'].map((name) => { const d = drawDistance(r, 0.4, 2.6); return { name, ...d, mean: date - d.gap }; });
      const by = [...sides].sort((a, b) => a.z - b.z);
      const crit = [...sides].sort((a, b) => b.mean - a.mean);
      return distinct(sides.map((s) => s.z)) && distinct(sides.map((s) => s.mean)) && distinct(sides.map((s) => s.sd)) && at(crit, 0).mean - at(crit, 2).mean <= 14 && (at(by, 0) !== at(crit, 0) || r.bool(0.35)) ? { date, sides, by, crit } : null;
    }, 200);
    if (!x) return null;
    const say = (s: { name: string }, c: number) => `${s.name}, with ${share(pct(c))}`;
    const tail = (z: number) => 0.5 - area(z);
    const [worst, next, last] = x.by as [(typeof x.by)[number], (typeof x.by)[number], (typeof x.by)[number]];
    const crit = at(x.crit, 0);
    const wide = [...x.sides].sort((a, b) => b.sd - a.sd)[0] as typeof worst;
    const right = say(worst, tail(worst.z));
    const plan = pickPlan(rng);
    const others = [next, last].map((s) => err(say(s, tail(s.z)), s === crit ? 'Took the longest path for the greatest danger.' : s === wide ? 'Took the widest spread for the greatest danger.' : 'Did not compare the z of all paths.', `Path ${worst.name} is only ${sds(worst.z)} away from the date, and path ${s.name} ${zText(s.z)}.`));
    return {
      text: `${plan.who} is to ${plan.job} within ${span(x.date, u)}. Three paths lead through the network. Each path is looked at by itself. Which one is most likely to be **late**, and how likely?`,
      tables: [sidesTable(x.sides, u), areaTable(x.sides.map((s) => s.z))],
      conventions: ['The lengths of the paths follow normal curves.', HALF],
      hints: ['Length and spread both matter. Which figure joins them?'],
      working: x.sides.map((s) => ({ title: `Path ${s.name}`, text: `z = (${x.date} − ${s.mean}) ÷ ${s.sd} = ${zText(s.z)}, late: 0.5 − ${four(area(s.z))} = ${four(tail(s.z))}` })),
      explanation: `The lowest z shows the greatest danger. ${worst === crit ? `Here it is also the longest path.` : `Path ${crit.name} is longer, but it is further from the date when measured in its own standard deviations.`}`,
      correct: right,
      errors: [err(say(worst, 1 - tail(worst.z)), 'Gave the chance to be in time.', `Path ${worst.name} is in time in ${share(pct(1 - tail(worst.z)))} of all cases, and late in the rest.`), ...others.map((e, i) => (i === 0 ? { ...e, key: true as const } : e))],
    };
  },
  check(q) {
    const date = grab(q, /within (\d+)/);
    const all = (q.prompt.tables?.[0]?.rows ?? []).map((r) => ({ n: r[0] as string, late: 1 - chanceFrom(q, date, Number(r[1]), Number(r[2])) })).sort((a, b) => b.late - a.late);
    return `${at(all, 0).n}, with ${share(pct(at(all, 0).late))}`;
  },
});

// ---------------------------------------------------------------- c5: promises and bids

const stretchOf = computedTextTemplate({
  id: 'N11.stretch-that-holds-the-end',
  conceptId: 'c5',
  difficulty: 'easy',
  build(rng) {
    const u = WEEKS;
    const l = rng.pick(LEVELS);
    const sd = 2 * rng.int(1, 3);
    const mean = rng.int(40, 90);
    const say = (k: number) => `Weeks ${toDecimals(mean - k, 2)} to ${toDecimals(mean + k, 2)}`;
    const plan = pickPlan(rng);
    const right = say(l.two * sd);
    const wrong = [
      err(say(l.one * sd), 'Used the figure for one side.', `Then ${100 - l.chance}% lies beyond each end, and only ${100 - 2 * (100 - l.chance)}% between them.`, true),
      ...rng.shuffle([
        err(say(sd), 'Went one standard deviation to each side.', 'This stretch holds only about 68% of all cases.'),
        err(say((l.two * sd) / 2), 'Shared the distance out over both sides.', 'The full distance is needed on each side.'),
        err(say(l.two * sd * sd), 'Multiplied by the variance.', 'z counts standard deviations.'),
      ]).slice(0, 2),
    ];
    if (!distinct([right, ...wrong.map((w) => w.value)]) || mean - l.two * sd * sd < 1) return null;
    return {
      text: `${plan.who} is to ${plan.job}. The critical path has an expected length of ${span(mean, u)} and a standard deviation of ${span(sd, u)}. Between which two times, equally far from the expected end, will the work be finished with a chance of ${l.chance}%?`,
      conventions: [ONE_PATH, CURVE, levelText(l), 'Figures in the options are shown to two decimal places.'],
      hints: ['The work may end too early or too late to fall into this stretch. How is the rest shared out?'],
      working: [{ title: 'Distance', text: `${l.two} × ${sd} = ${toDecimals(l.two * sd, 2)}` }, { title: 'Ends', text: `${mean} − ${toDecimals(l.two * sd, 2)} and ${mean} + ${toDecimals(l.two * sd, 2)}` }],
      explanation: `The other ${100 - l.chance}% is shared out over both ends, half on each side. That is why z is ${l.two} and not ${l.one}.`,
      correct: right,
      errors: wrong,
    };
  },
  check(q) {
    const k = LEVEL_OF(q).two * grab(q, /deviation of (\d+)/);
    const mean = grab(q, /expected length of (\d+)/);
    return `Weeks ${toDecimals(mean - k, 2)} to ${toDecimals(mean + k, 2)}`;
  },
});

const bid = figureTemplate({
  id: 'N11.bid-that-covers-the-cost',
  conceptId: 'c5',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const l = rng.pick(LEVELS);
    const [sd, mean] = [2 * rng.int(1, 3), rng.int(30, 80)];
    const [fixed, weekly] = [rng.step(1000000, 6000000, 200000), rng.step(40000, 150000, 10000)];
    const cost = (d: number) => fixed + weekly * d;
    const answer = cost(dateFor(l.one, mean, sd));
    const plan = pickPlan(rng);
    return {
      text: `${plan.who} bids for an order to ${plan.job}. The work costs ${rupees(fixed)}, and ${rupees(weekly)} more for each week until it is finished. The critical path has an expected length of ${span(mean, 'weeks')} and a standard deviation of ${span(sd, 'weeks')}. The firm wants a bid that covers its cost with a chance of ${l.chance}%. How low can the bid be?`,
      conventions: [ONE_PATH, CURVE, levelText(l), 'Parts of a week count with their share of the weekly cost.'],
      hints: ['First find the number of weeks that is kept with this chance.'],
      working: [{ title: 'Weeks', text: `${mean} + ${l.one} × ${sd} = ${toDecimals(dateFor(l.one, mean, sd), 2)}` }, { title: 'Cost of these weeks', text: `${rupees(weekly)} × ${toDecimals(dateFor(l.one, mean, sd), 2)} = ${rupees(weekly * dateFor(l.one, mean, sd))}` }, { title: 'Bid', text: `${rupees(fixed)} + ${rupees(weekly * dateFor(l.one, mean, sd))} = ${rupees(answer)}` }],
      explanation: `Only a late end hurts the firm, so all ${100 - l.chance}% of the risk lies on one side, and z is ${l.one}. A bid at the expected cost of ${rupees(cost(mean))} would lose money in half of all cases.`,
      answer,
      errors: [
        err(cost(dateFor(l.two, mean, sd)), 'Used the z for both sides of the curve.', 'An early end does no harm here. The risk lies on the late side only.', true),
        err(cost(mean), 'Bid the expected cost.', 'It is covered in only half of all cases.'),
        err(cost(dateFor(l.one, mean, sd * sd)), 'Multiplied z by the variance.', 'z counts standard deviations.'),
        err(weekly * dateFor(l.one, mean, sd), 'Left out the cost that does not depend on time.', `It is ${rupees(fixed)} in any case.`),
        err((cost(mean) * l.chance) / 100, `Took ${l.chance}% of the expected cost.`, 'The percentage is a chance and not a part of the cost.'),
        err(cost(mean) * (1 + (l.chance - 50) / 100), 'Put a part of the chance on top of the cost.', 'Turn the chance into weeks first.'),
      ],
    };
  },
  check(q) {
    const [fixed, weekly] = amounts(q) as [number, number];
    return fixed + weekly * (grab(q, /expected length of (\d+)/) + LEVEL_OF(q).one * grab(q, /deviation of (\d+)/));
  },
});

const priceMet = figureTemplate({
  id: 'N11.chance-behind-a-price',
  conceptId: 'c5',
  difficulty: 'complex',
  format: PERCENT,
  build(rng) {
    const { sd, step, z, gap } = drawDistance(rng, 0.4, 1.8);
    const below = rng.bool(0.4);
    const mean = rng.int(30, 70);
    const weeks = below ? mean - gap : mean + gap;
    const weekly = rng.step(40000, 120000, 10000);
    const fixed = rng.step(1000000, 5000000, 100000);
    const price = fixed + weekly * weeks;
    const a = area(z);
    const answer = pct(below ? 0.5 - a : 0.5 + a);
    const plan = pickPlan(rng);
    return {
      text: `${plan.who} wants an order to ${plan.job}. A rival has offered to do it for ${rupees(price)}, and the firm thinks of asking the same price. Its cost would be ${rupees(fixed)}, and ${rupees(weekly)} more for each week until the work is finished. The critical path has an expected length of ${span(mean, 'weeks')} and a standard deviation of ${span(sd, 'weeks')}. How likely is it that the firm does **not** lose money at this price?`,
      tables: [areaTable(lines(z, step))],
      conventions: [ONE_PATH, CURVE, HALF],
      hints: ['How many weeks does the price pay for?'],
      working: [{ title: 'Weeks that are paid for', text: `(${rupees(price)} − ${rupees(fixed)}) ÷ ${rupees(weekly)} = ${weeks}` }, { title: 'z', text: `(${weeks} − ${mean}) ÷ ${sd} = ${below ? '−' : ''}${zText(z)}` }, { title: 'Chance', text: `0.5 ${below ? '−' : '+'} ${four(a)} = ${four(answer / 100)}` }],
      explanation: `The price pays for ${weeks} weeks. The firm loses nothing if it is done by then. ${below ? 'That is less than it needs on average, so a loss is more likely than not.' : 'That is more than it needs on average.'}`,
      answer,
      errors: [
        err(100 - answer, 'Gave the chance of a loss.', 'The question asks for the chance to lose nothing.', true),
        err(pct(a), 'Gave the area of the table.', 'It covers only the stretch between the middle and the date.'),
        err(50, 'Took the price for the expected cost.', `The expected cost is ${rupees(fixed + weekly * mean)}.`),
        ...[z - step, z + step].filter((x) => x > 0).map((x) => err(pct(below ? 0.5 - area(x) : 0.5 + area(x)), 'Read a neighbouring line of the table.', `The ${weeks} weeks lie ${sds(z)} from the middle.`)),
      ],
    };
  },
  check(q) {
    const [price, fixed, weekly] = amounts(q) as [number, number, number];
    return pct(chanceFrom(q, (price - fixed) / weekly, grab(q, /expected length of (\d+)/), grab(q, /deviation of (\d+)/)));
  },
});

// ---------------------------------------------------------------- c6: what a date is worth

const expectedGain = figureTemplate({
  id: 'N11.expected-gain-of-a-risky-project',
  conceptId: 'c6',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const { sd, step, z, gap } = drawDistance(rng, 0.4, 1.8);
    const mean = rng.int(24, 70);
    const early = rng.bool(0.3);
    const date = early ? mean - gap : mean + gap;
    const p = early ? 0.5 - area(z) : 0.5 + area(z);
    const low = rng.step(1000000, 3000000, 100000);
    const high = low + rng.step(400000, 2000000, 100000);
    const cost = rng.step(600000, 2400000, 100000);
    const mix = (x: number) => x * high + (1 - x) * low;
    const answer = mix(p) - cost;
    if (answer < 150000 || cost >= low + 500000) return null;
    const plan = pickPlan(rng);
    return {
      text: `${plan.who} thinks about a plan to ${plan.job}. The work would cost ${rupees(cost)}. If it is finished within ${span(date, 'weeks')}, the sales bring ${rupees(high)}. If it is later, a rival is first, and the sales bring only ${rupees(low)}. The critical path has an expected length of ${span(mean, 'weeks')} and a standard deviation of ${span(sd, 'weeks')}. What gain can the firm expect?`,
      tables: [areaTable(lines(z, step))],
      conventions: [ONE_PATH, CURVE, HALF, 'The cost is the same in both cases.'],
      hints: ['Find the chance of each case. Then weigh the two amounts.'],
      working: [{ title: 'z', text: `(${date} − ${mean}) ÷ ${sd} = ${early ? '−' : ''}${zText(z)}` }, { title: 'Chance to be in time', text: `0.5 ${early ? '−' : '+'} ${four(area(z))} = ${four(p)}` }, { title: 'Expected sales', text: `${four(p)} × ${rupees(high)} + ${four(1 - p)} × ${rupees(low)} = ${rupees(mix(p))}` }, { title: 'Less cost', text: `${rupees(mix(p))} − ${rupees(cost)} = ${rupees(answer)}` }],
      explanation: 'Each amount counts with its chance. This is an average over many such projects. One project brings either the high amount or the low one.',
      answer,
      errors: [
        err(mix(1 - p) - cost, 'Exchanged the two chances.', `The higher amount belongs to the chance of being in time, ${four(p)}.`, true),
        err(high - cost, 'Took the good case for certain.', 'The project may be late.'),
        err(low - cost, 'Took the bad case for certain.', 'The project may be in time.'),
        err(mix(0.5) - cost, 'Gave both cases the same weight.', `The date is not the expected end, so the chance is not one half.`),
        err(mix(p), 'Forgot the cost.', 'A gain is what is left of the sales.'),
        err(p * high - cost, 'Left out the late case.', 'A late project still brings sales.'),
      ],
    };
  },
  check(q) {
    const [cost, high, low] = amounts(q) as [number, number, number];
    const p = chanceFrom(q, grab(q, /finished within (\d+)/), grab(q, /expected length of (\d+)/), grab(q, /deviation of (\d+)/));
    return p * high + (1 - p) * low - cost;
  },
});

const worthSpeed = figureTemplate({
  id: 'N11.most-to-pay-for-weeks-won',
  conceptId: 'c6',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const x = again(rng, (r) => {
      const [sd, step] = r.pick([[2, 0.5], [4, 0.25], [5, 0.2], [8, 0.25]] as const);
      const g1 = r.int(-Math.round(sd), Math.round(1.2 * sd));
      const cut = r.int(1, sd);
      const [z1, z2] = [zOf(g1, 0, sd), zOf(g1 + cut, 0, sd)];
      const fits = [z1, z2].every((z) => Math.abs(z / step - Math.round(z / step)) < 1e-9);
      return fits && z2 <= 2.2 && z2 > 0 ? { sd, step, g1, cut, z1, z2 } : null;
    });
    if (!x) return null;
    const { sd, g1, cut, z1, z2 } = x;
    const mean = rng.int(30, 70);
    const date = mean + g1;
    const lump = rng.step(500000, 3000000, 100000);
    const c = (z: number) => 0.5 + Math.sign(z) * area(z);
    const [p1, p2] = [c(z1), c(z2)];
    const answer = (p2 - p1) * lump;
    if (answer < 5000) return null;
    const plan = pickPlan(rng);
    const zs = [...new Set([Math.abs(z1), z2, z2 + x.step, x.step])].filter((z) => z > 0);
    const step = (z: number, m: number) => `z = (${date} − ${m}) ÷ ${sd} = ${z < 0 ? '−' : ''}${zText(Math.abs(z))}, chance to be late ${four(1 - c(z))}`;
    return {
      text: `${plan.who} is to ${plan.job} within ${span(date, 'weeks')}. If it is late, by however little, it pays a fixed penalty of ${rupees(lump)}. The critical path has an expected length of ${span(mean, 'weeks')} and a standard deviation of ${span(sd, 'weeks')}. A specialist would shorten this path by ${span(cut, 'weeks')} and leave its spread as it is. What is the most that this help is worth to the firm?`,
      tables: [areaTable(zs)],
      conventions: [ONE_PATH, CURVE, HALF, 'The firm goes by the expected penalty.'],
      hints: ['How likely is the penalty without the specialist, and how likely with this help?'],
      working: [{ title: 'Without', text: step(z1, mean) }, { title: 'With', text: step(z2, mean - cut) }, { title: 'Expected penalty saved', text: `(${four(1 - p1)} − ${four(1 - p2)}) × ${rupees(lump)} = ${rupees(answer)}` }],
      explanation: `The help lowers the chance of the penalty from ${share(pct(1 - p1))} to ${share(pct(1 - p2))}. It is worth this difference, times the penalty.`,
      answer,
      errors: [
        err((1 - p1) * lump, 'Took the penalty for avoided altogether.', `Even with the specialist, the project is late in ${share(pct(1 - p2))} of all cases.`, true),
        err((1 - p2) * lump, 'Gave the expected penalty that is left.', 'The help is worth what it takes off the expected penalty.'),
        err(p2 * lump, 'Used the chance to be in time.', 'Compare the chances with and without the specialist.'),
        err((lump * cut) / sd, 'Let the penalty fall in step with the weeks.', 'The penalty is fixed. What changes is its chance.'),
        err(lump, 'Gave the whole penalty.', 'It is neither certain without the help, nor ruled out with it.'),
      ],
    };
  },
  check(q) {
    const [lump] = amounts(q) as [number];
    const [date, mean, sd, cut] = [grab(q, /within (\d+)/), grab(q, /expected length of (\d+)/), grab(q, /deviation of (\d+)/), grab(q, /path by (\d+)/)];
    return (chanceFrom(q, date, mean - cut, sd) - chanceFrom(q, date, mean, sd)) * lump;
  },
});

export const figureTemplates: Template[] = [manyAlike, late, stretchOf, backwards, roomForOne, likelyLies, known, bothInTime, bid, expectedGain, halfDone, riskiest, priceMet, worthSpeed].map((t) => twoMarks(t as Template)) as Template[];
