/** K24.d3: two months, three ways to cost the stock, and a manager whose bonus rests on one of them. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { agrees, at, grab, inr, num, patient, pickFirm, profitOf, rupeeCheck, statement, step, unitsFor } from './K21.kit';

const GOODS = ['fans', 'heaters', 'stoves', 'kettles', 'lamps', 'mixers'] as const;

function build(rng: Rng): DeskSheet | null {
  const g = rng.pick(GOODS);
  const usual = rng.step(4000, 9000, 500);
  const stock = rng.step(500, 1500, 100);
  const sold = usual - stock;
  const [made2, sold2] = [sold - stock, sold];
  const [price, material, vary, f] = [rng.step(300, 900, 20), rng.step(80, 300, 10), rng.step(15, 60, 5), rng.step(40, 160, 10)];
  const fixed = usual * f;
  const share = rng.pick([2, 3, 4, 5]);
  if (made2 < usual * 0.5 || made2 + stock !== sold2) return null;
  const T = sold * (price - material);
  const month = (made: number, delta: number) => {
    const t = T - made * vary - fixed;
    const m = t + delta * vary;
    return { t, m, a: m + delta * f };
  };
  const [one, two] = [month(usual, stock), month(made2, -stock)];
  if (one.t < 40_000 || two.a < 40_000 || two.t > one.a * 3) return null;
  const extra = ((one.a - one.t) * share) / 100;
  if (!Number.isInteger(extra) || !Number.isInteger((one.a * share) / 100)) return null;
  const full = material + vary + f;
  const none = month(sold, 0);

  return {
    prompt: {
      text: `${pickFirm(rng)} makes ${g}. Its factory can make ${num(usual)} a month, and this is its usual output. In April it made ${num(usual)} ${g} and sold ${num(sold)}. In May it made ${num(made2)} and again sold ${num(sold2)}. There was no stock at the start of April. The costs in the table were the same in both months.\n\nThe works manager gets a bonus of ${share}% of the month’s profit in the published accounts, which use absorption costing. The overhead rate rests on the usual output, and any overhead not charged to output goes against the profit of the month. In April the sales head had said clearly that not more than ${num(sold)} ${g} could be sold.\n\n(a) Show the profit of April and of May in throughput costing, marginal costing and absorption costing.\n(b) Explain why the profits of April differ, and compare the totals of the two months.\n(c) What did the ${num(stock)} ${g} made for the stock bring the manager in April beyond a bonus on the throughput profit? Advise the board on the bonus and on the published accounts.`,
      tables: [
        {
          head: ['Price and cost', 'Rate'],
          rows: [
            ['Price of a piece', inr(price)],
            ['Material for a piece', inr(material)],
            ['Wages and power for each piece made', inr(vary)],
            ['Fixed factory cost of a month', inr(fixed)],
          ],
        },
      ],
    },
    conventions: ['Throughput costing values stock at material, marginal costing at all variable cost, and absorption costing at full factory cost.'],
    checkpoints: [
      rupeeCheck('t1', 'April: profit in throughput costing', one.t, 'All cost of the month except material is charged at once.'),
      rupeeCheck('m1', 'April: profit in marginal costing', one.m, 'Wages and power of the stock move to May.', (own) => (own.t1 ?? 0) + stock * vary),
      rupeeCheck('a1', 'April: profit in absorption costing', one.a, 'A share of the fixed cost moves to May as well.', (own) => (own.m1 ?? 0) + stock * f),
      rupeeCheck('t2', 'May: profit in throughput costing', two.t, 'Count the pieces made in May for wages and power.'),
      rupeeCheck('a2', 'May: profit in absorption costing', two.a, 'The stock of April is used up, and its cost comes back.', (own) => (own.t2 ?? 0) - stock * (vary + f)),
      rupeeCheck('extra', 'Bonus of April beyond one on the throughput profit', extra, 'The percentage on the difference between two profits of April.', (own) => (((own.a1 ?? 0) - (own.t1 ?? 0)) * share) / 100),
    ],
    answer: [
      {
        text: '**(a) Three statements**',
        tables: [
          statement('Throughput costing (₹)', ['April', 'May'], [
            [`Sales less material: ${num(sold)} × ${inr(price - material)}`, T, T],
            [`Wages and power: ${num(usual)} and ${num(made2)} × ${inr(vary)}`, -usual * vary, -made2 * vary],
            ['Fixed factory cost', -fixed, -fixed],
            ['**Profit**', one.t, two.t],
          ]),
          statement('From there to the other two (₹)', ['April', 'May', 'Together'], [
            ['Throughput costing', one.t, two.t, one.t + two.t],
            [`Wages and power in the stock: ${num(stock)} × ${inr(vary)}`, stock * vary, -stock * vary, 0],
            ['**Marginal costing**', one.m, two.m, one.m + two.m],
            [`Fixed cost in the stock: ${num(stock)} × ${inr(f)}`, stock * f, -stock * f, 0],
            ['**Absorption costing**', one.a, two.a, one.a + two.a],
          ]),
        ],
      },
      {
        text: `**(b) Why April differs**\nSales were the same in all statements. The only difference is the value of the ${num(stock)} ${g} in stock: ${inr(material)} each in throughput costing, ${inr(material + vary)} in marginal costing and ${inr(full)} in absorption costing. What the stock carries into May is not charged in April.\nIn May the stock is sold, and the differences turn round. Over both months each way shows a ${profitOf(one.t + two.t)}. The way of costing moves profit between months. It does not make any.`,
      },
      {
        text: [
          '**(c) The bonus**',
          `1. The bonus of April was ${share}% of ${inr(one.a)}. On the throughput profit it would have been ${inr(extra)} less. No customer had paid for these ${num(stock)} ${g}. In May the bonus falls by the same sum, but a manager who goes on filling the store can put this off again and again.`,
          `2. **Base the bonus on the profit in throughput costing,** together with orders delivered on time. Then nothing can be won by output that is not sold. If April’s output had been ${num(sold)}, the throughput profit would have been ${inr(none.t)}, which is ${inr(none.t - one.t)} more than it was.`,
          '3. **Leave the published accounts as they are.** The standards ask that stock carries a fair share of factory cost. A short bridge between the two profits, like the one above, can be shown to the board each month.',
          '4. To be fair to the manager, the change should be agreed for the coming year and not for the past. The manager followed the rule that the board had made.',
        ].join('\n'),
      },
    ],
    guide: [
      step(1, `Throughput costing: April ${inr(one.t)}, May ${inr(two.t)}`),
      step(1, `Marginal costing: April ${inr(one.m)}, May ${inr(two.m)}`),
      step(1, `Absorption costing: April ${inr(one.a)}, May ${inr(two.a)}`),
      step(1, 'The difference is the cost that lies in the stock'),
      step(1, `Same total for both months: ${inr(one.t + two.t)}`),
      step(1, `Additional bonus of ${inr(extra)} for goods that were not sold`),
      step(1, 'Advice: bonus on throughput profit, published accounts unchanged, fair start of the new rule'),
    ],
    watch: [
      'Wages and power follow the pieces made, not the pieces sold.',
      'In May the overhead charged to output is less than the fixed cost, as less was made than usual.',
      'Material of unsold pieces is not charged in any of the three.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const [price, material, vary, fixed] = [0, 1, 2, 3].map((r) => at(s, 0, r, 1)) as [number, number, number, number];
  const [usual, sold, made2] = [grab(s, /In April it made ([\d,]+) /), grab(s, /and sold ([\d,]+)\. In May/), grab(s, /In May it made ([\d,]+) and/)];
  const share = grab(s, /bonus of (\d+)% of/) / 100;
  // Each statement by itself, with the value of the stock at the start and at the end of each month.
  const profits = (unit: number, rest: (made: number) => number) => {
    const end = usual - sold;
    const first = sold * price - (usual * unit - end * unit) - rest(usual);
    const second = sold * price - (end * unit + made2 * unit - (end + made2 - sold) * unit) - rest(made2);
    return [first, second] as const;
  };
  const f = fixed / usual;
  const t = profits(material, (made) => made * vary + fixed);
  const m = profits(material + vary, () => fixed);
  const a = profits(material + vary + f, (made) => fixed - made * f);
  if (Math.abs(t[0] + t[1] - a[0] - a[1]) > 1e-6 || Math.abs(t[0] + t[1] - m[0] - m[1]) > 1e-6) return false;
  return agrees(s, { t1: t[0], m1: m[0], a1: a[0], t2: t[1], a2: a[1], extra: (a[0] - t[0]) * share });
}

export const stockUnit = unitsFor('K24')(3, 'A bonus for a full store', 'Profit of two months in throughput, marginal and absorption costing, and advice on a bonus that rests on one of them', { build: patient(build, 4000), verify });
