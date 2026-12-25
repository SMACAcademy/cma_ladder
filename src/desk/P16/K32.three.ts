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
  // Fewer units sold and costs that only look low, or more units sold and costs that only look high.
  const fewer = rng.bool();
  const dir = fewer ? 1 : -1;
  const sold = planned - dir * rng.step(100, 500, 50);
  const [material, wage, variable, fixed, margin] = [rng.step(100, 260, 10), rng.step(50, 120, 5), rng.step(10, 40, 5), rng.step(20, 60, 5), rng.step(40, 120, 5)];
  const price = material + wage + variable + fixed + margin;
  const got = price + eitherWay(rng, [4, 5, 6, 8, 10]);
  // Each cost lies on one side of the budget and on the other side of the standard of the units made: this is the trap of the case.
  const over = [dir * rng.step(3000, 15_000, 500), dir * rng.step(2000, 9000, 500)] as const;
  const [m1, w1] = [sold * material + over[0], sold * wage + over[1]];
  const spend = eitherWay(rng, [1500, 2000, 3000, 4000, 5000]);
  const allowed = planned * fixed + sold * variable;
  const o1 = allowed - spend;
  const volume = fixedOverhead({ rate: fixed, budgetedHours: planned, standardHours: sold, hoursWorked: sold, actual: planned * fixed }).volume;
  const [budget, standard] = [planned * margin, sold * margin];
  const actual = sold * got - m1 - w1 - o1;
  const priceGap = sold * (got - price);
  if (dir * (planned * material - m1) <= 3000 || dir * (planned * wage - w1) <= 2000 || actual < 20_000 || !apart(priceGap, over[0], over[1], volume) || dir * (planned * (fixed + variable) - o1) <= 0) return null;
  const [m, o] = [planned * (fixed + variable), sold * (fixed + variable)];
  const larger = Math.abs(over[0]) > Math.abs(over[1]) ? 'materials' : 'wages';
  const [gapUnits, abs] = [Math.abs(planned - sold), Math.abs];

  return {
    prompt: {
      text: `${pickFirm(rng)} planned to make and sell ${num(planned)} ${goods} in ${pickMonth(rng)}, and made and sold ${num(sold)}. The accounts are below. Overheads are absorbed by the unit. Of the budgeted overheads, ${inr(planned * fixed)} are fixed. The rest follows the units.\n\nThe chairman says: ${fewer ? '“Materials, wages and overheads are all below the budget. The works has done well, and only sales are to blame.”' : '“Materials, wages and overheads are all above the budget. The works has been wasteful, and only the sales office has done well.”'}\n\n(a) Set out sales, costs and profit in three columns: budget, standard for the units sold, and actual.\n(b) Explain both steps from the budgeted to the actual profit. Split the overheads into expenditure and volume.\n(c) Answer the chairman, and say whom to ask first about what.`,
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
      rupeeCheck('first', towards('Sales margin volume variance', standard - budget), abs(budget - standard), 'From the budgeted to the standard profit.', (own) => Math.abs(budget - (own.standard ?? 0))),
      rupeeCheck('actual', 'Actual profit', actual, 'Actual sales less all actual costs.'),
      rupeeCheck('materials', towards('Material cost variance', -over[0]), abs(over[0]), 'Compare with the materials allowed for the units made.'),
      rupeeCheck('spending', towards('Overhead expenditure variance', spend), Math.abs(spend), 'All the fixed part, and the variable part for the units made, less actual.'),
      rupeeCheck('absorbed', towards('Fixed overhead volume variance', volume), abs(volume), `Units ${fewer ? 'not made' : 'made above the plan'} × fixed overheads a unit.`, (own) => ((own.first ?? 0) / margin) * fixed),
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
        text: `**(b) The two steps**\n**Budget to standard:** ${num(gapUnits)} units ${fewer ? 'fewer' : 'more'} × ${inr(margin)} = ${way(standard - budget)}. This is the sales margin volume variance.\n**Standard to actual:** ${way(actual - standard)}, made up of the four lines in the last column.\nOverheads allowed for ${num(sold)} units: ${inr(planned * fixed)} + ${num(sold)} × ${inr(variable)} = ${inr(allowed)}. Expenditure: ${inr(allowed)} − ${inr(o1)} = ${way(spend)}.\nVolume: ${num(gapUnits)} units × ${inr(fixed)} = ${way(volume)}. Together ${way(spend + volume)}, as in the table.`,
      },
      {
        text: [
          '**(c) Answer to the chairman**',
          `**The costs are ${fewer ? 'lower because less was made. For the units that were made, materials and wages are too high' : 'higher because more was made. For the units that were made, materials and wages are below the standard'}.**`,
          `- **Materials** are ${inr(abs(planned * material - m1))} ${fewer ? 'below' : 'above'} the budget. But ${num(sold)} units ${fewer ? 'should have cost' : 'were allowed'} ${inr(sold * material)}, so they are ${inr(abs(over[0]))} ${fewer ? 'too high' : 'below the standard'}.`,
          `- **Wages** are ${inr(abs(over[1]))} ${fewer ? 'too high' : 'below the standard'} in the same way.`,
          fewer
            ? `- **The volume** did cost ${inr(budget - standard)} of profit and left ${inr(-volume)} of fixed overheads without units. The sales office should explain it. ${got > price ? `It also got ${inr(got - price)} more for each unit. Did the higher price drive buyers away?` : `It also gave ${inr(price - got)} away on each unit, and still sold fewer.`}`
            : `- **The volume** did bring ${inr(standard - budget)} of profit, and ${inr(volume)} more of the fixed overheads found units to bear them. This is to the credit of the sales office. ${got > price ? `It also got ${inr(got - price)} more for each unit.` : `But it gave ${inr(price - got)} away on each unit. Did the lower price bring the further buyers, and was it worth it?`}`,
          fewer
            ? `- **Whom to ask first:** in the works, start with ${larger}, the larger of the two gaps. Split it into price and quantity, as the buyer or the pay office may have caused a part of it.`
            : `- **Whom to ask first:** in the works, start with ${larger}, the larger of the two savings. Ask how it was reached, whether through price or quantity, and whether the quality is still the same.`,
          (spend > 0) === fewer
            ? `- **Overheads** were ${inr(abs(spend))} ${fewer ? 'below what the units allowed. This is a real saving' : 'above what the units allowed. Here the chairman has a point'}, though a smaller one than the comparison with the budget suggests.`
            : `- **Overheads** were ${inr(abs(spend))} ${fewer ? 'above what the units allowed, although they look low' : 'below what the units allowed, although they look high'} against the budget.`,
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
      step(0.5, `Materials ${inr(abs(over[0]))} and wages ${inr(abs(over[1]))} ${fewer ? 'above' : 'below'} the standard`),
      step(1, 'Whom to ask about volume, and whom about materials or wages'),
    ],
    watch: [
      'The standard column uses the prices and costs of the plan for the units of the month.',
      'In the standard column, overheads are units × overheads a unit. For the expenditure variance, keep the fixed part whole.',
      `Do not say that the works did ${fewer ? 'badly' : 'well'} in everything. Name the lines, and leave the cause open where it is not known.`,
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const [planned, sold] = [grab(s, /make and sell ([\d,]+) /), grab(s, /made and sold ([\d,]+)\./)];
  const [b, a] = [1, 2].map((c) => [0, 1, 2, 3].map((r) => at(s, 0, r, c))) as [[number, number, number, number], [number, number, number, number]];
  const fixed = grab(s, /overheads, ₹ ([\d,]+) are fixed/);
  const profit = (x: readonly number[]) => x[0]! - x[1]! - x[2]! - x[3]!;
  const share = sold / planned;
  // The trap holds: the costs lie on one side of the budget, and materials and wages on the other side of the standard.
  const dir = s.prompt.text.includes('all below the budget') ? 1 : -1;
  if (dir * (planned - sold) <= 0 || ![1, 2, 3].every((i) => dir * (b[i]! - a[i]!) > 0) || dir * (a[2] - b[2] * share) <= 0 || dir * (a[1] - b[1] * share) <= 0) return false;
  return agrees(s, {
    standard: profit(b) * share, first: Math.abs(profit(b) * (1 - share)), actual: profit(a), materials: Math.abs(a[1] - b[1] * share),
    spending: Math.abs(fixed + (b[3] - fixed) * share - a[3]), absorbed: Math.abs(fixed * (1 - share)),
  });
}
export const threeUnit = unitOf(2, 'Three columns for one month', 'Budget, standard and actual side by side, two steps explained, partly fixed overheads, and a chairman corrected', { build, verify });
