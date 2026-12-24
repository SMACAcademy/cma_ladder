/** C07.d2: the economic lot against a supplier's offer of a discount on bigger lots. */
import { toDecimals } from '@/engine/math/round';
import { eoq, planCost } from '@/engine/costing/material';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { agrees, pickFirm, clean, figure, inr, num, step, unitsFor } from './kit';

const unitOf = unitsFor('C07');
const PARTS = ['drums', 'nozzles', 'filter plates', 'printed cartons', 'pump motors', 'glass bottles', 'steel caps', 'pressure gauges'] as const;

interface Buy {
  lot: number;
  orders: number;
  price: number;
  rate: number;
  perOrder: number;
}
const BUYS: Buy[] = [];
for (let lot = 200; lot <= 1500; lot += 50)
  for (const orders of [12, 16, 20, 24, 30, 40])
    for (const price of [50, 60, 80, 100, 120, 150, 200, 250])
      for (const rate of [10, 12, 15, 20]) {
        const perOrder = (lot * price * rate) / 100 / (2 * orders);
        if (perOrder % 5 === 0 && perOrder >= 50 && perOrder <= 900) BUYS.push({ lot, orders, price, rate, perOrder });
      }

function build(rng: Rng): DeskSheet | null {
  const b = rng.pick(BUYS);
  const demand = b.lot * b.orders;
  const offerOrders = rng.pick([2, 3, 4].filter((k) => b.orders % k === 0));
  const offerLot = demand / offerOrders;
  const pct = rng.pick([1, 2, 3, 4, 5]);
  const net = (b.price * (100 - pct)) / 100;
  const carry = (b.price * b.rate) / 100;
  const lot = eoq(demand, b.perOrder, carry);
  const at = planCost({ demand, lot, perOrder: b.perOrder, price: b.price, carryPct: b.rate });
  const raw = planCost({ demand, lot: offerLot, perOrder: b.perOrder, price: net, carryPct: b.rate });
  if (!clean(raw.purchase, raw.ordering, raw.carrying)) return null;
  const [purchase, ordering, carrying] = [raw.purchase, raw.ordering, raw.carrying].map(Math.round) as [number, number, number];
  const offer = { purchase, ordering, carrying, total: purchase + ordering + carrying };
  const gain = at.total - offer.total;
  const difference = Math.abs(gain);
  if (!clean(lot, at.total, at.carrying, difference) || difference < 500) return null;
  // Most offers drawn are worth taking; some are passed over so that both kinds of advice come up.
  if (gain > 0 && rng.next() < 0.5) return null;
  const accept = gain > 0;
  const [firm, part] = [pickFirm(rng), rng.pick(PARTS)];
  const price2 = net % 1 === 0 ? inr(net) : `₹ ${toDecimals(net, 2)}`;
  const time = 12 / offerOrders;

  return {
    prompt: {
      text: `${firm} buys ${part} at an even pace through the year. A supplier now offers a discount of ${pct}% on the price if the year’s need is taken in ${offerOrders} equal lots.\n\n(a) Find the economic order quantity and the number of orders a year.\n(b) Compare the total yearly cost of buying in economic lots with that of taking the offer.\n(c) Advise the firm, and name one point other than cost that it should consider.`,
      tables: [
        {
          head: ['Particulars', 'Details'],
          rows: [
            ['Yearly need', `${num(demand)} units`],
            ['List price of a unit', inr(b.price)],
            ['Cost of placing one order', inr(b.perOrder)],
            ['Carrying cost', `${b.rate}% a year on the value of average stock`],
          ],
        },
      ],
    },
    conventions: [
      'No safety stock is held, so the average stock is half a lot.',
      'Carrying cost is worked on the price really paid.',
    ],
    checkpoints: [
      { id: 'eoq', label: 'Economic order quantity', unit: 'units', value: lot, tolerance: 1, look: `Carrying cost of one unit is ${b.rate}% of ${inr(b.price)}. Check the 2 in the formula.` },
      { id: 'orders', label: 'Orders a year with economic lots', unit: 'plain', value: at.orders, tolerance: 0, look: 'Yearly need ÷ economic order quantity.', fromOwn: (own) => demand / (own.eoq ?? NaN) },
      {
        id: 'costs', label: 'Ordering and carrying cost with economic lots', unit: 'rupees', value: at.ordering + at.carrying, tolerance: 2,
        look: 'Orders × cost per order, plus half a lot × price × carrying rate.',
        fromOwn: (own) => (own.orders ?? 0) * b.perOrder + ((own.eoq ?? 0) / 2) * carry,
      },
      { id: 'economic', label: 'Total yearly cost with economic lots', unit: 'rupees', value: at.total, tolerance: 2, look: 'Add the purchase cost at the list price.', fromOwn: (own) => demand * b.price + (own.costs ?? 0) },
      {
        id: 'offer', label: 'Total yearly cost with the offer', unit: 'rupees', value: offer.total, tolerance: 2,
        look: `Purchase at the net price, ${offerOrders} orders, and carrying cost on half of ${num(offerLot)} units at the net price.`,
      },
      { id: 'difference', label: 'Difference between the two plans', unit: 'rupees', value: difference, tolerance: 4, look: 'Take the smaller total from the larger.', fromOwn: (own) => Math.abs((own.economic ?? 0) - (own.offer ?? 0)) },
    ],
    answer: [
      {
        text: [
          '**(a) Economic order quantity**',
          `Carrying cost of one unit for a year: ${b.rate}% of ${inr(b.price)} = ${inr(carry)}.`,
          `Economic order quantity = √(2 × ${num(demand)} × ${num(b.perOrder)} ÷ ${num(carry)}) = √${num(lot * lot)} = **${num(lot)} units**.`,
          `Orders a year = ${num(demand)} ÷ ${num(lot)} = **${at.orders}**.`,
        ].join('\n'),
      },
      {
        text: `**(b) Comparative statement of yearly cost**\nThe offer means lots of ${num(demand)} ÷ ${offerOrders} = ${num(offerLot)} units at ${inr(b.price)} less ${pct}% = ${price2}.`,
        tables: [
          {
            head: ['Particulars', `Lots of ${num(lot)}`, '₹', `Lots of ${num(offerLot)}`, '₹'],
            rows: [
              ['Purchase cost', `${num(demand)} × ${inr(b.price)}`, num(at.purchase), `${num(demand)} × ${price2}`, num(offer.purchase)],
              ['Ordering cost', `${at.orders} × ${inr(b.perOrder)}`, num(at.ordering), `${offerOrders} × ${inr(b.perOrder)}`, num(offer.ordering)],
              ['Carrying cost', `${num(lot)} ÷ 2 × ${inr(b.price)} × ${b.rate}%`, num(at.carrying), `${num(offerLot)} ÷ 2 × ${price2} × ${b.rate}%`, num(offer.carrying)],
              ['**Total**', '', `**${num(at.total)}**`, '', `**${num(offer.total)}**`],
            ],
          },
        ],
      },
      {
        text: `Ordering and carrying cost with economic lots come to ${inr(at.ordering + at.carrying)}.\n\n**(c) Advice**\n${
          accept
            ? `Taking the offer costs ${inr(difference)} a year less, so on cost it should be **accepted**.`
            : `Taking the offer costs ${inr(difference)} a year more, so on cost it should be **refused**.`
        } Each lot would last ${time} months. Before deciding, the firm should also ask whether it has the space and the money for lots of ${num(offerLot)} units and whether the goods would spoil or go out of date.`,
      },
    ],
    guide: [
      step(0.5, `Carrying cost of one unit, ${inr(carry)} a year`),
      step(1, `Economic order quantity of ${num(lot)} units, with the formula`),
      step(0.5, `${at.orders} orders a year`),
      step(1, `Ordering cost of ${inr(at.ordering)} and carrying cost of ${inr(at.carrying)} with economic lots`),
      step(0.5, `Total of ${inr(at.total)}, with the purchase cost at the list price included`),
      step(0.5, `Lot of ${num(offerLot)} units and net price of ${price2} under the offer`),
      step(1, `Purchase cost of ${inr(offer.purchase)} and ordering cost of ${inr(offer.ordering)} under the offer`),
      step(0.5, `Carrying cost of ${inr(offer.carrying)}, on half the lot at the net price`),
      step(0.5, `Total under the offer of ${inr(offer.total)}`),
      step(0.5, `Clear advice to ${accept ? 'accept' : 'refuse'}, with the difference of ${inr(difference)}`),
      step(0.5, 'One sound point other than cost, such as space, money tied up or goods going out of date'),
    ],
    watch: [
      'Put the **purchase cost** in both columns. With a discount it is the largest difference.',
      'Average stock is **half** a lot in both plans.',
      'Finish with a sentence of advice. A table without a decision loses marks.',
    ],
  };
}

/** Adds up a year of buying in lots of one size, straight from the printed question. */
function verify(s: DeskSheet): boolean {
  const [need, price, perOrder, rate] = ['Yearly need', 'List price of a unit', 'Cost of placing one order', 'Carrying cost'].map((x) => figure(s, x)) as [number, number, number, number];
  const pct = Number(/discount of (\d+)%/.exec(s.prompt.text)?.[1]);
  const lots = Number(/taken in (\d+) equal/.exec(s.prompt.text)?.[1]);
  const eoqSquared = (200 * need * perOrder) / (price * rate);
  const size = Math.sqrt(eoqSquared);
  // At the economic lot the two costs are equal, so either one doubled is their sum.
  const costs = (2 * need * perOrder) / size;
  const paid = price - (price * pct) / 100;
  const offer = need * paid + lots * perOrder + ((need / lots) * paid * rate) / 200;
  const economic = need * price + costs;
  const said = s.answer.some((p) => p.text.includes(economic > offer ? '**accepted**' : '**refused**'));
  return said && agrees(s, { eoq: size, orders: need / size, costs, economic, offer, difference: Math.abs(economic - offer) });
}

export const discountUnit = unitOf(2, 'Economic order quantity and a quantity discount', 'A cost comparison of two buying plans, with advice', { build, verify });
