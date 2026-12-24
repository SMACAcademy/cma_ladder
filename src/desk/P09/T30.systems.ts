/** T30.d1, a whole question: the same goods under a reorder point and under a review on set days. Lot, levels, average stock, cost, an order at a review, and the choice. */
import type { Rng } from '@/generators/rng';
import { pickDealer, whole } from '@/generators/T/T30.shared';
import { cover } from '@/engine/operations/stockpoints';
import type { DeskSheet } from '../types';
import { count, dec, drawUntil, grab, rupeeCheck, unitCheck } from './T02.kit';
import { agrees, inr, step, unitsFor } from './kit';

/** z for the chance, and the steps of the daily deviation with which each safety stock is whole. */
const LEVELS = [{ chance: 95, z: 1.65, by: 20 }, { chance: 95, z: 1.64, by: 25 }, { chance: 98, z: 2.05, by: 20 }, { chance: 90, z: 1.28, by: 25 }] as const;
const TIMES = [[4, 16], [4, 25], [9, 25], [9, 36], [16, 36]] as const;

function build(rng: Rng): DeskSheet | null {
  const m = pickDealer(rng);
  const cheaper = rng.bool();
  const got = drawUntil(() => {
    const [s, [lead, both], days] = [rng.pick(LEVELS), rng.pick(TIMES), rng.pick([250, 300, 360])];
    const sd = s.by * rng.int(1, 2);
    const mean = 10 * rng.int(Math.ceil((3 * sd) / 10), 30);
    const [T, hold] = [both - lead, rng.int(3, 40)];
    const [lot, demand] = [mean * T, mean * days];
    const setUp = (lot * lot * hold) / (2 * demand);
    const point = cover({ mean, sd }, lead, s.z, true);
    const fill = cover({ mean, sd }, both, s.z, true);
    const late = 10 * rng.int(4, 12);
    const order = Math.round((lot * rng.pick([0.6, 0.7, 0.8, 0.9])) / 10) * 10 + (fill.level % 10);
    // Until today, an order went out at the reorder point: stock and goods on their way cannot be below it.
    const inHand = fill.level - order - late;
    const extra = fill.safety - point.safety;
    const watch = Math.round((extra * hold * (cheaper ? rng.pick([1.4, 1.7, 2]) : rng.pick([0.4, 0.55, 0.7]))) / 100) * 100;
    const fit = whole(setUp / 5, demand / lot * setUp, (lot * hold) / 2) && setUp >= 100 && setUp <= 5000 && lot > point.level && inHand + late >= point.level && inHand <= lot + point.safety && watch >= 300 && Math.abs(watch - extra * hold) > 100;
    return fit ? { s, lead, T, days, sd, mean, hold, lot, demand, setUp: Math.round(setUp), point, fill, late, order, inHand, extra, watch } : null;
  });
  if (!got) return null;
  const { s, lead, T, days, sd, mean, hold, lot, demand, setUp, point, fill, late, order, inHand, extra, watch } = got;
  const both = T + lead;
  const average = lot / 2 + point.safety;
  const [ordering, stock] = [Math.round((demand / lot) * setUp), average * hold];
  const more = extra * hold;
  const gain = Math.abs(watch - more);
  return {
    prompt: {
      text: `${m.firm} sells ${mean} ${m.goods} a day on average, on ${days} days a year. The standard deviation of the sales of a day is ${sd}. An order costs ${inr(setUp)}, and the goods arrive ${lead} days later. Holding a unit in stock costs ${inr(hold)} a year. In ${s.chance}% of all waits, the stock should be enough.\n\nToday, the stock is watched all the time, and the economic order quantity is ordered whenever the stock falls to the reorder point.\n\n(a) Find the economic order quantity and the days between two orders.\n(b) Find the safety stock and the reorder point.\n(c) Find the average stock, how often it is turned over in a year, and the yearly cost of orders and stock.\n(d) It is proposed to look at the stock only every ${T} days and to order then. At the first look, ${count(inHand)} units are in the store, and ${late} units of the last delivery are still on their way. How many should be ordered for the same chance of ${s.chance}%?\n(e) How much more safety stock does the new way need, and what does it cost in a year? Without the constant watching, ${inr(watch)} a year would be saved. Should the firm change? Name one more point that speaks for each way.`,
    },
    conventions: [
      `Normal curve, one side: z = ${s.z} for ${s.chance}%.`,
      'The sales of one day do not depend on those of another. Lead times are fixed. All days in the question are selling days.',
      'The safety stock is not used in an average cycle.',
    ],
    checkpoints: [
      unitCheck('lot', 'Economic order quantity', lot, 'Root of 2 × yearly sales × cost of an order ÷ holding cost of a unit.'),
      unitCheck('point', 'Reorder point', point.level, `Average sales of ${lead} days + z × deviation of ${lead} days.`),
      unitCheck('average', 'Average stock today', average, 'Half of a lot, and the whole safety stock.', (o) => (o.lot ?? 0) / 2 + (o.point ?? 0) - mean * lead),
      unitCheck('order', 'Order at the first look', order, `The stock has to last for ${T} + ${lead} days. Take off what is there and what is on its way.`),
      unitCheck('extra', 'More safety stock with the new way', extra, `Safety stock for ${both} days less safety stock for ${lead} days.`, (o) => (o.order ?? 0) + inHand + late - mean * both - ((o.point ?? 0) - mean * lead)),
      rupeeCheck('more', 'Cost of the additional safety stock in a year', more, 'It is in the store all the time, so it counts in full.', (o) => (o.extra ?? 0) * hold),
    ],
    answer: [
      { text: `**(a) How much?**\nYearly sales: ${mean} × ${days} = ${count(demand)}.\n√(2 × ${count(demand)} × ${count(setUp)} ÷ ${hold}) = √${count(lot * lot)} = **${count(lot)} units**.\nTime between two orders on average: ${count(lot)} ÷ ${mean} = **${T} days**.` },
      { text: `**(b) When?**\nAverage sales in the lead time: ${mean} × ${lead} = ${count(point.average)}.\nStandard deviation: ${sd} × √${lead} = ${point.spread}.\nSafety stock: ${s.z} × ${point.spread} = **${point.safety} units**.\nReorder point: ${count(point.average)} + ${point.safety} = **${count(point.level)} units**.` },
      {
        text: `**(c) Stock and its cost**\nAverage stock: ${count(lot)} ÷ 2 + ${point.safety} = **${count(average)} units**. Turnover: ${count(demand)} ÷ ${count(average)} = **${dec(demand / average, 1)} times** a year.`,
        tables: [
          {
            caption: 'Cost of a year today',
            head: ['Item', 'Working', 'Amount (₹)'],
            rows: [
              ['Orders', `${count(demand)} ÷ ${count(lot)} × ${count(setUp)}`, count(ordering)],
              ['Cycle stock', `${count(lot / 2)} × ${hold}`, count((lot / 2) * hold)],
              ['Safety stock', `${point.safety} × ${hold}`, count(point.safety * hold)],
              ['**Together**', '', `**${count(ordering + stock)}**`],
            ],
          },
        ],
      },
      { text: `**(d) Order at the first look**\nWhat is ordered at the next look arrives only after ${T} + ${lead} = ${both} days. Until then, the stock has to last.\nAverage sales: ${mean} × ${both} = ${count(fill.average)}. Safety stock: ${s.z} × ${sd} × √${both} = ${fill.safety}. Level to fill up to: ${count(fill.level)}.\nOrder: ${count(fill.level)} − ${count(inHand)} in the store − ${late} on the way = **${count(order)} units**.` },
      { text: `**(e) Should the firm change?**\nMore safety stock: ${fill.safety} − ${point.safety} = **${extra} units**. At ${inr(hold)}, this costs **${inr(more)}** a year. The number of orders and the cycle stock stay the same on average, as ${T} days lie between two orders in both cases.\nThe firm would save ${inr(watch)} for watching. So the change ${cheaper ? `**pays**: it leaves ${inr(gain)} a year` : `**does not pay**: it would cost ${inr(gain)} a year more than it saves`}.\n- For the new way: other goods of the same supplier can be ordered on the same day.\n- For the present way: a sudden rise in sales is noticed at once, and not only at the next look.` },
    ],
    guide: [
      step(1, `Economic order quantity of ${count(lot)}, every ${T} days`),
      step(1, `Safety stock of ${point.safety}, reorder point of ${count(point.level)}`),
      step(1, `Average stock of ${count(average)}, turned over ${dec(demand / average, 1)} times`),
      step(1, `Orders and stock together: ₹ ${count(ordering + stock)}`),
      step(1, `Order of ${count(order)}, for ${both} days`),
      step(1, `${extra} units more safety stock, at ${inr(more)} a year`),
      step(1, `Decision ${cheaper ? 'for' : 'against'} the change, with one more point for each way`),
    ],
    watch: [
      `Multiply the deviation of a day by the root of the days: √${lead} for the reorder point, √${both} for the review.`,
      'The safety stock counts in full for the average stock. Only the lot is halved.',
      'At a review, goods on their way come off the order as well.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const [mean, days, sd, setUp, lead, hold, T, hand, late] = [/sells (\d+)/, /on (\d+) days a year/, /of a day is (\d+)/, /order costs ₹ ([\d,]+)/, /arrive (\d+) days/, /stock costs ₹ (\d+)/, /every (\d+) days/, /look, ([\d,]+) units/, /store, and (\d+) units/].map((r) => grab(s, r)) as [number, number, number, number, number, number, number, number, number];
  const z = Number(/z = ([\d.]+)/.exec(s.conventions[0] ?? '')?.[1]);
  const cost = (x: number) => ((mean * days) / x) * setUp + (x / 2) * hold;
  let lot = 1;
  while (cost(lot + 1) < cost(lot)) lot++;
  const safety = (d: number) => Math.round(z * Math.sqrt(d * sd * sd));
  const extra = safety(T + lead) - safety(lead);
  return agrees(s, { lot, point: mean * lead + safety(lead), average: lot / 2 + safety(lead), order: mean * (T + lead) + safety(T + lead) - hand - late, extra, more: extra * hold });
}

export const systemsUnit = unitsFor('T30')(1, 'Watch the stock, or look at it on set days?', 'Lot, reorder point, average stock and cost, an order at a review, and which way is cheaper', { build, verify });
