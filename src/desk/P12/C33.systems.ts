/** C33.d1 and C33.d3: three years under marginal and absorption costing, and a manager who makes goods for stock. */
import { yearsBothWays } from '@/engine/costing/twoSystems';
import type { Rng } from '@/generators/rng';
import { grab, rate as money, rupeeCheck, statement } from '../P08/C22.kit';
import type { DeskSheet } from '../types';
import { pickMaker, read, total } from './C32.kit';
import { agrees, clean, inr, num, step, unitsFor } from './kit';

const unitOf = unitsFor('C33');

// ---------------------------------------------------------------- d1

function buildYears(rng: Rng): DeskSheet | null {
  const normal = rng.step(8000, 16_000, 1000);
  const [rate, spare] = [rng.int(15, 50), rng.int(30, 90)];
  const each = rate + spare;
  const variable = rng.int(80, 240);
  const fixed = normal * rate;
  const made = [0, 1, 2].map(() => normal - 500 * rng.int(-1, 3));
  const change = [500 * rng.int(2, 5), 500 * rng.int(-1, 2), -500 * rng.int(1, 4)];
  const years = made.map((m, i) => ({ made: m, sold: m - (change[i] as number), fixed }));
  const got = yearsBothWays(years, { contribution: each, rate });
  const [a, b, c] = got as [(typeof got)[0], (typeof got)[0], (typeof got)[0]];
  if (c.closing < 500 || b.closing < 500 || made.every((m) => m === normal) || !clean(...got.map((y) => y.marginal), ...got.map((y) => y.absorption)) || years.some((y) => y.sold < 3000) || change[1] === 0) return null;
  const firm = pickMaker(rng);
  const price = variable + each;
  const names = ['Year 1', 'Year 2', 'Year 3'];
  const totals = { marginal: total(got.map((y) => y.marginal)), absorption: total(got.map((y) => y.absorption)) };
  const held = c.closing * rate;

  return {
    prompt: {
      text: `${firm} began business in Year 1. It sells its product at ${inr(price)} a unit, with a variable cost of ${inr(variable)}. Fixed production overhead is ${inr(fixed)} a year, and the overhead rate is based on a normal output of ${num(normal)} units a year. Output and sales are given below.\n\n(a) Prepare statements of profit for the three years under marginal costing and under absorption costing.\n(b) Agree the two profits of each year, and the totals of the three years.\n(c) A director asks which of the two totals is the “true” profit, and why the gap changes from year to year. Answer briefly.`,
      tables: [{ head: ['Units', ...names], rows: [['Made', ...years.map((y) => num(y.made))], ['Sold', ...years.map((y) => num(y.sold))]] }],
    },
    conventions: ['Prices, variable cost per unit and total fixed overhead are the same each year.', 'Under- or over-absorbed overhead is taken to the profit and loss of the year.'],
    checkpoints: [
      rupeeCheck('m1', 'Year 1 profit by marginal costing', a.marginal, 'Contribution on the units sold, less all the fixed overhead of the year.'),
      rupeeCheck('a1', 'Year 1 profit by absorption costing', a.absorption, 'Full cost of the units sold, then under- or over-absorption.', (o) => (o.m1 ?? 0) + (a.closing - a.opening) * rate),
      rupeeCheck('m2', 'Year 2 profit by marginal costing', b.marginal, 'Use the units sold in Year 2.'),
      rupeeCheck('a2', 'Year 2 profit by absorption costing', b.absorption, 'Stock moved again in Year 2. Which way?', (o) => (o.m2 ?? 0) + (b.closing - b.opening) * rate),
      rupeeCheck('a3', 'Year 3 profit by absorption costing', c.absorption, 'More is sold than made, so older stock is used up.'),
      rupeeCheck('held', 'Difference between the totals of the three years', held, 'Which units are still unsold at the end?'),
    ],
    answer: [
      {
        text: `**(a) Profit under marginal costing**\nContribution: ${inr(price)} − ${inr(variable)} = ${inr(each)} a unit.`,
        tables: [statement('Marginal costing (₹)', [...names, 'Total'], [
          ['Contribution on units sold', ...years.map((y) => y.sold * each), total(years.map((y) => y.sold * each))],
          ['Less: Fixed overhead', fixed, fixed, fixed, 3 * fixed],
          ['**Profit**', ...got.map((y) => y.marginal), totals.marginal],
        ])],
      },
      {
        text: `**Profit under absorption costing**\nOverhead rate: ${inr(fixed)} ÷ ${num(normal)} = ${inr(rate)} a unit. Full cost: ${inr(variable)} + ${inr(rate)} = ${inr(variable + rate)}, leaving ${inr(spare)} on each unit sold.`,
        tables: [statement('Absorption costing (₹)', [...names, 'Total'], [
          ['Units sold × margin over full cost', ...years.map((y) => y.sold * spare), total(years.map((y) => y.sold * spare))],
          ['Over-absorbed, or (under-absorbed), overhead', ...got.map((y) => y.absorbed), total(got.map((y) => y.absorbed))],
          ['**Profit**', ...got.map((y) => y.absorption), totals.absorption],
        ])],
      },
      {
        text: '**(b) Agreement of the profits**',
        tables: [statement('Overhead moved by stock', [...names, 'Total'], [
          ['Opening stock (units)', ...got.map((y) => y.opening), 0],
          ['Closing stock (units)', ...got.map((y) => y.closing), c.closing],
          ['Marginal costing profit (₹)', ...got.map((y) => y.marginal), totals.marginal],
          ['Add: Overhead in closing stock (₹)', ...got.map((y) => y.closing * rate), held],
          ['Less: Overhead in opening stock (₹)', ...got.map((y) => y.opening * rate), 0],
          ['**Absorption costing profit (₹)**', ...got.map((y) => y.absorption), totals.absorption],
        ])],
      },
      {
        text: [
          '**(c) Reply to the director**',
          `1. Neither total is false. The two systems charge the same overhead at different times. The totals differ by ${inr(held)}, the overhead in the ${num(c.closing)} units still in stock.`,
          `2. The gap of a year follows the change in stock. Stock rose in Year 1, so absorption costing showed ${inr(a.absorption - a.marginal)} more. In Year 3 stock fell, so it showed ${inr(c.marginal - c.absorption)} less.`,
          `3. When the last ${num(c.closing)} units are sold, the totals will agree.`,
        ].join('\n'),
      },
    ],
    guide: [
      step(1, `Marginal costing profits of ${got.map((y) => inr(y.marginal)).join(', ')}`),
      step(0.5, `Overhead rate of ${inr(rate)} and full cost of ${inr(variable + rate)}`),
      step(1, 'Units sold at the margin over full cost, for three years'),
      step(1, 'Under- or over-absorption of each year, on units made against normal output'),
      step(0.5, `Absorption costing profits of ${got.map((y) => inr(y.absorption)).join(', ')}`),
      step(1, 'Each year agreed through overhead in opening and closing stock'),
      step(0.5, `Totals agreed: ${inr(held)} in the closing stock of Year 3`),
      step(1, 'Reply: both are right, and the gap follows the change in stock'),
      step(0.5, 'Reply: the totals will meet when the stock is sold'),
    ],
    watch: [
      'Under-absorption depends on units **made** against normal output. The gap between the profits depends on units made against units **sold**.',
      'The closing stock of one year is the opening stock of the next.',
      'Do not add up the closing stocks of the three years. Only the last one is left.',
    ],
  };
}

function verifyYears(s: DeskSheet): boolean {
  const row = (r: number) => (s.prompt.tables?.[0]?.rows[r] ?? []).slice(1).map(read);
  const [made, sold] = [row(0), row(1)];
  const [price, variable, fixed, normal] = [grab(s, /at ₹ ([\d,]+) a unit/), grab(s, /variable cost of ₹ ([\d,]+)/), grab(s, /overhead is ₹ ([\d,]+)/), grab(s, /output of ([\d,]+)/)];
  const rate = fixed / normal;
  let stock = 0;
  const years = made.map((m, i) => {
    const marginal = (sold[i] ?? NaN) * (price - variable) - fixed;
    const before = stock;
    stock += m - (sold[i] ?? NaN);
    return { marginal, absorption: marginal + (stock - before) * rate };
  });
  const [a, b, c] = years;
  return agrees(s, { m1: a?.marginal ?? NaN, a1: a?.absorption ?? NaN, m2: b?.marginal ?? NaN, a2: b?.absorption ?? NaN, a3: c?.absorption ?? NaN, held: stock * rate });
}

// ---------------------------------------------------------------- d3

function buildStock(rng: Rng): DeskSheet | null {
  const normal = rng.step(8000, 15_000, 1000);
  const [rate, spare] = [rng.int(20, 60), rng.int(30, 80)];
  const each = rate + spare;
  const variable = rng.int(90, 220);
  const fixed = normal * rate;
  const sold = normal - 500 * rng.int(3, 7);
  const opening = 500 * rng.int(2, 4);
  const low = sold - 500 * rng.int(1, 2);
  const high = normal + 500 * rng.int(0, 2);
  const percent = rng.pick([2, 3, 4, 5]);
  const plan = (made: number) => yearsBothWays([{ made, sold, fixed }], { contribution: each, rate }, opening)[0] as { closing: number; absorbed: number; marginal: number; absorption: number };
  const [a, b] = [plan(low), plan(high)];
  const tied = (high - low) * variable;
  const [bonusA, bonusB] = [(a.absorption * percent) / 100, (b.absorption * percent) / 100];
  if (a.closing < 0 || !clean(a.marginal, a.absorption, b.absorption, bonusA, bonusB)) return null;
  const firm = pickMaker(rng);

  return {
    prompt: {
      text: `The works manager of ${firm} earns a yearly bonus of ${percent}% of the profit shown by absorption costing. Sales for the year will be ${num(sold)} units, whatever is made. The works opened the year with ${num(opening)} units in stock, valued at the same cost per unit as this year’s. The manager is choosing between Plan A, an output of ${num(low)} units, and Plan B, an output of ${num(high)} units.\n\n(a) Find the profit under each plan by absorption costing.\n(b) Find the profit under each plan by marginal costing.\n(c) Explain where the difference in (a) comes from, and say what Plan B really does to the firm.\n(d) Suggest two ways to base the bonus so that it does not reward goods made for stock.`,
      tables: [{
        head: ['Particulars', 'Amount'],
        rows: [
          ['Selling price', `${inr(variable + each)} a unit`],
          ['Variable cost', `${inr(variable)} a unit`],
          ['Fixed production overhead', `${inr(fixed)} a year`],
          ['Normal output', `${num(normal)} units a year`],
        ],
      }],
    },
    conventions: ['Under- or over-absorbed overhead is taken to the profit and loss of the year.', 'Work out the profit before charging the bonus.'],
    checkpoints: [
      rupeeCheck('pa', 'Plan A: profit by absorption costing', a.absorption, 'Margin over full cost on the units sold, then compare output with normal output.'),
      rupeeCheck('pb', 'Plan B: profit by absorption costing', b.absorption, 'The units sold are the same. Only the overhead absorbed is different.', (o) => (o.pa ?? 0) + (high - low) * rate),
      rupeeCheck('m', 'Profit by marginal costing, under either plan', a.marginal, 'Contribution on units sold, less the whole fixed overhead.'),
      rupeeCheck('extra', 'Extra bonus for the manager under Plan B', bonusB - bonusA, 'Take the bonus percentage of the difference in reported profit.', (o) => (((o.pb ?? 0) - (o.pa ?? 0)) * percent) / 100),
      rupeeCheck('tied', 'Extra money spent on making goods for stock under Plan B', tied, 'Each extra unit made costs its variable cost now.'),
    ],
    answer: [
      {
        text: `**(a) Absorption costing**\nOverhead rate: ${inr(fixed)} ÷ ${num(normal)} = ${inr(rate)}. Margin over full cost: ${inr(variable + each)} − ${inr(variable + rate)} = ${inr(spare)} a unit.`,
        tables: [statement('Profit by absorption costing (₹)', ['Plan A', 'Plan B'], [
          [`${num(sold)} units × ${inr(spare)}`, sold * spare, sold * spare],
          ['Over-absorbed, or (under-absorbed), overhead', a.absorbed, b.absorbed],
          ['**Profit**', a.absorption, b.absorption],
        ])],
      },
      {
        text: '**(b) Marginal costing**',
        tables: [statement('Profit by marginal costing (₹)', ['Plan A', 'Plan B'], [
          [`Contribution, ${num(sold)} units × ${inr(each)}`, sold * each, sold * each],
          ['Less: Fixed overhead', fixed, fixed],
          ['**Profit**', a.marginal, a.marginal],
        ])],
      },
      {
        text: [
          '**(c) Where the difference comes from**',
          `1. Plan B makes ${num(high - low)} more units, and all of them stay in stock. Each carries ${inr(rate)} of this year’s fixed overhead into next year. That is the whole ${inr(b.absorption - a.absorption)} of extra profit. The manager’s bonus is ${money(bonusB - bonusA)} higher.`,
          `2. The firm sells no more under Plan B. It spends ${inr(tied)} more on material and other variable cost, and has to store ${num(b.closing)} units at the year end in place of ${a.closing === 0 ? 'none' : num(a.closing)}. The goods may spoil or go out of fashion.`,
        ].join('\n'),
      },
      {
        text: [
          '**(d) A better basis**',
          '1. Pay the bonus on **marginal costing profit** or on contribution, which move only with sales.',
          '2. Or keep absorption costing, but charge the works with a **holding cost** for stock, or set an upper limit on stock above which no bonus is paid.',
        ].join('\n'),
      },
    ],
    guide: [
      step(0.5, `Overhead rate of ${inr(rate)} and margin of ${inr(spare)} over full cost`),
      step(1, `Plan A profit of ${inr(a.absorption)}, after under-absorption`),
      step(1, `Plan B profit of ${inr(b.absorption)}`),
      step(1, `Marginal costing profit of ${inr(a.marginal)} under both plans`),
      step(1, `Difference traced to overhead of ${inr(rate)} in each of ${num(high - low)} more units in stock`),
      step(0.5, `Extra bonus of ${inr(bonusB - bonusA)}`),
      step(1, `Real effect: ${inr(tied)} more spent, no more sold, and the risks of holding stock`),
      step(0.5, 'First suggestion: a bonus on contribution or marginal costing profit'),
      step(0.5, 'Second suggestion: a charge for holding stock, or a limit on it'),
    ],
    watch: [
      'Sales are the same under both plans. If your contribution differs, you have used the units made.',
      'With opening stock and falling stock, absorption costing can show **less** than marginal costing. Plan A does so.',
      'Say what happens to the firm’s money, not only to its reported profit.',
    ],
  };
}

function verifyStock(s: DeskSheet): boolean {
  const cell = (r: number) => read(s.prompt.tables?.[0]?.rows[r]?.[1]);
  const [price, variable, fixed, normal] = [cell(0), cell(1), cell(2), cell(3)];
  const [sold, low, high] = [grab(s, /will be ([\d,]+) units/), grab(s, /Plan A, an output of ([\d,]+)/), grab(s, /Plan B, an output of ([\d,]+)/)];
  const rate = fixed / normal;
  const m = sold * (price - variable) - fixed;
  return agrees(s, { pa: m + (low - sold) * rate, pb: m + (high - sold) * rate, m, extra: ((high - low) * rate * grab(s, /bonus of (\d+)%/)) / 100, tied: (high - low) * variable });
}

export const yearsUnit = unitOf(1, 'Three years under two systems', 'Profit statements both ways for three years, agreement of the profits, and a reply to a director', { build: buildYears, verify: verifyYears });
export const stockUnit = unitOf(3, 'A bonus on reported profit', 'Profit under two plans by both systems, the effect of making goods for stock, and a better basis for a bonus', { build: buildStock, verify: verifyStock });
