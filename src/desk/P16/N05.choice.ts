/** N05.d3: several best plans, a mix that a small carrier can bear, and a hill road that decides between them. */
import type { Rng } from '@/generators/rng';
import { improveAll } from '@/engine/operations/freightCases';
import { chances, costOf, leastCost, loop, potentials, shift, used, type Cell, type Loads } from '@/engine/operations/transport';
import { readPlan, readRoute } from '@/generators/N/N04.shared';
import type { DeskSheet } from '../types';
import { agrees, inr, num, step, unitsFor } from './kit';
import { START, at, costText, drawProblem, drawUntil, emptyCells, freightTable, grab, intro, listAnd, loadAt, loopText, namesOf, pickWorld, plainCheck, planPart, readSheet, route, rupeeCheck, falls, testPart } from './N04.kit';

const moveBy = (x: Loads, path: readonly Cell[], n: number): Loads => x.map((r, i) => r.map((v, j) => {
  const k = path.findIndex((c) => c[0] === i && c[1] === j);
  return k < 0 ? v : (v ?? 0) + (k % 2 === 0 ? n : -n);
}));

function build(rng: Rng): DeskSheet | null {
  const w = pickWorld(rng);
  const p = drawProblem(rng, 3, 3, { low: 5, high: 22, least: 20 });
  const plans = p && improveAll(p, leastCost(p).loads);
  if (!p || !plans) return null;
  const x = at(plans, plans.length - 1);
  const [m, test] = [potentials(p, x), chances(p, x)];
  if (!m || !test || used(x).length !== 5 || x.flat().includes(0)) return null;
  const nil = emptyCells(x).filter((c) => loadAt(test, c) === 0);
  const cell = nil[0];
  const move = cell && shift(x, cell);
  if (nil.length !== 1 || !cell || !move || move.moved < 20) return null;
  const n = rng.step(10, move.moved - 5, 5);
  // The hill road is a route that loses goods on the loop.
  const hill = rng.pick(falls(move.path));
  const mix = moveBy(x, move.path, n);
  const names = namesOf(p, 3, 3);
  const [pct, more] = [rng.pick([10, 20, 25]), rng.step(8, 24, 4)];
  const saved = (n * more * pct) / 100;
  const fee = saved + rng.pick([-40, -30, -20, -10, 10, 20, 30, 40]);
  if (!Number.isInteger(saved) || fee < 20) return null;
  const [old, now] = [loadAt(x, hill), loadAt(mix, hill)];
  const [a, b] = [route(names, cell), route(names, hill)];
  const z = costOf(p, x);
  const net = saved - fee;
  const second = move.loads;
  return {
    prompt: {
      text: `${intro(w, p)} The second table shows the plan of the firm.\n\n(a) Find the cost of this plan, and prove that no plan is cheaper. Is it the only best plan?\n(b) Give a second best plan that differs from the first as much as possible.\n(c) The carrier on route ${a} has room for only ${n} ${w.goods} a week. Give the best plan that uses all of this room. Why does it cost the same?\n(d) Route ${b} crosses a hill road. In ${pct}% of the weeks it is closed, and then each ${w.one} on it costs ${inr(more)} more by another way. The carrier on ${a} charges ${inr(fee)} for each week in which the firm uses its lorry, on top of the freight. Should the firm change from its present plan to the plan of part (c)? Name one more point to ask about.`,
      tables: [freightTable(p), { caption: 'Plan now', head: ['From', 'P', 'Q', 'R'], rows: x.map((r, i) => [at(names.rows, i), ...r.map((v) => (v === null ? '—' : num(v)))]) }],
    },
    conventions: [START, 'In (d), use the average extra cost of a week: share of closed weeks × units on the hill road × extra cost.'],
    checkpoints: [
      rupeeCheck('z', 'Cost of the present plan', z, 'Load × freight for each used route.'),
      plainCheck('moved', `Most that can go over route ${a}`, move.moved, 'Draw the loop of this route. The lowest load with a − sets the limit.'),
      plainCheck('hill', `Load on route ${b} in the plan of part (c)`, now, `On the loop this route loses what ${a} gains.`),
      rupeeCheck('saved', 'Average extra cost that is avoided in a week', saved, `Share of closed weeks × ${w.goods} taken off the hill road × extra cost.`, (o) => ((old - (o.hill ?? 0)) * more * pct) / 100),
      rupeeCheck('net', 'Difference between this saving and the charge of the carrier', Math.abs(net), 'Compare the average saving of a week with the charge of a week.', (o) => Math.abs((o.saved ?? 0) - fee)),
    ],
    answer: [
      planPart('**(a) Cost and proof**', 'Plan now (load × ₹)', p, x, names),
      { text: `Cost: ${costText(p, x)} = **${inr(z)}**.\n\n${testPart(p, x, m, names)}\n\nNo index is below nil, so no plan is cheaper. But ${a} has the index **0**. So this is not the only best plan.` },
      planPart(`**(b) Second best plan**\nLoop: ${loopText(move.path, names)}. The loads that fall are ${listAnd(falls(move.path).map((c) => num(loadAt(x, c))))}, so at most **${num(move.moved)} ${w.goods}** can be moved.`, 'Second best plan (load × ₹)', p, second, names),
      { text: `Its cost is ${costText(p, second)} = ${inr(z)}, as before.` },
      planPart(`**(c) A mix of both**\nOnly ${n} ${w.goods} are moved round the same loop. Route ${b} then carries ${num(old)} − ${n} = **${num(now)}**.`, `Plan with ${n} on ${a} (load × ₹)`, p, mix, names),
      { text: `It costs ${inr(z)} too. Each ${w.one} moved round the loop changes the cost by nil. So it does not matter how many are moved, up to ${num(move.moved)}.` },
      { text: `**(d) Which plan?**\nThe freight is equal, so other costs decide. On the hill road, the average extra cost of a week is\n- now: ${pct}% × ${num(old)} × ${more} = ${inr((old * more * pct) / 100)}\n- in the plan of (c): ${pct}% × ${num(now)} × ${more} = ${inr((now * more * pct) / 100)}\nThe change avoids **${inr(saved)}** a week. The new carrier charges ${inr(fee)}.\n\n**Advice:** ${net > 0 ? `change to the plan of part (c). It is better by ${inr(net)} a week on average. It also spreads the goods over more carriers, so a closed road does less harm.` : `keep the present plan as long as the carrier charges ${inr(fee)}. The change would cost ${inr(-net)} a week more on average. The firm can offer the carrier up to ${inr(saved)} a week. If late goods annoy the customers, that is a further reason to go on talking.`}\nThe firm should also ask how often the new carrier is late, and how long a closure of the road lasts. An average hides a bad month in the rains.` },
    ],
    guide: [
      step(1, `Present plan costed at ${inr(z)}`),
      step(1, 'Row and column figures and all indices, with none below nil'),
      step(1, `Index of nil on ${a} read as a second best plan`),
      step(1, `Loop drawn and ${num(move.moved)} ${w.goods} moved`),
      step(1, `Mix with ${n} on ${a}, and the reason for the equal cost`),
      step(1, `Average extra cost of ${inr(saved)} compared with ${inr(fee)}`),
      step(1, 'Clear advice with a further point to ask about'),
    ],
    watch: [
      'An index of nil does not lower the cost. It opens a choice.',
      'In a mix, the totals of all rows and columns must still be kept.',
      'Only the units that leave the hill road avoid the extra cost.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const [p, x] = [readSheet(s), readPlan(s)];
  const a = readRoute(/carrier on route (\S+) has room/.exec(s.prompt.text)?.[1]);
  const b = readRoute(/\(d\) Route (\S+) crosses/.exec(s.prompt.text)?.[1]);
  const path = loop(x, a) ?? [];
  const n = grab(s, /room for only (\d+)/);
  const [pct, more] = [grab(s, /In (\d+)% of the weeks/), grab(s, /on it costs ₹ (\d+) more/)];
  const mix = moveBy(x, path, n);
  if (costOf(p, mix) !== costOf(p, x)) return false;
  return agrees(s, { z: costOf(p, x), moved: Math.min(...falls(path).map((c) => loadAt(x, c))), hill: loadAt(mix, b), saved: (n * more * pct) / 100, net: Math.abs((n * more * pct) / 100 - grab(s, /charges ₹ ([\d,]+) for each week/)) });
}
export const choiceUnit = unitsFor('N05')(3, 'Two best plans and a hill road', 'The proof of a plan, a second best plan and a mix of both, and a choice by the risk of a closed road', { build: drawUntil(build, 6000), verify });
