/**
 * T26 figure templates: expected times and spreads from three estimates, the length of a project and its spread, the
 * chance of meeting a date, and the date for a wanted chance. Each `check` starts from the printed estimates again.
 */
import { toDecimals } from '@/engine/math/round';
import { table } from '@/content/rich';
import { expectedTime, pathSpread, tableArea, variance, type Estimate } from '@/engine/operations/pert';
import type { Template } from '../api';
import { twoMarks } from '../C/C10.shared';
import { PERCENT, RUPEES, cell, computedTextTemplate, err, figureTemplate, grab, rupees, sum, val } from '../C/costing.shared';
import { TIMES, listed } from './T24.figures';
import { FINISH_START, jobPath, pickProject, pickUnit, span } from './T24.networks';
import { BELL, FORMULA, HALF, ONE_PATH, PLAIN, areaTable, around, criticalSpread, drawPert, estimateFor, estimateTable, jobPaths, pathTime, pct, pertTable, readArea, readPert, type PertJob } from './T26.plans';

const at = <T>(xs: readonly T[], i: number): T => xs[i] as T;
const shown = (n: number) => String(Number(toDecimals(n, 2)));
const teText = (e: Estimate) => `(${e.optimistic} + 4 × ${e.likely} + ${e.pessimistic}) ÷ 6 = ${shown(expectedTime(e))}`;
const sdOf = (e: Estimate) => (e.pessimistic - e.optimistic) / 6;
const one = (q: Parameters<typeof val>[0]): Estimate => ({ optimistic: val(q, 'Optimistic'), likely: val(q, 'Most likely'), pessimistic: val(q, 'Pessimistic') });
const threeLines = (e: Estimate, u: string) => table(['Estimate', `Time (${u})`], [['Optimistic', String(e.optimistic)], ['Most likely', String(e.likely)], ['Pessimistic', String(e.pessimistic)]]);

// ---------------------------------------------------------------- c2: expected time

const expected = figureTemplate({
  id: 'T26.expected-time-of-an-activity',
  conceptId: 'c2',
  difficulty: 'easy',
  format: PLAIN,
  build(rng) {
    const u = pickUnit(rng);
    const te = rng.int(7, 24);
    const e = estimateFor(rng, te, rng.int(1, 4));
    if (e.optimistic < 1 || e.likely === te) return null;
    const mean = (e.optimistic + e.likely + e.pessimistic) / 3;
    return {
      text: `One activity of a project to ${pickProject(rng)} has the three estimates below. What is its expected time in ${u} by the PERT formula?`,
      tables: [threeLines(e, u)],
      hints: ['The most likely time counts four times.'],
      working: [{ title: 'Expected time', text: teText(e) }],
      explanation: `The three estimates are weighted 1, 4 and 1. That makes six parts, so the sum is divided by 6.`,
      answer: te,
      errors: [
        err(mean, 'Took the plain average of the three.', 'The most likely time has four times the weight of the others.', true),
        err(e.likely, 'Gave the most likely time.', 'The other two estimates pull the average to one side.'),
        err((e.optimistic + e.pessimistic) / 2, 'Took the middle between the two extremes.', 'The most likely time has to come in.'),
        err((e.optimistic + 4 * e.likely + e.pessimistic) / 4, 'Divided by 4.', 'The weights 1 + 4 + 1 add up to 6.'),
      ],
    };
  },
  check: (q) => {
    const e = one(q);
    return (e.optimistic + 4 * e.likely + e.pessimistic) / 6;
  },
});

const missing = figureTemplate({
  id: 'T26.estimate-that-is-missing',
  conceptId: 'c2',
  difficulty: 'medium',
  format: PLAIN,
  build(rng) {
    const u = pickUnit(rng);
    const te = rng.int(8, 24);
    const e = estimateFor(rng, te, rng.int(1, 4));
    if (e.optimistic < 1) return null;
    const ask = rng.pick(['Pessimistic', 'Most likely', 'Optimistic'] as const);
    const values = { Optimistic: e.optimistic, 'Most likely': e.likely, Pessimistic: e.pessimistic };
    const answer = values[ask];
    const others = (Object.keys(values) as (keyof typeof values)[]).filter((x) => x !== ask);
    const weight = (x: keyof typeof values) => (x === 'Most likely' ? 4 : 1);
    const known = sum(others.map((x) => weight(x) * values[x]));
    const left = 6 * te - known;
    return {
      text: `An activity of a project to ${pickProject(rng)} has an expected time of ${span(te, u)} by the PERT formula. One of its three estimates is missing in the table. What is the ${ask.toLowerCase()} time in ${u}?`,
      tables: [table(['Estimate', `Time (${u})`], (Object.keys(values) as (keyof typeof values)[]).map((x) => [x, x === ask ? '?' : String(values[x])]))],
      hints: ['Work the formula backwards: what must the weighted sum be?'],
      working: [
        { title: 'Weighted sum', text: `6 × ${te} = ${6 * te}` },
        { title: 'Less the estimates that are known', text: `${6 * te} − ${others.map((x) => (weight(x) === 4 ? `4 × ${values[x]}` : String(values[x]))).join(' − ')} = ${left}` },
        ...(ask === 'Most likely' ? [{ title: 'Divided by its weight', text: `${left} ÷ 4 = ${answer}` }] : []),
      ],
      explanation: `The weighted sum of the three estimates is six times the expected time. What the two known ones leave open belongs to the third.`,
      answer,
      errors: [
        err(3 * te - sum(others.map((x) => values[x])), 'Worked with a plain average of the three.', 'The most likely time counts four times, and the sum is divided by 6.', true),
        ...(ask === 'Most likely' ? [err(left, 'Forgot to divide by 4.', `${left} is four times the most likely time.`)] : [err(6 * te - sum(others.map((x) => values[x])), 'Gave the most likely time the weight 1.', 'It counts four times.')]),
        err(2 * te - (ask === 'Pessimistic' ? e.optimistic : ask === 'Optimistic' ? e.pessimistic : te), ask === 'Most likely' ? 'Gave the expected time.' : 'Took the expected time as the middle between the extremes.', 'It is a weighted average of three figures.'),
        err(Math.abs(4 * te - sum(others.map((x) => values[x]))), 'Multiplied the expected time by 4.', 'The weights add up to 6.'),
        err(answer + rng.pick([2, 3]), 'Made a slip in the subtraction.', 'Put your figure into the formula. It must give the expected time.'),
      ].filter((x) => x.value !== answer),
    };
  },
  check: (q) => {
    const te = grab(q, /expected time of (\d+)/);
    const e = one(q);
    if (cell(q, 'Pessimistic') === '?') return 6 * te - 4 * e.likely - e.optimistic;
    if (cell(q, 'Optimistic') === '?') return 6 * te - 4 * e.likely - e.pessimistic;
    return (6 * te - e.optimistic - e.pessimistic) / 4;
  },
});

const changed = figureTemplate({
  id: 'T26.when-one-estimate-changes',
  conceptId: 'c2',
  difficulty: 'medium',
  format: PLAIN,
  build(rng) {
    const u = pickUnit(rng);
    const te = rng.int(9, 24);
    const e = estimateFor(rng, te, rng.int(1, 4));
    const ask = rng.pick(['Pessimistic', 'Most likely'] as const);
    const rise = ask === 'Pessimistic' ? 6 * rng.int(1, 3) : 3 * rng.int(1, 2);
    const now: Estimate = ask === 'Pessimistic' ? { ...e, pessimistic: e.pessimistic + rise } : { ...e, likely: e.likely + rise };
    if (now.likely >= now.pessimistic || e.optimistic < 1) return null;
    const answer = expectedTime(now);
    const weight = ask === 'Pessimistic' ? 1 : 4;
    return {
      text: `An activity of a project to ${pickProject(rng)} has the estimates below. Then its ${ask.toLowerCase()} time is raised by ${span(rise, u)}. What is its expected time now, in ${u}?`,
      tables: [threeLines(e, u)],
      conventions: [FORMULA],
      hints: ['With what weight does this estimate enter the average?'],
      working: [
        { title: 'Before', text: teText(e) },
        { title: 'Change', text: `${weight === 1 ? rise : `4 × ${rise}`} ÷ 6 = ${shown((weight * rise) / 6)}` },
        { title: 'Now', text: `${teText(now)}` },
      ],
      explanation: `The ${ask.toLowerCase()} time has ${weight} of the 6 parts of the weight. So the expected time goes up by ${weight === 1 ? 'a sixth' : 'four sixths'} of the rise.`,
      answer,
      errors: [
        err(te + rise, 'Added the whole rise to the expected time.', `Only ${weight === 1 ? 'one part in 6 of it counts' : '4 parts in 6 of it count'}.`, true),
        err(te, 'Gave the old expected time.', 'Each of the three estimates has some weight.'),
        err(te + rise / 3, 'Counted a third of the rise.', 'The three estimates do not have the same weight. The weights are 1, 4 and 1.'),
        err(te + ((5 - weight) * rise) / 6, 'Exchanged the weights.', 'The most likely time counts four times, and each of the others once.'),
      ],
    };
  },
  check: (q) => {
    const e = one(q);
    const rise = grab(q, /raised by (\d+)/);
    return (e.optimistic + 4 * e.likely + e.pessimistic + (q.prompt.text.includes('its pessimistic time') ? 1 : 4) * rise) / 6;
  },
});

// ---------------------------------------------------------------- c3: spread of one activity

const sdOne = figureTemplate({
  id: 'T26.standard-deviation-of-an-activity',
  conceptId: 'c3',
  difficulty: 'easy',
  format: PLAIN,
  build(rng) {
    const u = pickUnit(rng);
    const sd = rng.pick([1.5, 2, 2.5, 3, 3.5, 4]);
    const o = rng.int(4, 14);
    const e: Estimate = { optimistic: o, likely: o + rng.int(1, 6 * sd - 1), pessimistic: o + 6 * sd };
    return {
      text: `One activity of a project to ${pickProject(rng)} has the three estimates below. What is the standard deviation of its time in ${u}?`,
      tables: [threeLines(e, u)],
      conventions: [FORMULA],
      hints: ['How far apart are the two extremes?'],
      working: [
        { title: 'From best to worst', text: `${e.pessimistic} − ${e.optimistic} = ${e.pessimistic - e.optimistic}` },
        { title: 'Standard deviation', text: `${e.pessimistic - e.optimistic} ÷ 6 = ${shown(sd)}` },
      ],
      explanation: 'PERT takes it that the two extremes lie six standard deviations apart. The most likely time does not matter here.',
      answer: sd,
      errors: [
        err(sd * sd, 'Gave the variance.', 'The variance is the square of the standard deviation.', true),
        err(e.pessimistic - e.optimistic, 'Gave the range.', 'It has to be divided by 6.'),
        err((e.pessimistic - e.optimistic) / 2, 'Halved the range.', 'The range counts as six standard deviations.'),
        err(expectedTime(e), 'Gave the expected time.', 'The question asks how far the time may stray from it.'),
        err((e.pessimistic - e.likely) / 6, 'Measured from the most likely time.', 'Take the distance from the best to the worst case.'),
      ],
    };
  },
  check: (q) => (val(q, 'Pessimistic') - val(q, 'Optimistic')) / 6,
});

const leastSure = computedTextTemplate({
  id: 'T26.activity-with-the-least-certain-time',
  conceptId: 'c3',
  difficulty: 'easy',
  build(rng) {
    const u = pickUnit(rng);
    const xs = ['A', 'B', 'C', 'D'].map((id) => {
      const o = rng.int(3, 18);
      const range = rng.int(3, 16);
      return { id, optimistic: o, likely: o + rng.int(1, range - 1), pessimistic: o + range };
    });
    const by = (f: (e: Estimate) => number) => [...xs].sort((a, b) => f(b) - f(a));
    const wide = by((e) => e.pessimistic - e.optimistic);
    const late = by((e) => e.pessimistic);
    const [best, second] = [at(wide, 0), at(wide, 1)];
    const trap = at(late, 0);
    if (best.pessimistic - best.optimistic === second.pessimistic - second.optimistic || trap === best || at(late, 1).pessimistic === trap.pessimistic) return null;
    const range = (e: Estimate) => e.pessimistic - e.optimistic;
    const rest = xs.filter((x) => x !== best && x !== trap);
    return {
      text: `Four activities of a project to ${pickProject(rng)} have the estimates below, in ${u}. The time of which activity is the least certain?`,
      tables: [estimateTable(xs)],
      conventions: ['The standard deviation of the PERT formula is the measure of uncertainty.'],
      hints: ['How far apart are the best and the worst case of each?'],
      working: xs.map((x) => ({ title: `Activity ${x.id}`, text: `${x.pessimistic} − ${x.optimistic} = ${range(x)}` })),
      explanation: `The standard deviation is a sixth of this range, so it is largest for ${best.id}.`,
      correct: `Activity ${best.id}`,
      errors: [
        err(`Activity ${trap.id}`, 'Took the activity with the highest pessimistic time.', `It is long, but its range of ${range(trap)} is smaller than the ${range(best)} of ${best.id}.`, true),
        ...rest.map((x) => err(`Activity ${x.id}`, 'Did not compare the ranges.', `Its range is ${range(x)}, and that of ${best.id} is ${range(best)}.`)),
      ],
    };
  },
  check: (q) => {
    const xs = readPert(q).map((x) => ({ id: x.id, v: variance(x) })).sort((a, b) => b.v - a.v);
    return `Activity ${at(xs, 0).id}`;
  },
});

// ---------------------------------------------------------------- c4: the whole project

const lengthOf = figureTemplate({
  id: 'T26.expected-length-of-a-project',
  conceptId: 'c4',
  difficulty: 'medium',
  format: TIMES,
  build(rng) {
    const u = pickUnit(rng);
    const jobs = drawPert(rng);
    if (!jobs) return null;
    const c = criticalSpread(jobs);
    const longest = (f: (j: PertJob) => number) => Math.max(...jobPaths(jobs).map((p) => sum(p.map((id) => f(at(jobs.filter((j) => j.id === id), 0))))));
    const likely = longest((j) => j.likely);
    if (likely === c.mean) return null;
    const paths = jobPaths(jobs).map((p) => ({ p, t: pathTime(jobs, p) })).sort((a, b) => b.t - a.t);
    return {
      text: `A firm plans to ${pickProject(rng)}. The table shows three estimates of the time of each activity, in ${u}. What is the expected length of the project in ${u}?`,
      tables: [pertTable(jobs)],
      conventions: [FORMULA, FINISH_START],
      hints: ['First turn the three estimates of each activity into one expected time.'],
      working: [
        ...jobs.map((j) => ({ title: `Activity ${j.id}`, text: teText(j) })),
        { title: 'Paths', text: paths.map((x) => `${jobPath(x.p)}: ${x.t}`).join('; ') },
      ],
      explanation: `The expected length is the expected time of the longest path, ${jobPath(c.path)}: ${c.mean}.`,
      answer: c.mean,
      errors: [
        err(likely, 'Used the most likely times.', 'The expected time also weighs the best and the worst case.', true),
        err(longest((j) => j.pessimistic), 'Used the pessimistic times.', 'That is the worst case for every activity at once.'),
        err(longest((j) => j.optimistic), 'Used the optimistic times.', 'That is the best case for every activity at once.'),
        err(at(paths, paths.length - 1).t, 'Took the shortest path.', 'The project waits for its longest path.'),
        err(sum(jobs.map((j) => j.time)), 'Added up all activities.', 'Paths run side by side.'),
      ].filter((x) => x.value !== c.mean),
    };
  },
  check: (q) => criticalSpread(readPert(q)).mean,
});

const PATTERNS = [[1, 2, 2], [2, 4, 4], [3, 4], [2, 3, 6], [1, 1, 1, 1], [2, 2, 2, 2], [1, 2, 2, 4], [1, 1, 3, 5]] as const;
const sdPath = figureTemplate({
  id: 'T26.standard-deviation-of-the-critical-path',
  conceptId: 'c4',
  difficulty: 'medium',
  format: PLAIN,
  build(rng) {
    const u = pickUnit(rng);
    const sds = rng.shuffle(rng.pick(PATTERNS));
    const xs = sds.map((sd, i) => ({ id: 'ABCD'.charAt(i), ...estimateFor(rng, rng.int(2 * sd + 3, 2 * sd + 14), sd) }));
    if (xs.some((x) => x.optimistic < 1)) return null;
    const s = pathSpread(xs);
    return {
      text: `The critical path of a project to ${pickProject(rng)} consists of the activities below. Their three estimates are in ${u}. What is the standard deviation of the length of this path, in ${u}?`,
      tables: [estimateTable(xs)],
      conventions: [FORMULA, 'The times of the activities do not depend on each other.'],
      hints: ['Which measure of spread may be added up: the standard deviation or its square?'],
      working: [
        ...xs.map((x) => ({ title: `Variance of ${x.id}`, text: `((${x.pessimistic} − ${x.optimistic}) ÷ 6)² = ${sdOf(x)}² = ${variance(x)}` })),
        { title: 'Variance of the path', text: `${xs.map((x) => variance(x)).join(' + ')} = ${s.variance}` },
        { title: 'Standard deviation', text: `√${s.variance} = ${s.sd}` },
      ],
      explanation: 'Variances are added, and then the root is taken. A slow activity is often made up for by a fast one, so the path strays less than the sum of the single deviations.',
      answer: s.sd,
      errors: [
        err(sum(sds), 'Added up the standard deviations.', 'Only variances may be added.', true),
        err(s.variance, 'Gave the variance.', 'The standard deviation is its root.'),
        err(Math.max(...sds), 'Took the largest single deviation.', 'All activities of the path add to its spread.'),
        err(sum(sds) / sds.length, 'Took the average of the deviations.', 'A longer chain has more spread than one of its links.'),
        err(Math.sqrt(sum(sds)), 'Took the root of the sum of the deviations.', 'Square each of them first.'),
      ],
    };
  },
  check: (q) => Math.sqrt(sum(readPert(q).map((x) => (x.pessimistic - x.optimistic) ** 2))) / 6,
});

// ---------------------------------------------------------------- c5: the chance of meeting a date

const zValue = figureTemplate({
  id: 'T26.distance-of-a-date-in-deviations',
  conceptId: 'c5',
  difficulty: 'medium',
  format: PLAIN,
  build(rng) {
    const u = pickUnit(rng);
    const sd = rng.int(2, 6);
    const mean = rng.int(30, 90);
    const z = rng.pick([0.5, 1, 1.5, 2, 2.5]);
    const gap = z * sd;
    if (!Number.isInteger(gap)) return null;
    const late = rng.next() < 0.6;
    const date = late ? mean + gap : mean - gap;
    return {
      text: `The critical path of a project to ${pickProject(rng)} has an expected length of ${span(mean, u)} and a variance of ${sd * sd}. The client wants the work to be finished within ${span(date, u)}. How many standard deviations does this date lie ${late ? 'after' : 'before'} the expected end?`,
      hints: ['The variance is a square. What is its root?'],
      working: [
        { title: 'Standard deviation', text: `√${sd * sd} = ${sd}` },
        { title: 'Distance', text: `${late ? `${date} − ${mean}` : `${mean} − ${date}`} = ${gap}` },
        { title: 'In standard deviations', text: `${gap} ÷ ${sd} = ${shown(z)}` },
      ],
      explanation: `This figure is called z${late ? '' : `, here with a minus sign, as the date comes before the expected end`}. With it, the table of the normal curve can be read for any project.`,
      answer: z,
      errors: [
        err(gap / (sd * sd), 'Divided by the variance.', `Take the root first: √${sd * sd} = ${sd}.`, true),
        err(gap, 'Gave the distance itself.', 'It has to be divided by the standard deviation.'),
        err(gap / Math.sqrt(sd), 'Took the root twice.', `The standard deviation is ${sd}.`),
        err(date / mean, 'Divided the date by the expected length.', 'What counts is the distance between them.'),
      ],
    };
  },
  check: (q) => Math.abs(grab(q, /finished within (\d+)/) - grab(q, /length of (\d+)/)) / Math.sqrt(grab(q, /variance of (\d+)/)),
});

const Z_SET = [0.25, 0.5, 0.75, 1, 1.25, 1.5, 1.75, 2] as const;
const chance = figureTemplate({
  id: 'T26.chance-of-meeting-a-date',
  conceptId: 'c5',
  difficulty: 'medium',
  format: PERCENT,
  build(rng) {
    const u = pickUnit(rng);
    const sd = rng.int(2, 8);
    const mean = rng.int(35, 95);
    const z = rng.pick(Z_SET);
    const gap = z * sd;
    if (!Number.isInteger(gap)) return null;
    const late = rng.next() < 0.5;
    const date = late ? mean + gap : mean - gap;
    const area = tableArea(z);
    const answer = pct(late ? 0.5 + area : 0.5 - area);
    return {
      text: `The critical path of a project to ${pickProject(rng)} has an expected length of ${span(mean, u)} and a standard deviation of ${span(sd, u)}. What is the chance that the project is finished within ${span(date, u)}?`,
      tables: [areaTable(around(z))],
      conventions: [BELL, HALF, ONE_PATH],
      hints: ['Is the date before or after the expected end? So is the chance above or below 50%?'],
      working: [
        { title: 'z', text: `(${date} − ${mean}) ÷ ${sd} = ${late ? '' : '−'}${shown(z)}` },
        { title: 'Area from the table', text: toDecimals(area, 4) },
        { title: 'Chance', text: `0.5 ${late ? '+' : '−'} ${toDecimals(area, 4)} = ${toDecimals(0.5 + (late ? area : -area), 4)}` },
      ],
      explanation: `${late ? 'The date lies after the expected end, so the half before it is added to the area.' : 'The date lies before the expected end, so the area is taken off the half.'} The chance is ${toDecimals(answer, 2)}%.`,
      answer,
      errors: [
        err(pct(area), 'Gave the area itself.', 'The table counts from the middle, and not from the start.', true),
        err(100 - answer, late ? 'Gave the chance of being late.' : 'Added the area though the date is early.', late ? 'Finishing in time is the larger part here.' : 'Before the expected end the chance is below 50%.'),
        err(pct(2 * area), 'Doubled the area.', 'That is the chance to end within this distance on either side.'),
        err((date / mean) * (late ? 50 : 100), 'Compared the two lengths of time.', 'A chance follows from z and the normal curve.'),
        err(50, 'Took both outcomes as equally likely.', 'That is so only for the expected end itself.'),
        err(pct(0.5 + (late ? 1 : -1) * tableArea(z + 0.25)), 'Read the next line of the table.', `z is ${shown(z)}.`),
      ],
    };
  },
  check: (q) => {
    const [mean, sd, date] = [grab(q, /length of (\d+)/), grab(q, /deviation of (\d+)/), grab(q, /finished within (\d+)/)];
    const area = readArea(q, Math.abs(date - mean) / sd);
    return 100 * (date > mean ? 0.5 + area : 0.5 - area);
  },
});

const chanceNetwork = figureTemplate({
  id: 'T26.chance-from-the-whole-network',
  conceptId: 'c5',
  difficulty: 'complex',
  format: PERCENT,
  build(rng) {
    const u = pickUnit(rng);
    const jobs = drawPert(rng);
    if (!jobs) return null;
    const c = criticalSpread(jobs);
    const z = rng.pick([0.5, 1, 1.5, 2]);
    const gap = z * c.sd;
    if (!Number.isInteger(gap)) return null;
    const late = rng.next() < 0.5;
    const date = c.mean + (late ? gap : -gap);
    const area = tableArea(z);
    const answer = pct(late ? 0.5 + area : 0.5 - area);
    const on = c.path.map((id) => at(jobs.filter((j) => j.id === id), 0));
    const loose = Math.round((gap / sum(on.map(sdOf))) * 100) / 100;
    return {
      text: `A firm plans to ${pickProject(rng)}. The table shows three estimates of the time of each activity, in ${u}. What is the chance that the project is finished within ${span(date, u)}?`,
      tables: [pertTable(jobs), areaTable([0.5, 1, 1.5, 2])],
      conventions: [FORMULA, BELL, HALF, ONE_PATH],
      hints: ['Expected times first, then the critical path, then its variance, and z last.'],
      working: [
        { title: 'Expected times', text: jobs.map((j) => `${j.id} ${j.time}`).join(', ') },
        { title: 'Critical path', text: `${jobPath(c.path)}: ${c.mean}` },
        { title: 'Its variance', text: `${on.map((j) => variance(j)).join(' + ')} = ${c.variance}, so the standard deviation is ${c.sd}` },
        { title: 'z', text: `(${date} − ${c.mean}) ÷ ${c.sd} = ${late ? '' : '−'}${shown(z)}` },
        { title: 'Chance', text: `0.5 ${late ? '+' : '−'} ${toDecimals(area, 4)} = ${toDecimals(0.5 + (late ? area : -area), 4)}` },
      ],
      explanation: `Only the activities of the critical path go into the variance. The chance is ${toDecimals(answer, 2)}%.`,
      answer,
      errors: [
        err(100 - answer, late ? 'Took the area off the half.' : 'Added the area to the half.', late ? 'The date lies after the expected end, so the chance is above 50%.' : 'The date lies before the expected end, so the chance is below 50%.', true),
        err(pct(area), 'Gave the area itself.', 'The table counts from the middle of the curve.'),
        err(pct(0.5 + (late ? 1 : -1) * tableArea(loose)), 'Added up the standard deviations.', 'Add the variances, and take the root of the sum.'),
        err(pct(0.5 + (late ? 1 : -1) * tableArea(gap / Math.sqrt(sum(jobs.map((j) => variance(j)))))), 'Added the variances of all activities.', `Only ${listed(c.path)} lie on the critical path.`),
        err(50, 'Took both outcomes as equally likely.', 'That is so only for the expected end itself.'),
      ],
    };
  },
  check: (q) => {
    const c = criticalSpread(readPert(q));
    const date = grab(q, /finished within (\d+)/);
    const area = readArea(q, Math.abs(date - c.mean) / c.sd);
    return 100 * (date > c.mean ? 0.5 + area : 0.5 - area);
  },
});

const between = figureTemplate({
  id: 'T26.chance-of-ending-between-two-dates',
  conceptId: 'c5',
  difficulty: 'complex',
  format: PERCENT,
  build(rng) {
    const u = pickUnit(rng);
    const sd = rng.int(2, 8);
    const mean = rng.int(40, 95);
    const [a, b] = [rng.pick(Z_SET), rng.pick(Z_SET)];
    const same = rng.next() < 0.5;
    if (a === b || !Number.isInteger(a * sd) || !Number.isInteger(b * sd) || (same && a > b)) return null;
    // Both dates after the expected end, or one on each side of it.
    const [from, to] = [mean + (same ? a : -a) * sd, mean + b * sd];
    const [x, y] = [tableArea(a), tableArea(b)];
    const answer = pct(same ? y - x : x + y);
    const extra = Z_SET.filter((z) => z !== a && z !== b)[same ? 0 : 3] as number;
    return {
      text: `The critical path of a project to ${pickProject(rng)} has an expected length of ${span(mean, u)} and a standard deviation of ${span(sd, u)}. What is the chance that the project ends between ${from} and ${to} ${u} after its start?`,
      tables: [areaTable([a, b, extra])],
      conventions: [BELL, HALF, ONE_PATH],
      hints: ['Draw the curve and mark both dates. On which sides of the middle do they lie?'],
      working: [
        { title: `z of ${from}`, text: `(${from} − ${mean}) ÷ ${sd} = ${same ? '' : '−'}${shown(a)}, area ${toDecimals(x, 4)}` },
        { title: `z of ${to}`, text: `(${to} − ${mean}) ÷ ${sd} = ${shown(b)}, area ${toDecimals(y, 4)}` },
        { title: 'Between them', text: same ? `${toDecimals(y, 4)} − ${toDecimals(x, 4)} = ${toDecimals(y - x, 4)}` : `${toDecimals(x, 4)} + ${toDecimals(y, 4)} = ${toDecimals(x + y, 4)}` },
      ],
      explanation: same ? 'Both dates lie on the same side of the middle, so the smaller area is a part of the larger one and is taken off.' : 'The dates lie on different sides of the middle, so the two areas stand beside each other and are added.',
      answer,
      errors: [
        err(pct(same ? x + y : Math.abs(y - x)), same ? 'Added the areas.' : 'Took one area off the other.', same ? 'They overlap, as both start from the middle.' : 'They lie on different sides of the middle.', true),
        err(pct(0.5 + y), 'Gave the chance of ending by the later date.', 'An end before the first date must be left out.'),
        err(pct(y), 'Took the area of the later date only.', 'The first date has to be brought in.'),
        err(pct(x), 'Took the area of the first date only.', 'The later date has to be brought in.'),
        err(pct(0.5 - y), 'Gave the chance of ending after the later date.', 'The question asks for the time between the two.'),
      ],
    };
  },
  check: (q) => {
    const [mean, sd] = [grab(q, /length of (\d+)/), grab(q, /deviation of (\d+)/)];
    const below = (d: number) => 0.5 + Math.sign(d - mean) * readArea(q, Math.abs(d - mean) / sd);
    return 100 * (below(grab(q, /and (\d+) (?:days|weeks) after its start/)) - below(grab(q, /ends between (\d+)/)));
  },
});

const twoCritical = figureTemplate({
  id: 'T26.careful-chance-with-two-critical-paths',
  conceptId: 'c4',
  difficulty: 'complex',
  format: PERCENT,
  build(rng) {
    const u = pickUnit(rng);
    const mean = rng.int(35, 90);
    const [a, b] = rng.pick([[2, 4], [3, 6], [4, 8], [2, 8], [3, 4], [4, 6], [4, 5]] as const);
    const gap = rng.pick([4, 5, 6, 8, 10, 12]);
    const [za, zb] = [gap / a, gap / b];
    if (za > 2.5 || zb < 0.5 || !Number.isInteger(za * 4) || !Number.isInteger(zb * 4)) return null;
    const flip = rng.next() < 0.5;
    const rows = flip ? [['P', b], ['Q', a]] as const : [['P', a], ['Q', b]] as const;
    const answer = pct(0.5 + tableArea(zb));
    const both = Math.round((gap / Math.sqrt(a * a + b * b)) * 100) / 100;
    return {
      text: `A project to ${pickProject(rng)} has two paths with the same expected length of ${span(mean, u)}. The table shows the variances. The firm has to name the chance of finishing within ${span(mean + gap, u)}. To be careful, it uses the path that gives the lower chance. What chance does it name?`,
      tables: [table(['Critical path', 'Variance'], rows.map(([id, sd]) => [id, String(sd * sd)])), areaTable([za, zb])],
      conventions: ['The time of each path follows a normal curve.', HALF],
      hints: ['With which path is an end after this date more likely?'],
      working: [
        ...rows.map(([id, sd]) => ({ title: `Path ${id}`, text: `z = (${mean + gap} − ${mean}) ÷ √${sd * sd} = ${gap} ÷ ${sd} = ${shown(gap / sd)}; chance ${toDecimals(0.5 + tableArea(gap / sd), 4)}` })),
        { title: 'Lower of the two', text: `${toDecimals(answer, 2)}%` },
      ],
      explanation: `For a date after the expected end, the path with the larger variance gives the lower chance. Even that is still a little too high, as both paths must be finished in time.`,
      answer,
      errors: [
        err(pct(0.5 + tableArea(za)), 'Used the path with the smaller variance.', 'It strays less, so it gives the higher chance.', true),
        err(pct((1 + tableArea(za) + tableArea(zb)) / 2), 'Took the average of the two chances.', 'The careful firm names the lower one.'),
        err(pct(1 - (0.5 - tableArea(za)) * (0.5 - tableArea(zb))), 'Gave the chance that at least one path is in time.', 'The project needs both.'),
        err(pct(0.5 + tableArea(both)), 'Added the variances of the two paths.', 'Variances are added along one path only. These two run side by side.'),
        err(pct(tableArea(zb)), 'Gave the area itself.', 'The half before the expected end has to be added.'),
        err(pct(0.5 - tableArea(zb)), 'Gave the chance of being late.', 'The question asks for finishing in time.'),
      ],
    };
  },
  check: (q) => {
    const gap = grab(q, /finishing within (\d+)/) - grab(q, /length of (\d+)/);
    return 100 * Math.min(...['P', 'Q'].map((id) => 0.5 + readArea(q, gap / Math.sqrt(val(q, id)))));
  },
});

const penalty = figureTemplate({
  id: 'T26.penalty-to-be-expected',
  conceptId: 'c5',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const u = pickUnit(rng);
    const sd = rng.int(2, 8);
    const mean = rng.int(35, 95);
    const z = rng.pick(Z_SET);
    if (!Number.isInteger(z * sd)) return null;
    const date = mean + z * sd;
    const area = tableArea(z);
    const amount = rng.int(4, 60) * 10000;
    const answer = Math.round((0.5 - area) * amount);
    return {
      text: `The critical path of a project to ${pickProject(rng)} has an expected length of ${span(mean, u)} and a standard deviation of ${span(sd, u)}. If the project takes more than ${span(date, u)}, the firm must pay a fixed penalty of ${rupees(amount)}. What penalty is to be expected on average?`,
      tables: [areaTable(around(z))],
      conventions: [BELL, HALF, ONE_PATH],
      hints: ['How likely is it that the penalty falls due?'],
      working: [
        { title: 'z', text: `(${date} − ${mean}) ÷ ${sd} = ${shown(z)}, area ${toDecimals(area, 4)}` },
        { title: 'Chance of being late', text: `0.5 − ${toDecimals(area, 4)} = ${toDecimals(0.5 - area, 4)}` },
        { title: 'Expected penalty', text: `${toDecimals(0.5 - area, 4)} × ${rupees(amount)} = ${rupees(answer)}` },
      ],
      explanation: 'The penalty is due only if the project ends after the date. That is the part of the curve on the right of z.',
      answer,
      errors: [
        err(Math.round((0.5 + area) * amount), 'Used the chance of finishing in time.', 'In that case no penalty is due.', true),
        err(Math.round(area * amount), 'Used the area of the table as the chance.', 'The area runs from the middle to the date. The late part lies beyond it.'),
        err(amount / 2, 'Took both outcomes as equally likely.', `The date lies ${span(date - mean, u)} after the expected end, so a delay is less likely.`),
        err(Math.round((0.5 - tableArea(z + 0.25)) * amount), 'Read the next line of the table.', `z is ${shown(z)}.`),
      ],
    };
  },
  check: (q) => {
    const [mean, sd, date] = [grab(q, /length of (\d+)/), grab(q, /deviation of (\d+)/), grab(q, /more than (\d+)/)];
    return (0.5 - readArea(q, (date - mean) / sd)) * grab(q, /penalty of (₹ ?[\d,]+)/);
  },
});

// ---------------------------------------------------------------- c6: the date for a wanted chance

const LEVELS = [[80, 0.84], [90, 1.28], [95, 1.65], [99, 2.33]] as const;
const levelTable = () => table(['Chance of being in time', 'z'], LEVELS.map(([c, z]) => [`${c}%`, toDecimals(z, 2)]));
const zFor = (q: Parameters<typeof val>[0]) => Number(cell(q, `${grab(q, /chance of (\d+)%/)}%`));

const promise = figureTemplate({
  id: 'T26.date-for-a-wanted-chance',
  conceptId: 'c6',
  difficulty: 'medium',
  format: PLAIN,
  build(rng) {
    const u = pickUnit(rng);
    const sd = rng.pick([2, 3, 4, 5, 6, 8, 10]);
    const mean = rng.int(35, 95);
    const [level, z] = rng.pick(LEVELS);
    const answer = mean + z * sd;
    return {
      text: `The critical path of a project to ${pickProject(rng)} has an expected length of ${span(mean, u)} and a variance of ${sd * sd}. The firm wants to promise a date that it keeps with a chance of ${level}%. How many ${u} after the start must this date be?`,
      tables: [levelTable()],
      conventions: [BELL, ONE_PATH],
      hints: ['How many standard deviations of reserve are needed?'],
      working: [
        { title: 'Standard deviation', text: `√${sd * sd} = ${sd}` },
        { title: 'Reserve', text: `${toDecimals(z, 2)} × ${sd} = ${shown(z * sd)}` },
        { title: 'Date', text: `${mean} + ${shown(z * sd)} = ${shown(answer)}` },
      ],
      explanation: `The expected end alone would be kept in only half of all cases. The reserve of ${shown(z)} standard deviations lifts the chance to ${level}%.`,
      answer,
      errors: [
        err(mean + z * sd * sd, 'Multiplied z by the variance.', `Take the root first: √${sd * sd} = ${sd}.`, true),
        err(mean - z * sd, 'Took the reserve off the expected length.', `That date would be kept with a chance of only ${100 - level}%.`),
        err(mean + z, 'Added z itself.', 'z counts standard deviations, not days or weeks.'),
        err(mean, 'Gave the expected end.', 'It is kept in only half of all cases.'),
        err((mean * level) / 50, 'Raised the length in line with the chance.', 'A chance is not in proportion to time.'),
      ],
    };
  },
  check: (q) => grab(q, /length of (\d+)/) + zFor(q) * Math.sqrt(grab(q, /variance of (\d+)/)),
});

const mustCut = figureTemplate({
  id: 'T26.time-to-be-cut-for-a-wanted-chance',
  conceptId: 'c6',
  difficulty: 'complex',
  format: PLAIN,
  build(rng) {
    const u = pickUnit(rng);
    const sd = rng.pick([3, 4, 5, 6, 8, 10]);
    const mean = rng.int(45, 95);
    const [level, z] = rng.pick(LEVELS);
    const date = mean + rng.int(-3, 5);
    const answer = z * sd - (date - mean);
    if (answer < 1 || date === mean) return null;
    return {
      text: `The critical path of a project to ${pickProject(rng)} has an expected length of ${span(mean, u)} and a standard deviation of ${span(sd, u)}. The client insists on an end within ${span(date, u)}, and the firm wants to keep this date with a chance of ${level}%. By how many ${u} must it shorten the expected length?`,
      tables: [levelTable()],
      conventions: [BELL, ONE_PATH, 'The standard deviation stays the same when the path is shortened.'],
      hints: ['How far before the date of the client must the expected end lie?'],
      working: [
        { title: 'Reserve needed', text: `${toDecimals(z, 2)} × ${sd} = ${shown(z * sd)}` },
        { title: 'Expected length wanted', text: `${date} − ${shown(z * sd)} = ${shown(date - z * sd)}` },
        { title: 'To be cut', text: `${mean} − ${shown(date - z * sd)} = ${shown(answer)}` },
      ],
      explanation: `The expected end must lie ${shown(z * sd)} before the date. ${date > mean ? `${span(date - mean, u)} of this reserve ${date - mean === 1 ? 'is' : 'are'} there already.` : `The date lies ${span(mean - date, u)} before the expected end, so this has to be won as well.`}`,
      answer,
      errors: [
        err(z * sd, `Left the distance between ${mean} and ${date} out.`, 'Only the difference between the length now and the length wanted has to be cut.', true),
        err(z * sd + (date - mean), 'Counted the distance the wrong way.', date > mean ? 'A date after the expected end is a reserve already.' : 'A date before the expected end makes the cut larger.'),
        err(date - z * sd, 'Gave the expected length that is wanted.', 'The question asks by how much the length must fall.'),
        err(Math.abs(date - mean), 'Cut only until the expected end meets the date.', 'The chance would then be 50%.'),
      ],
    };
  },
  check: (q) => grab(q, /length of (\d+)/) + zFor(q) * grab(q, /deviation of (\d+)/) - grab(q, /end within (\d+)/),
});

export const figureTemplates: Template[] = [
  expected, sdOne, leastSure,
  missing, changed, lengthOf, sdPath, zValue, chance, promise,
  chanceNetwork, between, twoCritical, penalty, mustCut,
].map(twoMarks) as unknown as Template[];
