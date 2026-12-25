/**
 * C46 figure templates: the factors of return on equity (c2, c3), return on investment (c4), its base (c5),
 * residual income (c6) and what each measure makes a manager do (c7). Each `check` works the answer again
 * from the printed question.
 */
import { toDecimals } from '@/engine/math/round';
import { table } from '@/content/rich';
import { dupont, residualIncome, roi } from '@/engine/costing/divisions';
import { isWhole } from '@/engine/math/money';
import type { Template } from '../api';
import { PERCENT, RUPEES, amounts, computedTextTemplate, err, figureTemplate, grab, money, percents, pickFirm, rupees, val } from './costing.shared';
import { twoMarks } from './C22.shared';

const whole = (...xs: number[]) => xs.every((x) => isWhole(x) && x > 0);
/** A percentage that needs no rounding at two decimals. */
const exact = (x: number) => Math.abs(x * 100 - Math.round(x * 100)) < 1e-6;
const pct = (x: number) => `${Math.round(x * 100) / 100}%`;
const times = (x: number) => `${Math.round(x * 100) / 100} times`;
const TWO_PLACES = 'Percentages are rounded to two decimal places.';

const PLACES = ['North', 'South', 'East', 'West', 'Coastal', 'Hill', 'City', 'Rural'] as const;

// ---------------------------------------------------------------- c2: three factors

const roeWithDebt = figureTemplate({
  id: 'C46.roe-with-borrowed-assets',
  conceptId: 'c2',
  difficulty: 'medium',
  format: PERCENT,
  build(rng) {
    const [m, t, d] = [rng.pick([3, 4, 5, 6, 7.5, 8]), rng.pick([1.2, 1.5, 1.8, 2, 2.5]), rng.pick([20, 25, 37.5, 40, 60])];
    const k = 100 / (100 - d);
    const answer = m * t * k;
    if (!exact(answer)) return null;
    return {
      text: `${pickFirm(rng)} earns a net profit of ${m}% on its sales and turns over its total assets ${t} times a year. Loans and other liabilities pay for ${d}% of the total assets. The rest is owners’ equity. What is the return on equity?`,
      conventions: [TWO_PLACES],
      hints: ['What share of the assets do the owners pay for?', 'Equity multiplier = total assets ÷ equity.'],
      working: [
        { title: 'Return on total assets', text: `${m}% × ${t} = ${pct(m * t)}` },
        { title: 'Equity multiplier', text: `Equity is ${100 - d}% of assets, so the multiplier is 100 ÷ ${100 - d}` },
        { title: 'Return on equity', text: `${pct(m * t)} × 100 ÷ ${100 - d} = ${pct(answer)}` },
      ],
      explanation: `All the profit belongs to the owners, who paid for only ${100 - d}% of the assets. ${pct(m * t)} on assets is therefore ${pct(answer)} on equity.`,
      answer,
      errors: [
        err(m * t, 'Stopped at the return on total assets.', 'The owners paid for only a part of the assets, so the equity multiplier is still missing.', true),
        err((m * t * 100) / d, 'Divided by the share that was borrowed.', 'Equity is the share that is left after the liabilities.'),
        err((m * t * (100 + d)) / 100, 'Added the share of debt to the return.', 'The multiplier is assets ÷ equity, not 1 + the share of debt.'),
        err((m * t * (100 - d)) / 100, 'Multiplied by the share of equity.', 'A smaller equity makes the return on it larger.'),
        err(m * k, 'Left out the asset turnover.', 'The margin is earned on every turn of the assets.'),
      ],
    };
  },
  check(q) {
    // On sales of 100: profit, assets, equity.
    const [m = NaN, d = NaN] = percents(q);
    const assets = 100 / grab(q, /assets ([\d.]+) times/);
    return (100 * m) / (assets - (assets * d) / 100);
  },
});

const salesForTarget = figureTemplate({
  id: 'C46.sales-needed-for-a-target-roe',
  conceptId: 'c2',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const equity = rng.step(10_00_000, 40_00_000, 2_00_000);
    const k = rng.pick([1.5, 2, 2.5]);
    const assets = equity * k;
    const [was, now] = rng.pick([[6, 5], [8, 6], [10, 8], [5, 4], [8, 5], [12, 10], [10, 6]] as const);
    const target = rng.pick([15, 18, 20, 24, 30]);
    const answer = (equity * target) / now;
    const old = (equity * target) / was;
    const turnover = answer / assets;
    if (!whole(answer, old, assets) || turnover < 0.9 || turnover > 4 || !exact(turnover)) return null;
    return {
      text: `${pickFirm(rng)} has total assets of ${rupees(assets)}, and its equity multiplier is ${k}. A price cut will lower the net profit margin from ${was}% to ${now}% of sales. Assets and equity will not change. What sales does the firm need next year for a return on equity of ${target}%?`,
      hints: ['Return on equity = margin × asset turnover × equity multiplier.', 'Which margin will apply next year?'],
      working: [
        { title: 'Turnover needed', text: `${target}% ÷ (${now}% × ${k}) = ${times(turnover)}` },
        { title: 'Sales needed', text: `${rupees(assets)} × ${Math.round(turnover * 100) / 100} = ${rupees(answer)}` },
        { title: 'Check', text: `Equity is ${rupees(assets)} ÷ ${k} = ${rupees(equity)}. ${target}% of it is ${rupees((equity * target) / 100)}, which is ${now}% of the sales.` },
      ],
      explanation: `At a margin of ${now}% and a multiplier of ${k}, the assets have to be turned over ${times(turnover)}. That means sales of ${rupees(answer)}.`,
      answer,
      errors: [
        err(old, 'Used the old margin.', `Next year each rupee of sales leaves only ${now}%.`, true),
        err((assets * target) / now, 'Left out the equity multiplier.', 'The target is a return on equity, not on total assets.'),
        err(answer - old, 'Gave only the extra sales caused by the lower margin.', 'The question asks for the total sales of next year.'),
        err((equity * target) / (now * k), 'Applied the turnover to the equity.', 'Asset turnover is measured on total assets.'),
        err((assets * target) / was, 'Used the old margin and left out the multiplier.', 'Both matter for a return on equity.'),
      ],
    };
  },
  check(q) {
    const [, now = NaN, target = NaN] = percents(q);
    const equity = (amounts(q)[0] ?? NaN) / grab(q, /multiplier is ([\d.]+)\. A/);
    return (equity * target) / now;
  },
});

type Factor = 'margin' | 'turnover' | 'multiplier';
const FACTORS: Record<Factor, { label: string; why: string }> = {
  margin: { label: 'A higher profit margin', why: 'Net profit ÷ sales' },
  turnover: { label: 'Faster turnover of assets', why: 'Sales ÷ total assets' },
  multiplier: { label: 'More use of borrowed money', why: 'Total assets ÷ equity' },
};
const ALL_THREE = 'A rise in all three factors alike';

const factorBehind = computedTextTemplate({
  id: 'C46.what-raised-the-return-on-equity',
  conceptId: 'c2',
  difficulty: 'medium',
  build(rng) {
    const up = rng.pick(['margin', 'turnover', 'multiplier'] as const);
    const start = { margin: rng.pick([4, 5, 6, 8]), turnover: rng.pick([1.25, 1.5, 2, 2.5]), multiplier: rng.pick([1.5, 1.6, 2]) };
    const grow = rng.pick([1.25, 1.5, 1.75]);
    const slip = rng.pick([1, 0.96, 0.95]);
    const next = { ...start, [up]: start[up] * grow };
    const other = rng.pick((['margin', 'turnover'] as const).filter((f) => f !== up));
    next[other] *= slip;
    const equity = rng.step(20_00_000, 60_00_000, 4_00_000);
    const equity2 = rng.pick([equity, equity * 1.25]);
    const of = (f: typeof start, e: number) => {
      const assets = e * f.multiplier;
      const sales = assets * f.turnover;
      return { sales, netProfit: (sales * f.margin) / 100, assets, equity: e };
    };
    const [a, b] = [of(start, equity), of(next, equity2)];
    if (![a, b].every((x) => whole(x.sales / 100, x.netProfit / 100, x.assets / 100, x.equity / 100))) return null;
    const [d1, d2] = [dupont(a), dupont(b)];
    if (d2.roe < d1.roe * 1.1 || d2.roe > 60) return null;
    const say = (f: Factor, d: typeof d1) => (f === 'margin' ? pct(d[f]) : times(d[f]));
    const line = (label: string, f: (x: typeof a) => number) => [label, rupees(f(a)), rupees(f(b))];
    const errors = [
      ...(['margin', 'turnover', 'multiplier'] as const).filter((f) => f !== up).map((f, i) =>
        err(FACTORS[f].label, `Named ${f === 'multiplier' ? 'borrowing' : `the ${f === 'margin' ? 'profit margin' : 'asset turnover'}`} without working it out.`, `${FACTORS[f].why} ${say(f, d1) === say(f, d2) ? `stayed at ${say(f, d1)}` : `went from ${say(f, d1)} to ${say(f, d2)}`}, so it did not lift the return.`, i === 0 ? true : undefined)),
      err(ALL_THREE, 'Took a higher return as a sign that everything improved.', 'Work out each factor for both years. Only one of them rose.'),
    ];
    return {
      text: `The figures of ${pickFirm(rng)} for two years are given. Its return on equity rose from ${pct(d1.roe)} to ${pct(d2.roe)}. What brought this about?`,
      tables: [table(['Particulars', 'Last year', 'This year'], [
        line('Sales', (x) => x.sales), line('Net profit', (x) => x.netProfit), line('Total assets', (x) => x.assets), line('Owners’ equity', (x) => x.equity),
      ])],
      hints: ['Work out margin, asset turnover and equity multiplier for each year.'],
      working: [
        { title: 'Net profit margin', text: `${pct(d1.margin)}, then ${pct(d2.margin)}` },
        { title: 'Asset turnover', text: `${times(d1.turnover)}, then ${times(d2.turnover)}` },
        { title: 'Equity multiplier', text: `${times(d1.multiplier)}, then ${times(d2.multiplier)}` },
      ],
      explanation: `${FACTORS[up].label}. ${FACTORS[up].why} is the only one of the three factors that rose.${up === 'multiplier' ? ' The business itself earns no more on its assets, and the owners carry more risk.' : ''}`,
      correct: FACTORS[up].label,
      errors,
    };
  },
  check(q) {
    const at = (col: number) => ({ margin: val(q, 'Net profit', col) / val(q, 'Sales', col), turnover: val(q, 'Sales', col) / val(q, 'Total assets', col), multiplier: val(q, 'Total assets', col) / val(q, 'Owners’ equity', col) });
    const [a, b] = [at(1), at(2)];
    const rose = (Object.keys(FACTORS) as Factor[]).filter((f) => b[f] > a[f] * 1.001);
    return rose.length === 1 ? FACTORS[rose[0] as Factor].label : '';
  },
});

// ---------------------------------------------------------------- c3: five factors

const burden = figureTemplate({
  id: 'C46.one-factor-of-the-five',
  conceptId: 'c3',
  difficulty: 'easy',
  format: PERCENT,
  build(rng) {
    const sales = rng.step(20_00_000, 80_00_000, 5_00_000);
    const op = (sales * rng.pick([10, 12, 15, 16, 20])) / 100;
    const interest = (op * rng.pick([10, 15, 20, 25, 30])) / 100;
    const before = op - interest;
    const net = (before * (100 - rng.pick([20, 25, 30, 35]))) / 100;
    if (!whole(op, interest, before, net)) return null;
    const ask = rng.pick(['tax', 'interest'] as const);
    const answer = ask === 'tax' ? (100 * net) / before : (100 * before) / op;
    if (!exact(answer)) return null;
    const name = ask === 'tax' ? 'tax burden' : 'interest burden';
    return {
      text: `From the figures of ${pickFirm(rng)}, find the **${name}** ratio, one of the five factors of return on equity. Give it as a percentage.`,
      tables: [money([['Sales', sales], ['Operating profit', op], ['Interest', interest], ['Tax', before - net], ['Net profit', net]])],
      conventions: [TWO_PLACES],
      hints: [ask === 'tax' ? 'How much of the profit before tax is left after tax?' : 'How much of the operating profit is left after interest?'],
      working: [
        { title: 'Profit before tax', text: `${rupees(op)} - ${rupees(interest)} = ${rupees(before)}` },
        { title: `The ${name}`, text: ask === 'tax' ? `${rupees(net)} ÷ ${rupees(before)} = ${pct(answer)}` : `${rupees(before)} ÷ ${rupees(op)} = ${pct(answer)}` },
      ],
      explanation: `The ${name} is the share of profit ${ask === 'tax' ? 'before tax that is left after tax' : 'from operations that is left after interest'}: ${pct(answer)}. A higher figure means a lighter burden.`,
      answer,
      errors: [
        err(100 - answer, `Gave the share that goes in ${ask}.`, 'In spite of its name, the ratio shows what is left, so that the five factors can be multiplied.', true),
        err((100 * net) / op, 'Ran the interest and the tax burden together.', 'Net profit ÷ operating profit is the product of the two ratios.'),
        err(ask === 'tax' ? (100 * before) / op : (100 * net) / before, `Gave the ${ask === 'tax' ? 'interest' : 'tax'} burden.`, 'Interest is taken off first, then tax. Each step has a ratio of its own.'),
        err(ask === 'tax' ? 100 - (100 * (before - net)) / op : 100 - (100 * interest) / before, `Measured the ${ask} on the wrong profit.`, ask === 'tax' ? 'Tax is a share of the profit after interest.' : 'Interest is taken from the operating profit.'),
      ],
    };
  },
  check(q) {
    const before = val(q, 'Operating profit') - val(q, 'Interest');
    return /tax burden/.test(q.prompt.text) ? 100 - (100 * val(q, 'Tax')) / before : (100 * before) / val(q, 'Operating profit');
  },
});

const fiveFactors = figureTemplate({
  id: 'C46.roe-from-five-factors',
  conceptId: 'c3',
  difficulty: 'medium',
  format: PERCENT,
  build(rng) {
    const [o, i, t] = [rng.pick([8, 10, 12, 15]), rng.pick([10, 15, 20, 25]), rng.pick([20, 25, 30])];
    const [turn, k] = [rng.pick([1.2, 1.5, 2]), rng.pick([1.5, 1.6, 2, 2.5])];
    const roe = (x: number) => (o * x * turn * k) / 10_000;
    const answer = roe((100 - i) * (100 - t));
    if (!exact(answer) || answer > 50) return null;
    return {
      text: `${pickFirm(rng)} earns an operating profit of ${o}% on sales. Interest takes ${i}% of the operating profit, and tax takes ${t}% of the profit after interest. Total assets are turned over ${turn} times a year and are ${k} times the equity. What is the return on equity?`,
      conventions: [TWO_PLACES],
      hints: ['Turn interest and tax into the share that is left.', 'Then multiply all five factors.'],
      working: [
        { title: 'Shares left', text: `Interest burden ${100 - i}%, tax burden ${100 - t}%` },
        { title: 'Net profit margin', text: `${o}% × ${(100 - i) / 100} × ${(100 - t) / 100} = ${Math.round((o * (100 - i) * (100 - t)) / 10) / 1000}%` },
        { title: 'Return on equity', text: `That margin × ${turn} × ${k} = ${pct(answer)}` },
      ],
      explanation: `Operating margin, interest burden, tax burden, asset turnover and equity multiplier multiply to ${pct(answer)}.`,
      answer,
      errors: [
        err(roe(100 * (100 - i - t)), 'Took interest and tax together off the operating profit.', `Tax is ${t}% of the profit **after** interest, not of the whole operating profit.`, true),
        err(roe(100 * (100 - t)), 'Left out the interest burden.', 'Lenders are paid before the owners.'),
        err(roe(100 * (100 - i)), 'Left out the tax burden.', 'The return on equity is measured after tax.'),
        err(roe((100 - i) * (100 - t)) / k, 'Stopped at the return on total assets.', 'The equity multiplier turns it into a return on equity.'),
        err(roe((100 - i) * (100 - t)) / turn, 'Left out the asset turnover.', 'The margin is earned on every turn of the assets.'),
      ],
    };
  },
  check(q) {
    const [o = NaN, i = NaN, t = NaN] = percents(q);
    const sales = 1000;
    const before = (sales * o * (1 - i / 100)) / 100;
    const equity = sales / grab(q, /over ([\d.]+) times a year/) / grab(q, /are ([\d.]+) times the equity/);
    return (100 * (before - (before * t) / 100)) / equity;
  },
});

const cheaperLoan = figureTemplate({
  id: 'C46.roe-after-a-cheaper-loan',
  conceptId: 'c3',
  difficulty: 'complex',
  format: PERCENT,
  build(rng) {
    const equity = rng.step(20_00_000, 50_00_000, 5_00_000);
    const loan = rng.step(10_00_000, 40_00_000, 5_00_000);
    const [was, now] = rng.pick([[14, 10], [12, 9], [15, 10], [13, 9], [12, 8], [16, 11]] as const);
    const tax = rng.pick([20, 25, 30, 40]);
    const op = rng.step(6_00_000, 20_00_000, 1_00_000);
    const net = (r: number, t = tax) => ((op - (loan * r) / 100) * (100 - t)) / 100;
    const on = (n: number) => (100 * n) / equity;
    const answer = on(net(now));
    if (net(was) < 1_50_000 || !exact(answer) || !exact(on(net(was))) || answer > 45) return null;
    const saving = (loan * (was - now)) / 100;
    return {
      text: `${pickFirm(rng)} has owners’ equity of ${rupees(equity)} and a loan of ${rupees(loan)} at ${was}% interest. Its operating profit is ${rupees(op)} a year. Another bank offers to replace the loan with one at ${now}%. What will the return on equity be with the new loan?`,
      conventions: [`Income tax is ${tax}% of the profit after interest.`, 'Nothing else changes. Take equity at the figure given.', TWO_PLACES],
      hints: ['Which of the five factors does the new loan change?', 'What does the saving in interest do to the tax?'],
      working: [
        { title: 'Profit after interest', text: `${rupees(op)} - ${rupees((loan * now) / 100)} = ${rupees(op - (loan * now) / 100)}` },
        { title: 'Net profit', text: `${100 - tax}% of it = ${rupees(net(now))}` },
        { title: 'Return on equity', text: `${rupees(net(now))} ÷ ${rupees(equity)} = ${pct(answer)}, against ${pct(on(net(was)))} before` },
      ],
      explanation: `Interest falls by ${rupees(saving)}, but tax takes ${tax}% of that saving. The return rises from ${pct(on(net(was)))} to ${pct(answer)}. Only the interest burden has changed.`,
      answer,
      errors: [
        err(on(net(was) + saving), 'Added the whole saving in interest to the net profit.', `With less interest, more profit is taxed: ${tax}% of the saving goes in tax.`, true),
        err(on(net(now, 0)), 'Forgot the tax.', 'Return on equity uses the profit after tax.'),
        err((100 * net(now)) / (equity + loan), 'Divided by equity and loan together.', 'The profit left after interest belongs to the owners alone.'),
        err(on(net(was)), 'Kept the interest on the old loan.', `The new loan costs ${now}%.`),
        err(on((op * (100 - tax)) / 100), 'Left out the interest.', 'It is paid before the owners get anything.'),
      ],
    };
  },
  check(q) {
    const [equity = NaN, loan = NaN, op = NaN] = amounts(q);
    const now = percents(q)[1] ?? NaN;
    const tax = Number(/is (\d+)% of/.exec(q.conventions[0] ?? '')?.[1]);
    return ((100 - tax) * (op - (loan * now) / 100)) / equity;
  },
});

// ---------------------------------------------------------------- c4: return on investment

const assetsFromRoi = figureTemplate({
  id: 'C46.assets-from-margin-and-roi',
  conceptId: 'c4',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const [m, r] = rng.pick([[8, 20], [10, 25], [10, 15], [12, 18], [6, 15], [12, 30], [8, 12], [10, 20], [9, 18], [8, 24]] as const);
    const profit = m * r * 200 * rng.int(5, 40);
    const sales = (profit * 100) / m;
    const answer = (profit * 100) / r;
    if (!whole(sales, answer) || sales < 10_00_000) return null;
    const place = rng.pick(PLACES);
    return {
      text: `The ${place} division of ${pickFirm(rng)} made sales of ${rupees(sales)} at a profit margin of ${m}%. Its return on investment was ${r}%. What were its operating assets?`,
      hints: ['Return on investment = margin × asset turnover.', 'You could also find the profit first.'],
      working: [
        { title: 'Asset turnover', text: `${r}% ÷ ${m}% = ${times(r / m)}` },
        { title: 'Operating assets', text: `${rupees(sales)} ÷ ${Math.round((r / m) * 100) / 100} = ${rupees(answer)}` },
        { title: 'Check', text: `Profit ${rupees(profit)} is ${r}% of ${rupees(answer)}.` },
      ],
      explanation: `The assets were turned over ${times(r / m)} to lift a margin of ${m}% to a return of ${r}%. So they were ${rupees(answer)}.`,
      answer,
      errors: [
        err((sales * r) / m, 'Multiplied sales by the turnover.', 'Turnover is sales ÷ assets, so assets are sales ÷ turnover.', true),
        err((sales * r) / 100, 'Took the return as a share of sales.', 'Return on investment is a percentage of assets. The margin is a percentage of sales.'),
        err(profit, 'Stopped at the profit.', `This is ${m}% of sales. The assets are the amount of which it is ${r}%.`),
        err(sales, 'Took assets as equal to sales.', `Then the return would be the same as the margin, ${m}%.`),
        err((sales * (r - m)) / 100, 'Used the difference between the two rates.', 'The two rates are linked by multiplication, not by subtraction.'),
      ],
    };
  },
  check(q) {
    const [m = NaN, r = NaN] = percents(q);
    return ((amounts(q)[0] ?? NaN) * m) / r;
  },
});

const release = figureTemplate({
  id: 'C46.assets-to-release-for-a-target-roi',
  conceptId: 'c4',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const assets = rng.step(20_00_000, 90_00_000, 5_00_000);
    const [now, target] = rng.pick([[12, 15], [15, 20], [16, 20], [18, 24], [12, 16], [15, 25], [18, 20], [14, 20], [10, 16]] as const);
    const profit = (assets * now) / 100;
    const left = (profit * 100) / target;
    const answer = assets - left;
    if (!whole(profit, left, answer)) return null;
    return {
      text: `The ${rng.pick(PLACES)} division of ${pickFirm(rng)} earned ${rupees(profit)} on operating assets of ${rupees(assets)}. Its head thinks that some of the stock and machines are idle. What value of assets must be released to reach a return on investment of ${target}%?`,
      conventions: ['The assets are released at book value, the money goes back to head office, and the profit stays the same.'],
      hints: [`On what assets would the same profit be ${target}%?`],
      working: [
        { title: 'Present return', text: `${rupees(profit)} ÷ ${rupees(assets)} = ${now}%` },
        { title: 'Assets that the profit can support', text: `${rupees(profit)} ÷ ${target}% = ${rupees(left)}` },
        { title: 'To release', text: `${rupees(assets)} - ${rupees(left)} = ${rupees(answer)}` },
      ],
      explanation: `${rupees(profit)} is ${target}% of ${rupees(left)}, so assets of ${rupees(answer)} must go.`,
      answer,
      errors: [
        err((assets * (target - now)) / 100, 'Took the gap between the two rates as a share of the assets.', 'That is the extra profit needed if the assets stay as they are.', true),
        err(left, 'Gave the assets that remain.', 'The question asks how much must be released.'),
        err(profit, 'Released assets equal to the profit.', 'Profit and assets are linked through the target rate.'),
        err((assets * (target - now)) / now, 'Measured the gap on the present rate.', `The profit supports ${now}/${target} of the present assets, so the gap is measured on ${target}.`),
      ],
    };
  },
  check(q) {
    const [profit = NaN, assets = NaN] = amounts(q);
    return (assets * (percents(q)[0] ?? NaN) - 100 * profit) / (percents(q)[0] ?? NaN);
  },
});

// ---------------------------------------------------------------- c5: the base

const averageBook = figureTemplate({
  id: 'C46.roi-on-average-book-value',
  conceptId: 'c5',
  difficulty: 'medium',
  format: PERCENT,
  build(rng) {
    const dep = rng.step(2_00_000, 6_00_000, 50_000);
    const life = rng.pick([8, 10]);
    const cost = dep * life;
    const before = dep * rng.int(2, 4);
    const [open, close] = [cost - before, cost - before - dep];
    const avg = (open + close) / 2;
    const profit = rng.step(3_00_000, 15_00_000, 10_000);
    const answer = roi(profit, avg);
    if (answer < 10 || answer > 35 || Math.abs(((answer * 100) % 1) - 0.5) < 0.02) return null;
    return {
      text: `At the start of the year the plant of a division of ${pickFirm(rng)} stood at a cost of ${rupees(cost)}, with accumulated depreciation of ${rupees(before)}. Depreciation for the year was ${rupees(dep)}, and profit after it was ${rupees(profit)}. What was the return on investment on the **average book value** of the plant?`,
      conventions: ['The division has no other assets, and it bought and sold no plant in the year.', TWO_PLACES],
      hints: ['Book value = cost less accumulated depreciation.', 'Find it at both ends of the year.'],
      working: [
        { title: 'Book values', text: `Start ${rupees(open)}; end ${rupees(open)} - ${rupees(dep)} = ${rupees(close)}` },
        { title: 'Average', text: `(${rupees(open)} + ${rupees(close)}) ÷ 2 = ${rupees(avg)}` },
        { title: 'Return', text: `${rupees(profit)} ÷ ${rupees(avg)} = ${toDecimals(answer, 2)}%` },
      ],
      explanation: `The average book value is ${rupees(avg)}, which gives a return of ${toDecimals(answer, 2)}%.`,
      answer,
      errors: [
        err(roi(profit, open), 'Used the book value at the start.', 'The question asks for the average of the start and the end.', true),
        err(roi(profit, close), 'Used the book value at the end.', 'The question asks for the average of the start and the end.'),
        err(roi(profit, cost), 'Used the original cost.', 'Cost is the gross value. Book value is what is left after depreciation.'),
        err(roi(profit - dep, avg), 'Took off depreciation a second time.', 'The profit given is already after depreciation.'),
        err(roi(profit, cost - dep / 2), 'Left out the depreciation of earlier years.', 'Accumulated depreciation has already lowered the book value.'),
      ],
    };
  },
  check(q) {
    const [cost = NaN, before = NaN, dep = NaN, profit = NaN] = amounts(q);
    return (100 * profit) / (cost - before - dep / 2);
  },
});

const ageing = figureTemplate({
  id: 'C46.roi-as-a-machine-ages',
  conceptId: 'c5',
  difficulty: 'complex',
  format: PERCENT,
  build(rng) {
    const life = rng.pick([5, 8, 10]);
    const dep = rng.step(50_000, 2_00_000, 10_000);
    const cost = dep * life;
    const year = rng.pick([3, 4]);
    const profit = (cost * rng.pick([8, 9, 10, 12, 14])) / 100;
    const book = cost - dep * (year - 1);
    const answer = roi(profit, book);
    const cash = profit + dep;
    if (!whole(profit) || Math.abs(((answer * 100) % 1) - 0.5) < 0.02) return null;
    const nth = year === 3 ? 'third' : 'fourth';
    return {
      text: `A division of ${pickFirm(rng)} runs a machine that cost ${rupees(cost)}. It earns ${rupees(cash)} a year **before** depreciation, the same in every year of its life of ${life} years. What return on investment will it show in its ${nth} year?`,
      conventions: ['Straight-line depreciation with no scrap value. Return is profit after depreciation ÷ book value at the start of that year.', TWO_PLACES],
      hints: ['Find the yearly depreciation and the profit after it.', `How many years of depreciation have gone by when the ${nth} year starts?`],
      working: [
        { title: 'Profit', text: `Depreciation ${rupees(cost)} ÷ ${life} = ${rupees(dep)}; profit ${rupees(cash)} - ${rupees(dep)} = ${rupees(profit)}` },
        { title: `Book value at the start of the ${nth} year`, text: `${rupees(cost)} - ${year - 1} × ${rupees(dep)} = ${rupees(book)}` },
        { title: 'Return', text: `${rupees(profit)} ÷ ${rupees(book)} = ${toDecimals(answer, 2)}%` },
      ],
      explanation: `The machine earns no more than before, but its book value has shrunk to ${rupees(book)}. The return has climbed from ${pct(roi(profit, cost))} in the first year to ${toDecimals(answer, 2)}%.`,
      answer,
      errors: [
        err(roi(cash, book), 'Used the earnings before depreciation.', `Depreciation of ${rupees(dep)} a year has to be taken off first.`, true),
        err(roi(profit, cost), 'Kept the original cost as the base.', `That is the return of the first year. By now ${year - 1} years of depreciation have gone.`),
        err(roi(profit, book - dep), `Used the book value at the end of the ${nth} year.`, 'The question measures it at the start of the year.'),
        err(roi(profit, book + dep), 'Took one year of depreciation too few.', `At the start of the ${nth} year, ${year - 1} years have passed.`),
        err(roi(cash, cost), 'Left out depreciation altogether.', 'It lowers both the profit and the book value.'),
      ],
    };
  },
  check(q) {
    const [cost = NaN, cash = NaN] = amounts(q);
    const life = grab(q, /life of (\d+) years/);
    const gone = /third/.test(q.prompt.text) ? 2 : 3;
    return (100 * (cash * life - cost)) / (cost * (life - gone));
  },
});

const lateEntries = figureTemplate({
  id: 'C46.roi-after-entries-left-out',
  conceptId: 'c5',
  difficulty: 'complex',
  format: PERCENT,
  build(rng) {
    const assets = rng.step(20_00_000, 60_00_000, 1_00_000);
    const profit = rng.step(3_00_000, 12_00_000, 20_000);
    const book = rng.step(1_00_000, 4_00_000, 20_000);
    const gain = rng.step(40_000, 1_60_000, 20_000);
    const price = book + gain;
    const bought = rng.step(5_00_000, 12_00_000, 50_000);
    const answer = roi(profit + gain, assets + gain);
    if (answer < 10 || answer > 35 || Math.abs(((answer * 100) % 1) - 0.5) < 0.02) return null;
    return {
      text: `A division of ${pickFirm(rng)} reports a profit of ${rupees(profit)} and net assets of ${rupees(assets)} at the end of the year. Then it is found that two entries are missing. An old machine with a book value of ${rupees(book)} was sold for ${rupees(price)} in cash, and a new one was bought for ${rupees(bought)} in cash. What is the right return on investment?`,
      conventions: ['Return is profit ÷ net assets at the end of the year. Cash is part of the net assets.', 'No depreciation is charged on either machine for the year. A gain on the sale counts as profit.', TWO_PLACES],
      hints: ['What does each entry do to cash, and what to machines?', 'Which of the two entries changes the profit?'],
      working: [
        { title: 'Gain on the sale', text: `${rupees(price)} - ${rupees(book)} = ${rupees(gain)}` },
        { title: 'Profit', text: `${rupees(profit)} + ${rupees(gain)} = ${rupees(profit + gain)}` },
        { title: 'Net assets', text: `${rupees(assets)} + ${rupees(gain)} = ${rupees(assets + gain)}. The purchase only turns cash into a machine.` },
        { title: 'Return', text: `${rupees(profit + gain)} ÷ ${rupees(assets + gain)} = ${toDecimals(answer, 2)}%` },
      ],
      explanation: `Only the gain of ${rupees(gain)} changes the totals, and it adds to the profit and to the net assets alike. The return is ${toDecimals(answer, 2)}%.`,
      answer,
      errors: [
        err(roi(profit + gain, assets - book + bought), 'Added the new machine and left out the cash that moved.', 'Cash falls by the price of the new machine and rises by the price of the old one.', true),
        err(roi(profit + gain, assets), 'Added the gain to the profit only.', 'The sale brought in more cash than the book value that left, so net assets rise too.'),
        err(roi(profit, assets), 'Left the reported figures as they were.', 'The sale brought a gain, which is missing from the profit and the net assets.'),
        err(roi(profit + price, assets + price), 'Took the whole price of the old machine as a gain.', 'Its book value has to come off first.'),
        err(roi(profit + gain, assets + gain - bought), 'Took the price of the new machine off the net assets.', 'The cash has gone, but the machine has come.'),
      ],
    };
  },
  check(q) {
    const [profit = NaN, assets = NaN, book = NaN, price = NaN, bought = NaN] = amounts(q);
    const [cash, machines] = [price - bought, bought - book];
    return (100 * (profit + price - book)) / (assets + cash + machines);
  },
});

// ---------------------------------------------------------------- c6: residual income

const yearRi = figureTemplate({
  id: 'C46.residual-income-of-a-year',
  conceptId: 'c6',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const open = rng.step(20_00_000, 60_00_000, 1_00_000);
    const close = open + rng.pick([-1, 1]) * rng.step(4_00_000, 12_00_000, 2_00_000);
    const rate = rng.pick([10, 12, 14, 15, 16]);
    const avg = (open + close) / 2;
    const charge = (avg * rate) / 100;
    const profit = Math.round((charge * (1.3 + rng.next())) / 5000) * 5000;
    const answer = residualIncome(profit, avg, rate);
    if (!whole(charge, answer) || answer < 50_000 || Math.abs(answer - charge) < 5000) return null;
    return {
      text: `The ${rng.pick(PLACES)} division of ${pickFirm(rng)} earned an operating profit of ${rupees(profit)}. Its operating assets were ${rupees(open)} at the start of the year and ${rupees(close)} at the end. The company requires ${rate}% on **average** operating assets. What is the residual income?`,
      hints: ['Find the average assets first.', 'Residual income = profit less a charge for the assets used.'],
      working: [
        { title: 'Average assets', text: `(${rupees(open)} + ${rupees(close)}) ÷ 2 = ${rupees(avg)}` },
        { title: 'Charge', text: `${rate}% of ${rupees(avg)} = ${rupees(charge)}` },
        { title: 'Residual income', text: `${rupees(profit)} - ${rupees(charge)} = ${rupees(answer)}` },
      ],
      explanation: `The assets should have earned ${rupees(charge)}. The division earned ${rupees(answer)} more than that.`,
      answer,
      errors: [
        err(residualIncome(profit, close, rate), 'Charged the closing assets.', 'The company asks for a return on the average of the year.', true),
        err(residualIncome(profit, open, rate), 'Charged the opening assets.', 'The company asks for a return on the average of the year.'),
        err(charge, 'Gave the charge for the assets.', 'This is what the assets should earn. Residual income is the profit above it.'),
        err((profit * (100 - rate)) / 100, `Took ${rate}% off the profit.`, 'The rate applies to the assets, not to the profit.'),
        err(residualIncome(profit, open + close, rate), 'Added the two balances and did not halve them.', 'They are the same assets seen twice.'),
      ],
    };
  },
  check(q) {
    const [p = NaN, a = NaN, b = NaN] = amounts(q);
    return p - ((a + b) * (percents(q)[0] ?? NaN)) / 200;
  },
});

const rateBehind = figureTemplate({
  id: 'C46.required-rate-behind-residual-income',
  conceptId: 'c6',
  difficulty: 'medium',
  format: PERCENT,
  build(rng) {
    const assets = rng.step(20_00_000, 80_00_000, 5_00_000);
    const [r, req] = [rng.pick([18, 20, 22, 24, 25]), rng.pick([8, 9, 10, 11, 12, 13, 14, 15])];
    const profit = (assets * r) / 100;
    const ri = residualIncome(profit, assets, req);
    if (!whole(profit, ri) || r - req === req) return null;
    return {
      text: `A division of ${pickFirm(rng)} has operating assets of ${rupees(assets)}. It reports a profit of ${rupees(profit)} and a residual income of ${rupees(ri)}. What rate of return does the company require on its assets?`,
      conventions: [TWO_PLACES],
      hints: ['What charge was taken off the profit?', 'That charge is the required rate × the assets.'],
      working: [
        { title: 'Charge', text: `${rupees(profit)} - ${rupees(ri)} = ${rupees(profit - ri)}` },
        { title: 'Required rate', text: `${rupees(profit - ri)} ÷ ${rupees(assets)} = ${req}%` },
      ],
      explanation: `The charge of ${rupees(profit - ri)} is ${req}% of the assets. The division itself earns ${r}%.`,
      answer: req,
      errors: [
        err(r - req, 'Divided the residual income by the assets.', 'That is the return earned above the required rate.', true),
        err(r, 'Gave the return on investment.', 'This is what the division earns, not what the company asks for.'),
        err(2 * r - req, 'Added the residual income to the profit.', 'It is what is left of the profit after the charge.'),
        err((100 * ri) / profit, 'Took the residual income as a share of the profit.', 'The rate is measured on the assets.'),
        err((100 * (profit - ri)) / profit, 'Took the charge as a share of the profit.', 'The rate is measured on the assets.'),
      ],
    };
  },
  check(q) {
    const [a = NaN, p = NaN, ri = NaN] = amounts(q);
    return (100 * (p - ri)) / a;
  },
});

const controllable = figureTemplate({
  id: 'C46.residual-income-of-the-manager',
  conceptId: 'c6',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const sales = rng.step(60_00_000, 1_50_00_000, 5_00_000);
    const variable = (sales * rng.pick([50, 55, 60])) / 100;
    const fixed = rng.step(4_00_000, 10_00_000, 50_000);
    const dep = rng.step(2_00_000, 6_00_000, 50_000);
    const head = rng.step(3_00_000, 9_00_000, 50_000);
    const own = rng.step(40_00_000, 90_00_000, 5_00_000);
    const shared = rng.step(10_00_000, 25_00_000, 5_00_000);
    const rate = rng.pick([10, 12, 14, 15]);
    const profit = sales - variable - fixed - dep;
    const answer = residualIncome(profit, own, rate);
    const full = residualIncome(profit - head, own + shared, rate);
    if (!whole(answer, full, profit - head) || answer < 4_00_000) return null;
    return {
      text: `From the figures below, find the residual income by which the **manager** of the ${rng.pick(PLACES)} division of ${pickFirm(rng)} should be judged. The manager decides on everything except the last two items. The company requires ${rate}% on assets.`,
      tables: [money([
        ['Sales', sales], ['Variable costs', variable], ['Fixed costs of the division', fixed], ['Depreciation of division assets', dep], ['Assets of the division', own], ['Share of head office costs', head], ['Share of head office assets', shared],
      ])],
      conventions: ['Managers are judged only on what they can control.'],
      hints: ['Which costs and which assets does the manager control?', 'Leave the head office items out of both profit and assets.'],
      working: [
        { title: 'Controllable profit', text: `${rupees(sales)} - ${rupees(variable)} - ${rupees(fixed)} - ${rupees(dep)} = ${rupees(profit)}` },
        { title: 'Charge', text: `${rate}% of ${rupees(own)} = ${rupees((own * rate) / 100)}` },
        { title: 'Residual income', text: `${rupees(profit)} - ${rupees((own * rate) / 100)} = ${rupees(answer)}` },
      ],
      explanation: `The manager answers for a profit of ${rupees(profit)} and for assets of ${rupees(own)}: a residual income of ${rupees(answer)}. After head office items, ${rupees(full)} is left, which says something about the division but not about its manager.`,
      answer,
      errors: [
        err(residualIncome(profit - head, own, rate), 'Took off the share of head office costs.', 'Head office fixes this share. The manager cannot change it.', true),
        err(residualIncome(profit, own + shared, rate), 'Charged the manager for head office assets.', 'The manager does not decide on these assets.'),
        err(full, 'Counted both head office items.', 'That measures the division as a whole, not its manager.'),
        err(residualIncome(profit + dep, own, rate), 'Left out depreciation.', 'The assets are under the manager’s control, and so is the cost of using them.'),
        err(profit, 'Stopped at the controllable profit.', `The assets must also earn ${rate}%.`),
      ],
    };
  },
  check: (q) => val(q, 'Sales') - val(q, 'Variable costs') - val(q, 'Fixed costs of the division') - val(q, 'Depreciation of division assets') - (val(q, 'Assets of the division') * (percents(q)[0] ?? NaN)) / 100,
});

// ---------------------------------------------------------------- c7: what the measure makes a manager do

const bestBy = computedTextTemplate({
  id: 'C46.best-division-by-each-measure',
  conceptId: 'c7',
  difficulty: 'medium',
  build(rng) {
    const names = ['P', 'Q', 'R'];
    const divisions = names.map(() => {
      const assets = rng.step(10_00_000, 90_00_000, 5_00_000);
      return { assets, profit: (assets * rng.int(13, 30)) / 100 };
    });
    const rate = rng.pick([10, 12]);
    const r = divisions.map((d) => roi(d.profit, d.assets));
    const ri = divisions.map((d) => residualIncome(d.profit, d.assets, rate));
    const top = (xs: number[]) => xs.indexOf(Math.max(...xs));
    const clear = (xs: number[], gap: number) => {
      const [a = 0, b = 0] = [...xs].sort((x, y) => y - x);
      return a - b >= gap;
    };
    const [a, b] = [top(r), top(ri)];
    if (a === b || !clear(r, 1) || !clear(ri, 20_000) || !divisions.every((d) => whole(d.profit))) return null;
    const [x, y] = [names[a], names[b]];
    const rows = divisions.map((d, i) => [names[i] as string, rupees(d.assets), rupees(d.profit)]);
    const list = (f: (i: number) => string) => names.map((n, i) => `${n} ${f(i)}`).join(', ');
    return {
      text: `Three divisions of ${pickFirm(rng)} report the figures below. The company requires ${rate}% on assets. Which division is best by return on investment (ROI), and which by residual income (RI)?`,
      tables: [table(['Division', 'Assets', 'Profit'], rows)],
      hints: ['Work out both measures for all three.', 'A big division can earn a large surplus at a modest rate.'],
      working: [
        { title: 'ROI', text: list((i) => `${pct(r[i] as number)}`) },
        { title: 'RI', text: list((i) => rupees(ri[i] as number)) },
      ],
      explanation: `${x} earns the highest rate. ${y} earns the largest amount above the ${rate}% that its assets must bring.`,
      correct: `${x} by ROI, ${y} by RI`,
      errors: [
        err(`${x} by ROI, ${x} by RI`, 'Took it that the highest rate also gives the largest surplus.', `${y} has more assets, so its smaller margin over ${rate}% comes to more money.`, true),
        err(`${y} by ROI, ${y} by RI`, 'Took the larger surplus as proof of a better rate.', `${y} earns ${pct(r[b] as number)} on its assets, against ${pct(r[a] as number)} for ${x}.`),
        err(`${y} by ROI, ${x} by RI`, 'Exchanged the two measures.', 'ROI is a rate, and RI an amount of money.'),
      ],
    };
  },
  check(q) {
    const rows = (q.prompt.tables?.[0]?.rows ?? []).map((r) => ({ n: r[0] as string, a: Number(r[1]?.replace(/[₹ ,]/g, '')), p: Number(r[2]?.replace(/[₹ ,]/g, '')) }));
    const by = (f: (x: (typeof rows)[number]) => number) => [...rows].sort((x, y) => f(y) - f(x))[0]?.n;
    const rate = percents(q)[0] ?? NaN;
    return `${by((x) => x.p / x.a)} by ROI, ${by((x) => 100 * x.p - rate * x.a)} by RI`;
  },
});

const againstCompany = computedTextTemplate({
  id: 'C46.which-manager-acts-against-the-company',
  conceptId: 'c7',
  difficulty: 'complex',
  build(rng) {
    const names = rng.shuffle(PLACES).slice(0, 2) as [string, string];
    const want = rng.pick([12, 14, 15, 16]);
    const one = () => {
      const assets = rng.step(20_00_000, 60_00_000, 5_00_000);
      const cost = rng.step(5_00_000, 15_00_000, 5_00_000);
      const wrong = rng.bool();
      // A wrong choice: the project lies between the division's present rate and the required one.
      const high = rng.bool();
      const now = high ? want + rng.int(5, 12) : want - rng.int(4, 6);
      const project = wrong ? (high ? want + rng.int(1, 3) : want - rng.int(1, 2)) : rng.bool() ? Math.max(now, want) + rng.int(2, 5) : Math.min(now, want) - rng.int(1, 3);
      return { assets, cost, now, project, profit: (assets * now) / 100, gain: (cost * project) / 100, takes: project > now, good: project > want };
    };
    const [a, b] = [one(), one()];
    if (![a, b].every((x) => whole(x.profit, x.gain) && x.now !== x.project && x.project !== want && x.project > 3)) return null;
    const bad = [a, b].map((x) => x.takes !== x.good);
    const label = (i: boolean, j: boolean) => (i && j ? 'Both of them' : i ? `Only the manager of ${names[0]}` : j ? `Only the manager of ${names[1]}` : 'Neither of them');
    const correct = label(bad[0] as boolean, bad[1] as boolean);
    const describe = (x: typeof a, n: string) => `${n}: present ROI ${pct(x.now)}, project ${pct(x.project)}, so the manager ${x.takes ? 'accepts' : 'refuses'}. Against ${want}%, the company would ${x.good ? 'gain' : 'lose'}.`;
    const why = [describe(a, names[0]), describe(b, names[1])];
    const others = ([[true, false], [false, true], [true, true], [false, false]] as const).map(([i, j]) => label(i, j)).filter((x) => x !== correct);
    const main = correct === 'Neither of them' ? 'Both of them' : 'Neither of them';
    return {
      text: `Each division of ${pickFirm(rng)} may take up one new project. The managers are rewarded only on the return on investment (ROI) of their divisions, and act to raise it. The company’s cost of capital is ${want}%. Which manager will decide **against** the interest of the company?`,
      tables: [table(['Division', 'Assets now', 'Profit now', 'Project cost', 'Profit from project'], [a, b].map((x, i) => [names[i] as string, rupees(x.assets), rupees(x.profit), rupees(x.cost), rupees(x.gain)]))],
      conventions: ['Profits are for a year. Take the return of a project as its yearly profit ÷ its cost.'],
      hints: ['A manager compares the project with the present ROI of the division.', 'The company compares it with the cost of capital.'],
      working: why.map((text, i) => ({ title: names[i] as string, text })),
      explanation: `${correct}. A decision goes against the company when the return of the project lies between the present ROI and the cost of capital.`,
      correct,
      errors: others.map((o) =>
        err(o, o === 'Neither of them' ? 'Took it that managers who chase ROI always serve the company.' : o === 'Both of them' ? 'Took it that ROI always misleads managers.' : 'Compared the project with only one of the two rates.', why.join(' '), o === main ? true : undefined),
      ),
    };
  },
  check(q) {
    const want = grab(q, /capital is (\d+)%/);
    const rows = (q.prompt.tables?.[0]?.rows ?? []).map((r) => ({ n: r[0] as string, x: r.slice(1).map((c) => Number(c.replace(/[₹ ,]/g, ''))) as [number, number, number, number] }));
    const bad = rows.filter(({ x: [assets, profit, cost, gain] }) => {
      const after = (profit + gain) / (assets + cost) > profit / assets;
      return after !== gain * 100 > cost * want;
    });
    return bad.length === 2 ? 'Both of them' : bad.length === 1 ? `Only the manager of ${bad[0]?.n}` : 'Neither of them';
  },
});

const cashNeeded = figureTemplate({
  id: 'C46.earnings-that-keep-residual-income',
  conceptId: 'c7',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const life = rng.pick([4, 5, 8, 10]);
    const cost = life * rng.step(40_000, 2_00_000, 10_000);
    const rate = rng.pick([10, 12, 14, 15]);
    const now = rate + rng.int(6, 14);
    const [dep, charge] = [cost / life, (cost * rate) / 100];
    const answer = dep + charge;
    if (!whole(dep, charge, (cost * now) / 100) || cost < 3_00_000 || Math.abs(dep - charge) < 2000) return null;
    return {
      text: `A division of ${pickFirm(rng)} earns ${now}% on its assets. It may buy a machine for ${rupees(cost)} that will last ${life} years, with no scrap value. The manager is judged by residual income, with a charge of ${rate}%. What is the least that the machine must earn in its **first year, before depreciation**, so that residual income does not fall?`,
      conventions: ['Straight-line depreciation. The charge is made on book value at the start of the year.'],
      hints: ['Two things are taken from the earnings of the machine.', 'Does the present return of the division matter here?'],
      working: [
        { title: 'Depreciation', text: `${rupees(cost)} ÷ ${life} = ${rupees(dep)}` },
        { title: 'Charge for the assets', text: `${rate}% of ${rupees(cost)} = ${rupees(charge)}` },
        { title: 'Least earnings', text: `${rupees(dep)} + ${rupees(charge)} = ${rupees(answer)}` },
      ],
      explanation: `Earnings of ${rupees(answer)} just cover depreciation and the charge. The present return of ${now}% plays no part, which is why residual income does not keep out a useful project.`,
      answer,
      errors: [
        err(dep + (cost * now) / 100, `Asked the machine to earn the present ${now}%.`, 'That would keep up the return on investment. Residual income needs only the required rate.', true),
        err(charge, 'Left out depreciation.', 'The earnings are given before depreciation, and it lowers the profit.'),
        err(dep, 'Left out the charge for the assets.', `The new asset also has to bring ${rate}%.`),
        err(dep + ((cost - dep) * rate) / 100, 'Charged the book value at the end of the year.', 'The charge is on the value at the start.'),
        err(cost + charge, 'Charged the whole price to the first year.', `The machine lasts ${life} years, so one year bears ${rupees(dep)}.`),
        err(dep + (cost * (now + rate)) / 100, 'Asked for the required rate on top of the present one.', `Residual income needs ${rate}% and no more.`),
        err((cost * now) / 100, `Took ${now}% of the cost and left out depreciation.`, 'The charge is at the required rate, and depreciation comes on top.'),
      ],
    };
  },
  check(q) {
    const cost = amounts(q)[0] ?? NaN;
    return cost * (1 / grab(q, /last (\d+) years/) + grab(q, /charge of (\d+)%/) / 100);
  },
});

export const figureTemplates: Template[] = [
  roeWithDebt, salesForTarget, factorBehind, burden, fiveFactors, cheaperLoan, assetsFromRoi, release, averageBook, ageing, lateEntries, yearRi, rateBehind, controllable, bestBy, againstCompany, cashNeeded,
].map(twoMarks);
