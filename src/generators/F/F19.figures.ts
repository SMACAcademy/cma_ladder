/**
 * F19 figure templates: payback with equal and with uneven flows, its reciprocal, the cash that follows it, average
 * profit, and the accounting rate of return on each base. Each `check` works again from the printed question.
 */
import { toDecimals } from '@/engine/math/round';
import { accountingReturn, annuityFactor, averageInvestment, flowAfterTax, payback } from '@/engine/finance/investment';
import type { Template } from '../api';
import type { Rng } from '../rng';
import {
  EVENLY, PERCENT_1, RUPEES, YEARS_2, amounts, computedTextTemplate, err, factorText, figureTemplate, grab, percents, pickCompany, rupees, sum,
  twoMarks, yearColumn, yearsTable,
} from './finance.shared';

const TAX = [25, 30, 35, 40] as const;
const at = (xs: readonly number[], i: number) => xs[i] as number;
const pctOf = (x: number, p: number) => (x * p) / 100;
const whole = (...xs: number[]) => xs.every((x) => Math.abs(x - Math.round(x)) < 1e-6);
const uneven = (rng: Rng, n: number, low: number, high: number, by = 10_000) => Array.from({ length: n }, () => rng.step(low, high, by));
const one = (x: number) => `${toDecimals(x, 1)}%`;
const EQUAL_DEPRECIATION = 'Depreciation is by equal amounts over the life, and it is the same for tax.';
const FULL_RECOVERY = 'All the working capital stays in the project until the end and is then recovered.';
const MIDDLE = 'The average investment in the machine is the middle of its first and its last value.';

// ---------------------------------------------------------------- c1 and c2: payback

const equalFlows = figureTemplate({
  id: 'F19.payback-with-equal-flows',
  conceptId: 'c1',
  difficulty: 'easy',
  format: YEARS_2,
  build(rng) {
    const life = rng.pick([6, 8, 10]);
    const dep = rng.step(50_000, 150_000, 5000);
    const cost = dep * life;
    const profit = rng.step(20_000, 140_000, 5000);
    const answer = cost / (profit + dep);
    if (answer < 2 || answer > life - 0.5 || profit === dep) return null;
    return {
      text: `${pickCompany(rng)} plans to buy a machine for ${rupees(cost)}. It will last ${life} years, with no value at the end. The books will show a profit of ${rupees(profit)} a year from it, after depreciation of ${rupees(dep)} and after tax. What is the payback period?`,
      conventions: [EVENLY, 'Apart from depreciation, the profit is received in cash.'],
      hints: ['How much cash comes in each year?'],
      working: [
        { title: 'Yearly cash', text: `${rupees(profit)} + ${rupees(dep)} = ${rupees(profit + dep)}` },
        { title: 'Payback', text: `${rupees(cost)} ÷ ${rupees(profit + dep)} = ${toDecimals(answer, 2)} years` },
      ],
      explanation: 'Depreciation is no payment, so it is added back. Payback sets the outlay against cash and not against profit.',
      answer,
      errors: [
        err(cost / profit, 'Divided the outlay by the profit.', 'The machine brings in the depreciation in cash as well.', true),
        err(cost / 2 / (profit + dep), 'Recovered only the average investment.', 'Payback asks when the whole outlay is back.'),
        err((cost - dep) / (profit + dep), 'Took one year’s depreciation off the outlay.', 'The outlay is what was paid. A fall in book value does not lower it.'),
        err(cost / dep, 'Divided the outlay by the depreciation.', 'The profit comes in as cash too.'),
        err(cost / (profit + 2 * dep), 'Added the depreciation twice.', 'Adding it back once gives the cash flow.'),
      ],
    };
  },
  check: (q) => {
    const [cost, profit, dep] = amounts(q) as [number, number, number];
    return cost / (profit + dep);
  },
});

const span = (y: number, m: number): string => `${y} ${y === 1 ? 'year' : 'years'} and ${m} ${m === 1 ? 'month' : 'months'}`;

const unevenFlows = computedTextTemplate({
  id: 'F19.payback-in-years-and-months',
  conceptId: 'c2',
  difficulty: 'easy',
  build(rng) {
    const whole12 = rng.int(2, 3);
    const flows = uneven(rng, 5, 120_000, 360_000);
    const next = 12_000 * rng.int(10, 30);
    flows[whole12] = next;
    const months = rng.int(2, 10);
    const before = sum(flows.slice(0, whole12));
    const cost = before + (next * months) / 12;
    if (new Set(flows).size < 5 || cost % 10_000 !== 0) return null;
    const avg = sum(flows) / 5;
    const byAverage = Math.round((cost / avg) * 12);
    const spans = [
      err(span(whole12, 12 - months), 'Counted the months that are left after the recovery.', `The missing sum is needed first. It takes ${months} of the 12 months.`, true),
      err(span(whole12, Math.round((months / 12) * 10)), 'Read tenths of a year as months.', `${toDecimals(months / 12, 2)} of a year has to be multiplied by 12.`),
      err(span(whole12 + 1, months), 'Started one year late.', `After ${whole12} full years the count goes on within year ${whole12 + 1}.`),
      err(span(whole12 - 1, months), 'Started one year early.', `The first ${whole12} years are all needed.`),
      err(span(Math.floor(byAverage / 12), byAverage % 12), 'Divided the outlay by the average inflow.', 'The inflows are uneven, so they have to be added up year by year.'),
    ].filter((e) => !/ 0 months/.test(e.value) && e.value !== span(whole12, months));
    if (months === 6) return null;
    return {
      text: `A project of ${pickCompany(rng)} costs ${rupees(cost)}. The table shows its cash inflows after tax. What is its payback period?`,
      tables: [yearsTable([['Cash inflow', flows]])],
      conventions: [EVENLY],
      hints: ['Add up the inflows until the next year would pass the outlay.', 'Which part of that next year is needed?'],
      working: [
        { title: `After ${whole12} years`, text: `${rupees(before)} is back, and ${rupees(cost - before)} is still missing.` },
        { title: `Year ${whole12 + 1}`, text: `${rupees(cost - before)} ÷ ${rupees(next)} × 12 = ${months} months` },
      ],
      explanation: `The outlay is recovered ${months} months into year ${whole12 + 1}.`,
      correct: span(whole12, months),
      errors: spans,
    };
  },
  check: (q) => {
    const months = Math.round((payback(amounts(q)[0] as number, yearColumn(q, 'Cash inflow')) as number) * 12);
    return span(Math.floor(months / 12), months % 12);
  },
});

const cashForLimit = figureTemplate({
  id: 'F19.cash-needed-for-a-payback-limit',
  conceptId: 'c1',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const [limit, life] = rng.pick([[3, 6], [4, 8], [4, 10], [5, 10], [3, 5]] as const);
    const unit = rng.step(20_000, 60_000, 2000);
    const cost = unit * limit * life;
    const [flow, dep] = [cost / limit, cost / life];
    const tax = rng.pick(TAX);
    const answer = (flow - pctOf(dep, tax)) / (1 - tax / 100);
    const kept = 1 - tax / 100;
    if (!whole(answer, flow / kept, (flow + pctOf(dep, tax)) / kept)) return null;
    return {
      text: `${pickCompany(rng)} accepts a project only if it recovers its outlay within ${limit} years. A machine costs ${rupees(cost)} and lasts ${life} years, with no value at the end. The tax rate is ${tax}%. The cash profit is the same each year. How large must it be, before depreciation and tax, for the machine just to pass?`,
      conventions: [EVENLY, EQUAL_DEPRECIATION, 'Tax is paid in the same year.'],
      hints: [`What cash flow after tax gives a payback of ${limit} years?`, 'A part of that cash flow is the tax saved by depreciation.'],
      working: [
        { title: 'Cash flow needed', text: `${rupees(cost)} ÷ ${limit} = ${rupees(flow)} a year after tax` },
        { title: 'Tax saved by depreciation', text: `${tax}% of ${rupees(dep)} = ${rupees(pctOf(dep, tax))}` },
        { title: 'Left to come from cash profit', text: `${rupees(flow)} − ${rupees(pctOf(dep, tax))} = ${rupees(flow - pctOf(dep, tax))} after tax` },
        { title: 'Before tax', text: `÷ ${toDecimals(kept, 2)} = ${rupees(answer)}` },
      ],
      explanation: `With ${rupees(answer)} of cash profit, tax is ${tax}% of ${rupees(answer - dep)}, and ${rupees(flow)} is left each year.`,
      answer,
      errors: [
        err(flow / kept, 'Left out the tax saved by depreciation.', 'Tax is not charged on the whole cash profit, so a little less is enough.', true),
        err(flow, 'Stopped at the cash flow after tax.', 'The question asks for the cash profit before tax.'),
        err((flow - dep) / kept, 'Stopped at the profit before tax.', 'Depreciation has to be added back to reach the cash profit.'),
        err((flow + pctOf(dep, tax)) / kept, 'Added the tax saved by depreciation.', 'The saving helps to reach the target, so it lowers what is needed.'),
        err(flow + dep, 'Added the depreciation to the cash flow.', 'Payback is worked out on cash flow, in which depreciation is not a cost.'),
      ],
    };
  },
  check: (q) => {
    const cost = amounts(q)[0] as number;
    const t = (percents(q)[0] as number) / 100;
    const [limit, life] = [grab(q, /within (\d+) years/), grab(q, /lasts (\d+) years/)];
    // Profit after tax is the flow less depreciation; undo the tax, then add depreciation back.
    return (cost / limit - cost / life) / (1 - t) + cost / life;
  },
});

const afterTaxFirst = figureTemplate({
  id: 'F19.payback-from-profits-before-tax',
  conceptId: 'c2',
  difficulty: 'complex',
  format: YEARS_2,
  build(rng) {
    const dep = rng.step(100_000, 200_000, 10_000);
    const scrap = rng.step(50_000, 150_000, 10_000);
    const cost = dep * 5 + scrap;
    const tax = rng.pick(TAX);
    const cash = uneven(rng, 5, 180_000, 480_000, 20_000);
    if (new Set(cash).size < 5 || cash.some((x) => x <= dep)) return null;
    const flows = cash.map((x) => flowAfterTax(x, dep, tax));
    const answer = payback(cost, flows);
    if (answer === null || answer < 2 || answer > 4.9 || !whole(...flows)) return null;
    const full = Math.floor(answer);
    const before = sum(flows.slice(0, full));
    const slip = (outlay: number, fs: readonly number[], mistake: string, why: string, key?: true) => {
      const y = payback(outlay, fs);
      return y === null ? [] : [err(y, mistake, why, key)];
    };
    return {
      text: `${pickCompany(rng)} can buy a machine for ${rupees(cost)}. After 5 years it will be sold for ${rupees(scrap)}, which is also its value for tax by then. The table shows the cash profits, before depreciation and tax. The tax rate is ${tax}%. What is the payback period?`,
      tables: [yearsTable([['Cash profit', cash]])],
      conventions: [EVENLY, EQUAL_DEPRECIATION, 'Tax is paid in the same year.'],
      hints: ['Turn each cash profit into a cash flow after tax first.'],
      working: [
        { title: 'Depreciation', text: `(${rupees(cost)} − ${rupees(scrap)}) ÷ 5 = ${rupees(dep)}` },
        { title: 'Cash flows', text: `Cash profit − ${tax}% of (cash profit − ${rupees(dep)}): ${flows.map(rupees).join(', ')}` },
        { title: `After ${full} years`, text: `${rupees(before)} is back, and ${rupees(cost - before)} is missing.` },
        { title: 'Payback', text: `${full} + ${rupees(cost - before)} ÷ ${rupees(at(flows, full))} = ${toDecimals(answer, 2)} years` },
      ],
      explanation: 'Tax takes a part of the cash profit, but not of the whole of it: depreciation is taken off before tax is charged.',
      answer,
      errors: [
        ...slip(cost, cash, 'Left out the tax.', 'The company keeps only what is left after tax.', true),
        ...slip(cost, cash.map((x) => x - pctOf(x, tax)), 'Charged tax on the whole cash profit.', 'Depreciation is taken off first, which saves some tax.'),
        ...slip(cost - scrap, flows, 'Took the sale price off the outlay.', 'That cash comes only at the end of year 5, after the outlay is recovered.'),
        ...slip(cost, flows.map((x) => x - dep), 'Added up the profits after tax.', 'Depreciation is no payment, so it is added back.'),
        ...slip(cost, flows.map(() => sum(flows) / 5), 'Used the average cash flow.', 'The flows are uneven, so they have to be added up year by year.'),
      ].filter((e) => e.value < 5),
    };
  },
  check: (q) => {
    const [cost, scrap] = amounts(q) as [number, number];
    const t = (percents(q)[0] as number) / 100;
    const shield = ((cost - scrap) / 5) * t;
    return payback(cost, yearColumn(q, 'Cash profit').map((x) => x * (1 - t) + shield)) as number;
  },
});

// ---------------------------------------------------------------- c3: the reciprocal

const reciprocal = figureTemplate({
  id: 'F19.payback-reciprocal',
  conceptId: 'c3',
  difficulty: 'easy',
  format: PERCENT_1,
  build(rng) {
    const yearly = rng.step(60_000, 240_000, 5000);
    const cost = yearly * rng.pick([3.5, 4, 4.5, 5, 5.5, 6]);
    const life = rng.int(14, 20);
    const answer = (yearly / cost) * 100;
    const profit = yearly - cost / life;
    return {
      text: `A machine costs ${pickCompany(rng)} ${rupees(cost)}. It will bring in ${rupees(yearly)} a year, after tax, for ${life} years, and has no value at the end. What estimate of its internal rate of return does the payback reciprocal give?`,
      hints: ['Find the payback first, or go straight to its reciprocal.'],
      working: [
        { title: 'Payback', text: `${rupees(cost)} ÷ ${rupees(yearly)} = ${toDecimals(cost / yearly, 1)} years` },
        { title: 'Reciprocal', text: `${rupees(yearly)} ÷ ${rupees(cost)} = ${one(answer)}` },
      ],
      explanation: 'The estimate is fair here, as the inflows are equal and the life is more than twice the payback. The true rate is a little lower.',
      answer,
      errors: [
        err((profit / cost) * 100, 'Used the profit after depreciation.', 'The reciprocal is worked out on cash. Profit over outlay is an accounting rate of return.', true),
        err((yearly / (cost / 2)) * 100, 'Divided by the average investment.', 'The reciprocal of the payback has the whole outlay below the line.'),
        err(100 / life, 'Took the reciprocal of the life.', 'It is the payback, and not the life, that is turned over.'),
        err((profit / (cost / 2)) * 100, 'Worked out the accounting rate on the average investment.', 'That is another measure, built on profit.'),
        err((yearly / (cost - yearly)) * 100, 'Took one year’s cash off the outlay.', 'The outlay is taken as it was paid.'),
      ],
    };
  },
  check: (q) => {
    const [cost, yearly] = amounts(q) as [number, number];
    return 100 / (cost / yearly);
  },
});

const reciprocalGap = computedTextTemplate({
  id: 'F19.how-far-the-reciprocal-is-out',
  conceptId: 'c3',
  difficulty: 'medium',
  build(rng) {
    const life = rng.pick([6, 8, 10, 12, 15, 20]);
    const rate = rng.pick([10, 12, 14, 15, 16, 18, 20]);
    const near = rate + rng.pick([-2, 2]);
    const factor = annuityFactor(rate, life, 3);
    const yearly = rng.pick([100_000, 200_000, 50_000]);
    const cost = Math.round(yearly * factor);
    const rec = (yearly / cost) * 100;
    const gap = rec - rate;
    const say = (x: number) => `It is ${toDecimals(Math.abs(x), 1)} points too ${x > 0 ? 'high' : 'low'}`;
    const other = rec - near;
    if (gap < 0.2 || Math.abs(other) < 0.15 || say(gap) === say(other)) return null;
    const rows = [Math.min(rate, near), Math.max(rate, near)].map((r) => [`${r}%`, factorText(annuityFactor(r, life, 3))]);
    return {
      text: `A machine costs ${rupees(cost)} and brings in ${rupees(yearly)} a year for ${life} years. A manager takes the payback reciprocal, ${one(rec)}, as its internal rate of return. Use the annuity factors for ${life} years in the table to find the true rate. How far out is the manager’s estimate?`,
      tables: [{ head: ['Rate', `Annuity factor, ${life} years`], rows }],
      conventions: ['The outlay is paid now, and each inflow comes at the end of its year.'],
      hints: ['Which rate has a factor equal to outlay ÷ yearly inflow?'],
      working: [
        { title: 'Factor needed', text: `${rupees(cost)} ÷ ${rupees(yearly)} = ${factorText(cost / yearly)}, which stands beside ${rate}%` },
        { title: 'Difference', text: `${one(rec)} − ${rate}% = ${toDecimals(gap, 1)} points` },
      ],
      explanation: `The reciprocal treats the inflows as if they never ended, so it is too high. The longer the life, the smaller the error.`,
      correct: say(gap),
      errors: [
        err(say(-gap), 'Turned the difference round.', 'The reciprocal is above the true rate, as the inflows do end one day.', true),
        err(say(other), 'Picked the wrong rate from the table.', `The factor needed is ${factorText(cost / yearly)}, and that is the factor at ${rate}%.`),
        err(say(-other), 'Picked the wrong rate, and turned the difference round.', `The true rate is ${rate}%, which is below the reciprocal.`),
      ],
    };
  },
  check: (q) => {
    const [cost, yearly] = amounts(q) as [number, number];
    const rows = q.prompt.tables?.[0]?.rows ?? [];
    const row = rows.find((r) => r[1] === factorText(cost / yearly));
    const gap = (yearly / cost) * 100 - Number(row?.[0]?.replace('%', ''));
    return `It is ${toDecimals(Math.abs(gap), 1)} points too ${gap > 0 ? 'high' : 'low'}`;
  },
});

// ---------------------------------------------------------------- c4: after payback

const afterPayback = figureTemplate({
  id: 'F19.cash-after-payback',
  conceptId: 'c4',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const flows = uneven(rng, 6, 120_000, 300_000);
    const scrap = rng.step(40_000, 110_000, 10_000);
    const cost = rng.step(500_000, 760_000, 10_000);
    const years = payback(cost, flows);
    if (new Set(flows).size < 6 || years === null || years >= 5 || whole(years)) return null;
    const full = Math.floor(years);
    const answer = sum(flows) + scrap - cost;
    const later = sum(flows.slice(full + 1));
    return {
      text: `A project of ${pickCompany(rng)} costs ${rupees(cost)}. The table shows its cash inflows after tax. At the end of year 6 its equipment is also sold, for ${rupees(scrap)} after tax. How much cash does the project bring in after its outlay has been recovered?`,
      tables: [yearsTable([['Cash inflow', flows]])],
      conventions: [EVENLY, 'Do not discount.'],
      hints: ['All the cash that comes in either gives back the outlay or comes after it.'],
      working: [
        { title: 'All cash that comes in', text: `${flows.map(rupees).join(' + ')} + ${rupees(scrap)} = ${rupees(sum(flows) + scrap)}` },
        { title: 'Less: outlay', text: `${rupees(sum(flows) + scrap)} − ${rupees(cost)} = ${rupees(answer)}` },
      ],
      explanation: `Payback comes in year ${full + 1}. The plain payback period does not show this ${rupees(answer)}.`,
      answer,
      errors: [
        err(answer - scrap, 'Left out the sale of the equipment.', 'It is cash that comes in after the outlay is recovered.', true),
        err(later + scrap, `Counted only the years after year ${full + 1}.`, `A part of year ${full + 1} also comes after the outlay is recovered.`),
        err(later + at(flows, full) + scrap, `Counted all of year ${full + 1}.`, `A part of year ${full + 1} is still needed to recover the outlay.`),
        err(sum(flows) + scrap, 'Did not take off the outlay.', 'The first inflows only give the outlay back.'),
        err(answer - 2 * scrap, 'Took the sale price off.', 'The sale brings cash in.'),
      ],
    };
  },
  check: (q) => {
    const [cost, scrap] = amounts(q) as [number, number];
    return yearColumn(q, 'Cash inflow').reduce((left, x) => left + x, scrap - cost);
  },
});

// ---------------------------------------------------------------- c5 and c6: accounting rate of return

const averageProfit = figureTemplate({
  id: 'F19.average-yearly-profit',
  conceptId: 'c5',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const years = rng.pick([4, 5]);
    const cash = uneven(rng, years, 160_000, 420_000);
    const dep = rng.step(60_000, 140_000, 10_000);
    const scrap = rng.step(40_000, 120_000, 20_000);
    const cost = dep * years + scrap;
    const tax = rng.pick(TAX);
    const mean = sum(cash) / years;
    const answer = mean - dep - pctOf(mean - dep, tax);
    const heavy = cost / years;
    if (new Set(cash).size < years || cash.some((x) => x <= dep) || !whole(mean, answer, heavy, pctOf(mean - heavy, tax))) return null;
    return {
      text: `${pickCompany(rng)} buys a machine for ${rupees(cost)}, to be sold for ${rupees(scrap)} after ${years} years. The table shows the cash profits it will bring in, before depreciation and tax. The tax rate is ${tax}%. What is the average yearly profit after tax?`,
      tables: [yearsTable([['Cash profit', cash]])],
      conventions: [EQUAL_DEPRECIATION],
      hints: ['Average the cash profits. Then take off one year’s depreciation, and tax.'],
      working: [
        { title: 'Average cash profit', text: `${rupees(sum(cash))} ÷ ${years} = ${rupees(mean)}` },
        { title: 'Depreciation', text: `(${rupees(cost)} − ${rupees(scrap)}) ÷ ${years} = ${rupees(dep)}` },
        { title: 'After tax', text: `${rupees(mean - dep)} less ${tax}% = ${rupees(answer)}` },
      ],
      explanation: 'Profit bears depreciation, and tax is charged on what is left. This average goes above the line in the accounting rate of return.',
      answer,
      errors: [
        err(answer + dep, 'Added the depreciation back.', 'That gives the average cash flow. The accounting rate of return uses profit.', true),
        err(mean - heavy - pctOf(mean - heavy, tax), 'Wrote off the whole cost.', `Only the cost less ${rupees(scrap)} is written off.`),
        err(mean - dep, 'Left out the tax.', 'The question asks for profit after tax.'),
        err(mean - pctOf(mean, tax) - dep, 'Charged tax before taking off depreciation.', 'Depreciation lowers the profit on which tax is charged.'),
        err(pctOf(mean - dep, tax), 'Gave the tax and not the profit.', 'The profit is what is left after the tax.'),
      ],
    };
  },
  check: (q) => {
    const [cost, scrap] = amounts(q) as [number, number];
    const cash = yearColumn(q, 'Cash profit');
    const total = sum(cash) - cost + scrap;
    return ((total / cash.length) * (100 - (percents(q)[0] as number))) / 100;
  },
});

const onFirst = figureTemplate({
  id: 'F19.return-on-the-first-investment',
  conceptId: 'c6',
  difficulty: 'easy',
  format: PERCENT_1,
  build(rng) {
    const years = 4;
    const profits = uneven(rng, years, 60_000, 180_000, 5000);
    const cost = rng.step(500_000, 900_000, 20_000);
    const wc = rng.step(60_000, 160_000, 10_000);
    const mean = sum(profits) / years;
    if (new Set(profits).size < years) return null;
    const answer = accountingReturn(profits, cost + wc);
    return {
      text: `A project of ${pickCompany(rng)} needs a machine for ${rupees(cost)} and working capital of ${rupees(wc)}. The table shows its profits after depreciation and tax. What is the accounting rate of return on the initial investment?`,
      tables: [yearsTable([['Profit after tax', profits]])],
      conventions: ['Initial investment = all the money put in at the start. Use the average yearly profit after tax.'],
      hints: ['Average the profits. Then ask how much money went in on the first day.'],
      working: [
        { title: 'Average profit', text: `${rupees(sum(profits))} ÷ ${years} = ${rupees(mean)}` },
        { title: 'Initial investment', text: `${rupees(cost)} + ${rupees(wc)} = ${rupees(cost + wc)}` },
        { title: 'Rate', text: `${rupees(mean)} ÷ ${rupees(cost + wc)} = ${one(answer)}` },
      ],
      explanation: 'Stock and debtors take money just as the machine does, so working capital is a part of the investment.',
      answer,
      errors: [
        err(accountingReturn(profits, cost), 'Left out the working capital.', 'It is money put in at the start as well.', true),
        err((sum(profits) / (cost + wc)) * 100, 'Used the total profit.', 'The rate is for one year, so the profits are averaged.'),
        err(accountingReturn(profits, (cost + wc) / 2), 'Used half of the investment.', 'The question asks for the rate on the initial investment.'),
        err((at(profits, 0) / (cost + wc)) * 100, 'Used the profit of year 1 only.', 'Every year of the project counts.'),
        err((at(profits, 3) / (cost + wc)) * 100, 'Used the profit of the last year only.', 'Every year of the project counts.'),
      ],
    };
  },
  check: (q) => {
    const [cost, wc] = amounts(q) as [number, number];
    return (sum(yearColumn(q, 'Profit after tax')) * 25) / (cost + wc);
  },
});

const onAverage = figureTemplate({
  id: 'F19.return-on-the-average-investment',
  conceptId: 'c6',
  difficulty: 'medium',
  format: PERCENT_1,
  build(rng) {
    const cost = rng.step(600_000, 1_400_000, 20_000);
    const scrap = rng.step(100_000, 260_000, 20_000);
    const wc = rng.step(60_000, 160_000, 10_000);
    const profit = rng.step(70_000, 200_000, 5000);
    const base = averageInvestment(cost, scrap, wc);
    const answer = (profit / base) * 100;
    return {
      text: `${pickCompany(rng)} expects an average profit of ${rupees(profit)} a year, after depreciation and tax, from a new plant. The plant costs ${rupees(cost)} and will be sold for ${rupees(scrap)} at the end of its life. Working capital of ${rupees(wc)} is needed throughout. What is the accounting rate of return on the average investment?`,
      conventions: [EQUAL_DEPRECIATION, FULL_RECOVERY, MIDDLE],
      hints: ['The value of the plant falls from one figure to another. Take the middle.', 'Does working capital wear out?'],
      working: [
        { title: 'Average in the plant', text: `(${rupees(cost)} + ${rupees(scrap)}) ÷ 2 = ${rupees((cost + scrap) / 2)}` },
        { title: 'Add: working capital', text: `${rupees((cost + scrap) / 2)} + ${rupees(wc)} = ${rupees(base)}` },
        { title: 'Rate', text: `${rupees(profit)} ÷ ${rupees(base)} = ${one(answer)}` },
      ],
      explanation: 'The end value is added, not taken off, as that much money is tied up right to the end. Working capital counts in full.',
      answer,
      errors: [
        err((profit / ((cost - scrap) / 2 + wc)) * 100, 'Took the end value off the cost.', `The average of ${rupees(cost)} and ${rupees(scrap)} is half of their sum.`, true),
        err((profit / averageInvestment(cost, scrap)) * 100, 'Left out the working capital.', 'It is invested in the project from start to end.'),
        err((profit / (cost + wc)) * 100, 'Used the initial investment.', 'The question asks for the rate on the average investment.'),
        err((profit / (averageInvestment(cost, scrap) + wc / 2)) * 100, 'Took half of the working capital.', 'Working capital does not fall over the years as the plant does.'),
        err((profit / (cost + scrap + wc)) * 100, 'Did not halve the sum of cost and end value.', 'The middle of two figures is half of their sum.'),
      ],
    };
  },
  check: (q) => {
    const [profit, cost, scrap, wc] = amounts(q) as [number, number, number, number];
    return (profit * 200) / (cost + scrap + 2 * wc);
  },
});

const fromFlows = figureTemplate({
  id: 'F19.return-from-cash-flows',
  conceptId: 'c5',
  difficulty: 'complex',
  format: PERCENT_1,
  build(rng) {
    const dep = rng.step(80_000, 180_000, 10_000);
    const scrap = rng.step(60_000, 160_000, 20_000);
    const cost = dep * 5 + scrap;
    const flows = uneven(rng, 5, dep + 40_000, dep + 180_000);
    if (new Set(flows).size < 5) return null;
    const mean = sum(flows) / 5;
    const base = averageInvestment(cost, scrap);
    const answer = ((mean - dep) / base) * 100;
    return {
      text: `A machine costs ${pickCompany(rng)} ${rupees(cost)} and will be sold for ${rupees(scrap)} after 5 years. The table shows its cash flows after tax. They do not include the sale. What is the accounting rate of return, after tax, on the average investment?`,
      tables: [yearsTable([['Cash flow after tax', flows]])],
      conventions: [EQUAL_DEPRECIATION, 'The sale brings neither gain nor loss.', MIDDLE],
      hints: ['How do you get from cash flow after tax to profit after tax?'],
      working: [
        { title: 'Average cash flow', text: `${rupees(sum(flows))} ÷ 5 = ${rupees(mean)}` },
        { title: 'Average profit', text: `${rupees(mean)} − depreciation of ${rupees(dep)} = ${rupees(mean - dep)}` },
        { title: 'Average investment', text: `(${rupees(cost)} + ${rupees(scrap)}) ÷ 2 = ${rupees(base)}` },
        { title: 'Rate', text: `${rupees(mean - dep)} ÷ ${rupees(base)} = ${one(answer)}` },
      ],
      explanation: 'The cash flows are already after tax, so only depreciation has to come off to reach the profit.',
      answer,
      errors: [
        err((mean / base) * 100, 'Used the cash flows as profits.', 'Profit is what is left after depreciation.', true),
        err(((mean - cost / 5) / base) * 100, 'Wrote off the whole cost.', `Depreciation covers only the cost less ${rupees(scrap)}.`),
        err(((mean - dep) / cost) * 100, 'Used the initial investment.', 'The question asks for the rate on the average investment.'),
        err(((mean - dep) / ((cost - scrap) / 2)) * 100, 'Took the end value off to find the average investment.', 'The middle of the first and the last value is half of their sum.'),
        err(((mean + dep) / base) * 100, 'Added depreciation to the cash flows.', 'It is taken off cash flow to reach the profit.'),
      ].filter((e) => e.value > 0),
    };
  },
  check: (q) => {
    const [cost, scrap] = amounts(q) as [number, number];
    const profit = (sum(yearColumn(q, 'Cash flow after tax')) + scrap - cost) / 5;
    return (profit / (cost + scrap)) * 200;
  },
});

const otherBase = figureTemplate({
  id: 'F19.from-one-base-to-the-other',
  conceptId: 'c6',
  difficulty: 'complex',
  format: PERCENT_1,
  build(rng) {
    const cost = rng.step(500_000, 1_200_000, 50_000);
    const scrap = cost * rng.pick([0.1, 0.2, 0.25, 0.3, 0.4]);
    const given = rng.pick([18, 20, 22, 24, 25, 28, 30]);
    const base = averageInvestment(cost, scrap);
    const profit = pctOf(base, given);
    const answer = (profit / cost) * 100;
    if (!whole(scrap, profit)) return null;
    return {
      text: `A machine costs ${pickCompany(rng)} ${rupees(cost)} and has an end value of ${rupees(scrap)}. Its accounting rate of return, after tax, is ${given}% on the average investment. The board’s target is set on the initial investment. What is the rate on that base?`,
      conventions: [EQUAL_DEPRECIATION, 'No working capital is needed.', MIDDLE],
      hints: ['The profit is the same under both. Find it first.'],
      working: [
        { title: 'Average investment', text: `(${rupees(cost)} + ${rupees(scrap)}) ÷ 2 = ${rupees(base)}` },
        { title: 'Average profit', text: `${given}% of ${rupees(base)} = ${rupees(profit)}` },
        { title: 'On the initial investment', text: `${rupees(profit)} ÷ ${rupees(cost)} = ${one(answer)}` },
      ],
      explanation: 'The end value lifts the average above half of the cost. So the rate on the first cost is more than half of the other rate.',
      answer,
      errors: [
        err(given / 2, 'Halved the rate.', 'That works only for a machine with no end value.', true),
        err((given * (cost - scrap)) / 2 / cost, 'Took the end value off to find the average investment.', 'The average is half of the sum of cost and end value.'),
        err((given * cost) / base, 'Went the wrong way between the bases.', 'The initial investment is the larger base, so the rate on it is lower.'),
        err((given * base) / (cost - scrap), 'Took the end value off the initial investment.', 'The whole cost is put in on the first day.'),
        err(given * 2, 'Doubled the rate.', 'A larger base gives a lower rate.'),
      ],
    };
  },
  check: (q) => {
    const [cost, scrap] = amounts(q) as [number, number];
    return ((percents(q)[0] as number) * (1 + scrap / cost)) / 2;
  },
});

const cashForReturn = figureTemplate({
  id: 'F19.cash-profit-for-a-wanted-return',
  conceptId: 'c5',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const years = rng.pick([4, 5]);
    const dep = rng.step(80_000, 200_000, 10_000);
    const scrap = rng.step(40_000, 160_000, 20_000);
    const cost = dep * years + scrap;
    const target = rng.pick([12, 15, 18, 20, 21, 24]);
    const tax = rng.pick(TAX);
    const kept = 1 - tax / 100;
    const base = averageInvestment(cost, scrap);
    const profit = pctOf(base, target);
    const answer = profit / kept + dep;
    if (!whole(base, profit, answer, pctOf(cost, target) / kept, profit / kept)) return null;
    return {
      text: `${pickCompany(rng)} wants an accounting rate of return of ${target}% after tax on the average investment. A machine costs ${rupees(cost)} and will be sold for ${rupees(scrap)} after ${years} years. The tax rate is ${tax}%. What average cash profit must it bring in each year, before depreciation and tax?`,
      conventions: [EQUAL_DEPRECIATION, 'No working capital is needed.', MIDDLE],
      hints: ['Work backwards: profit after tax, profit before tax, cash profit.'],
      working: [
        { title: 'Average investment', text: `(${rupees(cost)} + ${rupees(scrap)}) ÷ 2 = ${rupees(base)}` },
        { title: 'Profit after tax', text: `${target}% of it = ${rupees(profit)}` },
        { title: 'Profit before tax', text: `${rupees(profit)} ÷ ${toDecimals(kept, 2)} = ${rupees(profit / kept)}` },
        { title: 'Cash profit', text: `Add depreciation of ${rupees(dep)}: ${rupees(answer)}` },
      ],
      explanation: 'Each step undoes one step of the usual sum. Depreciation comes back last, as it was taken off first.',
      answer,
      errors: [
        err((profit + dep) / kept, 'Added depreciation before undoing the tax.', 'Tax is charged after depreciation, so the tax has to be undone first.', true),
        err(profit / kept, 'Stopped at the profit before tax.', 'The cash profit is struck before depreciation.'),
        err(pctOf(cost, target) / kept + dep, 'Took the target on the full cost.', 'The company measures its return on the average investment.'),
        err(profit + dep, 'Left out the tax.', 'The target is after tax, and the cash profit is before it.'),
        err(profit * (1 + tax / 100) + dep, 'Added the tax rate to the profit after tax.', `Tax is ${tax}% of the profit before tax, so divide by ${toDecimals(kept, 2)}.`),
      ].filter((e) => whole(e.value)),
    };
  },
  check: (q) => {
    const [cost, scrap] = amounts(q) as [number, number];
    const [target, tax] = percents(q) as [number, number];
    const years = grab(q, /after (\d) years/);
    return ((cost + scrap) * target) / 2 / (100 - tax) + (cost - scrap) / years;
  },
});


export const figureTemplates: Template[] = [
  equalFlows, unevenFlows, reciprocal, averageProfit, onFirst, cashForLimit, reciprocalGap, afterPayback, onAverage, afterTaxFirst, fromFlows, otherBase, cashForReturn,
].map((t) => twoMarks(t));
