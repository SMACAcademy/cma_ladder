/**
 * C41 figure templates: fixed overheads absorbed, the cost, expenditure, volume, efficiency, capacity and calendar
 * variances, on hours and on units, and figures worked back. Each `check` works the figure again from the question.
 */
import type { McqQuestion } from '@/content/types';
import { table } from '@/content/rich';
import { fixedOverhead } from '@/engine/costing/overheadSales';
import { isWhole } from '@/engine/math/money';
import type { Template } from '../api';
import type { Rng } from '../rng';
import { COUNT, amounts, count, err, figureTemplate, grab, percents, pickFirm, pickMonth, pickProduct, readNumber, rupees } from './costing.shared';
import { FO_BASIS, FO_CAPACITY, FO_REVISED, FO_UNITS, HOURS_FLIP, chain, signOf, signedIn, signedTemplate, twoMarks, way } from './C40.shared';

/** A month: budgeted days and hours, output, hours worked and overheads spent. */
function plant(rng: Rng) {
  const per = rng.int(2, 6);
  const rate = rng.int(12, 60);
  const planned = rng.step(600, 2000, 50);
  const budgeted = planned * per;
  const units = planned + signOf(rng) * rng.step(20, 160, 20);
  const standard = units * per;
  const worked = standard + signOf(rng) * rng.step(30, 240, 10);
  const spend = signOf(rng) * rng.step(600, 9000, 100);
  const actual = budgeted * rate - spend;
  return { per, rate, planned, budgeted, units, standard, worked, spend, actual, v: fixedOverhead({ rate, budgetedHours: budgeted, hoursWorked: worked, standardHours: standard, actual }) };
}
const usable = (...xs: number[]) => xs.every((x) => Math.abs(x) >= 100);

const costVariance = signedTemplate({
  id: 'C41.cost-variance',
  conceptId: 'c1',
  difficulty: 'easy',
  build(rng) {
    const [p, x] = [pickProduct(rng), plant(rng)];
    if (!usable(x.v.cost, x.v.volume)) return null;
    return {
      text: `${pickFirm(rng)} budgeted fixed overheads of ${rupees(x.v.budget)} for ${count(x.planned)} ${p.many} in ${pickMonth(rng)}. It made ${count(x.units)} and spent ${rupees(x.actual)} on fixed overheads. What is the fixed overhead cost variance?`,
      conventions: [FO_UNITS],
      hints: ['How much of the fixed overheads did the output carry?'],
      working: [
        { title: 'Standard rate', text: `${rupees(x.v.budget)} ÷ ${count(x.planned)} = ${rupees(x.per * x.rate)} a unit` },
        { title: 'Overheads absorbed', text: `${count(x.units)} × ${rupees(x.per * x.rate)} = ${rupees(x.v.absorbed)}` },
        { title: 'Cost variance', text: `Against ${rupees(x.actual)} incurred: ${way(x.v.cost)}` },
      ],
      explanation: `The output absorbed ${rupees(x.v.absorbed)}, and ${rupees(x.actual)} was spent: ${way(x.v.cost)}. This is the ${x.v.cost > 0 ? 'over' : 'under'}-absorption of the month.`,
      answer: x.v.cost,
      slips: [
        err(x.v.expenditure, 'Compared the overheads with the budget.', 'That is the expenditure variance. The cost variance starts from what the output absorbed.', true),
        err(x.v.volume, 'Gave the volume variance.', 'It leaves out what was really spent.'),
        err(x.v.expenditure - x.v.volume, 'Took the volume variance off the expenditure variance.', 'The two are added, each with its direction.'),
      ],
    };
  },
  check: (q) => ((amounts(q)[0] ?? NaN) / grab(q, /for ([\d,]+) [a-z]/)) * grab(q, /made ([\d,]+) and/) - (amounts(q)[1] ?? NaN),
});

const expenditure = signedTemplate({
  id: 'C41.expenditure-variance',
  conceptId: 'c2',
  difficulty: 'easy',
  build(rng) {
    const [p, x] = [pickProduct(rng), plant(rng)];
    if (!usable(x.v.cost, x.v.volume)) return null;
    return {
      text: `The standard fixed overhead rate of ${pickFirm(rng)} is ${rupees(x.rate)} an hour, based on ${count(x.budgeted)} budgeted hours a month. In ${pickMonth(rng)} it worked ${count(x.worked)} hours and made ${count(x.units)} ${p.many}, for which the standard is ${x.per} hours each. Fixed overheads came to ${rupees(x.actual)}. What is the fixed overhead expenditure variance?`,
      hints: ['By how much should fixed overheads change when more or fewer hours are worked?'],
      working: [
        { title: 'Budgeted fixed overheads', text: `${count(x.budgeted)} × ${rupees(x.rate)} = ${rupees(x.v.budget)}` },
        { title: 'Expenditure variance', text: `Against ${rupees(x.actual)} spent: ${way(x.v.expenditure)}` },
      ],
      explanation: `Fixed overheads should stay at the budget whatever is made, so what was spent is compared with ${rupees(x.v.budget)}: ${way(x.v.expenditure)}.`,
      answer: x.v.expenditure,
      slips: [
        err(x.worked * x.rate - x.actual, 'Allowed fixed overheads for the hours worked.', 'That is right for variable overheads. Fixed overheads do not move with the hours.', true),
        err(x.v.cost, 'Allowed fixed overheads for the output made.', 'That gives the whole cost variance.'),
        err(x.v.volume, 'Gave the volume variance.', 'It has nothing to do with what was spent.'),
      ],
    };
  },
  check: (q) => grab(q, /on ([\d,]+) budgeted hours/) * (amounts(q)[0] ?? NaN) - (amounts(q)[1] ?? NaN),
});

const volume = signedTemplate({
  id: 'C41.volume-variance',
  conceptId: 'c3',
  difficulty: 'easy',
  flip: HOURS_FLIP,
  build(rng) {
    const [p, x] = [pickProduct(rng), plant(rng)];
    if (!usable(x.v.cost)) return null;
    return {
      text: `${pickFirm(rng)} set its fixed overhead rate at ${rupees(x.per * x.rate)} a unit for a monthly output of ${count(x.planned)} ${p.many}. In ${pickMonth(rng)} it made ${count(x.units)}, and its fixed overheads were ${rupees(x.actual)}. What is the fixed overhead volume variance?`,
      conventions: [FO_UNITS],
      hints: ['Which two figures of overheads do not depend on what was spent?'],
      working: [
        { title: 'Units above or below the budget', text: `${count(x.units)} against ${count(x.planned)}: ${count(Math.abs(x.units - x.planned))} ${x.units > x.planned ? 'more' : 'fewer'}` },
        { title: 'At the standard rate', text: `${count(Math.abs(x.units - x.planned))} × ${rupees(x.per * x.rate)} = ${way(x.v.volume)}` },
      ],
      explanation: `Each unit absorbs ${rupees(x.per * x.rate)}. ${x.units > x.planned ? 'The extra' : 'The missing'} ${count(Math.abs(x.units - x.planned))} units mean that ${rupees(Math.abs(x.v.volume))} ${x.units > x.planned ? 'more than the budget was absorbed: favourable' : 'of the budget found no units to carry it: adverse'}.`,
      answer: x.v.volume,
      slips: [
        err(x.v.cost, 'Compared the overheads absorbed with those incurred.', 'That is the cost variance. Volume compares absorbed with budgeted.', true),
        err(x.v.expenditure, 'Gave the expenditure variance.', 'It compares the budget with what was spent.'),
        err(x.v.volume - x.v.expenditure, 'Mixed the amount spent into the volume variance.', 'Spending plays no part in it.'),
      ],
    };
  },
  check: (q) => (grab(q, /made ([\d,]+), and/) - grab(q, /output of ([\d,]+) /)) * (amounts(q)[0] ?? NaN),
});

const efficiency = signedTemplate({
  id: 'C41.efficiency-variance',
  conceptId: 'c4',
  difficulty: 'easy',
  build(rng) {
    const [p, x] = [pickProduct(rng), plant(rng)];
    if (!usable(x.v.capacity, x.v.efficiency)) return null;
    return {
      text: `${pickFirm(rng)} budgeted fixed overheads of ${rupees(x.v.budget)} and ${count(x.budgeted)} hours for ${pickMonth(rng)}. It made ${count(x.units)} ${p.many} in ${count(x.worked)} hours. The standard is ${x.per} hours each. What is the fixed overhead efficiency variance?`,
      conventions: [FO_BASIS],
      hints: ['How many hours should the output have taken?'],
      working: [
        { title: 'Standard rate', text: `${rupees(x.v.budget)} ÷ ${count(x.budgeted)} = ${rupees(x.rate)} an hour` },
        { title: 'Standard hours for the output', text: `${count(x.units)} × ${x.per} = ${count(x.standard)}` },
        { title: 'Efficiency variance', text: `${count(Math.abs(x.standard - x.worked))} hours ${x.v.efficiency > 0 ? 'saved' : 'lost'} × ${rupees(x.rate)} = ${way(x.v.efficiency)}` },
      ],
      explanation: `The output is worth ${count(x.standard)} hours and took ${count(x.worked)}. At ${rupees(x.rate)} an hour that is ${way(x.v.efficiency)}. The budgeted hours matter for the capacity variance.`,
      answer: x.v.efficiency,
      slips: [
        err(x.v.volume, 'Compared the output with the budgeted hours.', 'That is the volume variance, of which efficiency is a part.', true),
        err(x.v.capacity, 'Compared the hours worked with the budgeted hours.', 'That is the capacity variance.'),
        err(x.v.capacity - x.v.efficiency, 'Set the capacity variance off against efficiency.', 'Efficiency looks only at the hours worked and the hours allowed.'),
      ],
    };
  },
  check: (q) => ((amounts(q)[0] ?? NaN) / grab(q, /and ([\d,]+) hours for/)) * (grab(q, /made ([\d,]+) /) * grab(q, /is (\d+) hours/) - grab(q, /in ([\d,]+) hours\./)),
});

const capacity = signedTemplate({
  id: 'C41.capacity-variance',
  conceptId: 'c5',
  difficulty: 'easy',
  flip: HOURS_FLIP,
  build(rng) {
    const [p, x] = [pickProduct(rng), plant(rng)];
    if (!usable(x.v.capacity, x.v.efficiency)) return null;
    return {
      text: `The plant of ${pickFirm(rng)} was to run ${count(x.budgeted)} hours in ${pickMonth(rng)}, with a fixed overhead rate of ${rupees(x.rate)} an hour. It ran ${count(x.worked)} hours and made ${count(x.units)} ${p.many}, each of which has a standard time of ${x.per} hours. The month had as many working days as planned. What is the fixed overhead capacity variance?`,
      conventions: [FO_CAPACITY],
      hints: ['Was the plant used for more or fewer hours than planned?'],
      working: [
        { title: `Hours ${x.v.capacity > 0 ? 'above' : 'below'} the budget`, text: `${count(x.worked)} against ${count(x.budgeted)}: ${count(Math.abs(x.worked - x.budgeted))}` },
        { title: 'At the standard rate', text: `${count(Math.abs(x.worked - x.budgeted))} × ${rupees(x.rate)} = ${way(x.v.capacity)}` },
      ],
      explanation: `The plant ran ${count(Math.abs(x.worked - x.budgeted))} hours ${x.v.capacity > 0 ? 'more' : 'less'} than budgeted: ${way(x.v.capacity)}. What came out of those hours is a matter of efficiency.`,
      answer: x.v.capacity,
      slips: [
        err(x.v.volume, 'Compared the standard hours for the output with the budget.', 'That is the volume variance. Capacity looks at the hours worked.', true),
        err(x.v.efficiency, 'Compared the hours worked with those the output should have taken.', 'That is the efficiency variance.'),
        err(x.v.capacity - x.v.efficiency, 'Took the efficiency variance off.', 'Capacity compares the hours worked with the budgeted hours, and nothing else.'),
      ],
    };
  },
  check: (q) => (grab(q, /ran ([\d,]+) hours and/) - grab(q, /run ([\d,]+) hours/)) * (amounts(q)[0] ?? NaN),
});

/** Days and machines: the budgeted hours, those possible on the days worked, and the hours run. */
function calendarMonth(rng: Rng) {
  const machines = rng.step(20, 60, 5);
  const shift = rng.pick([8, 10]);
  const days = rng.pick([24, 25, 26]);
  const open = days + rng.pick([-3, -2, -1, 1, 2]);
  const rate = rng.int(8, 36);
  const daily = machines * shift;
  const run = daily * open - rng.step(40, Math.round((daily * open) / 100) * 10, 10) * (rng.int(1, 4) === 1 ? -1 : 1);
  return { machines, shift, days, open, rate, daily, run, budget: daily * days * rate };
}

const calendar = signedTemplate({
  id: 'C41.calendar-variance',
  conceptId: 'c6',
  difficulty: 'easy',
  flip: HOURS_FLIP,
  build(rng) {
    const x = calendarMonth(rng);
    const answer = (x.open - x.days) * x.daily * x.rate;
    const actual = x.budget + signOf(rng) * rng.step(1000, 8000, 500);
    return {
      text: `${pickFirm(rng)} budgeted fixed overheads of ${rupees(x.budget)} for ${x.days} working days in ${pickMonth(rng)}. Because of a change in public holidays, the plant was open for ${x.open} days. Fixed overheads came to ${rupees(actual)}. What is the fixed overhead calendar variance?`,
      conventions: ['Every working day is budgeted to absorb the same amount of fixed overheads.'],
      hints: ['How much of the fixed overheads was one working day to absorb?'],
      working: [
        { title: 'Overheads of a day', text: `${rupees(x.budget)} ÷ ${x.days} = ${rupees(x.daily * x.rate)}` },
        { title: 'Calendar variance', text: `${Math.abs(x.open - x.days)} ${Math.abs(x.open - x.days) === 1 ? 'day' : 'days'} ${answer > 0 ? 'more' : 'fewer'} × ${rupees(x.daily * x.rate)} = ${way(answer)}` },
      ],
      explanation: `Each day was to absorb ${rupees(x.daily * x.rate)}. With ${x.open} days in place of ${x.days} the variance is ${way(answer)}. Nobody in the plant can control it.`,
      answer,
      slips: [
        err(x.budget - actual, 'Compared the budget with what was spent.', 'That is the expenditure variance.', true),
        err(answer + x.budget - actual, 'Added the expenditure variance.', 'The number of days has nothing to do with spending.'),
        err((x.budget / x.open) * (x.open - x.days), 'Divided the budget by the days really worked.', 'The share of a day was fixed in the budget, on the budgeted days.'),
        err((x.budget / 30) * (x.open - x.days), 'Spread the budget over 30 calendar days.', 'Only working days absorb overheads.'),
      ].filter((e) => isWhole(e.value)),
    };
  },
  check: (q) => ((amounts(q)[0] ?? NaN) / grab(q, /for (\d+) working/)) * (grab(q, /for (\d+) days\./) - grab(q, /for (\d+) working/)),
});

// ---------------------------------------------------------------- medium

const revised = signedTemplate({
  id: 'C41.capacity-apart-from-the-calendar',
  conceptId: 'c6',
  difficulty: 'medium',
  flip: HOURS_FLIP,
  build(rng) {
    const x = calendarMonth(rng);
    const possible = x.daily * x.open;
    const answer = (x.run - possible) * x.rate;
    const whole = (x.run - x.daily * x.days) * x.rate;
    if (!usable(answer, whole)) return null;
    return {
      text: `${pickFirm(rng)} has ${x.machines} machines, which were to run ${x.shift} hours a day for ${x.days} days in ${pickMonth(rng)}. The budgeted fixed overheads are ${rupees(x.budget)}. The plant was open on ${x.open} days and ran ${count(x.run)} machine hours in all. What is the fixed overhead capacity variance?`,
      conventions: [FO_REVISED],
      hints: ['How many hours were to be run on the days that the plant was open?'],
      working: [
        { title: 'Standard rate', text: `${rupees(x.budget)} ÷ (${x.machines} × ${x.shift} × ${x.days} = ${count(x.daily * x.days)} hours) = ${rupees(x.rate)}` },
        { title: `Hours budgeted for ${x.open} days`, text: `${x.machines} × ${x.shift} × ${x.open} = ${count(possible)}` },
        { title: 'Capacity variance', text: `${count(Math.abs(x.run - possible))} hours ${answer > 0 ? 'more' : 'fewer'} × ${rupees(x.rate)} = ${way(answer)}` },
      ],
      explanation: `In ${x.open} days ${count(possible)} hours were to be run, and ${count(x.run)} were: ${way(answer)}. The effect of the days, ${way((possible - x.daily * x.days) * x.rate)}, is the calendar variance.`,
      answer,
      slips: [
        err(whole, `Compared the hours run with those for ${x.days} days.`, 'That mixes the calendar variance into the capacity variance.', true),
        err((possible - x.daily * x.days) * x.rate, 'Gave the calendar variance.', 'It shows the effect of the number of days.'),
        err(2 * answer - whole, 'Moved the budgeted hours the wrong way for the change in days.', 'More open days mean more budgeted hours, and fewer days mean less.'),
      ],
    };
  },
  check: (q) => {
    const day = grab(q, /has (\d+) machines/) * grab(q, /run (\d+) hours a day/);
    return (grab(q, /ran ([\d,]+) machine/) - day * grab(q, /open on (\d+) days/)) * ((amounts(q)[0] ?? NaN) / (day * grab(q, /for (\d+) days in/)));
  },
});

const partOfYear = signedTemplate({
  id: 'C41.volume-for-a-part-of-the-year',
  conceptId: 'c3',
  difficulty: 'medium',
  flip: HOURS_FLIP,
  build(rng) {
    const p = pickProduct(rng);
    const [weeks, part] = [rng.pick([48, 50]), rng.pick([4, 5])];
    const hourly = rng.int(10, 30);
    const week = 40 * hourly;
    const rate = rng.int(5, 40);
    const output = week * part + signOf(rng) * hourly * rng.int(4, 16);
    const [budget, monthly] = [week * weeks * rate, week * part * rate];
    const answer = (output - week * part) * rate;
    const actual = monthly + signOf(rng) * rng.step(500, 5000, 100);
    if (Math.abs(answer) === Math.abs(monthly - actual)) return null;
    return {
      text: `The year of ${pickFirm(rng)} has ${weeks} working weeks of 40 hours. It budgets fixed overheads of ${rupees(budget)} a year for an output of ${count(week * weeks)} ${p.many}, spread evenly over the weeks. A period of ${part} weeks brought ${count(output)} units, with fixed overheads of ${rupees(actual)}. What is the fixed overhead volume variance of the period?`,
      conventions: [FO_UNITS],
      hints: [`Bring the budgeted output to ${part} weeks first.`],
      working: [
        { title: 'Standard rate', text: `${rupees(budget)} ÷ ${count(week * weeks)} = ${rupees(rate)} a unit` },
        { title: `Budgeted output of ${part} weeks`, text: `${count(week * weeks)} × ${part}/${weeks} = ${count(week * part)} units` },
        { title: 'Volume variance', text: `${count(Math.abs(output - week * part))} units ${answer > 0 ? 'more' : 'fewer'} × ${rupees(rate)} = ${way(answer)}` },
      ],
      explanation: `In ${part} weeks ${count(week * part)} units were due and ${count(output)} were made: ${way(answer)}.`,
      answer,
      slips: [
        err((output - (week * weeks) / 12) * rate, 'Took one twelfth of the year.', `The period is ${part} of ${weeks} weeks, not a twelfth of the year.`, true),
        err(output * rate - actual, 'Compared the overheads absorbed with those incurred.', 'That is the cost variance.'),
        err(monthly - actual, 'Gave the expenditure variance.', 'It compares spending with the budget.'),
      ].filter((e) => isWhole(e.value)),
    };
  },
  check: (q) => {
    const year = grab(q, /output of ([\d,]+) /);
    return (grab(q, /brought ([\d,]+) units/) - (year * grab(q, /period of (\d+) weeks/)) / grab(q, /has (\d+) working/)) * ((amounts(q)[0] ?? NaN) / year);
  },
});

const unitsBasis = signedTemplate({
  id: 'C41.efficiency-in-units',
  conceptId: 'c4',
  difficulty: 'medium',
  flip: HOURS_FLIP,
  build(rng) {
    const p = pickProduct(rng);
    const pace = rng.int(4, 15);
    const worked = rng.step(160, 400, 10);
    const budgeted = worked + signOf(rng) * rng.step(10, 40, 10);
    const units = worked * pace + signOf(rng) * pace * rng.int(5, 32);
    const rate = rng.int(8, 60);
    const answer = (units - worked * pace) * rate;
    const vol = (units - budgeted * pace) * rate;
    if (!usable(answer, vol)) return null;
    return {
      text: `A line at ${pickFirm(rng)} should make ${pace} ${p.many} an hour, and ${count(budgeted * pace)} in ${pickMonth(rng)}. The budgeted fixed overheads of the month are ${rupees(budgeted * pace * rate)}. The line ran ${count(worked)} hours and made ${count(units)} units. What is the fixed overhead efficiency variance?`,
      conventions: [FO_UNITS, 'The efficiency variance compares the output with the standard output of the hours worked.'],
      hints: ['How many units should have come out of the hours run?'],
      working: [
        { title: 'Standard rate', text: `${rupees(budgeted * pace * rate)} ÷ ${count(budgeted * pace)} = ${rupees(rate)} a unit` },
        { title: 'Standard output of the hours run', text: `${count(worked)} × ${pace} = ${count(worked * pace)} units` },
        { title: 'Efficiency variance', text: `${count(Math.abs(units - worked * pace))} units ${answer > 0 ? 'more' : 'fewer'} × ${rupees(rate)} = ${way(answer)}` },
      ],
      explanation: `In ${count(worked)} hours ${count(worked * pace)} units were due and ${count(units)} came out: ${way(answer)}. Worked on hours, the result is the same.`,
      answer,
      slips: [
        err(vol, 'Compared the output with the budgeted output.', 'That is the volume variance.', true),
        err((worked - budgeted) * pace * rate, 'Compared the standard output of the hours run with the budget.', 'That is the capacity variance.'),
        err(2 * answer - vol, 'Took the capacity variance off efficiency.', 'Efficiency looks only at what came out of the hours run.'),
      ],
    };
  },
  check: (q) => (grab(q, /made ([\d,]+) units/) - grab(q, /ran ([\d,]+) hours/) * grab(q, /make (\d+) /)) * ((amounts(q)[0] ?? NaN) / grab(q, /and ([\d,]+) in [A-Z]/)),
});

const byRatios = signedTemplate({
  id: 'C41.volume-from-two-ratios',
  conceptId: 'c7',
  difficulty: 'medium',
  flip: HOURS_FLIP,
  build(rng) {
    const cap = rng.pick([80, 85, 90, 95, 105, 110]);
    const eff = rng.pick([80, 90, 95, 104, 105, 110, 120]);
    const budget = rng.step(1_00_000, 4_00_000, 20_000);
    const vol = (budget * (cap * eff - 10_000)) / 10_000;
    if (!isWhole(vol) || Math.abs(cap * eff - 10_000) < 100) return null;
    return {
      text: `${pickFirm(rng)} budgeted fixed overheads of ${rupees(budget)} for ${pickMonth(rng)}. The capacity ratio of the month was ${cap}% and the efficiency ratio ${eff}%. What is the fixed overhead volume variance?`,
      conventions: ['Capacity ratio = hours worked ÷ budgeted hours. Efficiency ratio = standard hours for the output ÷ hours worked. Fixed overheads are absorbed on standard hours.'],
      hints: ['What percentage of the budget did the output absorb?'],
      working: [
        { title: 'Activity ratio', text: `${cap}% × ${eff}% = ${(cap * eff) / 100}%` },
        { title: 'Overheads absorbed', text: `${(cap * eff) / 100}% of ${rupees(budget)} = ${rupees(budget + vol)}` },
        { title: 'Volume variance', text: `Against the budget of ${rupees(budget)}: ${way(vol)}` },
      ],
      explanation: `The output was worth ${(cap * eff) / 100}% of the budgeted hours, so that much of the budget was absorbed: ${way(vol)}.`,
      answer: vol,
      slips: [
        err(((cap - 100) * budget) / 100, 'Used the capacity ratio alone.', 'That gives the capacity variance. The pace of work counts as well.', true),
        err((((eff - 100) * cap) / 100) * (budget / 100), 'Gave the efficiency variance.', 'Volume is capacity and efficiency together.'),
        err(((cap - 100) * budget) / 100 - (((eff - 100) * cap) / 100) * (budget / 100), 'Took the efficiency variance off the capacity variance.', 'The two are added, each with its direction.'),
      ].filter((e) => isWhole(e.value)),
    };
  },
  check: (q) => {
    const [c = NaN, e = NaN] = percents(q);
    return (amounts(q)[0] ?? NaN) * ((c / 100) * (e / 100) - 1);
  },
});

const stoppages = signedTemplate({
  id: 'C41.capacity-from-a-log',
  conceptId: 'c5',
  difficulty: 'medium',
  flip: HOURS_FLIP,
  build(rng) {
    const rate = rng.int(15, 70);
    const lost = [rng.step(20, 120, 5), rng.step(20, 120, 5), rng.step(10, 60, 5)] as const;
    const over = rng.step(20, 320, 10);
    const slow = rng.step(20, 90, 5);
    const down = lost[0] + lost[1] + lost[2];
    const answer = (over - down) * rate;
    const budgeted = rng.step(2000, 6000, 200);
    if (!usable(answer) || Math.abs(over - down) === slow) return null;
    return {
      text: `The machine log of ${pickFirm(rng)} for ${pickMonth(rng)} is given below. ${count(budgeted)} machine hours were budgeted, at a fixed overhead rate of ${rupees(rate)} an hour. What is the fixed overhead capacity variance?`,
      tables: [
        table(['Entry', 'Machine hours'], [
          ['Stopped: no power', String(lost[0])],
          ['Stopped: no orders', String(lost[1])],
          ['Stopped: breakdown', String(lost[2])],
          ['Extra shifts worked', String(over)],
          ['Hours lost by running slowly', String(slow)],
        ]),
      ],
      conventions: [FO_CAPACITY, 'The month had as many working days as budgeted, and the budget allowed for no stoppages.'],
      hints: ['Which entries change the hours run, and which one changes only what came out of them?'],
      working: [
        { title: 'Hours not run', text: `${lost.join(' + ')} = ${down}` },
        { title: 'Extra hours run', text: String(over) },
        { title: 'Capacity variance', text: `${Math.abs(over - down)} hours ${answer > 0 ? 'more' : 'fewer'} × ${rupees(rate)} = ${way(answer)}` },
      ],
      explanation: `Stoppages took ${down} hours and extra shifts brought ${over}: ${way(answer)}. The machines were running in the ${slow} slow hours, so these belong to efficiency.`,
      answer,
      slips: [
        err((over - down - slow) * rate, 'Counted the slow running as lost capacity.', 'The machines ran in those hours. Slow running is a matter of efficiency.', true),
        err(-down * rate, 'Left out the extra shifts.', 'They made up for a part of the stoppages.'),
        err((over - lost[0] - lost[2]) * rate, 'Left out the hours without orders.', 'A plant without orders is idle too.'),
        err((over + down) * rate, 'Added the stoppages to the extra hours.', 'Stoppages take hours away.'),
      ],
    };
  },
  check: (q) => {
    const h = (q.prompt.tables?.[0]?.rows ?? []).map((r) => readNumber(r[1]));
    return ((h[3] ?? NaN) - (h[0] ?? NaN) - (h[1] ?? NaN) - (h[2] ?? NaN)) * (amounts(q)[0] ?? NaN);
  },
});

// ---------------------------------------------------------------- complex

const missingPart = signedTemplate({
  id: 'C41.capacity-from-the-other-variances',
  conceptId: 'c6',
  difficulty: 'complex',
  flip: HOURS_FLIP,
  build(rng) {
    const days = rng.pick([24, 25, 26]);
    const open = days + rng.pick([-2, -1, 1, 2]);
    const daily = rng.step(2000, 8000, 200);
    const cal = (open - days) * daily;
    const expend = signOf(rng) * rng.step(800, 6000, 100);
    const eff = signOf(rng) * rng.step(800, 7000, 100);
    const answer = signOf(rng) * rng.step(800, 9000, 100);
    const cost = expend + eff + cal + answer;
    if (!usable(cost, cost - expend - eff)) return null;
    return {
      text: `${pickFirm(rng)} budgeted fixed overheads of ${rupees(days * daily)} for ${days} working days. It worked ${open} days. Its report shows a fixed overhead cost variance of ${way(cost)}, an expenditure variance of ${way(expend)} and an efficiency variance of ${way(eff)}. What is the capacity variance?`,
      conventions: [FO_REVISED],
      hints: ['Find the volume variance first.', 'Volume is made up of efficiency, capacity and calendar.'],
      working: [
        { title: 'Volume variance', text: `Cost variance less expenditure variance: ${way(cost - expend)}` },
        { title: 'Calendar variance', text: `${rupees(days * daily)} ÷ ${days} × ${Math.abs(open - days)} = ${way(cal)}` },
        { title: 'Capacity variance', text: `Volume less efficiency and calendar: ${way(answer)}` },
      ],
      explanation: `Efficiency (${way(eff)}), calendar (${way(cal)}) and capacity must add up to the volume variance of ${way(cost - expend)}. So capacity is ${way(answer)}.`,
      answer,
      slips: [
        err(answer + cal, 'Left out the change in days.', 'The convention shows the calendar variance apart.', true),
        err(answer + expend, 'Took the cost variance for the volume variance.', 'The cost variance holds the expenditure variance too.'),
        err(answer + 2 * cal, 'Took the calendar variance with the wrong direction.', `${open > days ? 'More days than planned are favourable' : 'Fewer days than planned are adverse'}.`),
        err(cal, 'Gave the calendar variance.', 'It comes from the days, not from the use of the plant on those days.'),
      ],
    };
  },
  check: (q) => {
    const [cost = NaN, expend = NaN, eff = NaN] = signedIn(q);
    const days = grab(q, /for (\d+) working/);
    return cost - expend - eff - ((amounts(q)[0] ?? NaN) / days) * (grab(q, /worked (\d+) days/) - days);
  },
});

const outputBack = figureTemplate({
  id: 'C41.output-from-the-variances',
  conceptId: 'c3',
  difficulty: 'complex',
  format: COUNT,
  build(rng) {
    const p = pickProduct(rng);
    const rate = rng.pick([20, 25, 30, 40, 50, 60]);
    const planned = rng.step(1000, 4000, 100);
    const units = planned + signOf(rng) * rng.step(60, 400, 20);
    const expend = signOf(rng) * rate * rng.step(10, 90, 5);
    const cost = expend + (units - planned) * rate;
    const actual = planned * rate - expend;
    if (!usable(cost) || !usable(cost - 2 * expend)) return null;
    return {
      text: `At ${pickFirm(rng)} the fixed overhead rate is ${rupees(rate)} a unit. In ${pickMonth(rng)}, fixed overheads of ${rupees(actual)} were incurred on ${p.many}. The expenditure variance was ${way(expend)} and the cost variance ${way(cost)}. How many units were made?`,
      conventions: [FO_UNITS],
      hints: ['What did the output absorb?', 'You may not need every figure.'],
      working: [
        { title: 'Overheads absorbed', text: `${chain(actual, cost)} = ${rupees(units * rate)}` },
        { title: 'Units made', text: `${rupees(units * rate)} ÷ ${rupees(rate)} = ${count(units)}` },
        { title: 'Budgeted output, as a check', text: `${chain(actual, expend)} = ${rupees(planned * rate)}, or ${count(planned)} units` },
      ],
      explanation: `The cost variance is the overheads absorbed less those incurred. So ${rupees(units * rate)} was absorbed, which is ${count(units)} units at ${rupees(rate)}.`,
      answer: units,
      errors: [
        err((actual - cost) / rate, 'Moved the cost variance the wrong way.', `The variance is ${cost > 0 ? 'favourable, so more was absorbed than spent' : 'adverse, so less was absorbed than spent'}.`, true),
        err(planned, 'Used the expenditure variance.', 'It leads to the budget, and so to the budgeted output.'),
        err(actual / rate, 'Divided the overheads incurred by the rate.', 'What was spent is not what was absorbed.'),
        err((actual + cost + expend) / rate, 'Added both variances.', 'The cost variance already holds the expenditure variance.'),
      ],
    };
  },
  check: (q) => ((amounts(q)[1] ?? NaN) + (signedIn(q)[1] ?? NaN)) / (amounts(q)[0] ?? NaN),
});

const hoursBack = figureTemplate({
  id: 'C41.budgeted-hours-worked-back',
  conceptId: 'c5',
  difficulty: 'complex',
  format: COUNT,
  build(rng) {
    const [p, x] = [pickProduct(rng), plant(rng)];
    if (!usable(x.v.capacity, x.v.efficiency) || !usable(x.v.capacity + x.v.efficiency)) return null;
    return {
      text: `${pickFirm(rng)} made ${count(x.units)} ${p.many} with a standard time of ${x.per} hours each. The fixed overhead efficiency variance was ${way(x.v.efficiency)} and the capacity variance ${way(x.v.capacity)}, at a rate of ${rupees(x.rate)} an hour. For how many hours was the plant budgeted?`,
      conventions: [FO_CAPACITY],
      hints: ['Go from the standard hours to the hours worked, and from there to the budget.'],
      working: [
        { title: 'Standard hours for the output', text: `${count(x.units)} × ${x.per} = ${count(x.standard)}` },
        { title: 'Hours worked', text: `${count(Math.abs(x.standard - x.worked))} hours were ${x.v.efficiency > 0 ? 'saved' : 'lost'}: ${count(x.worked)}` },
        { title: 'Budgeted hours', text: `${count(Math.abs(x.worked - x.budgeted))} hours ${x.v.capacity > 0 ? 'more' : 'fewer'} than the budget were worked: ${count(x.budgeted)}` },
      ],
      explanation: `The output is worth ${count(x.standard)} hours. The two variances stand for ${count(Math.abs(x.standard - x.worked))} and ${count(Math.abs(x.worked - x.budgeted))} hours, which leads back to ${count(x.budgeted)}.`,
      answer: x.budgeted,
      errors: [
        err(2 * x.standard - x.budgeted, 'Moved both variances the wrong way.', 'A favourable variance here means more hours or more output than the figure before it, so it is taken off when going back.', true),
        err(x.worked, 'Stopped at the hours worked.', 'The capacity variance still has to be taken into account.'),
        err(x.standard, 'Gave the standard hours for the output.', 'Neither variance has been used.'),
        err(2 * x.worked - x.budgeted, 'Moved the capacity variance the wrong way.', `The capacity variance is ${x.v.capacity > 0 ? 'favourable, so the budget was below' : 'adverse, so the budget was above'} the hours worked.`),
        err(x.standard - (x.worked - x.budgeted), 'Left out the efficiency variance.', 'It leads from the standard hours to the hours worked.'),
      ],
    };
  },
  check: (q) => grab(q, /made ([\d,]+) /) * grab(q, /of (\d+) hours/) - ((signedIn(q)[0] ?? NaN) + (signedIn(q)[1] ?? NaN)) / (amounts(q)[2] ?? NaN),
});

const combined = signedTemplate({
  id: 'C41.volume-in-a-combined-rate',
  conceptId: 'c1',
  difficulty: 'complex',
  flip: HOURS_FLIP,
  build(rng) {
    const x = plant(rng);
    const variable = rng.int(8, 40);
    const p = pickProduct(rng);
    const total = x.rate + variable;
    if (variable === x.rate) return null;
    return {
      text: `The overhead rate of ${pickFirm(rng)} is ${rupees(total)} an hour, of which ${rupees(variable)} is variable. It rests on a budget of ${count(x.budgeted)} hours. In ${pickMonth(rng)}, ${count(x.worked)} hours were worked and ${count(x.units)} ${p.many} were made, for which the standard is ${x.per} hours each. What is the fixed overhead volume variance?`,
      conventions: [FO_BASIS],
      hints: ['Which part of the rate is meant to recover a fixed sum?', 'Volume compares the output with the budget.'],
      working: [
        { title: 'Fixed rate', text: `${rupees(total)} − ${rupees(variable)} = ${rupees(x.rate)} an hour` },
        { title: 'Standard hours for the output', text: `${count(x.units)} × ${x.per} = ${count(x.standard)}` },
        { title: 'Volume variance', text: `${count(Math.abs(x.standard - x.budgeted))} hours ${x.v.volume > 0 ? 'above' : 'below'} the budget × ${rupees(x.rate)} = ${way(x.v.volume)}` },
      ],
      explanation: `Only the fixed ${rupees(x.rate)} can be over- or under-absorbed through volume: ${way(x.v.volume)}. The variable part is not spent when the hours are not worked.`,
      answer: x.v.volume,
      slips: [
        err((x.standard - x.budgeted) * total, 'Used the whole rate.', 'Variable overheads have no volume variance.', true),
        err(x.v.capacity, 'Used the hours worked.', 'That gives the capacity variance. Overheads are absorbed on the standard hours for the output.'),
        err((x.standard - x.budgeted) * variable, 'Used the variable part of the rate.', 'The fixed part is the one that has a volume variance.'),
        err(x.v.efficiency, 'Compared the output with the hours worked.', 'That is the efficiency variance, a part of the volume variance.'),
      ],
    };
  },
  check: (q) => (grab(q, /and ([\d,]+) [a-z ]+ were made/) * grab(q, /is (\d+) hours each/) - grab(q, /budget of ([\d,]+) hours/)) * ((amounts(q)[0] ?? NaN) - (amounts(q)[1] ?? NaN)),
});

const twoLines = signedTemplate({
  id: 'C41.efficiency-with-two-products',
  conceptId: 'c4',
  difficulty: 'complex',
  build(rng) {
    const [a, b] = [pickProduct(rng), pickProduct(rng)];
    const [ha, hb] = [rng.int(2, 4), rng.int(5, 8)];
    const [pa, pb] = [rng.step(300, 900, 50), rng.step(200, 600, 50)];
    const [ua, ub] = [pa + signOf(rng) * rng.step(20, 80, 20), pb + signOf(rng) * rng.step(20, 80, 20)];
    const rate = rng.int(10, 45);
    const [budgeted, standard] = [pa * ha + pb * hb, ua * ha + ub * hb];
    const worked = standard + signOf(rng) * rng.step(60, 420, 10);
    const answer = (standard - worked) * rate;
    if (a === b || Math.abs(standard - worked) > 0.1 * standard || !usable((standard - budgeted) * rate, (worked - budgeted) * rate)) return null;
    return {
      text: `${pickFirm(rng)} budgeted fixed overheads of ${rupees(budgeted * rate)} for ${pickMonth(rng)} and the two outputs below. The plant worked ${count(worked)} hours in all. What is the fixed overhead efficiency variance?`,
      tables: [table(['Product', 'Standard hours a unit', 'Units budgeted', 'Units made'], [[upper(a.many), String(ha), count(pa), count(ua)], [upper(b.many), String(hb), count(pb), count(ub)]])],
      conventions: [FO_BASIS],
      hints: ['Find the rate from the budgeted hours of both products.', 'Then measure the output in standard hours.'],
      working: [
        { title: 'Standard rate', text: `${rupees(budgeted * rate)} ÷ (${count(pa)} × ${ha} + ${count(pb)} × ${hb} = ${count(budgeted)} hours) = ${rupees(rate)}` },
        { title: 'Standard hours for the output', text: `${count(ua)} × ${ha} + ${count(ub)} × ${hb} = ${count(standard)}` },
        { title: 'Efficiency variance', text: `Against ${count(worked)} worked: ${count(Math.abs(standard - worked))} × ${rupees(rate)} = ${way(answer)}` },
      ],
      explanation: `The two outputs are worth ${count(standard)} hours together and took ${count(worked)}: ${way(answer)}.`,
      answer,
      slips: [
        err((standard - budgeted) * rate, 'Compared the output with the budget.', 'That is the volume variance.', true),
        err((worked - budgeted) * rate, 'Compared the hours worked with the budget.', 'That is the capacity variance.'),
        err(2 * answer - (standard - budgeted) * rate, 'Took the capacity variance off efficiency.', 'Efficiency compares the hours worked with the hours allowed for the output.'),
      ],
    };
  },
  check: (q) => {
    const r = (q.prompt.tables?.[0]?.rows ?? []).map((x) => x.slice(1).map((c) => readNumber(c)) as [number, number, number]);
    const [bud, std] = [r.reduce((s, [h, p]) => s + h * p, 0), r.reduce((s, [h, , u]) => s + h * u, 0)];
    return ((std - grab(q, /worked ([\d,]+) hours/)) * (amounts(q)[0] ?? NaN)) / bud;
  },
});

const upper = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

export const figureTemplates: Template<McqQuestion>[] = [
  costVariance, expenditure, volume, efficiency, capacity, calendar, revised, partOfYear, unitsBasis, byRatios, stoppages, missingPart, outputBack, hoursBack, combined, twoLines,
].map(twoMarks);
