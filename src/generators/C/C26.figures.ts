/**
 * C26 figure templates: standard hours, labour cost, rate, efficiency, idle time, mix of grades and
 * yield variances, figures worked back, and reports that combine material and labour. Each `check`
 * works the figure again from the printed question.
 */
import type { McqQuestion, Table } from '@/content/types';
import { table } from '@/content/rich';
import { isWhole } from '@/engine/math/money';
import { costVariances } from '@/engine/costing/variances';
import type { Template } from '../api';
import type { Rng } from '../rng';
import { COUNT, RUPEES, amounts, count, err, figureTemplate, grab, pickFirm, pickMonth, pickProduct, rupees, sum, val } from './costing.shared';
import { twoMarks } from './C22.shared';
import { dot, side, signedIn, varianceTemplate, way } from './C25.shared';

export const RATE_ON_PAID = 'The rate variance is worked on the hours paid.';
export const IDLE_APART = 'Idle time is shown apart from efficiency, at the standard rate. Efficiency is worked on the hours actually worked.';
export const NO_IDLE = 'There was no idle time.';
export const GANG_MIX = 'The mix variance compares the hours worked by each grade with the same total in the standard mix, at standard rates.';
export const GANG_YIELD = 'The yield variance compares the standard hours for the output with the total hours worked in the standard mix, at standard rates.';

/** One grade: output, standards, hours paid and worked. */
function crew(rng: Rng, withIdle: boolean) {
  const per = rng.int(2, 6);
  const units = rng.step(200, 900, 20);
  const standard = units * per;
  const worked = standard + rng.pick([-1, 1]) * rng.step(20, 120, 10);
  const idle = withIdle ? rng.step(20, 90, 5) : 0;
  const paid = worked + idle;
  const sr = rng.int(60, 150);
  const ar = sr + rng.pick([-6, -5, -4, -3, -2, 2, 3, 4, 5, 6]);
  return { per, units, standard, worked, idle, paid, sr, ar, v: costVariances([{ standard, standardPrice: sr, actual: paid, actualPrice: ar, idle }]) };
}

const GRADES = ['Skilled', 'Semi-skilled', 'Unskilled'] as const;
interface Gang { names: string[]; std: number[]; act: number[]; sr: number[]; ar: number[]; week: number; lost: number; run: number; pace: number; output: number; hours: number; v: ReturnType<typeof costVariances> }

/** A gang whose make-up differs from the standard one, though the number of workers is the same. */
function gang(rng: Rng, k: 2 | 3): Gang | null {
  const names = k === 2 ? [GRADES[0], GRADES[2]] : [...GRADES];
  const std = names.map(() => rng.int(4, 16));
  const shift = names.map(() => rng.int(-4, 4));
  shift[k - 1] = -sum(shift.slice(0, -1));
  const act = std.map((m, i) => m + shift[i]!);
  if (shift.some((s) => s === 0) || act.some((m) => m < 2)) return null;
  const low = rng.int(50, 80);
  const sr = (k === 2 ? [low + rng.int(40, 70), low] : [low + rng.int(45, 70), low + rng.int(15, 35), low]);
  const ar = sr.map((r) => r + rng.pick([-3, -2, -1, 1, 2, 3, 4]));
  const week = rng.pick([40, 44, 48]);
  const lost = rng.int(2, 6);
  const run = week - lost;
  const hours = run + rng.pick([-3, -2, -1, 1, 2, 3]);
  if (hours === week) return null;
  const pace = rng.pick([5, 8, 10, 12, 15, 20, 25]);
  const v = costVariances(names.map((_, i) => ({ standard: std[i]! * hours, standardPrice: sr[i]!, actual: act[i]! * week, actualPrice: ar[i]!, idle: act[i]! * lost })));
  return { names, std, act, sr, ar, week, lost, run, pace, output: pace * hours, hours, v };
}

const gangTable = (g: Gang): Table =>
  table(['Grade', 'Workers in the standard gang', 'Workers in the actual gang', 'Standard rate an hour', 'Rate paid an hour'], g.names.map((m, i) => [m, String(g.std[i]), String(g.act[i]), rupees(g.sr[i]!), rupees(g.ar[i]!)]));
const gangText = (g: Gang, firm: string) =>
  `A gang at ${firm} should make ${count(g.pace)} units an hour. In a week it was paid for ${g.week} hours, but ${g.lost} of them were lost in a power failure. It made ${count(g.output)} units.`;
const readGang = (q: McqQuestion) => ({
  rows: (q.prompt.tables?.[0]?.rows ?? []).map(([m = '']) => ({ std: val(q, m, 1), act: val(q, m, 2), sr: val(q, m, 3) })),
  run: grab(q, /paid for (\d+) hours/) - grab(q, /but (\d+) of them/),
  needed: grab(q, /made ([\d,]+) units/) / grab(q, /should make ([\d,]+) units/),
});

// ---------------------------------------------------------------- standard hours and the cost variance

const standardHours = figureTemplate({
  id: 'C26.standard-hours-produced',
  conceptId: 'c1',
  difficulty: 'easy',
  format: COUNT,
  build(rng) {
    const [a, b] = [pickProduct(rng), pickProduct(rng)];
    if (a.many === b.many) return null;
    const [ua, ub] = [rng.step(100, 600, 10), rng.step(100, 600, 10)];
    const [ha, hb] = [rng.int(2, 9), rng.int(2, 9)];
    const answer = ua * ha + ub * hb;
    const worked = answer + rng.pick([-1, 1]) * rng.step(40, 300, 10);
    if (ha === hb || ua === ub) return null;
    return {
      text: `In ${pickMonth(rng)} the workers of ${pickFirm(rng)} made ${count(ua)} ${a.many} and ${count(ub)} ${b.many}. The standard time is ${ha} hours for the first and ${hb} hours for the second. The workers were paid for ${count(worked)} hours. How many standard hours did they produce?`,
      hints: ['How long should each output have taken?'],
      working: [
        { title: 'First product', text: `${count(ua)} × ${ha} = ${count(ua * ha)} hours` },
        { title: 'Second product', text: `${count(ub)} × ${hb} = ${count(ub * hb)} hours` },
        { title: 'Together', text: `${count(answer)} standard hours` },
      ],
      explanation: `Unlike units cannot be added, but their standard times can: ${count(answer)} hours. This is the time allowed for the output, whatever time was paid.`,
      answer,
      errors: [
        err(worked, 'Gave the hours paid.', 'Standard hours measure the output, not the time spent.', true),
        err(ua * hb + ub * ha, 'Swapped the two standard times.', 'Each output goes with its own time.'),
        err(((ua + ub) * (ha + hb)) / 2, 'Used the simple average of the two times.', 'The outputs differ, so the average gives the wrong weight.'),
        err(2 * answer - worked, 'Added the difference from the hours paid on the wrong side.', 'The hours paid do not enter at all.'),
      ],
    };
  },
  check: (q) => grab(q, /made ([\d,]+)/) * grab(q, /time is (\d+) hours/) + grab(q, / and ([\d,]+) /) * grab(q, /and (\d+) hours for the second/),
});

const unitsBack = figureTemplate({
  id: 'C26.units-from-the-cost-variance',
  conceptId: 'c1',
  difficulty: 'medium',
  format: COUNT,
  build(rng) {
    const x = crew(rng, false);
    const [paid, each] = [x.paid * x.ar, x.per * x.sr];
    if (x.v.cost === 0) return null;
    return {
      text: `The standard for one unit at ${pickFirm(rng)} is ${x.per} hours at ${rupees(x.sr)} an hour. In ${pickMonth(rng)} the wages came to ${rupees(paid)} for ${count(x.paid)} hours. The labour cost variance was ${way(x.v.cost)}. How many units were made?`,
      hints: ['Bring the wages to the standard cost of the output first.'],
      working: [
        { title: 'Standard cost of the output', text: `${rupees(paid)} ${x.v.cost > 0 ? '+' : '−'} ${rupees(Math.abs(x.v.cost))} = ${rupees(paid + x.v.cost)}` },
        { title: 'Standard cost of a unit', text: `${x.per} × ${rupees(x.sr)} = ${rupees(each)}` },
        { title: 'Units', text: `${rupees(paid + x.v.cost)} ÷ ${rupees(each)} = ${count(x.units)}` },
      ],
      explanation: `The variance is ${side(x.v.cost)}, so the output should have cost ${rupees(paid + x.v.cost)}. At ${rupees(each)} a unit, that is ${count(x.units)} units.`,
      answer: x.units,
      errors: [
        err((paid - x.v.cost) / each, 'Moved the variance the wrong way.', `The variance is ${side(x.v.cost)}, so the standard cost is ${x.v.cost > 0 ? 'above' : 'below'} the wages paid.`, true),
        err(paid / each, 'Left out the variance.', 'The wages paid are not the standard cost of the output.'),
        err(x.paid / x.per, 'Divided the hours paid by the standard time.', 'The workers did not keep exactly to the standard time.'),
        err((paid + x.v.cost) / (x.per * x.ar), 'Costed the unit at the rate paid.', 'The standard cost of a unit is at the standard rate.'),
      ],
    };
  },
  check: (q) => {
    const [sr = NaN, paid = NaN] = amounts(q);
    return (paid + (signedIn(q)[0] ?? NaN)) / (sr * grab(q, /is (\d+) hours/));
  },
});

// ---------------------------------------------------------------- one grade

const rateOne = varianceTemplate({
  id: 'C26.labour-rate-variance',
  conceptId: 'c2',
  difficulty: 'easy',
  build(rng) {
    const [p, x] = [pickProduct(rng), crew(rng, true)];
    return {
      text: `Workers were paid ${rupees(x.paid * x.ar)} for ${count(x.paid)} hours, of which ${x.idle} were idle. They made ${count(x.units)} ${p.many}. The standard is ${x.per} hours each at ${rupees(x.sr)} an hour. What is the labour rate variance?`,
      conventions: [RATE_ON_PAID],
      hints: ['What would the hours paid have cost at the standard rate?'],
      working: [
        { title: 'Hours paid at the standard rate', text: `${count(x.paid)} × ${rupees(x.sr)} = ${rupees(x.paid * x.sr)}` },
        { title: 'Wages paid', text: rupees(x.paid * x.ar) },
        { title: 'Variance', text: way(x.v.price) },
      ],
      explanation: `The firm paid ${rupees(x.ar)} an hour and not ${rupees(x.sr)}, and it did so for every hour paid, idle hours too: ${way(x.v.price)}.`,
      answer: x.v.price,
      slips: [
        err(x.worked * (x.sr - x.ar), 'Left out the idle hours.', 'They were paid at the actual rate as well.', true),
        err(x.standard * (x.sr - x.ar), 'Used the standard hours.', 'The difference in rate was met on the hours paid.'),
        err(x.v.cost, 'Compared the wages with the standard cost of the output.', 'That is the whole labour cost variance.'),
        err(x.v.usage, 'Found the efficiency variance.', 'The rate variance compares two rates for the same hours.'),
      ],
    };
  },
  check: (q) => {
    const [wages = NaN, sr = NaN] = amounts(q);
    return grab(q, /for ([\d,]+) hours/) * sr - wages;
  },
});

const efficiencyOne = varianceTemplate({
  id: 'C26.labour-efficiency-variance',
  conceptId: 'c3',
  difficulty: 'easy',
  build(rng) {
    const [p, x] = [pickProduct(rng), crew(rng, false)];
    return {
      text: `The standard time for a line of ${p.many} is ${x.per} hours each, at ${rupees(x.sr)} an hour. In ${pickMonth(rng)}, ${count(x.units)} were made in ${count(x.worked)} hours, and the workers were paid ${rupees(x.ar)} an hour. What is the labour efficiency variance?`,
      conventions: [NO_IDLE],
      hints: ['How many hours should this output have taken?'],
      working: [
        { title: 'Standard hours for the output', text: `${count(x.units)} × ${x.per} = ${count(x.standard)}` },
        { title: `Hours ${x.v.usage > 0 ? 'saved' : 'lost'}`, text: count(Math.abs(x.standard - x.worked)) },
        { title: 'At the standard rate', text: `${count(Math.abs(x.standard - x.worked))} × ${rupees(x.sr)} = ${way(x.v.usage)}` },
      ],
      explanation: `The hours are valued at the standard rate, so that the variance shows only the pace of work: ${way(x.v.usage)}.`,
      answer: x.v.usage,
      slips: [
        err((x.standard - x.worked) * x.ar, 'Valued the hours at the rate paid.', 'The rate paid belongs to the rate variance. Efficiency is valued at the standard rate.', true),
        err(x.v.cost, 'Found the whole cost variance.', 'It also holds the effect of the rate paid.'),
        err(x.v.price, 'Found the rate variance.', 'Efficiency compares hours, not rates.'),
      ],
    };
  },
  check: (q) => (grab(q, /, ([\d,]+) were made/) * grab(q, /is (\d+) hours/) - grab(q, /made in ([\d,]+) hours/)) * (amounts(q)[0] ?? NaN),
});

const idleOne = figureTemplate({
  id: 'C26.idle-time-variance',
  conceptId: 'c4',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const men = rng.step(10, 40, 2);
    const week = rng.pick([40, 44, 48]);
    const minutes = rng.pick([90, 120, 150, 180, 240]);
    const tea = rng.pick([1, 2, 3]);
    const sr = rng.step(60, 140, 2);
    const ar = sr + rng.pick([-6, -4, 4, 6, 8]);
    const answer = (men * minutes * sr) / 60;
    if (!isWhole(answer)) return null;
    return {
      text: `${count(men)} workers at ${pickFirm(rng)} were each paid for ${week} hours in a week. The machines stood still for ${minutes} minutes because of a breakdown. The usual ${tea} ${tea === 1 ? 'hour' : 'hours'} a week for rest and cleaning is part of the standard time. The standard rate is ${rupees(sr)} an hour, and ${rupees(ar)} was paid. What is the idle time variance, which is adverse?`,
      conventions: [IDLE_APART],
      hints: ['Which of the lost time has the standard not allowed for?'],
      working: [
        { title: 'Idle hours', text: `${men} × ${minutes} ÷ 60 = ${count((men * minutes) / 60)}` },
        { title: 'At the standard rate', text: `${count((men * minutes) / 60)} × ${rupees(sr)} = ${rupees(answer)}` },
      ],
      explanation: `Only the breakdown counts, as rest and cleaning are in the standard already. The variance is ${rupees(answer)} adverse.`,
      answer,
      errors: [
        err((men * minutes * ar) / 60, 'Valued the idle hours at the rate paid.', 'The difference in rate is in the rate variance already.', true),
        err((men * minutes * sr) / 60 + men * tea * sr, 'Added the time for rest and cleaning.', 'The standard time already allows for it.'),
        err(men * tea * sr, 'Took the time for rest and cleaning.', 'That is normal and is part of the standard. The breakdown is not.'),
        err((men * minutes * (2 * sr - ar)) / 60, 'Took the difference in rate the wrong way as well.', 'Idle hours are valued at the standard rate.'),
      ],
    };
  },
  check: (q) => (grab(q, /^([\d,]+) workers/) * grab(q, /for (\d+) minutes/) * (amounts(q)[0] ?? NaN)) / 60,
});

const efficiencyIdle = varianceTemplate({
  id: 'C26.efficiency-apart-from-idle-time',
  conceptId: 'c3',
  difficulty: 'medium',
  build(rng) {
    const [p, x] = [pickProduct(rng), crew(rng, true)];
    if (x.v.usage + x.v.idle === 0) return null;
    return {
      text: `${pickFirm(rng)} paid its workers for ${count(x.paid)} hours at ${rupees(x.ar)} an hour. For ${x.idle} of these hours they had to wait, because material came late. They made ${count(x.units)} ${p.many}, for which the standard is ${x.per} hours each at ${rupees(x.sr)} an hour. What is the labour efficiency variance?`,
      conventions: [IDLE_APART],
      hints: ['How many hours did they really work?'],
      working: [
        { title: 'Hours worked', text: `${count(x.paid)} − ${x.idle} = ${count(x.worked)}` },
        { title: 'Standard hours for the output', text: `${count(x.units)} × ${x.per} = ${count(x.standard)}` },
        { title: 'Efficiency variance', text: `${count(Math.abs(x.standard - x.worked))} hours ${x.v.usage > 0 ? 'saved' : 'lost'} × ${rupees(x.sr)} = ${way(x.v.usage)}` },
      ],
      explanation: `The wait was not the workers’ fault, so it is left out. In the ${count(x.worked)} hours they worked, their pace gives ${way(x.v.usage)}. The wait is a separate variance of ${way(x.v.idle)}.`,
      answer: x.v.usage,
      slips: [
        err(x.v.usage + x.v.idle, 'Worked on the hours paid.', 'The idle hours have a variance of their own.', true),
        err(x.v.usage - x.v.idle, 'Added the idle hours to the standard time.', 'Take them off the hours paid instead.'),
        err((x.standard - x.worked) * x.ar, 'Valued the hours at the rate paid.', 'Efficiency is valued at the standard rate.'),
        err(x.v.idle, 'Gave the idle time variance.', 'Efficiency compares the time worked with the time allowed.'),
      ],
    };
  },
  check: (q) => {
    const [, sr = NaN] = amounts(q);
    return grab(q, /made ([\d,]+)/) * grab(q, /is (\d+) hours/) * sr - (grab(q, /for ([\d,]+) hours at/) - grab(q, /For (\d+) of/)) * sr;
  },
});

/** Standard hours worked back from the output of a whole department, whose workers are paid at three rates. */
const departmentEfficiency = varianceTemplate({
  id: 'C26.efficiency-of-a-department',
  conceptId: 'c3',
  difficulty: 'complex',
  build(rng) {
    const [each, week, share, pace, sr] = [rng.pick([10, 20]), rng.pick([40, 48]), rng.pick([5, 10]), rng.pick([20, 25, 40, 50]), rng.int(60, 130)];
    const groups = [each, each * rng.int(2, 3), each * rng.int(4, 6)];
    const rates = [sr + rng.int(3, 6), sr, sr - rng.int(1, 2)];
    const men = sum(groups);
    const paid = men * week;
    const idle = (paid * share) / 100;
    const output = Math.round((pace * week * (100 - share)) / 100) + pace * rng.pick([-6, -5, -4, -3, -2, 3, 4, 5, 6]);
    const [standard, worked] = [(output / pace) * men, paid - idle];
    if (![idle, standard].every(isWhole) || standard === paid || standard === worked) return null;
    const answer = (standard - worked) * sr;
    const wages = dot(groups, rates) * week;
    return {
      text: `A department of ${men} workers at ${pickFirm(rng)} should make ${pace} units in an hour. In a week of ${week} hours it made ${count(output)} units. Of the time paid, ${share}% was lost in a breakdown. The standard rate is ${rupees(sr)} an hour for every worker. What is the labour efficiency variance?`,
      tables: [table(['Group', 'Number of workers', 'Rate paid an hour'], ['Senior', 'Regular', 'New'].map((g, i) => [g, String(groups[i]), rupees(rates[i]!)]))],
      conventions: [IDLE_APART],
      hints: ['For how many hours should the department have run to make this output?', 'One hour of the department is an hour of every worker in it.'],
      working: [
        { title: 'Standard hours for the output', text: `${count(output)} ÷ ${pace} × ${men} workers = ${count(standard)}` },
        { title: 'Hours worked', text: `${men} × ${week} = ${count(paid)} paid, less ${share}% = ${count(worked)}` },
        { title: 'Efficiency variance', text: `${count(Math.abs(standard - worked))} hours ${answer > 0 ? 'saved' : 'lost'} × ${rupees(sr)} = ${way(answer)}` },
      ],
      explanation: `The output is worth ${count(standard)} hours of work, and ${count(worked)} were worked: ${way(answer)}. The three rates of pay matter only for the rate variance.`,
      answer,
      slips: [
        err((standard - paid) * sr, 'Worked on the hours paid.', 'The idle hours have a variance of their own.', true),
        err(standard * sr - wages, 'Gave the whole labour cost variance.', 'It also holds the rate and idle time variances.'),
        err(-idle * sr, 'Gave the idle time variance.', 'Efficiency compares the time worked with the time allowed.'),
      ],
    };
  },
  check: (q) => {
    const men = sum(['Senior', 'Regular', 'New'].map((g) => val(q, g, 1)));
    const run = (grab(q, /week of (\d+) hours/) * (100 - grab(q, /paid, (\d+)% was/))) / 100;
    return (grab(q, /it made ([\d,]+) units/) / grab(q, /should make (\d+) units/) - run) * men * (amounts(q)[0] ?? NaN);
  },
});

const wagesBack = figureTemplate({
  id: 'C26.wages-paid-worked-back',
  conceptId: 'c2',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const [p, x] = [pickProduct(rng), crew(rng, false)];
    const wages = x.paid * x.ar;
    return {
      text: `In ${pickMonth(rng)}, ${pickFirm(rng)} made ${count(x.units)} ${p.many}. The standard is ${x.per} hours each at ${rupees(x.sr)} an hour. The labour rate variance was ${way(x.v.price)}, and the efficiency variance ${way(x.v.usage)}. How much was paid in wages?`,
      conventions: [NO_IDLE],
      hints: ['Start from the standard cost of the output.', 'Does an adverse variance raise or lower the actual cost?'],
      working: [
        { title: 'Standard cost of the output', text: `${count(x.units)} × ${x.per} × ${rupees(x.sr)} = ${rupees(x.standard * x.sr)}` },
        { title: 'Cost variance', text: `Rate and efficiency together: ${x.v.cost === 0 ? 'nil' : way(x.v.cost)}` },
        { title: 'Wages paid', text: `${rupees(x.standard * x.sr)} ${x.v.cost > 0 ? '−' : '+'} ${rupees(Math.abs(x.v.cost))} = ${rupees(wages)}` },
      ],
      explanation: `Adverse variances raise the actual cost above standard, and favourable ones lower it. The wages were ${rupees(wages)}.`,
      answer: wages,
      errors: [
        err(x.standard * x.sr + x.v.cost, 'Moved both variances the wrong way.', 'Actual cost = standard cost + adverse variances − favourable ones.', true),
        err(x.standard * x.sr - x.v.price, 'Left out the efficiency variance.', 'The hours also differed from the standard.'),
        err(x.standard * x.sr - x.v.usage, 'Left out the rate variance.', 'The rate also differed from the standard.'),
        err(x.standard * x.sr - x.v.price + x.v.usage, 'Moved the efficiency variance the wrong way.', 'Both variances follow the same rule.'),
      ],
    };
  },
  check: (q) => grab(q, /made ([\d,]+)/) * grab(q, /is (\d+) hours/) * (amounts(q)[0] ?? NaN) - sum(signedIn(q)),
});

const idleBack = figureTemplate({
  id: 'C26.idle-hours-worked-back',
  conceptId: 'c4',
  difficulty: 'complex',
  format: COUNT,
  build(rng) {
    const [p, x] = [pickProduct(rng), crew(rng, true)];
    const u = x.v.usage / x.sr;
    return {
      text: `${pickFirm(rng)} made ${count(x.units)} ${p.many}. The standard is ${x.per} hours each at ${rupees(x.sr)} an hour. The wages were ${rupees(x.paid * x.ar)}. The rate variance was ${way(x.v.price)}, and the efficiency variance ${way(x.v.usage)}. How many hours were idle?`,
      conventions: [RATE_ON_PAID, IDLE_APART],
      hints: ['Find the hours paid from the wages and the rate variance.', 'Find the hours worked from the efficiency variance.'],
      working: [
        { title: 'Hours paid', text: `(${rupees(x.paid * x.ar)} ${x.v.price > 0 ? '+' : '−'} ${rupees(Math.abs(x.v.price))}) ÷ ${rupees(x.sr)} = ${count(x.paid)}` },
        { title: 'Hours worked', text: `${count(x.standard)} standard hours ${u > 0 ? '−' : '+'} ${count(Math.abs(u))} = ${count(x.worked)}` },
        { title: 'Idle hours', text: `${count(x.paid)} − ${count(x.worked)} = ${x.idle}` },
      ],
      explanation: `The firm paid for ${count(x.paid)} hours, but only ${count(x.worked)} were worked, so ${x.idle} were idle.`,
      answer: x.idle,
      errors: [
        err(Math.abs(x.paid - x.standard), 'Compared the hours paid with the standard hours.', 'Part of that gap is efficiency.', true),
        err(Math.abs(u), 'Took the hours of the efficiency variance.', 'They show the pace of work and not the time lost.'),
        err(Math.abs(x.paid - x.standard - u), 'Moved the efficiency variance the wrong way.', `It is ${side(x.v.usage)}, so the hours worked are ${u > 0 ? 'below' : 'above'} the standard hours.`),
        err(Math.abs((x.paid * x.ar) / x.sr - x.worked), 'Left the rate variance in the wages.', 'Take the effect of the rate out before you divide by the standard rate.'),
        err(x.idle + Math.abs(u), 'Added the hours of the efficiency variance.', 'Idle hours are the hours paid less the hours worked.'),
      ],
    };
  },
  check: (q) => {
    const [sr = NaN, wages = NaN] = amounts(q);
    const [rate = NaN, eff = NaN] = signedIn(q);
    return (wages + rate + eff) / sr - grab(q, /made ([\d,]+)/) * grab(q, /is (\d+) hours/);
  },
});

// ---------------------------------------------------------------- two grades

const twoGrades = (id: string, conceptId: string, ask: 'rate' | 'efficiency') =>
  varianceTemplate({
    id,
    conceptId,
    difficulty: 'complex',
    build(rng) {
      const units = rng.step(100, 500, 10);
      const names = ['Skilled', 'Helpers'];
      const per = [rng.int(2, 5), rng.int(1, 4)];
      const low = rng.int(50, 75);
      const sr = [low + rng.int(30, 60), low];
      const ar = sr.map((r) => r + rng.pick([-4, -3, -2, 2, 3, 4, 5]));
      const idle = [rng.step(5, 40, 5), rng.step(5, 40, 5)];
      const worked = per.map((h) => units * h + rng.pick([-1, 1]) * rng.step(10, 60, 5));
      const lines = names.map((_, i) => ({ standard: units * per[i]!, standardPrice: sr[i]!, actual: worked[i]! + idle[i]!, actualPrice: ar[i]!, idle: idle[i]! }));
      const v = costVariances(lines);
      const answer = ask === 'rate' ? v.price : v.usage;
      if (Math.abs(answer) < 200) return null;
      const rates = lines.map((l) => l.actual * (l.standardPrice - l.actualPrice));
      const effs = lines.map((l, i) => (l.standard - worked[i]!) * l.standardPrice);
      const parts = ask === 'rate' ? rates : effs;
      return {
        text: `Two grades of workers at ${pickFirm(rng)} do different work and cannot take each other’s place. In ${pickMonth(rng)} they made ${count(units)} units. What is the total labour ${ask} variance?`,
        tables: [table(['Grade', 'Standard hours a unit', 'Standard rate', 'Hours paid', 'Idle hours', 'Rate paid'], names.map((m, i) => [m, String(per[i]), rupees(sr[i]!), count(lines[i]!.actual), String(idle[i]), rupees(ar[i]!)]))],
        conventions: ask === 'rate' ? [RATE_ON_PAID] : [IDLE_APART],
        hints: ask === 'rate' ? ['On which hours was the rate difference paid?', 'Set a favourable variance off against an adverse one.'] : ['Take the idle hours off first.', 'Set a favourable variance off against an adverse one.'],
        working: [
          ...names.map((m, i) => ({
            title: m,
            text: ask === 'rate'
              ? `${count(lines[i]!.actual)} × (${rupees(sr[i]!)} − ${rupees(ar[i]!)}) = ${way(rates[i]!)}`
              : `${count(lines[i]!.standard)} standard hours against ${count(lines[i]!.actual)} − ${idle[i]} = ${count(worked[i]!)} worked; × ${rupees(sr[i]!)} = ${way(effs[i]!)}`,
          })),
          { title: 'Together', text: way(answer) },
        ],
        explanation: ask === 'rate' ? `Every hour paid, idle or not, carries the difference in rate. Together the two grades give ${way(answer)}.` : `Without the idle hours, the pace of the two grades gives ${way(answer)}. The idle time is a separate variance of ${way(v.idle)}.`,
        answer,
        slips: [
          ask === 'rate'
            ? err(sum(lines.map((l, i) => worked[i]! * (l.standardPrice - l.actualPrice))), 'Left out the idle hours.', 'They were paid at the actual rate as well.', true)
            : err(v.usage + v.idle, 'Left the idle hours in.', 'Efficiency is worked on the hours worked. Idle time has its own variance.', true),
          err(parts[0]! - parts[1]!, 'Took the variance of the helpers the wrong way.', 'Check for each grade whether actual is above or below standard.'),
          err(v.cost, 'Found the whole labour cost variance.', 'It holds rate, idle time and efficiency together.'),
          err(ask === 'rate' ? sum(lines.map((l) => l.standard * (l.standardPrice - l.actualPrice))) : sum(lines.map((l, i) => (l.standard - worked[i]!) * l.actualPrice)), ask === 'rate' ? 'Used the standard hours.' : 'Valued the hours at the rates paid.', ask === 'rate' ? 'The difference was paid on the hours paid.' : 'Efficiency is valued at standard rates.'),
          err(parts[0]!, 'Counted the skilled workers only.', 'The total is for both grades.'),
        ],
      };
    },
    check: (q) => {
      const units = grab(q, /made ([\d,]+) units/);
      return sum((q.prompt.tables?.[0]?.rows ?? []).map(([m = '']) => {
        const [per, sr, paid, idle, ar] = [1, 2, 3, 4, 5].map((c) => val(q, m, c)) as [number, number, number, number, number];
        return ask === 'rate' ? paid * sr - paid * ar : units * per * sr - (paid - idle) * sr;
      }));
    },
  });

// ---------------------------------------------------------------- the gang

const gangMix = (k: 2 | 3, id: string, difficulty: 'medium' | 'complex') =>
  varianceTemplate({
    id,
    conceptId: 'c5',
    difficulty,
    build(rng) {
      const g = gang(rng, k);
      if (g === null || g.v.mix === 0) return null;
      const each = g.names.map((_, i) => (g.std[i]! - g.act[i]!) * g.run * g.sr[i]!);
      return {
        text: `${gangText(g, pickFirm(rng))} What is the labour mix variance (gang composition variance)?`,
        tables: [gangTable(g)],
        conventions: [GANG_MIX, 'Idle time is a separate variance.'],
        hints: ['For how many hours did the gang really work?', 'How many hours of each grade would the standard gang have worked in that time?'],
        working: [
          { title: 'Hours worked by each worker', text: `${g.week} − ${g.lost} = ${g.run}` },
          ...g.names.map((m, i) => ({ title: m, text: `(${g.std[i]} − ${g.act[i]}) × ${g.run} hours × ${rupees(g.sr[i]!)} = ${way(each[i]!)}` })),
          { title: 'Mix variance', text: way(g.v.mix) },
        ],
        explanation: `Both gangs have ${sum(g.std)} workers, but the actual one is ${g.v.mix > 0 ? 'cheaper' : 'dearer'} at standard rates by ${rupees(Math.abs(g.v.mix / g.run))} an hour. Over ${g.run} hours that is ${way(g.v.mix)}.`,
        answer: g.v.mix,
        slips: [
          err((g.v.mix / g.run) * g.week, 'Worked on the hours paid.', 'The idle hours are in the idle time variance already.', true),
          err(g.v.usage, 'Found the efficiency variance.', 'It holds the yield as well as the mix.'),
          err(sum(g.names.map((_, i) => (g.std[i]! - g.act[i]!) * g.run * g.ar[i]!)), 'Valued the hours at the rates paid.', 'Mix is valued at standard rates.'),
          err((g.v.mix / g.run) * g.hours, 'Worked on the standard hours for the output.', 'The mix is a matter of the hours really worked.'),
          err(g.v.yield, 'Found the yield variance.', 'Yield compares hours with output, not one gang with another.'),
        ],
      };
    },
    check: (q) => {
      const { rows, run } = readGang(q);
      return run * (sum(rows.map((r) => r.std * r.sr)) - sum(rows.map((r) => r.act * r.sr)));
    },
  });

const gangYield = varianceTemplate({
  id: 'C26.yield-of-a-gang',
  conceptId: 'c6',
  difficulty: 'complex',
  build(rng) {
    const g = gang(rng, rng.pick([2, 3] as const));
    if (g === null || g.v.usage === 0) return null;
    const cost = dot(g.std, g.sr);
    return {
      text: `${gangText(g, pickFirm(rng))} What is the labour yield variance (sub-efficiency variance)?`,
      tables: [gangTable(g)],
      conventions: [GANG_YIELD, 'Idle time is a separate variance.'],
      hints: ['How many hours should the output have taken?', 'What does an hour of the standard gang cost?'],
      working: [
        { title: 'Standard time for the output', text: `${count(g.output)} ÷ ${g.pace} = ${g.hours} gang hours` },
        { title: 'Time worked', text: `${g.week} − ${g.lost} = ${g.run} hours` },
        { title: 'An hour of the standard gang', text: `${g.std.map((m, i) => `${m} × ${rupees(g.sr[i]!)}`).join(' + ')} = ${rupees(cost)}` },
        { title: 'Yield variance', text: `${Math.abs(g.hours - g.run)} × ${rupees(cost)} = ${way(g.v.yield)}` },
      ],
      explanation: `The output is worth ${g.hours} hours of the standard gang, and ${g.run} hours were worked: ${way(g.v.yield)}. The ${g.lost} idle hours do not count against the pace of work.`,
      answer: g.v.yield,
      slips: [
        err((g.hours - g.week) * cost, 'Left the idle hours in.', 'Idle time has its own variance.', true),
        err(g.v.usage, 'Gave the whole efficiency variance.', 'It also holds the effect of the make-up of the gang.'),
        err((g.hours - g.run) * dot(g.act, g.sr), 'Valued the hours at the cost of the actual gang.', 'Yield is valued for the standard gang. The other effect is the mix.'),
        err((g.hours - g.run) * dot(g.std, g.ar), 'Used the rates paid.', 'Yield is valued at standard rates.'),
        err(g.v.mix, 'Found the mix variance.', 'Mix compares the two gangs and not hours with output.'),
      ],
    };
  },
  check: (q) => {
    const { rows, run, needed } = readGang(q);
    return needed * sum(rows.map((r) => r.std * r.sr)) - run * sum(rows.map((r) => r.std * r.sr));
  },
});

const yieldFromOutput = varianceTemplate({
  id: 'C26.yield-from-the-output',
  conceptId: 'c6',
  difficulty: 'medium',
  build(rng) {
    const per = rng.pick([20, 25, 40, 50]);
    const cost = 100 * rng.int(20, 70);
    const times = rng.int(12, 40);
    const worked = 10 * times;
    const extra = rng.pick([-1, 1]) * rng.step(5, 60, 5);
    const output = per * times + extra;
    const answer = (extra * cost) / per;
    const idle = rng.pick([10, 20]);
    if (!isWhole(answer) || Math.abs(extra) > 0.2 * per * times || (output * 10) % per !== 0) return null;
    return {
      text: `In ${pickFirm(rng)}, 10 hours of the standard gang cost ${rupees(cost)} and should give ${per} units. In ${pickMonth(rng)} the gang was paid for ${worked + idle} hours, of which ${idle} were idle, and made ${count(output)} units. What is the labour yield variance (sub-efficiency variance)?`,
      conventions: ['The yield variance is worked on the hours actually worked. Idle time is a separate variance.', 'The gang had its standard make-up.'],
      hints: ['How many units should the hours worked have given?'],
      working: [
        { title: 'Hours worked', text: `${worked + idle} − ${idle} = ${worked}` },
        { title: 'Standard output of these hours', text: `${worked} ÷ 10 × ${per} = ${count(per * times)} units` },
        { title: 'Yield variance', text: `${Math.abs(extra)} units ${extra > 0 ? 'more' : 'fewer'} × ${rupees(cost)} ÷ ${per} = ${way(answer)}` },
      ],
      explanation: `The hours worked should have given ${count(per * times)} units and gave ${count(output)}. At a standard labour cost of ${rupees(cost)} for ${per} units, the variance is ${way(answer)}.`,
      answer,
      slips: [
        err(answer - (idle * cost) / 10, 'Counted the idle hours as worked.', 'They have a variance of their own.', true),
        err((-idle * cost) / 10, 'Gave the idle time variance.', 'Yield compares output with the hours worked.'),
        err((extra * cost) / 10, 'Divided the cost by the hours and not by the units.', `${rupees(cost)} is the cost of ${per} units.`),
        err(answer + (idle * cost) / 10, 'Added the idle hours to the standard time.', 'Take them off the hours paid instead.'),
      ],
    };
  },
  check: (q) => {
    const [cost = NaN] = amounts(q);
    const [per, paid, idle, output] = [grab(q, /should give (\d+) units/), grab(q, /paid for (\d+) hours/), grab(q, /which (\d+) were idle/), grab(q, /made ([\d,]+) units/)];
    return ((output * 10) / per - (paid - idle)) * (cost / 10);
  },
});

// ---------------------------------------------------------------- material and labour together

const netEffect = varianceTemplate({
  id: 'C26.effect-of-another-material',
  conceptId: 'c7',
  difficulty: 'medium',
  build(rng) {
    const cheap = rng.bool() ? 1 : -1;
    const sp = rng.int(40, 120);
    const cut = rng.int(3, 9);
    const used = rng.step(800, 3000, 50);
    const waste = rng.step(20, 150, 10);
    const hours = rng.step(10, 90, 5);
    const sr = rng.int(60, 130);
    const [price, usage, eff] = [cheap * used * cut, -cheap * waste * sp, -cheap * hours * sr];
    const answer = price + usage + eff;
    if (answer === 0) return null;
    return {
      text: `${pickFirm(rng)} tried ${cheap > 0 ? 'a cheaper' : 'a better and dearer'} material for one month. It used ${count(used)} kg, bought at ${rupees(cut)} a kg ${cheap > 0 ? 'below' : 'above'} the standard price of ${rupees(sp)}. This was ${waste} kg ${cheap > 0 ? 'more' : 'less'} than the standard for the output. The material was ${cheap > 0 ? 'harder' : 'easier'} to work with, and the job took ${hours} ${cheap > 0 ? 'more' : 'fewer'} hours than standard. Workers were paid the standard rate of ${rupees(sr)} an hour. What was the effect on cost, all variances together?`,
      conventions: ['The price variance is worked on the quantity used.', NO_IDLE],
      hints: ['Three variances have the same cause here.'],
      working: [
        { title: 'Material price', text: `${count(used)} × ${rupees(cut)} = ${way(price)}` },
        { title: 'Material usage', text: `${waste} × ${rupees(sp)} = ${way(usage)}` },
        { title: 'Labour efficiency', text: `${hours} × ${rupees(sr)} = ${way(eff)}` },
        { title: 'Together', text: way(answer) },
      ],
      explanation: `The choice of material moved price, usage and labour time. The net effect is ${way(answer)}, so on these figures the change ${answer > 0 ? 'paid' : 'did not pay'}.`,
      answer,
      slips: [
        err(price + usage, 'Left out the effect on labour.', 'The extra or saved hours come from the same material.', true),
        err(price + eff, 'Left out the usage of material.', 'The quantity used also changed.'),
        err(price - usage + eff, 'Took the usage variance the wrong way.', `Using ${cheap > 0 ? 'more' : 'less'} than standard is ${cheap > 0 ? 'adverse' : 'favourable'}.`),
        err(price - cheap * waste * (sp - cheap * cut) + eff, 'Valued the usage at the price paid.', 'Usage is valued at the standard price.'),
        err(price, 'Stopped at the price variance.', 'The material also changed the quantity used and the hours.'),
      ],
    };
  },
  check: (q) => {
    const [cut = NaN, sp = NaN, sr = NaN] = amounts(q);
    const sign = q.prompt.text.includes('below the standard') ? 1 : -1;
    return sign * (grab(q, /used ([\d,]+) kg/) * cut - grab(q, /This was ([\d,]+) kg/) * sp - grab(q, /took ([\d,]+) (?:more|fewer) hours/) * sr);
  },
});

const missingEfficiency = varianceTemplate({
  id: 'C26.efficiency-from-a-cost-report',
  conceptId: 'c7',
  difficulty: 'complex',
  build(rng) {
    const units = rng.step(400, 1500, 50);
    const [m, l] = [rng.int(60, 200), rng.int(80, 240)];
    const one = () => rng.pick([-1, 1]) * rng.step(500, 6000, 100);
    const [price, usage, rate, answer] = [one(), one(), one(), one()] as [number, number, number, number];
    const idle = -rng.step(500, 3000, 100);
    const actual = units * (m + l) - price - usage - rate - idle - answer;
    return {
      text: `${pickFirm(rng)} made ${count(units)} units in ${pickMonth(rng)}. The standard cost of a unit is ${rupees(m)} for material and ${rupees(l)} for labour. Material and wages came to ${rupees(actual)} in all. Every variance but one is shown below. What is the labour efficiency variance?`,
      tables: [table(['Variance', 'Amount'], [['Material price', way(price)], ['Material usage', way(usage)], ['Labour rate', way(rate)], ['Idle time', way(idle)]])],
      conventions: [IDLE_APART],
      hints: ['What is the total variance of material and labour?', 'All the variances add up to it, each with its own direction.'],
      working: [
        { title: 'Standard cost of the output', text: `${count(units)} × ${rupees(m + l)} = ${rupees(units * (m + l))}` },
        { title: 'Total variance', text: `Against ${rupees(actual)}: ${units * (m + l) === actual ? 'nil' : way(units * (m + l) - actual)}` },
        { title: 'The four known variances', text: price + usage + rate + idle === 0 ? 'nil' : way(price + usage + rate + idle) },
        { title: 'Labour efficiency', text: way(answer) },
      ],
      explanation: `The five variances must add up to the gap between standard and actual cost. What the other four leave over is ${way(answer)}.`,
      answer,
      slips: [
        err(answer + idle, 'Left out the idle time.', 'It is a separate variance and must come off as well.', true),
        err(answer + 2 * idle, 'Took the idle time the wrong way.', 'Idle time is always adverse.'),
        err(answer + rate, 'Left out the rate variance.', 'It is a part of the total.'),
        err(answer + price + usage, 'Left out the material variances.', 'The total is for material and labour.'),
        err(answer + price + usage + rate + idle, 'Gave the total variance.', 'The four known variances must come off.'),
      ],
    };
  },
  check: (q) => {
    const [m = NaN, l = NaN, actual = NaN] = amounts(q);
    const known = sum(['Material price', 'Material usage', 'Labour rate', 'Idle time'].map((v) => val(q, v) * (/adverse/.test(q.prompt.tables?.[0]?.rows.find((r) => r[0] === v)?.[1] ?? '') ? -1 : 1)));
    return grab(q, /made ([\d,]+) units/) * (m + l) - actual - known;
  },
});

export const figureTemplates: Template[] = [
  standardHours, unitsBack, rateOne, efficiencyOne, idleOne, efficiencyIdle, departmentEfficiency, wagesBack, idleBack,
  twoGrades('C26.rate-of-two-grades', 'c2', 'rate'), twoGrades('C26.efficiency-of-two-grades', 'c3', 'efficiency'),
  gangMix(2, 'C26.mix-of-two-grades', 'medium'), gangMix(3, 'C26.mix-of-three-grades', 'complex'), gangYield, yieldFromOutput, netEffect, missingEfficiency,
].map(twoMarks);
