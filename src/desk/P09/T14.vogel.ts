/** T14.d1: a balanced table: Vogel's method, the test, one improvement, and a toll on one plant. */
import type { Rng } from '@/generators/rng';
import { chances, costOf, leastCost, northWest, optimise, potentials, shift, vogel, worstChance } from '@/engine/operations/transport';
import { drawFreight, freightTable } from '@/generators/T/T14.shared';
import type { DeskSheet } from '../types';
import { agrees, inr, num, step, unitsFor } from './kit';
import { at, grab, plainCheck, rupeeCheck } from './T12.kit';
import { WORLD, costText, lineText, loadAt, loopText, namesOf, planTable, readSheet, route, signed, testText, vogelTable } from './T14.kit';

/** The lowest cost, reached from another start than the one in the answer. */
const lowest = (p: Parameters<typeof costOf>[0]): number | null => {
  const start = [northWest(p), leastCost(p)].find((s) => !s.degenerate);
  if (!start) return null;
  const plans = optimise(p, start.loads);
  return costOf(p, at(plans, plans.length - 1));
};

function build(rng: Rng): DeskSheet | null {
  const p = drawFreight(rng, 3, rng.int(3, 4), { low: 4, high: 24 });
  if (!p) return null;
  const n = p.demand.length;
  const v = vogel(p);
  if (v.tie || v.degenerate) return null;
  const plans = optimise(p, v.loads);
  const w = worstChance(p, v.loads);
  if (plans.length !== 2 || !w || w.tie || w.value > -2) return null;
  const move = shift(v.loads, w.cell);
  const best = at(plans, 1);
  const [m1, m2, test] = [potentials(p, v.loads), potentials(p, best), chances(p, best)];
  if (!move || !m1 || !m2 || !test || test.flat().some((x) => x !== null && x <= 0) || best.flat().includes(0) || lowest(p) === null) return null;
  const names = namesOf(p, 3, n);
  const g = rng.pick(WORLD);
  const [first, z] = [costOf(p, v.loads), costOf(p, best)];
  const per = -w.value;
  const k = rng.int(0, 2);
  const toll = rng.int(2, 6);
  const own = at(p.supply, k);
  const from = route(names, w.cell);
  const falls = move.path.filter((_, i) => i % 2 === 1);
  const empty = falls.find((c) => loadAt(v.loads, c) === move.moved);
  if (!empty) return null;
  return {
    prompt: {
      text: `${g.firm} has three plants, A, B and C, and ${n === 3 ? 'three shops, P, Q and R' : 'four shops, P, Q, R and S'}. The table shows the cost of sending a ${g.one} on each route, and the ${g.goods} supplied and needed in a week.\n\n(a) Make a first plan by Vogel’s method, and find its cost.\n(b) Test the plan with row and column figures.\n(c) Improve it until the cost is lowest, and prove that it is.\n(d) A new toll adds ${inr(toll)} to the cost of each ${g.one} that leaves plant ${at(names.rows, k)}, whatever the shop. What does the best plan cost now?`,
      tables: [freightTable(p)],
    },
    conventions: ['The row figure of plant A is nil.', 'Penalties are worked out again after each load.', 'If several empty routes would save money, the one with the lowest figure is used first.'],
    checkpoints: [
      rupeeCheck('first', 'Cost of the first plan by Vogel’s method', first, 'Load × cost for each used route. Check first that the loads add up to supply and demand.'),
      rupeeCheck('per', `Saving for each ${g.one} on the empty route that should be used`, per, 'Cost − u − v for each empty route. Look for a figure below nil.'),
      plainCheck('moved', `${g.goods.charAt(0).toUpperCase()}${g.goods.slice(1)} moved onto this route`, move.moved, 'Mark the corners of the loop + and − in turn. The lowest load with a − sets the limit.'),
      rupeeCheck('best', 'Lowest cost of the week', z, 'First cost less saving for each unit × quantity moved.', (o) => (o.first ?? 0) - (o.per ?? 0) * (o.moved ?? 0)),
      rupeeCheck('toll', 'Cost of the best plan with the toll', z + toll * own, `Plant ${at(names.rows, k)} has to send all it has in any plan.`, (o) => (o.best ?? 0) + toll * own),
    ],
    answer: [
      { text: `**(a) First plan**\nSupply and demand are both ${num(p.supply.reduce((a, b) => a + b, 0))}, so no dummy is needed. The penalty of a line is the difference between its two lowest open costs. The highest one is in bold.`, tables: [vogelTable(v.steps, v.loads, names), planTable(`First plan (${g.goods} × ₹)`, p, v.loads, names)] },
      { text: `Cost: ${costText(p, v.loads)} = **${inr(first)}**.` },
      { text: `**(b) Test**\nThe plan has 3 + ${n} − 1 = ${2 + n} used routes, so it can be tested. On each used route u + v = cost, with u = 0 for plant A.\n${lineText(m1, names)}\n\nCost − u − v on the empty routes:\n${testText(p, v.loads, m1, names)}\n\nRoute ${from} has ${signed(w.value)}, so each ${g.one} on it saves **${inr(per)}**. The plan is not the best yet.` },
      { text: `**(c) Improvement**\nLoop: ${loopText(move.path, names)}. The loads that fall are ${falls.map((c) => num(loadAt(v.loads, c))).join(' and ')}, so **${num(move.moved)} ${g.goods}** are moved. Route ${route(names, empty)} becomes empty.`, tables: [planTable(`Second plan (${g.goods} × ₹)`, p, best, names)] },
      { text: `Saving: ${num(move.moved)} × ${per} = ${inr(per * move.moved)}. Cost: ${num(first)} − ${num(per * move.moved)} = **${inr(z)}**.\n\nSecond test:\n${lineText(m2, names)}\n${testText(p, best, m2, names)}\nNo figure is below nil, so the plan has the lowest cost. None is nil either, so it is the only one.` },
      { text: `**(d) The toll**\nPlant ${at(names.rows, k)} sends its ${num(own)} ${g.goods} in any plan, so every plan becomes dearer by ${num(own)} × ${toll} = ${inr(own * toll)}. The best plan stays the same and costs ${num(z)} + ${num(own * toll)} = **${inr(z + toll * own)}**.` },
    ],
    guide: [
      step(1, 'Penalties worked out, and the first loads placed in the lines with the highest ones'),
      step(1, `First plan complete, with a cost of ${inr(first)}`),
      step(1, 'Row and column figures found from the used routes'),
      step(1, `Empty routes tested, and route ${from} chosen`),
      step(1, `Loop drawn and ${num(move.moved)} ${g.goods} moved`),
      step(1, `Lowest cost of ${inr(z)} found and proved by a second test`),
      step(1, `Toll added for all ${g.goods} of plant ${at(names.rows, k)}, with the plan unchanged`),
    ],
    watch: [
      'Work out the penalties again after each load, without the closed row or column.',
      'Row and column figures may be below nil. Taking off such a figure means adding.',
      'Only the loads marked − limit the quantity that is moved.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const p = readSheet(s);
  const first = costOf(p, vogel(p).loads);
  const z = lowest(p);
  if (z === null) return false;
  const [per, moved] = [s.checkpoints.find((c) => c.id === 'per')?.value ?? 0, s.checkpoints.find((c) => c.id === 'moved')?.value ?? 0];
  const plant = /leaves plant ([ABC])/.exec(s.prompt.text)?.[1] ?? '';
  return first - per * moved === z && agrees(s, { first, per, moved, best: z, toll: z + grab(s, /adds ₹ ([\d,]+)/) * at(p.supply, 'ABC'.indexOf(plant)) });
}

export const vogelUnit = unitsFor('T14')(1, 'The cheapest plan from Vogel’s method', 'A first plan by Vogel’s method, its test, one improvement with proof, and the effect of a toll', { build, verify });
