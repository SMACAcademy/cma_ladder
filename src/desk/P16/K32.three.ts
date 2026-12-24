/** K32.d2: budget, standard and actual side by side, with overheads that are partly fixed, and a chairman who compares the wrong columns. */
import { fixedOverhead } from '@/engine/costing/overheadSales';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { AMOUNT_ONLY, agrees, apart, at, eitherWay, grab, inr, num, pickFirm, pickMonth, rupeeCheck, statement, step, tag, towards, unitsFor, way } from './K27.kit';

const unitOf = unitsFor('K32');
const GOODS = [['steel buckets', 'bucket'], ['table lamps', 'lamp'], ['cricket bats', 'bat'], ['water jugs', 'jug'], ['office chairs', 'chair']] as const;

function build(rng: Rng): DeskSheet | null {
  const [goods, one] = rng.pick(GOODS);
  const planned = rng.step(1000, 4000, 200);
  const sold = planned - rng.step(100, 500, 50);
  const [material, wage, variable, fixed, margin] = [rng.step(100, 260, 10), rng.step(50, 120, 5), rng.step(10, 40, 5), rng.step(20, 60, 5), rng.step(40, 120, 5)];
  const price = material + wage + variable + fixed + margin;
  const got = price + eitherWay(rng, [4, 5, 6, 8, 10]);
  // Each cost is above the standard of the units made, and still below the budget: this is the trap of the case.
  const over = [rng.step(3000, 15_000, 500), rng.step(2000, 9000, 500)] as const;
  const [m1, w1] = [sold * material + over[0], sold * wage + over[1]];
  const spend = eitherWay(rng, [1500, 2000, 3000, 4000, 5000]);
  const allowed = planned * fixed + sold * variable;
  const o1 = allowed - spend;
  const volume = fixedOverhead({ rate: fixed, budgetedHours: planned, standardHours: sold, hoursWorked: sold, actual: planned * fixed }).volume;
  const [budget, standard] = [planned * margin, sold * margin];
  const actual = sold * got - m1 - w1 - o1;
  const priceGap = sold * (got - price);
  if (m1 >= planned * material - 3000 || w1 >= planned * wage - 2000 || actual < 20_000 || !apart(priceGap, over[0], over[1], volume) || o1 >= planned * (fixed + variable)) return null;
  const [m, o] = [planned * (fixed + variable), sold * (fixed + variable)];
  const larger = over[0] > over[1] ? 'materials' : 'wages';

  return {
    prompt: {
      text: `${pickFirm(rng)} planned to make and sell ${num(planned)} ${goods} in ${pickMonth(rng)}, and made and sold ${num(sold)}. The accounts are below. Overheads are absorbed by the unit. Of the budgeted overheads, ${inr(planned * fixed)} are fixed. The rest follows the units.\n\nThe chairman says: “Materials, wages and overheads are all below the budget. The works has done well, and only sales are to blame.”\n\n(a) Set out sales, costs and profit in three columns: budget, standard for the units sold, and actual.\n(b) Explain both steps from the budgeted to the actual profit. Split the overheads into expenditure and volume.\n(c) Answer the chairman, and say whom to ask first about what.`,
      tables: [
        {
          head: ['Item', `Budget, ${num(planned)} units`, `Actual, ${num(sold)} units`],
          rows: [['Sales', inr(planned * price), inr(sold * got)], ['Materials', inr(planned * material), inr(m1)], ['Wages', inr(planned * wage), inr(w1)], ['Overheads', inr(m), inr(o1)]],
        },
      ],
    },
    conventions: ['No stock was kept. Work the overhead expenditure variance against the overheads allowed for the units made.', AMOUNT_ONLY],
    checkpoints: [
      rupeeCheck('standard', 'Standard profit of the units sold', standard, 'Budgeted profit a unit × units sold.'),
      rupeeCheck('first', 'Sales margin volume variance, adverse', budget - standard, 'From the budgeted to the standard profit.', (own) => Math.abs(budget - (own.standard ?? 0))),
      rupeeCheck('actual', 'Actual profit', actual, 'Actual sales less all actual costs.'),
      rupeeCheck('materials', 'Material cost variance, adverse', over[0], 'Compare with the materials allowed for the units made.'),
      rupeeCheck('spending', towards('Overhead expenditure variance', spend), Math.abs(spend), 'All the fixed part, and the variable part for the units made, less actual.'),
      rupeeCheck('absorbed', 'Fixed overhead volume variance, adverse', -volume, 'Units not made × fixed overheads a unit.', (own) => ((own.first ?? 0) / margin) * fixed),
    ],
    answer: [
      {
        text: `**(a) Three columns**\nStandard for a ${one}: price ${inr(price)}, materials ${inr(material)}, wages ${inr(wage)}, overheads ${inr(fixed + variable)} (fixed ${inr(fixed)}, variable ${inr(variable)}), profit ${inr(margin)}.`,
        tables: [
          statement('Budget, standard and actual (₹)', ['Budget', 'Standard', 'Actual', 'Standard to actual'], [
            ['Sales', planned * price, sold * price, sold * got, tag(priceGap)],
            ['Materials', planned * material, sold * material, m1, tag(-over[0])],
            ['Wages', planned * wage, sold * wage, w1, tag(-over[1])],
            ['Overheads', m, o, o1, tag(o - o1)],
            ['**Profit**', budget, standard, actual, tag(actual - standard)],
          ]),
        ],
      },
      {
        text: `**(b) The two steps**\n**Budget to standard:** ${num(planned - sold)} units fewer × ${inr(margin)} = ${way(standard - budget)}. This is the sales margin volume variance.\n**Standard to actual:** ${way(actual - standard)}, made up of the four lines in the last column.\nOverheads allowed for ${num(sold)} units: ${inr(planned * fixed)} + ${num(sold)} × ${inr(variable)} = ${inr(allowed)}. Expenditure: ${inr(allowed)} − ${inr(o1)} = ${way(spend)}.\nVolume: ${num(planned - sold)} units × ${inr(fixed)} = ${way(volume)}. Together ${way(spend + volume)}, as in the table.`,
      },
      {
        text: [
          '**(c) Answer to the chairman**',
          '**The costs are lower because less was made. For the units that were made, materials and wages are too high.**',
          `- **Materials** are ${inr(planned * material - m1)} below the budget. But ${num(sold)} units should have cost ${inr(sold * material)}, so they are ${inr(over[0])} too high.`,
          `- **Wages** are ${inr(over[1])} too high in the same way.`,
          `- **The volume** did cost ${inr(budget - standard)} of profit and left ${inr(-volume)} of fixed overheads without units. The sales office should explain it. ${got > price ? `It also got ${inr(got - price)} more for each unit. Did the higher price drive buyers away?` : `It also gave ${inr(price - got)} away on each unit, and still sold fewer.`}`,
          `- **Whom to ask first:** in the works, start with ${larger}, the larger of the two gaps. Split it into price and quantity, as the buyer or the pay office may have caused a part of it.`,
          spend > 0 ? `- **Overheads** were ${inr(spend)} below what the units allowed. This is a real saving, though not nearly as large as the comparison with the budget suggests.` : `- **Overheads** were ${inr(-spend)} above what the units allowed, although they look low against the budget.`,
        ].join('\n'),
      },
    ],
    guide: [
      step(1, 'Budget and standard columns, with the standards of a unit'),
      step(1, `Standard profit of ${inr(standard)} and actual profit of ${inr(actual)}`),
      step(0.5, `Volume step: ${way(standard - budget)}`),
      step(1, `Sales price ${way(priceGap)}, materials ${way(-over[0])}, wages ${way(-over[1])}`),
      step(1, `Overhead expenditure ${way(spend)} and volume ${way(volume)}`),
      step(1, 'The chairman compares costs of different numbers of units'),
      step(0.5, `Materials ${inr(over[0])} and wages ${inr(over[1])} above the standard`),
      step(1, 'Whom to ask about volume, and whom about materials or wages'),
    ],
    watch: [
      'The standard column uses the prices and costs of the plan for the units of the month.',
      'In the standard column, overheads are units × overheads a unit. For the expenditure variance, keep the fixed part whole.',
      'Do not say that the works did badly in everything. Name the lines, and leave the cause open where it is not known.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const [planned, sold] = [grab(s, /make and sell ([\d,]+) /), grab(s, /made and sold ([\d,]+)\./)];
  const [b, a] = [1, 2].map((c) => [0, 1, 2, 3].map((r) => at(s, 0, r, c))) as [[number, number, number, number], [number, number, number, number]];
  const fixed = grab(s, /overheads, ₹ ([\d,]+) are fixed/);
  const profit = (x: readonly number[]) => x[0]! - x[1]! - x[2]! - x[3]!;
  const share = sold / planned;
  // The trap holds: each cost below the budget, and materials and wages above the standard.
  if (![1, 2, 3].every((i) => a[i]! < b[i]!) || a[2] <= b[2] * share) return false;
  return agrees(s, {
    standard: profit(b) * share, first: profit(b) * (1 - share), actual: profit(a), materials: a[1] - b[1] * share,
    spending: Math.abs(fixed + (b[3] - fixed) * share - a[3]), absorbed: fixed * (1 - share),
  });
}
export const threeUnit = unitOf(2, 'Three columns for one month', 'Budget, standard and actual side by side, two steps explained, partly fixed overheads, and a chairman corrected', { build, verify });
