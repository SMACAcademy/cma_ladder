/** T14.d2: supply and demand differ: a dummy, the least cost method, one improvement, and a charge on the dummy's loads. */
import type { Rng } from '@/generators/rng';
import { chances, costOf, leastCost, level, northWest, optimise, potentials, shift, vogel, worstChance, type Freight } from '@/engine/operations/transport';
import { drawFreight, freightTable } from '@/generators/T/T14.shared';
import type { DeskSheet } from '../types';
import { agrees, inr, num, step, unitsFor } from './kit';
import { at, grab, plainCheck, rupeeCheck } from './T12.kit';
import { WORLD, costText, lineText, loadAt, loopText, namesOf, planTable, readSheet, route, signed, testText } from './T14.kit';

const FAR = 1000;
const add = (xs: readonly number[]) => xs.reduce((a, b) => a + b, 0);
/** The least cost method on the real routes; the dummy takes what is left. */
const start = (real: Freight, q: Freight) => leastCost({ ...q, cost: q.cost.map((r, i) => r.map((k, j) => (i >= real.supply.length || j >= real.demand.length ? FAR + i + j : k))) });
const lowest = (q: Freight): number | null => {
  const s = [northWest(q), vogel(q)].find((x) => !x.degenerate);
  if (!s) return null;
  const plans = optimise(q, s.loads);
  return costOf(q, at(plans, plans.length - 1));
};

function build(rng: Rng): DeskSheet | null {
  const more = rng.bool();
  const p = drawFreight(rng, 3, 3, { low: 4, high: 24, gap: rng.step(15, 50, 5) * (more ? 1 : -1) });
  if (!p) return null;
  const q = level(p);
  const s = start(p, q);
  if (s.tie || s.degenerate) return null;
  const plans = optimise(q, s.loads);
  const w = worstChance(q, s.loads);
  if (plans.length !== 2 || !w || w.tie || w.value > -2) return null;
  const move = shift(s.loads, w.cell);
  const best = at(plans, 1);
  const [m1, m2, test] = [potentials(q, s.loads), potentials(q, best), chances(q, best)];
  if (!move || !m1 || !m2 || !test || test.flat().some((x) => x !== null && x <= 0) || best.flat().includes(0) || lowest(q) === null) return null;
  const names = namesOf(q, 3, 3);
  const g = rng.pick(WORLD);
  const gap = Math.abs(add(p.supply) - add(p.demand));
  const [first, z] = [costOf(q, s.loads), costOf(q, best)];
  const per = -w.value;
  const less = per * move.moved;
  const fee = rng.int(2, 9);
  const rest = (more ? best.map((r, i) => ({ n: at(names.rows, i), x: at(r, 3) })) : at(best, 3).map((x, j) => ({ n: at(names.cols, j), x }))).filter((x): x is { n: string; x: number } => x.x !== null);
  const restText = rest.map((x) => (more ? `${num(x.x)} ${g.goods} stay at plant ${x.n}` : `shop ${x.n} gets ${num(x.x)} ${g.goods} less than it wants`)).join(', and ');
  const falls = move.path.filter((_, i) => i % 2 === 1);
  const side = more ? 'shop' : 'plant';
  return {
    prompt: {
      text: `${g.firm} sends ${g.goods} from the plants A, B and C to the shops P, Q and R. The table shows the cost of sending a ${g.one}, and the week’s supply and demand.\n\n(a) What has to be added to the table before it can be solved, and what does it stand for?\n(b) Make a first plan by the least cost method, and find its cost.\n(c) Test the plan, and improve it until the cost is lowest. ${more ? 'Where do goods stay behind?' : 'Which orders are not met in full?'}\n(d) ${more ? `From next week, each ${g.one} that stays at a plant costs ${inr(fee)} for a hired store` : `From next week, each ${g.one} that is not delivered costs ${inr(fee)} in lost goodwill`}. Does the plan change? What is the total cost then?`,
      tables: [freightTable(p)],
    },
    conventions: ['In (b), the real routes are loaded first and the dummy takes what is left.', 'The row figure of plant A is nil.', 'If several empty routes would save money, the one with the lowest figure is used first.', `Until (d), ${more ? 'goods that stay behind' : 'orders that are not met'} cost nothing.`],
    checkpoints: [
      plainCheck('gap', `${g.goods.charAt(0).toUpperCase()}${g.goods.slice(1)} in the dummy line`, gap, 'Add up supply and demand, and compare.'),
      rupeeCheck('first', 'Cost of the first plan', first, 'Begin with the cheapest real route of the whole table. The dummy line costs nothing.'),
      rupeeCheck('less', 'Saving through the improvement', less, 'Saving for each unit on the best empty route × the lowest load that falls on the loop.'),
      rupeeCheck('best', 'Lowest cost of freight', z, 'First cost less the saving.', (o) => (o.first ?? 0) - (o.less ?? 0)),
      rupeeCheck('all', 'Total cost with the charge of (d)', z + fee * gap, 'The same charge falls on every unit in the dummy line.', (o) => (o.best ?? 0) + fee * (o.gap ?? 0)),
    ],
    answer: [
      { text: `**(a) Dummy**\nSupply is ${num(add(p.supply))} and demand ${num(add(p.demand))}. A **dummy ${side}** with **${num(gap)} ${g.goods}** is added, with costs of nil. ${more ? 'Its loads are goods that stay at the plants.' : 'Its loads are orders that are not met.'}` },
      { text: `**(b) Least cost method**\nOrder of the loads: ${s.order.map((c) => `${route(names, c)} ${num(loadAt(s.loads, c))}`).join(', ')}.`, tables: [planTable(`First plan (${g.goods} × ₹)`, q, s.loads, names)] },
      { text: `Cost: ${costText(q, s.loads)} = **${inr(first)}**.` },
      { text: `**(c) Test and improvement**\nThe plan has ${q.supply.length} + ${q.demand.length} − 1 = 6 used routes.\n${lineText(m1, names)}\n\nCost − u − v on the empty routes:\n${testText(q, s.loads, m1, names)}\n\nThe lowest figure is ${signed(w.value)} on route ${route(names, w.cell)}. Loop: ${loopText(move.path, names)}. The loads that fall are ${falls.map((c) => num(loadAt(s.loads, c))).join(' and ')}, so ${num(move.moved)} ${g.goods} are moved. This saves ${num(move.moved)} × ${per} = **${inr(less)}**.`, tables: [planTable(`Second plan (${g.goods} × ₹)`, q, best, names)] },
      { text: `Cost: ${num(first)} − ${num(less)} = **${inr(z)}**.\n\nSecond test:\n${lineText(m2, names)}\n${testText(q, best, m2, names)}\nAll figures are above nil, so this plan alone has the lowest cost. In it, ${restText}.` },
      { text: `**(d) A charge on the dummy line**\nThe plan does not change. In every plan ${num(gap)} ${g.goods} ${more ? 'stay behind' : 'are not delivered'}, and each costs the same ${inr(fee)}, so every plan becomes dearer by ${num(gap)} × ${fee} = ${inr(gap * fee)}. Total: ${num(z)} + ${num(gap * fee)} = **${inr(z + gap * fee)}**. It would be different if the charge were not the same ${more ? 'at each plant' : 'for each shop'}.` },
    ],
    guide: [
      step(1, `Dummy ${side} with ${num(gap)} ${g.goods} added and explained`),
      step(1, 'Loads placed in the order of the costs'),
      step(1, `First plan costed at ${inr(first)}`),
      step(1, `Row and column figures found, and route ${route(names, w.cell)} chosen`),
      step(1, `Loop drawn, ${num(move.moved)} ${g.goods} moved and ${inr(less)} saved`),
      step(1, `Second test made, with the lowest cost of ${inr(z)} and the meaning of the dummy’s loads`),
      step(1, 'Shown that an equal charge leaves the plan as it is, and the total found'),
    ],
    watch: [
      `The dummy goes on the side that is short: here a ${side}.`,
      'The dummy routes are part of the test like all others, with a cost of nil.',
      'A loop may pass through the dummy line.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const p = readSheet(s);
  const q = level(p);
  const [first, z] = [costOf(q, start(p, q).loads), lowest(q)];
  const gap = Math.abs(add(p.supply) - add(p.demand));
  return z !== null && agrees(s, { gap, first, less: first - z, best: z, all: z + gap * grab(s, /costs ₹ ([\d,]+)/) });
}

export const gapUnit = unitsFor('T14')(2, 'Supply and demand that differ', 'The dummy, a first plan by least cost, test and improvement, and a charge on the dummy’s loads', { build, verify });
