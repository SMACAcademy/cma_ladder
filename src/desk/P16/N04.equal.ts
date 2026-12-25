/** N04.d2: an improvement in which two loads fall to nil at once: the nil load, the second test, and what the nil load means. */
import type { Rng } from '@/generators/rng';
import { bestPlan } from '@/engine/operations/freightCases';
import { chances, costOf, leastCost, northWest, potentials, shift, used, worstChance, type Cell, type Loads } from '@/engine/operations/transport';
import type { DeskSheet } from '../types';
import { agrees, inr, num, step, unitsFor } from './kit';
import { START, WORST_FIRST, at, cap, costText, drawProblem, drawUntil, falls, freightTable, intro, loadAt, loopPart, namesOf, pickWorld, plainCheck, planPart, rateOf, readSheet, route, rupeeCheck, sameCell, signed, sum, testPart } from './N04.kit';
import { readPlan } from '@/generators/N/N04.shared';

const put = (x: Loads, cell: Cell, v: number | null): Loads => x.map((r, i) => r.map((y, j) => (i === cell[0] && j === cell[1] ? v : y)));

function build(rng: Rng): DeskSheet | null {
  const w = pickWorld(rng);
  const p = drawProblem(rng, 3, 3, { low: 4, high: 22, least: 10, most: 60 });
  if (!p) return null;
  const s = rng.bool() ? leastCost(p) : northWest(p);
  const first = worstChance(p, s.loads);
  if (s.degenerate || !first || first.tie || first.value > -2) return null;
  const move = shift(s.loads, first.cell);
  if (!move || move.moved < 10) return null;
  const gone = falls(move.path).filter((c) => loadAt(s.loads, c) === move.moved).sort((a, b) => rateOf(p, a) - rateOf(p, b));
  const [keep, other] = gone;
  if (gone.length !== 2 || !keep || !other || rateOf(p, keep) === rateOf(p, other)) return null;
  const bare = put(put(move.loads, keep, null), other, null);
  const [best, alt] = [put(bare, keep, 0), put(bare, other, 0)];
  // Whichever of the two routes keeps the nil load, the test must prove the plan.
  const tests = [best, alt].map((x) => chances(p, x));
  if (tests.some((t) => !t || t.flat().some((x) => x !== null && x <= 0))) return null;
  const [m1, m2] = [potentials(p, s.loads), potentials(p, best)];
  if (!m1 || !m2) return null;
  const names = namesOf(p, 3, 3);
  const [z0, z] = [costOf(p, s.loads), costOf(p, best)];
  const per = -first.value;
  const n = sum(p.supply);
  const plan = freightTable(p);
  return {
    prompt: {
      text: `${intro(w, p)} The second table shows the plan that is used now.\n\n(a) What does the plan cost? Test it with row and column figures.\n(b) Improve it. What is special about the loads that fall on the loop?\n(c) Make the plan ready for the next test, and prove that it is the best. What does it cost?\n(d) The storekeeper sees the load “0” in your table and asks whether an empty lorry has to be sent. What do you answer?`,
      tables: [plan, { caption: 'Plan now', head: ['From', 'P', 'Q', 'R'], rows: s.loads.map((r, i) => [at(names.rows, i), ...r.map((x) => (x === null ? '—' : num(x)))]) }],
    },
    conventions: [START, WORST_FIRST, 'If a nil load is needed, it stays on the emptied route with the lower freight.'],
    checkpoints: [
      rupeeCheck('z0', 'Cost of the plan now', z0, 'Load × freight for each of the five routes.'),
      rupeeCheck('per', `Saving for one ${w.one} on the route that should be used`, per, 'Freight − u − v for the four empty routes. Look for the lowest figure.'),
      plainCheck('moved', `${cap(w.goods)} moved round the loop`, move.moved, 'Mark the corners + and − in turn. The lowest load with a − sets the limit.'),
      rupeeCheck('less', 'Saving in all', per * move.moved, 'Saving for one unit × quantity moved.', (o) => (o.per ?? 0) * (o.moved ?? 0)),
      rupeeCheck('z', 'Cost of the best plan', z, 'Cost now less the saving.', (o) => (o.z0 ?? 0) - (o.less ?? 0)),
    ],
    answer: [
      planPart('**(a) Cost and test**', 'Plan now (load × ₹)', p, s.loads, names),
      { text: `Cost: ${costText(p, s.loads)} = **${inr(z0)}**.\n\n${testPart(p, s.loads, m1, names)}\n\nRoute ${route(names, first.cell)} has the index ${signed(first.value)}. Each ${w.one} moved onto it saves **${inr(per)}**.` },
      { text: `**(b) Improvement**\n${loopPart(move.path, s.loads, names, w, move.moved)}\nTwo loads, on ${route(names, keep)} and ${route(names, other)}, fall to nil **at the same time**. One route comes in and two go out, so only 4 routes carry goods.\nSaving: ${num(move.moved)} × ${per} = **${inr(per * move.moved)}**.` },
      planPart(`**(c) Nil load and second test**\nThe test needs 3 + 3 − 1 = 5 used routes. The plan has become **degenerate** on the way. One of the two emptied routes keeps a nil load, often written ε. Here it is **${route(names, keep)}**, with the lower freight of ${inr(rateOf(p, keep))}. No loop can be drawn from it over the other four.`, 'New plan (load × ₹)', p, best, names),
      { text: `${testPart(p, best, m2, names)}\n\nEvery index is above nil, so this is the best plan. Cost: ${num(z0)} − ${num(per * move.moved)} = **${inr(z)}**, for ${num(n)} ${w.goods}.` },
      { text: `**(d) Answer to the storekeeper**\nNo. The 0 is only a mark. It makes the route count as used, so that all row and column figures can be found. Nothing travels on ${route(names, keep)}, and it costs nothing. The plan to be carried out has four routes: ${used(best).filter((c) => !sameCell(c, keep)).map((c) => `${route(names, c)} ${num(loadAt(best, c))}`).join(', ')}.` },
    ],
    guide: [
      step(1, `Plan costed at ${inr(z0)}`),
      step(1, `Row and column figures found, and route ${route(names, first.cell)} chosen`),
      step(1, `Loop drawn and ${num(move.moved)} ${w.goods} moved`),
      step(1, 'Seen that two loads fall to nil together, so that a route is missing'),
      step(1, 'Nil load put on an emptied route, with the reason'),
      step(1, `Second test as proof, and the cost of ${inr(z)}`),
      step(1, 'Nil load explained as a mark, with the four real loads'),
    ],
    watch: [
      'Do not strike out both emptied routes. The next test would lack a figure.',
      'The route with the nil load is treated as used: u + v equals its freight.',
      'The nil load may stand on either of the two emptied routes. The indices differ then, but the plan and its cost are the same.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const p = readSheet(s);
  const x = readPlan(s);
  const z0 = costOf(p, x);
  const z = bestPlan(p)?.cost ?? NaN;
  const w = worstChance(p, x);
  return w !== null && agrees(s, { z0, per: -w.value, moved: (z0 - z) / -w.value, less: z0 - z, z });
}
export const equalUnit = unitsFor('N04')(2, 'Two loads that fall to nil at once', 'A plan tested and improved, the nil load that the next test needs, the proof, and its meaning in practice', { build: drawUntil(build, 1500), verify });
