/** T30.d2: prices that fall with the lot. The economic lot at each price, which lots are possible, the cost of the year for each, and a limit of time. */
import type { Rng } from '@/generators/rng';
import { bandText, costs, pickDealer, price, priceCase, share } from '@/generators/T/T30.shared';
import { table } from '@/content/rich';
import type { DeskSheet } from '../types';
import { count, dec, grab, printedColumn, rupeeCheck, unitCheck } from './T02.kit';
import { agrees, inr, step, unitsFor } from './kit';

function build(rng: Rng): DeskSheet | null {
  const m = pickDealer(rng);
  const c = priceCase(rng, 3);
  if (c === null) return null;
  const { buying, bands, plans, at, best } = c;
  const { demand, perOrder, rate } = buying;
  const own = plans[at]!;
  const low = plans[2]!;
  const open = plans.filter((x) => x.fit !== 'beyond').map((x) => ({ lot: x.lot, price: x.price, ...costs(buying, x.lot, x.price), months: (12 * x.lot) / demand }));
  const [first, last] = [open[0]!, open.at(-1)!];
  const gap = Math.abs(first.total - last.total);
  const winner = open.find((x) => x.lot === best.lot)!;
  // In about half of the cases, the limit is set so that the cheapest order would get too old.
  const short = rng.bool() && winner !== first;
  const [from, to] = short ? [Math.ceil(first.months + 0.2), Math.floor(winner.months - 0.2)] : [Math.ceil(winner.months + 0.2), Math.ceil(winner.months) + 3];
  if (from > to || to > 11) return null;
  const limit = rng.int(Math.max(2, from), Math.max(2, to));
  if (gap < 100 || first.months > limit - 0.2 || open.some((x) => Math.abs(x.months - limit) < 0.2)) return null;
  const fits = open.filter((x) => x.months < limit);
  const kept = fits.reduce((a, x) => (x.total < a.total ? x : a));
  const holds = kept.lot === winner.lot;
  const middle = open.length === 3 ? open[1]! : null;
  const ideal = (x: { ideal: number }) => count(Math.round(x.ideal));
  const why = (x: (typeof plans)[number], i: number) =>
    x.fit === 'yes' ? 'possible' : x.fit === 'raise' ? `too small, go up to ${count(x.from)}` : `such a lot costs ${price(bands[i + 1]!.price)} a unit already, so this price drops out`;
  return {
    prompt: {
      text: `${m.firm} needs ${count(demand)} ${m.goods} a year, evenly spread. An order costs ${inr(perOrder)}. Holding a unit for a year costs ${share(rate)} of its price. The supplier sends the price list below. The price holds for all units of an order.\n\n(a) Find the economic order quantity at each price. At which prices can it be bought?\n(b) Find the yearly cost of each order that may be the cheapest. Count the goods, the orders and the stock.\n(c) How many should be ordered at a time?\n(d) The goods may not be kept for more than ${limit} months. Does the answer to (c) hold? If not, what is best then?\n(e) Name two other points to think about before the firm orders in large lots.`,
      tables: [table(['Units in an order', 'Price of a unit'], bands.map((b, i) => [bandText(bands, i), price(b.price)]))],
    },
    conventions: ['Each delivery comes in at once, when the store is empty. No safety stock is kept.', 'Round economic order quantities to whole units.'],
    checkpoints: [
      unitCheck('low', `Economic order quantity worked out with ${price(low.price)}`, Math.round(low.ideal), 'Root of 2 × demand × cost of an order ÷ (rate × price).'),
      unitCheck('own', 'Economic order quantity that can be bought at its price', first.lot, 'Compare each quantity with the range for which its price holds.'),
      rupeeCheck('first', 'Yearly cost with this quantity', first.total, 'Goods + orders + half of the lot × holding cost of a unit.', (o) => demand * own.price + (demand / (o.own ?? 1)) * perOrder + ((o.own ?? 0) / 2) * own.price * rate),
      rupeeCheck('last', `Yearly cost with ${count(last.lot)} units in an order`, last.total, `All goods cost ${price(last.price)}, and so does the unit on which the holding cost is based.`),
      rupeeCheck('gap', 'Difference between the last two figures', gap, 'Take the smaller one from the larger one.', (o) => Math.abs((o.first ?? 0) - (o.last ?? 0))),
    ],
    answer: [
      {
        text: `**(a) Economic order quantity at each price**\n√(2 × ${count(demand)} × ${count(perOrder)} ÷ (${share(rate)} × price)). The holding cost falls with the price, so the quantity rises a little.`,
        tables: [{ caption: 'Quantity and range', head: ['Price', 'Holding cost of a unit', 'Quantity', 'Range of the price', 'What follows'], rows: [...plans].map((x, i) => [price(x.price), price(Math.round(x.price * rate * 100) / 100), ideal(x), bandText(bands, i), why(x, i)]) }],
      },
      {
        text: '**(b) Cost of the year**',
        tables: [
          {
            caption: 'Orders that may be the cheapest (₹)',
            head: ['Item', ...open.map((x) => `${count(x.lot)} at ${price(x.price)}`)],
            rows: [
              ['Goods', ...open.map((x) => count(x.purchase))],
              ['Orders', ...open.map((x) => count(x.ordering))],
              ['Stock', ...open.map((x) => count(x.holding))],
              ['**Together**', ...open.map((x) => `**${count(x.total)}**`)],
            ],
          },
        ],
      },
      { text: `**(c) Decision**\n**${count(winner.lot)} units** at ${price(winner.price)} cost least. ${count(first.lot)} and ${count(last.lot)} units differ by **${inr(gap)}** a year.${middle ? ` The order of ${count(middle.lot)} units costs ${inr(middle.total)}.` : ''}` },
      {
        text: `**(d) No more than ${limit} months**\n${open.map((x) => `${count(x.lot)} units last for ${count(x.lot)} ÷ ${count(demand)} × 12 = ${dec(x.months, 1)} ${dec(x.months, 1) === '1' ? 'month' : 'months'}.`).join('\n')}\n${holds ? `The order of ${count(winner.lot)} is used up in time, so the **answer holds**.` : `The order of ${count(winner.lot)} would be too old in the end, so the **answer does not hold**. Of the others, **${count(kept.lot)} units** at ${price(kept.price)} are best. They cost ${inr(kept.total)}, which is ${inr(kept.total - winner.total)} more.`}`,
      },
      { text: '**(e) Two other points** (any two)\n- **Room and money:** is there space for the highest stock, and can the firm pay for a large order at once?\n- **Demand:** if it falls or fashion changes, a large stock loses its value.\n- **Bargaining:** the supplier may give the low price for a yearly contract with several deliveries.' },
    ],
    guide: [
      step(1, `Economic order quantities of ${plans.map(ideal).join(', ')}, each with its own price`),
      step(1, `Only ${count(first.lot)} can be bought at its price; ${middle ? `${count(middle.lot)} is tested at ${price(middle.price)} and ` : ''}${count(low.from)} ${middle ? '' : 'is tested '}at ${price(low.price)}`),
      step(1, `Yearly cost of ${inr(first.total)} with ${count(first.lot)} units`),
      step(1, `Yearly cost of ${inr(last.total)} with ${count(last.lot)} units${middle ? `, and ${inr(middle.total)} with ${count(middle.lot)}` : ''}`),
      step(1, `Decision for ${count(winner.lot)} units, by the lowest total`),
      step(1, `Months that a lot lasts, set against ${limit} months, and the best order then`),
      step(1, 'Two other points, such as room, money, demand or bargaining'),
    ],
    watch: [
      'Holding cost is a share of the price. Work it out again for each price.',
      'A quantity that is too small for its price cannot be bought at this price. Go up to the smallest one that can.',
      'The cost of the goods differs from price to price, so it belongs in the comparison.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const [d, order, rate] = [grab(s, /needs ([\d,]+)/), grab(s, /order costs ₹ ([\d,]+)/), grab(s, /costs (\d+)% of its price/) / 100];
  const from = (s.prompt.tables?.[0]?.rows ?? []).map((r) => Number(/^[\d,]+/.exec(r[0] ?? '')?.[0]?.replace(/,/g, '')));
  const p = printedColumn(s, 1);
  const cost = (x: number, i: number) => d * p[i]! + (d / x) * order + (x / 2) * p[i]! * rate;
  const best = (i: number) => {
    let x = 1;
    while (cost(x + 1, i) < cost(x, i)) x++;
    return x;
  };
  const quantities = p.map((_, i) => best(i));
  const at = quantities.findIndex((q, i) => q >= from[i]! && q < (from[i + 1] ?? Infinity));
  const [first, last] = [cost(quantities[at]!, at), cost(from[2]!, 2)];
  return agrees(s, { low: quantities[2]!, own: quantities[at]!, first, last, gap: Math.abs(first - last) });
}

export const pricesUnit = unitsFor('T30')(2, 'A price list with three prices', 'Economic lots at each price, the lots that are possible, their yearly cost, and a limit of time', { build, verify });
