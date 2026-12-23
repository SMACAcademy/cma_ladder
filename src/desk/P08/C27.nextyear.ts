/** C27.d5: a budget of costs and profit for next year, with dearer material, a higher wage rate, higher productivity and a new machine. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { agrees, clean, figure, inr, num, pickFirm, printed, step, unitsFor } from './kit';
import { rupeeCheck, statement } from './C22.kit';

const DEPRECIATION = 10;

function build(rng: Rng): DeskSheet | null {
  const [now, grow] = [1000 * rng.int(4, 12), rng.pick([20, 25, 40, 50])];
  const next = (now * (100 + grow)) / 100;
  const faster = rng.pick([5, 10, 25]);
  const [dearer, raise] = [rng.pick([4, 5, 8, 10]), rng.pick([6, 8, 10, 12, 15])];
  if (new Set([grow, faster, dearer, raise]).size < 4) return null;
  const old = { material: rng.int(30, 80), wages: ((100 + faster) * rng.pick([20, 30, 40])) / 100, overheads: rng.int(8, 25) };
  const fixed = 5000 * rng.int(8, 30);
  const machine = 50_000 * rng.int(3, 10);
  const price = 10 * Math.ceil(((old.material + old.wages + old.overheads + fixed / now) * (1.1 + 0.1 * rng.next())) / 10);
  const before = { sales: now * price, material: now * old.material, wages: now * old.wages, overheads: now * old.overheads };
  const [m, w, o] = [next * old.material * (100 + dearer), next * old.wages * (100 + raise), next * old.overheads];
  const after = { sales: next * price, material: m / 100, wages: Math.round((w * 100) / (100 + faster)) / 100, overheads: o };
  const extra = (machine * DEPRECIATION) / 100;
  const costs = after.material + after.wages + after.overheads + fixed + extra;
  const first = before.material + before.wages + before.overheads + fixed;
  const [profit, gained] = [after.sales - costs, before.sales - first];
  const saving = (after.wages * faster) / 100;
  if (!clean(next, before.wages, after.material, after.wages, saving, extra, profit - 10_000, gained - 10_000)) return null;
  const firm = pickFirm(rng);
  return {
    prompt: {
      text: `The results of ${firm} for this year and the changes expected next year are given below.\n\n(a) Prepare a budget of costs and profit for next year, with this year’s figures beside it.\n(b) How much does the higher productivity save in wages next year?`,
      tables: [
        { caption: 'This year', head: ['Particulars', 'Amount'], rows: [['Units made and sold', num(now)], ['Sales', inr(before.sales)], ['Direct material', inr(before.material)], ['Direct wages', inr(before.wages)], ['Variable overheads', inr(before.overheads)], ['Fixed overheads', inr(fixed)]] },
        { caption: 'Changes expected next year', head: ['Change', 'Details'], rows: [['Units to be made and sold', num(next)], ['Price of material', `${dearer}% higher`], ['Wage rate per hour', `${raise}% higher`], ['Units made in a labour hour', `${faster}% more`], ['New machine, bought on the first day', inr(machine)], ['Depreciation of the machine', `${DEPRECIATION}% of its cost a year`]] },
      ],
    },
    conventions: ['The selling price, the material used for each unit and the variable overheads per unit do not change.', 'All wages are paid by the hour, for hours worked. There is no stock at the start or the end of either year.'],
    checkpoints: [
      rupeeCheck('material', 'Direct material for next year', after.material, 'Raise the cost for the extra units, and then for the higher price.'),
      rupeeCheck('wages', 'Direct wages for next year', after.wages, 'More units and a higher rate raise the wages. Faster work lowers the hours, so divide by it.'),
      rupeeCheck('fixed', 'Fixed overheads for next year', fixed + extra, 'Only depreciation is added. Fixed overheads do not grow with output.'),
      rupeeCheck('total', 'Total cost for next year', costs, 'Add the variable overheads for the new output.', (own) => (own.material ?? 0) + (own.wages ?? 0) + after.overheads + (own.fixed ?? 0)),
      rupeeCheck('profit', 'Profit for next year', profit, 'Sales of the new output at the present price, less total cost.', (own) => after.sales - (own.total ?? 0)),
      rupeeCheck('saving', 'Wages saved by the higher productivity', saving, 'Find the wages without the rise in productivity, and compare.', (own) => ((own.wages ?? 0) * faster) / 100),
    ],
    answer: [
      {
        text: [
          '**Working notes**',
          `1. Output: ${num(next)} ÷ ${num(now)} = ${100 + grow}/100 of this year’s.`,
          `2. Material: ${inr(before.material)} × ${100 + grow}/100 × ${100 + dearer}/100 = ${inr(after.material)}.`,
          `3. Wages: ${inr(before.wages)} × ${100 + grow}/100 × ${100 + raise}/100 × 100/${100 + faster} = ${inr(after.wages)}. More units in an hour mean fewer hours, so the last step divides.`,
          `4. Variable overheads: ${inr(before.overheads)} × ${100 + grow}/100 = ${inr(after.overheads)}.`,
          `5. Fixed overheads: ${inr(fixed)} + depreciation of ${inr(machine)} × ${DEPRECIATION}% = ${inr(extra)}, together ${inr(fixed + extra)}.`,
          `6. Sales: ${num(next)} × ${inr(price)} = ${inr(after.sales)}.`,
        ].join('\n'),
      },
      {
        text: '**(a) Budget for next year**',
        tables: [statement('Budget of costs and profit (₹)', ['This year', 'Next year'], [
          ['Units', now, next],
          ['**Sales**', before.sales, after.sales],
          ['Direct material', before.material, after.material],
          ['Direct wages', before.wages, after.wages],
          ['Variable overheads', before.overheads, after.overheads],
          ['Fixed overheads', fixed, fixed + extra],
          ['**Total cost**', first, costs],
          ['**Profit**', gained, profit],
        ])],
      },
      { text: `**(b) Saving in wages**\nWithout the rise in productivity: ${inr(before.wages)} × ${100 + grow}/100 × ${100 + raise}/100 = ${inr(after.wages + saving)}. Saving: ${inr(after.wages + saving)} − ${inr(after.wages)} = ${inr(saving)}.` },
    ],
    guide: [
      step(1, `Material of ${inr(after.material)}, raised for output and for price`),
      step(1, 'Wages raised for output and for the wage rate'),
      step(1, `Wages divided by ${100 + faster}/100 for productivity, which gives ${inr(after.wages)}`),
      step(0.5, `Variable overheads of ${inr(after.overheads)}`),
      step(1, `Fixed overheads of ${inr(fixed + extra)}: only depreciation of ${inr(extra)} is added`),
      step(0.5, `Sales of ${inr(after.sales)}`),
      step(1, 'Total cost and profit in a clear statement, with this year beside next year'),
      step(1, `Saving in wages of ${inr(saving)}`),
    ],
    watch: [
      'Higher productivity means **fewer** hours for the same output. Divide by it; do not multiply.',
      'The price of the machine is not a cost of the year. Only its depreciation is.',
      'Fixed overheads do not rise with output.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const f = (label: string) => figure(s, label);
  const [u, v] = [f('Units made and sold'), f('Units to be made and sold')];
  const more = (label: string) => 1 + (printed(s, label)[0] ?? NaN) / 100;
  // Cost of one unit next year, times the units.
  const each = { material: (f('Direct material') / u) * more('Price of material'), slow: (f('Direct wages') / u) * more('Wage rate per hour') };
  const [material, slow] = [v * each.material, v * each.slow];
  const wages = slow / more('Units made in a labour hour');
  const fixed = f('Fixed overheads') + (f('New machine, bought on the first day') * f('Depreciation of the machine')) / 100;
  const total = material + wages + (v * f('Variable overheads')) / u + fixed;
  return agrees(s, { material, wages, fixed, total, profit: (v * f('Sales')) / u - total, saving: slow - wages });
}

export const nextYearUnit = unitsFor('C27')(5, 'Budget for next year', 'Costs and profit after changes in output, prices, wages and productivity', { build, verify });
