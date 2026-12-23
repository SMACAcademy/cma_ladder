/** C22.d1 to C22.d3: income statements under marginal and absorption costing, for one period, for two years, and from one system to the other. */
import { bothProfits } from '@/engine/costing/marginal';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { agrees, clean, figure, inr, num, pickFirm, pickMonth, step, unitsFor } from './kit';
import { rupeeCheck, statement } from './C22.kit';

const unitOf = unitsFor('C22');
const HEAD = ['Particulars', 'Details'];

interface Cost { price: number; material: number; wages: number; overhead: number; selling: number; fixed: number }

function drawCost(rng: Rng): Cost {
  const [material, wages, overhead, selling, fixed] = [rng.int(40, 120), rng.int(20, 60), rng.int(8, 30), rng.int(5, 20), rng.int(16, 48)];
  return { material, wages, overhead, selling, fixed, price: 5 * Math.ceil(((material + wages + overhead + selling + fixed) * (1.25 + 0.25 * rng.next())) / 5) };
}
const variableOf = (c: Cost) => c.material + c.wages + c.overhead;

// ---------------------------------------------------------------- d1: one period

function buildOne(rng: Rng): DeskSheet | null {
  const c = drawCost(rng);
  const variable = variableOf(c);
  const made = rng.step(3000, 8000, 500);
  const normal = made + rng.pick([-1000, -500, 500, 1000]);
  const left = rng.step(300, 900, 100);
  const sold = made - left;
  const fixedProduction = normal * c.fixed;
  const other = 1000 * rng.int(20, 70);
  const r = bothProfits({ price: c.price, variable, variableSelling: c.selling, fixedProduction, fixedOther: other, fixedRate: c.fixed, made, sold });
  if (!clean(normal, r.marginal - 10_000, r.absorption - 10_000)) return null;
  // A rate a tenth too high must not over-absorb just what the right one leaves under-absorbed: the amount would hide the slip.
  if (Math.abs(2 * fixedProduction - made * (2.1 * c.fixed + 1)) < 1) return null;
  const [firm, month] = [pickFirm(rng), pickMonth(rng)];
  const over = r.overAbsorbed > 0;
  const gap = Math.abs(r.overAbsorbed);
  const word = over ? 'over-absorbed' : 'under-absorbed';
  const full = variable + c.fixed;
  const sales = sold * c.price;
  const goods = made * full - r.closing.absorption;
  const gross = sales - goods + r.overAbsorbed;
  const rise = r.absorption - r.marginal;

  return {
    prompt: {
      text: `${firm} makes a single product. Its figures for ${month} are given below.\n\nPrepare:\n(a) an income statement under absorption costing,\n(b) an income statement under marginal costing, and\n(c) a reconciliation of the two profits, with the reason for the difference.`,
      tables: [
        {
          head: HEAD,
          rows: [
            ['Units made', `${num(made)} units`],
            ['Units sold', `${num(sold)} units`],
            ['Normal output of a month', `${num(normal)} units`],
            ['Selling price', `${inr(c.price)} a unit`],
            ['Direct material', `${inr(c.material)} a unit`],
            ['Direct wages', `${inr(c.wages)} a unit`],
            ['Variable production overhead', `${inr(c.overhead)} a unit`],
            ['Variable selling cost', `${inr(c.selling)} a unit sold`],
            ['Fixed production overhead', `${inr(fixedProduction)} for the month`],
            ['Fixed selling and office cost', `${inr(other)} for the month`],
          ],
        },
      ],
    },
    conventions: [
      'There was no opening stock and no work in progress.',
      'Fixed production overhead is absorbed at a rate per unit based on normal output. The amount incurred was as budgeted.',
      'Under- or over-absorbed overhead goes to the profit of the month.',
    ],
    checkpoints: [
      rupeeCheck('rate', 'Fixed production overhead absorbed by each unit', c.fixed, 'Divide the fixed production overhead by the normal output, not by the units made.', undefined, 0),
      rupeeCheck('closing', 'Closing stock under absorption costing', r.closing.absorption, 'Units left × (variable production cost + fixed overhead rate). Selling cost has no place in it.', (own) => left * (variable + (own.rate ?? 0))),
      rupeeCheck('gap', `Fixed production overhead ${word}`, gap, 'Compare units made × rate with the overhead incurred.', (own) => Math.abs(made * (own.rate ?? 0) - fixedProduction)),
      rupeeCheck('absorption', 'Profit under absorption costing', r.absorption, 'Sales less full cost of goods sold, adjusted for under- or over-absorption, less selling and office costs.', (own) => sales - (made * (variable + (own.rate ?? 0)) - (own.closing ?? 0)) + (made * (own.rate ?? 0) >= fixedProduction ? 1 : -1) * (own.gap ?? 0) - sold * c.selling - other),
      rupeeCheck('contribution', 'Contribution', r.contribution, 'Sales less all variable cost of the units sold, variable selling cost included.'),
      rupeeCheck('marginal', 'Profit under marginal costing', r.marginal, 'Contribution less all the fixed cost of the month.', (own) => (own.contribution ?? 0) - fixedProduction - other),
    ],
    answer: [
      {
        text: [
          '**Working notes**',
          `1. Fixed production overhead rate: ${inr(fixedProduction)} ÷ ${num(normal)} = ${inr(c.fixed)} a unit.`,
          `2. Variable production cost: ${inr(c.material)} + ${inr(c.wages)} + ${inr(c.overhead)} = ${inr(variable)} a unit. Full production cost: ${inr(variable)} + ${inr(c.fixed)} = ${inr(full)}.`,
          `3. Closing stock: ${num(made)} − ${num(sold)} = ${num(left)} units. At full cost: ${inr(r.closing.absorption)}. At variable cost: ${inr(r.closing.marginal)}.`,
          `4. Overhead absorbed: ${num(made)} × ${inr(c.fixed)} = ${inr(r.absorbed)}, against ${inr(fixedProduction)} incurred: ${word} by ${inr(gap)}.`,
        ].join('\n'),
      },
      {
        text: '**(a) Absorption costing**',
        tables: [
          statement(`Income statement for ${month} (absorption costing)`, ['₹'], [
            ['Sales', sales],
            [`Production cost of ${num(made)} units at ${inr(full)}`, made * full],
            [`Less: Closing stock, ${num(left)} units at ${inr(full)}`, r.closing.absorption],
            ['**Cost of goods sold**', goods],
            [over ? 'Less: Over-absorbed overhead' : 'Add: Under-absorbed overhead', gap],
            ['**Gross profit**', gross],
            [`Less: Variable selling cost, ${num(sold)} × ${inr(c.selling)}`, sold * c.selling],
            ['Less: Fixed selling and office cost', other],
            ['**Profit**', r.absorption],
          ]),
        ],
      },
      {
        text: '**(b) Marginal costing**',
        tables: [
          statement(`Income statement for ${month} (marginal costing)`, ['₹'], [
            ['Sales', sales],
            [`Variable production cost of ${num(made)} units at ${inr(variable)}`, made * variable],
            [`Less: Closing stock, ${num(left)} units at ${inr(variable)}`, r.closing.marginal],
            ['**Variable cost of goods sold**', sold * variable],
            [`Add: Variable selling cost, ${num(sold)} × ${inr(c.selling)}`, sold * c.selling],
            ['**Contribution**', r.contribution],
            ['Less: Fixed production overhead', fixedProduction],
            ['Less: Fixed selling and office cost', other],
            ['**Profit**', r.marginal],
          ]),
        ],
      },
      {
        text: `**(c) Reconciliation**\nThere was no opening stock. The closing stock holds ${num(left)} units × ${inr(c.fixed)} = ${inr(rise)} of this month’s fixed production overhead under absorption costing, and none under marginal costing.`,
        tables: [
          statement('Reconciliation of profits', ['₹'], [
            ['Profit under marginal costing', r.marginal],
            [`Add: Fixed overhead held in closing stock, ${num(left)} × ${inr(c.fixed)}`, rise],
            ['**Profit under absorption costing**', r.absorption],
          ]),
        ],
      },
    ],
    guide: [
      step(0.5, `Fixed overhead rate of ${inr(c.fixed)}, based on normal output`),
      step(1, `Units made and closing stock both taken at full production cost of ${inr(full)}, giving cost of goods sold of ${inr(goods)}`),
      step(1, `Overhead ${word} by ${inr(gap)}, adjusted in the right direction`),
      step(0.5, 'Selling and office costs charged in full to the month and kept out of stock'),
      step(0.5, `Profit under absorption costing, ${inr(r.absorption)}`),
      step(1, `Closing stock at variable production cost only, ${inr(r.closing.marginal)}, in the marginal statement`),
      step(0.5, 'Variable selling cost taken off before contribution'),
      step(0.5, `Contribution shown as a separate line, ${inr(r.contribution)}`),
      step(0.5, `Both fixed costs of the month deducted in full, leaving ${inr(r.marginal)}`),
      step(0.5, `Difference of ${inr(rise)} traced to units left × fixed overhead rate`),
      step(0.5, 'Reason given: absorption costing carries that overhead forward in stock'),
    ],
    watch: [
      'The overhead rate rests on **normal** output. Using the units made hides the under- or over-absorption.',
      'Variable selling cost depends on units **sold**, and it never goes into stock.',
      'The gap between the profits comes from stock, not from the under- or over-absorbed overhead.',
    ],
  };
}

function verifyOne(s: DeskSheet): boolean {
  const f = (l: string) => figure(s, l);
  const variable = f('Direct material') + f('Direct wages') + f('Variable production overhead');
  const [made, sold, fixed, other] = [f('Units made'), f('Units sold'), f('Fixed production overhead'), f('Fixed selling and office cost')];
  const contribution = sold * (f('Selling price') - variable - f('Variable selling cost'));
  const rate = fixed / f('Normal output of a month');
  const marginal = contribution - fixed - other;
  return agrees(s, { rate, closing: (made - sold) * (variable + rate), gap: Math.abs(fixed - made * rate), absorption: marginal + (made - sold) * rate, contribution, marginal });
}

// ---------------------------------------------------------------- d2: two years

function buildTwo(rng: Rng): DeskSheet | null {
  const c = drawCost(rng);
  const variable = variableOf(c);
  const normal = rng.step(8000, 20_000, 1000);
  const less = rng.step(500, 2000, 500);
  const made: [number, number] = [normal, normal - less];
  const stock1 = rng.step(800, 2400, 200);
  const stock2 = rng.step(200, 600, 100);
  const sold: [number, number] = [made[0] - stock1, made[1] + stock1 - stock2];
  const fixed = normal * c.fixed;
  const other = 5000 * rng.int(12, 40);
  const base = { price: c.price, variable, variableSelling: c.selling, fixedProduction: fixed, fixedOther: other, fixedRate: c.fixed };
  const y1 = bothProfits({ ...base, made: made[0], sold: sold[0] });
  const y2 = bothProfits({ ...base, made: made[1], sold: sold[1], opening: { units: stock1 } });
  if (![y1.marginal, y1.absorption, y2.marginal, y2.absorption].every((x) => clean(x) && x > 20_000)) return null;
  const firm = pickFirm(rng);
  const full = variable + c.fixed;
  const each = c.price - variable - c.selling;
  const under = less * c.fixed;
  const pair = (f: (i: 0 | 1) => number): [number, number] => [f(0), f(1)];
  const years = [y1, y2] as const;

  return {
    prompt: {
      text: `${firm} began business on 1 April 2025. Its figures for the first two years are given below. Prices and costs did not change.\n\n(a) Prepare income statements for both years under marginal costing.\n(b) Prepare income statements for both years under absorption costing.\n(c) Reconcile the two profits of each year.`,
      tables: [
        { head: ['Units', '2025-26', '2026-27'], rows: [['Units made', num(made[0]), num(made[1])], ['Units sold', num(sold[0]), num(sold[1])]] },
        {
          head: HEAD,
          rows: [
            ['Selling price', `${inr(c.price)} a unit`],
            ['Variable production cost', `${inr(variable)} a unit`],
            ['Variable selling cost', `${inr(c.selling)} a unit sold`],
            ['Fixed production overhead', `${inr(fixed)} a year`],
            ['Fixed selling and office cost', `${inr(other)} a year`],
            ['Normal output', `${num(normal)} units a year`],
          ],
        },
      ],
    },
    conventions: [
      'There was no work in progress at any time.',
      'Fixed production overhead is absorbed at a rate per unit based on normal output. The amount incurred each year was as budgeted.',
      'Under-absorbed overhead is charged to the profit of the year.',
    ],
    checkpoints: [
      rupeeCheck('m1', 'Profit of 2025-26 under marginal costing', y1.marginal, 'Units sold × contribution per unit, less all the fixed cost of the year.'),
      rupeeCheck('m2', 'Profit of 2026-27 under marginal costing', y2.marginal, 'Units sold × contribution per unit, less all the fixed cost of the year.'),
      rupeeCheck('rate', 'Fixed production overhead absorbed by each unit', c.fixed, 'Divide the fixed production overhead of a year by the normal output.', undefined, 0),
      rupeeCheck('a1', 'Profit of 2025-26 under absorption costing', y1.absorption, 'Closing stock carries variable production cost and the fixed overhead rate.', (own) => sold[0] * (each - (own.rate ?? 0)) + made[0] * (own.rate ?? 0) - fixed - other),
      rupeeCheck('under', 'Overhead under-absorbed in 2026-27', under, 'Overhead incurred less units made × rate.', (own) => Math.abs(fixed - made[1] * (own.rate ?? 0))),
      rupeeCheck('a2', 'Profit of 2026-27 under absorption costing', y2.absorption, 'Opening stock comes in at full cost, and the under-absorbed overhead is charged.', (own) => sold[1] * (each - (own.rate ?? 0)) - (made[1] * (own.rate ?? 0) > fixed ? -1 : 1) * (own.under ?? 0) - other),
    ],
    answer: [
      {
        text: [
          '**Working notes**',
          `1. Fixed production overhead rate: ${inr(fixed)} ÷ ${num(normal)} = ${inr(c.fixed)}. Full production cost: ${inr(variable)} + ${inr(c.fixed)} = ${inr(full)} a unit.`,
          `2. Closing stock of 2025-26: ${num(made[0])} − ${num(sold[0])} = ${num(stock1)} units. Closing stock of 2026-27: ${num(stock1)} + ${num(made[1])} − ${num(sold[1])} = ${num(stock2)} units.`,
          `3. Under-absorbed in 2026-27: ${inr(fixed)} − ${num(made[1])} × ${inr(c.fixed)} = ${inr(under)}. In 2025-26 output was normal, so nothing was under-absorbed.`,
        ].join('\n'),
      },
      {
        text: '**(a) Marginal costing**',
        tables: [
          statement('Income statements (marginal costing)', ['2025-26 (₹)', '2026-27 (₹)'], [
            ['Sales', ...pair((i) => sold[i] * c.price)],
            [`Opening stock at ${inr(variable)}`, ...pair((i) => years[i].opening.marginal)],
            ['Add: Variable cost of units made', ...pair((i) => made[i] * variable)],
            [`Less: Closing stock at ${inr(variable)}`, ...pair((i) => years[i].closing.marginal)],
            ['**Variable cost of goods sold**', ...pair((i) => sold[i] * variable)],
            ['Add: Variable selling cost', ...pair((i) => sold[i] * c.selling)],
            ['**Contribution**', ...pair((i) => years[i].contribution)],
            ['Less: Fixed production overhead', fixed, fixed],
            ['Less: Fixed selling and office cost', other, other],
            ['**Profit**', ...pair((i) => years[i].marginal)],
          ]),
        ],
      },
      {
        text: '**(b) Absorption costing**',
        tables: [
          statement('Income statements (absorption costing)', ['2025-26 (₹)', '2026-27 (₹)'], [
            ['Sales', ...pair((i) => sold[i] * c.price)],
            [`Opening stock at ${inr(full)}`, ...pair((i) => years[i].opening.absorption)],
            [`Add: Cost of units made at ${inr(full)}`, ...pair((i) => made[i] * full)],
            [`Less: Closing stock at ${inr(full)}`, ...pair((i) => years[i].closing.absorption)],
            ['**Cost of goods sold**', ...pair((i) => sold[i] * full)],
            ['Add: Under-absorbed overhead', 0, under],
            ['**Gross profit**', ...pair((i) => sold[i] * (c.price - full) + years[i].overAbsorbed)],
            ['Less: Variable selling cost', ...pair((i) => sold[i] * c.selling)],
            ['Less: Fixed selling and office cost', other, other],
            ['**Profit**', ...pair((i) => years[i].absorption)],
          ]),
        ],
      },
      {
        text: '**(c) Reconciliation**\nStock rose in 2025-26, so absorption costing carried fixed overhead forward and shows more profit. Stock fell in 2026-27, so it charged overhead of the year before as well and shows less.',
        tables: [
          statement('Reconciliation of profits', ['2025-26 (₹)', '2026-27 (₹)'], [
            ['Profit under marginal costing', y1.marginal, y2.marginal],
            [`Add: Fixed overhead in closing stock at ${inr(c.fixed)}`, stock1 * c.fixed, stock2 * c.fixed],
            [`Less: Fixed overhead in opening stock at ${inr(c.fixed)}`, 0, stock1 * c.fixed],
            ['**Profit under absorption costing**', y1.absorption, y2.absorption],
          ]),
        ],
      },
    ],
    guide: [
      step(0.5, `Closing stocks of ${num(stock1)} and ${num(stock2)} units found`),
      step(0.5, 'Stock taken at variable production cost in the marginal statements'),
      step(1, `Contribution of ${inr(y1.contribution)} and ${inr(y2.contribution)}, after variable selling cost`),
      step(1, `All fixed cost deducted each year: marginal profits of ${inr(y1.marginal)} and ${inr(y2.marginal)}`),
      step(0.5, `Fixed overhead rate of ${inr(c.fixed)} and full production cost of ${inr(full)}`),
      step(0.5, 'Opening stock of 2026-27 brought in at the closing value of 2025-26'),
      step(1, `Under-absorbed overhead of ${inr(under)} found and charged in 2026-27 only`),
      step(1, `Absorption profits of ${inr(y1.absorption)} and ${inr(y2.absorption)}`),
      step(0.5, `2025-26 reconciled: ${num(stock1)} × ${inr(c.fixed)} added for the rise in stock`),
      step(0.5, `2026-27 reconciled: overhead in opening stock deducted, with the reason that stock fell`),
    ],
    watch: [
      'In the second year units sold can be more than units made, because opening stock is sold too.',
      'Contribution comes from units **sold**. Units made affect only the stock and the overhead absorbed.',
      'The marginal profit of the second year takes no fixed overhead from opening stock. The absorption profit does.',
    ],
  };
}

function verifyTwo(s: DeskSheet): boolean {
  const f = (l: string, col = 1) => figure(s, l, col);
  const [fixed, other] = [f('Fixed production overhead'), f('Fixed selling and office cost')];
  const rate = fixed / f('Normal output');
  const each = f('Selling price') - f('Variable production cost') - f('Variable selling cost');
  const m = (i: number) => f('Units sold', i) * each - fixed - other;
  const left1 = f('Units made', 1) - f('Units sold', 1);
  const left2 = left1 + f('Units made', 2) - f('Units sold', 2);
  return agrees(s, { m1: m(1), m2: m(2), rate, a1: m(1) + left1 * rate, under: fixed - rate * f('Units made', 2), a2: m(2) + (left2 - left1) * rate });
}

// ---------------------------------------------------------------- d3: from absorption to marginal

function buildRedraft(rng: Rng): DeskSheet | null {
  const variable = rng.int(70, 180);
  const oldFixed = rng.int(18, 44);
  const fixed = oldFixed + rng.pick([-6, -5, -4, -3, 3, 4, 5, 6]);
  const made = rng.step(5000, 14_000, 500);
  const open = rng.step(400, 1500, 100);
  const close = rng.step(400, 1500, 100);
  if (open === close) return null;
  const sold = open + made - close;
  const oldVariable = variable - rng.int(3, 12);
  const selling = rng.int(6, 22);
  const price = 5 * Math.ceil(((variable + fixed + selling) * (1.25 + 0.2 * rng.next())) / 5);
  const other = 5000 * rng.int(10, 36);
  const r = bothProfits({ price, variable, variableSelling: selling, fixedProduction: made * fixed, fixedOther: other, fixedRate: fixed, made, sold, opening: { units: open, variable: oldVariable, fixedRate: oldFixed } });
  if (!clean(r.marginal, r.absorption) || r.marginal < 20_000 || r.absorption < 20_000) return null;
  const firm = pickFirm(rng);
  const sales = sold * price;
  const goods = r.opening.absorption + made * (variable + fixed) - r.closing.absorption;
  const goodsM = r.opening.marginal + made * variable - r.closing.marginal;
  const [inOpen, inClose] = [open * oldFixed, close * fixed];
  if (Math.abs(inOpen - inClose) < 1000) return null;

  return {
    prompt: {
      text: `The accountant of ${firm} has prepared this income statement for 2026-27 under absorption costing. The manager wants to see the same year under marginal costing.\n\nPrepare:\n(a) the values of opening and closing stock under marginal costing,\n(b) the income statement under marginal costing, and\n(c) a reconciliation of the two profits.`,
      tables: [
        {
          caption: 'Income statement for 2026-27 (absorption costing)',
          head: ['Particulars', '₹'],
          rows: [
            ['Sales', num(sales)],
            ['Opening stock', num(r.opening.absorption)],
            ['Add: Production cost of the year', num(made * (variable + fixed))],
            ['Less: Closing stock', num(r.closing.absorption)],
            ['Cost of goods sold', num(goods)],
            ['Gross profit', num(sales - goods)],
            ['Less: Variable selling cost', num(sold * selling)],
            ['Less: Fixed selling and office cost', num(other)],
            ['Profit', num(r.absorption)],
          ],
        },
        {
          caption: 'Units and production cost',
          head: ['Particulars', 'Opening stock (made in 2025-26)', 'Made in 2026-27'],
          rows: [
            ['Units', num(open), num(made)],
            ['Variable production cost per unit', inr(oldVariable), inr(variable)],
            ['Fixed production overhead per unit', inr(oldFixed), inr(fixed)],
          ],
        },
      ],
    },
    conventions: [
      `Closing stock is ${num(close)} units, all made in 2026-27. Goods are sold first in, first out.`,
      'Output of the year was normal output, so overhead absorbed equals overhead incurred.',
      'There is no work in progress.',
    ],
    checkpoints: [
      rupeeCheck('open', 'Opening stock under marginal costing', r.opening.marginal, 'Opening units × the variable production cost of last year.'),
      rupeeCheck('close', 'Closing stock under marginal costing', r.closing.marginal, 'Closing units × the variable production cost of this year.'),
      rupeeCheck('contribution', 'Contribution', r.contribution, 'Sales less variable cost of goods sold and less variable selling cost.', (own) => sales - ((own.open ?? 0) + made * variable - (own.close ?? 0)) - sold * selling),
      rupeeCheck('marginal', 'Profit under marginal costing', r.marginal, 'Take the whole fixed production overhead of the year off, and the fixed selling and office cost.', (own) => (own.contribution ?? 0) - made * fixed - other),
      rupeeCheck('gap', `Excess of ${r.marginal > r.absorption ? 'marginal over absorption' : 'absorption over marginal'} profit`, Math.abs(r.absorption - r.marginal), 'Fixed overhead in closing stock at this year’s rate, against that in opening stock at last year’s rate.', (own) => Math.abs(r.absorption - (own.marginal ?? 0))),
    ],
    answer: [
      {
        text: [
          '**(a) Stock under marginal costing**',
          `1. Opening stock: ${num(open)} × ${inr(oldVariable)} = ${inr(r.opening.marginal)}.`,
          `2. Closing stock: ${num(close)} × ${inr(variable)} = ${inr(r.closing.marginal)}.`,
          `3. Fixed production overhead of the year: ${num(made)} × ${inr(fixed)} = ${inr(made * fixed)}.`,
        ].join('\n'),
      },
      {
        text: '**(b) Marginal costing**',
        tables: [
          statement('Income statement for 2026-27 (marginal costing)', ['₹'], [
            ['Sales', sales],
            ['Opening stock', r.opening.marginal],
            [`Add: Variable production cost, ${num(made)} × ${inr(variable)}`, made * variable],
            ['Less: Closing stock', r.closing.marginal],
            ['**Variable cost of goods sold**', goodsM],
            ['Add: Variable selling cost', sold * selling],
            ['**Contribution**', r.contribution],
            ['Less: Fixed production overhead', made * fixed],
            ['Less: Fixed selling and office cost', other],
            ['**Profit**', r.marginal],
          ]),
        ],
      },
      {
        text: `**(c) Reconciliation**\nFixed overhead brought in with opening stock is ${num(open)} × ${inr(oldFixed)} = ${inr(inOpen)}. Fixed overhead carried out in closing stock is ${num(close)} × ${inr(fixed)} = ${inr(inClose)}. The profits differ by ${inr(Math.abs(inClose - inOpen))}.`,
        tables: [
          statement('Reconciliation of profits', ['₹'], [
            ['Profit under absorption costing', r.absorption],
            ['Add: Fixed overhead in opening stock', inOpen],
            ['Less: Fixed overhead in closing stock', inClose],
            ['**Profit under marginal costing**', r.marginal],
          ]),
        ],
      },
    ],
    guide: [
      step(1, `Opening stock at last year’s variable production cost, ${inr(r.opening.marginal)}`),
      step(1, `Closing stock at this year’s variable production cost, ${inr(r.closing.marginal)}`),
      step(1, `Variable cost of goods sold, ${inr(goodsM)}`),
      step(1, `Variable selling cost taken off before contribution of ${inr(r.contribution)}`),
      step(1, `Whole fixed production overhead of the year, ${inr(made * fixed)}, charged with the other fixed cost`),
      step(0.5, `Profit under marginal costing, ${inr(r.marginal)}`),
      step(0.5, `Fixed overhead in opening stock at last year’s rate, ${inr(inOpen)}`),
      step(0.5, `Fixed overhead in closing stock at this year’s rate, ${inr(inClose)}`),
      step(0.5, 'Both applied in the right direction, so that the two profits agree'),
    ],
    watch: [
      'Each stock keeps the rates of the year in which it was made. Do not value opening stock at this year’s cost.',
      'The fixed production overhead charged is that of the units **made**, the whole of the year’s cost.',
      'Going from absorption to marginal profit, overhead in opening stock is **added** and overhead in closing stock is taken off.',
    ],
  };
}

function verifyRedraft(s: DeskSheet): boolean {
  const f = (l: string, col = 1) => figure(s, l, col);
  const close = Number((/Closing stock is ([\d,]+)/.exec(s.conventions[0] ?? '')?.[1] ?? '').replace(/,/g, ''));
  const open = f('Units', 1) * f('Variable production cost per unit', 1);
  const closing = close * f('Variable production cost per unit', 2);
  // The printed profit, freed of the overhead that moved through stock.
  const marginal = f('Profit') + f('Opening stock') - open - (f('Less: Closing stock') - closing);
  const contribution = marginal + f('Units', 2) * f('Fixed production overhead per unit', 2) + f('Less: Fixed selling and office cost');
  return agrees(s, { open, close: closing, contribution, marginal, gap: Math.abs(f('Profit') - marginal) });
}

export const onePeriodUnit = unitOf(1, 'Income statements both ways, with a reconciliation', 'Two income statements and a reconciliation of the profits', { build: buildOne, verify: verifyOne });
export const twoYearsUnit = unitOf(2, 'Two years under both systems', 'Income statements for two years both ways, and a reconciliation of each', { build: buildTwo, verify: verifyTwo });
export const redraftUnit = unitOf(3, 'From absorption costing to marginal costing', 'Stock values, a marginal costing statement and a reconciliation', { build: buildRedraft, verify: verifyRedraft });
