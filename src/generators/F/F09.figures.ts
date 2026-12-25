/**
 * F09 figure templates: changes from year to year, percentages of a common base, trend percentages, and what they say
 * when they are read together. Each `check` takes another road from the print.
 */
import { table } from '@/content/rich';
import { percentChange, percentOf } from '@/engine/finance/statements';
import type { Template } from '../api';
import { PERCENT, RUPEES, amounts, computedTextTemplate, err, figureTemplate, money, percents, pickCompany, plain, rupees, sum, twoMarks, val, whole } from './F10.shared';

const p2 = (n: number) => PERCENT.text(n);
const twoYears = (rows: readonly (readonly [string, number, number])[]) => table(['Item', '2025-26', '2026-27'], rows.map(([l, a, b]) => [l, rupees(a), rupees(b)]));
const K = 1000;

// ---------------------------------------------------------------- c2: comparative statements

const changePercent = figureTemplate({
  id: 'F09.change-in-percent',
  conceptId: 'c2',
  difficulty: 'easy',
  format: PERCENT,
  build(rng) {
    const [label, up] = rng.pick([['Selling expenses', true], ['Debtors', true], ['Stock', false], ['Long-term loans', false], ['Employee cost', true], ['Creditors', false]] as const);
    const a = 5 * K * rng.int(30, 120);
    const b = up ? a + 5 * K * rng.int(4, 24) : a - 5 * K * rng.int(4, 15);
    const other = 5 * K * rng.int(150, 260);
    const size = Math.abs(percentChange(a, b));
    return {
      text: `Figures of ${pickCompany(rng)} are given for two years. By what percentage did ${label.toLowerCase()} ${up ? 'rise' : 'fall'} in a comparative statement?`,
      tables: [twoYears([[label, a, b], ['Net sales', other * 4, other * 4 + 40 * K]])],
      hints: ['Which of the two years is the base?'],
      working: [
        { title: 'Change in rupees', text: `${rupees(Math.max(a, b))} − ${rupees(Math.min(a, b))} = ${rupees(Math.abs(b - a))}` },
        { title: 'Change in percent', text: `${rupees(Math.abs(b - a))} ÷ ${rupees(a)} × 100 = ${p2(size)}` },
      ],
      explanation: 'The earlier year is the base, so its figure goes below the line.',
      answer: size,
      errors: [
        err(percentOf(Math.abs(b - a), b), 'Divided by the figure of the later year.', 'A change is measured from where it started.', true),
        err(percentOf(b, a), 'Gave this year as a percentage of last year.', 'That is the trend percentage. The change is what lies above or below 100.'),
        err(percentOf(a, b), 'Gave last year as a percentage of this year.', 'Both the base and the measure are wrong.'),
        err(percentOf(Math.abs(b - a), (a + b) / 2), 'Divided by the average of the two years.', 'A comparative statement uses the earlier year as its base.'),
        err(percentOf(Math.abs(b - a), other * 4) , 'Divided by net sales.', 'That measure belongs to a common-size statement.'),
      ],
    };
  },
  check: (q) => {
    const label = String(q.prompt.tables?.[0]?.rows[0]?.[0]);
    return Math.abs(100 - (100 * val(q, label, 2)) / val(q, label, 1));
  },
});

const lastYear = figureTemplate({
  id: 'F09.last-year-from-the-change',
  conceptId: 'c2',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const pct = rng.pick([12, 15, 20, 25, 30, 40]);
    const up = rng.bool();
    const a = 20 * K * rng.int(15, 90);
    const b = (a * (100 + (up ? pct : -pct))) / 100;
    if (!whole(b)) return null;
    const flip = up ? -pct : pct;
    return {
      text: `In the comparative statement of ${pickCompany(rng)}, fixed assets of 2026-27 are ${rupees(b)}, with a ${up ? 'rise' : 'fall'} of ${pct}% over 2025-26. What were the fixed assets of 2025-26?`,
      hints: ['Give the figure of 2025-26 the value 100.'],
      working: [{ title: 'This year in percent of last year', text: `100 ${up ? '+' : '−'} ${pct} = ${100 + (up ? pct : -pct)}` }, { title: 'Last year', text: `${rupees(b)} ÷ ${100 + (up ? pct : -pct)}% = ${rupees(a)}` }],
      explanation: `The ${pct}% was taken of last year’s figure, which is not known yet. So divide, and do not take ${pct}% of this year’s figure.`,
      answer: a,
      errors: [
        err((b * (100 + flip)) / 100, `Took ${pct}% of this year’s figure.`, 'The base of the percentage is last year’s figure.', true),
        err((b * (100 - flip)) / 100, `Applied the ${up ? 'rise' : 'fall'} once more.`, 'That leads to a later year, not to the earlier one.'),
        err((b * 100) / (100 + flip), `Took the ${up ? 'rise for a fall' : 'fall for a rise'}.`, `Fixed assets ${up ? 'rose' : 'fell'}, so last year’s figure was ${up ? 'lower' : 'higher'}.`),
        err((b * pct) / 100, 'Gave a part of this year’s figure.', 'The question asks for the whole figure of last year.'),
      ],
    };
  },
  check: (q) => {
    const [b = NaN, pct = NaN] = [amounts(q)[0], percents(q)[0]];
    return b / (1 + (/rise/.test(q.prompt.text) ? pct : -pct) / 100);
  },
});

const profitChange = figureTemplate({
  id: 'F09.profit-change-of-two-years',
  conceptId: 'c2',
  difficulty: 'medium',
  format: PERCENT,
  build(rng) {
    const s0 = 20 * K * rng.int(40, 90);
    const s1 = s0 + 20 * K * rng.int(4, 20);
    const c0 = 10 * K * Math.round((s0 * rng.pick([0.55, 0.6, 0.65])) / 10 / K);
    const c1 = c0 + 10 * K * rng.int(2, 12);
    const e0 = 10 * K * Math.round((s0 * rng.pick([0.15, 0.18, 0.2])) / 10 / K);
    const e1 = e0 + 10 * K * rng.int(1, 5);
    const [n0, n1] = [s0 - c0 - e0, s1 - c1 - e1];
    const [g0, g1] = [s0 - c0, s1 - c1];
    if (n0 <= 0 || n1 < n0 * 1.04 || n1 > n0 * 1.9 || g1 <= g0) return null;
    return {
      text: `From the figures of ${pickCompany(rng)}, find the percentage rise in **net** profit that a comparative statement shows.`,
      tables: [twoYears([['Net sales', s0, s1], ['Cost of goods sold', c0, c1], ['Operating expenses', e0, e1]])],
      hints: ['Find the net profit of each year first.'],
      working: [
        { title: '2025-26', text: `${rupees(s0)} − ${rupees(c0)} − ${rupees(e0)} = ${rupees(n0)}` },
        { title: '2026-27', text: `${rupees(s1)} − ${rupees(c1)} − ${rupees(e1)} = ${rupees(n1)}` },
        { title: 'Rise', text: `${rupees(n1 - n0)} ÷ ${rupees(n0)} × 100 = ${p2(percentChange(n0, n1))}` },
      ],
      explanation: 'Work out each profit first. The percentages of the single lines cannot be added or taken off, as each has its own base.',
      answer: percentChange(n0, n1),
      errors: [
        err(percentChange(g0, g1), 'Used gross profit.', 'Operating expenses have still to be taken off.', true),
        err(percentOf(n1 - n0, n1), 'Divided by the profit of the later year.', 'The earlier year is the base.'),
        err(percentChange(s0, s1), 'Gave the rise in sales.', 'Costs did not move in step with sales.'),
        err(percentOf(n1 - n0, s0), 'Divided by the sales of the earlier year.', 'The rise in profit is measured on profit.'),
        err(percentOf(n1, n0), 'Gave this year as a percentage of last year.', 'Take off 100 to find the rise.'),
      ],
    };
  },
  check: (q) => {
    const net = (c: number) => val(q, 'Net sales', c) - val(q, 'Cost of goods sold', c) - val(q, 'Operating expenses', c);
    return (net(2) / net(1) - 1) * 100;
  },
});

// ---------------------------------------------------------------- c3: common-size income statement

const lineOfSales = figureTemplate({
  id: 'F09.line-as-share-of-sales',
  conceptId: 'c3',
  difficulty: 'easy',
  format: PERCENT,
  build(rng) {
    const gross = 20 * K * rng.int(50, 150);
    const returns = 10 * K * rng.int(3, 15);
    const net = gross - returns;
    const [label, share] = rng.pick([['Cost of goods sold', 0.62], ['Employee cost', 0.16], ['Selling expenses', 0.09], ['Office expenses', 0.07]] as const);
    const x = K * Math.round((net * (share + rng.int(-2, 2) / 100)) / K);
    const other = K * Math.round((net * 0.12) / K);
    if (returns / gross < 0.02) return null;
    return {
      text: `What percentage is shown for ${label.toLowerCase()} in the common-size income statement of ${pickCompany(rng)}?`,
      tables: [money([['Sales before returns', gross], ['Sales returns', returns], [label, x], ['Other expenses', other]])],
      hints: ['Which figure is 100 in a common-size income statement?'],
      working: [{ title: 'Net sales', text: `${rupees(gross)} − ${rupees(returns)} = ${rupees(net)}` }, { title: 'Share', text: `${rupees(x)} ÷ ${rupees(net)} × 100 = ${p2(percentOf(x, net))}` }],
      explanation: 'Net sales are 100. Every other line is shown as a percentage of them.',
      answer: percentOf(x, net),
      errors: [
        err(percentOf(x, gross), 'Used sales before returns.', 'Goods that came back were not sold in the end. Net sales are the base.', true),
        err(percentOf(x, gross + returns), 'Added the returns.', 'Returns lower the sales.'),
        err(percentOf(x, x + other), 'Used the total of the expenses.', 'The base is net sales, not the total of the costs.'),
        err(percentOf(x, net - x), 'Used the sales that are left after this cost.', 'The base is net sales in full.'),
        err(percentOf(x + other, net), 'Added the other expenses.', 'Each line is shown by itself.'),
      ],
    };
  },
  check: (q) => {
    const label = String(q.prompt.tables?.[0]?.rows[2]?.[0]);
    return 100 / ((val(q, 'Sales before returns') - val(q, 'Sales returns')) / val(q, label));
  },
});

const profitFromShares = figureTemplate({
  id: 'F09.profit-from-common-size-lines',
  conceptId: 'c3',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const [cost, staff, other, interest] = [rng.int(50, 62), rng.int(8, 14), rng.int(5, 9), rng.int(1, 4)];
    const before = 100 - cost - staff - other - interest;
    const tax = 25;
    const sales = 100 * K * rng.int(12, 80);
    const answer = (sales * before * (100 - tax)) / 10_000;
    if (!whole(answer) || before < 10) return null;
    return {
      text: `Net sales of ${pickCompany(rng)} are ${rupees(sales)}. Its common-size income statement shows the lines below. Tax is ${tax}% **of the profit before tax**. What is the profit after tax in rupees?`,
      tables: [table(['Line', 'Percentage of net sales'], [['Cost of goods sold', `${cost}%`], ['Employee cost', `${staff}%`], ['Other expenses', `${other}%`], ['Interest', `${interest}%`]])],
      hints: ['Find the profit before tax in percent of sales.'],
      working: [
        { title: 'Profit before tax', text: `100 − ${cost} − ${staff} − ${other} − ${interest} = ${before}% of net sales` },
        { title: 'Profit after tax', text: `${before}% × ${100 - tax}% = ${plain((before * (100 - tax)) / 100)}% of net sales` },
        { title: 'In rupees', text: `${rupees(sales)} × ${plain((before * (100 - tax)) / 100)}% = ${rupees(answer)}` },
      ],
      explanation: 'The tax rate has another base than the other lines, so turn it into a share of sales first.',
      answer,
      errors: [
        err((sales * before) / 100, 'Gave the profit before tax.', 'Tax has still to be taken off.', true),
        err((sales * (before + interest) * (100 - tax)) / 10_000, 'Left out the interest.', 'Interest is charged before tax is worked out.'),
        err((sales * before * tax) / 10_000, 'Gave the tax.', 'The profit after tax is the other part.'),
        err((sales * (before + other) * (100 - tax)) / 10_000, 'Left out the other expenses.', 'All four lines come off the 100.'),
        err((sales * (before + staff) * (100 - tax)) / 10_000, 'Left out the employee cost.', 'All four lines come off the 100.'),
      ],
    };
  },
  check: (q) => {
    const share = 100 - sum(['Cost of goods sold', 'Employee cost', 'Other expenses', 'Interest'].map((l) => val(q, l)));
    const before = ((amounts(q)[0] ?? NaN) * share) / 100;
    return before - (before * (percents(q)[0] ?? NaN)) / 100;
  },
});

// ---------------------------------------------------------------- c4: common-size balance sheet

const shareOfTotal = figureTemplate({
  id: 'F09.asset-as-share-of-total',
  conceptId: 'c4',
  difficulty: 'easy',
  format: PERCENT,
  build(rng) {
    const [plant, invest, stock, debtors, cash] = [10 * K * rng.int(40, 90), 10 * K * rng.int(8, 20), 10 * K * rng.int(15, 38), 10 * K * rng.int(12, 36), 10 * K * rng.int(3, 11)];
    const all = plant + invest + stock + debtors + cash;
    const owed = 10 * K * rng.int(12, 40);
    const current = stock + debtors + cash;
    const which = rng.pick(['Stock', 'Debtors', 'Plant'] as const);
    const x = { Stock: stock, Debtors: debtors, Plant: plant }[which];
    if (stock === debtors) return null;
    return {
      text: `What percentage is shown for ${which.toLowerCase()} in the common-size balance sheet of ${pickCompany(rng)}?`,
      tables: [money([['Plant', plant], ['Long-term investments', invest], ['Stock', stock], ['Debtors', debtors], ['Cash and bank', cash], ['Current liabilities', owed]], ['Balance', 'Amount'])],
      hints: ['Which total is 100 for the assets?'],
      working: [{ title: 'Total assets', text: `${rupees(plant)} + ${rupees(invest)} + ${rupees(stock)} + ${rupees(debtors)} + ${rupees(cash)} = ${rupees(all)}` }, { title: 'Share', text: `${rupees(x)} ÷ ${rupees(all)} × 100 = ${p2(percentOf(x, all))}` }],
      explanation: 'Total assets are 100. On the other side, total funds and liabilities are 100, and the two totals are equal.',
      answer: percentOf(x, all),
      errors: [
        which === 'Plant' ? err(percentOf(x, plant + invest), 'Used the fixed assets and investments only.', 'The base is all the assets.', true) : err(percentOf(x, current), 'Used the current assets only.', 'The base is all the assets.', true),
        err(percentOf(x, all + owed), 'Added the current liabilities to the assets.', 'They stand on the other side of the balance sheet.'),
        err(percentOf(which === 'Debtors' ? stock : debtors, all), `Read the line of ${which === 'Debtors' ? 'stock' : 'debtors'}.`, 'Check which asset is asked for.'),
        err(percentOf(x, all - owed), 'Took the current liabilities off the assets.', 'The base is the total of the balance sheet.'),
        err(percentOf(x, all - cash), 'Left cash out of the base.', 'Cash is an asset too.'),
        err(percentOf(x, which === 'Plant' ? current + plant : plant), which === 'Plant' ? 'Left the investments out of the base.' : 'Used plant as the base.', 'The base is all the assets.'),
      ],
    };
  },
  check: (q) => {
    const label = /shown for (\w+) in/.exec(q.prompt.text)?.[1] ?? '';
    const rows = q.prompt.tables?.[0]?.rows ?? [];
    const x = val(q, label.charAt(0).toUpperCase() + label.slice(1));
    return x / (rows.reduce((s, r) => s + (r[0] === 'Current liabilities' ? 0 : val(q, r[0] as string)), 0) / 100);
  },
});

const figureFromShare = figureTemplate({
  id: 'F09.figure-from-its-share',
  conceptId: 'c4',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const [fixed, stock, debtors] = [rng.int(40, 58), rng.int(12, 24), rng.int(8, 19)];
    const cash = 100 - fixed - stock - debtors;
    const owed = rng.pick([15, 20, 25]);
    const unit = K * rng.int(4, 30);
    const answer = stock * unit;
    const due = owed * unit;
    if (cash < 3 || cash > 20 || stock === debtors || stock === owed || cash === stock) return null;
    return {
      text: `The common-size balance sheet of ${pickCompany(rng)} is given. Its current liabilities are ${rupees(due)}. What is the value of its stock?`,
      tables: [table(['Line', 'Percentage of the total'], [['Fixed assets', `${fixed}%`], ['Stock', `${stock}%`], ['Debtors', `${debtors}%`], ['Cash and bank', `${cash}%`], ['Current liabilities', `${owed}%`]])],
      hints: ['Both sides of a balance sheet have the same total.'],
      working: [{ title: 'Total', text: `${rupees(due)} ÷ ${owed}% = ${rupees(100 * unit)}` }, { title: 'Stock', text: `${rupees(100 * unit)} × ${stock}% = ${rupees(answer)}` }],
      explanation: 'One known figure with its share gives the total, and the total gives every other figure.',
      answer,
      errors: [
        err((due * stock) / 100, 'Took the share of the current liabilities.', `The ${stock}% is of the total of the balance sheet.`, true),
        err(debtors * unit, 'Gave the debtors.', 'Read the share of the stock.'),
        err(((stock * unit * 100) / (100 - fixed)), 'Took the total for the current assets.', 'The shares are of all the assets.'),
        err((stock + debtors + cash) * unit, 'Gave all the current assets.', 'The question asks for the stock only.'),
        err((due * 100) / stock, 'Exchanged the two shares.', 'Divide by the share that belongs to the known figure.'),
      ],
    };
  },
  check: (q) => ((amounts(q)[0] ?? NaN) * val(q, 'Stock')) / val(q, 'Current liabilities'),
});

// ---------------------------------------------------------------- c5: trend percentages

const trendPercent = figureTemplate({
  id: 'F09.trend-percentage',
  conceptId: 'c5',
  difficulty: 'easy',
  format: PERCENT,
  build(rng) {
    const base = 20 * K * rng.int(20, 60);
    const steps = [0, rng.int(2, 9), rng.int(10, 16), rng.int(17, 28)].map((n) => base + 10 * K * n);
    const [y1, y2, y3, y4] = steps as [number, number, number, number];
    const last = rng.bool();
    const x = last ? y4 : y3;
    const before = last ? y3 : y2;
    return {
      text: `Net sales of ${pickCompany(rng)} are given. With 2023-24 as the base year, what is the trend percentage of ${last ? '2026-27' : '2025-26'}?`,
      tables: [table(['Year', 'Net sales'], [['2023-24', rupees(y1)], ['2024-25', rupees(y2)], ['2025-26', rupees(y3)], ['2026-27', rupees(y4)]])],
      hints: ['The base year is 100, and it stays the base for all the years.'],
      working: [{ title: 'Trend percentage', text: `${rupees(x)} ÷ ${rupees(y1)} × 100 = ${p2(percentOf(x, y1))}` }],
      explanation: 'A trend percentage compares each year with one fixed base year.',
      answer: percentOf(x, y1),
      errors: [
        err(percentOf(x, before), 'Used the year before as the base.', 'In a trend series the base does not move.', true),
        err(percentChange(y1, x), 'Gave the growth since the base year.', 'The trend percentage includes the 100 of the base year.'),
        err(percentOf(y1, x), 'Turned the fraction upside down.', 'The base year goes below the line.'),
        err(100 + percentOf(x, y1), 'Added 100 once more.', 'The quotient already holds the 100 of the base year.'),
        err(percentOf(x, sum(steps) / 4), 'Used the average of the four years.', 'The question names the base year.'),
        err(percentOf(last ? y3 : y4, y1), 'Read the figure of another year.', 'Check which year is asked for.'),
      ],
    };
  },
  check: (q) => {
    const year = /percentage of (\d{4}-\d{2})/.exec(q.prompt.text)?.[1] ?? '';
    return 100 + (100 * (val(q, year) - val(q, '2023-24'))) / val(q, '2023-24');
  },
});

const rebase = figureTemplate({
  id: 'F09.trend-on-a-new-base',
  conceptId: 'c5',
  difficulty: 'medium',
  format: PERCENT,
  build(rng) {
    const [b, c, d] = [rng.int(105, 125), rng.int(128, 150), rng.int(155, 190)];
    return {
      text: `The sales of ${pickCompany(rng)} have the trend percentages below, with 2023-24 as the base year. If 2024-25 is made the base year, what is the trend percentage of 2026-27?`,
      tables: [table(['Year', 'Trend percentage'], [['2023-24', '100'], ['2024-25', String(b)], ['2025-26', String(c)], ['2026-27', String(d)]])],
      hints: ['Which figure becomes 100 now?'],
      working: [{ title: 'New trend percentage', text: `${d} ÷ ${b} × 100 = ${p2(percentOf(d, b))}` }],
      explanation: 'Divide every trend percentage by that of the new base year. The rupee figures are not needed.',
      answer: percentOf(d, b),
      errors: [
        err(100 + d - b, 'Took off the difference between the two bases.', 'The figures are percentages, so divide. Points cannot be moved from one base to another.', true),
        err(percentOf(d, c), 'Used 2025-26 as the new base.', 'The new base year is 2024-25.'),
        err(percentOf(c, b), 'Gave the figure of 2025-26.', 'The question asks for 2026-27.'),
        err((d * b) / 100, 'Multiplied by the figure of the new base year.', 'That moves the series the wrong way.'),
        err(percentChange(b, d), 'Gave the growth.', 'The trend percentage includes the 100 of the base.'),
      ],
    };
  },
  check: (q) => (val(q, '2026-27') * 100) / val(q, '2024-25'),
});

const yearGrowth = figureTemplate({
  id: 'F09.growth-of-one-year-from-the-trend',
  conceptId: 'c5',
  difficulty: 'medium',
  format: PERCENT,
  build(rng) {
    const [b, c, d] = [rng.int(108, 125), rng.int(130, 155), rng.int(162, 200)];
    const last = rng.bool();
    const [from, to] = last ? [c, d] : [b, c];
    return {
      text: `The net profit of ${pickCompany(rng)} has the trend percentages below. By what percentage did it grow from ${last ? '2025-26 to 2026-27' : '2024-25 to 2025-26'}?`,
      tables: [table(['Year', 'Trend percentage'], [['2023-24', '100'], ['2024-25', String(b)], ['2025-26', String(c)], ['2026-27', String(d)]])],
      hints: ['The growth of one year starts from the year before it.'],
      working: [{ title: 'Growth', text: `(${to} − ${from}) ÷ ${from} × 100 = ${p2(percentChange(from, to))}` }],
      explanation: `The trend rose by ${to - from} points, but these are points of the base year. The year itself started from ${from}.`,
      answer: percentChange(from, to),
      errors: [
        err(to - from, 'Gave the points between the two years.', 'Points are measured on the base year, not on the year before.', true),
        err(percentOf(to - from, to), 'Divided by the later year.', 'The growth starts from the earlier year.'),
        err(to - 100, 'Gave the growth since the base year.', 'The question asks for one year only.'),
        err(last ? percentChange(b, c) : percentChange(c, d), 'Read the wrong pair of years.', 'Check the two years in the question.'),
        err(percentChange(last ? b : 100, to), 'Started one year too early.', 'Use the year just before.'),
      ],
    };
  },
  check: (q) => {
    const m = /from (\d{4}-\d{2}) to (\d{4}-\d{2})/.exec(q.prompt.text);
    return (val(q, m?.[2] ?? '') / val(q, m?.[1] ?? '')) * 100 - 100;
  },
});

const figureFromTrend = figureTemplate({
  id: 'F09.figure-from-the-trend',
  conceptId: 'c5',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const [b, c] = [rng.pick([110, 120, 125, 130]), rng.pick([140, 145, 150, 160, 175])];
    const unit = K * rng.int(4, 30);
    return {
      text: `Sales of ${pickCompany(rng)} were ${rupees(b * unit)} in 2025-26. The trend percentages, with 2024-25 as the base year, are ${b} for 2025-26 and ${c} for 2026-27. What were the sales of 2026-27?`,
      hints: ['Find the sales of the base year first.'],
      working: [{ title: 'Base year', text: `${rupees(b * unit)} ÷ ${b}% = ${rupees(100 * unit)}` }, { title: '2026-27', text: `${rupees(100 * unit)} × ${c}% = ${rupees(c * unit)}` }],
      explanation: 'Both percentages are of the base year, so go back to the base year and then forward.',
      answer: c * unit,
      errors: [
        err((b * unit * c) / 100, `Took ${c}% of the sales of 2025-26.`, `The ${c} is a percentage of the base year.`, true),
        err((b * unit * (100 + c - b)) / 100, `Raised the sales of 2025-26 by ${c - b}%.`, `The ${c - b} points are points of the base year.`),
        err(100 * unit, 'Gave the sales of the base year.', 'One more step is needed.'),
        err((b * unit * b) / 100, 'Applied the trend percentage of 2025-26 once more.', `Use the ${c} of 2026-27, on the sales of the base year.`),
        err((b * unit * 100) / c, 'Divided by the later percentage.', 'That leads back in time.'),
      ],
    };
  },
  check: (q) => {
    const m = /are (\d+) for 2025-26 and (\d+)/.exec(q.prompt.text);
    return ((amounts(q)[0] ?? NaN) * Number(m?.[2])) / Number(m?.[1]);
  },
});

// ---------------------------------------------------------------- c6: tools read together

const grossProfitGrowth = figureTemplate({
  id: 'F09.gross-profit-growth-from-margin-and-sales',
  conceptId: 'c6',
  difficulty: 'complex',
  format: PERCENT,
  build(rng) {
    const m0 = rng.pick([20, 24, 25, 30, 32, 40]);
    const m1 = m0 + rng.pick([2, 3, 4, 5]);
    const g = rng.pick([10, 15, 20, 25, 30]);
    const answer = ((100 + g) * m1) / m0 - 100;
    if (Math.abs(answer - (g + m1 - m0)) < 2) return null;
    return {
      text: `The gross profit of ${pickCompany(rng)} was ${m0}% of net sales in 2025-26 and ${m1}% in 2026-27. Net sales grew by ${g}%. By what percentage did the gross profit in rupees grow?`,
      hints: ['Give the sales of 2025-26 the value 100.'],
      working: [
        { title: 'Gross profit of 2025-26', text: `${m0}% of 100 = ${m0}` },
        { title: 'Gross profit of 2026-27', text: `${m1}% of ${100 + g} = ${plain(((100 + g) * m1) / 100)}` },
        { title: 'Growth', text: `(${plain(((100 + g) * m1) / 100)} − ${m0}) ÷ ${m0} × 100 = ${p2(answer)}` },
      ],
      explanation: `Two things worked together: sales grew, and each rupee of sales left more. A margin that goes from ${m0}% to ${m1}% has itself grown by ${plain(percentChange(m0, m1))}%.`,
      answer,
      errors: [
        err(g + m1 - m0, 'Added the points of the margin to the growth of sales.', 'Points of margin and percent of growth have different bases.', true),
        err(percentChange(m0, m1), 'Looked at the margin only.', 'Sales grew as well.'),
        err(g, 'Looked at the sales only.', 'The margin rose as well.'),
        err(g + percentChange(m0, m1), 'Added the two growth rates.', 'They multiply, as the better margin is earned on the larger sales.'),
        err((100 + g) * (m1 / 100), 'Gave the gross profit per 100 of last year’s sales.', 'Compare it with the gross profit of last year.'),
      ],
    };
  },
  check: (q) => {
    const [m0 = NaN, m1 = NaN, g = NaN] = percents(q);
    return ((100 + g) * m1 - 100 * m0) / m0;
  },
});

const costTrend = figureTemplate({
  id: 'F09.share-from-two-trends',
  conceptId: 'c6',
  difficulty: 'complex',
  format: PERCENT,
  build(rng) {
    const s0 = rng.pick([5, 6, 8, 10, 12, 15, 20]);
    const [ts, te] = [rng.int(12, 18) * 10, rng.int(13, 24) * 10];
    const answer = (s0 * te) / ts;
    if (Math.abs(te - ts) < 20) return null;
    const what = rng.pick(['Selling expenses', 'Fuel costs', 'Employee costs', 'Freight charges'] as const);
    return {
      text: `${what} of ${pickCompany(rng)} were ${s0}% of net sales in the base year. This year the trend percentage of net sales is ${ts}, and that of ${what.toLowerCase()} is ${te}. What percentage of net sales does this cost take now?`,
      hints: ['Give the sales of the base year the value 100.'],
      working: [
        { title: 'Cost now', text: `${s0} × ${te} ÷ 100 = ${plain((s0 * te) / 100)}` },
        { title: 'Sales now', text: `100 × ${ts} ÷ 100 = ${ts}` },
        { title: 'Share', text: `${plain((s0 * te) / 100)} ÷ ${ts} × 100 = ${p2(answer)}` },
      ],
      explanation: `The cost grew ${te > ts ? 'faster' : 'more slowly'} than sales, so its share ${te > ts ? 'rose' : 'fell'}. A trend alone does not show how large a cost is.`,
      answer,
      errors: [
        err((s0 * te) / 100, 'Left the growth of sales out.', 'The sales are larger now, so the same cost would be a smaller share.', true),
        err((s0 * ts) / te, 'Turned the fraction upside down.', 'The trend of the cost goes above the line.'),
        err((s0 * (100 + te - ts)) / 100, 'Used the gap between the two trends.', 'Divide one trend by the other.'),
        err((s0 * ts) / 100, 'Used the trend of sales for the cost.', 'The cost has a trend of its own.'),
        err(s0, 'Took the share as unchanged.', 'The two trends differ, so the share has moved.'),
      ],
    };
  },
  check: (q) => {
    const m = /net sales is (\d+), and that of [\w ]+ is (\d+)/.exec(q.prompt.text);
    return ((percents(q)[0] ?? NaN) / Number(m?.[1])) * Number(m?.[2]);
  },
});

const marginEffect = computedTextTemplate({
  id: 'F09.why-gross-profit-changed',
  conceptId: 'c6',
  difficulty: 'complex',
  build(rng) {
    const s0 = 100 * K * rng.int(10, 40);
    const s1 = s0 + 100 * K * rng.int(2, 10);
    const [m0, d] = [rng.pick([25, 30, 35, 40]), rng.pick([2, 3, 4, 5])];
    const m1 = m0 - d;
    const [volume, margin] = [((s1 - s0) * m0) / 100, (s1 * d) / 100];
    const old = (s0 * d) / 100;
    if (volume === margin || old === volume || margin === (s0 * m0 - s1 * m1) / 100) return null;
    const say = (a: number, b: number) => `More sales: +${rupees(a)}. Lower margin: −${rupees(b)}`;
    return {
      text: `Net sales of ${pickCompany(rng)} rose from ${rupees(s0)} to ${rupees(s1)}, while gross profit fell from ${m0}% to ${m1}% of net sales. Split the change in gross profit into two parts.`,
      conventions: ['Value the growth in sales at the old margin, and the change in margin on the new sales.'],
      hints: ['What would the extra sales have earned if the margin had stayed the same?'],
      working: [
        { title: 'More sales', text: `${rupees(s1 - s0)} × ${m0}% = ${rupees(volume)}` },
        { title: 'Lower margin', text: `${rupees(s1)} × ${d}% = ${rupees(margin)}` },
        { title: 'Check', text: `Gross profit went from ${rupees((s0 * m0) / 100)} to ${rupees((s1 * m1) / 100)}, and ${rupees(volume)} − ${rupees(margin)} explains it.` },
      ],
      explanation: 'The two parts must add up to the whole change. Which part takes the overlap is a matter of the basis chosen, so the basis has to be stated.',
      correct: say(volume, margin),
      errors: [
        err(say(volume, old), 'Took the lower margin on the old sales.', 'The basis asks for the new sales. On the old sales the two parts do not add up to the change.', true),
        err(say(((s1 - s0) * m1) / 100, margin), 'Valued the extra sales at the new margin.', 'The basis asks for the old margin. The overlap is then counted twice.'),
        err(say(((s1 - s0) * m1) / 100, old), 'Exchanged the two bases.', 'The growth in sales goes with the old margin, and the change in margin with the new sales.'),
        err(say(s1 - s0, margin), 'Took the extra sales for extra profit.', 'Only the margin on them is profit.'),
      ],
    };
  },
  check: (q) => {
    const [s0 = NaN, s1 = NaN] = amounts(q);
    const [m0 = NaN, m1 = NaN] = percents(q);
    const volume = (s1 * m0 - s0 * m0) / 100;
    return `More sales: +${rupees(volume)}. Lower margin: −${rupees(volume - (s1 * m1 - s0 * m0) / 100)}`;
  },
});

// ---------------------------------------------------------------- c7: cautions

const realGrowth = figureTemplate({
  id: 'F09.growth-without-price-rise',
  conceptId: 'c7',
  difficulty: 'complex',
  format: PERCENT,
  build(rng) {
    const [ts, tp] = [rng.int(126, 180), rng.int(106, 122)];
    const answer = percentOf(ts, tp) - 100;
    if (answer < 5) return null;
    return {
      text: `Taking 2023-24 as 100, the net sales of ${pickCompany(rng)} stand at ${ts} in 2026-27, and its selling prices at ${tp}. By what percentage did the quantity sold grow?`,
      conventions: ['The mix of goods sold did not change.'],
      hints: ['Sales are quantity times price.'],
      working: [{ title: 'Quantity in percent of the base year', text: `${ts} ÷ ${tp} × 100 = ${p2(percentOf(ts, tp))}` }, { title: 'Growth', text: `${p2(percentOf(ts, tp))} − 100% = ${p2(answer)}` }],
      explanation: 'Part of the growth in rupees comes from higher prices. A trend in rupees should be cleared of price rises before it is called growth.',
      answer,
      errors: [
        err(ts - tp, 'Took one trend from the other.', 'Quantity and price multiply, so the trends have to be divided.', true),
        err(ts - 100, 'Took the growth in rupees for the growth in quantity.', 'Prices went up as well.'),
        err((ts * tp) / 100 - 100, 'Multiplied by the price trend.', 'The price rise has to be taken out, not put in twice.'),
        err(tp - 100, 'Gave the rise in prices.', 'The question asks for the quantity.'),
        err(percentOf(ts - tp, ts), 'Divided the gap by the trend of sales.', 'Divide one trend by the other, then take off 100.'),
      ],
    };
  },
  check: (q) => {
    const m = /stand at (\d+) in 2026-27, and its selling prices at (\d+)/.exec(q.prompt.text);
    return (100 * (Number(m?.[1]) - Number(m?.[2]))) / Number(m?.[2]);
  },
});

export const figureTemplates: Template[] = [
  changePercent, lastYear, profitChange, lineOfSales, profitFromShares, shareOfTotal, figureFromShare, trendPercent, rebase, yearGrowth, figureFromTrend, grossProfitGrowth, costTrend, marginEffect, realGrowth,
].map((t) => twoMarks(t));
