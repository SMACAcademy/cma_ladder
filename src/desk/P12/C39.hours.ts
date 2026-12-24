/** C39.d2: a special part, scarce hours and an outside offer. How many units should be made inside? */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { grab, pickFirm, pickTwo, rupeeCheck, statement, unitCheck } from './C38.kit';
import { agrees, clean, figure, inr, num, step, unitsFor } from './kit';

const NAMES = ['P', 'Q', 'R'] as const;
const at = (xs: readonly number[], i: number) => xs[i] as number;

function build(rng: Rng): DeskSheet | null {
  const [firm, d] = [pickFirm(rng), pickTwo(rng)];
  const hours = rng.shuffle([2, 3, 4, 5, 6]).slice(0, 3);
  const per = rng.shuffle([15, 20, 25, 30, 35, 40, 45, 50]).slice(0, 3);
  const variable = hours.map(() => rng.step(80, 300, 10));
  const demand = hours.map(() => rng.step(600, 2000, 100));
  const [first, second, third] = [0, 1, 2].sort((a, b) => at(per, b) - at(per, a)) as [number, number, number];
  const h = rng.int(2, 5);
  const inTime = rng.step(100, 500, 50);
  const wanted = inTime + rng.step(100, 400, 50);
  const partly = (inTime * h) / at(hours, third);
  const rest = wanted - inTime;
  if (!Number.isInteger(partly) || partly % 10 !== 0 || partly >= at(demand, third) || rest * h > at(demand, second) * at(hours, second)) return null;
  const total = at(demand, first) * at(hours, first) + at(demand, second) * at(hours, second) + partly * at(hours, third);
  const cost = rng.step(100, 300, 10);
  const [low, high] = [cost + h * at(per, third), cost + h * at(per, second)];
  const dear = rng.next() < 0.3;
  const offer = dear ? high + rng.step(5, 30, 5) : low + 5 * rng.int(1, Math.max(1, (high - low) / 5 - 1));
  if (offer === high || offer === low) return null;
  const inside = dear ? wanted : inTime;
  const made = [at(demand, first), at(demand, second), partly];
  const order = [first, second, third];
  const each = (i: number) => at(hours, i) * at(per, i);
  const base = order.reduce((s, i, k) => s + at(made, k) * each(i), 0);
  const gain = inTime * (offer - low) + (inside - inTime) * (offer - high);
  // Q units given up when all the specials are made inside.
  const cut = (rest * h) / at(hours, second);
  if (!Number.isInteger(cut) || !clean(base, gain) || h === at(hours, third) || base <= wanted * offer) return null;
  const after = [at(demand, first), at(demand, second) - (dear ? cut : 0), 0];
  const sum = order.reduce((s, i, k) => s + at(after, k) * each(i), 0);
  const [n1, n2, n3] = [NAMES[first], NAMES[second], NAMES[third]] as [string, string, string];

  return {
    prompt: {
      text: `The ${d.maker} of ${firm} has ${num(total)} skilled labour hours a month and cannot get more. It makes three products for outside buyers. The ${d.user} now needs ${num(wanted)} special ${d.parts} a month. The ${d.maker} could make them at a variable cost of ${inr(cost)} and ${h} skilled hours each. An outside firm offers them at ${inr(offer)} each.\n\n(a) Which mix of products should the ${d.maker} make without the special ${d.parts}, and what contribution does it bring?\n(b) What is the least transfer price for the special ${d.parts}? Show that it is not the same for all ${num(wanted)} units.\n(c) How many of them should the company make, and how many should it buy? What does it gain in a month over buying them all, and what contribution is left after the cost of the special units?`,
      tables: [
        {
          head: ['Per unit', ...NAMES],
          rows: [
            ['Selling price', ...hours.map((_, i) => inr(at(variable, i) + each(i)))],
            ['Variable cost', ...variable.map(inr)],
            ['Skilled hours', ...hours.map(String)],
            ['Units that can be sold in a month', ...demand.map(num)],
          ],
        },
      ],
    },
    conventions: ['Fixed cost is the same in every plan.', 'The special units may come partly from inside and partly from outside.'],
    checkpoints: [
      rupeeCheck('base', 'Contribution in a month without the special units', base, 'Rank by contribution per skilled hour and fill demand in that order.'),
      rupeeCheck('low', 'Least price for the first units', low, 'Their hours come from the last product being made. What does an hour earn there?'),
      rupeeCheck('high', 'Least price for the units after those', high, 'Once that product is gone, the hours come from the next one up.'),
      unitCheck('inside', 'Special units to make inside', inside, 'Compare each of the two least prices with the outside offer.'),
      rupeeCheck('gain', 'Monthly gain over buying all of them outside', gain, 'Units made inside × (outside offer − least price), group by group.', (o) => Math.min(o.inside ?? 0, inTime) * (offer - (o.low ?? 0)) + Math.max((o.inside ?? 0) - inTime, 0) * (offer - (o.high ?? 0))),
      rupeeCheck('net', 'Contribution in a month under the best plan, after the cost of all the special units', base - wanted * offer + gain, 'Start from the first contribution, take off the cost of buying them all, and add the gain.', (o) => (o.base ?? 0) - wanted * offer + (o.gain ?? 0)),
    ],
    answer: [
      {
        text: '**(a) The best mix without the special units**',
        tables: [
          statement('Ranking', [...NAMES], [
            ['Contribution per unit (₹)', ...hours.map((_, i) => each(i))],
            ['Skilled hours per unit', ...hours],
            ['Contribution per hour (₹)', ...per],
            ['Rank', ...[0, 1, 2].map((i) => String(order.indexOf(i) + 1))],
          ]),
          statement('Best mix for a month', ['Units', 'Hours', 'Contribution (₹)'], [
            ...order.map((i, k): [string, number, number, number] => [`Product ${NAMES[i]}`, at(made, k), at(made, k) * at(hours, i), at(made, k) * each(i)]),
            ['**Total**', null, total, base],
          ]),
        ],
      },
      {
        text: `**(b) The least price**\nThe special units take their hours from the product that earns the least of those being made.\n1. **From ${n3}.** It uses ${num(inTime * h)} hours, enough for ${num(inTime * h)} ÷ ${h} = ${num(inTime)} special units. An hour earns ${inr(at(per, third))} there. Least price: ${inr(cost)} + ${h} × ${inr(at(per, third))} = **${inr(low)}**.\n2. **From ${n2}.** The other ${num(rest)} units need ${num(rest * h)} hours, which earn ${inr(at(per, second))} each on ${n2}. Least price: ${inr(cost)} + ${h} × ${inr(at(per, second))} = **${inr(high)}**.`,
      },
      {
        text: `**(c) Make or buy**\nThe offer of ${inr(offer)} is above ${inr(low)}, so the first ${num(inTime)} units should be made. It is ${dear ? 'above' : 'below'} ${inr(high)}, so the other ${num(rest)} should be ${dear ? 'made too' : 'bought'}.\n**Make ${num(inside)}${dear ? ' and buy none' : ` and buy ${num(rest)}`}.**\nGain: ${num(inTime)} × (${inr(offer)} − ${inr(low)})${dear ? ` + ${num(rest)} × (${inr(offer)} − ${inr(high)})` : ''} = **${inr(gain)}** a month. The best plan leaves ${inr(base - wanted * offer + gain)}.`,
        tables: [
          statement('Proof for a month (₹)', ['Buy all', 'Best plan'], [
            [`Contribution of ${n1}`, at(made, 0) * each(first), at(after, 0) * each(first)],
            [`Contribution of ${n2}`, at(made, 1) * each(second), at(after, 1) * each(second)],
            [`Contribution of ${n3}`, at(made, 2) * each(third), 0],
            [`Less: Special units bought, at ${inr(offer)}`, wanted * offer, (wanted - inside) * offer],
            [`Less: Special units made, at ${inr(cost)}`, 0, inside * cost],
            ['**Net**', base - wanted * offer, sum - (wanted - inside) * offer - inside * cost],
          ]),
        ],
      },
    ],
    guide: [
      step(1, `Contribution per skilled hour of all three products, and the ranking ${n1}, ${n2}, ${n3}`),
      step(1, `Best mix with ${num(partly)} units of ${n3}, and a contribution of ${inr(base)}`),
      step(1, `First ${num(inTime)} special units: hours from ${n3}, least price ${inr(low)}`),
      step(1, `Other ${num(rest)} units: hours from ${n2}, least price ${inr(high)}`),
      step(1, `Outside offer compared with both least prices`),
      step(1, `Plan: make ${num(inside)} and buy ${dear ? 'none' : num(rest)}`),
      step(1, `Gain of ${inr(gain)} a month, or a contribution of ${inr(base - wanted * offer + gain)} after the special units`),
    ],
    watch: [
      `The hours do not come from ${n1}. It earns the most in an hour and keeps its place.`,
      'Work with what an hour earns, and not with the contribution of a unit.',
      'The outside offer does not change the least price. It is what the least price is compared with.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const f = (l: string, i: number) => figure(s, l, i + 1);
  const [total, wanted, h] = [grab(s, /has ([\d,]+) skilled/), grab(s, /needs ([\d,]+) special/), grab(s, /and (\d+) skilled hours each/)];
  const [cost, offer] = [grab(s, /variable cost of ₹ ([\d,]+)/), grab(s, /offers them at ₹ ([\d,]+)/)];
  const rank = [0, 1, 2]
    .map((i) => ({ rate: (f('Selling price', i) - f('Variable cost', i)) / f('Skilled hours', i), room: f('Units that can be sold in a month', i) * f('Skilled hours', i) }))
    .sort((a, b) => b.rate - a.rate);
  const earn = (hours: number) => {
    let left = hours;
    return rank.reduce((sum, r) => {
      const used = Math.min(left, r.room);
      left -= used;
      return sum + used * r.rate;
    }, 0);
  };
  // Every number of special units made inside is tried.
  const net = (n: number) => earn(total - n * h) - n * cost - (wanted - n) * offer;
  let inside = 0;
  for (let n = 1; n <= wanted; n += 1) if (net(n) > net(inside)) inside = n;
  const least = (n: number) => cost + earn(total - (n - 1) * h) - earn(total - n * h);
  return agrees(s, { base: earn(total), low: least(1), high: least(wanted), inside, gain: net(inside) - net(0), net: net(inside) });
}

export const hoursUnit = unitsFor('C39')(2, 'A special part when skilled hours are short', 'Best mix, two least prices for one order, and how many units to make or buy', { build, verify });
