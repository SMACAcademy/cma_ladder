/**
 * K31 figure templates: ratios from hours and what they mean in rupees, several shops in one ratio, hours and people
 * planned from ratios, and a yearly plan that has to reach a goal.
 */
import type { McqQuestion } from '@/content/types';
import { table } from '@/content/rich';
import { isWhole, roundTo } from '@/engine/math/money';
import { fixedOverhead } from '@/engine/costing/overheadSales';
import { hourRatios, jointEfficiency } from '@/engine/strategic/hourRatios';
import { costAtEfficiency, unitsForGoal } from '@/engine/strategic/profitPlan';
import { beforeTax } from '@/engine/strategic/targetCost';
import type { Template } from '../api';
import { COUNT, PERCENT, RUPEES, amounts, count, err, figureTemplate, grab, percents, pickMonth, rupees, sum } from '../C/costing.shared';
import { HOURS_FLIP, anyKey, pickMaker, signedTemplate, twoMarks, way } from './K27.shared';

/** '104.5%', without idle zeros. */
export const pct = (n: number): string => `${roundTo(n, 2)}%`;
const CAPACITY = 'The capacity ratio is hours worked ÷ budgeted hours.';

// ---------------------------------------------------------------- the ratios (c1)

const efficiencyBehind = figureTemplate({
  id: 'K31.efficiency-behind-the-activity',
  conceptId: 'c1',
  difficulty: 'easy',
  format: PERCENT,
  build(rng) {
    const capacity = rng.pick([80, 85, 90, 92, 95, 105, 108, 110, 112, 115, 120, 125]);
    const efficiency = rng.pick([80, 85, 88, 90, 92, 94, 95, 96, 102, 104, 105, 108, 110, 115]);
    const activity = (capacity * efficiency) / 100;
    if (Math.abs(activity - 100) < 1) return null;
    const praised = activity > 100 && efficiency < 100;
    const blamed = activity < 100 && efficiency > 100;
    return {
      text: `In ${pickMonth(rng)} the activity ratio of ${pickMaker(rng)} was ${pct(activity)}, and its capacity ratio ${pct(capacity)}. ${activity > 100 ? 'The directors want to praise the people in the works for their pace.' : 'The directors want to blame the people in the works for a slow pace.'} What was the **efficiency ratio**?`,
      conventions: [CAPACITY],
      hints: ['How do capacity and efficiency lead to activity?'],
      working: [
        { title: 'The link', text: 'Activity = capacity × efficiency' },
        { title: 'Efficiency', text: `${pct(activity)} ÷ ${pct(capacity)} = ${PERCENT.text(efficiency)}` },
      ],
      explanation: `The efficiency ratio was ${pct(efficiency)}. ${praised ? 'The output came from more hours. The pace was below the standard, so there is nothing to praise.' : blamed ? 'The pace was better than the standard. What was missing were hours, so the blame goes to the wrong people.' : `So the pace was ${efficiency > 100 ? 'above' : 'below'} the standard. The capacity ratio tells about the hours, and it has another cause.`}`,
      answer: efficiency,
      errors: anyKey(rng, [
        err((activity * capacity) / 100, 'Multiplied the two ratios.', 'Activity is the product already. Divide it by capacity.'),
        err((100 * capacity) / activity, 'Turned the division round.', 'Efficiency is activity ÷ capacity.'),
        err(100 + activity - capacity, 'Took one percentage off the other.', 'The ratios are linked by multiplication. Their points cannot be added or taken off.'),
        err((activity + capacity) / 2, 'Took the average of both ratios.', 'The ratios are linked by multiplication.'),
        err(200 - (100 * activity) / capacity, 'Read the gap from 100% the wrong way.', 'Below 100% more hours were worked than the output is worth.'),
      ]),
    };
  },
  check: (q) => (100 * (percents(q)[0] ?? NaN)) / (percents(q)[1] ?? NaN),
});

const secondProduct = figureTemplate({
  id: 'K31.units-of-the-second-product',
  conceptId: 'c1',
  difficulty: 'medium',
  format: COUNT,
  build(rng) {
    const [ha, hb] = rng.pick([[2, 3], [3, 5], [4, 5], [5, 2], [6, 4], [4, 3], [5, 8], [3, 2]] as const);
    const [ua, ub] = [rng.step(400, 1500, 50), rng.step(400, 1500, 20)];
    const efficiency = rng.pick([80, 88, 90, 95, 96, 105, 110, 112, 120, 125]);
    const standard = ua * ha + ub * hb;
    const worked = (standard * 100) / efficiency;
    if (!isWhole(worked)) return null;
    return {
      text: `${pickMaker(rng)} makes a small model with a standard time of ${ha} hours and a large one with ${hb} hours. In ${pickMonth(rng)}, ${count(worked)} hours were worked, and the efficiency ratio was ${pct(efficiency)}. ${count(ua)} of the small model were made. How many of the **large model** were made?`,
      hints: ['How many standard hours is the whole output worth?', 'How many of them belong to the small model?'],
      working: [
        { title: 'Standard hours of the output', text: `${count(worked)} × ${pct(efficiency)} = ${count(standard)}` },
        { title: 'Of the small model', text: `${count(ua)} × ${ha} = ${count(ua * ha)}` },
        { title: 'Large model', text: `(${count(standard)} − ${count(ua * ha)}) ÷ ${hb} = ${count(ub)}` },
      ],
      explanation: `The output is worth ${count(standard)} standard hours. The small model takes ${count(ua * ha)} of them, so ${count(ub)} of the large model were made.`,
      answer: ub,
      errors: anyKey(rng, [
        err((worked - ua * ha) / hb, 'Took the hours worked for standard hours.', 'The output is measured in standard hours: hours worked × efficiency ratio.'),
        err(((worked * 100) / efficiency - ua * ha) / hb, 'Divided by the efficiency ratio.', 'Efficiency = standard hours ÷ hours worked. So standard hours = hours worked × efficiency.'),
        err((standard - ua) / hb, 'Took units of the small model for hours.', `Each of them has a standard time of ${ha} hours.`),
        err(standard / hb, 'Forgot the hours of the small model.', 'The efficiency ratio covers the whole output.'),
        err((standard - ua * ha) / ha, 'Divided by the hours of the small model.', `The large model takes ${hb} hours.`),
      ]),
    };
  },
  check: (q) => {
    const [ha, hb] = [grab(q, /standard time of (\d+) hours/), grab(q, /large one with (\d+) hours/)];
    return ((grab(q, /([\d,]+) hours were worked/) * (percents(q)[0] ?? NaN)) / 100 - grab(q, /([\d,]+) of the small model/) * ha) / hb;
  },
});

// ---------------------------------------------------------------- calendar, usage, idle time (c2)

const calendar = figureTemplate({
  id: 'K31.calendar-ratio-of-the-month',
  conceptId: 'c2',
  difficulty: 'easy',
  format: PERCENT,
  build(rng) {
    const budget = rng.int(20, 27);
    const [closed, sundays] = [rng.int(1, 4), rng.int(1, 4)];
    if (closed === sundays) return null;
    const days = budget - closed + sundays;
    const answer = (100 * days) / budget;
    return {
      text: `The budget of ${pickMaker(rng)} for ${pickMonth(rng)} rests on ${budget} working days. The works stayed closed on ${closed} of these days, as the state had declared ${closed === 1 ? 'a new public holiday' : 'new public holidays'}. ${sundays === 1 ? 'One Sunday, which is not in the budget, was' : `${sundays} Sundays, which are not in the budget, were`} worked. What was the **calendar ratio**?`,
      hints: ['On how many days did the works run?'],
      working: [
        { title: 'Days worked', text: `${budget} − ${closed} + ${sundays} = ${days}` },
        { title: 'Calendar ratio', text: `${days} ÷ ${budget} = ${PERCENT.text(answer)}` },
      ],
      explanation: `The works ran on ${days} days against ${budget} in the budget: ${PERCENT.text(answer)}. This part of the change in activity has nothing to do with the pace or with the use of the hours in a day.`,
      answer,
      errors: anyKey(rng, [
        err((100 * (budget - closed)) / budget, 'Left out the Sundays.', 'They are days worked, although the budget did not hold them.'),
        err((100 * budget) / days, 'Divided the budgeted days by the days worked.', 'The budget is the base of the ratio.'),
        err((100 * (budget + sundays)) / budget, 'Left out the public holidays.', 'The works stayed closed on these days.'),
        err((100 * (budget - closed - sundays)) / budget, 'Took the Sundays off.', 'The works ran on them, so they are added.'),
        err((100 * (budget + closed - sundays)) / budget, 'Exchanged holidays and Sundays.', 'Holidays take days away, and Sundays worked add them.'),
      ]),
    };
  },
  check: (q) => {
    const budget = grab(q, /rests on (\d+) working days/);
    const sundays = /One Sunday/.test(q.prompt.text) ? 1 : grab(q, /(\d+) Sundays/);
    return (100 * (budget - grab(q, /closed on (\d+) of/) + sundays)) / budget;
  },
});

const usage = figureTemplate({
  id: 'K31.capacity-usage-planned-in-the-budget',
  conceptId: 'c2',
  difficulty: 'easy',
  format: PERCENT,
  build(rng) {
    const [machines, shifts, days] = [rng.step(10, 60, 5), rng.int(2, 3), rng.int(22, 26)];
    const planned = rng.pick([40, 45, 50, 55, 60, 64, 65, 70, 72, 75, 80, 84, 85, 90]);
    const capacity = rng.pick([85, 90, 95, 105, 110, 115]);
    const most = machines * shifts * 8 * days;
    const [budgeted, worked] = [(most * planned) / 100, (most * planned * capacity) / 10_000];
    if (![budgeted, worked].every(isWhole)) return null;
    return {
      text: `${pickMaker(rng)} has ${machines} machines. Each of them could run in ${shifts} shifts of 8 hours on ${days} days of the month. The budget for ${pickMonth(rng)} was set at ${count(budgeted)} machine hours, and ${count(worked)} were run. What is the **capacity usage ratio**?`,
      conventions: ['The capacity usage ratio compares the budget with the most hours possible. The capacity utilisation ratio is another ratio.'],
      hints: ['How many hours could the plant run at the most?'],
      working: [
        { title: 'Most hours possible', text: `${machines} × ${shifts} × 8 × ${days} = ${count(most)}` },
        { title: 'Capacity usage ratio', text: `${count(budgeted)} ÷ ${count(most)} = ${PERCENT.text(planned)}` },
      ],
      explanation: `The budget itself plans to use ${pct(planned)} of what the plant can give. The capacity utilisation ratio, hours run ÷ budgeted hours, is ${pct(capacity)}. It says how well the budget was filled.`,
      answer: planned,
      errors: anyKey(rng, [
        err(capacity, 'Gave the capacity utilisation ratio.', 'It compares the hours run with the budget. Usage compares the budget with the most hours possible.'),
        err((100 * worked) / most, 'Compared the hours run with the most hours possible.', 'The usage ratio is about the budget.'),
        err(planned * shifts, 'Counted one shift only.', `Each machine could run in ${shifts} shifts.`),
        err(10_000 / planned, 'Turned the division round.', 'The most hours possible are the base.'),
        err(100 - planned, 'Gave the part that stays idle by plan.', 'The ratio shows the part that is used.'),
      ]),
    };
  },
  check: (q) => (100 * grab(q, /set at ([\d,]+) machine hours/)) / (grab(q, /has (\d+) machines/) * grab(q, /in (\d) shifts/) * 8 * grab(q, /on (\d+) days/)),
});

const hoursPaid = figureTemplate({
  id: 'K31.wages-with-idle-time',
  conceptId: 'c2',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const budgeted = rng.step(4000, 12_000, 500);
    const [capacity, idle] = [rng.pick([80, 84, 85, 88, 90, 92, 95, 102, 105]), rng.pick([4, 5, 6, 8, 10, 12])];
    const wage = rng.step(60, 140, 5);
    const paid = (budgeted * (capacity + idle)) / 100;
    if (!isWhole(paid) || capacity + idle === 100) return null;
    return {
      text: `${pickMaker(rng)} had budgeted ${count(budgeted)} labour hours for ${pickMonth(rng)}. The capacity ratio of the month was ${pct(capacity)}, and the idle time ratio ${pct(idle)}. All hours at work were paid at ${rupees(wage)}, idle or not. How much was paid in **wages**?`,
      conventions: ['The capacity ratio is hours worked ÷ budgeted hours. The idle time ratio is idle hours ÷ budgeted hours. Idle hours are not among the hours worked.'],
      hints: ['Both ratios have the same base.'],
      working: [
        { title: 'Hours worked', text: `${pct(capacity)} of ${count(budgeted)} = ${count((budgeted * capacity) / 100)}` },
        { title: 'Idle hours', text: `${pct(idle)} of ${count(budgeted)} = ${count((budgeted * idle) / 100)}` },
        { title: 'Wages', text: `${count(paid)} hours × ${rupees(wage)} = ${rupees(paid * wage)}` },
      ],
      explanation: `${count(paid)} hours were paid: ${count((budgeted * capacity) / 100)} worked and ${count((budgeted * idle) / 100)} idle. Both ratios are taken on the budgeted hours, so here they may be added.`,
      answer: paid * wage,
      errors: anyKey(rng, [
        err((budgeted * capacity * wage) / 100, 'Paid only the hours worked.', 'Idle hours were paid as well.'),
        err((budgeted * (capacity - idle) * wage) / 100, 'Took the idle hours off the hours worked.', 'They come on top: the hours worked do not hold them.'),
        err(budgeted * wage, 'Paid the budgeted hours.', 'The month did not have the budgeted hours.'),
        err((budgeted * (100 + idle) * wage) / 100, 'Added the idle hours to the budgeted ones.', 'The capacity ratio gives the hours worked.'),
        err((budgeted * (100 - idle) * wage) / 100, 'Took the idle hours off the budgeted ones.', 'The hours worked come from the capacity ratio.'),
      ]),
    };
  },
  check: (q) => (grab(q, /budgeted ([\d,]+) labour hours/) * sum(percents(q)) * (amounts(q)[0] ?? NaN)) / 100,
});

// ---------------------------------------------------------------- from ratios to rupees (c3)

const inRupees = signedTemplate({
  id: 'K31.one-ratio-of-three-in-rupees',
  conceptId: 'c3',
  difficulty: 'complex',
  flip: HOURS_FLIP,
  build(rng) {
    const [days, open] = rng.pick([[25, 24], [25, 23], [25, 26], [20, 19], [20, 21], [24, 21], [24, 27], [20, 18]] as const);
    const [capacity, efficiency] = [rng.pick([80, 85, 90, 95, 105, 110, 115]), rng.pick([80, 90, 95, 96, 104, 105, 110, 120])];
    const budget = rng.step(2_00_000, 12_00_000, 40_000);
    const possible = (budget * open) / days;
    // One rupee stands for one hour: the parts of the budget are in proportion to the hours.
    const v = fixedOverhead({ rate: 1, budgetedHours: budget, possibleHours: possible, hoursWorked: (possible * capacity) / 100, standardHours: (possible * capacity * efficiency) / 10_000, actual: budget });
    const ask = rng.pick(['capacity', 'efficiency'] as const);
    const answer = roundTo(v[ask], 6);
    if (!isWhole(answer) || Math.abs(answer) < 2000) return null;
    const [own, other] = ask === 'capacity' ? [capacity, efficiency] : [efficiency, capacity];
    const base = ask === 'capacity' ? possible : (possible * capacity) / 100;
    return {
      text: `${pickMaker(rng)} budgeted fixed overheads of ${rupees(budget)} for ${pickMonth(rng)}. The calendar ratio of the month was ${pct((100 * open) / days)}, the capacity ratio ${pct(capacity)} and the efficiency ratio ${pct(efficiency)}. What is the fixed overhead **${ask} variance**?`,
      conventions: ['The capacity ratio is worked on the hours budgeted for the days really worked. The calendar variance is shown apart.'],
      hints: ['The three ratios work one after the other: calendar, capacity, efficiency.', 'Which part of the budget is left when this ratio comes into play?'],
      working: [
        { title: 'Overheads of the days worked', text: `${pct((100 * open) / days)} of ${rupees(budget)} = ${rupees(possible)}` },
        ...(ask === 'efficiency' ? [{ title: 'Overheads of the hours worked', text: `${pct(capacity)} of ${rupees(possible)} = ${rupees(base)}` }] : []),
        { title: `${ask === 'capacity' ? 'Capacity' : 'Efficiency'} variance`, text: `(${pct(own)} − 100%) of ${rupees(base)} = ${way(answer)}` },
      ],
      explanation: `Each ratio works on what the one before has left. Here ${pct(own)} stands on ${rupees(base)}, so the variance is ${way(answer)}.`,
      answer,
      slips: [
        err(roundTo((budget * (own - 100)) / 100, 6), 'Took the ratio on the whole budget.', 'The ratios before it have already changed the base.', true),
        err(roundTo(v[ask === 'capacity' ? 'efficiency' : 'capacity'], 6), `Worked the ${ask === 'capacity' ? 'efficiency' : 'capacity'} variance.`, ask === 'capacity' ? 'Capacity compares the hours worked with the hours possible on the days worked.' : 'Efficiency compares the output with the hours worked.'),
        err(roundTo(v.calendar, 6), 'Worked the calendar variance.', 'It shows the effect of more or fewer days.'),
        err(roundTo(v.volume, 6), 'Gave the whole volume variance.', 'It holds the effects of all three ratios.'),
        err(roundTo((budget * other * (own - 100)) / 10_000, 6), ask === 'capacity' ? 'Took the efficiency ratio for the calendar ratio.' : 'Left out the calendar ratio.', 'Go in the order calendar, capacity, efficiency.'),
      ],
    };
  },
  check: (q) => {
    const [k = NaN, c = NaN, e = NaN] = percents(q);
    const days = ((amounts(q)[0] ?? NaN) * k) / 100;
    return /\*\*capacity/.test(q.prompt.text) ? (days * c) / 100 - days : (days * c * e) / 10_000 - (days * c) / 100;
  },
});

const stockAtActual = figureTemplate({
  id: 'K31.stock-by-the-cost-ratio',
  conceptId: 'c3',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const ratio = rng.pick([90, 92, 94, 95, 96, 97, 103, 104, 105, 106, 108, 110]);
    const output = rng.step(8_00_000, 30_00_000, 50_000);
    const variance = (output * (100 - ratio)) / 100;
    const stock = rng.step(1_00_000, 4_00_000, 10_000);
    const answer = (stock * ratio) / 100;
    if (![variance, answer].every(isWhole)) return null;
    return {
      text: `${pickMaker(rng)} keeps its stock at standard cost. In ${pickMonth(rng)} the standard cost of the output was ${rupees(output)}, and all cost variances together were ${way(variance)}. Finished goods of that month with a standard cost of ${rupees(stock)} are still in stock. At what value do they stand after they have been brought to **actual cost by the cost ratio**?`,
      conventions: ['Cost ratio = actual cost ÷ standard cost of the output. The same ratio is used for every unit made in the month.'],
      hints: ['What did the output really cost?'],
      working: [
        { title: 'Actual cost of the output', text: `${rupees(output)} ${variance > 0 ? '−' : '+'} ${rupees(Math.abs(variance))} = ${rupees(output - variance)}` },
        { title: 'Cost ratio', text: `${rupees(output - variance)} ÷ ${rupees(output)} = ${pct(ratio)}` },
        { title: 'Stock', text: `${rupees(stock)} × ${pct(ratio)} = ${rupees(answer)}` },
      ],
      explanation: `The output cost ${pct(ratio)} of its standard. The stock is a part of it, so it bears its share of the variances: ${rupees(Math.abs(answer - stock))} ${ratio > 100 ? 'more' : 'less'} than the standard.`,
      answer,
      errors: anyKey(rng, [
        err((stock * (200 - ratio)) / 100, 'Moved the value the wrong way.', 'An adverse variance means that the actual cost is higher than the standard, and a favourable one that it is lower.'),
        err(stock, 'Left the stock at standard cost.', 'This is right only if there are no variances.'),
        err(stock - variance, 'Put all the variances on the stock.', 'The goods that were sold bear their own share.'),
      ]),
    };
  },
  check: (q) => {
    const [output = NaN, variance = NaN, stock = NaN] = amounts(q);
    return stock - (stock * variance * (/₹ [\d,]+ adverse/.test(q.prompt.text) ? -1 : 1)) / output;
  },
});

const workers = figureTemplate({
  id: 'K31.workers-for-an-order-from-the-ratios',
  conceptId: 'c3',
  difficulty: 'complex',
  format: COUNT,
  build(rng) {
    const [present, efficiency] = [rng.pick([80, 85, 90, 95]), rng.pick([75, 80, 90, 110, 120, 125])];
    const [people, days, hours] = [rng.step(20, 120, 5), rng.pick([20, 21, 24, 25]), rng.pick([1.5, 2, 2.5, 3, 4])];
    const units = (people * days * 8 * present * efficiency) / 10_000 / hours;
    if (!isWhole(units)) return null;
    const needed = units * hours;
    return {
      text: `${pickMaker(rng)} has an order for ${count(units)} units, with a standard time of ${hours} hours each. It must be done in ${days} days of 8 hours. In the last months ${pct(present)} of the hours of the people on the pay list were worked, as the rest was lost through absence and waiting. The efficiency ratio was ${pct(efficiency)}. If both stay so, how many **people** does the order need?`,
      conventions: ['Nobody works overtime. The efficiency ratio is standard hours ÷ hours worked.'],
      hints: ['Turn the standard hours into hours worked, and then into hours on the pay list.'],
      working: [
        { title: 'Standard hours', text: `${count(units)} × ${hours} = ${count(needed)}` },
        { title: 'Hours to be worked', text: `${count(needed)} ÷ ${pct(efficiency)} = ${count(roundTo((needed * 100) / efficiency, 0))}` },
        { title: 'Hours on the pay list', text: `÷ ${pct(present)} = ${count(people * days * 8)}` },
        { title: 'People', text: `${count(people * days * 8)} ÷ (${days} × 8) = ${count(people)}` },
      ],
      explanation: `${count(people)} people are needed. The standard hours alone would give another number, as they know neither the pace of these people nor the hours lost.`,
      answer: people,
      errors: anyKey(rng, [
        err(needed / (days * 8), 'Counted the standard hours only.', 'Pace and lost hours change the number of people.'),
        err((needed * 100) / efficiency / (days * 8), 'Left out the hours lost.', `Only ${pct(present)} of the hours on the pay list are worked.`),
        err((needed * 100) / present / (days * 8), 'Left out the pace.', 'The standard hours have to be divided by the efficiency ratio too.'),
        err((needed * 1_000_000) / efficiency / present / present / (days * 8), 'Took the lost hours off twice.', 'Divide by the share of hours worked only once.'),
        err((needed * 100) / (present + efficiency - 100) / (days * 8), 'Added the two gaps from 100%.', 'The ratios work one after the other, so divide by both.'),
        err((needed * present * efficiency) / 10_000 / (days * 8), 'Multiplied by the ratios.', 'The lower the ratios, the more people are needed. So divide.'),
        err((needed * efficiency) / present / (days * 8), 'Multiplied by the efficiency ratio.', 'Hours worked = standard hours ÷ efficiency ratio.'),
      ]),
    };
  },
  check: (q) => {
    const [p = NaN, e = NaN] = percents(q);
    return Math.round((grab(q, /order for ([\d,]+) units/) * grab(q, /time of ([\d.]+) hours/) * 10_000) / p / e / 8 / grab(q, /in (\d+) days/) * 1e6) / 1e6;
  },
});

// ---------------------------------------------------------------- several shops in one ratio (c4)

const SHOPS = ['Cutting', 'Pressing', 'Turning', 'Welding', 'Painting', 'Fitting'] as const;

const overall = figureTemplate({
  id: 'K31.one-efficiency-ratio-for-three-shops',
  conceptId: 'c4',
  difficulty: 'complex',
  format: PERCENT,
  build(rng) {
    const rows = rng.shuffle([...SHOPS]).slice(0, 3).map((name) => {
      const [budgeted, capacity, efficiency] = [rng.step(1000, 8000, 500), rng.pick([70, 80, 90, 110, 120, 130]), rng.pick([75, 80, 85, 90, 95, 105, 110, 115, 120])];
      return { name, budgeted, capacity, efficiency, worked: (budgeted * capacity) / 100, standard: (budgeted * capacity * efficiency) / 10_000 };
    });
    if (new Set(rows.map((r) => r.efficiency)).size < 3 || !rows.every((r) => isWhole(r.standard))) return null;
    const answer = jointEfficiency(rows);
    const [budgeted, worked, standard] = [sum(rows.map((r) => r.budgeted)), sum(rows.map((r) => r.worked)), sum(rows.map((r) => r.standard))];
    const joint = hourRatios({ budgeted, worked, standard });
    return {
      text: `The three shops of ${pickMaker(rng)} report these figures for ${pickMonth(rng)}. What is the **efficiency ratio of the three shops together**?`,
      tables: [table(['Shop', 'Budgeted hours', 'Capacity ratio', 'Efficiency ratio'], rows.map((r) => [r.name, count(r.budgeted), pct(r.capacity), pct(r.efficiency)]))],
      conventions: [CAPACITY, 'Give the ratio to two decimal places.'],
      hints: ['Which hours belong to the efficiency ratio of a shop?', 'Add hours, not percentages.'],
      working: [
        { title: 'Hours worked', text: rows.map((r) => `${r.name} ${count(r.worked)}`).join('; ') + `; together ${count(worked)}` },
        { title: 'Standard hours', text: rows.map((r) => `${r.name} ${count(r.standard)}`).join('; ') + `; together ${count(standard)}` },
        { title: 'Together', text: `${count(standard)} ÷ ${count(worked)} = ${PERCENT.text(answer)}` },
      ],
      explanation: `The ratio is ${PERCENT.text(answer)}. A shop with many hours worked counts for more. The plain average of the three ratios would be right only if all shops had worked the same hours.`,
      answer,
      errors: anyKey(rng, [
        err(sum(rows.map((r) => r.efficiency)) / 3, 'Took the plain average of the three ratios.', 'The shops did not work the same hours.'),
        err(sum(rows.map((r) => r.efficiency * r.budgeted)) / budgeted, 'Weighted by the budgeted hours.', 'Efficiency is measured on the hours worked.'),
        err(joint.activity, 'Divided by the budgeted hours.', 'This is the activity ratio of the three shops.'),
        err(joint.capacity, 'Gave the capacity ratio of the three shops.', 'It compares hours worked with budgeted hours, and says nothing about the output.'),
      ]),
    };
  },
  check: (q) => {
    const rows = (q.prompt.tables?.[0]?.rows ?? []).map((r) => [1, 2, 3].map((i) => Number((r[i] ?? '').replace(/[,%]/g, ''))) as [number, number, number]);
    return sum(rows.map(([b, c, e]) => (b * c * e) / 100)) / sum(rows.map(([b, c]) => (b * c) / 100));
  },
});

// ---------------------------------------------------------------- the goal of a plan (c5)

const goal = figureTemplate({
  id: 'K31.operating-profit-that-the-owners-need',
  conceptId: 'c5',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const [own, loan] = [rng.step(20_00_000, 90_00_000, 5_00_000), rng.step(5_00_000, 40_00_000, 5_00_000)];
    const [wish, tax, interest] = [rng.pick([12, 15, 16, 18]), rng.pick([20, 25]), rng.pick([8, 9, 10, 12])];
    const after = (own * wish) / 100;
    const before = beforeTax(after, tax);
    const cost = (loan * interest) / 100;
    if (!isWhole(before)) return null;
    return {
      text: `The owners of ${pickMaker(rng)} have ${rupees(own)} in the firm and want to earn ${wish}% a year on it **after tax**. The firm also has a loan of ${rupees(loan)} at ${interest}%. Tax is ${tax}% of the profit after interest. Which **profit before interest and tax** must the plan for next year show?`,
      hints: ['Work up from the owners’ wish: first tax, then interest.'],
      working: [
        { title: 'Profit after tax', text: `${wish}% of ${rupees(own)} = ${rupees(after)}` },
        { title: 'Profit before tax', text: `${rupees(after)} ÷ ${100 - tax}% = ${rupees(before)}` },
        { title: 'Before interest', text: `${rupees(before)} + ${interest}% of ${rupees(loan)} = ${rupees(before + cost)}` },
      ],
      explanation: `The plan must show ${rupees(before + cost)}. The goal comes first and the budgets follow. If they do not add up to it, the plan has a gap that must be closed on purpose.`,
      answer: before + cost,
      errors: anyKey(rng, [
        err(after + cost, 'Forgot the tax.', 'The owners want their return after tax.'),
        err(before, 'Forgot the interest on the loan.', 'It is paid out of the operating profit, before tax.'),
        err((after * (100 + tax)) / 100 + cost, 'Added the tax as a percentage of the profit after tax.', `Tax is a share of the profit before tax. So the profit after tax is ${100 - tax}% of it.`),
        err(((after + cost) * 100) / (100 - tax), 'Added tax on the interest too.', 'Interest is taken off before tax is worked.'),
        err(((own + loan) * wish) / 100, 'Took the owners’ return on all the capital.', 'Lenders receive interest, and not the owners’ return.'),
      ]),
    };
  },
  check: (q) => {
    const [own = NaN, loan = NaN] = amounts(q);
    const [wish = NaN, interest = NaN, tax = NaN] = percents(q);
    return (own * wish) / (100 - tax) + (loan * interest) / 100;
  },
});

const pastTheLimit = figureTemplate({
  id: 'K31.units-for-the-goal-beyond-a-limit',
  conceptId: 'c5',
  difficulty: 'medium',
  format: COUNT,
  build(rng) {
    const variable = rng.step(80, 300, 10);
    const contribution = rng.step(40, 120, 10);
    const planned = rng.step(8000, 20_000, 500);
    const top = planned + rng.step(500, 2000, 500);
    // Not in every plan is the further machine needed.
    const beyond = rng.int(1, 3) <= 2;
    const units = beyond ? top + rng.step(600, 3000, 100) : top - rng.step(0, 400, 100);
    const hire = rng.step(20_000, 1_20_000, 10_000);
    const fixed = Math.round((planned * contribution * rng.pick([0.5, 0.6, 0.7])) / 10_000) * 10_000;
    const wish = units * contribution - fixed - (beyond ? hire : 0);
    const plan = { price: variable + contribution, variable, fixed };
    // Beyond the limit, the goal must lie there without the hire as well, so that the machine is really needed.
    if (wish % 1000 !== 0 || units <= planned || (beyond && (fixed + wish) / contribution <= top + 50) || unitsForGoal(plan, wish, { limit: top, extra: hire }) !== units) return null;
    return {
      text: `${pickMaker(rng)} plans to sell ${count(planned)} units next year at ${rupees(plan.price)}. The variable cost is ${rupees(variable)} a unit, and fixed cost ${rupees(fixed)}. The board wants a profit of ${rupees(wish)}. The present machines can make ${count(top)} units. For more, one further machine has to be hired for ${rupees(hire)} a year. How many units **in all** must be made and sold to reach the board’s goal?`,
      conventions: ['Price and variable cost a unit stay the same. One hired machine is enough.'],
      hints: ['Can the present machines reach the goal?', 'If not, the hire is one more fixed cost.'],
      working: [
        { title: 'Contribution a unit', text: `${rupees(plan.price)} − ${rupees(variable)} = ${rupees(contribution)}` },
        { title: 'With the present machines', text: `${count(top)} × ${rupees(contribution)} − ${rupees(fixed)} = ${rupees(top * contribution - fixed)}, ${beyond ? 'below the goal' : top === units ? 'just the goal' : 'above the goal'}` },
        beyond
          ? { title: 'With the hire', text: `(${rupees(fixed)} + ${rupees(hire)} + ${rupees(wish)}) ÷ ${rupees(contribution)} = ${count(units)}` }
          : { title: 'Units for the goal, without the hire', text: `(${rupees(fixed)} + ${rupees(wish)}) ÷ ${rupees(contribution)} = ${count(units)}` },
      ],
      explanation: beyond
        ? `${count(units)} units are needed. The first ${count(roundTo(hire / contribution, 0))} or so of the units above the limit only pay for the hired machine.`
        : `${count(units)} units are needed. The present machines can make them, so no machine is hired and its cost stays out of the plan.`,
      answer: units,
      errors: anyKey(rng, [
        beyond
          ? err((fixed + wish) / contribution, 'Left out the hire of the machine.', `More than ${count(top)} units need it.`)
          : err((fixed + hire + wish) / contribution, 'Counted the hire of the machine.', `The present machines can make ${count(top)} units, and this is enough.`),
        err((fixed + hire) / contribution, 'Worked the units that cover the fixed cost.', 'At this point there is no profit yet.'),
        err(units - planned, 'Gave the units above the plan.', 'The question asks for the units in all.'),
        err(planned + wish / contribution, 'Added the units for the goal to the plan.', 'The planned units bring a profit already.'),
        err(top + (hire + wish) / contribution, 'Added units for goal and hire to the present limit.', 'The units up to the limit bring a contribution as well.'),
      ]),
    };
  },
  check: (q) => {
    const [price = NaN, variable = NaN, fixed = NaN, wish = NaN, hire = NaN] = amounts(q);
    const top = grab(q, /machines can make ([\d,]+) units/);
    const missing = wish - (top * (price - variable) - fixed);
    return top + (missing > 0 ? missing + hire : missing) / (price - variable);
  },
});

// ---------------------------------------------------------------- closing the gap (c6)

const newPrice = figureTemplate({
  id: 'K31.price-that-reaches-the-goal',
  conceptId: 'c6',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const [variable, contribution] = [rng.step(100, 400, 10), rng.step(60, 160, 10)];
    const loss = rng.pick([4, 5, 8, 10, 12, 15]);
    const now = rng.step(5000, 20_000, 500);
    const left = (now * (100 - loss)) / 100;
    const price = variable + contribution;
    const rise = rng.pick([0.15, 0.2, 0.25, 0.3, 0.4]) * contribution;
    const to = price + rise;
    const fixed = Math.round((now * contribution * 0.6) / 10_000) * 10_000;
    const wish = left * (to - variable) - fixed;
    const planned = now * contribution - fixed;
    if (![left, to].every(isWhole) || wish % 1000 !== 0 || wish <= planned * 1.05 || rise > 0.25 * price) return null;
    return {
      text: `${pickMaker(rng)} sells ${count(now)} units a year at ${rupees(price)}. The variable cost is ${rupees(variable)} a unit, and fixed cost ${rupees(fixed)}. The board wants a profit of ${rupees(wish)} next year from a higher price. The sales office expects that ${pct(loss)} of the units will then be lost. Which **price** brings the profit that the board wants?`,
      conventions: ['The loss of units is the same for every price that is being considered. Costs stay as they are.'],
      hints: ['How many units are left?', 'How much must each of them bring?'],
      working: [
        { title: 'Units left', text: `${count(now)} × ${100 - loss}% = ${count(left)}` },
        { title: 'Contribution needed', text: `(${rupees(fixed)} + ${rupees(wish)}) ÷ ${count(left)} = ${rupees(to - variable)} a unit` },
        { title: 'Price', text: `${rupees(variable)} + ${rupees(to - variable)} = ${rupees(to)}` },
      ],
      explanation: `The price must rise by ${rupees(rise)} to ${rupees(to)}. The rise has to close the gap and also to make up for the contribution of the ${count(now - left)} units that are lost.`,
      answer: to,
      errors: anyKey(rng, [
        err(variable + (fixed + wish) / now, 'Left out the loss of units.', `Only ${count(left)} units pay the new price.`),
        err(price + (wish - planned) / left, 'Spread only the gap over the units left.', 'The contribution of the lost units is missing too.'),
        err((price * (100 + loss)) / 100, 'Raised the price by the percentage of units lost.', 'This keeps the sales value about the same. It does not lead to the profit wanted.'),
        err(((fixed + wish) * 100) / (100 - loss) / now, 'Gave the contribution needed.', 'The variable cost has to be added.'),
        err(to - variable + price - variable, 'Added the contribution needed to the present one.', 'It takes the place of the present contribution. Add the variable cost to it.'),
      ]),
    };
  },
  check: (q) => {
    const [, variable = NaN, fixed = NaN, wish = NaN] = amounts(q);
    return variable + (100 * (fixed + wish)) / (grab(q, /sells ([\d,]+) units/) * (100 - (percents(q)[0] ?? NaN)));
  },
});

const paceNeeded = figureTemplate({
  id: 'K31.efficiency-ratio-that-closes-the-gap',
  conceptId: 'c6',
  difficulty: 'complex',
  format: PERCENT,
  build(rng) {
    const [from, to] = rng.pick([[75, 90], [80, 88], [80, 90], [80, 96], [80, 100], [84, 96], [85, 100], [88, 96], [90, 100], [90, 108], [92, 100], [75, 100]] as const);
    const wages = to * rng.step(2000, 12_000, 500);
    const later = costAtEfficiency(wages, from, to);
    const gap = wages - later;
    const planned = rng.step(3_00_000, 12_00_000, 50_000);
    if (![later, gap].every(isWhole)) return null;
    return {
      text: `The plan of ${pickMaker(rng)} for next year shows a profit of ${rupees(planned)}, but the board wants ${rupees(planned + gap)}. Prices and output cannot be changed. The plan holds direct wages of ${rupees(wages)}, worked out at the present efficiency ratio of ${pct(from)}. Better methods could raise the ratio. Which **efficiency ratio** would close the gap by itself?`,
      conventions: ['People are paid by the hour worked, at the same rate as in the plan. All other costs stay the same.'],
      hints: ['How much may be paid in wages if the gap is closed?', 'How do the hours for a given output change with the efficiency ratio?'],
      working: [
        { title: 'Gap', text: `${rupees(planned + gap)} − ${rupees(planned)} = ${rupees(gap)}` },
        { title: 'Wages that are left', text: `${rupees(wages)} − ${rupees(gap)} = ${rupees(later)}` },
        { title: 'Standard wages of the output', text: `${rupees(wages)} × ${pct(from)} = ${rupees((wages * from) / 100)}` },
        { title: 'Ratio needed', text: `${rupees((wages * from) / 100)} ÷ ${rupees(later)} = ${PERCENT.text(to)}` },
      ],
      explanation: `The ratio must rise from ${pct(from)} to ${pct(to)}. ${to > 100 ? 'This is above the standard, so the plan should not rest on it alone.' : 'Ask the works whether this can be reached within a year before the plan is built on it.'}`,
      answer: to,
      errors: anyKey(rng, [
        err(from + (100 * gap) / wages, 'Added the percentage saved to the ratio.', 'Hours change with one divided by the ratio, so points cannot be added.'),
        err((from * (wages + gap)) / wages, 'Raised the ratio by the percentage saved.', 'If the ratio rises by a tenth, hours fall by less than a tenth.'),
        err((100 * wages) / later, 'Started from 100%.', `The plan rests on a ratio of ${pct(from)}.`),
        err((100 * later) / wages, 'Gave the part of the wages that is left.', 'This is what is still paid, and not the pace that is needed.'),
        err((from * later) / wages, 'Lowered the ratio.', 'Fewer hours for the same output mean a higher ratio.'),
      ]),
    };
  },
  check: (q) => {
    const [planned = NaN, wish = NaN, wages = NaN] = amounts(q);
    return ((percents(q)[0] ?? NaN) * wages) / (wages - wish + planned);
  },
});

export const figureTemplates: Template<McqQuestion>[] = [
  efficiencyBehind, calendar, usage, goal, secondProduct, hoursPaid, stockAtActual, pastTheLimit, newPrice, inRupees, workers, overall, paceNeeded,
].map(twoMarks);
