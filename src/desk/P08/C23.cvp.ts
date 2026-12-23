/** C23.d1 and C23.d2: one product with a price cut, and a firm known only by the figures of two years. */
import { salesFor, unitsFor } from '@/engine/costing/marginal';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { agrees, clean, figure, inr, num, pickFirm, step, unitsFor as idsFor } from './kit';
import { grab, percentCheck, rupeeCheck, statement, unitCheck } from './C22.kit';

const unitOf = idsFor('C23');

// ---------------------------------------------------------------- d1

function buildOne(rng: Rng): DeskSheet | null {
  const price = rng.step(200, 600, 50);
  const ratio = rng.pick([30, 40, 50]);
  const each = (price * ratio) / 100;
  const variable = price - each;
  const cut = rng.pick([5, 10, 15]);
  const newPrice = (price * (100 - cut)) / 100;
  const after = newPrice - variable;
  const material = Math.round(variable * (0.48 + 0.1 * rng.next()));
  const wages = Math.round(variable * (0.2 + 0.08 * rng.next()));
  const overhead = variable - material - wages;
  const even = rng.step(3000, 9000, 100);
  const sold = even + rng.step(1000, 5000, 100);
  const fixed = even * each;
  const target = rng.step(100_000, 600_000, 10_000);
  const [targetUnits, newEven, same] = [unitsFor(fixed, each, target), unitsFor(fixed, after), (sold * each) / after];
  const profit = sold * each - fixed;
  if (!clean(each, newPrice, after, overhead, targetUnits, newEven, same) || overhead < 5 || target === profit || targetUnits > 1.6 * sold) return null;
  const firm = pickFirm(rng);
  const safety = (sold - even) * price;

  return {
    prompt: {
      text: `${firm} makes one product. Its yearly figures are given below.\n\nFind:\n(a) the P/V ratio, the break-even point in units and in rupees, and the margin of safety in rupees,\n(b) the units to be sold for a profit of ${inr(target)}, and\n(c) the break-even point in units, and the units that would earn the present profit, if the price is cut by ${cut}%.\nThen say in two sentences what the cut means for the firm.`,
      tables: [
        {
          head: ['Particulars', 'Details'],
          rows: [
            ['Units made and sold', `${num(sold)} units`],
            ['Selling price', `${inr(price)} a unit`],
            ['Direct material', `${inr(material)} a unit`],
            ['Direct wages', `${inr(wages)} a unit`],
            ['Variable overhead', `${inr(overhead)} a unit`],
            ['Fixed cost', `${inr(fixed)} a year`],
          ],
        },
      ],
    },
    conventions: ['Direct wages are a variable cost.', 'Variable cost per unit and total fixed cost stay the same after the price cut.'],
    checkpoints: [
      rupeeCheck('each', 'Contribution per unit at the present price', each, 'Price less material, wages and variable overhead. Leave fixed cost out.', undefined, 0),
      unitCheck('even', 'Break-even point in units', even, 'Divide the fixed cost by the contribution per unit.', (own) => fixed / (own.each ?? 0)),
      rupeeCheck('safety', 'Margin of safety in rupees', safety, 'Units sold beyond break-even, at the selling price.', (own) => (sold - (own.even ?? 0)) * price),
      unitCheck('target', 'Units for the profit wanted', targetUnits, 'Add the profit wanted to the fixed cost before you divide.', (own) => (fixed + target) / (own.each ?? 0)),
      unitCheck('newEven', 'Break-even point after the price cut', newEven, 'The whole cut comes out of the contribution per unit.', (own) => fixed / ((own.each ?? 0) - (price * cut) / 100)),
      unitCheck('same', 'Units that earn the present profit after the cut', same, 'Divide the present total contribution by the new contribution per unit.', (own) => (sold * (own.each ?? 0)) / ((own.each ?? 0) - (price * cut) / 100)),
    ],
    answer: [
      {
        text: [
          '**(a) Present position**',
          `1. Variable cost: ${inr(material)} + ${inr(wages)} + ${inr(overhead)} = ${inr(variable)} a unit.`,
          `2. Contribution: ${inr(price)} − ${inr(variable)} = ${inr(each)} a unit. P/V ratio: ${inr(each)} ÷ ${inr(price)} = ${ratio}%.`,
          `3. Break-even point: ${inr(fixed)} ÷ ${inr(each)} = ${num(even)} units. In rupees: ${num(even)} × ${inr(price)} = ${inr(even * price)}.`,
          `4. Margin of safety: ${inr(sold * price)} − ${inr(even * price)} = ${inr(safety)}.`,
        ].join('\n'),
      },
      { text: `**(b) Units for a profit of ${inr(target)}**\n(${inr(fixed)} + ${inr(target)}) ÷ ${inr(each)} = ${num(targetUnits)} units.` },
      {
        text: [
          `**(c) After a price cut of ${cut}%**`,
          `1. New price: ${inr(newPrice)}. New contribution: ${inr(newPrice)} − ${inr(variable)} = ${inr(after)} a unit.`,
          `2. Break-even point: ${inr(fixed)} ÷ ${inr(after)} = ${num(newEven)} units.`,
          `3. Present profit: ${num(sold)} × ${inr(each)} − ${inr(fixed)} = ${inr(profit)}.`,
          `4. Units for the same profit: (${inr(fixed)} + ${inr(profit)}) ÷ ${inr(after)} = ${num(same)} units.`,
        ].join('\n'),
        tables: [statement('Before and after the cut', ['Now', 'After'], [
          ['Contribution per unit (₹)', each, after],
          ['Break-even point (units)', even, newEven],
          ['Units for the present profit', sold, same],
        ])],
      },
      { text: `**What it means.** The cut takes ${inr((price * cut) / 100)} out of every unit’s contribution, so the firm must sell ${num(same - sold)} more units only to stand still. The cut is worth making only if the lower price is likely to bring more than that.` },
    ],
    guide: [
      step(1, `Contribution of ${inr(each)} a unit and P/V ratio of ${ratio}%`),
      step(1, `Break-even point of ${num(even)} units and ${inr(even * price)}`),
      step(0.5, `Margin of safety of ${inr(safety)}`),
      step(1, `Profit wanted added to fixed cost, giving ${num(targetUnits)} units`),
      step(0.5, `New price of ${inr(newPrice)} and new contribution of ${inr(after)}`),
      step(1, `New break-even point of ${num(newEven)} units`),
      step(1, `Present profit of ${inr(profit)} kept with ${num(same)} units`),
      step(1, `Comment: ${num(same - sold)} more units are needed only to keep the profit, and the cut pays only beyond that`),
    ],
    watch: [
      'The price falls by a percentage, but the contribution falls by the full **amount** of the cut.',
      'Divide by contribution per unit for units, and by the P/V ratio for rupees. Do not mix the two.',
      'The P/V ratio changes when the price changes, so the old ratio is of no use in part (c).',
    ],
  };
}

function verifyOne(s: DeskSheet): boolean {
  const f = (l: string) => figure(s, l);
  const price = f('Selling price');
  const variable = f('Direct material') + f('Direct wages') + f('Variable overhead');
  const cut = grab(s, /cut by (\d+)%/) / 100;
  const contribution = f('Units made and sold') * (price - variable);
  const later = price * (1 - cut) - variable;
  return agrees(s, {
    each: price - variable,
    even: (f('Fixed cost') * f('Units made and sold')) / contribution,
    safety: ((contribution - f('Fixed cost')) * price) / (price - variable),
    target: (f('Fixed cost') + grab(s, /profit of ₹ ([\d,]+)/)) / (price - variable),
    newEven: f('Fixed cost') / later,
    same: contribution / later,
  });
}

// ---------------------------------------------------------------- d2

function buildTwo(rng: Rng): DeskSheet | null {
  const ratio = rng.pick([20, 25, 30, 35, 40]);
  const even = rng.step(1_000_000, 3_000_000, 50_000);
  const loss = rng.bool();
  const s1 = loss ? even - rng.step(100_000, 400_000, 50_000) : even + rng.step(100_000, 400_000, 50_000);
  const s2 = Math.max(even, s1) + rng.step(200_000, 800_000, 50_000);
  const s3 = s2 + rng.step(100_000, 600_000, 50_000);
  const profitAt = (s: number) => ((s - even) * ratio) / 100;
  const [p1, p2, p3] = [profitAt(s1), profitAt(s2), profitAt(s3)];
  const fixed = (even * ratio) / 100;
  const goal = rng.step(100_000, 900_000, 20_000);
  const needed = salesFor(fixed, ratio, goal);
  if (!clean(fixed, needed, p2, p3, Math.abs(p1)) || needed === s2 || needed === s3) return null;
  const firm = pickFirm(rng);
  const [c1, c2] = [s1 - p1, s2 - p2];
  const change = p2 - p1;
  const first = p1 < 0 ? `a loss of ${inr(-p1)}` : `a profit of ${inr(p1)}`;

  return {
    prompt: {
      text: `${firm} has kept only its sales and total cost for two years.\n\nFind:\n(a) the P/V ratio and the fixed cost of a year,\n(b) the break-even sales, and the margin of safety in 2025-26,\n(c) the profit to expect from sales of ${inr(s3)}, and\n(d) the sales needed for a profit of ${inr(goal)}.\nState two things that must hold for this method to give the right answer.`,
      tables: [{ head: ['Particulars', '2024-25', '2025-26'], rows: [['Sales', inr(s1), inr(s2)], ['Total cost', inr(c1), inr(c2)]] }],
    },
    conventions: ['Selling price, variable cost per unit and total fixed cost were the same in both years, and stay the same.', 'All units made were sold.'],
    checkpoints: [
      percentCheck('ratio', 'P/V ratio', ratio, p1 < 0 ? 'One year is a loss, so add it to the profit of the other to get the change.' : 'Divide the change in profit by the change in sales.'),
      rupeeCheck('fixed', 'Fixed cost of a year', fixed, 'Contribution of either year less its profit.', (own) => (s2 * (own.ratio ?? 0)) / 100 - p2),
      rupeeCheck('even', 'Break-even sales', even, 'Divide the fixed cost by the P/V ratio.', (own) => ((own.fixed ?? 0) * 100) / (own.ratio ?? 0)),
      rupeeCheck('safety', 'Margin of safety in 2025-26', s2 - even, 'Sales of the year less break-even sales.', (own) => s2 - (own.even ?? 0)),
      rupeeCheck('profit', `Profit from sales of ${inr(s3)}`, p3, 'Contribution on those sales less the fixed cost.', (own) => (s3 * (own.ratio ?? 0)) / 100 - (own.fixed ?? 0)),
      rupeeCheck('needed', `Sales for a profit of ${inr(goal)}`, needed, 'Add the profit wanted to the fixed cost and divide by the P/V ratio.', (own) => (((own.fixed ?? 0) + goal) * 100) / (own.ratio ?? 0)),
    ],
    answer: [
      {
        text: `**Results of the two years**\n2024-25 shows ${first}, and 2025-26 a profit of ${inr(p2)}.`,
        tables: [statement('Sales, cost and result', ['2024-25 (₹)', '2025-26 (₹)', 'Change (₹)'], [
          ['Sales', s1, s2, s2 - s1],
          ['Total cost', c1, c2, c2 - c1],
          ['**Profit or (loss)**', p1, p2, change],
        ])],
      },
      {
        text: [
          '**(a) P/V ratio and fixed cost**',
          `1. P/V ratio: ${inr(change)} ÷ ${inr(s2 - s1)} = ${ratio}%.`,
          `2. Fixed cost: ${inr(s2)} × ${ratio}% − ${inr(p2)} = ${inr(fixed)}.`,
        ].join('\n'),
      },
      {
        text: [
          '**(b) Break-even sales and margin of safety**',
          `1. Break-even sales: ${inr(fixed)} ÷ ${ratio}% = ${inr(even)}.`,
          `2. Margin of safety: ${inr(s2)} − ${inr(even)} = ${inr(s2 - even)}.`,
        ].join('\n'),
      },
      { text: `**(c) Profit from sales of ${inr(s3)}**\n${inr(s3)} × ${ratio}% − ${inr(fixed)} = ${inr(p3)}.` },
      { text: `**(d) Sales for a profit of ${inr(goal)}**\n(${inr(fixed)} + ${inr(goal)}) ÷ ${ratio}% = ${inr(needed)}.` },
      { text: '**What must hold.** The price and the variable cost of a unit are the same in both years, and total fixed cost has not changed. Only then is the whole change in profit the contribution on the change in sales. If the firm sells several products, their mix must be steady too.' },
    ],
    guide: [
      step(1, `Results of the two years found, and the change of ${inr(change)}`),
      step(1, `P/V ratio of ${ratio}% from change in profit ÷ change in sales`),
      step(1, `Fixed cost of ${inr(fixed)}`),
      step(1, `Break-even sales of ${inr(even)}`),
      step(0.5, `Margin of safety of ${inr(s2 - even)}`),
      step(1, `Expected profit of ${inr(p3)}`),
      step(1, `Sales needed of ${inr(needed)}`),
      step(0.5, 'Two conditions: unchanged price and unit variable cost, and unchanged fixed cost'),
    ],
    watch: [
      p1 < 0 ? 'A move from a loss to a profit is a change of the **two added together**.' : 'Change in **cost** ÷ change in sales is the variable cost ratio, not the P/V ratio.',
      'Do not raise the profit in proportion to sales. Fixed cost stays where it is.',
      'Check the fixed cost on the other year. Both must give the same sum.',
    ],
  };
}

function verifyTwo(s: DeskSheet): boolean {
  const f = (l: string, col: number) => figure(s, l, col);
  const [s1, s2] = [f('Sales', 1), f('Sales', 2)];
  const v = (f('Total cost', 2) - f('Total cost', 1)) / (s2 - s1);
  const fixed = f('Total cost', 1) - v * s1;
  const [s3, goal] = [grab(s, /from sales of ₹ ([\d,]+)/), grab(s, /for a profit of ₹ ([\d,]+)/)];
  const even = fixed / (1 - v);
  return agrees(s, { ratio: 100 * (1 - v), fixed, even, safety: s2 - even, profit: s3 - v * s3 - fixed, needed: (fixed + goal) / (1 - v) });
}

export const cvpUnit = unitOf(1, 'Break-even, target profit and a price cut', 'P/V ratio, break-even, margin of safety and units for a profit, before and after a price cut', { build: buildOne, verify: verifyOne });
export const twoYearsUnit = unitOf(2, 'Working from the figures of two years', 'P/V ratio, fixed cost, break-even, margin of safety, profit and sales needed', { build: buildTwo, verify: verifyTwo });
