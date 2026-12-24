/** A84.d3: cost of an imported lot, then the closing stock by both cost formulas, and the profit that each gives. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { given, grab, money, pickCompany, statement, working } from './company.kit';
import { agrees, clean, figure, inr, num, step, unitsFor } from './kit';

const P = { duty: 'Import duty, not refundable', gst: 'GST, with full input tax credit', freight: 'Freight and insurance inwards', fine: 'Penalty for clearing the goods late', store: 'Rent of the showroom store' } as const;

function build(rng: Rng): DeskSheet | null {
  const who = pickCompany(rng);
  const open = 100 * rng.int(4, 10);
  const [n1, n2] = [100 * rng.int(8, 18), 100 * rng.int(6, 15)];
  const c0 = rng.int(180, 320);
  const c1 = c0 + rng.int(8, 30);
  const list = 20 * rng.int(11, 18);
  const d = rng.pick([5, 10]);
  const net = n2 * list * (1 - d / 100);
  const duty = n2 * rng.int(12, 25);
  const freight = n2 * rng.int(6, 15);
  const c2 = (net + duty + freight) / n2;
  const all = open + n1 + n2;
  const value = open * c0 + n1 * c1 + n2 * c2;
  const average = value / all;
  const left = 100 * rng.int(n2 / 100 + 2, n2 / 100 + Math.floor(n1 / 100) - 2);
  const sold = all - left;
  const price = 10 * Math.ceil((c2 * rng.pick([1.25, 1.35, 1.45])) / 10);
  const fifo = n2 * c2 + (left - n2) * c1;
  const wavg = left * average;
  const profit = (stock: number) => sold * price - (value - stock);
  const fine = 1000 * rng.int(4, 12);
  if (!clean(net, c2, average, fifo, wavg) || c2 <= c1 || average === c1) return null;
  return {
    prompt: {
      text: `${who} deals in one kind of water heater. On 1 February 2027 it held ${num(open)} heaters at ${inr(c0)} each. On 10 February it bought ${num(n1)} at ${inr(c1)} each. On 5 March it imported ${num(n2)} at a list price of ${inr(list)} each, less a trade discount of ${d}%, with the costs shown below. It sold ${num(sold)} heaters at ${inr(price)} each between 10 and 31 March.\n\n(a) Find the cost of one imported heater.\n(b) Find the closing stock on 31 March 2027 by first-in, first-out and by the weighted average for the two months.\n(c) Find the gross profit under each formula.`,
      tables: [given([[P.duty, duty], [P.gst, Math.round((net + duty) * 0.18)], [P.freight, freight], [P.fine, fine], [P.store, 1000 * rng.int(5, 15)]], ['Costs of the imported lot', '₹'])],
    },
    conventions: ['Net realisable value is above cost. The average is worked once for the two months, opening stock included.', 'Leave the penalty and the rent out of gross profit.'],
    checkpoints: [
      money('c2', '(a) Cost of one imported heater', c2, 'Price after discount, duty and freight. Two of the sums are expenses, and one is a tax credit.'),
      money('fifo', '(b) Closing stock, first-in, first-out', fifo, 'The latest heaters are left: the imported ones, then those of February.', (o) => n2 * (o.c2 ?? 0) + (left - n2) * c1),
      money('average', '(b) Weighted average cost of a heater', average, 'Total cost divided by all heaters on hand in the two months.', (o) => (open * c0 + n1 * c1 + n2 * (o.c2 ?? 0)) / all),
      money('wavg', '(b) Closing stock, weighted average', wavg, 'Heaters left at the average cost.', (o) => left * (o.average ?? 0)),
      money('p1', '(c) Gross profit, first-in, first-out', profit(fifo), 'Sales less cost of goods sold.', (o) => sold * price - (open * c0 + n1 * c1 + n2 * (o.c2 ?? 0)) + (o.fifo ?? 0)),
      money('p2', '(c) Gross profit, weighted average', profit(wavg), 'Sales less cost of goods sold.', (o) => sold * price - (open * c0 + n1 * c1 + n2 * (o.c2 ?? 0)) + (o.wavg ?? 0)),
    ],
    answer: [
      {
        text: '**(a) Cost of the imported lot**',
        tables: [
          statement(`${num(n2)} heaters`, [
            [`List price ${num(n2)} × ${num(list)}`, n2 * list],
            [`Less: Trade discount, ${d}%`, -(n2 * list - net)],
            ['Import duty', duty],
            ['Freight and insurance inwards', freight],
            ['**Cost of the lot**', net + duty + freight],
            [`**Cost of one: ${num(net + duty + freight)} ÷ ${num(n2)}**`, c2],
          ]),
        ],
      },
      { text: 'GST is recovered as a credit. The penalty is an abnormal cost, and the showroom store is a cost of selling, so both are expenses of the period.' },
      {
        text: `**(b) Closing stock**\nHeaters left: ${num(open)} + ${num(n1)} + ${num(n2)} − ${num(sold)} = ${num(left)}.\nFirst-in, first-out: ${num(n2)} × ${num(c2)} + ${num(left - n2)} × ${num(c1)} = **${inr(fifo)}**.\nWeighted average: ${num(value)} ÷ ${num(all)} = ${inr(average)}, and ${num(left)} × ${num(average)} = **${inr(wavg)}**.`,
        tables: [working('Heaters on hand in the two months', ['Lot', 'Number', 'Cost of one ₹', '₹'], [['1 February: opening', open, c0, open * c0], ['10 February: bought', n1, c1, n1 * c1], ['5 March: imported', n2, c2, n2 * c2], ['**Total**', all, '—', value]])],
      },
      {
        text: '**(c) Gross profit**',
        tables: [
          statement('Gross profit for February and March 2027', [
            [`Sales ${num(sold)} × ${num(price)}`, sold * price, sold * price],
            ['Opening stock and purchases', value, value],
            ['Less: Closing stock', -fifo, -wavg],
            ['Cost of goods sold', value - fifo, value - wavg],
            ['**Gross profit**', profit(fifo), profit(wavg)],
          ], ['First-in, first-out ₹', 'Weighted average ₹']),
        ],
      },
    ],
    guide: [
      step(1, 'Trade discount deducted, and duty and freight added'),
      step(1, 'GST, penalty and rent of the store left out, with a reason'),
      step(0.5, `Cost of one imported heater: ${inr(c2)}`),
      step(0.5, `${num(left)} heaters left`),
      step(1, `First-in, first-out: ${inr(fifo)}`),
      step(1, `Weighted average of ${inr(average)}, and stock of ${inr(wavg)}`),
      step(1, `Gross profit of ${inr(profit(fifo))} under first-in, first-out`),
      step(1, `Gross profit of ${inr(profit(wavg))} under the weighted average`),
    ],
    watch: [
      'With first-in, first-out, count the closing stock back from the last purchase.',
      'Weight each price by the number bought. The plain average of three prices is wrong.',
      'Prices were rising, so first-in, first-out gives the higher stock and the higher profit. Use this as a check.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const g = (re: RegExp) => grab(s, re);
  const [open, c0, n1, c1] = [g(/held ([\d,]+)/), g(/heaters at ₹ ([\d,]+)/), g(/bought ([\d,]+)/), g(/bought [\d,]+ at ₹ ([\d,]+)/)];
  const [n2, list, d, sold, price] = [g(/imported ([\d,]+)/), g(/list price of ₹ ([\d,]+)/), g(/discount of (\d+)%/), g(/sold ([\d,]+)/), g(/sold [\d,]+ heaters at ₹ ([\d,]+)/)];
  const lot = (n2 * list * (100 - d)) / 100 + figure(s, P.duty) + figure(s, P.freight);
  // The cost of the heaters sold, oldest first.
  const fromLast = sold - open;
  const goneFifo = open * c0 + fromLast * c1;
  const value = open * c0 + n1 * c1 + lot;
  const average = value / (open + n1 + n2);
  return fromLast > 0 && fromLast < n1 && agrees(s, { c2: lot / n2, fifo: value - goneFifo, average, wavg: value - sold * average, p1: sold * price - goneFifo, p2: sold * (price - average) });
}

export const purchaseUnit = unitsFor('A84')(3, 'An imported lot, and both cost formulas', 'Cost of purchase, closing stock and gross profit under two formulas', { build, verify });
