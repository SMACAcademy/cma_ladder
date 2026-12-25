/** T07.d2: what a shorter set-up is worth. The saving with the old batch, the saving with the new one, upkeep, payback and money set free. */
import type { Rng } from '@/generators/rng';
import { pickBatcher, plainCase, whole } from '@/generators/T/T07.shared';
import type { DeskSheet } from '../types';
import { count, dec, drawUntil, grab, rupeeCheck, unitCheck } from './T02.kit';
import { agrees, inr, step, unitsFor } from './kit';

const CUTS = [[36, 0.8], [51, 0.7], [64, 0.6], [75, 0.5]] as const;

function build(rng: Rng): DeskSheet | null {
  const m = pickBatcher(rng);
  const got = drawUntil(() => {
    const c = plainCase(rng);
    const [cut, by] = rng.pick(CUTS);
    if (c === null) return null;
    const [less, size] = [c.setUp * by * by, Math.round(c.size * by)];
    const [before, after] = [c.size * c.hold, size * c.hold];
    const upkeep = 100 * rng.int(2, 40);
    const net = before - after - upkeep;
    const years = rng.pick([1.5, 2, 2.5, 3, 4]);
    const unit = c.hold * rng.int(4, 9);
    const keep = (before / 2) * (cut / 100);
    return whole(less, c.demand / size, keep, net * years, (c.size - size) / 2) && c.setUp >= 500 && upkeep < 0.4 * (before - after) && keep > upkeep && net >= 2000 ? { c, cut, by, less, size, before, after, upkeep, net, years, unit, keep } : null;
  });
  if (!got) return null;
  const { c, cut, less, size, before, after, upkeep, net, years, unit, keep } = got;
  const outlay = net * years;
  const slow = outlay / (keep - upkeep);
  const freed = ((c.size - size) / 2) * unit;
  return {
    prompt: {
      text: `${m.firm} needs ${count(c.demand)} ${m.goods} a year and works with the economic batch. A set-up costs ${inr(c.setUp)}. Holding a unit in stock costs ${inr(c.hold)} a year. A set of quick clamps is on offer for ${inr(outlay)}. It would cut the cost of each set-up by ${cut}%, and it needs upkeep of ${inr(upkeep)} a year. Making a unit costs ${inr(unit)}.\n\n(a) Find the present economic batch, and what set-ups and stock cost in a year.\n(b) What would the clamps save in a year, before upkeep, if the batch stayed as it is?\n(c) Find the economic batch and the yearly cost with the clamps.\n(d) What is the saving of a year after upkeep, if the new batch is used? How long does it take until the clamps have paid for themselves? Compare this with the batch of today.\n(e) How much money would the smaller stock set free?`,
    },
    conventions: ['Demand is even. A batch comes into the store all at once, when the store is empty.', 'The time to pay back is reckoned without interest.'],
    checkpoints: [
      unitCheck('old', 'Present economic batch', c.size, 'Root of 2 × demand × set-up cost ÷ holding cost.'),
      rupeeCheck('before', 'Present cost of set-ups and stock in a year', before, 'At the economic batch, both costs are equal.', (o) => (o.old ?? 0) * c.hold),
      rupeeCheck('keep', 'Saving before upkeep with the present batch', keep, 'Only the set-ups get cheaper. The number of set-ups stays the same.', (o) => ((o.before ?? 0) / 2) * (cut / 100)),
      unitCheck('new', 'Economic batch with the clamps', size, 'The same formula with the lower set-up cost.'),
      rupeeCheck('after', 'Yearly cost with the clamps and the new batch, before upkeep', after, 'New batch × holding cost of a unit.', (o) => (o.new ?? 0) * c.hold),
      rupeeCheck('net', 'Saving of a year after upkeep, with the new batch', net, 'Cost before less cost after, less upkeep.', (o) => (o.before ?? 0) - (o.after ?? 0) - upkeep),
    ],
    answer: [
      { text: `**(a) Today**\n√(2 × ${count(c.demand)} × ${count(c.setUp)} ÷ ${c.hold}) = √${count(c.size * c.size)} = **${count(c.size)} units**.\n${count(c.demand)} ÷ ${count(c.size)} = ${c.runs} set-ups at ${inr(c.setUp)} cost ${inr(before / 2)}. Stock: ${count(c.size)} ÷ 2 × ${inr(c.hold)} = ${inr(before / 2)}. Together **${inr(before)}**.` },
      { text: `**(b) With the present batch**\nThe set-ups cost ${cut}% less: ${inr(before / 2)} × ${cut}% = **${inr(keep)}**. Stock costs the same as before.` },
      { text: `**(c) With the new batch**\nA set-up now costs ${inr(c.setUp)} × ${100 - cut}% = ${inr(less)}. √(2 × ${count(c.demand)} × ${count(less)} ÷ ${c.hold}) = **${count(size)} units**.\nYearly cost: ${count(c.demand / size)} × ${inr(less)} + ${count(size)} ÷ 2 × ${inr(c.hold)} = **${inr(after)}**.` },
      {
        text: '**(d) Saving and payback**',
        tables: [
          {
            caption: 'The clamps with either batch',
            head: ['', `Batch of ${count(c.size)}`, `Batch of ${count(size)}`],
            rows: [
              ['Saving before upkeep', inr(keep), inr(before - after)],
              ['Upkeep', inr(upkeep), inr(upkeep)],
              ['**Saving of a year**', `**${inr(keep - upkeep)}**`, `**${inr(net)}**`],
              [`Payback of ${inr(outlay)}`, `${dec(slow, 1)} years`, `${dec(years, 1)} years`],
            ],
          },
        ],
      },
      { text: `With the new batch, the clamps have paid for themselves after **${dec(years, 1)} years**. With the present batch, it would take about ${dec(slow, 1)} years. A cheaper set-up shows its full worth only when the batch is made smaller.` },
      { text: `**(e) Money set free**\nThe average stock falls by (${count(c.size)} − ${count(size)}) ÷ 2 = ${count((c.size - size) / 2)} units. At ${inr(unit)} each, **${inr(freed)}** is set free. This happens once and not each year. The interest on it is a part of the saving in (d) already.` },
    ],
    guide: [
      step(1, `Present batch of ${count(c.size)} units`),
      step(1, `Present cost of ${inr(before)} a year`),
      step(1, `Saving of ${inr(keep)} with the present batch`),
      step(1, `New batch of ${count(size)} units`),
      step(1, `New cost of ${inr(after)} a year`),
      step(1, `Saving of ${inr(net)} after upkeep, and payback after ${dec(years, 1)} years`),
      step(1, `Money set free: ${inr(freed)}`),
    ],
    watch: [
      `The set-up cost falls by ${cut}%, but the batch only with the square root.`,
      'Do not forget the upkeep of the clamps.',
      'Use the average stock for the money set free, and not the whole batch.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const [d, setUp, hold] = [grab(s, /needs ([\d,]+)/), grab(s, /set-up costs ₹ ([\d,]+)/), grab(s, /stock costs ₹ ([\d,]+)/)];
  const [cut, upkeep] = [grab(s, /by (\d+)%/), grab(s, /upkeep of ₹ ([\d,]+)/)];
  const lower = (setUp * (100 - cut)) / 100;
  const cost = (x: number, set: number) => (d / x) * set + (x / 2) * hold;
  const best = (set: number) => {
    let x = 1;
    while (cost(x + 1, set) < cost(x, set)) x++;
    return x;
  };
  const [a, b] = [best(setUp), best(lower)];
  return agrees(s, { old: a, before: cost(a, setUp), keep: cost(a, setUp) - cost(a, lower), new: b, after: cost(b, lower), net: cost(a, setUp) - cost(b, lower) - upkeep });
}

export const setupUnit = unitsFor('T07')(2, 'What is a quicker set-up worth?', 'Saving with the old and with the new batch, upkeep, payback and money set free', { build, verify });
