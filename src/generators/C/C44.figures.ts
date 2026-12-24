/**
 * C44 figure templates: light numbers behind a sales forecast, the gap between forecast and target, and a budget
 * whose key factor changes in the year. Each `check` works the figure again from the question.
 */
import type { McqQuestion } from '@/content/types';
import { table } from '@/content/rich';
import { isWhole } from '@/engine/math/money';
import type { Template } from '../api';
import { COUNT, PERCENT, amounts, count, err, figureTemplate, grab, percents, pickFirm, pickProduct, readNumber, rupees, sum } from './costing.shared';
import { twoMarks } from './C40.shared';

const QUARTERS = ['first', 'second', 'third', 'fourth'] as const;
/** Exactly between two figures of two decimals: rounding could go either way. */
const onEdge = (n: number) => Math.abs(((n * 100) % 1) - 0.5) < 1e-4;
const round2 = (n: number) => Math.round(n * 100) / 100;

const quarter = figureTemplate({
  id: 'C44.forecast-of-a-quarter',
  conceptId: 'c3',
  difficulty: 'easy',
  format: COUNT,
  build(rng) {
    const p = pickProduct(rng);
    const last = rng.step(10_000, 60_000, 2000);
    const growth = rng.pick([5, 8, 10, 12, 15, 20]);
    const share = rng.pick([10, 15, 20, 30, 35, 40]);
    const year = (last * (100 + growth)) / 100;
    const answer = (year * share) / 100;
    if (!isWhole(answer)) return null;
    const q = rng.pick(QUARTERS);
    return {
      text: `${pickFirm(rng)} sold ${count(last)} ${p.many} last year and expects sales to grow by ${growth}% this year. The ${q} quarter usually brings ${share}% of the sales of a year. How many ${p.many} should it forecast for that quarter?`,
      hints: ['Find the forecast for the whole year first.'],
      working: [
        { title: 'Year', text: `${count(last)} × ${100 + growth}% = ${count(year)}` },
        { title: 'Quarter', text: `${count(year)} × ${share}% = ${count(answer)}` },
      ],
      explanation: `The year should bring ${count(year)}, and the ${q} quarter ${share}% of that: ${count(answer)}.`,
      answer,
      errors: [
        err((last * share) / 100, 'Left out the growth.', 'That is what the quarter brought last year, if it followed the usual pattern.', true),
        err(year / 4, 'Gave each quarter an equal part.', `This quarter usually brings ${share}%, not 25%.`),
        err((last * (share + growth)) / 100, 'Added the two percentages.', 'The growth is a percentage of last year, and the share a percentage of this year.'),
        err((year * (100 - share)) / 100, 'Took the other three quarters.', `The quarter itself brings ${share}%.`),
      ],
    };
  },
  check: (q) => (grab(q, /sold ([\d,]+) /) * (1 + (percents(q)[0] ?? NaN) / 100) * (percents(q)[1] ?? NaN)) / 100,
});

const forecastError = figureTemplate({
  id: 'C44.size-of-a-forecast-error',
  conceptId: 'c3',
  difficulty: 'easy',
  format: PERCENT,
  build(rng) {
    const p = pickProduct(rng);
    const forecast = rng.step(2000, 12_000, 100);
    const gap = rng.step(100, 1500, 50);
    const over = rng.bool();
    const actual = over ? forecast - gap : forecast + gap;
    if (gap > 0.25 * forecast || gap < 0.03 * forecast || onEdge((100 * gap) / actual)) return null;
    return {
      text: `${pickFirm(rng)} had forecast sales of ${count(forecast)} ${p.many} and sold ${count(actual)}. By how many per cent of **actual sales** was the forecast too ${over ? 'high' : 'low'}?`,
      hints: ['The error is the difference between forecast and actual. Read on what it is to be measured.'],
      working: [
        { title: 'Error', text: `${count(forecast)} against ${count(actual)}: ${count(gap)}` },
        { title: 'Per cent of actual sales', text: `${count(gap)} ÷ ${count(actual)} = ${round2((100 * gap) / actual)}%` },
      ],
      explanation: `The forecast missed by ${count(gap)}, which is ${round2((100 * gap) / actual)}% of the ${count(actual)} sold.`,
      answer: (100 * gap) / actual,
      errors: [
        err((100 * gap) / forecast, 'Measured the error on the forecast.', 'The question asks for a percentage of actual sales.', true),
        err((200 * gap) / (actual + forecast), 'Measured the error on the average of the two.', 'The question asks for a percentage of actual sales.'),
        err((50 * gap) / actual, 'Halved the error.', 'The whole difference counts.'),
        err((100 * gap) / (actual + gap * 2), 'Added the error to the base.', 'The base is the number that was sold.'),
      ],
    };
  },
  check: (q) => {
    const [f, a] = [grab(q, /sales of ([\d,]+) /), grab(q, /and sold ([\d,]+)\./)];
    return (100 * Math.abs(f - a)) / a;
  },
});

const REGIONS = ['North', 'South', 'East', 'West'] as const;
const staff = figureTemplate({
  id: 'C44.estimates-of-the-sales-staff',
  conceptId: 'c3',
  difficulty: 'medium',
  format: COUNT,
  build(rng) {
    const p = pickProduct(rng);
    const rows = rng.shuffle([...REGIONS]).slice(0, 3).map((name) => ({ name, said: rng.step(2000, 12_000, 200), usual: rng.pick([80, 85, 90, 95, 105, 110, 115, 120]) }));
    const answer = sum(rows.map((r) => (r.said * r.usual) / 100));
    const said = sum(rows.map((r) => r.said));
    const mean = sum(rows.map((r) => r.usual)) / 3;
    // The text speaks of hopeful and of careful people, so both have to be there.
    if (Math.abs(answer - said) < 0.01 * said || !rows.some((r) => r.usual < 100) || !rows.some((r) => r.usual > 100)) return null;
    return {
      text: `The sales staff of ${pickFirm(rng)} have estimated next year’s sales of ${p.many}. Some of them are always too hopeful and others too careful, so the head office corrects each estimate by past experience. What is the corrected forecast in all?`,
      tables: [table(['Region', 'Estimate (units)', 'Actual sales in past years, as % of the estimate'], rows.map((r) => [r.name, count(r.said), `${r.usual}%`]))],
      hints: ['Correct each region by its own percentage, then add.'],
      working: [
        ...rows.map((r) => ({ title: r.name, text: `${count(r.said)} × ${r.usual}% = ${count((r.said * r.usual) / 100)}` })),
        { title: 'Total', text: count(answer) },
      ],
      explanation: `Corrected region by region, the estimates come to ${count(answer)} in place of ${count(said)}.`,
      answer,
      errors: [
        err(said, 'Added the estimates as they stand.', 'Past experience shows that they are too high or too low.', true),
        err((said * mean) / 100, 'Used the plain average of the percentages.', 'The regions differ in size, so each needs its own correction.'),
        err(2 * said - answer, 'Corrected in the wrong direction.', 'Below 100% the estimate was too high and has to come down. Above 100% it has to go up.'),
        err(sum(rows.map((r) => (r.said * 100) / r.usual)), 'Divided by the percentages.', 'The percentage tells which part of the estimate was really sold.'),
      ],
    };
  },
  check: (q) => sum((q.prompt.tables?.[0]?.rows ?? []).map((r) => (readNumber(r[1]) * readNumber((r[2] ?? '').replace('%', ''))) / 100)),
});

const averageRise = figureTemplate({
  id: 'C44.forecast-from-the-average-rise',
  conceptId: 'c3',
  difficulty: 'medium',
  format: COUNT,
  build(rng) {
    const p = pickProduct(rng);
    const rises = [rng.step(-300, 900, 50), rng.step(100, 1200, 50), rng.step(100, 1200, 50)] as const;
    const first = rng.step(4000, 15_000, 100);
    const years = [first, first + rises[0], first + rises[0] + rises[1], first + rises[0] + rises[1] + rises[2]] as const;
    const mean = (years[3] - first) / 3;
    if (!isWhole(mean) || mean < 100 || rises[0] === 0 || rises[2] === mean) return null;
    return {
      text: `The sales of ${p.many} at ${pickFirm(rng)} in the last four years are given below. The firm adds the **average yearly rise in units** to the sales of the last year. What is its forecast for year 5?`,
      tables: [table(['Year', 'Units sold'], years.map((y, i) => [String(i + 1), count(y)]))],
      hints: ['How many steps are there from year 1 to year 4?'],
      working: [
        { title: 'Rise in all', text: `${count(years[3])} − ${count(first)} = ${count(years[3] - first)}` },
        { title: 'Average', text: `${count(years[3] - first)} ÷ 3 steps = ${count(mean)} a year` },
        { title: 'Year 5', text: `${count(years[3])} + ${count(mean)} = ${count(years[3] + mean)}` },
      ],
      explanation: `From year 1 to year 4 sales rose by ${count(years[3] - first)} in three steps. One more average step leads to ${count(years[3] + mean)}.`,
      answer: years[3] + mean,
      errors: [
        err(years[3] + (years[3] - first) / 4, 'Divided by four years.', 'Between four years there are three steps.', true),
        err(years[3] + rises[2], 'Added the last rise.', 'The firm uses the average of all the rises.'),
        err(sum(years) / 4 + mean, 'Added the rise to the average sales.', 'The step is added to the sales of the last year.'),
        err(years[3], 'Repeated the last year.', 'The average rise still has to be added.'),
      ],
    };
  },
  check: (q) => {
    const y = (q.prompt.tables?.[0]?.rows ?? []).map((r) => readNumber(r[1]));
    return (y[3] ?? NaN) + ((y[3] ?? NaN) - (y[0] ?? NaN)) / 3;
  },
});

const gap = figureTemplate({
  id: 'C44.gap-between-forecast-and-target',
  conceptId: 'c1',
  difficulty: 'complex',
  format: COUNT,
  build(rng) {
    const p = pickProduct(rng);
    const contribution = rng.step(20, 120, 5);
    const forecast = rng.step(4000, 16_000, 500);
    const more = rng.step(200, 2000, 100);
    const fixed = Math.round((contribution * forecast * rng.pick([0.5, 0.6, 0.7])) / 10_000) * 10_000;
    const profit = contribution * (forecast + more) - fixed;
    if (profit < 20_000 || fixed <= 0) return null;
    return {
      text: `The sales forecast of ${pickFirm(rng)} is ${count(forecast)} ${p.many} if nothing special is done. The directors want a budget with a profit of ${rupees(profit)}. The contribution is ${rupees(contribution)} a unit and fixed costs are ${rupees(fixed)}. How many units **above the forecast** must the sales budget contain?`,
      hints: ['How many units bring the profit that the directors want?', 'Then compare with the forecast.'],
      working: [
        { title: 'Contribution needed', text: `${rupees(fixed)} + ${rupees(profit)} = ${rupees(fixed + profit)}` },
        { title: 'Units needed', text: `${rupees(fixed + profit)} ÷ ${rupees(contribution)} = ${count(forecast + more)}` },
        { title: 'Above the forecast', text: `${count(forecast + more)} − ${count(forecast)} = ${count(more)}` },
      ],
      explanation: `The target needs ${count(forecast + more)} units, and ${count(forecast)} are likely to come by themselves. The budget must say how the other ${count(more)} will be sold.`,
      answer: more,
      errors: [
        err(forecast + more, 'Gave the whole sales budget.', 'The question asks for the part above the forecast.', true),
        err(profit / contribution, 'Left out the fixed costs.', 'Contribution has to cover fixed costs before there is a profit.'),
        err(Math.abs(forecast - profit / contribution), 'Compared the forecast with the units for the profit alone.', 'Fixed costs need units as well.'),
        err(more / 2, 'Halved the gap.', 'Every unit above the forecast brings one contribution.'),
        err(more + rng.pick([100, 200, 300]), 'Slipped in the division.', 'Divide fixed costs and profit together by the contribution a unit.'),
      ],
    };
  },
  check: (q) => {
    const [profit = NaN, c = NaN, fixed = NaN] = amounts(q);
    return (profit + fixed) / c - grab(q, /is ([\d,]+) [a-z]/);
  },
});

const changing = figureTemplate({
  id: 'C44.budget-with-two-key-factors',
  conceptId: 'c4',
  difficulty: 'complex',
  format: COUNT,
  build(rng) {
    const p = pickProduct(rng);
    const kg = rng.int(2, 6);
    const demand = rng.step(800, 3000, 100);
    const early = demand - rng.step(100, 600, 50);
    const months = rng.int(3, 8);
    const capacity = demand + rng.step(200, 800, 50);
    const answer = months * early + (12 - months) * demand;
    if (early < 0.5 * demand) return null;
    return {
      text: `${pickFirm(rng)} can sell ${count(demand)} ${p.many} a month and has machines for ${count(capacity)}. A unit needs ${kg} kg of a material of which only ${count(early * kg)} kg a month can be bought in the first ${months} months of the year. After that there is plenty of it. How many units should the budget for the **year** contain?`,
      conventions: ['Goods are made in the month in which they are sold. Nothing is held in stock.'],
      hints: ['Which factor sets the limit in the first months, and which one later?'],
      working: [
        { title: `First ${months} months`, text: `The material limits output: ${count(early * kg)} ÷ ${kg} = ${count(early)} a month` },
        { title: `Other ${12 - months} months`, text: `Demand sets the limit: ${count(demand)} a month` },
        { title: 'Year', text: `${months} × ${count(early)} + ${12 - months} × ${count(demand)} = ${count(answer)}` },
      ],
      explanation: `The material is the key factor for ${months} months, and demand is the key factor for the rest of the year: ${count(answer)} units. The machines never set the limit.`,
      answer,
      errors: [
        err(12 * demand, 'Took the demand for the whole year.', `In the first ${months} months the material does not allow so much.`, true),
        err(12 * early, 'Took the shortage for the whole year.', `It ends after ${months} months.`),
        err(months * early + (12 - months) * capacity, 'Used the machines after the shortage.', 'More than can be sold should not be made.'),
        err((12 - months) * early + months * demand, 'Exchanged the two periods.', `The shortage lasts for the first ${months} months.`),
      ],
    };
  },
  check: (q) => {
    const m = grab(q, /first (\d+) months/);
    const short = grab(q, /only ([\d,]+) kg/) / grab(q, /needs (\d+) kg/);
    const [sell, make] = [grab(q, /can sell ([\d,]+) /), grab(q, /machines for ([\d,]+)\./)];
    return m * Math.min(short, sell, make) + (12 - m) * Math.min(sell, make);
  },
});

const growthBack = figureTemplate({
  id: 'C44.growth-shown-by-a-quarter',
  conceptId: 'c3',
  difficulty: 'complex',
  format: PERCENT,
  build(rng) {
    const p = pickProduct(rng);
    const share = rng.pick([15, 20, 30, 35, 40]);
    const last = rng.step(20_000, 80_000, 1000);
    const usual = (last * share) / 100;
    const now = Math.round((usual * (100 + rng.int(3, 22))) / 100 / 10) * 10;
    const answer = (100 * (now - usual)) / usual;
    if (answer < 2 || onEdge(answer)) return null;
    return {
      text: `${pickFirm(rng)} sold ${count(last)} ${p.many} last year. Its first quarter usually brings ${share}% of the sales of a year, and did so last year. In the first quarter of this year ${count(now)} were sold. If the usual pattern holds, by how many per cent will the sales of the year be **above last year**?`,
      hints: ['What would the whole year be if this quarter is the usual part of it?'],
      working: [
        { title: 'Year that fits the quarter', text: `${count(now)} ÷ ${share}% = ${count(Math.round((now * 100) / share))}` },
        { title: 'Against last year', text: `${count(Math.round((now * 100) / share))} ÷ ${count(last)} − 1 = ${round2(answer)}%` },
      ],
      explanation: `Last year the quarter brought ${count(usual)}. With ${count(now)} it is ${round2(answer)}% higher, and so is the year if the pattern holds.`,
      answer,
      errors: [
        err((100 * (now - usual)) / now, 'Measured the rise on this year.', 'Growth is measured on the year before.', true),
        err((100 * (now - usual)) / last, 'Measured the extra units of a quarter on the whole of last year.', 'Compare a quarter with a quarter, or a year with a year.'),
        err((100 * now) / last, 'Gave the part of last year that has been sold.', 'That is close to the usual share, not a rate of growth.'),
        err(4 * ((100 * (now - usual)) / usual), 'Multiplied the growth by four.', 'If all quarters grow by the same rate, so does the year.'),
      ],
    };
  },
  check: (q) => {
    const last = grab(q, /sold ([\d,]+) /);
    return 100 * (grab(q, /this year ([\d,]+) were/) / ((percents(q)[0] ?? NaN) / 100) / last - 1);
  },
});

const expected = figureTemplate({
  id: 'C44.expected-sales-of-three-cases',
  conceptId: 'c3',
  difficulty: 'complex',
  format: COUNT,
  build(rng) {
    const p = pickProduct(rng);
    const [low, mid] = [rng.step(4000, 9000, 500), rng.step(9500, 14_000, 500)];
    const high = mid + rng.step(1000, 6000, 500);
    const [a, b] = rng.pick([[20, 50], [30, 50], [10, 60], [25, 50], [20, 60], [30, 40], [40, 40], [15, 60]] as const);
    const c = 100 - a - b;
    const cut = rng.pick([5, 10, 20]);
    const mean = (low * a + mid * b + high * c) / 100;
    const answer = (mean * (100 - cut)) / 100;
    if (!isWhole(answer)) return null;
    return {
      text: `${pickFirm(rng)} forecasts its own sales of ${p.many} for next year from the three cases below. Then a rival opens a shop nearby and is expected to take ${cut}% of these sales in every case. What is now the expected number of units that the firm will sell?`,
      tables: [table(['Case', 'Units without the rival', 'Chance'], [['Weak season', count(low), `${a}%`], ['Usual season', count(mid), `${b}%`], ['Strong season', count(high), `${c}%`]])],
      hints: ['Weigh each case by its chance.', 'Then let the rival take a part.'],
      working: [
        { title: 'Expected units without the rival', text: `${count(low)} × ${a}% + ${count(mid)} × ${b}% + ${count(high)} × ${c}% = ${count(mean)}` },
        { title: 'With the rival', text: `${count(mean)} × ${100 - cut}% = ${count(answer)}` },
      ],
      explanation: `The cases weighed by their chances give ${count(mean)}. The rival takes ${cut}% of that, which leaves ${count(answer)}.`,
      answer,
      errors: [
        err(mean, 'Left out the rival.', `The rival takes ${cut}% of the sales.`, true),
        err((((low + mid + high) / 3) * (100 - cut)) / 100, 'Took the plain average of the cases.', 'The cases are not equally likely.'),
        err((mid * (100 - cut)) / 100, 'Used the usual season only.', 'The other two cases have their chances as well.'),
        err((mean * (100 + cut)) / 100, 'Added the part of the rival.', 'The rival takes sales away.'),
      ],
    };
  },
  check: (q) => {
    const rows = q.prompt.tables?.[0]?.rows ?? [];
    return (sum(rows.map((r) => (readNumber(r[1]) * readNumber((r[2] ?? '').replace('%', ''))) / 100)) * (100 - (percents(q)[0] ?? NaN))) / 100;
  },
});

export const figureTemplates: Template<McqQuestion>[] = [quarter, forecastError, staff, averageRise, gap, changing, growthBack, expected].map(twoMarks);
