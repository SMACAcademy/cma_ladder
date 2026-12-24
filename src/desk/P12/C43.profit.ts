/** C43.d1 to C43.d3: the full operating statement, one month under two costing systems, and a torn statement worked back. */
import { fixedOverhead, salesVariances, variableOverhead } from '@/engine/costing/overheadSales';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { AMOUNT_ONLY, add, apart, directed, eitherWay, follow, grab, pickFirm, rupeeCheck, sign, statement, tag, towards, unitCheck, way } from './C40.kit';
import { agrees, clean, figure, inr, num, pickMonth, step, unitsFor } from './kit';

const unitOf = unitsFor('C43');
const ALL_SOLD = 'All that was made was sold, and there was no opening or closing stock.';
const BY_MARGIN = 'Sales variances are worked by margin: the budgeted profit a unit at standard total cost.';
const GOODS = ['lanterns', 'stools', 'cooking pots', 'garden tools', 'travel bags', 'wall shelves'] as const;

// ---------------------------------------------------------------- d1

function buildFull(rng: Rng): DeskSheet | null {
  const goods = rng.pick(GOODS);
  const [kg, kgPrice, per, wage, fo] = [rng.int(2, 5), rng.step(20, 60, 5), rng.int(2, 4), rng.step(40, 80, 5), rng.step(15, 40, 5)];
  const cost = kg * kgPrice + per * wage + per * fo;
  const price = Math.round((cost * rng.pick([1.2, 1.25, 1.3])) / 10) * 10;
  const planned = rng.step(800, 1600, 100);
  const made = planned + eitherWay(rng, [40, 50, 60, 80, 100, 120]);
  const actualPrice = price + eitherWay(rng, [2, 3, 4, 5]);
  const kilos = made * kg + eitherWay(rng, [40, 60, 80, 100, 120]);
  const actualKg = kgPrice + eitherWay(rng, [1, 2, 3]);
  const hours = made * per + eitherWay(rng, [30, 40, 60, 80, 100]);
  const actualWage = wage + eitherWay(rng, [1, 2]);
  const budgetFo = planned * per * fo;
  const actualFo = budgetFo + eitherWay(rng, [800, 1200, 1700, 2300, 2900]);
  const s = salesVariances([{ budgeted: planned, price, sold: made, actualPrice, cost }]);
  const f = fixedOverhead({ rate: fo, budgetedHours: planned * per, standardHours: made * per, hoursWorked: hours, actual: actualFo });
  const m = { price: kilos * (kgPrice - actualKg), usage: (made * kg - kilos) * kgPrice };
  const l = { rate: hours * (wage - actualWage), pace: (made * per - hours) * wage };
  const [sales, material, labour] = [s.margin.total, m.price + m.usage, l.rate + l.pace];
  const budget = planned * (price - cost);
  const middle = budget + sales;
  const actual = middle + material + labour + f.cost;
  if (!apart(sales, material, labour, f.cost, f.volume, m.price, m.usage, l.rate, l.pace, actual - budget) || actual < 5000 || middle < 5000) return null;

  return {
    prompt: {
      text: `${pickFirm(rng)} makes ${goods}. For ${pickMonth(rng)} it budgeted ${num(planned)} units, and it made and sold ${num(made)}.\n\nPrepare an operating statement that leads from the budgeted to the actual profit. Show the sales variances, the profit on actual sales at standard cost, and the material, labour and fixed overhead variances in their parts. Prove the actual profit from the books.`,
      tables: [
        {
          head: ['Particulars', 'Standard for a unit', 'Actual for the month'],
          rows: [
            ['Selling price', inr(price), `${inr(actualPrice)} a unit`],
            ['Material', `${kg} kg at ${inr(kgPrice)}`, `${num(kilos)} kg at ${inr(actualKg)}`],
            ['Labour', `${per} hours at ${inr(wage)}`, `${num(hours)} hours at ${inr(actualWage)}`],
            ['Fixed overheads', `${per} hours at ${inr(fo)}`, inr(actualFo)],
          ],
        },
      ],
    },
    conventions: [BY_MARGIN, 'Fixed overheads are absorbed on labour hours. Split their volume variance into efficiency and capacity. There are no variable overheads.', ALL_SOLD, AMOUNT_ONLY],
    checkpoints: [
      rupeeCheck('budget', 'Budgeted profit', budget, 'Budgeted units × (price − standard cost of material, labour and overheads).'),
      rupeeCheck('middle', 'Profit on actual sales at standard cost', middle, 'Budgeted profit with the sales price and the margin volume variance.', (own) => ((own.budget ?? 0) * made) / planned + s.price),
      rupeeCheck('material', towards('Material variances together', material), Math.abs(material), 'Price on the kilograms used, and usage at the standard price.'),
      rupeeCheck('labour', towards('Labour variances together', labour), Math.abs(labour), 'Rate on the hours worked, and efficiency at the standard rate.'),
      rupeeCheck('overheads', towards('Fixed overhead variances together', f.cost), Math.abs(f.cost), 'Expenditure, efficiency and capacity, each with its direction.'),
      rupeeCheck('actual', 'Actual profit', actual, 'The profit at standard cost with all the cost variances.', (own) => (own.middle ?? 0) + Math.sign(material) * (own.material ?? 0) + Math.sign(labour) * (own.labour ?? 0) + Math.sign(f.cost) * (own.overheads ?? 0)),
    ],
    answer: [
      {
        text: `**Workings**\nStandard cost of a unit: ${inr(kg * kgPrice)} + ${inr(per * wage)} + ${inr(per * fo)} = ${inr(cost)}. Budgeted profit a unit: ${inr(price)} − ${inr(cost)} = ${inr(price - cost)}.\nFor ${num(made)} units: ${num(made * kg)} kg and ${num(made * per)} hours are allowed. Budgeted hours: ${num(planned * per)}. Budgeted overheads: ${inr(budgetFo)}.`,
        tables: [
          statement('Operating statement', ['Working', '₹'], [
            ['**Budgeted profit**', `${num(planned)} × ${inr(price - cost)}`, budget],
            ['Sales price', `${num(made)} × ${inr(Math.abs(actualPrice - price))}`, tag(s.price)],
            ['Sales margin volume', `${num(Math.abs(made - planned))} units × ${inr(price - cost)}`, tag(s.margin.volume)],
            ['**Profit on actual sales at standard cost**', null, middle],
            ['Material price', `${num(kilos)} × ${inr(Math.abs(kgPrice - actualKg))}`, tag(m.price)],
            ['Material usage', `(${num(made * kg)} − ${num(kilos)}) × ${inr(kgPrice)}`, tag(m.usage)],
            ['Labour rate', `${num(hours)} × ${inr(Math.abs(wage - actualWage))}`, tag(l.rate)],
            ['Labour efficiency', `(${num(made * per)} − ${num(hours)}) × ${inr(wage)}`, tag(l.pace)],
            ['Overhead expenditure', `${num(budgetFo)} − ${num(actualFo)}`, tag(f.expenditure)],
            ['Overhead efficiency', `(${num(made * per)} − ${num(hours)}) × ${inr(fo)}`, nil(f.efficiency)],
            ['Overhead capacity', `(${num(hours)} − ${num(planned * per)}) × ${inr(fo)}`, nil(f.capacity)],
            ['**Actual profit**', null, actual],
          ]),
        ],
      },
      {
        text: `**Totals**\nMaterial ${way(material)}; labour ${way(labour)}; fixed overheads ${way(f.cost)}.\n\n**Proof from the books**\nSales ${inr(made * actualPrice)} − material ${inr(kilos * actualKg)} − wages ${inr(hours * actualWage)} − fixed overheads ${inr(actualFo)} = ${inr(actual)}.`,
      },
    ],
    guide: [
      step(0.5, `Standard cost of ${inr(cost)} and budgeted profit of ${inr(budget)}`),
      step(1, `Sales price variance of ${way(s.price)} and margin volume variance of ${way(s.margin.volume)}`),
      step(0.5, `Profit on actual sales at standard cost: ${inr(middle)}`),
      step(1, `Material: price ${way(m.price)}, usage ${way(m.usage)}`),
      step(1, `Labour: rate ${way(l.rate)}, efficiency ${way(l.pace)}`),
      step(1, `Overheads: expenditure ${way(f.expenditure)}, efficiency ${nilWay(f.efficiency)}, capacity ${nilWay(f.capacity)}`),
      step(1, `Actual profit of ${inr(actual)}, each variance taken once`),
      step(1, 'Proof of the actual profit from sales and costs'),
    ],
    watch: [
      'Decide on the order first: sales, profit at standard cost, then costs. Leave one line for each variance.',
      'Do not put in the overhead volume variance beside efficiency and capacity.',
      'If the proof does not agree, check the directions before the sums.',
    ],
  };
}
const nil = (x: number): string => (x === 0 ? 'Nil' : tag(x));
const nilWay = (x: number): string => (x === 0 ? 'nil' : way(x));

/** The numbers in a cell: '2 kg at ₹ 30' gives [2, 30]. */
const nums = (s: DeskSheet, row: number, col: number): number[] => [...(s.prompt.tables?.[0]?.rows[row]?.[col] ?? '').matchAll(/[\d,]+/g)].map((m) => Number(m[0].replace(/,/g, '')));

function verifyFull(s: DeskSheet): boolean {
  const [b, q] = [grab(s, /budgeted ([\d,]+) units/), grab(s, /sold ([\d,]+)\./)];
  const [[p = NaN] = [], [kg = NaN, kp = NaN] = [], [h = NaN, w = NaN] = [], [, f = NaN] = []] = [0, 1, 2, 3].map((r) => nums(s, r, 1));
  const [[ap = NaN] = [], [ak = NaN, akp = NaN] = [], [ah = NaN, aw = NaN] = [], [af = NaN] = []] = [0, 1, 2, 3].map((r) => nums(s, r, 2));
  const c = kg * kp + h * w + h * f;
  return agrees(s, {
    budget: b * (p - c), middle: q * (ap - c), material: Math.abs(q * kg * kp - ak * akp), labour: Math.abs(q * h * w - ah * aw), overheads: Math.abs(q * h * f - af),
    actual: q * ap - ak * akp - ah * aw - af,
  });
}

// ---------------------------------------------------------------- d2

function buildTwo(rng: Rng): DeskSheet | null {
  const goods = rng.pick(GOODS);
  const [variable, fixed] = [rng.step(60, 200, 10), rng.step(20, 60, 5)];
  const profit = rng.step(30, 90, 5);
  const price = variable + fixed + profit;
  const planned = rng.step(1000, 3000, 100);
  const sold = planned + eitherWay(rng, [80, 100, 120, 150, 200, 250]);
  const actualPrice = price + eitherWay(rng, [2, 3, 4, 5]);
  const varGap = eitherWay(rng, [2400, 3600, 4300, 5700, 6800]);
  const spend = eitherWay(rng, [1500, 2100, 2700, 3400]);
  const actualVar = sold * variable - varGap;
  const actualFix = planned * fixed - spend;
  const s = salesVariances([{ budgeted: planned, price, sold, actualPrice, cost: variable + fixed }]);
  const [atProfit, atContribution, volume] = [(sold - planned) * profit, (sold - planned) * (profit + fixed), (sold - planned) * fixed];
  const budget = planned * profit;
  const actual = sold * actualPrice - actualVar - actualFix;
  if (!apart(s.price, atProfit, volume, actual - budget) || profit === fixed || actual < 5000) return null;

  return {
    prompt: {
      text: `${pickFirm(rng)} makes and sells ${goods}. The figures for ${pickMonth(rng)} are below.\n\n(a) Prepare the statement from budgeted to actual profit under **absorption costing** and under **marginal costing**, side by side.\n(b) Which lines differ, and why do both statements end at the same profit?`,
      tables: [
        {
          head: ['Particulars', 'Budget', 'Actual'],
          rows: [
            ['Units made and sold', num(planned), num(sold)],
            ['Selling price a unit', inr(price), inr(actualPrice)],
            ['Variable cost', `${inr(variable)} a unit`, `${inr(actualVar)} in all`],
            ['Fixed overheads in all', inr(planned * fixed), inr(actualFix)],
          ],
        },
      ],
    },
    conventions: ['Under absorption costing fixed overheads are absorbed on units. Show the variable cost variance in one figure.', ALL_SOLD, AMOUNT_ONLY],
    checkpoints: [
      rupeeCheck('budget', 'Budgeted profit', budget, 'Budgeted sales less variable cost less fixed overheads. It is the same in both systems.'),
      rupeeCheck('atProfit', towards('Sales volume variance, absorption costing', atProfit), Math.abs(atProfit), 'Change in units × budgeted profit a unit, after fixed overheads.', (own) => (Math.abs(sold - planned) * (own.budget ?? 0)) / planned),
      rupeeCheck('volume', towards('Fixed overhead volume variance', volume), Math.abs(volume), 'Change in units × fixed overheads a unit.'),
      rupeeCheck('atContribution', towards('Sales volume variance, marginal costing', atContribution), Math.abs(atContribution), 'Change in units × budgeted contribution a unit.', follow({ atProfit, volume })),
      rupeeCheck('variable', towards('Variable cost variance', varGap), Math.abs(varGap), 'Standard variable cost of the units made, against the amount spent.'),
      rupeeCheck('actual', 'Actual profit', actual, 'Sales less variable cost less fixed overheads, all actual.'),
    ],
    answer: [
      {
        text: `**Workings**\nFixed overheads: ${inr(planned * fixed)} ÷ ${num(planned)} = ${inr(fixed)} a unit. Contribution: ${inr(price)} − ${inr(variable)} = ${inr(price - variable)}. Profit: ${inr(price - variable)} − ${inr(fixed)} = ${inr(profit)} a unit.\nVariable cost allowed: ${num(sold)} × ${inr(variable)} = ${inr(sold * variable)}. The change in units is ${num(Math.abs(sold - planned))} ${sold > planned ? 'more' : 'fewer'}.`,
      },
      {
        text: '**(a) Statement from budgeted to actual profit**',
        tables: [
          statement('Two systems (₹)', ['Absorption costing', 'Marginal costing'], [
            ['**Budgeted profit**', budget, budget],
            ['Sales price', tag(s.price), tag(s.price)],
            ['Sales volume, at profit', tag(atProfit), 'None'],
            ['Sales volume, at contribution', 'None', tag(atContribution)],
            ['Variable cost', tag(varGap), tag(varGap)],
            ['Fixed overhead expenditure', tag(spend), tag(spend)],
            ['Fixed overhead volume', tag(volume), 'None'],
            ['**Actual profit**', actual, actual],
          ]),
        ],
      },
      { text: `**(b) What differs**\nAbsorption costing shows ${way(atProfit)} at profit and ${way(volume)} as fixed overhead volume. Marginal costing shows both as one figure, ${way(atContribution)}, because contribution is profit and fixed overheads together.\nThe end is the same because nothing is left in stock: all fixed overheads of the month are charged against its sales in both systems.\nProof: ${inr(sold * actualPrice)} − ${inr(actualVar)} − ${inr(actualFix)} = ${inr(actual)}.` },
    ],
    guide: [
      step(0.5, `Budgeted profit of ${inr(budget)}`),
      step(1, `Sales price variance of ${way(s.price)}`),
      step(1, `Volume at profit of ${way(atProfit)}`),
      step(1, `Volume at contribution of ${way(atContribution)}`),
      step(0.5, `Variable cost variance of ${way(varGap)}`),
      step(1, `Fixed overheads: expenditure ${way(spend)}, volume ${way(volume)} under absorption costing only`),
      step(1, `Both statements end at ${inr(actual)}`),
      step(1, 'Part (b): contribution holds the fixed overheads of a unit, and no stock is left'),
    ],
    watch: [
      'Find the three amounts a unit first: contribution, fixed overheads and profit.',
      'Write “None” where a system has no such variance, so that the difference can be seen.',
      'Fixed overhead expenditure belongs to both statements.',
    ],
  };
}

function verifyTwo(s: DeskSheet): boolean {
  const [b, q] = [figure(s, 'Units made and sold'), figure(s, 'Units made and sold', 2)];
  const [p, ap] = [figure(s, 'Selling price a unit'), figure(s, 'Selling price a unit', 2)];
  const [[v = NaN] = [], [av = NaN] = []] = [nums(s, 2, 1), nums(s, 2, 2)];
  const [f, af] = [figure(s, 'Fixed overheads in all'), figure(s, 'Fixed overheads in all', 2)];
  const [plan, flexed] = [b * (p - v) - f, q * (p - v) - f];
  return agrees(s, {
    budget: plan, atContribution: Math.abs(flexed - plan), volume: Math.abs((q * f) / b - f), atProfit: Math.abs((plan * q) / b - plan), variable: Math.abs(q * v - av), actual: q * ap - av - af,
  });
}

// ---------------------------------------------------------------- d3

function buildTorn(rng: Rng): DeskSheet | null {
  const goods = rng.pick(GOODS);
  const [profit, per, wage, vo] = [rng.step(30, 80, 5), rng.int(2, 5), rng.step(40, 90, 5), rng.int(8, 25)];
  const planned = rng.step(800, 2000, 100);
  const units = eitherWay(rng, [40, 50, 60, 80, 100, 120]);
  const sold = planned + units;
  const slow = eitherWay(rng, [40, 50, 60, 80, 100, 120]);
  const hours = sold * per - slow;
  const [priceVar, material, rate, voSpend, fixed] = [eitherWay(rng, [2100, 3300, 4700]), eitherWay(rng, [1800, 2900, 4100]), eitherWay(rng, [900, 1600, 2300]), eitherWay(rng, [600, 1100, 1900]), eitherWay(rng, [1300, 2700, 3900])];
  const v = variableOverhead({ rate: vo, standardHours: sold * per, hoursWorked: hours, actual: hours * vo - voSpend });
  const [budget, volume, pace] = [planned * profit, units * profit, slow * wage];
  const actual = budget + priceVar + volume + material + rate + pace + v.cost + fixed;
  if (!apart(volume, pace, v.efficiency, v.cost, actual - budget) || actual < 5000) return null;

  return {
    prompt: {
      text: `Rain has washed out a part of the operating statement of ${pickFirm(rng)}, which makes and sells ${goods}. This can still be read for ${pickMonth(rng)}:\n1. Budget: ${num(planned)} units and a profit of ${inr(budget)}. The standard time is ${per} hours a unit.\n2. Sales price variance ${way(priceVar)}; sales margin volume variance ${way(volume)}.\n3. All material variances together ${way(material)}.\n4. Labour rate variance ${way(rate)}; labour efficiency variance ${way(pace)}, at a standard wage of ${inr(wage)} an hour.\n5. Variable overhead expenditure variance ${way(voSpend)}, at a standard rate of ${inr(vo)} an hour.\n6. Actual profit ${inr(actual)}.\n\nFind (a) the units sold and the hours worked, (b) the variable overhead efficiency variance and the variable overheads incurred, and (c) the profit on actual sales at standard cost and the fixed overhead variances in all, which are the only other lines of the statement.`,
    },
    conventions: [BY_MARGIN, 'Wages and variable overheads follow the same labour hours. There was no idle time.', ALL_SOLD, AMOUNT_ONLY],
    checkpoints: [
      unitCheck('sold', 'Units sold', sold, 'Margin volume variance ÷ budgeted profit a unit gives the units above or below the budget.'),
      { id: 'hours', label: 'Hours worked', unit: 'plain', value: hours, tolerance: 0, look: 'Standard hours for the units made, less the hours saved or plus the hours lost.', fromOwn: (own) => (own.sold ?? 0) * per - slow },
      rupeeCheck('pace', towards('Variable overhead efficiency variance', v.efficiency), Math.abs(v.efficiency), 'The same hours as in the labour efficiency variance, at the overhead rate.'),
      rupeeCheck('incurred', 'Variable overheads incurred', hours * vo - voSpend, 'Hours worked × rate, moved by the expenditure variance.', (own) => (own.hours ?? 0) * vo - voSpend),
      rupeeCheck('middle', 'Profit on actual sales at standard cost', budget + priceVar + volume, 'Budgeted profit with the two sales variances.'),
      rupeeCheck('fixed', towards('Fixed overhead variances together', fixed), Math.abs(fixed), 'The actual profit less the profit at standard cost and less all other cost variances.', (own) => Math.abs(actual - (own.middle ?? 0) - material - rate - pace - voSpend - Math.sign(v.efficiency) * (own.pace ?? 0))),
    ],
    answer: [
      {
        text: [
          '**(a) Units and hours**',
          `Budgeted profit: ${inr(budget)} ÷ ${num(planned)} = ${inr(profit)} a unit. ${inr(Math.abs(volume))} ÷ ${inr(profit)} = ${num(Math.abs(units))} units ${units > 0 ? 'more' : 'fewer'}: ${num(sold)} sold.`,
          `Standard hours: ${num(sold)} × ${per} = ${num(sold * per)}. ${inr(Math.abs(pace))} ÷ ${inr(wage)} = ${num(Math.abs(slow))} hours ${slow > 0 ? 'saved' : 'lost'}: ${num(hours)} worked.`,
          '',
          '**(b) Variable overheads**',
          `Efficiency variance: ${num(Math.abs(slow))} × ${inr(vo)} = ${way(v.efficiency)}.`,
          `Incurred: ${num(hours)} × ${inr(vo)} ${sign(-voSpend)} ${inr(Math.abs(voSpend))} = ${inr(hours * vo - voSpend)}.`,
        ].join('\n'),
      },
      {
        text: '**(c) The statement, complete**',
        tables: [
          statement('Operating statement (₹)', ['Amount', 'Running total'], [
            ['**Budgeted profit**', null, budget],
            ['Sales price', tag(priceVar), budget + priceVar],
            ['Sales margin volume', tag(volume), budget + priceVar + volume],
            ['**Profit on actual sales at standard cost**', null, budget + priceVar + volume],
            ['Material', tag(material), budget + priceVar + volume + material],
            ['Labour rate', tag(rate), budget + priceVar + volume + material + rate],
            ['Labour efficiency', tag(pace), budget + priceVar + volume + material + rate + pace],
            ['Variable overhead expenditure', tag(voSpend), budget + priceVar + volume + material + rate + pace + voSpend],
            ['Variable overhead efficiency', tag(v.efficiency), actual - fixed],
            ['Fixed overheads, the balance', tag(fixed), actual],
            ['**Actual profit**', null, actual],
          ]),
        ],
      },
      { text: `The fixed overhead variances are what is left: ${inr(actual)} against ${inr(actual - fixed)}, or ${way(fixed)}.` },
    ],
    guide: [
      step(1, `Units sold: ${num(sold)}, from the margin volume variance`),
      step(1, `Hours worked: ${num(hours)}, from the labour efficiency variance`),
      step(1, `Variable overhead efficiency variance of ${way(v.efficiency)}`),
      step(1, `Variable overheads incurred: ${inr(hours * vo - voSpend)}`),
      step(1, `Profit on actual sales at standard cost: ${inr(budget + priceVar + volume)}`),
      step(1, `Fixed overhead variances of ${way(fixed)}, as the balance`),
      step(1, 'Statement set out in order, with each variance once'),
    ],
    watch: [
      'Look for the variance that has only one unknown, and start there.',
      'The hours lost or saved serve twice: for wages and for variable overheads.',
      'Find the balance last, when all other lines are in place.',
    ],
  };
}

function verifyTorn(s: DeskSheet): boolean {
  const [price = NaN, volume = NaN, material = NaN, rate = NaN, pace = NaN, spend = NaN] = directed(s.prompt.text);
  const [planned, budget, per] = [grab(s, /Budget: ([\d,]+) units/), grab(s, /a profit of ₹ ([\d,]+)/), grab(s, /time is (\d+) hours/)];
  const [wage, vo, actual] = [grab(s, /wage of ₹ (\d+)/), grab(s, /rate of ₹ (\d+)/), grab(s, /Actual profit ₹ ([\d,]+)/)];
  const sold = planned * (1 + volume / budget);
  const hours = sold * per - pace / wage;
  const voPace = (pace / wage) * vo;
  return clean(sold) && agrees(s, {
    sold, hours, pace: Math.abs(voPace), incurred: hours * vo - spend, middle: budget + price + volume, fixed: Math.abs(actual - add([budget, price, volume, material, rate, pace, spend, voPace])),
  });
}

export const fullUnit = unitOf(1, 'The operating statement', 'Budgeted to actual profit with every variance once, and a proof from the books', { build: buildFull, verify: verifyFull });
export const twoUnit = unitOf(2, 'One month under two costing systems', 'The same profit explained under absorption and under marginal costing', { build: buildTwo, verify: verifyTwo });
export const tornUnit = unitOf(3, 'A statement worked back', 'Units, hours, overheads and missing variances from what can still be read', { build: buildTorn, verify: verifyTorn });
