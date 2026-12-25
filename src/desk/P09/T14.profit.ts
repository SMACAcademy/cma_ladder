/** T14.d3: prices, costs of making and freight; the plan with the highest profit when not all orders can be met. */
import type { Rng } from '@/generators/rng';
import { table } from '@/content/rich';
import { chances, costOf, leastCost, level, northWest, optimise, potentials, used, vogel, type Freight } from '@/engine/operations/transport';
import { drawFreight } from '@/generators/T/T14.shared';
import type { DeskSheet } from '../types';
import { agrees, inr, num, step, unitsFor } from './kit';
import { at, grab, plainCheck, rupeeCheck } from './T12.kit';
import { WORLD, lineText, loadAt, namesOf, planTable, route, testText, vogelTable } from './T14.kit';

const add = (xs: readonly number[]) => xs.reduce((a, b) => a + b, 0);
/** Every profit taken from the highest one; the dummy plant earns nothing, so it misses the highest profit in full. */
const turned = (p: Freight): Freight => {
  const top = Math.max(...p.cost.flat());
  return { ...p, cost: p.cost.map((r) => r.map((k) => top - k)) };
};

function build(rng: Rng): DeskSheet | null {
  const p0 = drawFreight(rng, 3, 3, { low: 5, high: 20, gap: -rng.step(15, 50, 5) });
  if (!p0) return null;
  const make = [0, 1, 2].map(() => rng.int(40, 60));
  const price = [0, 1, 2].map(() => rng.int(85, 105));
  const real: Freight = { ...p0, cost: p0.cost.map((r, i) => r.map((f, j) => at(price, j) - at(make, i) - f)) };
  if (Math.min(...real.cost.flat()) < 4) return null;
  const earn = level(real);
  const q = turned(earn);
  const v = vogel(q);
  if (v.tie || v.degenerate || v.loads.flat().includes(0) || optimise(q, v.loads).length !== 1) return null;
  const [m, test] = [potentials(q, v.loads), chances(q, v.loads)];
  if (!m || !test || test.flat().some((x) => x !== null && x <= 0)) return null;
  if (northWest(q).degenerate && leastCost(q).degenerate) return null;
  const names = namesOf(q, 3, 3);
  const g = rng.pick(WORLD);
  const gap = add(p0.demand) - add(p0.supply);
  const top = Math.max(...real.cost.flat());
  const z = costOf(earn, v.loads);
  const fee = rng.int(2, 6);
  const fixed = rng.step(500, 1500, 50);
  const net = z + fee * gap - fixed;
  if (net < 200) return null;
  const spot = real.cost.flatMap((r, i) => r.flatMap((k, j) => (k === top ? [[i, j] as const] : [])));
  const [ti, tj] = at(spot, 0);
  const lack = at(v.loads, 3).flatMap((x, j) => (x === null ? [] : [`shop ${at(names.cols, j)} gets ${num(x)} ${g.goods} less than it wants`])).join(', and ');
  const sales = used(v.loads).filter(([r]) => r < 3);
  const plain = (caption: string, cost: readonly (readonly number[])[], rows: readonly string[]) => table(['From', 'P', 'Q', 'R'], cost.map((r, i) => [at(rows, i), ...r.map(num)]), caption);
  return {
    prompt: {
      text: `${g.firm} makes ${g.goods} at three plants, A, B and C, and sells them in three shops, P, Q and R. The table shows the freight for a ${g.one} on each route, the cost of making it, its price, and the quantities of a month.\n\n(a) Draw up the table of profit for a ${g.one} on each route.\n(b) Turn it into a table for a method that looks for the lowest total. Add what is missing.\n(c) Make a plan by Vogel’s method, and show by a test that no plan earns more. What is the profit, and which orders are not met?\n(d) Another maker offers to fill the missing orders and to pay the firm a commission of ${inr(fee)} a ${g.one}. Fixed costs are ${inr(fixed)} a month. What is left as net profit if the firm accepts?`,
      tables: [table(['From', 'Freight to P (₹)', 'Freight to Q (₹)', 'Freight to R (₹)', 'Cost of making (₹)', 'Supply'], [
        ...p0.cost.map((r, i) => [at(names.rows, i), ...r.map(num), num(at(make, i)), num(at(p0.supply, i))]),
        ['Price in the shop (₹)', ...price.map(num), '—', '—'],
        ['Demand', ...p0.demand.map(num), '—', '—'],
      ])],
    },
    conventions: ['Orders that are not met bring no profit and cost nothing.', 'The dummy line is turned round like all others, and it counts in the penalties.', 'The row figure of plant A is nil.'],
    checkpoints: [
      rupeeCheck('top', `Highest profit on a ${g.one} in the table`, top, 'Price of the shop less cost of making at the plant less freight.'),
      plainCheck('gap', `${g.goods.charAt(0).toUpperCase()}${g.goods.slice(1)} that cannot be supplied`, gap, 'Compare total demand with total supply.'),
      rupeeCheck('z', 'Highest profit of the month before fixed costs', z, 'Value the loads with the profits of (a), not with the turned figures.'),
      rupeeCheck('fee', 'Commission on the missing orders', fee * gap, 'Commission for each unit × units that cannot be supplied.', (o) => fee * (o.gap ?? 0)),
      rupeeCheck('net', 'Net profit of the month', net, 'Profit of the plan and commission, less the fixed costs.', (o) => (o.z ?? 0) + (o.fee ?? 0) - fixed),
    ],
    answer: [
      { text: `**(a) Profit table**\nProfit = price − cost of making − freight. For route ${at(names.rows, ti)}–${at(names.cols, tj)}: ${at(price, tj)} − ${at(make, ti)} − ${at(at(p0.cost, ti), tj)} = **${inr(top)}**, the highest of all.`, tables: [plain(`Profit on a ${g.one} (₹)`, real.cost, names.rows)] },
      { text: `**(b) Turned round, with a dummy**\nDemand is ${num(add(p0.demand))} and supply ${num(add(p0.supply))}. So a dummy plant with **${num(gap)} ${g.goods}** is needed. It earns nothing. Every figure is now taken from ${top}, so the table shows the profit that is missed on each route.`, tables: [plain('Profit missed (₹)', q.cost, names.rows)] },
      { text: '**(c) Plan by Vogel’s method**', tables: [vogelTable(v.steps, v.loads, names), planTable(`Plan (${g.goods} × ₹ missed)`, q, v.loads, names)] },
      { text: `Test, with 4 + 3 − 1 = 6 used routes:\n${lineText(m, names)}\nMissed profit − u − v on the empty routes:\n${testText(q, v.loads, m, names)}\nAll are above nil, so no other plan misses as little, and none earns as much.\n\nProfit: ${sales.map((c) => `${num(loadAt(v.loads, c))} × ${at(at(real.cost, c[0]), c[1])} (${route(names, c)})`).join(' + ')} = **${inr(z)}**.\nIn this plan, ${lack}.` },
      { text: `**(d) Commission and fixed costs**\nCommission: ${num(gap)} × ${fee} = **${inr(gap * fee)}**.\nNet profit: ${num(z)} + ${num(gap * fee)} − ${num(fixed)} = **${inr(net)}**.\nThe commission is the same for all shops, so the plan does not change.` },
    ],
    guide: [
      step(1, `Profit table drawn up, with ${inr(top)} as its highest figure`),
      step(1, `Dummy plant with ${num(gap)} ${g.goods} added, with no profit`),
      step(1, 'All figures taken from the highest profit, those of the dummy too'),
      step(1, 'Penalties worked out and loads placed by Vogel’s method'),
      step(1, 'Plan tested on all empty routes'),
      step(1, `Profit of ${inr(z)} found from the true profits, and the missing orders named`),
      step(1, `Commission added and fixed costs taken off: ${inr(net)}`),
    ],
    watch: [
      'Take all figures from one and the same number, the highest profit of the whole table.',
      'The dummy’s profit is nil, so its turned figure is the highest profit itself.',
      'Fixed costs do not depend on the plan. They come off only at the end.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const rows = (s.prompt.tables?.[0]?.rows ?? []).map((r) => r.slice(1).map((c) => Number(c.replace(/,/g, ''))));
  const [price, need] = [at(rows, 3), at(rows, 4).slice(0, 3)];
  const real: Freight = {
    cost: rows.slice(0, 3).map((r) => [0, 1, 2].map((j) => at(price, j) - at(r, 3) - at(r, j))),
    supply: rows.slice(0, 3).map((r) => at(r, 4)),
    demand: need,
  };
  // Work from another first plan than the one in the answer.
  const earn = level(real);
  const q = turned(earn);
  const start = [northWest(q), leastCost(q)].find((x) => !x.degenerate);
  if (!start) return false;
  const plans = optimise(q, start.loads);
  const z = costOf(earn, at(plans, plans.length - 1));
  const gap = add(real.demand) - add(real.supply);
  const fee = gap * grab(s, /commission of ₹ ([\d,]+)/);
  return agrees(s, { top: Math.max(...real.cost.flat()), gap, z, fee, net: z + fee - grab(s, /Fixed costs are ₹ ([\d,]+)/) });
}

export const profitUnit = unitsFor('T14')(3, 'The plan with the highest profit', 'A table of profit, turning it round, a dummy, a tested plan, and the net profit with a commission', { build, verify });
