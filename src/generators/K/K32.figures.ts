/**
 * K32 figure templates: budgeted, standard and actual profit, last year as the measure of this year, actual figures
 * worked back from variances, and statements that do not agree with the books.
 */
import type { McqQuestion, Table } from '@/content/types';
import { table } from '@/content/rich';
import { isWhole } from '@/engine/math/money';
import { yearOnYear, type YearLine } from '@/engine/strategic/yearOnYear';
import type { Template } from '../api';
import { COUNT, RUPEES, amounts, computedTextTemplate, count, err, figureTemplate, grab, pickMonth, rupees, sum } from '../C/costing.shared';
import { ABSORPTION, COST_FLIP, NO_STOCK, PROFIT_FLIP, SALES_FLIP, anyKey, pickMaker, signOf, signedAmount, signedIn, signedTemplate, twoMarks, way } from './K27.shared';

/** Amounts of the text without a direction, in order. */
const plainAmounts = (q: McqQuestion) => [...q.prompt.text.matchAll(/₹ ([\d,]+)(?! (?:adverse|favourable)|[\d,])/g)].map((m) => Number(m[1]!.replace(/,/g, '')));
/** 'risen by 5%' */
const moved = (x: number) => (x > 0 ? `risen by ${x}%` : `fallen by ${-x}%`);
/** The change in per cent that a phrase of the text gives. */
const change = (text: string, before: string) => {
  const m = new RegExp(`${before}[^.%]*?(risen|fallen) by (\\d+)%`).exec(text);
  return m ? (m[1] === 'risen' ? 1 : -1) * Number(m[2]) : NaN;
};

// ---------------------------------------------------------------- three profits (c1)

const afterStandard = signedTemplate({
  id: 'K32.from-standard-to-actual-profit',
  conceptId: 'c1',
  difficulty: 'easy',
  flip: PROFIT_FLIP,
  build(rng) {
    const margin = rng.step(20, 120, 5);
    const planned = rng.step(2000, 8000, 250);
    const sold = planned + signOf(rng) * rng.step(150, 900, 50);
    const volume = (sold - planned) * margin;
    const rest = signOf(rng) * rng.step(5000, 60_000, 500);
    const actual = sold * margin + rest;
    if (actual <= 10_000 || rest + volume === 0) return null;
    return {
      text: `${pickMaker(rng)} budgeted a profit of ${rupees(planned * margin)} for ${pickMonth(rng)}, on ${count(planned)} units. ${count(sold)} units were made and sold, and the actual profit was ${rupees(actual)}. By how much did **prices and costs**, as against the standards, change the profit?`,
      conventions: [ABSORPTION],
      hints: ['What profit should the units that were really sold have brought?'],
      working: [
        { title: 'Standard profit a unit', text: `${rupees(planned * margin)} ÷ ${count(planned)} = ${rupees(margin)}` },
        { title: 'Standard profit of the units sold', text: `${count(sold)} × ${rupees(margin)} = ${rupees(sold * margin)}` },
        { title: 'Up to the actual profit', text: `${rupees(actual)} against ${rupees(sold * margin)}: ${way(rest)}` },
      ],
      explanation: `The way from budget to actual has two steps. From the budgeted to the standard profit only the volume changes: ${way(volume)}. From the standard to the actual profit prices and costs change: ${way(rest)}.`,
      answer: rest,
      slips: [
        err(rest + volume, 'Compared the actual with the budgeted profit.', 'This gap holds the effect of the volume too.', true),
        err(volume, 'Gave the effect of the volume.', 'It leads only from the budgeted to the standard profit.'),
        err(rest - volume, 'Moved the budget the wrong way for the units sold.', 'More units sold raise the standard profit, and fewer lower it.'),
      ],
    };
  },
  check: (q) => {
    const [budget = NaN, actual = NaN] = amounts(q);
    return actual - (budget * grab(q, /([\d,]+) units were made and sold/)) / grab(q, /, on ([\d,]+) units/);
  },
});

// ---------------------------------------------------------------- sales of two years (c2)

const oldPrices = figureTemplate({
  id: 'K32.this-year-at-last-years-prices',
  conceptId: 'c2',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const last = rng.step(20_00_000, 90_00_000, 1_00_000);
    const p = signOf(rng) * rng.pick([4, 5, 8, 10, 12, 15, 20, 25]);
    const volume = rng.pick([80, 85, 88, 90, 94, 105, 108, 110, 115, 120, 125]);
    const old = (last * volume) / 100;
    const now = (old * (100 + p)) / 100;
    if (![old, now].every(isWhole) || Math.abs(now - last) < 0.01 * last) return null;
    return {
      text: `The sales of ${pickMaker(rng)} went from ${rupees(last)} last year to ${rupees(now)} this year. Its selling prices have ${moved(p)}. What would the sales of this year have been **at the prices of last year**?`,
      hints: [`This year’s sales are ${100 + p}% of the figure that you want.`],
      working: [
        { title: 'Take the price change out', text: `${rupees(now)} × 100 ÷ ${100 + p} = ${rupees(old)}` },
        { title: 'Volume, as a further step', text: `${rupees(old)} ÷ ${rupees(last)} = ${volume}%` },
      ],
      explanation: `At last year’s prices the sales are ${rupees(old)}, or ${volume}% of last year’s. So the volume ${volume > 100 ? 'grew' : 'fell'} by ${Math.abs(volume - 100)}%, whatever the change in sales value seems to say.`,
      answer: old,
      errors: anyKey(rng, [
        err((now * (100 - p)) / 100, p > 0 ? `Took ${p}% off this year’s sales.` : `Added ${-p}% to this year’s sales.`, `The ${Math.abs(p)}% are measured on last year’s prices. So divide by ${100 + p}%.`),
        err(now + (now * p) / 100, 'Applied the price change once more.', 'This year’s sales are already at the new prices.'),
        err((last * (100 + p)) / 100, 'Brought last year to the prices of this year.', 'The question asks for this year at the prices of last year.'),
        err(now - (last * p) / 100, 'Worked the price change on last year’s sales.', 'It is the sales of this year that hold the new prices.'),
      ]),
    };
  },
  check: (q) => ((amounts(q)[1] ?? NaN) * 100) / (100 + change(q.prompt.text, 'selling prices')),
});

const priceOfSales = signedTemplate({
  id: 'K32.sales-price-variance-against-last-year',
  conceptId: 'c2',
  difficulty: 'easy',
  flip: SALES_FLIP,
  build(rng) {
    const last = rng.step(20_00_000, 80_00_000, 1_00_000);
    const p = signOf(rng) * rng.pick([5, 8, 10, 12, 15, 20]);
    const volume = rng.pick([75, 80, 85, 90, 110, 115, 120, 125]);
    const old = (last * volume) / 100;
    const now = (old * (100 + p)) / 100;
    if (![old, now].every(isWhole)) return null;
    const answer = now - old;
    return {
      text: `${pickMaker(rng)} sold goods for ${rupees(last)} last year and for ${rupees(now)} this year. Its selling prices have ${moved(p)}. Taking last year as the standard, what is the **sales price variance** of this year?`,
      hints: ['Which figure is the change in price measured on?'],
      working: [
        { title: 'This year’s sales at last year’s prices', text: `${rupees(now)} × 100 ÷ ${100 + p} = ${rupees(old)}` },
        { title: 'Price variance', text: `${rupees(now)} against ${rupees(old)}: ${way(answer)}` },
      ],
      explanation: `The units of this year were sold for ${rupees(Math.abs(answer))} ${p > 0 ? 'more' : 'less'} than they would have brought last year. The rest of the change in sales value, ${way(old - last)}, comes from the volume.`,
      answer,
      slips: [
        err((last * p) / 100, 'Worked the percentage on last year’s sales.', 'The new prices were paid for the units of this year.', true),
        err((now * p) / 100, 'Worked the percentage on this year’s sales.', 'They hold the change in price already. First bring them back to last year’s prices.'),
        err(now - last, 'Gave the whole change in sales value.', 'A part of it comes from the volume.'),
        err(old - last, 'Gave the volume variance.', 'It compares the units of the two years at the old prices.'),
      ].filter((e) => isWhole(e.value)),
    };
  },
  check: (q) => {
    const [, now = NaN] = amounts(q);
    return now - (now * 100) / (100 + change(q.prompt.text, 'selling prices'));
  },
});

// ---------------------------------------------------------------- costs of two years (c3)

const usage = signedTemplate({
  id: 'K32.usage-after-price-and-volume',
  conceptId: 'c3',
  difficulty: 'medium',
  flip: COST_FLIP,
  build(rng) {
    const last = rng.step(6_00_000, 30_00_000, 50_000);
    const [v, p] = [signOf(rng) * rng.pick([5, 8, 10, 12, 15, 20]), signOf(rng) * rng.pick([4, 5, 8, 10, 12])];
    const allowed = (last * (100 + v)) / 100;
    const answer = signOf(rng) * rng.step(10_000, 1_20_000, 5000);
    const old = allowed - answer;
    const now = (old * (100 + p)) / 100;
    if (![allowed, now].every(isWhole) || Math.abs(answer) < 0.01 * last) return null;
    return {
      text: `The materials of ${pickMaker(rng)} cost ${rupees(last)} last year and ${rupees(now)} this year. The output has ${moved(v)}, and the prices of the materials have ${moved(p)}. Taking last year as the standard, what is the **material usage variance** of this year?`,
      conventions: ['Usage is valued at last year’s prices.'],
      hints: ['What should this year’s output have used, at last year’s prices?', 'What did it use, at last year’s prices?'],
      working: [
        { title: 'Allowed for this year’s output', text: `${rupees(last)} × ${100 + v}% = ${rupees(allowed)}` },
        { title: 'Used, at last year’s prices', text: `${rupees(now)} × 100 ÷ ${100 + p} = ${rupees(old)}` },
        { title: 'Usage variance', text: `${rupees(allowed)} against ${rupees(old)}: ${way(answer)}` },
      ],
      explanation: `Once volume and price have been taken out, ${way(answer)} is left. The price variance is ${way(old - now)}.`,
      answer,
      slips: [
        err(last - old, 'Left out the change in output.', 'Another output needs another quantity of material.', true),
        err(allowed - now, 'Left out the change in prices.', 'This is usage and price together.'),
        err(old - now, 'Gave the price variance.', 'It compares this year’s use at new and at old prices.'),
        err(last - now, 'Compared the two years as they stand.', 'Volume, price and usage are all in this gap.'),
      ],
    };
  },
  check: (q) => {
    const [last = NaN, now = NaN] = amounts(q);
    return (last * (100 + change(q.prompt.text, 'output has'))) / 100 - (now * 100) / (100 + change(q.prompt.text, 'materials have'));
  },
});

const wages = signedTemplate({
  id: 'K32.wages-of-two-years-by-hours',
  conceptId: 'c3',
  difficulty: 'medium',
  flip: COST_FLIP,
  build(rng) {
    const [rate, hours] = [rng.step(60, 120, 5), rng.step(8000, 30_000, 1000)];
    const v = signOf(rng) * rng.pick([5, 10, 15, 20, 25]);
    const allowed = (hours * (100 + v)) / 100;
    const worked = allowed + signOf(rng) * rng.step(200, 1500, 100);
    const newRate = rate + signOf(rng) * rng.pick([2, 3, 4, 5, 6]);
    const parts = { rate: worked * (rate - newRate), efficiency: (allowed - worked) * rate };
    const ask = rng.pick(['rate', 'efficiency'] as const);
    const answer = parts[ask];
    if (!isWhole(allowed) || worked === hours) return null;
    return {
      text: `Last year ${pickMaker(rng)} paid wages of ${rupees(hours * rate)} for ${count(hours)} hours. This year it paid ${rupees(worked * newRate)} for ${count(worked)} hours, and the output has ${moved(v)}. Taking last year as the standard, what is the **labour ${ask} variance** of this year?`,
      hints: ask === 'rate' ? ['What was paid for an hour in each year?'] : ['How many hours would last year’s pace have needed for this year’s output?'],
      working: [
        { title: 'Rates', text: `${rupees(hours * rate)} ÷ ${count(hours)} = ${rupees(rate)}; ${rupees(worked * newRate)} ÷ ${count(worked)} = ${rupees(newRate)}` },
        ask === 'rate'
          ? { title: 'Rate variance', text: `${count(worked)} × ${rupees(Math.abs(newRate - rate))} = ${way(answer)}` }
          : { title: 'Hours allowed', text: `${count(hours)} × ${100 + v}% = ${count(allowed)}` },
        ...(ask === 'efficiency' ? [{ title: 'Efficiency variance', text: `${count(Math.abs(allowed - worked))} hours × ${rupees(rate)} = ${way(answer)}` }] : []),
      ],
      explanation: ask === 'rate' ? `Each hour of this year cost ${rupees(Math.abs(newRate - rate))} ${newRate > rate ? 'more' : 'less'} than an hour of last year: ${way(answer)}.` : `For this year’s output ${count(allowed)} hours were allowed, and ${count(worked)} were worked: ${way(answer)}.`,
      answer,
      slips: [
        ask === 'rate'
          ? err(hours * (rate - newRate), 'Used the hours of last year.', 'The new rate was paid for this year’s hours.', true)
          : err((hours - worked) * rate, 'Left the hours of last year unchanged.', 'Another output needs other hours.', true),
        err(ask === 'rate' ? parts.efficiency : parts.rate, `Worked the ${ask === 'rate' ? 'efficiency' : 'rate'} variance.`, ask === 'rate' ? 'Rate is about the pay for an hour.' : 'Efficiency is about the number of hours.'),
        err(allowed * rate - worked * newRate, 'Gave rate and efficiency together.', 'This is the whole labour cost variance for this year’s output.'),
        err(ask === 'rate' ? allowed * (rate - newRate) : (allowed - worked) * newRate, ask === 'rate' ? 'Used the hours allowed.' : 'Used this year’s rate.', ask === 'rate' ? 'The rate variance rests on the hours that were paid.' : 'Hours are valued at the standard rate, here that of last year.'),
      ],
    };
  },
  check: (q) => {
    const [w0 = NaN, w1 = NaN] = amounts(q);
    const [h0, h1] = [grab(q, /for ([\d,]+) hours\. This/), grab(q, /for ([\d,]+) hours, and/)];
    return /labour rate/.test(q.prompt.text) ? (w0 / h0) * h1 - w1 : (w0 / h0) * ((h0 * (100 + change(q.prompt.text, 'output has'))) / 100 - h1);
  },
});

// ---------------------------------------------------------------- the whole year (c4)

const volumeAndProfit = signedTemplate({
  id: 'K32.what-the-volume-did-to-the-profit',
  conceptId: 'c4',
  difficulty: 'medium',
  flip: PROFIT_FLIP,
  build(rng) {
    const last = rng.step(30_00_000, 90_00_000, 2_00_000);
    const variable = (last * rng.pick([50, 55, 60, 65, 70])) / 100;
    const fixed = rng.step(5_00_000, 15_00_000, 50_000);
    const profit = last - variable - fixed;
    const p = signOf(rng) * rng.pick([4, 5, 8, 10]);
    const volume = rng.pick([80, 85, 90, 110, 115, 120]);
    const now = (last * volume * (100 + p)) / 10_000;
    const v = volume - 100;
    const answer = ((last - variable) * v) / 100;
    if (![now, answer, (profit * v) / 100].every(isWhole) || profit < 0.04 * last || Math.abs(now - last) < 20_000) return null;
    return {
      text: `Last year ${pickMaker(rng)} had sales of ${rupees(last)}, variable costs of ${rupees(variable)} and fixed costs of ${rupees(fixed)}. This year its sales are ${rupees(now)}, and its selling prices have ${moved(p)}. How much did the change in **volume alone** add to the profit or take from it?`,
      conventions: ['Take last year’s prices and costs as the standard. Fixed costs do not follow the volume.'],
      hints: ['First find the change in volume.', 'What does a change in volume bring along besides sales?'],
      working: [
        { title: 'Sales at last year’s prices', text: `${rupees(now)} × 100 ÷ ${100 + p} = ${rupees((last * volume) / 100)}, or ${volume}% of last year` },
        { title: 'Contribution of last year', text: `${rupees(last)} − ${rupees(variable)} = ${rupees(last - variable)}` },
        { title: 'Effect of the volume', text: `${Math.abs(v)}% of ${rupees(last - variable)} = ${way(answer)}` },
      ],
      explanation: `The volume ${v > 0 ? 'rose' : 'fell'} by ${Math.abs(v)}%. Sales and variable costs move with it, and fixed costs do not. So it changes the profit by ${Math.abs(v)}% of the contribution: ${way(answer)}.`,
      answer,
      slips: [
        err((last * v) / 100, 'Gave the change in sales and left out the variable costs.', 'Units that are sold must also be made.', true),
        err((profit * v) / 100, 'Let the fixed costs move with the volume.', 'They stay, so the whole contribution of the units counts.'),
        err(now - last, 'Took the whole change in sales value.', 'It holds the change in prices, and no costs are taken off.'),
        err(Math.round(((last - variable) * (now - last)) / last), 'Took the change in sales value for the change in volume.', 'The prices have changed too.'),
      ].filter((e) => isWhole(e.value)),
    };
  },
  check: (q) => {
    const [last = NaN, variable = NaN, , now = NaN] = amounts(q);
    return (last - variable) * ((now * 100) / (100 + change(q.prompt.text, 'selling prices')) / last - 1);
  },
});

const NAMES = ['Materials', 'Wages', 'Variable overheads'] as const;
const yearRows = (q: McqQuestion): YearLine[] =>
  (q.prompt.tables?.[0]?.rows ?? []).map((r) => ({ last: Number((r[1] ?? '').replace(/,/g, '')), now: Number((r[2] ?? '').replace(/,/g, '')), change: Number((r[3] ?? '').replace(/[+%]/g, '').replace('−', '-')) }));
const percentCell = (x: number) => (x === 0 ? '0%' : `${x > 0 ? '+' : '−'}${Math.abs(x)}%`);

const allUsage = signedTemplate({
  id: 'K32.usage-of-all-variable-costs',
  conceptId: 'c4',
  difficulty: 'complex',
  flip: COST_FLIP,
  build(rng) {
    const last = rng.step(40_00_000, 90_00_000, 5_00_000);
    const p = rng.pick([4, 5, 8, 10, -5, -4]);
    const volume = rng.pick([90, 95, 105, 110, 115, 120]);
    const sales: YearLine = { last, now: (last * volume * (100 + p)) / 10_000, change: p };
    const shares = rng.pick([[0.3, 0.2, 0.1], [0.35, 0.15, 0.08], [0.25, 0.25, 0.1], [0.4, 0.12, 0.08]] as const);
    const lines = shares.map((s): YearLine => {
      const [cost, c] = [Math.round(last * s), rng.pick([4, 5, 8, 10, 12])];
      const old = (cost * volume) / 100 + signOf(rng) * rng.step(10_000, 60_000, 5000);
      return { last: cost, now: (old * (100 + c)) / 100, change: c };
    });
    const [f0, fc] = [Math.round((last * 0.2) / 50_000) * 50_000, rng.pick([5, 10])];
    const fixed: YearLine = { last: f0, now: ((f0 + signOf(rng) * rng.step(10_000, 60_000, 10_000)) * (100 + fc)) / 100, change: fc };
    if (![sales.now, fixed.now, ...lines.map((l) => l.now)].every(isWhole)) return null;
    const y = yearOnYear({ sales, variable: lines, fixed: [fixed] });
    const answer = Math.round(sum(y.variable.map((l) => l.usage)));
    if (Math.abs(answer) < 10_000) return null;
    const price = Math.round(sum(y.variable.map((l) => l.price)));
    const body = [['Sales', sales], ...NAMES.map((n, i) => [n, lines[i]!]), ['Fixed costs', fixed]] as [string, YearLine][];
    return {
      text: `${pickMaker(rng)} wants to know whether it uses material, hours and services better than last year. By how much did **usage and efficiency** of the three variable costs change the profit?`,
      tables: [table(['Item', 'Last year (₹)', 'This year (₹)', 'Change in price level'], body.map(([n, l]) => [n, count(l.last), count(l.now), percentCell(l.change)]))],
      conventions: ['Take last year as the standard. The variable costs should follow the volume of sales. No stock was kept.'],
      hints: ['The sales give the change in volume.', 'Bring each cost of this year to last year’s prices.'],
      working: [
        { title: 'Volume', text: `${rupees(sales.now)} × 100 ÷ ${100 + p} = ${rupees((last * volume) / 100)}, or ${volume}% of last year` },
        { title: `Allowed: ${volume}% of last year’s costs`, text: NAMES.map((n, i) => `${n} ${count((lines[i]!.last * volume) / 100)}`).join('; ') },
        { title: 'This year at last year’s prices', text: NAMES.map((n, i) => `${n} ${count((lines[i]!.now * 100) / (100 + lines[i]!.change))}`).join('; ') },
        { title: 'Usage and efficiency', text: `${NAMES.map((n, i) => `${n} ${way(Math.round(y.variable[i]!.usage))}`).join('; ')}. Together ${way(answer)}` },
      ],
      explanation: `With volume and price changes taken out, ${way(answer)} is left. This is the part that the works can answer for.`,
      answer,
      slips: [
        err(answer + price, 'Left the price changes in the costs.', 'Then usage and price are mixed.', true),
        err(sum(lines.map((l) => l.last)) - Math.round(sum(lines.map((l) => (l.now * 100) / (100 + l.change)))), 'Did not adjust last year’s costs to the volume.', 'More or less output needs more or less of each input.'),
        err(answer + Math.round(y.fixed[0]!.spending), 'Counted the fixed costs as well.', 'They do not follow the volume, and the question is about the variable ones.'),
        err(price, 'Gave the price variances of the variable costs.', 'They compare this year’s use at new and at old prices.'),
      ],
    };
  },
  check: (q) => {
    const [sales, ...costs] = yearRows(q) as [YearLine, ...YearLine[]];
    const old = (l: YearLine) => (l.now * 100) / (100 + l.change);
    return Math.round(sum(costs.slice(0, 3).map((l) => (l.last * old(sales)) / sales.last - old(l))));
  },
});

// ---------------------------------------------------------------- worked back (c5)

const unitsFromWages = figureTemplate({
  id: 'K32.units-from-the-wage-records',
  conceptId: 'c5',
  difficulty: 'complex',
  format: COUNT,
  build(rng) {
    const [hours, rate] = [rng.pick([2, 3, 4, 5]), rng.step(60, 120, 10)];
    const units = rng.step(800, 4000, 50);
    const worked = units * hours + signOf(rng) * hours * rng.step(40, 200, 10);
    const paid = rate + signOf(rng) * rng.pick([4, 5, 6, 8, 10]);
    const [byRate, byPace] = [worked * (rate - paid), (units * hours - worked) * rate];
    return {
      text: `A fire destroyed the output records of ${pickMaker(rng)} for ${pickMonth(rng)}. The wage office still knows that ${rupees(worked * paid)} was paid for ${count(worked)} hours. The report on the month showed a labour rate variance of ${way(byRate)} and a labour efficiency variance of ${way(byPace)}. The standard time is ${hours} hours a unit. How many **units** were made?`,
      hints: ['The rate variance leads from the wages paid to the standard rate.', 'The efficiency variance then leads to the standard hours.'],
      working: [
        { title: 'Hours worked at the standard rate', text: `${rupees(worked * paid)} ${byRate > 0 ? '+' : '−'} ${rupees(Math.abs(byRate))} = ${rupees(worked * rate)}, so ${rupees(rate)} an hour` },
        { title: 'Standard cost of the output', text: `${rupees(worked * rate)} ${byPace > 0 ? '+' : '−'} ${rupees(Math.abs(byPace))} = ${rupees(units * hours * rate)}` },
        { title: 'Standard hours', text: `${rupees(units * hours * rate)} ÷ ${rupees(rate)} = ${count(units * hours)}` },
        { title: 'Units', text: `${count(units * hours)} ÷ ${hours} = ${count(units)}` },
      ],
      explanation: `On the way back a favourable variance is added to the actual cost and an adverse one is taken off. The end is the standard cost of the output, and it gives ${count(units)} units.`,
      answer: units,
      errors: anyKey(rng, [
        err(worked / hours, 'Took the hours worked for standard hours.', 'The efficiency variance is the gap between the two.'),
        err((worked - (units * hours - worked)) / hours, 'Used the efficiency variance in the wrong direction.', 'If it is favourable, the output is worth more hours than were worked.'),
        err((worked + byPace / paid) / hours, 'Divided the efficiency variance by the rate paid.', 'Efficiency is valued at the standard rate.'),
        err((units * hours * rate) / (paid * hours), 'Divided the standard cost by the rate paid.', 'Standard cost holds standard hours at the standard rate.'),
        err((worked * paid - byRate + byPace) / (rate * hours), 'Used the rate variance in the wrong direction.', 'A favourable rate variance means that less was paid than the standard.'),
      ]),
    };
  },
  check: (q) => {
    const [byRate = NaN, byPace = NaN] = signedIn(q);
    const hours = grab(q, /for ([\d,]+) hours\./);
    const rate = ((amounts(q)[0] ?? NaN) + byRate) / hours;
    return (hours + byPace / rate) / grab(q, /time is (\d+) hours/);
  },
});

const unfinished = figureTemplate({
  id: 'K32.standard-profit-of-an-unfinished-statement',
  conceptId: 'c5',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const [material, labour, overhead] = [rng.step(40, 120, 10), rng.step(20, 60, 5), rng.step(20, 60, 5)];
    const units = rng.step(1000, 4000, 100);
    const [price, use] = [signOf(rng) * rng.step(1000, 9000, 500), signOf(rng) * rng.step(1000, 9000, 500)];
    const spent = units * material - price - use;
    const full = material + labour + overhead;
    const sales = Math.round((units * full * rng.pick([1.15, 1.2, 1.25, 1.3])) / 1000) * 1000;
    const answer = sales - units * full;
    if (price + use === 0 || Math.abs(price + use) < 1500) return null;
    return {
      text: `The accountant of ${pickMaker(rng)} fell ill before the statement for ${pickMonth(rng)} was finished. It says so far: sales ${rupees(sales)}; actual cost of materials ${rupees(spent)}; material price variance ${way(price)}; material usage variance ${way(use)}. The standard cost card of a unit shows ${rupees(material)} for materials, ${rupees(labour)} for labour and ${rupees(overhead)} for overheads. What is the **standard profit on the actual sales**?`,
      conventions: [NO_STOCK, 'The sales are those of the month, at the prices really charged.'],
      hints: ['Which figure of the statement leads to the number of units?', 'What did these units cost at standard?'],
      working: [
        { title: 'Standard cost of the materials', text: `${rupees(spent)} and the two variances: ${rupees(units * material)}` },
        { title: 'Units', text: `${rupees(units * material)} ÷ ${rupees(material)} = ${count(units)}` },
        { title: 'Standard cost of the output', text: `${count(units)} × (${rupees(material)} + ${rupees(labour)} + ${rupees(overhead)}) = ${rupees(units * full)}` },
        { title: 'Standard profit', text: `${rupees(sales)} − ${rupees(units * full)} = ${rupees(answer)}` },
      ],
      explanation: `The materials lead to ${count(units)} units, and the units to every other standard figure. The standard profit on the actual sales is ${rupees(answer)}. Labour and overhead variances can be worked out in the same way.`,
      answer,
      errors: anyKey(rng, [
        err(sales - (spent * full) / material, 'Took the actual cost of the materials for the standard cost.', 'First take the two variances out of it.'),
        err(sales - ((spent - price - use) * full) / material, 'Moved both variances the wrong way.', 'An adverse variance is taken off the actual cost to reach the standard, and a favourable one is added.'),
        err(sales - units * (material + labour), 'Left out the overheads.', 'The profit comes after the whole standard cost.'),
        err(sales - spent - units * (labour + overhead), 'Mixed actual materials with standard labour and overheads.', 'The standard profit uses standard cost for every line. The material variances come after it.'),
        err(sales - ((spent + price) * full) / material, 'Forgot the usage variance.', 'Price and usage together lead to the standard cost.'),
      ]),
    };
  },
  check: (q) => {
    const [sales = NaN, spent = NaN, m = NaN, l = NaN, o = NaN] = plainAmounts(q);
    return sales - ((spent + sum(signedIn(q))) / m) * (m + l + o);
  },
});

// ---------------------------------------------------------------- material that is still there (c6)

const kiloDraw = (rng: Parameters<typeof pickMaker>[0]) => {
  const price = rng.step(40, 120, 10);
  const paid = price + signOf(rng) * rng.pick([2, 4, 5]);
  const units = rng.step(1000, 3000, 100);
  const kg = rng.int(2, 5);
  const waste = signOf(rng) * rng.step(100, 500, 50);
  const used = units * kg + waste;
  const left = rng.step(600, 2400, 100);
  return { price, paid, units, kg, waste, used, left, bought: used + left };
};

const inStore = figureTemplate({
  id: 'K32.material-left-in-the-store',
  conceptId: 'c6',
  difficulty: 'complex',
  format: COUNT,
  build(rng) {
    const x = kiloDraw(rng);
    const [byPrice, byUse] = [x.bought * (x.price - x.paid), -x.waste * x.price];
    return {
      text: `${pickMaker(rng)} works out its material price variance when the goods are received. In ${pickMonth(rng)} it was ${way(byPrice)}: ${rupees(x.paid)} a kg had been paid in place of the standard ${rupees(x.price)}. ${count(x.units)} units were made, with a standard of ${x.kg} kg each. The material usage variance was ${way(byUse)}. How many **kilograms** of the material were still in the store at the end of the month?`,
      conventions: ['There was no material at the start of the month.'],
      hints: ['Each variance leads to one quantity.'],
      working: [
        { title: 'Bought', text: `${rupees(Math.abs(byPrice))} ÷ ${rupees(Math.abs(x.price - x.paid))} = ${count(x.bought)} kg` },
        { title: 'Used', text: `${count(x.units)} × ${x.kg} ${x.waste > 0 ? '+' : '−'} ${rupees(Math.abs(byUse))} ÷ ${rupees(x.price)} = ${count(x.used)} kg` },
        { title: 'Left', text: `${count(x.bought)} − ${count(x.used)} = ${count(x.left)} kg` },
      ],
      explanation: `The price variance rests on the ${count(x.bought)} kg bought, and the usage variance on the ${count(x.used)} kg used. ${count(x.left)} kg are left. In the books they stand at the standard price.`,
      answer: x.left,
      errors: anyKey(rng, [
        err(x.left + 2 * x.waste, 'Used the usage variance in the wrong direction.', 'An adverse usage variance means that more was used than the standard, and a favourable one that less was used.'),
        err(x.left + x.waste, 'Took the standard quantity for the quantity used.', 'The usage variance shows how far they differ.'),
        err(x.bought - x.units * x.kg - (x.waste * x.price) / x.paid, 'Divided the usage variance by the price paid.', 'Usage is valued at the standard price.'),
        err(Math.abs(x.waste), 'Gave the gap between use and standard.', 'It was used up or saved, and does not lie in the store.'),
      ]),
    };
  },
  check: (q) => {
    const [byPrice = NaN, byUse = NaN] = signedIn(q);
    const [paid = NaN, price = NaN] = plainAmounts(q);
    return byPrice / (price - paid) - (grab(q, /([\d,]+) units were made/) * grab(q, /standard of (\d) kg/) - byUse / price);
  },
});

const gapWithBooks = figureTemplate({
  id: 'K32.gap-between-statement-and-books',
  conceptId: 'c6',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const x = kiloDraw(rng);
    const d = Math.abs(x.price - x.paid);
    if (x.bought > 9.5 * x.left) return null;
    const lower = x.paid > x.price;
    return {
      text: `In ${pickMonth(rng)} ${pickMaker(rng)} bought ${count(x.bought)} kg of a material at ${rupees(x.paid)}, against a standard price of ${rupees(x.price)}. It made ${count(x.units)} units with a standard of ${x.kg} kg each, and used ${count(x.used)} kg. The statement of variances charges the price variance on all that was **bought**. The books charge the material that was **used** at the price paid, and carry the rest forward at this price. By how much do the two profits differ?`,
      conventions: ['There was no material at the start of the month. All else is the same in both.'],
      hints: ['On how many kilograms do the two price effects differ?'],
      working: [
        { title: 'Left in the store', text: `${count(x.bought)} − ${count(x.used)} = ${count(x.left)} kg` },
        { title: 'Gap', text: `${count(x.left)} × (${rupees(Math.max(x.paid, x.price))} − ${rupees(Math.min(x.paid, x.price))}) = ${rupees(x.left * d)}` },
      ],
      explanation: `The statement shows ${rupees(x.left * d)} ${lower ? 'less' : 'more'} profit than the books. It takes the price ${lower ? 'loss' : 'gain'} on the ${count(x.left)} kg in the store at once, and the books take it when they are used.`,
      answer: x.left * d,
      errors: anyKey(rng, [
        err(x.bought * d, 'Gave the price variance on receipt.', 'The part on the material used is in both profits.'),
        err(x.used * d, 'Gave the price variance on the material used.', 'This part is in both profits.'),
        err((x.left + x.waste) * d, 'Compared the purchases with the standard quantity.', 'The books charge what was used, and not what should have been used.'),
      ]),
    };
  },
  check: (q) => {
    const [paid = NaN, price = NaN] = amounts(q);
    return Math.abs(paid - price) * (grab(q, /bought ([\d,]+) kg/) - grab(q, /used ([\d,]+) kg/));
  },
});

// ---------------------------------------------------------------- the statement that does not agree (c7)

const LINES = ['Sales price', 'Sales margin volume', 'Material price', 'Material usage', 'Labour rate', 'Labour efficiency', 'Fixed overhead expenditure', 'Fixed overhead volume'] as const;
const varianceTable = (rows: readonly (readonly [string, number])[]): Table => table(['Variance', 'Amount'], rows.map(([n, x]) => [n, way(x)]));

const wrongSide = computedTextTemplate({
  id: 'K32.the-line-on-the-wrong-side',
  conceptId: 'c7',
  difficulty: 'complex',
  build(rng) {
    const names = rng.shuffle([...LINES]).slice(0, 6);
    const v = signOf(rng) * rng.step(2000, 9000, 500);
    const other = () => signOf(rng) * rng.step(1500, 24_000, 500);
    const sizes = [v, 2 * v, -v, other(), other(), other()];
    if (sizes.slice(3).some((x) => [1, 2, 4].some((k) => Math.abs(x) === k * Math.abs(v)))) return null;
    const rows = rng.shuffle(names.map((n, i) => [n, sizes[i]!] as const));
    const budget = rng.step(1_00_000, 4_00_000, 5000);
    const right = budget + sum(sizes);
    const shown = right - 2 * v;
    const at = (x: number) => rows.find(([, y]) => y === x)![0];
    const third = rows.find(([, y]) => y !== v && y !== 2 * v && y !== -v)!;
    if (Math.min(right, shown) < 20_000 || shown === budget) return null;
    return {
      text: `The books of ${pickMaker(rng)} show a profit of ${rupees(right)} for ${pickMonth(rng)}. The statement that starts from the budgeted profit of ${rupees(budget)} ends at ${rupees(shown)}. The variances below are all correct, and none is missing. But in the statement **one of them was put on the wrong side**. Which one?`,
      tables: [varianceTable(rows)],
      hints: ['By how much is the end wrong if a variance is added in place of being taken off?', 'Is the end too high or too low?'],
      working: [
        { title: 'Gap', text: `${rupees(shown)} against ${rupees(right)}: ${rupees(Math.abs(2 * v))} too ${v > 0 ? 'low' : 'high'}` },
        { title: 'Size of the variance', text: `Half of the gap, as it was moved from one side to the other: ${rupees(Math.abs(v))}` },
        { title: 'Direction', text: `The end is too ${v > 0 ? 'low, so a favourable variance was taken off' : 'high, so an adverse variance was added'}` },
      ],
      explanation: `${at(v)}, ${way(v)}. On the wrong side it moves the end by twice its amount.`,
      correct: at(v),
      errors: [
        err(at(2 * v), 'Looked for a variance as large as the gap.', 'That would fit a line that was left out. A line on the wrong side moves the end by twice its amount.', true),
        err(at(-v), 'Found the right amount with the wrong direction.', `The end is too ${v > 0 ? 'low' : 'high'}. A${v > 0 ? 'n adverse' : ' favourable'} variance on the wrong side would make it too ${v > 0 ? 'high' : 'low'}.`),
        err(third[0], 'Chose a line whose size does not fit.', `Twice its amount is ${rupees(2 * Math.abs(third[1]))}, and the gap is ${rupees(Math.abs(2 * v))}.`),
      ],
    };
  },
  check: (q) => {
    const [books = NaN, , shown = NaN] = amounts(q);
    return (q.prompt.tables?.[0]?.rows ?? []).filter((r) => signedAmount(r[1]) === (books - shown) / 2).map((r) => r[0]).join('?');
  },
});

export const figureTemplates: Template<McqQuestion>[] = [
  afterStandard, oldPrices, priceOfSales, usage, wages, volumeAndProfit, gapWithBooks, allUsage, unitsFromWages, unfinished, inStore, wrongSide,
].map(twoMarks);
