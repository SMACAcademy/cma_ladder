/** T05.d2: three months of different length. Plan A makes the same number each day and holds stock; plan B runs at the rate of the quietest month and buys the rest. */
import { toDecimals } from '@/engine/math/round';
import { closingStocks, dailyRate } from '@/engine/operations/aggregate';
import type { Rng } from '@/generators/rng';
import { pickMaker } from '@/generators/T/T05.shared';
import type { DeskSheet } from '../types';
import { add, count, drawUntil, grab, printedColumn, rupeeCheck, unitCheck } from './T02.kit';
import { agrees, clean, inr, step, unitsFor } from './kit';

const MONTHS = ['July', 'August', 'September', 'October'] as const;

function build(rng: Rng): DeskSheet | null {
  const m = pickMaker(rng);
  const got = drawUntil(() => {
    const days = MONTHS.map(() => rng.int(18, 26));
    const need = MONTHS.map((_, i) => rng.int(6, 15) + i * 3);
    const demand = need.map((x, i) => 5 * x * (days[i] as number));
    const even = dailyRate(demand, days);
    const slow = Math.min(...demand.map((d, i) => d / (days[i] as number)));
    const flat = days.map((d) => d * even);
    const stocks = closingStocks(flat, demand);
    if (!clean(even) || new Set(days).size < 3 || stocks.slice(0, 3).some((s) => s < 100)) return null;
    const bought = demand.map((d, i) => d - slow * (days[i] as number));
    const [hold, extra] = [rng.int(8, 30), rng.int(10, 45)];
    const [costA, costB] = [add(stocks) * hold, add(bought) * extra];
    const gap = Math.abs(costA - costB);
    return gap > 2000 && gap < 0.6 * Math.max(costA, costB) ? { days, demand, even, slow, flat, stocks, bought, hold, extra, costA, costB, gap } : null;
  });
  if (!got) return null;
  const { days, demand, even, slow, flat, stocks, bought, hold, extra, costA, costB, gap } = got;
  const wins = costA < costB;
  // Largest extra price at which buying is not dearer than plan A.
  const limit = costA / add(bought);
  return {
    prompt: {
      text: `${m.firm} plans the season of its ${m.goods}. The table shows working days and demand. There is no stock at the start.\n\n(a) How many units are asked for on a working day in each month?\n(b) Plan A makes the same number on each working day and has no stock left at the end. Holding a unit costs ${inr(hold)} a month. Find the daily output, the stock at the end of each month, and the cost of holding it.\n(c) Plan B makes on each working day only as many as the quietest month needs, and buys the rest. A bought unit costs ${inr(extra)} more than one made in the works. How many units are bought, and what do they cost extra?\n(d) Which plan is cheaper? Up to which extra price for a unit would plan B be no dearer than plan A?`,
      tables: [{ head: ['Month', 'Working days', 'Demand (units)'], rows: MONTHS.map((x, i) => [x, String(days[i]), count(demand[i] as number)]) }],
    },
    conventions: ['Holding cost is reckoned on the stock at the end of each month.', 'The quietest month is the one with the lowest demand for a working day.', 'All other costs are the same in both plans.'],
    checkpoints: [
      unitCheck('even', 'Plan A: output of a working day', even, 'Total demand over total working days.'),
      unitCheck('held', 'Plan A: closing stocks of the four months added up', add(stocks), 'Output of a month = its days × the daily output. Carry each closing stock forward.'),
      rupeeCheck('costA', 'Plan A: cost of holding stock', costA, 'Closing stocks together × cost of a month.', (o) => (o.held ?? 0) * hold),
      unitCheck('bought', 'Plan B: units bought in all', add(bought), 'Total demand less what the works makes at the low daily rate.'),
      rupeeCheck('costB', 'Plan B: extra cost of the bought units', costB, 'Units bought × extra price.', (o) => (o.bought ?? 0) * extra),
      rupeeCheck('gap', 'Difference between the two plans', gap, 'Compare the two costs.', (o) => Math.abs((o.costA ?? 0) - (o.costB ?? 0))),
    ],
    answer: [
      { text: `**(a) Demand of a working day**\n${MONTHS.map((x, i) => `${x}: ${count(demand[i] as number)} ÷ ${days[i]} = ${(demand[i] as number) / (days[i] as number)}`).join('. ')}.` },
      {
        text: `**(b) Plan A**\nDaily output: ${count(add(demand))} ÷ ${add(days)} = **${even} units**.`,
        tables: [
          {
            caption: 'Plan A: output and stock',
            head: ['Month', 'Output', 'Demand', 'Closing stock'],
            rows: [...MONTHS.map((x, i) => [x, `${days[i]} × ${even} = ${count(flat[i] as number)}`, count(demand[i] as number), count(stocks[i] as number)]), ['**Together**', `**${count(add(flat))}**`, `**${count(add(demand))}**`, `**${count(add(stocks))}**`]],
          },
        ],
      },
      { text: `Cost of holding stock: ${count(add(stocks))} × ${inr(hold)} = **${inr(costA)}**.` },
      {
        text: `**(c) Plan B**\nThe quietest month needs ${slow} units a day.`,
        tables: [
          {
            caption: 'Plan B: own output and bought units',
            head: ['Month', 'Own output', 'Demand', 'Bought'],
            rows: [...MONTHS.map((x, i) => [x, `${days[i]} × ${slow} = ${count(slow * (days[i] as number))}`, count(demand[i] as number), count(bought[i] as number)]), ['**Together**', `**${count(slow * add(days))}**`, `**${count(add(demand))}**`, `**${count(add(bought))}**`]],
          },
        ],
      },
      { text: `Extra cost: ${count(add(bought))} × ${inr(extra)} = **${inr(costB)}**.` },
      { text: `**(d) Comparison**\n**Plan ${wins ? 'A' : 'B'}** is cheaper by **${inr(gap)}**.\nPlan B is no dearer than plan A as long as the extra price is at most ${inr(costA)} ÷ ${count(add(bought))} = about **₹ ${toDecimals(limit, 2)}** a unit. Before the firm settles on plan B, it should also ask whether the other works can deliver on time and in good quality. For plan A, it needs a store for ${count(Math.max(...stocks))} units.` },
    ],
    guide: [
      step(1, 'Demand of a working day for all four months'),
      step(1, `Daily output of plan A: ${even} units`),
      step(1, `Closing stocks of ${stocks.map(count).join(', ')} units`),
      step(1, `Cost of plan A: ${inr(costA)}`),
      step(1, `Bought units of plan B: ${count(add(bought))}`),
      step(1, `Extra cost of plan B: ${inr(costB)}, so plan ${wins ? 'A' : 'B'} is cheaper`),
      step(1, `Largest extra price of about ₹ ${toDecimals(limit, 2)} a unit`),
    ],
    watch: [
      'Do not take the average of the four daily figures. The months have different numbers of days.',
      'The quietest month is found by demand for a day, and not by demand for the month.',
      'Holding cost is charged for each month in which a unit waits, and the extra price once for each unit.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const [days, d] = [printedColumn(s, 1), printedColumn(s, 2)];
  const [hold, extra] = [grab(s, /unit costs ₹ (\d+) a month/), grab(s, /unit costs ₹ (\d+) more/)];
  const even = add(d) / add(days);
  // A surplus of the first month waits four times, of the second three times, and so on.
  const held = d.reduce((t, x, i) => t + (4 - i) * (even * (days[i] as number) - x), 0);
  const bought = add(d) - Math.min(...d.map((x, i) => x / (days[i] as number))) * add(days);
  return d.length === 4 && agrees(s, { even, held, costA: held * hold, bought, costB: bought * extra, gap: Math.abs(held * hold - bought * extra) });
}

export const daysUnit = unitsFor('T05')(2, 'Four months of different length', 'Even daily output with stock against a low rate with bought units, and the price at which the choice turns', { build, verify });
