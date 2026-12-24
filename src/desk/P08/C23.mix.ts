/** C23.d3 and C23.d4: break-even of several products when the mix changes, and the points of a break-even chart with cash break-even. */
import { toDecimals } from '@/engine/math/round';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { agrees, clean, figure, inr, num, pickFirm, step, unitsFor as idsFor } from './kit';
import { grab, rupeeCheck, statement, unitCheck } from './C22.kit';

const unitOf = idsFor('C23');
const total = (xs: readonly number[]) => xs.reduce((a, b) => a + b, 0);
const pct = (n: number) => `${Number(toDecimals(n, 2))}%`;

// ---------------------------------------------------------------- d3

const PRODUCTS = [['Small', 'Medium', 'Large'], ['Basic', 'Classic', 'Premium'], ['Alpha', 'Beta', 'Gamma'], ['Silver', 'Gold', 'Pearl'], ['Lite', 'Plus', 'Max']] as const;
const SHARES = [[50, 30, 20], [40, 40, 20], [60, 30, 10], [40, 20, 40], [30, 50, 20], [30, 20, 50], [20, 30, 50], [20, 50, 30], [50, 20, 30]] as const;

function buildMix(rng: Rng): DeskSheet | null {
  const names = rng.pick(PRODUCTS);
  const ratios = rng.shuffle([15, 20, 25, 30, 35, 40, 45, 50]).slice(0, 3);
  const [old, next] = rng.shuffle<readonly number[]>([...SHARES]).slice(0, 2) as [readonly number[], readonly number[]];
  const sales = rng.step(1_500_000, 4_000_000, 100_000);
  const mix = (share: readonly number[]) => total(share.map((x, i) => x * (ratios[i] as number))) / 100;
  const [r1, r2] = [mix(old), mix(next)];
  if (Math.abs(r1 - r2) < 1.5 || !clean(2 * r1, 2 * r2)) return null;
  // Fixed cost is chosen so that both break-even points come out in whole rupees.
  const part = 20 * r1 * r2;
  const fixed = Math.round((sales * r1 * (0.55 + 0.25 * rng.next())) / (100 * part)) * part;
  const [e1, e2] = [(fixed * 100) / r1, (fixed * 100) / r2];
  const line = (share: readonly number[]) => share.map((x, i) => (sales * x * (ratios[i] as number)) / 10_000);
  const [c1, c2] = [line(old), line(next)];
  if (!clean(fixed, e1, e2, ...c1, ...c2) || fixed % 100 !== 0 || fixed < 100_000 || e1 > 0.95 * sales || e2 > 0.95 * sales || Math.abs(e1 - e2) < 1000) return null;
  const firm = pickFirm(rng);
  const [p1, p2] = [total(c1) - fixed, total(c2) - fixed];
  const better = p2 > p1;
  const table = (caption: string, share: readonly number[], c: readonly number[]) =>
    statement(caption, ['Sales (₹)', 'P/V ratio', 'Contribution (₹)'], [
      ...names.map((n, i): [string, number, string, number] => [n, (sales * (share[i] as number)) / 100, pct(ratios[i] as number), c[i] as number]),
      ['**Total**', sales, pct(mix(share)), total(c)],
    ]);

  return {
    prompt: {
      text: `${firm} sells three products. Its sales for the year are ${inr(sales)} in all, and its fixed cost is ${inr(fixed)}. The sales manager proposes a new mix, with total sales in rupees unchanged.\n\nFind:\n(a) the combined P/V ratio, the break-even sales and the profit under the present mix,\n(b) the same three figures under the proposed mix, and\n(c) whether the proposal should be accepted, with the reason for the change.`,
      tables: [{ head: ['Product', 'Variable cost as % of sales', 'Present share of sales', 'Proposed share of sales'], rows: names.map((n, i) => [n, `${100 - (ratios[i] as number)}%`, `${old[i]}%`, `${next[i]}%`]) }],
    },
    conventions: ['Shares are of total sales in rupees.', 'Selling prices, variable cost per unit and total fixed cost do not change.'],
    checkpoints: [
      rupeeCheck('c1', 'Total contribution under the present mix', total(c1), 'Sales of each product × its own P/V ratio, then add.'),
      rupeeCheck('e1', 'Break-even sales under the present mix', e1, 'Fixed cost ÷ combined P/V ratio.', (own) => (fixed * sales) / (own.c1 ?? 0)),
      rupeeCheck('p1', 'Profit under the present mix', p1, 'Total contribution less fixed cost.', (own) => (own.c1 ?? 0) - fixed),
      rupeeCheck('c2', 'Total contribution under the proposed mix', total(c2), 'Work out the new sales of each product first.'),
      rupeeCheck('e2', 'Break-even sales under the proposed mix', e2, 'Use the new combined ratio, not the old one.', (own) => (fixed * sales) / (own.c2 ?? 0)),
      rupeeCheck('p2', 'Profit under the proposed mix', p2, 'New total contribution less the same fixed cost.', (own) => (own.c2 ?? 0) - fixed),
    ],
    answer: [
      {
        text: `**(a) Present mix**\nP/V ratio of each product = 100% − variable cost %.`,
        tables: [table('Contribution under the present mix', old, c1)],
      },
      { text: `Combined P/V ratio: ${inr(total(c1))} ÷ ${inr(sales)} = ${pct(r1)}.\nBreak-even sales: ${inr(fixed)} ÷ ${pct(r1)} = ${inr(e1)}.\nProfit: ${inr(total(c1))} − ${inr(fixed)} = ${inr(p1)}.` },
      { text: '**(b) Proposed mix**', tables: [table('Contribution under the proposed mix', next, c2)] },
      { text: `Combined P/V ratio: ${inr(total(c2))} ÷ ${inr(sales)} = ${pct(r2)}.\nBreak-even sales: ${inr(fixed)} ÷ ${pct(r2)} = ${inr(e2)}.\nProfit: ${inr(total(c2))} − ${inr(fixed)} = ${inr(p2)}.` },
      {
        text: `**(c) Decision**\n${better ? 'Accept' : 'Do not accept'} the proposal. Profit would ${better ? 'rise' : 'fall'} by ${inr(Math.abs(p2 - p1))}, and the break-even point would ${better ? 'fall' : 'rise'} by ${inr(Math.abs(e2 - e1))}. Total sales are the same, but a ${better ? 'larger' : 'smaller'} part would come from products with a high P/V ratio, so the combined ratio ${better ? 'rises' : 'falls'} from ${pct(r1)} to ${pct(r2)}.`,
      },
    ],
    guide: [
      step(1, `Sales and contribution of each product under the present mix, ${inr(total(c1))} in all`),
      step(1, `Combined ratio of ${pct(r1)} and break-even sales of ${inr(e1)}`),
      step(0.5, `Present profit of ${inr(p1)}`),
      step(1, `Sales and contribution of each product under the proposed mix, ${inr(total(c2))} in all`),
      step(1, `Combined ratio of ${pct(r2)} and break-even sales of ${inr(e2)}`),
      step(0.5, `Proposed profit of ${inr(p2)}`),
      step(1, `Decision: ${better ? 'accept' : 'do not accept'}, because profit ${better ? 'rises' : 'falls'} by ${inr(Math.abs(p2 - p1))}`),
      step(1, `Reason: the share of products with a high P/V ratio ${better ? 'grows' : 'shrinks'}, so the combined ratio moves while fixed cost stays`),
    ],
    watch: [
      'The table gives **variable cost** as a percentage. Take it from 100% before you use it.',
      'Weight the ratios by share of sales. A simple average of the three is wrong unless the shares are equal.',
      'The break-even sales found hold only while the mix stays as it is.',
    ],
  };
}

function verifyMix(s: DeskSheet): boolean {
  const rows = s.prompt.tables?.[0]?.rows ?? [];
  const sales = grab(s, /year are ₹ ([\d,]+)/);
  const fixed = grab(s, /fixed cost is ₹ ([\d,]+)/);
  const v = (col: number) => rows.reduce((t, r) => t + (Number((r[1] ?? '').replace('%', '')) * Number((r[col] ?? '').replace('%', ''))) / 10_000, 0);
  const of = (col: number) => sales - sales * v(col);
  return rows.length === 3 && agrees(s, { c1: of(2), e1: fixed / (1 - v(2)), p1: of(2) - fixed, c2: of(3), e2: fixed / (1 - v(3)), p2: of(3) - fixed });
}

// ---------------------------------------------------------------- d4

function buildChart(rng: Rng): DeskSheet | null {
  const [variable, each] = [5 * rng.int(12, 50), 5 * rng.int(6, 20)];
  const price = variable + each;
  const even = rng.step(2000, 5000, 200);
  const fixed = even * each;
  const capacity = rng.pick([1.6, 2, 2.5]) * even;
  const quarter = capacity / 4;
  const now = Math.round((even + (capacity - even) * (0.35 + 0.4 * rng.next())) / 100) * 100;
  const cashEven = even - rng.step(300, Math.max(300, Math.floor((even * 0.4) / 100) * 100), 100);
  const depreciation = (even - cashEven) * each;
  if (!clean(capacity, quarter, cashEven) || quarter % 100 !== 0 || now >= capacity || now <= even) return null;
  const firm = pickFirm(rng);
  const points = [0, 1, 2, 3, 4].map((i) => i * quarter);
  const profit = (u: number) => u * each - fixed;

  return {
    prompt: {
      text: `${firm} can make ${num(capacity)} units a year and now makes and sells ${num(now)}. Its figures are given below.\n\n(a) Prepare a table of points for a break-even chart at nil, 25%, 50%, 75% and 100% of capacity, showing sales, fixed cost, total cost and profit or loss, and draw the chart.\n(b) Find the break-even point and the margin of safety in units.\n(c) Find the cash break-even point.\n(d) Say how the lines of the chart, and the break-even point, would change if only the rent went up, and if only the material became cheaper.`,
      tables: [
        {
          head: ['Particulars', 'Details'],
          rows: [
            ['Selling price', `${inr(price)} a unit`],
            ['Variable cost', `${inr(variable)} a unit`],
            ['Fixed cost, with depreciation', `${inr(fixed)} a year`],
            ['Depreciation', `${inr(depreciation)} a year`],
          ],
        },
      ],
    },
    conventions: ['All units made are sold, and price and variable cost per unit are the same at every volume.', 'All sales are for cash. All costs except depreciation are paid in cash in the year.'],
    checkpoints: [
      rupeeCheck('cost', 'Total cost at full capacity', fixed + capacity * variable, 'Fixed cost plus variable cost of all the units.'),
      rupeeCheck('profit', 'Profit at full capacity', profit(capacity), 'Sales at full capacity less the total cost.', (own) => capacity * price - (own.cost ?? 0)),
      unitCheck('even', 'Break-even point in units', even, 'Fixed cost ÷ (price − variable cost).'),
      unitCheck('safety', 'Margin of safety in units at the present output', now - even, 'Present sales less the break-even point.', (own) => now - (own.even ?? 0)),
      unitCheck('cash', 'Cash break-even point in units', cashEven, 'Take depreciation out of the fixed cost first.'),
    ],
    answer: [
      {
        text: '**(a) Points for the chart**',
        tables: [
          statement('Sales, cost and profit at five volumes', ['Units', 'Sales (₹)', 'Fixed cost (₹)', 'Total cost (₹)', 'Profit or (loss) (₹)'], points.map((u, i) => [i === 0 ? 'Nil output' : `${i * 25}% of capacity`, u, u * price, fixed, fixed + u * variable, profit(u)])),
        ],
      },
      {
        text: [
          '**The chart**',
          '1. Mark units along the bottom, from nil to capacity, and rupees up the side. Give the chart a title and a scale.',
          `2. Draw the fixed cost line, level at ${inr(fixed)}, the total cost line from ${inr(fixed)} to ${inr(fixed + capacity * variable)}, and the sales line from zero to ${inr(capacity * price)}. Two points fix each line; the others are a check.`,
          `3. Mark the break-even point where the sales and total cost lines cross, at ${num(even)} units, and the angle of incidence there. Write “loss” between the lines to the left of it and “profit” to the right.`,
        ].join('\n'),
      },
      {
        text: [
          '**(b) Break-even point and margin of safety**',
          `1. Contribution: ${inr(price)} − ${inr(variable)} = ${inr(each)} a unit.`,
          `2. Break-even point: ${inr(fixed)} ÷ ${inr(each)} = ${num(even)} units, where the two lines cross at ${inr(even * price)}.`,
          `3. Margin of safety: ${num(now)} − ${num(even)} = ${num(now - even)} units.`,
        ].join('\n'),
      },
      { text: `**(c) Cash break-even point**\n(${inr(fixed)} − ${inr(depreciation)}) ÷ ${inr(each)} = ${num(cashEven)} units.` },
      {
        text: [
          '**(d) Changes in the chart**',
          '1. **Higher rent.** The fixed cost line and the total cost line both move up by the same amount, and their slopes do not change. The break-even point moves to the right. The angle of incidence stays the same.',
          '2. **Cheaper material.** The total cost line starts at the same point but climbs less steeply. The break-even point moves to the left, and the angle of incidence becomes wider.',
        ].join('\n'),
      },
    ],
    guide: [
      step(0.5, `Sales at the five volumes, up to ${inr(capacity * price)}`),
      step(0.5, `Total cost at the five volumes, from ${inr(fixed)} to ${inr(fixed + capacity * variable)}`),
      step(0.5, `Loss of ${inr(fixed)} at nil output, and profit of ${inr(profit(capacity))} at capacity`),
      step(1, 'Chart: axes named, three straight lines from the right starting points, and break-even, loss and profit marked'),
      step(1, `Break-even point of ${num(even)} units`),
      step(0.5, `Margin of safety of ${num(now - even)} units`),
      step(1, `Depreciation left out, giving a cash break-even point of ${num(cashEven)} units`),
      step(1, 'Higher rent: total cost line moves up with the same slope, and break-even moves right'),
      step(1, 'Cheaper material: total cost line climbs less steeply from the same start, and break-even moves left'),
    ],
    watch: [
      'At nil output there is still a loss, equal to the whole fixed cost.',
      'Keep a change of **position** (fixed cost) apart from a change of **slope** (variable cost or price).',
      'The table gives fixed cost **with** depreciation. Take depreciation out only for the cash break-even point.',
    ],
  };
}

function verifyChart(s: DeskSheet): boolean {
  const f = (l: string) => figure(s, l);
  const [price, variable, fixed] = [f('Selling price'), f('Variable cost'), f('Fixed cost, with depreciation')];
  const capacity = grab(s, /can make ([\d,]+)/);
  const even = fixed / (price - variable);
  return agrees(s, {
    cost: capacity * variable + fixed,
    profit: (capacity - even) * (price - variable),
    even,
    safety: grab(s, /sells ([\d,]+)/) - even,
    cash: even - f('Depreciation') / (price - variable),
  });
}

export const mixUnit = unitOf(3, 'Three products and a change of mix', 'Combined P/V ratio, break-even and profit under two mixes, and a decision', { build: buildMix, verify: verifyMix });
export const chartUnit = unitOf(4, 'A break-even chart, and cash break-even', 'A table of points and a chart, break-even, margin of safety, cash break-even and changes in the chart', { build: buildChart, verify: verifyChart });
