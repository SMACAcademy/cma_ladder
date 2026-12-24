/** C33.d2: differential cost and revenue at four levels of output, and the level to choose. */
import type { Rng } from '@/generators/rng';
import { rupeeCheck, statement } from '../P08/C22.kit';
import type { DeskSheet } from '../types';
import { pickMaker, read, total } from './C32.kit';
import { agrees, clean, inr, num, step, unitsFor } from './kit';

const unitOf = unitsFor('C33');

function buildLevels(rng: Rng): DeskSheet | null {
  const start = rng.step(4000, 10_000, 1000);
  const jump = rng.pick([1000, 2000]);
  const units = [0, 1, 2, 3].map((i) => start + i * jump);
  const material = rng.step(60, 140, 5);
  const wages = rng.step(30, 80, 5);
  const p0 = Math.round(((material + wages) * (1.7 + 0.3 * rng.next())) / 5) * 5;
  const cut = [0, 5, 5 * rng.int(2, 3), 5 * rng.int(4, 6)];
  const price = cut.map((c) => p0 - c);
  const upkeep = [0, 1, 2, 3].map(() => 0);
  upkeep[0] = rng.step(60_000, 120_000, 5000);
  for (const i of [1, 2, 3]) upkeep[i] = (upkeep[i - 1] as number) + rng.step(8000, 20_000, 1000);
  const base = rng.step(150_000, 300_000, 10_000);
  const extra = rng.step(20_000, 60_000, 5000);
  const fixed = [base, base, base + extra, base + extra];
  const sales = units.map((u, i) => u * (price[i] as number));
  const cost = units.map((u, i) => u * (material + wages) + (upkeep[i] as number) + (fixed[i] as number));
  const profit = sales.map((x, i) => x - (cost[i] as number));
  const moves = [1, 2, 3].map((i) => ({ revenue: (sales[i] as number) - (sales[i - 1] as number), cost: (cost[i] as number) - (cost[i - 1] as number) }));
  const gain = moves.map((m) => m.revenue - m.cost);
  const top = profit.indexOf(Math.max(...profit));
  const best = profit[top] as number;
  const average = cost.map((c, i) => c / (units[i] as number));
  if (top === 0 || !clean(profit[0] as number, moves[0]?.revenue ?? 0, moves[0]?.cost ?? 0) || (gain[0] as number) < 3000 || gain.some((g) => Math.abs(g) < 2000) || moves.some((m) => m.revenue <= 0) || average.indexOf(Math.min(...average)) !== 3) return null;
  // Profit climbs to one peak and then falls, or climbs to the end.
  if (gain.some((g, i) => (i < top ? g < 0 : g > 0))) return null;
  const firm = pickMaker(rng);
  const heads = units.map((u) => `${num(u)} units`);
  const last = top === 3;

  return {
    prompt: {
      text: `${firm} now makes and sells ${num(start)} units a year. It can sell more, but only by lowering the price of every unit it sells. The table gives the price needed and the yearly costs at four levels of output.\n\n(a) Prepare a statement of differential revenue and differential cost for each step.\n(b) Advise on the level of output.\n(c) The production manager prefers ${num(units[3] as number)} units, “because the cost of a unit is lowest there”. Comment on this view.`,
      tables: [{
        head: ['Particulars', ...heads],
        rows: [
          ['Selling price of a unit', ...price.map(inr)],
          ['Materials', ...units.map((u) => inr(u * material))],
          ['Wages', ...units.map((u) => inr(u * wages))],
          ['Power and upkeep', ...upkeep.map(inr)],
          ['Fixed cost', ...fixed.map(inr)],
        ],
      }],
    },
    conventions: ['All units made are sold.'],
    checkpoints: [
      rupeeCheck('p0', 'Profit at the present output', profit[0] as number, 'Sales less all four costs in the first column.'),
      rupeeCheck('r1', 'Differential revenue of the first step', moves[0]?.revenue ?? NaN, 'Total sales at the second level less total sales now.'),
      rupeeCheck('c1', 'Differential cost of the first step', moves[0]?.cost ?? NaN, 'Total cost at the second level less total cost now.'),
      rupeeCheck('g1', 'Gain from the first step', gain[0] as number, 'Differential revenue less differential cost.', (o) => (o.r1 ?? 0) - (o.c1 ?? 0)),
      rupeeCheck('best', 'Profit at the best level of output', best, 'Add the gain of every step worth taking to the present profit.', (o) => (o.p0 ?? 0) + (o.g1 ?? 0) + total(gain.slice(1, top))),
    ],
    answer: [
      {
        text: '**(a) Total sales and total cost**',
        tables: [statement('Sales, cost and profit (₹)', heads, [
          ['Sales', ...sales],
          ['Less: Total cost', ...cost],
          ['**Profit**', ...profit],
        ])],
      },
      {
        text: '**Differential statement**',
        tables: [statement('Each step against the one before (₹)', ['First step', 'Second step', 'Third step'], [
          ['Differential revenue', ...moves.map((m) => m.revenue)],
          ['Less: Differential cost', ...moves.map((m) => m.cost)],
          ['**Gain or (loss)**', ...gain],
        ])],
      },
      { text: `**(b) Advice**\n${last ? `Every step brings in more than it adds to cost, so go to ${num(units[3] as number)} units.` : `Go up to ${num(units[top] as number)} units and stop. The next step would add ${inr(moves[top]?.cost ?? 0)} to cost and only ${inr(moves[top]?.revenue ?? 0)} to revenue.`} Profit would be ${inr(best)}, which is ${inr(best - (profit[0] as number))} more than now.` },
      {
        text: [
          '**(c) The manager’s view**',
          `1. The cost of a unit does fall, from ${inr(Math.round(average[0] as number))} to about ${inr(Math.round(average[3] as number))}, because fixed cost is spread over more units.`,
          `2. But an average does not show whether the **next** units pay, and it leaves out the price cut on every unit.`,
          last ? `3. On these figures ${num(units[3] as number)} units is the best level, but for another reason: the last step still adds more to revenue than to cost. With a slightly larger price cut the cost of a unit would be the same and the advice could turn round.` : `3. At ${num(units[3] as number)} units the profit is ${inr(best - (profit[3] as number))} lower than at ${num(units[top] as number)}. The lowest cost of a unit is not the highest profit.`,
        ].join('\n'),
      },
    ],
    guide: [
      step(1, `Total sales at four levels, from ${inr(sales[0] as number)} to ${inr(sales[3] as number)}`),
      step(1, `Total cost at four levels, from ${inr(cost[0] as number)} to ${inr(cost[3] as number)}`),
      step(1, 'Differential revenue of each step, from total sales'),
      step(1, 'Differential cost of each step, with fixed cost where it changes'),
      step(0.5, `Gain of ${inr(gain[0] as number)} on the first step, and the gain or loss on the others`),
      step(1, `Advice: ${num(units[top] as number)} units, with a profit of ${inr(best)}`),
      step(0.5, 'Comment: the average falls because fixed cost is spread wider'),
      step(1, 'Comment: the choice rests on what each step adds to revenue and cost, not on an average'),
    ],
    watch: [
      'The lower price holds for **all** units. Do not price only the extra units.',
      'Fixed cost belongs in the differential cost of the step at which it rises, and in no other step.',
      'Do not choose a level only because the cost of a unit is lowest there.',
    ],
  };
}

function verifyLevels(s: DeskSheet): boolean {
  const t = s.prompt.tables?.[0];
  const units = (t?.head ?? []).slice(1).map(read);
  const rows = (t?.rows ?? []).map((r) => r.slice(1).map(read));
  const profit = units.map((u, i) => u * (rows[0]?.[i] ?? NaN) - total(rows.slice(1).map((r) => r[i] ?? NaN)));
  const cost = units.map((_, i) => total(rows.slice(1).map((r) => r[i] ?? NaN)));
  const [p0 = NaN, p1 = NaN] = profit;
  return agrees(s, { p0, r1: p1 - p0 + (cost[1] ?? NaN) - (cost[0] ?? NaN), c1: (cost[1] ?? NaN) - (cost[0] ?? NaN), g1: p1 - p0, best: Math.max(...profit) });
}

export const levelsUnit = unitOf(2, 'Four levels of output', 'A statement of differential revenue and cost, advice on the level, and a view to judge', { build: buildLevels, verify: verifyLevels });
