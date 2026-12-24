/** T14.d4: a first plan with a route too few: where the nil load goes, the test, and one improvement. */
import type { Rng } from '@/generators/rng';
import { chances, costOf, leastCost, loop, northWest, optimise, potentials, shift, tieUp, vogel, worstChance, type Cell, type Freight } from '@/engine/operations/transport';
import { drawFreight, freightTable, again } from '@/generators/T/T14.shared';
import type { DeskSheet } from '../types';
import { agrees, inr, num, step, unitsFor } from './kit';
import { at, plainCheck, rupeeCheck } from './T12.kit';
import { WORLD, costText, lineText, loadAt, loopText, namesOf, planTable, readSheet, route, signed, testText } from './T14.kit';

const kAt = (p: Freight, [r, c]: Cell) => at(at(p.cost, r), c);
/** The lowest cost, reached from another start where there is one. */
const lowest = (p: Freight): number => {
  const s = [northWest(p), vogel(p)].find((x) => !x.degenerate) ?? northWest(p);
  const plans = optimise(p, tieUp(p, s.loads).loads);
  return costOf(p, at(plans, plans.length - 1));
};

const build = again(120, (rng: Rng): DeskSheet | null => {
  const p = drawFreight(rng, 3, 3, { low: 3, high: 20 });
  if (!p) return null;
  const s = leastCost(p);
  if (s.tie || !s.degenerate) return null;
  const t = tieUp(p, s.loads);
  if (t.tie || t.put.length !== 1) return null;
  const nil = at(t.put, 0);
  const cheaper = s.loads.flatMap((r, i) => r.flatMap((x, j): Cell[] => (x === null && kAt(p, [i, j]) < kAt(p, nil) ? [[i, j]] : []))).sort((a, b) => kAt(p, a) - kAt(p, b));
  if (cheaper.length === 0) return null;
  const plans = optimise(p, t.loads);
  const w = worstChance(p, t.loads);
  if (plans.length !== 2 || !w || w.tie || w.value > -2) return null;
  const move = shift(t.loads, w.cell);
  const best = at(plans, 1);
  const [m1, m2, test] = [potentials(p, t.loads), potentials(p, best), chances(p, best)];
  if (!move || move.moved === 0 || !m1 || !m2 || !test || test.flat().some((x) => x !== null && x <= 0)) return null;
  const falls = move.path.filter((_, i) => i % 2 === 1);
  if (falls.filter((c) => loadAt(t.loads, c) === move.moved).length > 1) return null;
  const names = namesOf(p, 3, 3);
  const g = rng.pick(WORLD);
  const goods = g.goods.charAt(0).toUpperCase() + g.goods.slice(1);
  const [first, z] = [costOf(p, s.loads), costOf(p, best)];
  const per = -w.value;
  const less = per * move.moved;
  const from = route(names, w.cell);
  // The load that emptied a plant and filled a shop at the same moment.
  const [supply, demand] = [[...p.supply], [...p.demand]];
  const both = s.order.find((c, i) => {
    const x = loadAt(s.loads, c);
    supply[c[0]] = at(supply, c[0]) - x;
    demand[c[1]] = at(demand, c[1]) - x;
    return i < s.order.length - 1 && supply[c[0]] === 0 && demand[c[1]] === 0;
  });
  if (!both) return null;
  const stays = loadAt(best, nil) === 0 && at(at(best, nil[0]), nil[1]) !== null;
  return {
    prompt: {
      text: `${g.firm} sends ${g.goods} from the plants A, B and C to the shops P, Q and R. The table shows the cost of sending a ${g.one}, and the supply and demand of a week.\n\n(a) Make a first plan by the least cost method, and find its cost.\n(b) Why can this plan not be tested as it stands? Put it right, and explain your choice of route.\n(c) Test the plan with row and column figures, and improve it until the cost is lowest. Prove that it is.`,
      tables: [freightTable(p)],
    },
    conventions: ['A nil load goes on the cheapest empty route that makes no loop with the used routes.', 'The row figure of plant A is nil.', 'If several empty routes would save money, the one with the lowest figure is used first.'],
    checkpoints: [
      rupeeCheck('first', 'Cost of the first plan', first, 'Begin with the cheapest route of the whole table. Close every row and column that is finished.'),
      rupeeCheck('per', `Saving for each ${g.one} on the empty route that should be used`, per, 'Cost − u − v for each empty route. The route with the nil load counts as used.'),
      plainCheck('moved', `${goods} moved onto this route`, move.moved, 'Mark the corners of the loop + and − in turn. The lowest load with a − sets the limit.'),
      rupeeCheck('less', 'Saving in all', less, 'Saving for each unit × quantity moved.', (o) => (o.per ?? 0) * (o.moved ?? 0)),
      rupeeCheck('best', 'Lowest cost of the week', z, 'First cost less the saving.', (o) => (o.first ?? 0) - (o.less ?? 0)),
    ],
    answer: [
      { text: `**(a) First plan**\nOrder of the loads: ${s.order.map((c) => `${route(names, c)} ${num(loadAt(s.loads, c))}`).join(', ')}.`, tables: [planTable(`First plan (${g.goods} × ₹)`, p, s.loads, names)] },
      { text: `Cost: ${costText(p, s.loads)} = **${inr(first)}**.` },
      { text: `**(b) A route too few**\nThe test needs 3 + 3 − 1 = 5 used routes, but the plan has only 4. The load on ${route(names, both)} emptied plant ${at(names.rows, both[0])} and filled shop ${at(names.cols, both[1])} at the same moment. The plan is **degenerate**: it can be carried out, but the row and column figures cannot all be found.\n\nA **nil load** closes the gap. It must go on an empty route that makes no loop with the used ones.\n${cheaper.map((c) => `- ${route(names, c)} at ${inr(kAt(p, c))} makes a loop: ${(loop(s.loads, c) ?? []).map((y) => route(names, y)).join(', ')}. It will not do.`).join('\n')}\n- **${route(names, nil)}** at ${inr(kAt(p, nil))} is the next cheapest and makes no loop. It gets the load 0 and counts as used. The cost stays the same.` },
      { text: `**(c) Test and improvement**\n${lineText(m1, names)}\n\nCost − u − v on the empty routes:\n${testText(p, t.loads, m1, names)}\n\nRoute ${from} has ${signed(w.value)}, the lowest figure, so each ${g.one} on it saves **${inr(per)}**.\n\nLoop: ${loopText(move.path, names)}. The loads that fall are ${falls.map((c) => num(loadAt(t.loads, c))).join(' and ')}, so **${num(move.moved)} ${g.goods}** are moved.`, tables: [planTable(`Second plan (${g.goods} × ₹)`, p, best, names)] },
      { text: `Saving: ${num(move.moved)} × ${per} = **${inr(less)}**. Cost: ${num(first)} − ${num(less)} = **${inr(z)}**.${stays ? ` Route ${route(names, nil)} keeps its nil load.` : ''}\n\nSecond test:\n${lineText(m2, names)}\n${testText(p, best, m2, names)}\nNo figure is nil or below, so this plan alone has the lowest cost.` },
    ],
    guide: [
      step(1, 'Loads placed in the order of the costs'),
      step(1, `First plan costed at ${inr(first)}`),
      step(1, 'Used routes counted, 4 in place of 5, and the plan named as degenerate'),
      step(1, `Nil load put on ${route(names, nil)}, or on another route that makes no loop, with the reason`),
      step(1, `Row and column figures found, and the empty routes tested`),
      step(1, `Loop drawn and ${num(move.moved)} ${g.goods} moved onto ${from}`),
      step(1, `Lowest cost of ${inr(z)} found and proved by a second test`),
    ],
    watch: [
      'The cheapest empty route is not always the right place for the nil load. Look for a loop first.',
      'The route with the nil load counts as used: u + v equals its cost.',
      'A nil load can lie on the loop. On a + corner it becomes a real load.',
    ],
  };
});

function verify(s: DeskSheet): boolean {
  const p = readSheet(s);
  const start = leastCost(p);
  const [first, z] = [costOf(p, start.loads), lowest(p)];
  const w = worstChance(p, tieUp(p, start.loads).loads);
  return start.degenerate && w !== null && agrees(s, { first, per: -w.value, moved: (first - z) / -w.value, less: first - z, best: z });
}

export const thinUnit = unitsFor('T14')(4, 'A first plan with a route too few', 'The least cost method, a degenerate plan put right with a nil load, its test, and one improvement with proof', { build, verify });
