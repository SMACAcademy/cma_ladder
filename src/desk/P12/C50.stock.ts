/** C50.d1: how much to buy when nobody knows the demand. The payoff table is built from prices, then four rules are used. */
import { averages, best, greatestRegret, stockPayoff, winner, worst } from '@/engine/costing/decisions';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { grab, rupeeCheck } from '../P08/C22.kit';
import { agrees, clean, inr, num, step, unitsFor } from './kit';

interface Goods { who: string; goods: string; box: string; rest: string }
const GOODS: readonly Goods[] = [
  { who: 'A flower stall at a new bus station', goods: 'garlands', box: 'garland', rest: 'go to a maker of incense' },
  { who: 'A fruit stand at the gate of a new park', goods: 'fruit bowls', box: 'bowl', rest: 'go to a maker of jam' },
  { who: 'A kiosk beside a new museum', goods: 'sandwiches', box: 'sandwich', rest: 'go to a hostel' },
  { who: 'A sweet maker who opens a shop in another town', goods: 'gift boxes', box: 'box', rest: 'are sold to a canteen' },
  { who: 'A caterer at a sports ground that has just opened', goods: 'lunch packs', box: 'pack', rest: 'are sold to a cattle farm' },
  { who: 'A baker who has just been allowed to sell at a school', goods: 'milk buns', box: 'bun', rest: 'go to a maker of rusks' },
];
/** Cost, price and what is left over brings: profit and loss on a piece differ, so that no two orders tie. */
const PRICES = [[30, 50, 15], [40, 60, 10], [40, 70, 15], [50, 80, 10], [60, 100, 30], [45, 70, 15], [60, 90, 40], [80, 120, 20], [50, 90, 20], [70, 100, 30]] as const;
const signed = (x: number) => (x < 0 ? `−${num(-x)}` : x === 0 ? 'Nil' : num(x));
const brackets = (x: number) => (x < 0 ? `(${num(-x)})` : x === 0 ? 'Nil' : num(x));

function buildStock(rng: Rng): DeskSheet | null {
  const g = rng.pick(GOODS);
  const [cost, price, salvage] = rng.pick(PRICES);
  const gap = rng.pick([10, 20, 40]);
  const start = gap * rng.pick([2, 3, 4, 5]);
  // With equal steps Laplace and minimax regret always agree. One wider step at an end lets them part.
  const steps = rng.next() < 0.3 ? [0, 1, 2, 3] : price - cost > cost - salvage ? [0, 2, 3, 4] : [0, 1, 2, 4];
  const d = steps.map((i) => start + i * gap);
  const t = d.map((stock) => d.map((demand) => stockPayoff({ price, cost, salvage, stock, demand })));
  const [gain, over] = [price - cost, cost - salvage];
  const [mean, miss] = [averages(t), greatestRegret(t)];
  const [careful, bold, even, regret] = [winner(worst(t)), winner(best(t)), winner(mean), winner(miss.map((x) => -x))];
  if (careful !== 0 || bold !== 3 || even < 0 || regret < 0 || regret === 0 || regret === 3) return null;
  if (!clean(gain, over, mean[even]!, miss[regret]!)) return null;
  const at = (i: number) => `${d[i]} ${g.goods}`;
  const table = (caption: string, last: string, rows: readonly (readonly number[])[], tail: readonly number[], write: (x: number) => string) => ({
    caption, head: ['Bought', ...d.map((x) => `Demand ${x}`), last], rows: rows.map((r, i) => [String(d[i]), ...r.map(write), write(tail[i]!)]),
  });
  const r = t.map((row) => row.map((x, j) => Math.max(...t.map((o) => o[j]!)) - x));
  return {
    prompt: {
      text: `${g.who} buys ${g.goods} at ${inr(cost)} each and sells them at ${inr(price)}. Those left over at the end ${g.rest} for ${inr(salvage)} each. The order must be placed before the demand is known. It will be ${d[0]}, ${d[1]}, ${d[2]} or ${d[3]} ${g.goods}, and the same four numbers can be ordered. There is no record from which probabilities could be drawn.\n\n(a) Draw up the payoff table.\n(b) How many ${g.goods} should be ordered by the maximin, the maximax, the Laplace and the minimax regret rule?\n(c) A year later there are notes of the demand on 300 days. Should the same rules still be used?`,
    },
    conventions: ['A customer who finds nothing left is simply a sale lost. No other cost arises from it.', 'Losses are shown in brackets.'],
    checkpoints: [
      rupeeCheck('gain', `Profit on each ${g.box} sold`, gain, 'Selling price less purchase price.', undefined, 0.4),
      rupeeCheck('over', `Loss on each ${g.box} left over`, over, 'Purchase price less what it still brings.', undefined, 0.4),
      rupeeCheck('floor', 'Highest of the worst payoffs', gain * d[0]!, 'The smallest order is sold out whatever happens.', (own) => (own.gain ?? 0) * d[0]!, 0.4),
      rupeeCheck('top', 'Highest payoff of the table', gain * d[3]!, 'The largest order meets the largest demand.', (own) => (own.gain ?? 0) * d[3]!, 0.4),
      rupeeCheck('mean', 'Highest plain average', mean[even]!, 'Add the four payoffs of each row and divide by 4.', undefined, 0.4),
      rupeeCheck('miss', 'Smallest of the greatest regrets', miss[regret]!, 'Best payoff of each column less the payoff. Then compare the greatest regret of each row.', (own) => Math.max((d[regret]! - d[0]!) * (own.over ?? 0), (d[3]! - d[regret]!) * (own.gain ?? 0)), 0.4),
    ],
    answer: [
      {
        text: [
          '**(a) Payoff table**',
          `Each ${g.box} sold brings ${inr(price)} − ${inr(cost)} = ${inr(gain)}. Each one left over loses ${inr(cost)} − ${inr(salvage)} = ${inr(over)}.`,
          `Example: ${d[1]} bought and ${d[0]} asked for give ${d[0]} × ${gain} − ${d[1]! - d[0]!} × ${over} = ${signed(t[1]![0]!)}.`,
        ].join('\n'),
        tables: [table('Profit or (loss) (₹)', 'Average', t, mean, (x) => (Number.isInteger(x) ? brackets(x) : x < 0 ? `(${num(Math.round(-x * 100) / 100)})` : num(Math.round(x * 100) / 100)))],
      },
      {
        text: [
          '**(b) The four rules**',
          `- **Maximin:** the worst payoffs are ${worst(t).map(signed).join(', ')}. The highest is ${num(gain * d[0]!)}, so order **${at(careful)}**.`,
          `- **Maximax:** the best payoffs are ${best(t).map(signed).join(', ')}. The highest is ${num(gain * d[3]!)}, so order **${at(bold)}**.`,
          `- **Laplace:** the highest average is ${num(mean[even]!)}, so order **${at(even)}**.`,
          `- **Minimax regret:** the smallest of the greatest regrets is ${num(miss[regret]!)}, so order **${at(regret)}**.`,
        ].join('\n'),
        tables: [table('Regrets (₹)', 'Greatest regret', r, miss, brackets)],
      },
      {
        text: [
          '**(c) After a year**',
          'No. The notes show how often each demand came, and these frequencies can serve as probabilities. The decision is then one under risk, no longer under uncertainty.',
          'The order is repeated day after day, so the choice with the highest expected profit brings most in the long run. The four rules would leave the new knowledge unused.',
        ].join('\n'),
      },
    ],
    guide: [
      step(1, `Profit of ${inr(gain)} on each ${g.box} sold and loss of ${inr(over)} on each one left over`),
      step(1, 'Payoff table with all 16 results'),
      step(1, `Maximin: ${at(careful)}`),
      step(1, `Maximax: ${at(bold)}`),
      step(1, `Laplace: ${at(even)}, with an average of ${inr(mean[even]!)}`),
      step(1, `Regrets worked out by columns, and the choice of ${at(regret)}`),
      step(1, 'Says that the notes give probabilities, so expected profit should now decide'),
    ],
    watch: [
      'Nobody can sell more than was bought, or more than is asked for. Take the smaller of the two numbers.',
      `The purchase price of the ${g.goods} left over is a loss only as far as they bring nothing back.`,
      'Regret is worked out down each column, not along the row.',
    ],
  };
}

function verifyStock(s: DeskSheet): boolean {
  const [cost, price, salvage] = [grab(s, /buys [a-z ]+ at ₹ ([\d,]+) each/), grab(s, /sells them at ₹ ([\d,]+)\./), grab(s, /for ₹ ([\d,]+) each\. The order/)];
  const d = (/will be (\d+), (\d+), (\d+) or (\d+)/.exec(s.prompt.text) ?? []).slice(1).map(Number);
  const [gain, over] = [price - cost, cost - salvage];
  const mean = d.map((b) => d.reduce((a, x) => a + (x >= b ? b * gain : x * gain - (b - x) * over), 0) / 4);
  // Too much bought costs `over` a piece in the worst case, too little costs `gain` a piece.
  const miss = d.map((b) => Math.max((b - d[0]!) * over, (d[3]! - b) * gain));
  return agrees(s, { gain, over, floor: gain * d[0]!, top: gain * d[3]!, mean: Math.max(...mean), miss: Math.min(...miss) });
}

export const stockUnit = unitsFor('C50')(1, 'How much to order for a new market', 'A payoff table from prices, four rules, and what records would change', { build: buildStock, verify: verifyStock });
