/**
 * C40 figure templates: overhead allowed for an output, the variable overhead cost, expenditure and efficiency
 * variances, their basis, and figures worked back. Each `check` works the figure again from the printed question.
 */
import type { McqQuestion } from '@/content/types';
import { table } from '@/content/rich';
import { variableOverhead } from '@/engine/costing/overheadSales';
import { isWhole } from '@/engine/math/money';
import type { Template } from '../api';
import type { Rng } from '../rng';
import { RUPEES, amounts, cell, count, err, figureTemplate, grab, percents, pickFirm, pickMonth, pickProduct, readNumber, rupees, val } from './costing.shared';
import { VO_BASIS, VO_EXPENDITURE, VO_IDLE, chain, signOf, signedIn, signedTemplate, twoMarks, way } from './C40.shared';

/** A month of one shop: budget, output, hours and overheads. */
function shop(rng: Rng) {
  const per = rng.int(2, 6);
  const rate = rng.int(8, 40);
  const units = rng.step(300, 1200, 20);
  const planned = units + signOf(rng) * rng.step(40, 240, 20);
  const standard = units * per;
  const worked = standard + signOf(rng) * rng.step(30, 180, 10);
  const spend = signOf(rng) * rng.step(400, 4000, 100);
  const actual = worked * rate - spend;
  return { per, rate, units, planned, standard, worked, actual, budget: planned * per * rate, v: variableOverhead({ rate, standardHours: standard, hoursWorked: worked, actual }) };
}
const usable = (...xs: number[]) => xs.every((x) => Math.abs(x) >= 100);

const allowed = figureTemplate({
  id: 'C40.overhead-allowed-for-the-output',
  conceptId: 'c1',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const [p, x] = [pickProduct(rng), shop(rng)];
    const answer = x.standard * x.rate;
    return {
      text: `For ${pickMonth(rng)}, ${pickFirm(rng)} budgeted variable overheads of ${rupees(x.budget)} for ${count(x.planned)} ${p.many}, each of which should take ${x.per} hours. It made ${count(x.units)} in ${count(x.worked)} hours and spent ${rupees(x.actual)} on variable overheads. How much does the standard allow for the output made?`,
      conventions: [VO_BASIS],
      hints: ['Find the standard rate an hour first.', 'Allowed for the output, or for the hours worked?'],
      working: [
        { title: 'Standard rate', text: `${rupees(x.budget)} ÷ (${count(x.planned)} × ${x.per} hours) = ${rupees(x.rate)} an hour` },
        { title: 'Standard hours for the output', text: `${count(x.units)} × ${x.per} = ${count(x.standard)}` },
        { title: 'Overheads allowed', text: `${count(x.standard)} × ${rupees(x.rate)} = ${rupees(answer)}` },
      ],
      explanation: `The output is worth ${count(x.standard)} standard hours, and each carries ${rupees(x.rate)}: ${rupees(answer)}. This is also the amount absorbed (recovered).`,
      answer,
      errors: [
        err(x.worked * x.rate, 'Took the hours worked.', 'That is the allowance for the hours worked. The output is measured in standard hours.', true),
        err(x.budget, 'Kept the budget for the planned output.', 'Variable overheads change with the output, so the budget must follow it.'),
        err(x.actual, 'Gave the amount spent.', 'What was spent says nothing about what should have been spent.'),
        err(x.planned * x.per * x.rate * (x.worked / x.standard), 'Changed the whole budget in the ratio of the hours.', 'The budget changes with the output.'),
      ].filter((e) => isWhole(e.value)),
    };
  },
  check: (q) => ((amounts(q)[0] ?? NaN) / grab(q, /for ([\d,]+) /)) * grab(q, /made ([\d,]+) in/),
});

const costVariance = signedTemplate({
  id: 'C40.cost-variance',
  conceptId: 'c2',
  difficulty: 'easy',
  build(rng) {
    const [p, x] = [pickProduct(rng), shop(rng)];
    if (!usable(x.v.cost, x.v.expenditure)) return null;
    return {
      text: `${pickFirm(rng)} planned ${count(x.planned)} ${p.many} and made ${count(x.units)}. The standard is ${x.per} hours each, with variable overheads of ${rupees(x.rate)} an hour. The work took ${count(x.worked)} hours, and variable overheads came to ${rupees(x.actual)}. What is the variable overhead cost variance?`,
      conventions: [VO_BASIS],
      hints: ['What should the output made have cost in variable overheads?'],
      working: [
        { title: 'Overheads for the output', text: `${count(x.units)} × ${x.per} × ${rupees(x.rate)} = ${rupees(x.standard * x.rate)}` },
        { title: 'Overheads incurred', text: rupees(x.actual) },
        { title: 'Cost variance', text: way(x.v.cost) },
      ],
      explanation: `${rupees(x.standard * x.rate)} was allowed for the output and ${rupees(x.actual)} was spent: ${way(x.v.cost)}. It is the sum of the expenditure and the efficiency variance.`,
      answer: x.v.cost,
      slips: [
        err(x.v.expenditure, 'Compared the overheads with the allowance for the hours worked.', 'That is the expenditure variance, only a part of the cost variance.', true),
        err(x.budget - x.actual, 'Used the planned output.', 'Overheads that change with output are allowed for the output made.'),
        err(x.v.efficiency, 'Gave the efficiency variance.', 'It leaves out the effect of what was spent on each hour.'),
      ],
    };
  },
  check: (q) => grab(q, /and made ([\d,]+)/) * grab(q, /is (\d+) hours/) * (amounts(q)[0] ?? NaN) - (amounts(q)[1] ?? NaN),
});

const expenditure = signedTemplate({
  id: 'C40.expenditure-variance',
  conceptId: 'c3',
  difficulty: 'easy',
  build(rng) {
    const [p, x] = [pickProduct(rng), shop(rng)];
    if (!usable(x.v.cost, x.v.expenditure)) return null;
    return {
      text: `The budget of ${pickFirm(rng)} for ${pickMonth(rng)} has variable overheads of ${rupees(x.budget)} for ${count(x.planned * x.per)} hours. In the month ${count(x.worked)} hours were worked, and they gave ${count(x.units)} ${p.many}, for which the standard is ${x.per} hours each. Variable overheads came to ${rupees(x.actual)}. What is the variable overhead expenditure variance?`,
      conventions: [VO_BASIS, VO_EXPENDITURE],
      hints: ['What should the hours worked have cost in variable overheads?'],
      working: [
        { title: 'Standard rate', text: `${rupees(x.budget)} ÷ ${count(x.planned * x.per)} = ${rupees(x.rate)} an hour` },
        { title: 'Allowed for the hours worked', text: `${count(x.worked)} × ${rupees(x.rate)} = ${rupees(x.worked * x.rate)}` },
        { title: 'Expenditure variance', text: `Against ${rupees(x.actual)} spent: ${way(x.v.expenditure)}` },
      ],
      explanation: `For ${count(x.worked)} hours, ${rupees(x.worked * x.rate)} was allowed: ${way(x.v.expenditure)}. How many units came out of those hours matters only for the efficiency variance.`,
      answer: x.v.expenditure,
      slips: [
        err(x.budget - x.actual, 'Compared the overheads with the original budget.', 'The budget was for other hours. Variable overheads are allowed for the hours worked.', true),
        err(x.v.cost, 'Used the standard hours for the output.', 'That gives the whole cost variance.'),
        err(x.v.efficiency, 'Gave the efficiency variance.', 'It compares hours. This one compares spending.'),
      ],
    };
  },
  check: (q) => ((amounts(q)[0] ?? NaN) / grab(q, /for ([\d,]+) hours\./)) * grab(q, /month ([\d,]+) hours were/) - (amounts(q)[1] ?? NaN),
});

const efficiency = signedTemplate({
  id: 'C40.efficiency-variance',
  conceptId: 'c4',
  difficulty: 'easy',
  build(rng) {
    const [p, x] = [pickProduct(rng), shop(rng)];
    if (!usable(x.v.cost, x.v.expenditure)) return null;
    return {
      text: `One of the ${p.many} made by ${pickFirm(rng)} should take ${x.per} hours. ${count(x.planned)} were budgeted for ${pickMonth(rng)}, and ${count(x.units)} were made in ${count(x.worked)} hours. The standard variable overhead rate is ${rupees(x.rate)} an hour, and ${rupees(x.actual)} was spent. What is the variable overhead efficiency variance?`,
      conventions: [VO_BASIS],
      hints: ['How long should the output made have taken?'],
      working: [
        { title: 'Standard hours for the output', text: `${count(x.units)} × ${x.per} = ${count(x.standard)}` },
        { title: `Hours ${x.v.efficiency > 0 ? 'saved' : 'lost'}`, text: count(Math.abs(x.standard - x.worked)) },
        { title: 'At the standard rate', text: `${count(Math.abs(x.standard - x.worked))} × ${rupees(x.rate)} = ${way(x.v.efficiency)}` },
      ],
      explanation: `The output should have taken ${count(x.standard)} hours and took ${count(x.worked)}. Each hour carries ${rupees(x.rate)} of variable overheads: ${way(x.v.efficiency)}.`,
      answer: x.v.efficiency,
      slips: [
        err((x.planned * x.per - x.worked) * x.rate, 'Used the hours in the budget.', 'Efficiency compares the hours worked with the hours that the output made should have taken.', true),
        err(x.v.expenditure, 'Gave the expenditure variance.', 'It compares spending with the allowance for the hours.'),
        err(x.v.cost, 'Gave the whole cost variance.', 'It also holds the effect of spending.'),
      ],
    };
  },
  check: (q) => (grab(q, /and ([\d,]+) were made/) * grab(q, /take (\d+) hours/) - grab(q, /made in ([\d,]+) hours/)) * (amounts(q)[0] ?? NaN),
});

// ---------------------------------------------------------------- medium

const withIdle = signedTemplate({
  id: 'C40.expenditure-with-idle-time',
  conceptId: 'c3',
  difficulty: 'medium',
  build(rng) {
    const [p, x] = [pickProduct(rng), shop(rng)];
    const idle = rng.step(20, 90, 5);
    const answer = x.v.expenditure;
    if (!usable(x.v.cost, answer) || answer + idle * x.rate === 0) return null;
    return {
      text: `Workers of ${pickFirm(rng)} were paid for ${count(x.worked + idle)} hours. For ${idle} of these the shop stood still without power. They made ${count(x.units)} ${p.many}, for which the standard is ${x.per} hours each. The standard variable overhead rate is ${rupees(x.rate)} an hour, and ${rupees(x.actual)} was spent on variable overheads. What is the variable overhead expenditure variance?`,
      conventions: [VO_IDLE],
      hints: ['In which hours could variable overheads arise?'],
      working: [
        { title: 'Hours worked', text: `${count(x.worked + idle)} − ${idle} = ${count(x.worked)}` },
        { title: 'Allowed for them', text: `${count(x.worked)} × ${rupees(x.rate)} = ${rupees(x.worked * x.rate)}` },
        { title: 'Expenditure variance', text: `Against ${rupees(x.actual)} spent: ${way(answer)}` },
      ],
      explanation: `Wages go on during a power cut, but power, oil and stores are not used. So the allowance covers ${count(x.worked)} hours: ${way(answer)}. There is no idle time variance for variable overheads.`,
      answer,
      slips: [
        err(answer + idle * x.rate, 'Took the hours paid.', 'No variable overheads arise in hours without work.', true),
        err(x.v.cost, 'Used the standard hours for the output.', 'That gives the cost variance.'),
        err(answer - idle * x.rate, 'Took the idle hours off twice.', 'The hours worked are the hours paid less the idle hours, once.'),
        err(x.v.efficiency, 'Gave the efficiency variance.', 'It compares hours. This one compares spending.'),
      ],
    };
  },
  check: (q) => (grab(q, /paid for ([\d,]+) hours/) - grab(q, /For (\d+) of/)) * (amounts(q)[0] ?? NaN) - (amounts(q)[1] ?? NaN),
});

const fromRatio = signedTemplate({
  id: 'C40.efficiency-from-the-ratio',
  conceptId: 'c4',
  difficulty: 'medium',
  build(rng) {
    const ratio = rng.pick([88, 90, 92, 94, 95, 96, 104, 105, 106, 108, 110, 112]);
    const worked = rng.step(1500, 6000, 100);
    const rate = rng.int(8, 40);
    const actual = worked * rate + signOf(rng) * rng.step(1000, 6000, 100);
    const answer = ((ratio - 100) * worked * rate) / 100;
    if (!isWhole(answer)) return null;
    return {
      text: `In ${pickMonth(rng)}, ${pickFirm(rng)} worked ${count(worked)} hours with an efficiency ratio of ${ratio}%. The standard variable overhead rate is ${rupees(rate)} an hour, and variable overheads of ${rupees(actual)} were incurred. What is the variable overhead efficiency variance?`,
      conventions: [VO_BASIS, 'Efficiency ratio = standard hours for the output ÷ hours worked × 100.'],
      hints: ['Turn the ratio into the standard hours for the output.'],
      working: [
        { title: 'Standard hours for the output', text: `${count(worked)} × ${ratio}% = ${count((worked * ratio) / 100)}` },
        { title: `Hours ${answer > 0 ? 'saved' : 'lost'}`, text: count(Math.abs((worked * (ratio - 100)) / 100)) },
        { title: 'At the standard rate', text: way(answer) },
      ],
      explanation: `A ratio of ${ratio}% means that 100 hours gave the output of ${ratio}. On ${count(worked)} hours that is ${count(Math.abs((worked * (ratio - 100)) / 100))} hours ${answer > 0 ? 'saved' : 'lost'}: ${way(answer)}.`,
      answer,
      slips: [
        err(((ratio - 100) * actual) / 100, 'Took the percentage of the overheads incurred.', 'Efficiency is valued at the standard rate, not at what was spent.', true),
        err(worked * rate - actual, 'Gave the expenditure variance.', 'The ratio compares hours, so it leads to the efficiency variance.'),
        err((worked * ratio * rate) / 100 - actual, 'Gave the whole cost variance.', 'It also holds the effect of spending.'),
      ],
    };
  },
  check: (q) => (grab(q, /worked ([\d,]+) hours/) * (amounts(q)[0] ?? NaN) * ((percents(q)[0] ?? NaN) - 100)) / 100,
});

const twoProducts = signedTemplate({
  id: 'C40.efficiency-of-two-products',
  conceptId: 'c4',
  difficulty: 'medium',
  build(rng) {
    const [a, b] = [pickProduct(rng), pickProduct(rng)];
    const [ha, hb] = [rng.int(2, 5), rng.int(4, 9)];
    const [ua, ub] = [rng.step(200, 700, 20), rng.step(200, 700, 20)];
    if (a === b || ha >= hb || Math.abs(ua - ub) < 60) return null;
    const rate = rng.int(8, 30);
    const standard = ua * ha + ub * hb;
    const worked = standard + signOf(rng) * rng.step(40, 240, 10);
    const answer = (standard - worked) * rate;
    return {
      text: `One team at ${pickFirm(rng)} makes two products. In ${pickMonth(rng)} it worked ${count(worked)} hours on both together. Variable overheads are absorbed at ${rupees(rate)} an hour. What is the variable overhead efficiency variance?`,
      tables: [table(['Product', 'Units made', 'Standard hours a unit'], [[cap(a.many), count(ua), String(ha)], [cap(b.many), count(ub), String(hb)]])],
      conventions: [VO_BASIS],
      hints: ['The units are unlike. In which measure can the two outputs be added?'],
      working: [
        { title: 'Standard hours', text: `${count(ua)} × ${ha} + ${count(ub)} × ${hb} = ${count(standard)}` },
        { title: `Hours ${answer > 0 ? 'saved' : 'lost'}`, text: `Against ${count(worked)} worked: ${count(Math.abs(standard - worked))}` },
        { title: 'Efficiency variance', text: `${count(Math.abs(standard - worked))} × ${rupees(rate)} = ${way(answer)}` },
      ],
      explanation: `Together the two outputs are worth ${count(standard)} standard hours. Against ${count(worked)} worked, that is ${way(answer)}.`,
      answer,
      slips: [
        err((((ua + ub) * (ha + hb)) / 2 - worked) * rate, 'Used the simple average of the standard times.', 'The outputs differ, so each needs its own standard time.', true),
        err((ua * hb + ub * ha - worked) * rate, 'Exchanged the two standard times.', 'Each product goes with its own time.'),
        err(2 * answer, 'Counted the gap once for each product.', 'The hours worked are for both products together.'),
        err(answer / 2, 'Shared the gap between the products and gave one share.', 'The question asks for the team as a whole.'),
      ],
    };
  },
  check: (q) => {
    const rows = q.prompt.tables?.[0]?.rows ?? [];
    return (rows.reduce((s, r) => s + readNumber(r[1]) * readNumber(r[2]), 0) - grab(q, /worked ([\d,]+) hours/)) * (amounts(q)[0] ?? NaN);
  },
});

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

const fromLabour = signedTemplate({
  id: 'C40.efficiency-from-labour',
  conceptId: 'c6',
  difficulty: 'medium',
  build(rng) {
    const gap = signOf(rng) * rng.step(20, 200, 5);
    const wage = rng.int(60, 110);
    const rate = rng.int(28, 88);
    const answer = gap * rate;
    const spend = signOf(rng) * rng.step(500, 5000, 100);
    if (Math.abs(spend) === Math.abs(answer)) return null;
    return {
      text: `The report of ${pickFirm(rng)} for ${pickMonth(rng)} shows a labour efficiency variance of ${way(gap * wage)}. The standard wage is ${rupees(wage)} an hour and the standard variable overhead rate ${rupees(rate)} an hour. The variable overhead expenditure variance was ${way(spend)}. What is the variable overhead efficiency variance?`,
      conventions: ['Wages and variable overheads are based on the same labour hours, and there was no idle time.'],
      hints: ['How many hours lie behind the labour efficiency variance?'],
      working: [
        { title: `Hours ${gap > 0 ? 'saved' : 'lost'}`, text: `${rupees(Math.abs(gap * wage))} ÷ ${rupees(wage)} = ${count(Math.abs(gap))}` },
        { title: 'At the overhead rate', text: `${count(Math.abs(gap))} × ${rupees(rate)} = ${way(answer)}` },
      ],
      explanation: `The same ${count(Math.abs(gap))} hours were ${gap > 0 ? 'saved' : 'lost'}. Each carries ${rupees(rate)} of variable overheads: ${way(answer)}. So the two efficiency variances always point the same way.`,
      answer,
      slips: [
        err(gap * wage, 'Repeated the labour figure.', 'The hours are the same, but each is valued at another rate.', true),
        err(gap * (wage + rate), 'Valued the hours at both rates together.', 'That is the effect on wages and variable overheads together.'),
        err(answer + spend, 'Added the expenditure variance.', 'That gives the variable overhead cost variance.'),
        err(gap * (wage - rate), 'Took the overhead rate off the wage.', 'The two costs arise side by side. Neither reduces the other.'),
      ],
    };
  },
  check: (q) => ((signedIn(q)[0] ?? NaN) / (amounts(q)[1] ?? NaN)) * (amounts(q)[2] ?? NaN),
});

const onUnits = signedTemplate({
  id: 'C40.variance-on-units',
  conceptId: 'c5',
  difficulty: 'medium',
  build(rng) {
    const p = pickProduct(rng);
    const rate = rng.int(12, 60);
    const units = rng.step(1000, 3000, 50);
    const planned = units + signOf(rng) * rng.step(50, 300, 50);
    const answer = signOf(rng) * 100 * Math.round((Math.abs(units - planned) * rate * rng.pick([0.3, 0.5, 0.7, 1.3, 1.6, 2.1, 2.6])) / 100);
    const [budget, actual] = [planned * rate, units * rate - answer];
    if (Math.abs(budget - actual) < 100 || Math.abs(answer) > 0.2 * units * rate) return null;
    return {
      text: `${pickFirm(rng)} keeps no record of the hours spent on its ${p.many}. For ${pickMonth(rng)} it budgeted variable overheads of ${rupees(budget)} for ${count(planned)} units. It made ${count(units)} units and spent ${rupees(actual)}. What variable overhead variance will its report show?`,
      conventions: ['Variable overheads are absorbed on units. As no hours are known, the whole variance is reported as an expenditure variance.'],
      hints: ['What should the units made have cost in variable overheads?'],
      working: [
        { title: 'Standard overhead a unit', text: `${rupees(budget)} ÷ ${count(planned)} = ${rupees(rate)}` },
        { title: 'Allowed for the output', text: `${count(units)} × ${rupees(rate)} = ${rupees(units * rate)}` },
        { title: 'Variance', text: `Against ${rupees(actual)} spent: ${way(answer)}` },
      ],
      explanation: `The output made is allowed ${rupees(units * rate)}, and ${rupees(actual)} was spent: ${way(answer)}. Without hours, nobody can say how much of it comes from slow or quick work.`,
      answer,
      slips: [
        err(budget - actual, 'Compared the overheads with the original budget.', 'The budget was for another output. It has to be brought to the units made.', true),
        err((units - planned) * rate, 'Compared two allowances and left out the spending.', 'The variance is about what was spent.'),
        err(answer - (units - planned) * rate * 2, 'Moved the budget the wrong way for the change in output.', 'More units are allowed more, and fewer units less.'),
      ],
    };
  },
  check: (q) => ((amounts(q)[0] ?? NaN) / grab(q, /for ([\d,]+) units\./)) * grab(q, /made ([\d,]+) units/) - (amounts(q)[1] ?? NaN),
});

// ---------------------------------------------------------------- complex

const splitCost = signedTemplate({
  id: 'C40.expenditure-from-a-flexible-budget',
  conceptId: 'c1',
  difficulty: 'complex',
  build(rng) {
    const low = rng.step(1000, 3000, 500);
    const high = low + rng.pick([500, 1000, 1500]);
    const [rate, share] = [rng.int(8, 30), rng.int(10, 40)];
    const fixed = low * share;
    const worked = low + rng.step(50, high - low - 50, 50);
    if (worked === low || worked === high) return null;
    const answer = signOf(rng) * rng.step(400, 4000, 100);
    const [t1, t2] = [fixed + low * rate, fixed + high * rate];
    const actual = fixed + worked * rate - answer;
    return {
      text: `The flexible budget of ${pickFirm(rng)} allows total overheads of ${rupees(t1)} for ${count(low)} hours and ${rupees(t2)} for ${count(high)} hours. In ${pickMonth(rng)}, ${count(worked)} hours were worked and total overheads were ${rupees(actual)}. The fixed part was spent exactly as budgeted. What is the variable overhead expenditure variance?`,
      conventions: [VO_EXPENDITURE],
      hints: ['Split the budget into a fixed part and a rate an hour.', 'All of the gap in spending lies in the variable part.'],
      working: [
        { title: 'Variable rate', text: `${rupees(t2 - t1)} ÷ ${count(high - low)} hours = ${rupees(rate)} an hour` },
        { title: 'Fixed part', text: `${rupees(t1)} − ${count(low)} × ${rupees(rate)} = ${rupees(fixed)}` },
        { title: 'Variable overheads incurred', text: `${rupees(actual)} − ${rupees(fixed)} = ${rupees(actual - fixed)}` },
        { title: 'Expenditure variance', text: `${count(worked)} × ${rupees(rate)} = ${rupees(worked * rate)} allowed: ${way(answer)}` },
      ],
      explanation: `Only ${rupees(rate)} of each hour’s overhead is variable. For ${count(worked)} hours ${rupees(worked * rate)} was allowed and ${rupees(actual - fixed)} was spent: ${way(answer)}.`,
      answer,
      slips: [
        err(worked * (rate + share) - actual, 'Took the whole overhead of an hour as variable.', `The ${rupees(rate + share)} an hour at ${count(low)} hours holds a share of the fixed part, which does not grow with the hours.`, true),
        err(t1 - actual, `Compared the overheads with the budget for ${count(low)} hours.`, 'The allowance must be for the hours really worked.'),
        err(t2 - actual, `Compared the overheads with the budget for ${count(high)} hours.`, 'The allowance must be for the hours really worked.'),
      ],
    };
  },
  check: (q) => {
    const [t1 = NaN, t2 = NaN, actual = NaN] = amounts(q);
    const [low, high, worked] = [grab(q, /for ([\d,]+) hours and/), grab(q, /and ₹ [\d,]+ for ([\d,]+) hours/), grab(q, /, ([\d,]+) hours were worked/)];
    return t1 + ((t2 - t1) * (worked - low)) / (high - low) - actual;
  },
});

const expenditureBack = signedTemplate({
  id: 'C40.expenditure-from-percentages',
  conceptId: 'c3',
  difficulty: 'complex',
  build(rng) {
    const budget = rng.step(40_000, 1_80_000, 5000);
    const out = rng.pick([85, 88, 90, 92, 95, 104, 105, 108, 110]);
    const hrs = out + signOf(rng) * rng.pick([2, 3, 4, 5, 6]);
    if (hrs === 100) return null;
    const eff = ((out - hrs) * budget) / 100;
    const answer = signOf(rng) * rng.step(500, 6000, 100);
    const cost = eff + answer;
    if (!usable(cost)) return null;
    return {
      text: `${pickFirm(rng)} budgeted variable overheads of ${rupees(budget)} for ${pickMonth(rng)}. Output was ${out}% of the budget, and the hours worked were ${hrs}% of the budgeted hours. The variable overhead cost variance was ${way(cost)}. What is the expenditure variance?`,
      conventions: [VO_BASIS, VO_EXPENDITURE],
      hints: ['Turn both percentages into allowances: one for the output and one for the hours.', 'Expenditure and efficiency together make the cost variance.'],
      working: [
        { title: 'Allowed for the output', text: `${out}% of ${rupees(budget)} = ${rupees((out * budget) / 100)}` },
        { title: 'Allowed for the hours worked', text: `${hrs}% of ${rupees(budget)} = ${rupees((hrs * budget) / 100)}` },
        { title: 'Efficiency variance', text: way(eff) },
        { title: 'Expenditure variance', text: `Cost variance ${way(cost)}, less the efficiency variance: ${way(answer)}` },
      ],
      explanation: `The output was worth ${out}% of the budgeted hours but took ${hrs}%. That is an efficiency variance of ${way(eff)}. The rest of the cost variance, ${way(answer)}, is expenditure.`,
      answer,
      slips: [
        err(cost - ((100 - hrs) * budget) / 100, 'Measured efficiency against the budgeted hours.', 'Efficiency compares the hours worked with the hours that the output should have taken.', true),
        err(cost + eff, 'Added the efficiency variance once more.', 'It is a part of the cost variance, so it has to be taken out.'),
        err(eff, 'Gave the efficiency variance.', 'The question asks for the other part.'),
        err(cost, 'Gave the whole cost variance.', 'A part of it comes from efficiency.'),
      ],
    };
  },
  check: (q) => {
    const [out = NaN, hrs = NaN] = percents(q);
    return (signedIn(q)[0] ?? NaN) - ((out - hrs) * (amounts(q)[0] ?? NaN)) / 100;
  },
});

const effBack = signedTemplate({
  id: 'C40.efficiency-worked-back',
  conceptId: 'c6',
  difficulty: 'complex',
  build(rng) {
    const [p, x] = [pickProduct(rng), shop(rng)];
    const spend = signOf(rng) * x.rate * rng.step(10, 90, 5);
    const actual = x.worked * x.rate - spend;
    const eff = x.v.efficiency;
    if (!usable(eff + spend, eff + 2 * spend)) return null;
    return {
      text: `${pickFirm(rng)} made ${count(x.units)} ${p.many} in ${pickMonth(rng)}. The standard is ${x.per} hours each, with variable overheads of ${rupees(x.rate)} an hour. Variable overheads came to ${rupees(actual)}, and the expenditure variance was ${way(spend)}. The time sheets are lost. What is the variable overhead efficiency variance?`,
      conventions: [VO_BASIS, VO_EXPENDITURE],
      hints: ['The expenditure variance leads you from the amount spent to the allowance for the hours worked.'],
      working: [
        { title: 'Allowed for the hours worked', text: `${chain(actual, spend)} = ${rupees(actual + spend)}` },
        { title: 'Hours worked', text: `${rupees(actual + spend)} ÷ ${rupees(x.rate)} = ${count(x.worked)}` },
        { title: 'Standard hours for the output', text: `${count(x.units)} × ${x.per} = ${count(x.standard)}` },
        { title: 'Efficiency variance', text: `${count(Math.abs(x.standard - x.worked))} hours ${eff > 0 ? 'saved' : 'lost'} × ${rupees(x.rate)} = ${way(eff)}` },
      ],
      explanation: `The expenditure variance is ${spend > 0 ? 'favourable, so the allowance was above' : 'adverse, so the allowance was below'} the amount spent. That gives ${count(x.worked)} hours worked for an output worth ${count(x.standard)}: ${way(eff)}.`,
      answer: eff,
      slips: [
        err(eff + 2 * spend, 'Moved the expenditure variance the wrong way.', `The allowance for the hours was ${spend > 0 ? 'above' : 'below'} the amount spent.`, true),
        err(eff + spend, 'Compared the amount spent with the allowance for the output.', 'That is the whole cost variance.'),
        err(spend, 'Repeated the expenditure variance.', 'Efficiency compares hours at the standard rate.'),
      ],
    };
  },
  check: (q) => grab(q, /made ([\d,]+) /) * grab(q, /is (\d+) hours/) * (amounts(q)[0] ?? NaN) - (amounts(q)[1] ?? NaN) - (signedIn(q)[0] ?? NaN),
});

const twoBases = signedTemplate({
  id: 'C40.efficiency-on-two-bases',
  conceptId: 'c5',
  difficulty: 'complex',
  build(rng) {
    const p = pickProduct(rng);
    const units = rng.step(300, 1000, 20);
    const [hm, hl] = [rng.int(2, 4), rng.int(3, 7)];
    const [rm, rl] = [rng.int(20, 50), rng.int(6, 18)];
    if (hm >= hl) return null;
    const [gm, gl] = [signOf(rng) * rng.step(20, 120, 10), signOf(rng) * rng.step(20, 200, 10)];
    const answer = gm * rm + gl * rl;
    if (gm === gl || !usable(answer)) return null;
    return {
      text: `${pickFirm(rng)} has two kinds of variable overheads. In ${pickMonth(rng)} it made ${count(units)} ${p.many}. What is its variable overhead efficiency variance in all?`,
      tables: [
        table(['Overheads', 'Absorbed on', 'Standard hours a unit', 'Standard rate an hour', 'Hours worked'], [
          ['Power and oil', 'Machine hours', String(hm), rupees(rm), count(units * hm - gm)],
          ['Supplies and helpers', 'Labour hours', String(hl), rupees(rl), count(units * hl - gl)],
        ]),
      ],
      conventions: ['Each kind of overhead has an efficiency variance on its own hours, at its own standard rate.'],
      hints: ['Work each line by itself, with its direction, and then add.'],
      working: [
        { title: 'Machine hours', text: `${count(units * hm)} allowed, ${count(units * hm - gm)} worked: ${count(Math.abs(gm))} × ${rupees(rm)} = ${way(gm * rm)}` },
        { title: 'Labour hours', text: `${count(units * hl)} allowed, ${count(units * hl - gl)} worked: ${count(Math.abs(gl))} × ${rupees(rl)} = ${way(gl * rl)}` },
        { title: 'Together', text: way(answer) },
      ],
      explanation: `Power goes with the machines and supplies go with the workers, so each is judged on its own hours. Together the variance is ${way(answer)}.`,
      answer,
      slips: [
        err(gl * (rm + rl), 'Used labour hours for both kinds of overheads.', 'Power and oil follow the machine hours.', true),
        err(gm * (rm + rl), 'Used machine hours for both kinds of overheads.', 'Supplies and helpers follow the labour hours.'),
        err(gm * rm - gl * rl, 'Took one variance off the other without looking at its direction.', 'Add the two with their directions.'),
        err(gm * rm, 'Left out the overheads that follow labour hours.', 'Both kinds are asked for.'),
        err((gm + gl) * (rm + rl), 'Added the hours of machines and workers and used both rates.', 'Machine hours and labour hours are different things.'),
      ],
    };
  },
  check: (q) => {
    const units = grab(q, /made ([\d,]+) /);
    return ['Power and oil', 'Supplies and helpers'].reduce((s, l) => s + (units * val(q, l, 2) - val(q, l, 4)) * readNumber(cell(q, l, 3)), 0);
  },
});

const unfinished = signedTemplate({
  id: 'C40.cost-variance-with-unfinished-work',
  conceptId: 'c2',
  difficulty: 'complex',
  build(rng) {
    const p = pickProduct(rng);
    const [per, rate] = [rng.int(2, 6), rng.int(8, 30)];
    const done = rng.step(400, 1500, 50);
    const left = rng.step(60, 300, 20);
    const degree = rng.pick([25, 40, 50, 60, 75]);
    const equal = (left * degree) / 100;
    const answer = signOf(rng) * rng.step(500, 5000, 100);
    const actual = (done + equal) * per * rate - answer;
    if (!isWhole(equal) || !usable(done * per * rate - actual)) return null;
    return {
      text: `In ${pickMonth(rng)}, ${pickFirm(rng)} completed ${count(done)} ${p.many}. Another ${count(left)} were still in hand at the end, ${degree}% complete for overheads. There was no unfinished work at the start. The standard is ${per} hours each at a variable overhead rate of ${rupees(rate)} an hour, and variable overheads of ${rupees(actual)} were incurred. What is the variable overhead cost variance?`,
      conventions: [VO_BASIS],
      hints: ['To how many complete units does the work of the month come?'],
      working: [
        { title: 'Work done in the month', text: `${count(done)} + ${count(left)} × ${degree}% = ${count(done + equal)} complete units` },
        { title: 'Overheads allowed', text: `${count(done + equal)} × ${per} × ${rupees(rate)} = ${rupees((done + equal) * per * rate)}` },
        { title: 'Cost variance', text: `Against ${rupees(actual)} incurred: ${way(answer)}` },
      ],
      explanation: `The overheads were spent on finished and unfinished work, so both count. The month’s work is worth ${count(done + equal)} complete units: ${way(answer)}.`,
      answer,
      slips: [
        err(done * per * rate - actual, 'Counted only the finished units.', 'A part of the overheads went into the unfinished ones.', true),
        err((done + left) * per * rate - actual, 'Counted the unfinished units as complete.', `They have had only ${degree}% of their overheads.`),
        err(answer - 2 * equal * per * rate, 'Took the unfinished work off.', 'It was done in the month, so it is added.'),
      ],
    };
  },
  check: (q) => (grab(q, /completed ([\d,]+) /) + (grab(q, /Another ([\d,]+) were/) * (percents(q)[0] ?? NaN)) / 100) * grab(q, /is (\d+) hours/) * (amounts(q)[0] ?? NaN) - (amounts(q)[1] ?? NaN),
});

export const figureTemplates: Template<McqQuestion>[] = [
  allowed, costVariance, expenditure, efficiency, withIdle, fromRatio, twoProducts, fromLabour, onUnits, splitCost, expenditureBack, effBack, twoBases, unfinished,
].map(twoMarks);
