/** K01.d2: win by a lower cost or by something special. Profits of both ways, how far sales may fall, and advice that fits the buyers. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { amount, patient } from './K16.kit';
import { agrees, at, clean, grab, inr, num, pickFirm, step, unitsFor } from './K27.kit';

/** Goods, the special offer, what the buyers said, and the change that lowers the cost. */
const TRADES = [
  { goods: 'office chairs', one: 'chair', offer: 'a seat that adjusts to the weight of its user', cheap: 'one frame for all its chairs in place of five' },
  { goods: 'school bags', one: 'bag', offer: 'a guarantee of five years', cheap: 'one buckle for all its bags in place of six' },
  { goods: 'ceiling lamps', one: 'lamp', offer: 'light that changes with the daylight', cheap: 'one housing for all its lamps in place of four' },
  { goods: 'hand pumps', one: 'pump', offer: 'repair at the well within two days', cheap: 'one cylinder for all its pumps in place of three' },
  { goods: 'steel trunks', one: 'trunk', offer: 'a lock that opens by a code', cheap: 'one size of sheet for all its trunks in place of seven' },
] as const;

function build(rng: Rng): DeskSheet | null {
  const t = rng.pick(TRADES);
  const units = rng.step(10_000, 40_000, 5000);
  const price = rng.step(600, 1800, 100);
  const variable = Math.round((price * rng.pick([0.6, 0.65, 0.7])) / 10) * 10;
  const fixed = Math.round((units * (price - variable) * rng.pick([0.6, 0.7, 0.75])) / 50_000) * 50_000;
  const [saved, off, more] = [rng.step(20, 90, 10), rng.step(10, 60, 10), rng.pick([10, 15, 20, 25, 30])];
  const costL = rng.step(2, 16, 1) * 50_000;
  const [extra, up, fewer] = [rng.step(30, 120, 10), rng.step(80, 300, 10), rng.pick([5, 10, 15, 20])];
  const costS = rng.step(2, 16, 1) * 50_000;
  const c = price - variable;
  const unitsL = (units * (100 + more)) / 100;
  const unitsS = (units * (100 - fewer)) / 100;
  const [cL, cS] = [c + saved - off, c + up - extra];
  const now = units * c - fixed;
  const low = unitsL * cL - fixed - costL;
  const special = unitsS * cS - fixed - costS;
  const best = Math.max(low, special);
  // The same change without the lower price must not beat the way of low cost, or a better plan would be left open.
  const priceKept = units * (c + saved) - fixed - costL;
  const even = (low + fixed + costS) / cS;
  if (!clean(now, low, special, unitsL, unitsS) || cL <= c * 0.8 || up <= extra || Math.min(low, special) <= now || Math.abs(low - special) < 0.05 * best || best > 2.2 * now || priceKept > low) return null;
  if (Math.abs(even - Math.round(even)) > 1e-6 || even < 0.6 * units || even > 1.05 * units) return null;
  const wins = special > low;
  const need = Math.round(even);
  const room = Math.abs(unitsS - need);
  // On the way of low cost: units that may be missing before the special way is as good.
  const roomL = Math.floor((low - special) / cL);
  const roomPct = Math.round((room * 1000) / unitsS) / 10;
  return {
    prompt: {
      text: `${pickFirm(rng)} sells ${num(units)} ${t.goods} a year at ${inr(price)} each. The variable cost is ${inr(variable)} a ${t.one}, and fixed costs are ${inr(fixed)} a year. It is neither the cheapest maker nor one with a special product, and its head wants to leave this place in the middle. There are two ways out. Its engineers have time for only one of them, and they need all of next year for it.\n\n**Low cost.** The firm uses ${t.cheap}. It lowers its price as well.\n**Something special.** The firm offers ${t.offer}, at a higher price.\n\n(a) Work out the yearly profit now and on each of the two ways.\n(b) How many units must the firm sell on the special way to earn just as much as on the way of low cost?\n(c) Recommend a way. Say what could turn the result round, and what the firm should watch from now on if it takes your advice.`,
      tables: [{
        caption: 'What each way changes, from today’s figures',
        head: ['', 'Low cost', 'Something special'],
        rows: [
          ['Price of a unit', `lower by ${inr(off)}`, `higher by ${inr(up)}`],
          ['Variable cost of a unit', `lower by ${inr(saved)}`, `higher by ${inr(extra)}`],
          ['Further fixed costs a year', inr(costL), inr(costS)],
          ['Units sold a year', `${more}% more`, `${fewer}% fewer`],
        ],
      }],
    },
    conventions: ['The plant has room for all these units. The changes are estimates for each year after the change.'],
    checkpoints: [
      amount('now', 'Profit of a year now', now, 'Units × contribution, less fixed costs.'),
      amount('low', 'Profit of a year on the way of low cost', low, 'Work out the new contribution of a unit first.', undefined, 0.0001),
      amount('special', 'Profit of a year on the special way', special, 'New contribution, new units, all fixed costs.', undefined, 0.0001),
      { id: 'even', label: 'Units at which the special way earns as much as low cost', unit: 'units', value: need, tolerance: 0, look: 'Which total contribution must the special way bring in? Divide it by the contribution of a unit.', fromOwn: (o) => ((o.low ?? 0) + fixed + costS) / cS },
      amount('gap', 'Gap between the profits of the two ways', Math.abs(special - low), 'Take the smaller from the larger.', (o) => Math.abs((o.special ?? 0) - (o.low ?? 0)), 0.0001),
    ],
    answer: [
      {
        text: '**(a) Profit of a year**',
        tables: [{
          caption: 'Now and on the two ways (₹)',
          head: ['', 'Now', 'Low cost', 'Something special'],
          rows: [
            ['Units', num(units), num(unitsL), num(unitsS)],
            ['Price', num(price), num(price - off), num(price + up)],
            ['Variable cost', num(variable), num(variable - saved), num(variable + extra)],
            ['Contribution of a unit', num(c), num(cL), num(cS)],
            ['Total contribution', num(units * c), num(unitsL * cL), num(unitsS * cS)],
            ['Fixed costs', num(fixed), num(fixed + costL), num(fixed + costS)],
            ['**Profit**', num(now), num(low), num(special)],
          ],
        }],
      },
      { text: `**(b) Units at which both ways are equal**\nThe special way must bring in a contribution of ${inr(low)} + ${inr(fixed + costS)} = ${inr(low + fixed + costS)}. Divided by ${inr(cS)} a unit, this is **${num(need)} units**.` },
      {
        text: [
          '**(c) Advice**',
          `**Take the ${wins ? 'special way' : 'way of low cost'}.** It earns ${inr(best)} a year. This is ${inr(Math.abs(special - low))} more than the other way and ${inr(best - now)} more than today.`,
          wins
            ? `- **What could turn it round:** the firm expects to sell ${num(unitsS)} units, and ${num(need)} would do. If ${num(room)} units fewer than expected were sold (${roomPct}%), low cost would be just as good. So the firm should first test with some buyers whether they really pay ${inr(up)} more for ${t.offer}.`
            : `- **What could turn it round:** the special way would need ${num(need)} units, ${num(room)} more than expected (${roomPct}%). And the way of low cost lives from its larger sales. If about ${num(roomL)} units fewer than the ${num(unitsL)} were sold, its lead would be gone. Rivals may lower their prices as well.`,
          wins
            ? `- **What to watch:** the extra price against the extra cost of a ${t.one}, today ${inr(up)} against ${inr(extra)}. Buyers’ praise and complaints count as much. The cost has to stay low wherever buyers see no difference.`
            : `- **What to watch:** the whole unit cost against that of the cheapest rival, use of the plant, and the number of variants. The saving of ${inr(saved)} a ${t.one} lasts only if no new variants creep in.`,
          '- **Not both at once:** the engineers have time for one way only. A half-finished change on both sides would leave the firm in the middle, where it stands now.',
        ].join('\n'),
      },
    ],
    guide: [
      step(0.5, `Profit now: ${inr(now)}`),
      step(1, `Profit on the way of low cost: ${inr(low)}`),
      step(1, `Profit on the special way: ${inr(special)}`),
      step(1, `${num(need)} units needed on the special way for the same profit`),
      step(1, `The better way chosen, with its lead of ${inr(Math.abs(special - low))}`),
      step(1, 'The estimate that matters most, with the room for error in units'),
      step(1, 'Figures to watch that fit the chosen way'),
      step(0.5, 'A reason against trying both at once'),
    ],
    watch: [
      'The further fixed costs come on top of those the firm has already.',
      'Do not judge by the contribution of a unit alone. The units change as well.',
      'For part (b), the special way has to cover its own fixed costs, not those of low cost.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const [units, price, variable, fixed] = [grab(s, /sells ([\d,]+) /), grab(s, /a year at ₹ ([\d,]+) each/), grab(s, /variable cost is ₹ ([\d,]+) a/), grab(s, /fixed costs are ₹ ([\d,]+) a/)];
  const f = (r: number, col: number) => at(s, 0, r, col);
  const now = units * (price - variable) - fixed;
  const low = units * (1 + f(3, 1) / 100) * (price - f(0, 1) - variable + f(1, 1)) - fixed - f(2, 1);
  const unit = price + f(0, 2) - variable - f(1, 2);
  const special = units * (1 - f(3, 2) / 100) * unit - fixed - f(2, 2);
  const text = s.answer.map((p) => p.text).join('\n');
  if (!text.includes(`Take the ${special > low ? 'special way' : 'way of low cost'}`) || Math.min(low, special) <= now) return false;
  return agrees(s, { now, low, special, even: (low + fixed + f(2, 2)) / unit, gap: Math.abs(low - special) });
}
export const pathsUnit = unitsFor('K01')(2, 'Cheap or special: which way out of the middle?', 'Profits on two ways to win, the sales at which they are equal, and advice with its risks', { build: patient(build, 400), verify });
