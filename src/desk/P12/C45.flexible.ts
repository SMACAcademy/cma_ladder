/** C45.d1 and C45.d2: a flexible budget with steps at three levels, and a report in three columns that splits the change in profit. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { AMOUNT_ONLY, add, eitherWay, grab, rupeeCheck, statement, tag, towards, way } from './C40.kit';
import { agrees, figure, inr, num, pickFirm, pickMonth, step, unitsFor } from './kit';

const unitOf = unitsFor('C45');
const GOODS = ['garden pumps', 'office chairs', 'ceiling fans', 'steel racks', 'pressure cookers', 'door locks'] as const;

// ---------------------------------------------------------------- d1

const LEVELS = [60, 80, 95] as const;

function buildSteps(rng: Rng): DeskSheet | null {
  const goods = rng.pick(GOODS);
  const units = rng.pick([5000, 10_000, 20_000]);
  const [material, labour, other] = [rng.step(40, 80, 2), rng.step(24, 50, 2), rng.step(8, 20, 2)];
  const [upkeep, indirect] = [rng.step(6, 12, 1) * units, rng.step(10, 18, 1) * units];
  const rent = rng.step(10, 20, 1) * units;
  const salaries = rng.step(14, 26, 1) * units;
  const [low, high] = rng.pick([[10, 20], [10, 25], [5, 15], [20, 30]] as const);
  const each = material + labour + other;
  const base = upkeep + indirect;
  const price = Math.round((each + (base + rent + salaries) / units / rng.pick([1.1, 1.2, 1.3])) / 10) * 10;
  // The lower price is in whole rupees.
  const cut = rng.pick([4, 5, 6, 8, 10].filter((x) => (price * x) % 100 === 0));
  const at = LEVELS.map((level, i) => {
    const n = (units * level) / 50;
    const semi = (base * (100 + [0, low, high][i]!)) / 100;
    const p = i === 2 ? (price * (100 - cut)) / 100 : price;
    const cost = n * each + semi + rent + salaries;
    return { level, n, semi, p, cost, sales: n * p, profit: n * p - cost, up: [0, low, high][i]! };
  });
  const [a, b, c] = at as [(typeof at)[0], (typeof at)[0], (typeof at)[0]];
  if (!at.every((x) => Number.isInteger(x.cost) && Number.isInteger(x.sales)) || a.profit > -5000 || b.profit < 5000 || c.profit < 5000 || Math.abs(c.profit - b.profit) < 0.03 * b.profit) return null;
  const best = c.profit > b.profit ? c : b;
  const line = (label: string, f: (x: (typeof at)[0]) => number | string): [string, ...(string | number)[]] => [label, f(a), f(b), f(c)];

  return {
    prompt: {
      text: `At 50% of its capacity ${pickFirm(rng)} makes ${num(units)} ${goods} a year, which are sold at ${inr(price)} each. The costs at this level are given below.\n\nSemi-variable costs stay the same from 45% up to 70% of capacity. From over 70% to 85% they are ${low}% above the figure given, and beyond 85% they are ${high}% above it. To sell more than 85% of capacity, the price of **all** units has to be cut by ${cut}%.\n\n(a) Prepare a flexible budget at 60%, 80% and 95% of capacity, which shows the profit or loss at each level.\n(b) Which of the three levels should be the budget? Give one point that the figures do not show.`,
      tables: [
        {
          head: ['Costs at 50% of capacity', 'Kind', 'Amount for the year'],
          rows: [
            ['Material', 'Variable', inr(material * units)],
            ['Labour', 'Variable', inr(labour * units)],
            ['Other expenses', 'Variable', inr(other * units)],
            ['Upkeep of plant', 'Semi-variable', inr(upkeep)],
            ['Indirect labour', 'Semi-variable', inr(indirect)],
            ['Rent and depreciation', 'Fixed', inr(rent)],
            ['Office salaries', 'Fixed', inr(salaries)],
          ],
        },
      ],
    },
    conventions: ['Both percentages for semi-variable costs are taken on the costs at 50%.', 'All that is made is sold.', 'Fixed costs are the same at all levels.'],
    checkpoints: [
      rupeeCheck('low', 'Total cost at 60%', a.cost, 'Variable costs × 60/50, with semi-variable and fixed costs unchanged.'),
      rupeeCheck('mid', 'Total cost at 80%', b.cost, `Variable costs × 80/50, semi-variable costs ${low}% above the base, fixed costs unchanged.`),
      rupeeCheck('top', 'Total cost at 95%', c.cost, `Variable costs × 95/50, semi-variable costs ${high}% above the base, fixed costs unchanged.`),
      rupeeCheck('loss', 'Loss at 60%', -a.profit, 'Total cost less sales at the usual price.', (own) => (own.low ?? 0) - a.sales),
      rupeeCheck('midProfit', 'Profit at 80%', b.profit, 'Sales at the usual price less total cost.', (own) => b.sales - (own.mid ?? 0)),
      rupeeCheck('topProfit', 'Profit at 95%', c.profit, `Sales at the price cut by ${cut}%, on all units, less total cost.`, (own) => c.sales - (own.top ?? 0)),
    ],
    answer: [
      {
        text: '**(a) Flexible budget**',
        tables: [
          statement('Flexible budget (₹)', ['60%', '80%', '95%'], [
            line('Units', (x) => x.n),
            line('**Sales**', (x) => x.sales),
            line('Material', (x) => x.n * material),
            line('Labour', (x) => x.n * labour),
            line('Other expenses', (x) => x.n * other),
            line('Upkeep of plant', (x) => (upkeep * (100 + x.up)) / 100),
            line('Indirect labour', (x) => (indirect * (100 + x.up)) / 100),
            line('Rent and depreciation', () => rent),
            line('Office salaries', () => salaries),
            line('**Total cost**', (x) => x.cost),
            line('**Profit or loss**', (x) => (x.profit < 0 ? `(${num(-x.profit)})` : x.profit)),
          ]),
        ],
      },
      {
        text: `**Workings**\nVariable costs: ${inr(material)} + ${inr(labour)} + ${inr(other)} = ${inr(each)} a unit.\nSemi-variable costs together: ${inr(a.semi)} at 60%, ${inr(b.semi)} at 80% and ${inr(c.semi)} at 95%.\nPrice at 95%: ${inr(price)} less ${cut}% = ${inr(c.p)}.\nThe loss at 60% is ${inr(-a.profit)}. The profit is ${inr(b.profit)} at 80% and ${inr(c.profit)} at 95%.`,
      },
      {
        text: `**(b) Choice**\n${best.level}% should be the budget, as it promises the highest profit of the three, ${inr(best.profit)}. ${best === c ? 'The larger volume makes up for the lower price and the higher step.' : 'The lower price and the higher step take more than the extra units bring.'}\nThe figures do not show ${best === c ? 'whether buyers will accept a return to the old price later, whether so many units can be sold at all, or whether the plant can run at 95% without breakdowns' : 'whether so many units can be sold at all, whether rivals will take the buyers who wait for a lower price, or whether the price could be cut for new buyers only'}.`,
      },
    ],
    guide: [
      step(1, `Variable costs moved in proportion: ${inr(each)} a unit in all`),
      step(1, `Semi-variable costs by ranges: ${inr(a.semi)}, ${inr(b.semi)} and ${inr(c.semi)} in all, with fixed costs unchanged`),
      step(1, `Loss of ${inr(-a.profit)} at 60%`),
      step(1, `Profit of ${inr(b.profit)} at 80%`),
      step(1, `Price of ${inr(c.p)} on all units at 95%`),
      step(1, `Profit of ${inr(c.profit)} at 95%`),
      step(0.5, `Part (b): ${best.level}% chosen because of its profit`),
      step(0.5, 'Part (b): one point beyond the figures, such as the effect of the price cut on buyers'),
    ],
    watch: [
      'Both increases are taken on the figure at 50%. Do not add the second to the first.',
      'The lower price applies to all units, not only to those above 85%.',
      'Show a loss in brackets, or call it a loss.',
    ],
  };
}

function verifySteps(s: DeskSheet): boolean {
  const m = (l: string) => figure(s, l, 2);
  const units = grab(s, /makes ([\d,]+) /);
  const [price, low, high, cut] = [grab(s, /sold at ₹ ([\d,]+) each/), grab(s, /85% they are (\d+)% above/), grab(s, /beyond 85% they are (\d+)% above/), grab(s, /cut by (\d+)%/)];
  const cost = (level: number, up: number) =>
    ((m('Material') + m('Labour') + m('Other expenses')) / 50) * level + (m('Upkeep of plant') + m('Indirect labour')) * (1 + up / 100) + m('Rent and depreciation') + m('Office salaries');
  const sales = (level: number, off: number) => (units / 50) * level * price * (1 - off / 100);
  const r = (x: number) => Math.round(x * 1000) / 1000;
  return agrees(s, {
    low: r(cost(60, 0)), mid: r(cost(80, low)), top: r(cost(95, high)),
    loss: r(cost(60, 0) - sales(60, 0)), midProfit: r(sales(80, 0) - cost(80, low)), topProfit: r(sales(95, cut) - cost(95, high)),
  });
}

// ---------------------------------------------------------------- d2

const COMMENTS = {
  material: { name: 'Material', adverse: 'Did the price go up, or was more used than planned?', favourable: 'Was a cheaper grade bought, or was less used than planned?' },
  labour: { name: 'Labour', adverse: 'Has the wage gone up, or did the work go more slowly than planned?', favourable: 'Did the work go faster than planned, or was it done by people on a lower wage?' },
  overhead: { name: 'Variable overheads', adverse: 'Were more hours worked, or was power wasted?', favourable: 'Were fewer hours worked, or were repairs put off?' },
  sales: { name: 'Sales', adverse: 'The average price was below the plan. Were discounts given?', favourable: 'The average price was above the plan. Was it raised, and will buyers accept that for long?' },
} as const;

function buildReport(rng: Rng): DeskSheet | null {
  const goods = rng.pick(GOODS);
  const planned = rng.step(2000, 6000, 200);
  const made = planned + eitherWay(rng, [200, 300, 400, 500, 600]);
  const rate = { material: rng.step(40, 90, 5), labour: rng.step(20, 60, 5), overhead: rng.step(5, 20, 5) };
  const each = rate.material + rate.labour + rate.overhead;
  const price = Math.round((each * rng.pick([1.4, 1.5, 1.6])) / 10) * 10;
  const fixed = Math.round((planned * (price - each) * rng.pick([0.5, 0.6])) / 1000) * 1000;
  const gap = {
    sales: eitherWay(rng, [4200, 6300, 8100, 9900]), material: eitherWay(rng, [3100, 4700, 5900, 7700]), labour: eitherWay(rng, [2300, 3700, 4900, 6100]),
    overhead: eitherWay(rng, [600, 900, 1400, 1900]), fixed: eitherWay(rng, [800, 1700, 2600]),
  };
  const lines = (n: number) => ({ sales: n * price, material: n * rate.material, labour: n * rate.labour, overhead: n * rate.overhead, fixed });
  const profit = (x: ReturnType<typeof lines>) => x.sales - x.material - x.labour - x.overhead - x.fixed;
  const [plan, flex] = [lines(planned), lines(made)];
  const result = { sales: flex.sales + gap.sales, material: flex.material - gap.material, labour: flex.labour - gap.labour, overhead: flex.overhead - gap.overhead, fixed: flex.fixed - gap.fixed };
  const [p1, p2, p3] = [profit(plan), profit(flex), profit(result)];
  const [activity, rest] = [p2 - p1, p3 - p2];
  if (p1 < 8000 || p2 < 8000 || p3 < 8000 || Math.abs(rest) < 1000 || Math.abs(activity + rest) < 1000) return null;
  const part = (k: keyof typeof COMMENTS) => (100 * Math.abs(gap[k])) / flex[k];
  const [big, next] = [...(['material', 'labour', 'overhead', 'sales'] as const)].sort((x, y) => part(y) - part(x)) as [keyof typeof COMMENTS, keyof typeof COMMENTS];
  if (part(big) - part(next) < 0.3) return null;
  const share = Math.round(10 * part(big)) / 10;
  const row = (label: string, k: keyof typeof gap): [string, ...(string | number)[]] => [label, plan[k], flex[k], result[k], tag(gap[k])];

  return {
    prompt: {
      text: `The budget of ${pickFirm(rng)} for ${pickMonth(rng)} was drawn up for ${num(planned)} ${goods}. In fact ${num(made)} were made and sold. The owner compares the two columns below and is ${p3 > p1 ? 'pleased with the higher profit' : 'worried about the lower profit'}.\n\n(a) Prepare a report with the first budget, the flexed budget, the result and the variances.\n(b) Split the change in profit into the effect of activity and the effect of prices and costs.\n(c) Write two short remarks to the owner: what the split tells, and which line should be looked into first, measured by its variance as a percentage of the flexed budget, to one decimal place. Leave fixed overheads out of this comparison.`,
      tables: [
        {
          head: ['Particulars', 'Budget', 'Actual'],
          rows: [
            ['Sales', inr(plan.sales), inr(result.sales)], ['Material', inr(plan.material), inr(result.material)], ['Labour', inr(plan.labour), inr(result.labour)],
            ['Variable overheads', inr(plan.overhead), inr(result.overhead)], ['Fixed overheads', inr(plan.fixed), inr(result.fixed)], ['Profit', inr(p1), inr(p3)],
          ],
        },
      ],
    },
    conventions: ['Sales, material, labour and variable overheads follow the units. Fixed overheads do not change between these two levels.', AMOUNT_ONLY],
    checkpoints: [
      rupeeCheck('flexSales', 'Sales in the flexed budget', flex.sales, 'Budgeted price × units really sold.'),
      rupeeCheck('flex', 'Profit in the flexed budget', p2, 'Flexed sales less flexed variable costs, less the budgeted fixed overheads.'),
      rupeeCheck('activity', towards('Variance from activity', activity), Math.abs(activity), 'Flexed profit less the profit of the first budget.', (own) => Math.abs((own.flex ?? 0) - p1)),
      rupeeCheck('rest', towards('Variance from prices and costs', rest), Math.abs(rest), 'Actual profit less flexed profit.', (own) => Math.abs(p3 - (own.flex ?? 0))),
    ],
    answer: [
      {
        text: `**(a) Report**\nThe flexed column is the budget × ${num(made)}/${num(planned)}, except for fixed overheads.`,
        tables: [
          statement('Budget report (₹)', ['First budget', 'Flexed budget', 'Actual', 'Variance from the flexed budget'], [
            ['Units', planned, made, made, 'None'],
            row('Sales', 'sales'), row('Material', 'material'), row('Labour', 'labour'), row('Variable overheads', 'overhead'), row('Fixed overheads', 'fixed'),
            ['**Profit**', p1, p2, p3, tag(rest)],
          ]),
        ],
      },
      { text: `**(b) The change in profit**\nActivity: ${inr(p2)} against ${inr(p1)} = ${way(activity)}.\nPrices and costs: ${inr(p3)} against ${inr(p2)} = ${way(rest)}.\nTogether: ${way(activity + rest)}.` },
      {
        text: `**(c) Remarks**\n1. ${activity > 0 ? `The ${num(made - planned)} extra units alone should have added ${inr(activity)}.` : `The ${num(planned - made)} units that were not sold explain a fall in profit of ${inr(-activity)}.`} ${rest > 0 ? `Apart from that, prices and costs were ${inr(rest)} better than the budget allows for this output.` : `Prices and costs were ${inr(-rest)} worse than the budget allows for this output.`}\n2. ${COMMENTS[big].name} should be looked into first: ${way(gap[big])} is ${share}% of the flexed figure of ${inr(flex[big])}, more than for any other of these lines. ${COMMENTS[big][gap[big] > 0 ? 'favourable' : 'adverse']}`,
      },
    ],
    guide: [
      step(1, `Sales and variable costs flexed to ${num(made)} units, with fixed overheads unchanged`),
      step(1, `Flexed profit of ${inr(p2)}`),
      step(1, 'Variance of each line from the flexed budget, with its direction'),
      step(1, `Effect of activity: ${way(activity)}`),
      step(1, `Effect of prices and costs: ${way(rest)}`),
      step(1, 'Part (c): what the split tells the owner'),
      step(1, `Part (c): ${COMMENTS[big].name.toLowerCase()} first, at ${share}% of the flexed figure, with a possible cause`),
    ],
    watch: [
      'Compare the result with the flexed budget and not with the first one.',
      'More sales than allowed are favourable. More costs than allowed are adverse.',
      'A favourable variance may need a look as well, for example if cheaper material was bought.',
    ],
  };
}

function verifyReport(s: DeskSheet): boolean {
  const [b, q] = [grab(s, /drawn up for ([\d,]+) /), grab(s, /In fact ([\d,]+) were/)];
  const f = (l: string) => figure(s, l);
  const contribution = f('Sales') - f('Material') - f('Labour') - f('Variable overheads');
  const flex = (contribution * q) / b - f('Fixed overheads');
  const actual = figure(s, 'Sales', 2) - add(['Material', 'Labour', 'Variable overheads', 'Fixed overheads'].map((l) => figure(s, l, 2)));
  const r = (x: number) => Math.round(x * 1000) / 1000;
  return figure(s, 'Profit', 2) === actual && f('Profit') === contribution - f('Fixed overheads') &&
    agrees(s, { flexSales: r((f('Sales') * q) / b), flex: r(flex), activity: r(Math.abs((contribution * (q - b)) / b)), rest: r(Math.abs(actual - flex)) });
}

export const stepsUnit = unitOf(1, 'A flexible budget with steps', 'Three levels of capacity, costs that jump, a price cut, and the choice of a budget', { build: buildSteps, verify: verifySteps });
export const reportUnit = unitOf(2, 'A report in three columns', 'First budget, flexed budget and result, with the change in profit split in two', { build: buildReport, verify: verifyReport });
