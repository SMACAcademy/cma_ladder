/** C38.d2: a transfer price above variable cost leads the buying division to the wrong selling price. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { best, grab, pickFirm, pickTwo, rupeeCheck, statement } from './C38.kit';
import { agrees, clean, figure, inr, num, step, unitsFor } from './kit';

function build(rng: Rng): DeskSheet | null {
  const [firm, d] = [pickFirm(rng), pickTwo(rng)];
  const variable = rng.step(100, 260, 10);
  const own = rng.step(50, 170, 10);
  const charge = variable + rng.step(80, 220, 10);
  const drop = rng.pick([40, 50, 60, 80]);
  const [first, more] = [rng.step(1000, 4000, 500), rng.step(500, 2000, 500)];
  const top = own + charge + drop * rng.int(2, 6) + 10 * rng.int(0, 3);
  const prices = [0, 1, 2, 3, 4].map((i) => top - i * drop);
  const units = prices.map((_, i) => first + i * more);
  const at = (c: number) => prices.map((p, i) => (p - c) * (units[i] as number));
  const [free, wideFree] = [at(own + charge), at(own + variable)];
  const [a, b] = [best(free), best(wideFree)];
  if (new Set(free).size < 5 || new Set(wideFree).size < 5 || a >= b || a === 4) return null;
  const pick = (xs: readonly number[], i: number) => xs[i] as number;
  const fixedUser = 10_000 * Math.round((pick(free, a) * (0.3 + 0.3 * rng.next())) / 10_000);
  const fixed = 10_000 * Math.round(((pick(wideFree, a) - pick(free, a)) * (0.6 + 0.3 * rng.next())) / 10_000);
  const mine = free.map((x) => x - fixedUser);
  const wide = wideFree.map((x) => x - fixedUser - fixed);
  const lost = pick(wide, b) - pick(wide, a);
  const most = pick(wide, b) + fixed - pick(mine, a);
  if (!clean(pick(mine, a), pick(wide, a), pick(wide, b), lost, most, fixed, fixedUser)) return null;

  return {
    prompt: {
      text: `At ${firm} the ${d.maker} makes a special ${d.part} that nobody outside buys or sells. The ${d.user} uses one in each ${d.product}. The transfer price is ${inr(charge)}, set at full cost plus a profit. The ${d.user} chooses its own selling price, and expects its yearly sales to follow the table.\n\n(a) Show the profit of the ${d.user} at each selling price. Which price will its manager choose?\n(b) Show the profit of the company at each selling price. Which price is best for the company, and what does the manager’s choice cost the company in a year?\n(c) The company thinks of charging variable cost for each unit, plus a fixed yearly fee. What is the largest fee that would leave the ${d.user} no worse off than it is now? Why would the manager then choose the right price?`,
      tables: [
        { caption: `Selling price and sales of the ${d.user}`, head: ['Selling price', 'Units a year'], rows: prices.map((p, i) => [inr(p), num(pick(units, i))]) },
        {
          caption: 'Cost',
          head: ['Particulars', d.maker, d.user],
          rows: [
            ['Variable cost per unit', inr(variable), `${inr(own)}, without the ${d.part}`],
            ['Fixed cost for the year', inr(fixed), inr(fixedUser)],
          ],
        },
      ],
    },
    conventions: ['Both divisions can make all the units shown, and fixed cost does not change with output.', `The manager of the ${d.user} wants the highest profit for that division.`],
    checkpoints: [
      rupeeCheck('mine', `Highest profit the ${d.user} can make at the present transfer price`, pick(mine, a), `Each unit costs the division its own variable cost and the transfer price.`),
      rupeeCheck('now', 'Profit of the company at the price the manager chooses', pick(wide, a), 'Take the part at its variable cost, and deduct the fixed cost of both divisions.'),
      rupeeCheck('best', 'Highest profit the company can make', pick(wide, b), 'Work out every selling price before you choose.'),
      rupeeCheck('lost', 'Yearly cost to the company of the manager’s choice', lost, 'Compare the company with itself at the two prices.', (o) => (o.best ?? 0) - (o.now ?? 0)),
      rupeeCheck('fee', `Largest fee that leaves the ${d.user} no worse off`, most, 'Find its profit with the part at variable cost and the best price, then compare with its profit now.', (o) => (o.best ?? 0) + fixed - (o.mine ?? 0)),
    ],
    answer: [
      {
        text: `**(a) The ${d.user}**\nCost of a unit to the division: ${inr(own)} + ${inr(charge)} = ${inr(own + charge)}.`,
        tables: [
          statement(`Profit of the ${d.user}`, ['Units', 'Contribution per unit (₹)', 'Contribution (₹)', 'Fixed cost (₹)', 'Profit or (loss) (₹)'], prices.map((p, i) => [`Price ${inr(p)}`, pick(units, i), p - own - charge, pick(free, i), fixedUser, pick(mine, i)])),
        ],
      },
      { text: `The manager will choose **${inr(pick(prices, a))}**, where the division makes ${inr(pick(mine, a))}.` },
      {
        text: `**(b) The company**\nCost of a unit to the company: ${inr(own)} + ${inr(variable)} = ${inr(own + variable)}. Fixed cost of both divisions: ${inr(fixed + fixedUser)}.`,
        tables: [
          statement('Profit of the company', ['Units', 'Contribution per unit (₹)', 'Contribution (₹)', 'Fixed cost (₹)', 'Profit or (loss) (₹)'], prices.map((p, i) => [`Price ${inr(p)}`, pick(units, i), p - own - variable, pick(wideFree, i), fixed + fixedUser, pick(wide, i)])),
        ],
      },
      { text: `The best price for the company is **${inr(pick(prices, b))}**, with a profit of ${inr(pick(wide, b))}. The manager’s choice brings only ${inr(pick(wide, a))}, so it costs the company ${inr(lost)} a year.` },
      {
        text: `**(c) Variable cost and a fee**\nWith the ${d.part} at ${inr(variable)}, the ${d.user} would earn the most at ${inr(pick(prices, b))}: ${inr(pick(wideFree, b))} − ${inr(fixedUser)} = ${inr(pick(wide, b) + fixed)} before the fee.\nLargest fee: ${inr(pick(wide, b) + fixed)} − ${inr(pick(mine, a))} = ${inr(most)} a year.\nThe fee is the same at every selling price, so it does not affect the choice. Each further unit would cost the division ${inr(own + variable)}, just what it costs the company. The price that is best for the division would then be best for the company too. That is goal congruence.`,
      },
    ],
    guide: [
      step(1, `Unit cost of ${inr(own + charge)} to the ${d.user}, and its profit at all five prices`),
      step(1, `Manager’s choice of ${inr(pick(prices, a))}, with a profit of ${inr(pick(mine, a))}`),
      step(1, `Unit cost of ${inr(own + variable)} to the company, with both fixed costs deducted`),
      step(1, `Company’s profit at all five prices, and the best price of ${inr(pick(prices, b))}`),
      step(1, `Cost of the manager’s choice, ${inr(lost)} a year`),
      step(1, `Largest fee of ${inr(most)}`),
      step(1, 'Says that a fixed fee does not affect the choice, and that a further unit now costs the division what it costs the company'),
    ],
    watch: [
      'The company does not pay the transfer price. Leave it out of part (b).',
      'The price with the most units, or the most sales value, need not be the best one.',
      'Compare the company with itself in part (b), and not the company with the division.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const rows = (s.prompt.tables?.[0]?.rows ?? []).map((r) => r.map((c) => Number(c.replace(/[₹,\s]/g, ''))) as [number, number]);
  const [v, own] = [figure(s, 'Variable cost per unit', 1), figure(s, 'Variable cost per unit', 2)];
  const [f1, f2] = [figure(s, 'Fixed cost for the year', 1), figure(s, 'Fixed cost for the year', 2)];
  const t = grab(s, /transfer price is ₹ ([\d,]+)/);
  const both = rows.map(([p, u]) => ({ mine: p * u - u * (own + t) - f2, wide: p * u - u * (own + v) - f1 - f2 }));
  const chosen = both.reduce((x, y) => (y.mine > x.mine ? y : x));
  const right = both.reduce((x, y) => (y.wide > x.wide ? y : x));
  return agrees(s, { mine: chosen.mine, now: chosen.wide, best: right.wide, lost: right.wide - chosen.wide, fee: right.wide + f1 - chosen.mine });
}

export const levelsUnit = unitsFor('C38')(2, 'A transfer price that leads to the wrong output', 'Profit of a division and of the company at five prices, the cost of a poor choice, and a remedy', { build, verify });
