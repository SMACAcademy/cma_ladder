/** T05.d1: a level plan with the opening stock it needs, a plan that follows demand, and which of the two is cheaper. */
import { changes, closingStocks, openingNeeded, planCost } from '@/engine/operations/aggregate';
import type { Rng } from '@/generators/rng';
import { QUARTERS, pickDemand, pickMaker } from '@/generators/T/T05.shared';
import type { DeskSheet } from '../types';
import { add, count, drawUntil, grab, minus, printedColumn, rupeeCheck, unitCheck } from './T02.kit';
import { agrees, clean, inr, step, unitsFor } from './kit';

function build(rng: Rng): DeskSheet | null {
  const m = pickMaker(rng);
  const got = drawUntil(() => {
    const demand = pickDemand(rng);
    const even = add(demand) / 4;
    const flat = [even, even, even, even];
    const open = openingNeeded(flat, demand);
    const before = 100 * rng.int(8, 20);
    const rates = { up: rng.int(6, 30), down: rng.int(5, 24), hold: rng.int(4, 20) };
    const [level, follow] = [planCost(flat, demand, rates, before, open), planCost(demand, demand, rates, before)];
    const gap = Math.abs(level.total - follow.total);
    return clean(even) && open >= 100 && before !== even && new Set([before, ...demand]).size === 5 && gap > 2000 && gap < 0.5 * Math.max(level.total, follow.total) ? { demand, even, flat, open, before, rates, level, follow } : null;
  });
  if (!got) return null;
  const { demand, even, flat, open, before, rates, level, follow } = got;
  const bare = closingStocks(flat, demand);
  const stocks = closingStocks(flat, demand, open);
  const c = changes(demand, before);
  const held = add(stocks);
  const wins = level.total < follow.total;
  const steps = demand.map((d, i) => d - (i === 0 ? before : (demand[i - 1] as number)));
  const worst = QUARTERS[bare.indexOf(-open)] as string;
  return {
    prompt: {
      text: `${m.firm} makes ${m.goods}. The table shows the demand of next year. This year, the works made ${count(before)} units a quarter. Making more than in the quarter before costs ${inr(rates.up)} for each unit of the rise, making less costs ${inr(rates.down)} for each unit of the cut. Holding a unit in stock costs ${inr(rates.hold)} a quarter. No customer shall have to wait.\n\n(a) Plan A makes the same number in each quarter, just as many in all as are asked for in the year. Find this number and the smallest opening stock with which the plan works.\n(b) Work out the cost of plan A for changes of output and for stock.\n(c) Plan B makes in each quarter what is asked for, and holds no stock. Work out its cost.\n(d) Which plan should be chosen by these figures? Name one reason beyond the figures that speaks for plan A.`,
      tables: [{ head: ['Quarter', 'Demand (units)'], rows: demand.map((d, i) => [QUARTERS[i] as string, count(d)]) }],
    },
    conventions: ['Holding cost is reckoned on the stock at the end of each quarter.', 'The opening stock of plan A is taken over from this year. The year ends with the same stock.', 'All other costs are the same in both plans.'],
    checkpoints: [
      unitCheck('even', 'Plan A: output of a quarter', even, 'Demand of the year, spread evenly.'),
      unitCheck('open', 'Plan A: smallest opening stock', open, 'Add up output less demand from quarter to quarter. Where is the deepest point?'),
      unitCheck('held', 'Plan A: closing stocks of the four quarters added up', held, 'Start with the opening stock and carry each closing stock forward.', (o) => held + 4 * ((o.open ?? 0) - open)),
      rupeeCheck('costA', 'Plan A: cost of change and stock', level.total, 'One change at the start, and the closing stocks × cost of a quarter.', (o) => level.change + (o.held ?? 0) * rates.hold),
      rupeeCheck('costB', 'Plan B: cost of all changes', follow.total, 'Go from quarter to quarter, beginning with the output of this year.'),
      rupeeCheck('gap', 'Difference between the two plans', Math.abs(level.total - follow.total), 'Compare the two totals.', (o) => Math.abs((o.costA ?? 0) - (o.costB ?? 0))),
    ],
    answer: [
      { text: `**(a) Plan A**\nDemand of the year: ${demand.map(count).join(' + ')} = ${count(even * 4)}. A quarter: ${count(even * 4)} ÷ 4 = **${count(even)} units**.\nWithout an opening stock, the quarters would end with ${bare.map((s, i) => `${QUARTERS[i]} ${minus(s)}`).join(', ')}. The deepest point is at the end of ${worst}. So the opening stock must be **${count(open)} units**.` },
      {
        text: '**(b) Cost of plan A**',
        tables: [
          {
            caption: 'Plan A: stock',
            head: ['Quarter', 'Opening stock', 'Output', 'Demand', 'Closing stock'],
            rows: [...demand.map((d, i) => [QUARTERS[i] as string, count(i === 0 ? open : (stocks[i - 1] as number)), count(even), count(d), count(stocks[i] as number)]), ['**Together**', '', `**${count(even * 4)}**`, `**${count(even * 4)}**`, `**${count(held)}**`]],
          },
        ],
      },
      { text: `Change from ${count(before)} to ${count(even)}: ${count(Math.abs(even - before))} × ${inr(even > before ? rates.up : rates.down)} = ${inr(level.change)}.\nStock: ${count(held)} × ${inr(rates.hold)} = ${inr(level.hold)}.\nTogether: **${inr(level.total)}**.` },
      {
        text: '**(c) Cost of plan B**',
        tables: [
          {
            caption: 'Plan B: changes of output',
            head: ['Quarter', 'Output', 'Change', 'Cost'],
            rows: [...demand.map((d, i) => { const s = steps[i] as number; return [QUARTERS[i] as string, count(d), `${s > 0 ? '+' : '−'}${count(Math.abs(s))}`, inr(Math.abs(s) * (s > 0 ? rates.up : rates.down))]; }), ['**Together**', `**${count(even * 4)}**`, `+${count(c.up)} and −${count(c.down)}`, `**${inr(follow.total)}**`]],
          },
        ],
      },
      { text: `**(d) Choice**\n**Plan ${wins ? 'A' : 'B'}** is cheaper by ${inr(Math.max(level.total, follow.total))} − ${inr(Math.min(level.total, follow.total))} = **${inr(Math.abs(level.total - follow.total))}** a year.\nFor plan A speak steady work for the staff, no loss of skilled people, even use of the machines, and a stock that can also meet a sudden order. ${wins ? 'So figures and other reasons point the same way.' : 'The firm must decide whether this is worth the extra cost. A mixture of both plans may be cheaper than either.'}` },
    ],
    guide: [
      step(1, `Even output of ${count(even)} units a quarter`),
      step(1, `Opening stock of ${count(open)} units from the running total`),
      step(1, `Closing stocks of ${stocks.map(count).join(', ')} units`),
      step(1, `Cost of plan A: ${inr(level.change)} for the change and ${inr(level.hold)} for stock`),
      step(1, `All four changes of plan B, with the one into ${QUARTERS[0]}`),
      step(1, `Cost of plan B: ${inr(follow.total)}`),
      step(1, `Plan ${wins ? 'A' : 'B'} chosen, with one sensible reason for plan A beyond the figures`),
    ],
    watch: [
      'The shortage of one quarter by itself is not the opening stock. The running total decides.',
      `Both plans start from the ${count(before)} units of this year.`,
      'Holding cost is paid for each quarter in which a unit waits.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const d = printedColumn(s, 1);
  const [up, down, hold] = [grab(s, /costs ₹ (\d+) for each unit of the rise/), grab(s, /costs ₹ (\d+) for each unit of the cut/), grab(s, /stock costs ₹ (\d+) a quarter/)];
  const before = grab(s, /made ([\d,]+) units a quarter/);
  const even = add(d) / 4;
  const upTo = (xs: readonly number[], k: number) => add(xs.slice(0, k + 1));
  const open = Math.max(0, ...d.map((_, i) => upTo(d, i) - even * (i + 1)));
  // Units of the first quarter are held four times, of the second three times, and so on.
  const held = 4 * open + d.reduce((t, x, i) => t + (4 - i) * (even - x), 0);
  const move = (a: number, b: number) => Math.max(0, b - a) * up + Math.max(0, a - b) * down;
  const costA = move(before, even) + held * hold;
  const costB = d.reduce((t, x, i) => t + move(i === 0 ? before : (d[i - 1] as number), x), 0);
  return d.length === 4 && agrees(s, { even, open, held, costA, costB, gap: Math.abs(costA - costB) }) && s.answer.at(-1)?.text.includes(`**Plan ${costA < costB ? 'A' : 'B'}** is cheaper`) === true;
}

export const plansUnit = unitsFor('T05')(1, 'Level output or following demand?', 'Even output, the opening stock it needs, the cost of both plans, and the choice', { build, verify });
