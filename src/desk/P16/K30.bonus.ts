/** K30.d4: two quarters of a branch whose head is paid by the profit of absorption costing. */
import { twoSystems } from '@/engine/strategic/twoSystems';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { agrees, at, grab, inr, num, pickFirm, rupeeCheck, statement, step, tag, towards, unitsFor, way } from './K27.kit';

const unitOf = unitsFor('K30');

const GOODS = ['sewing machines', 'water heaters', 'steel cupboards', 'gas stoves', 'exercise bikes'] as const;

function build(rng: Rng): DeskSheet | null {
  const goods = rng.pick(GOODS);
  const rate = rng.step(100, 220, 20);
  const variableCost = rng.step(800, 2000, 100);
  const margin = rng.step(160, 300, 20);
  const price = variableCost + rate + margin;
  const planned = rng.step(1000, 2400, 100);
  const sold1 = planned - rng.step(100, 200, 20);
  const sold2 = sold1 + rng.step(20, 60, 20);
  const extra = rng.step(200, 400, 20);
  const [made1, made2] = [sold1 + extra, sold2 - extra];
  const quarter = (made: number, sold: number) => twoSystems({ budgeted: planned, made, sold, price, actualPrice: price, variableCost, fixedRate: rate, fixedActual: planned * rate });
  const [q1, q2] = [quarter(made1, sold1), quarter(made2, sold2)];
  // In the second quarter the overheads of the opening stock are charged as well.
  const [a1, a2, m1, m2] = [q1.absorption.profit, q2.absorption.profit, q1.marginal.profit, q2.marginal.profit];
  const pct = rng.pick([5, 10]);
  const limit = Math.round((m1 + rng.pick([0.45, 0.6, 0.75]) * (a1 - m1)) / 10_000) * 10_000;
  const paid = (Math.max(0, a1 - limit) * pct) / 100;
  if (made1 === planned || m1 <= 20_000 || a2 <= 10_000 || a1 <= limit || m2 >= limit || !Number.isInteger(paid) || paid < 500) return null;
  const [v1, v2] = [q1.absorption.fixedVolume, q2.absorption.fixedVolume];

  return {
    prompt: {
      text: `A branch of ${pickFirm(rng)} makes ${goods}. They sell for ${inr(price)}, with a variable cost of ${inr(variableCost)}. Fixed overheads are ${inr(planned * rate)} a quarter, and are absorbed over a normal output of ${num(planned)} units. All prices and costs were as planned in both quarters.\n\nThe head of the branch gets ${pct}% of a quarter’s profit above ${inr(limit)} as a bonus. The profit is taken from the accounts in absorption costing. The board is puzzled: in the second quarter more was sold, and yet the profit fell.\n\n(a) Work out the profit of both quarters under marginal and under absorption costing.\n(b) Explain to the board why the profits move in opposite directions. Use the fixed overhead volume variances.\n(c) Which bonus was paid for the first quarter, and was it earned? Suggest a better rule.`,
      tables: [{ head: ['Units', 'First quarter', 'Second quarter'], rows: [['Opening stock', 'nil', num(extra)], ['Made', num(made1), num(made2)], ['Sold', num(sold1), num(sold2)]] }],
    },
    conventions: ['Stock is valued at standard cost, and the volume variance is charged to the quarter. No bonus is paid below the limit, and none is paid back.'],
    checkpoints: [
      rupeeCheck('m1', 'First quarter: profit under marginal costing', m1, 'Contribution of the units sold less all the fixed overheads of the quarter.'),
      rupeeCheck('m2', 'Second quarter: profit under marginal costing', m2, 'Contribution of the units sold less all the fixed overheads of the quarter.'),
      rupeeCheck('v1', towards('First quarter: fixed overhead volume variance', v1), Math.abs(v1), 'Units made less normal output × fixed overheads a unit.'),
      rupeeCheck('a1', 'First quarter: profit under absorption costing', a1, 'The units added to stock keep their fixed overheads.', (own) => (own.m1 ?? 0) + extra * rate),
      rupeeCheck('a2', 'Second quarter: profit under absorption costing', a2, 'The units taken from stock bring their fixed overheads with them.', (own) => (own.m2 ?? 0) - extra * rate),
      rupeeCheck('paid', 'Bonus for the first quarter', paid, 'The percentage of the profit above the limit.', (own) => (Math.max(0, (own.a1 ?? 0) - limit) * pct) / 100),
    ],
    answer: [
      {
        text: `**(a) Profit of both quarters**\nFixed overheads a unit: ${inr(planned * rate)} ÷ ${num(planned)} = ${inr(rate)}. Contribution ${inr(margin + rate)} and profit ${inr(margin)} a unit.`,
        tables: [
          statement('Two quarters in two systems (₹)', ['First quarter', 'Second quarter', 'Both'], [
            ['Contribution of the units sold', sold1 * (margin + rate), sold2 * (margin + rate), (sold1 + sold2) * (margin + rate)],
            ['Fixed overheads', planned * rate, planned * rate, 2 * planned * rate],
            ['**Profit, marginal costing**', m1, m2, m1 + m2],
            ['Profit a unit × units sold', sold1 * margin, sold2 * margin, (sold1 + sold2) * margin],
            ['Fixed overhead volume variance', tag(v1), tag(v2), tag(v1 + v2)],
            ['**Profit, absorption costing**', a1, a2, a1 + a2],
          ]),
        ],
      },
      {
        text: [
          '**(b) For the board**',
          `- ${num(sold2 - sold1)} more were sold in the second quarter. So the profit of marginal costing rose by ${inr(m2 - m1)}. This is what the customers brought.`,
          `- The profit of absorption costing fell by ${inr(a1 - a2)}, as output fell from ${num(made1)} to ${num(made2)}. This moved the volume variance from ${way(v1)} to ${way(v2)}.`,
          `- In the first quarter ${num(extra)} units went into the store and took ${inr(extra * rate)} of overheads with them. In the second quarter they were sold, and these overheads were charged.`,
          `- Over both quarters all that was made was sold, and both systems show the same ${inr(m1 + m2)}.`,
        ].join('\n'),
      },
      {
        text: [
          '**(c) The bonus**',
          `Paid: ${pct}% × (${inr(a1)} − ${inr(limit)}) = ${inr(paid)}. **It was not earned.** Without the growth of stock the profit was ${inr(m1)}, below the limit. The branch was paid for filling its store.`,
          '- **Better rule:** pay on contribution less the fixed overheads that the branch controls. Then only units that are sold count.',
          '- Work the bonus on a whole year, so that a gain of one quarter that turns round in the next does not count.',
          '- If the accounts must stay the basis, take the overheads in the change of stock out of the profit before the bonus is worked.',
          '- The cut in output in the second quarter was right: the stock was sold first. The adverse volume variance should not be held against the branch.',
        ].join('\n'),
      },
    ],
    guide: [
      step(0.5, `Fixed overheads of ${inr(rate)} a unit`),
      step(1, `Marginal costing: ${inr(m1)} and ${inr(m2)}`),
      step(1, `Absorption costing: ${inr(a1)} and ${inr(a2)}`),
      step(1, `Volume variances of ${way(v1)} and ${way(v2)}`),
      step(1, `The ${inr(extra * rate)} of overheads that went into stock and came out again`),
      step(0.5, 'Both systems agree over the two quarters'),
      step(1, `Bonus of ${inr(paid)}, not earned by sales`),
      step(1, 'A better rule for the bonus, with a reason from the case'),
    ],
    watch: [
      'Both quarters have the same fixed overheads. Do not work them from the units made.',
      'Check the sum of both quarters: the two systems must agree, as no stock is left.',
      'In part (b), write for a board: say what happened to the units before you name a variance.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const [price, variable, fixed, limit] = [grab(s, /sell for ₹ ([\d,]+)/), grab(s, /variable cost of ₹ ([\d,]+)/), grab(s, /overheads are ₹ ([\d,]+) a quarter/), grab(s, /profit above ₹ ([\d,]+)/)];
  const normal = grab(s, /normal output of ([\d,]+) units/);
  const rate = fixed / normal;
  const [made1, made2, sold1, sold2] = [at(s, 0, 1, 1), at(s, 0, 1, 2), at(s, 0, 2, 1), at(s, 0, 2, 2)];
  // Absorption costing from full unit costs and the volume variance.
  const full = (made: number, sold: number) => sold * (price - variable - rate) + (made - normal) * rate;
  return agrees(s, {
    m1: sold1 * (price - variable) - fixed, m2: sold2 * (price - variable) - fixed, v1: Math.abs(made1 - normal) * rate, a1: full(made1, sold1), a2: full(made2, sold2),
    paid: (grab(s, /gets (\d+)% of/) * (full(made1, sold1) - limit)) / 100,
  });
}
export const bonusUnit = unitOf(4, 'More sold and less profit', 'Two quarters of a branch in both systems, a puzzled board and a bonus on absorbed overheads', { build, verify });
