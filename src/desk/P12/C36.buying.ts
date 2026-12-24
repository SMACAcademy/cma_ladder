/** C36.d2: too few machine hours for all the parts. What to buy in, or whether to run a second shift. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { at, grab, rupeeCheck, statement, total, unitCheck } from './C36.kit';
import { agrees, clean, figure, inr, num, pickFirm, step, unitsFor } from './kit';

const PARTS = ['Part A', 'Part B', 'Part C', 'Part D'] as const;

function build(rng: Rng): DeskSheet | null {
  const firm = pickFirm(rng);
  const hours = PARTS.map(() => rng.int(1, 6));
  const per = rng.shuffle([5, 6, 8, 10, 12, 14, 15, 16, 18, 20]).slice(0, 4);
  const need = PARTS.map(() => rng.step(300, 1200, 50));
  const material = PARTS.map(() => rng.step(40, 160, 10));
  const wages = PARTS.map(() => rng.step(20, 120, 10));
  const fixedRate = rng.int(3, 9);
  const extra = hours.map((h, i) => h * at(per, i));
  const make = material.map((m, i) => m + at(wages, i));
  const buy = make.map((m, i) => m + at(extra, i));
  const order = [0, 1, 2, 3].sort((a, b) => at(per, a) - at(per, b)) as [number, number, number, number];
  const [first, second] = order;
  const byUnit = [0, 1, 2, 3].sort((a, b) => at(extra, a) - at(extra, b));
  const units2 = rng.step(50, at(need, second) - 50, 50);
  const freed = at(need, first) * at(hours, first);
  const short = freed + units2 * at(hours, second);
  const all = total(hours, need);
  const have = all - short;
  if (have <= short || new Set(extra).size < 4 || byUnit[0] === first) return null;
  const cost = at(need, first) * at(extra, first) + units2 * at(extra, second);
  const shiftHour = rng.int(2, 8);
  const shiftFixed = 1000 * Math.max(1, Math.round((cost - short * shiftHour) / 1000) + rng.pick([-1, 1]) * rng.int(1, 6));
  const shift = shiftFixed + short * shiftHour;
  if (shiftFixed < 3000 || !clean(cost, shift) || Math.abs(shift - cost) < 500) return null;
  const buyIn = cost < shift;
  const [p1, p2] = [PARTS[first], PARTS[second]] as [string, string];

  return {
    prompt: {
      text: `${firm} needs four parts for its final product. All of them are made on the same machines. The firm has ${num(have)} machine hours a month, which is not enough. An outside firm can supply any number of each part at the prices shown.\n\n(a) How many machine hours are missing?\n(b) Which parts, and how many of each, should the firm buy? How much more does it then spend in a month than if it could make them all?\n(c) The firm could run a second shift instead. That would cost ${inr(shiftFixed)} a month for a supervisor and lighting, and ${inr(shiftHour)} more for each hour worked in it. Which plan is cheaper, and by how much?`,
      tables: [
        {
          head: ['Per part', ...PARTS],
          rows: [
            ['Material', ...material.map(inr)],
            ['Variable wages', ...wages.map(inr)],
            ['Fixed cost charged', ...hours.map((h) => inr(h * fixedRate))],
            ['Price outside', ...buy.map(inr)],
            ['Machine hours', ...hours.map(String)],
            ['Parts needed in a month', ...need.map(num)],
          ],
        },
      ],
    },
    conventions: ['The present fixed cost does not change in any plan.', 'In the second shift, only the missing hours are worked, and every part is made.'],
    checkpoints: [
      { id: 'short', label: 'Machine hours missing in a month', unit: 'plain', value: short, tolerance: 0, look: 'Hours that all the parts would take, less the hours available.' },
      unitCheck('units', 'Units to buy of the second part in the order of buying', units2, 'The first part does not set enough hours free. How many hours are still missing?'),
      rupeeCheck('cost', 'Extra spending in a month from buying in', cost, 'Units bought × (price outside − variable cost of making).', (o) => at(need, first) * at(extra, first) + (o.units ?? 0) * at(extra, second)),
      rupeeCheck('shift', 'Extra cost in a month of the second shift', shift, 'The monthly sum, and the extra cost of each missing hour.', (o) => shiftFixed + (o.short ?? 0) * shiftHour),
      rupeeCheck('gap', 'Saving from the cheaper plan', Math.abs(cost - shift), 'Compare the two extra costs.', (o) => Math.abs((o.cost ?? 0) - (o.shift ?? 0))),
    ],
    answer: [
      {
        text: `**(a) Hours missing**\n${PARTS.map((_, i) => `${num(at(need, i))} × ${at(hours, i)}`).join(' + ')} = ${num(all)} hours.\n${num(all)} − ${num(have)} = **${num(short)} hours**.`,
      },
      {
        text: '**(b) What to buy**\nBuying costs more but sets hours free. The best part to buy is the one that costs the least for each hour set free.',
        tables: [
          statement('Order of buying', [...PARTS], [
            ['Price outside (₹)', ...buy],
            ['Less: Variable cost of making (₹)', ...make],
            ['Extra cost of buying, per part (₹)', ...extra],
            ['Machine hours set free', ...hours],
            ['Extra cost per hour set free (₹)', ...per],
            ['Order of buying', ...[0, 1, 2, 3].map((i) => String(order.indexOf(i) + 1))],
          ]),
          statement('Plan for a month', ['Parts bought', 'Hours set free', 'Extra cost (₹)'], [
            [`${p1}, all`, at(need, first), freed, at(need, first) * at(extra, first)],
            [`${p2}, part of the need`, units2, units2 * at(hours, second), units2 * at(extra, second)],
            ['**Total**', null, short, cost],
          ]),
        ],
      },
      { text: `Buy ${num(at(need, first))} of ${p1} and ${num(units2)} of ${p2}. Make ${num(at(need, second) - units2)} of ${p2} and all of the other two parts. The firm spends **${inr(cost)}** a month more than if it could make every part.` },
      {
        text: `**(c) A second shift**\n${inr(shiftFixed)} + ${num(short)} × ${inr(shiftHour)} = **${inr(shift)}** a month.\n${buyIn ? 'Buying in' : 'The second shift'} is cheaper by ${inr(Math.max(cost, shift))} − ${inr(Math.min(cost, shift))} = **${inr(Math.abs(cost - shift))}** a month.\nBefore deciding, the firm should also look at the quality and delivery of the outside firm, and at how long the shortage will last.`,
      },
    ],
    guide: [
      step(1, `Hours for all the parts, ${num(all)}, and ${num(short)} hours missing`),
      step(1, 'Extra cost of buying each part, with the fixed cost charged left out'),
      step(1, `Extra cost per hour set free, with ${p1} first and ${p2} second`),
      step(1, `${num(at(need, first))} of ${p1} and ${num(units2)} of ${p2} bought`),
      step(1, `Extra spending of ${inr(cost)} a month`),
      step(1, `Cost of the second shift, ${inr(shift)}, with both of its parts`),
      step(1, `${buyIn ? 'Buying in' : 'The second shift'} chosen, cheaper by ${inr(Math.abs(cost - shift))}, with one point besides cost`),
    ],
    watch: [
      `The part with the lowest extra cost is ${PARTS[byUnit[0] as number]}. It is not the first to buy, as it sets fewer hours free for the money.`,
      'The fixed cost charged to a part is paid whether the part is made or bought.',
      'Stop buying as soon as enough hours are free.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const row = (l: string) => [1, 2, 3, 4].map((c) => figure(s, l, c));
  const [m, w, p, h, u] = ['Material', 'Variable wages', 'Price outside', 'Machine hours', 'Parts needed in a month'].map(row) as [number[], number[], number[], number[], number[]];
  const missing = total(h, u) - grab(s, /has ([\d,]+) machine/);
  const lines = u.map((need, i) => ({ need, hours: at(h, i), extra: at(p, i) - at(m, i) - at(w, i) }));
  const orders = (xs: number[]): number[][] => (xs.length < 2 ? [xs] : xs.flatMap((x) => orders(xs.filter((y) => y !== x)).map((o) => [x, ...o])));
  let best = { cost: Infinity, last: 0 };
  for (const o of orders([0, 1, 2, 3])) {
    let left = missing;
    let [cost, last] = [0, 0];
    for (const i of o) {
      const l = lines[i] as (typeof lines)[number];
      const units = Math.min(l.need, left / l.hours);
      if (units > 0) last = units;
      left -= units * l.hours;
      cost += units * l.extra;
    }
    if (cost < best.cost) best = { cost, last };
  }
  const shift = grab(s, /would cost ₹ ([\d,]+) a month/) + missing * grab(s, /and ₹ ([\d,]+) more for each hour/);
  return agrees(s, { short: missing, units: best.last, cost: best.cost, shift, gap: Math.abs(best.cost - shift) });
}

export const buyingUnit = unitsFor('C36')(2, 'Too few machine hours: buy in or run a second shift', 'Hours missing, the order of buying, its cost, and a second shift compared', { build, verify });
