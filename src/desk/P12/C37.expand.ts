/** C37.d2: three ways to meet extra demand, their ranges, and what happens if less is sold. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { at, grab, rupeeCheck, statement, unitCheck } from './C36.kit';
import { agrees, clean, figure, inr, num, pickFirm, step, unitsFor } from './kit';

const WAYS = ['Subcontract', 'Second shift', 'New plant'] as const;
const said = (n: number) => (n < 0 ? `a loss of ${inr(-n)}` : inr(n));

function attempt(rng: Rng): DeskSheet | null {
  const firm = pickFirm(rng);
  const own = rng.step(60, 200, 10);
  const [d2, d1] = [rng.pick([5, 8, 10, 12, 15]), rng.pick([5, 8, 10, 12, 15, 20])];
  const [low, high] = [rng.step(2000, 4000, 500), rng.step(5000, 9000, 500)];
  const cost = [own + d2 + d1, own + d2, own];
  const price = at(cost, 0) + rng.step(10, 40, 5);
  const each = cost.map((c) => price - c);
  const shiftFixed = low * d1;
  const plantFixed = shiftFixed + high * d2;
  const life = rng.pick([5, 8, 10]);
  const pct = rng.pick([10, 12, 15]);
  // The new plant: depreciation, interest and staff make up its fixed cost.
  const plant = life * rng.step(5000, 30_000, 1000);
  const interest = (plant * pct) / 100;
  const staff = plantFixed - plant / life - interest;
  // Either the second shift or the new plant is the best at the hoped-for sales.
  const aim = rng.pick([1, 2] as const);
  const hoped = aim === 1 ? rng.step(low + 500, high - 500, 500) : rng.step(high + 500, high + 5000, 500);
  const poor = rng.step(1000, aim === 1 ? low - 500 : high - 500, 500);
  const gains = (u: number) => [u * at(each, 0), u * at(each, 1) - shiftFixed, u * at(each, 2) - plantFixed];
  const [g, bad] = [gains(hoped), gains(poor)];
  const top = g.indexOf(Math.max(...g));
  const badTop = bad.indexOf(Math.max(...bad));
  const second = Math.max(...g.filter((_, i) => i !== top));
  if (staff < 10_000 || !clean(interest, ...g, ...bad) || Math.min(...g) < 500 || top !== aim || top === badTop || poor >= hoped || new Set(g).size < 3 || at(g, top) - second < 500 || [low, high].some((x) => x === hoped || x === poor)) return null;

  return {
    prompt: {
      text: `${firm} works at full capacity. Shops would take ${num(hoped)} more units a year at the present price of ${inr(price)}. The firm can meet these orders in one of three ways. A subcontractor would supply the units, or the firm could run a second shift. It could also put up a new plant for ${inr(plant)}, which would last ${life} years and be worth nothing at the end.\n\n(a) What is the yearly fixed cost of the new plant?\n(b) By how much would each way raise yearly profit? Which is the best?\n(c) Over which range of extra units is each way the best?\n(d) The sales manager now fears that shops may take only ${num(poor)} units. Which way is the best then? What does this tell the firm?`,
      tables: [
        {
          head: ['Particulars', ...WAYS],
          rows: [
            ['Variable cost per extra unit', ...cost.map(inr)],
            ['Supervisors and staff for the year', 'None', inr(shiftFixed), inr(staff)],
          ],
        },
      ],
    },
    conventions: ['Depreciation is by equal amounts.', `Interest is ${pct}% a year on the full price of the plant.`, 'The present output, price and costs do not change.'],
    checkpoints: [
      rupeeCheck('fixed', 'Yearly fixed cost of the new plant', plantFixed, 'Depreciation, interest and staff.'),
      rupeeCheck('shift', 'Rise in profit with the second shift', at(g, 1), 'Units × contribution per unit, less the supervisors.'),
      rupeeCheck('plant', 'Rise in profit with the new plant', at(g, 2), 'Units × contribution per unit, less all of its fixed cost.', (o) => hoped * at(each, 2) - (o.fixed ?? 0)),
      unitCheck('low', 'Units at which the subcontractor and the second shift are equal', low, 'Extra fixed cost ÷ saving on each unit.'),
      unitCheck('high', 'Units at which the second shift and the new plant are equal', high, 'Difference in fixed cost ÷ difference in variable cost.', (o) => ((o.fixed ?? 0) - shiftFixed) / d2),
    ],
    answer: [
      { text: `**(a) Fixed cost of the new plant**\nDepreciation ${inr(plant)} ÷ ${life} = ${inr(plant / life)}. Interest ${pct}% of ${inr(plant)} = ${inr(interest)}. Staff ${inr(staff)}.\nTotal: **${inr(plantFixed)}** a year.` },
      {
        text: '**(b) Rise in yearly profit**',
        tables: [
          statement(`With ${num(hoped)} extra units (₹)`, [...WAYS], [
            ['Selling price per unit', price, price, price],
            ['Less: Variable cost per unit', ...cost],
            ['Contribution per unit', ...each],
            [`Contribution, ${num(hoped)} units`, ...each.map((e) => e * hoped)],
            ['Less: Extra fixed cost', 0, shiftFixed, plantFixed],
            ['**Rise in profit**', ...g],
          ]),
        ],
      },
      { text: `The best way is the **${(WAYS[top] as string).toLowerCase()}**, with ${inr(at(g, top))}. That is ${inr(at(g, top) - second)} more than the next best.` },
      {
        text: `**(c) The ranges**\nSubcontractor and second shift: ${inr(shiftFixed)} ÷ (${inr(at(cost, 0))} − ${inr(at(cost, 1))}) = **${num(low)} units**.\nSecond shift and new plant: (${inr(plantFixed)} − ${inr(shiftFixed)}) ÷ (${inr(at(cost, 1))} − ${inr(at(cost, 2))}) = **${num(high)} units**.\nSo the subcontractor is best up to ${num(low)} units, the second shift from ${num(low)} to ${num(high)}, and the new plant above ${num(high)}.`,
      },
      {
        text: `**(d) If only ${num(poor)} units are sold**\nThe rise in profit would be ${inr(at(bad, 0))} with the subcontractor, ${said(at(bad, 1))} with the second shift and ${said(at(bad, 2))} with the new plant. The best way would be the **${badTop === 0 ? 'subcontractor' : 'second shift'}**.\nThe choice depends on how sure the orders are. The subcontractor and the second shift can be stopped if sales fall. The plant cannot, and its fixed cost goes on for ${life} years. The firm might ${top === 2 ? 'start in an easier way and build' : 'begin with the subcontractor and add the shift'} when the orders have proved to last.`,
      },
    ],
    guide: [
      step(1, `Fixed cost of the new plant, ${inr(plantFixed)}, with depreciation, interest and staff`),
      step(1, `Contribution per unit for all three ways`),
      step(1, `Rise in profit of all three ways, with ${inr(at(g, 1))} for the second shift and ${inr(at(g, 2))} for the new plant`),
      step(1, `Best way named, ahead by ${inr(at(g, top) - second)}`),
      step(1, `Points of equal profit at ${num(low)} and ${num(high)} units`),
      step(1, 'The three ranges stated in order'),
      step(1, `Best way at ${num(poor)} units, and a remark on fixed cost and risk`),
    ],
    watch: [
      'Do not charge the whole price of the plant to one year.',
      'The lowest variable cost does not make a way the best. Its fixed cost needs enough units.',
      'Fixed cost that the firm has now is the same in all three ways. Leave it out.',
    ],
  };
}

/** Few sets of figures meet every condition, so many are tried for one seed. */
function build(rng: Rng): DeskSheet | null {
  for (let i = 0; i < 60; i++) {
    const sheet = attempt(rng);
    if (sheet) return sheet;
  }
  return null;
}

function verify(s: DeskSheet): boolean {
  const cost = [1, 2, 3].map((c) => figure(s, 'Variable cost per extra unit', c));
  const [shift, staff] = [figure(s, 'Supervisors and staff for the year', 2), figure(s, 'Supervisors and staff for the year', 3)];
  const [units, price, plant, life] = [grab(s, /take ([\d,]+) more units/), grab(s, /present price of ₹ ([\d,]+)/), grab(s, /new plant for ₹ ([\d,]+)/), grab(s, /last (\d+) years/)];
  const pct = Number(/Interest is (\d+)%/.exec((s.conventions ?? []).join(' '))?.[1]);
  const fixed = [0, shift, (plant * (100 + pct * life)) / (100 * life) + staff];
  // Total cost of the units under each way; the turning points are the outputs at which two totals agree.
  const total = (i: number, u: number) => at(fixed, i) + u * at(cost, i);
  const equal = (i: number, j: number) => {
    for (let u = 0; u <= 20_000; u += 500) if (Math.abs(total(i, u) - total(j, u)) < 1e-6) return u;
    return NaN;
  };
  return agrees(s, { fixed: at(fixed, 2), shift: units * price - total(1, units), plant: units * price - total(2, units), low: equal(0, 1), high: equal(1, 2) });
}

export const expandUnit = unitsFor('C37')(2, 'Subcontract, second shift or new plant', 'Extra profit of three ways to expand, the range of each, and a year of lower sales', { build, verify });
