/** K23.d2: three ways to buy one part: monthly lots, daily deliveries at a higher price, or daily deliveries from a cheap supplier with faults. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { agrees, allText, at, grab, inr, num, patient, pickFirm, rate, rupeeCheck, statement, step, unitsFor } from './K21.kit';

const GOODS = ['door handles', 'small motors', 'lamp screens', 'steel springs', 'plastic tanks', 'glass lids'] as const;

function build(rng: Rng): DeskSheet | null {
  const g = rng.pick(GOODS);
  const D = rng.step(12_000, 48_000, 2400);
  const [n0, n1] = [12, 240];
  const [lot0, lot1] = [D / n0, D / n1];
  const price = rng.step(60, 240, 5);
  const [up, down] = [rng.pick([0.5, 1, 1.5, 2, 2.5]), rng.step(3, 12, 1)];
  const hold = rng.step(12, 60, 2);
  const [order, call] = [rng.step(1500, 5000, 500), rng.step(60, 240, 20)];
  const spare = rng.step(200, 800, 100);
  const look = rng.pick([0.5, 1, 1.5, 2]);
  const [back, each] = [rng.pick([1, 2, 3]), rng.step(80, 300, 20)];
  const [late, stop] = [rng.int(3, 10), rng.step(4000, 16_000, 1000)];
  const stock0 = lot0 / 2 + spare;
  const [holdM, holdD] = [stock0 * hold, (lot1 / 2) * hold];
  const [faults, stops] = [((D * back) / 100) * each, late * stop];
  const total = [
    D * price + n0 * order + holdM,
    D * (price + up) + n1 * call + holdD,
    D * (price - down) + n1 * call + holdD + D * look + faults + stops,
  ] as const;
  const sorted = [...total].sort((x, y) => x - y) as [number, number, number];
  const best = total.indexOf(sorted[0]);
  if ([lot1 / 2, stock0, ...total].some((x) => !Number.isInteger(x)) || sorted[1] - sorted[0] < 6000 || sorted[2] - sorted[0] > 0.15 * sorted[0]) return null;
  const gap = sorted[1] - sorted[0];
  const names = ['monthly lots from Anand Parts', 'daily deliveries from Anand Parts', 'daily deliveries from Bhavya Traders'] as const;
  const second = names[total.indexOf(sorted[1])] as string;
  const perUnit = Math.floor((gap / D) * 100) / 100;
  if (perUnit < 0.05) return null;

  return {
    prompt: {
      text: `${pickFirm(rng)} needs ${num(D)} ${g} a year, at an even rate. It buys them from Anand Parts in ${n0} equal lots at ${inr(price)} each. The lots are often some days late, so the firm holds ${num(spare)} in reserve all the time. There are two new offers:\n\n- **Anand Parts** would also bring them on each of ${n1} working days, for ${rate(up)} more each. It has given a guarantee: no fault, and no late load.\n- **Bhavya Traders** would bring them daily too, for ${inr(down)} less each than today. The ${g} would have to be inspected at ${rate(look)} each. ${back}% would still come back from customers, at a cost of ${inr(each)} for each. About ${late} loads a year would be late, and each would stop the line at a cost of ${inr(stop)}.\n\nThe other costs are in the table. The purchase head says: “We are here to buy at the lowest price.”\n\n(a) Work out the yearly cost of each way of buying.\n(b) Which way is best, and by how much is it better than the next one? State this for each piece too.\n(c) Reply to the purchase head, and name two points without a figure that matter for the choice.`,
      tables: [
        {
          head: ['Cost', 'Rate'],
          rows: [
            ['Order and receipt of a monthly lot', inr(order)],
            ['Call and receipt of a daily load', inr(call)],
            ['To hold one piece in stock for a year', inr(hold)],
          ],
        },
      ],
    },
    conventions: ['Average stock is half a lot and the reserve. With daily loads there is no reserve. The whole need is bought in one way. Pieces that come back are repaired, not bought again.'],
    checkpoints: [
      rupeeCheck('holdM', 'Monthly lots: cost of holding stock', holdM, 'Half a lot and the reserve, times the rate for a year.'),
      rupeeCheck('monthly', 'Monthly lots: whole yearly cost', total[0], 'Price, orders and holding.', (own) => D * price + n0 * order + (own.holdM ?? 0)),
      rupeeCheck('daily', 'Anand Parts, daily: whole yearly cost', total[1], 'The higher price is paid on every piece. Half a daily load lies in stock.'),
      rupeeCheck('cheap', 'Bhavya Traders: whole yearly cost', total[2], 'Add inspection, returns and stops to price, calls and holding.'),
      rupeeCheck('gap', 'Yearly lead of the best way over the next one', gap, 'Compare the lowest cost with the second lowest.', (own) => {
        const [x = 0, y = 0] = [own.monthly ?? 0, own.daily ?? 0, own.cheap ?? 0].sort((p, q) => p - q);
        return y - x;
      }),
    ],
    answer: [
      {
        text: '**(a) Yearly cost of each way**',
        tables: [
          statement('Yearly cost (₹)', ['Anand, monthly', 'Anand, daily', 'Bhavya, daily'], [
            [`${num(D)} pieces at ${inr(price)}, ${rate(price + up)} and ${inr(price - down)}`, D * price, D * (price + up), D * (price - down)],
            [`Orders: ${n0} × ${inr(order)}, or ${n1} × ${inr(call)}`, n0 * order, n1 * call, n1 * call],
            [`Holding: ${num(stock0)} or ${num(lot1 / 2)} pieces × ${inr(hold)}`, holdM, holdD, holdD],
            [`Inspection: ${num(D)} × ${rate(look)}`, 0, 0, D * look],
            [`Returns: ${num((D * back) / 100)} × ${inr(each)}`, 0, 0, faults],
            [`Stops: ${late} × ${inr(stop)}`, 0, 0, stops],
            ['**Yearly cost**', ...total],
          ]),
        ],
      },
      { text: `**(b) The best way**\nBest are **${names[best]}**. They cost ${inr(gap)} a year less than ${second}. This is ${inr(gap)} ÷ ${num(D)} = about ${rate(perUnit)} for each piece.` },
      {
        text: [
          '**(c) Reply to the purchase head**',
          best === 2
            ? `1. Bhavya Traders have the lowest price, and here they are also the cheapest in all. But the lead is not ${inr(down)} a piece: inspection, returns and stops take ${inr(D * look + faults + stops)} a year away. The office should buy at the lowest **whole** cost.`
            : `1. The lowest price is not the lowest cost. Bhavya Traders save ${inr(D * down)} on the price of today, but bring ${inr(D * look + faults + stops)} for inspection, returns and stops. The office should buy at the lowest **whole** cost.`,
          best === 0
            ? `2. Daily loads from Anand Parts would save ${inr(holdM - holdD)} of holding cost. But the higher price takes ${inr(D * up)}, and the calls cost ${inr(Math.abs(n1 * call - n0 * order))} ${n1 * call > n0 * order ? 'more' : 'less'} than the orders of today. The firm should ask for a lower price for daily loads.${second === names[1] ? ` If it falls by ${rate(perUnit + 0.01)} a piece, that offer is ahead of the monthly lots.` : ''}`
            : best === 1
              ? `2. Anand Parts take ${rate(up)} more for each piece. This is ${inr(D * up)} a year. The firm saves ${inr(holdM - holdD)} of holding cost, as the reserve and the large lots end, and the calls cost ${inr(Math.abs(n1 * call - n0 * order))} ${n1 * call > n0 * order ? 'more' : 'less'} than the orders of today.`
              : `2. The lead is ${rate(perUnit)} for each piece. If the price rises by ${rate(perUnit + 0.01)}, or if there ${gap < stop ? 'is 1 more stop' : `are ${num(Math.floor(gap / stop) + 1)} more stops`} a year, another way is better. So price and dates should be fixed in a contract.`,
          '3. Points without a figure: what returned goods do to the name of the firm, whether the supplier can keep its promise for years, and how much the firm would depend on one source.',
          '4. For the works, a trial of three months with records of faults and late loads should come before a contract for a year.',
        ].join('\n'),
      },
    ],
    guide: [
      step(1, `Monthly: average stock ${num(stock0)}, holding ${inr(holdM)}`),
      step(1, `Anand Parts, monthly: ${inr(total[0])}`),
      step(1, `Anand Parts, daily: ${inr(total[1])}`),
      step(1, `Bhavya Traders: ${inr(D * look + faults + stops)} for inspection, returns and stops`),
      step(1, `Bhavya Traders: ${inr(total[2])} in all`),
      step(1, `Best: ${names[best]}, ahead by ${inr(gap)}`),
      step(1, 'Reply on price and whole cost, with two points without a figure'),
    ],
    watch: [
      'A rise in price is paid on each piece of the year.',
      'The reserve lies in stock the whole year. It is not halved.',
      'Compare whole costs, not the savings of one line.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const D = grab(s, /needs ([\d,]+) /);
  const [order, call, hold] = [at(s, 0, 0, 1), at(s, 0, 1, 1), at(s, 0, 2, 1)];
  const [n0, price, spare, n1] = [grab(s, /in (\d+) equal lots/), grab(s, /equal lots at ₹ ([\d,]+) each/), grab(s, /holds ([\d,]+) in reserve/), grab(s, /each of (\d+) working days/)];
  const [up, down, look] = [grab(s, /for ₹ ([\d.,]+) more each/), grab(s, /for ₹ ([\d,]+) less each/), grab(s, /inspected at ₹ ([\d.,]+) each/)];
  const [back, each, late, stop] = [grab(s, /each\. (\d+)% would still/), grab(s, /customers, at a cost of ₹ ([\d,]+) for/), grab(s, /About (\d+) loads/), grab(s, /line at a cost of ₹ ([\d,]+)\./)];
  // Cost of one piece in each way, times the pieces.
  const daily = (n1 * call + (D / n1 / 2) * hold) / D;
  const [m, d, c] = [price + (n0 * order + (D / n0 / 2 + spare) * hold) / D, price + up + daily, price - down + daily + look + (back / 100) * each + (late * stop) / D].map((x) => x * D) as [number, number, number];
  const sorted = [m, d, c].sort((x, y) => x - y) as [number, number, number];
  const said = /Best are \*\*([^*]+)\*\*/.exec(allText(s))?.[1] ?? '';
  const won = /monthly/.test(said) ? m : /Anand/.test(said) ? d : c;
  return Math.abs(won - sorted[0]) < 1e-3 && agrees(s, { holdM: (D / n0 / 2 + spare) * hold, monthly: m, daily: d, cheap: c, gap: sorted[1] - sorted[0] });
}

export const buyingUnit = unitsFor('K23')(2, 'The lowest price, or the lowest cost?', 'Monthly lots, daily loads at a higher price, or a cheap supplier with faults: whole yearly cost and a reply to the purchase head', { build: patient(build, 4000), verify });
