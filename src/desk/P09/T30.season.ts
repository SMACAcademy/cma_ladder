/** T30.d3, a whole question: goods that can be bought only once. Losses of one too few and one too many, the critical ratio, average profit of each order, goodwill, and the worth of a sure forecast. */
import { toDecimals } from '@/engine/math/round';
import type { Rng } from '@/generators/rng';
import { pickPerishable, seasonCase, share, whole } from '@/generators/T/T30.shared';
import { bestPurchase, criticalRatio, expectedProfit, expectedSales } from '@/engine/operations/stockpoints';
import { table } from '@/content/rich';
import type { Checkpoint, DeskSheet } from '../types';
import { count, drawUntil, grab, printedColumn, rupeeCheck, unitCheck } from './T02.kit';
import { agrees, inr, step, unitsFor } from './kit';

const tidy = (x: number) => Math.round(x * 1e6) / 1e6;

/** All figures of this unit come out exactly, and some are small. */
const exact = (c: Checkpoint): Checkpoint => {
  const own = c.fromOwn;
  return { ...c, tolerance: 0, ...(own ? { fromOwn: (o: Readonly<Record<string, number>>) => tidy(own(o)) } : {}) };
};

function build(rng: Rng): DeskSheet | null {
  const m = pickPerishable(rng);
  const moves = rng.bool();
  const got = drawUntil(() => {
    const c = seasonCase(rng);
    if (c === null) return null;
    const { season, prices, best } = c;
    const rows = season.demand.map((q) => ({ q, sold: tidy(expectedSales(season, q)), profit: tidy(expectedProfit(season, prices, q)) }));
    const goodwill = 5 * rng.int(1, 40);
    const angry = { ...prices, sale: prices.sale + goodwill };
    const ratio = criticalRatio(angry);
    const then = bestPurchase(season, angry);
    const average = tidy(season.demand.reduce((t, d, i) => t + d * season.chance[i]!, 0));
    const fit = whole(average, ...rows.flatMap((r) => [r.sold, r.profit])) && rows.every((r) => r.profit > 0) && goodwill <= prices.sale - prices.cost && c.cumulative.every((p) => Math.abs(p - ratio) > 0.02) && (then !== best) === moves;
    return fit ? { ...c, rows, goodwill, ratio2: ratio, then, average } : null;
  });
  if (!got) return null;
  const { season: { demand, chance }, prices: { cost, sale, left }, cumulative, ratio, best, index, rows, goodwill, ratio2, then, average } = got;
  const [few, many] = [sale - cost, cost - left];
  const own = rows[index]!;
  const sure = average * few;
  const worth = sure - own.profit;
  const spare = best - own.sold;
  const pct = (x: number) => `${Number(toDecimals(100 * x, 1))}%`;
  return {
    prompt: {
      text: `${m.firm} orders ${m.goods} ${m.before}. There is time for one order only. A unit costs ${inr(cost)} and is sold for ${inr(sale)}. What is left over is sold for ${inr(left)} each ${m.after}. The table shows what the demand may be, from the experience of many years.\n\n(a) What does the firm lose for each unit too few, and for each unit too many?\n(b) Find the critical ratio and the best order.\n(c) Work out the average profit for each order in the table, and check the answer to (b).\n(d) The owner thinks that a customer who finds nothing also costs ${inr(goodwill)} in lost goodwill. Which order is best then?\n(e) What would it be worth at most, to know the demand for sure before ordering? Leave goodwill out.`,
      tables: [table(['Demand (units)', 'Chance'], demand.map((d, i) => [count(d), share(chance[i]!)]))],
    },
    conventions: ['Order one of the five numbers in the table.', 'Average = each case weighed with its chance.'],
    checkpoints: [
      exact(rupeeCheck('few', 'Loss for each unit too few', few, 'The profit that is missed: selling price less cost.')),
      exact(rupeeCheck('many', 'Loss for each unit too many', many, 'Cost less what the unit still brings.')),
      unitCheck('best', 'Best order', best, 'The first number whose chance of being enough reaches the critical ratio.'),
      exact(unitCheck('sold', 'Units sold on average with the best order', own.sold, 'In each case, the smaller one of demand and order.', (o) => demand.reduce((t, d, i) => t + chance[i]! * Math.min(d, o.best ?? 0), 0))),
      rupeeCheck('profit', 'Average profit of the best order', own.profit, 'Units sold × profit of a unit, less units left over × loss of a unit.', (o) => (o.sold ?? 0) * (o.few ?? 0) - ((o.best ?? 0) - (o.sold ?? 0)) * (o.many ?? 0)),
      rupeeCheck('worth', 'Most that a sure forecast is worth', worth, 'With a sure forecast, each unit asked for is sold, and nothing is left over.', (o) => average * (o.few ?? 0) - (o.profit ?? 0)),
    ],
    answer: [
      { text: `**(a) Two losses**\nOne too few: ${inr(sale)} − ${inr(cost)} = **${inr(few)}**.\nOne too many: ${inr(cost)} − ${inr(left)} = **${inr(many)}**.` },
      { text: `**(b) Critical ratio**\n${few} ÷ (${few} + ${many}) = **${share(ratio)}**. The table in (c) shows the chances added up. ${count(best)} is the first number whose chance of being enough (${share(cumulative[index]!)}) reaches this ratio. The best order is **${count(best)} units**.` },
      {
        text: `**(c) Average profit of each order**\nUnits sold: in each case the smaller one of demand and order. For ${count(best)}: ${demand.map((d, i) => `${share(chance[i]!)} × ${count(Math.min(d, best))}`).join(' + ')} = **${count(own.sold)}**.`,
        tables: [
          {
            caption: 'All five orders',
            head: ['Order', 'Chance of being enough', 'Sold on average', 'Left over', 'Average profit (₹)'],
            rows: rows.map((r, i) => {
              const cells = [count(r.q), share(cumulative[i]!), count(r.sold), count(r.q - r.sold), count(r.profit)];
              return i === index ? cells.map((x) => `**${x}**`) : cells;
            }),
          },
        ],
      },
      { text: `For ${count(best)}: ${count(own.sold)} × ${inr(few)} − ${count(spare)} × ${inr(many)} = **${inr(own.profit)}**. No other order earns more, so (b) is right.` },
      { text: `**(d) With goodwill**\nOne too few now costs ${inr(few)} + ${inr(goodwill)} = ${inr(few + goodwill)}. The ratio is ${few + goodwill} ÷ ${few + goodwill + many} = ${Number.isInteger(tidy(1000 * ratio2)) ? '' : 'about '}${pct(ratio2)}. The best order is ${then === best ? `**still ${count(best)} units**, as its chance of ${share(cumulative[index]!)} is enough for this ratio too` : `now **${count(then)} units**`}.` },
      { text: `**(e) Worth of a sure forecast**\nAverage demand: ${demand.map((d, i) => `${share(chance[i]!)} × ${count(d)}`).join(' + ')} = ${count(average)}. With a sure forecast, all these units would be sold with nothing left over: ${count(average)} × ${inr(few)} = ${inr(sure)} on average.\nThis is ${inr(sure)} − ${inr(own.profit)} = **${inr(worth)}** more than now. A forecast must not cost more than this.\nCheck: it is also the average loss of the best order. ${count(spare)} too many × ${inr(many)} + (${count(average)} − ${count(own.sold)}) too few × ${inr(few)} = ${inr(worth)}.` },
    ],
    guide: [
      step(1, `Losses of ${inr(few)} and ${inr(many)}`),
      step(1, `Critical ratio of ${share(ratio)}`),
      step(1, `Best order of ${count(best)}, by the chances added up`),
      step(1, 'Units sold and left over on average for each order'),
      step(1, `Average profits, with the highest one of ${inr(own.profit)}`),
      step(1, `Order of ${count(then)} with goodwill, by the new ratio`),
      step(1, `Worth of a sure forecast: ${inr(worth)}`),
    ],
    watch: [
      'The loss of one too few stands above the line in the ratio.',
      'If the ratio lies between two chances, take the higher number.',
      'No more than the order can be sold, even if more is asked for.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const [cost, sale, left] = [grab(s, /unit costs ₹ ([\d,]+)/), grab(s, /is sold for ₹ ([\d,]+)/), grab(s, /over is sold for ₹ ([\d,]+)/)];
  const [d, p] = [printedColumn(s, 0), printedColumn(s, 1).map((x) => x / 100)];
  const mean = (f: (x: number) => number) => d.reduce((t, x, i) => t + p[i]! * f(x), 0);
  const profit = (q: number) => mean((x) => (x >= q ? q * sale : x * sale + (q - x) * left)) - q * cost;
  const best = d.reduce((a, b) => (profit(b) > profit(a) + 1e-9 ? b : a));
  return agrees(s, {
    few: sale - cost,
    many: cost - left,
    best,
    sold: tidy(best - mean((x) => Math.max(0, best - x))),
    profit: tidy(profit(best)),
    worth: tidy(mean((x) => x * (sale - cost)) - profit(best)),
  });
}

export const seasonUnit = unitsFor('T30')(3, 'One order before the season', 'Losses of too few and too many, critical ratio, average profits, goodwill, and the worth of a sure forecast', { build, verify });
