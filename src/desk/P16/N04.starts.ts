/** N04.d1: three first plans, their distance from the best one, the test with a loop, and whether a weekly test is worth its cost. A whole exam question. */
import type { Rng } from '@/generators/rng';
import { bestPlan, improveAll, leastCostByRule, onlyBest, vogelByRule } from '@/engine/operations/freightCases';
import { costOf, northWest, potentials, shift, worstChance } from '@/engine/operations/transport';
import { toDecimals } from '@/engine/math/round';
import type { DeskSheet } from '../types';
import { agrees, inr, num, step, unitsFor } from './kit';
import { CLOSED, START, TIES_LEAST, TIES_VOGEL, WORST_FIRST, at, costText, drawProblem, drawUntil, freightTable, grab, intro, loadAt, loopPart, namesOf, pickWorld, planPart, readSheet, route, rupeeCheck, signed, sum, testPart, vogelTable } from './N04.kit';

function build(rng: Rng): DeskSheet | null {
  const w = pickWorld(rng);
  const p = drawProblem(rng, 3, 4, { low: 5, high: 24, least: 20 });
  if (!p) return null;
  const [nw, lc, vo] = [northWest(p), leastCostByRule(p), vogelByRule(p)];
  if (nw.degenerate || lc.degenerate || vo.degenerate || lc.open || vo.open) return null;
  const [n, l, v] = [costOf(p, nw.loads), costOf(p, lc.loads), costOf(p, vo.loads)];
  const plans = improveAll(p, vo.loads);
  const best = plans?.[1];
  const first = worstChance(p, vo.loads);
  if (!plans || plans.length !== 2 || !best || !first || first.tie || !onlyBest(p, best) || !(v < l && l < n)) return null;
  const move = shift(vo.loads, first.cell);
  const [m1, m2] = [potentials(p, vo.loads), potentials(p, best)];
  if (!move || !m1 || !m2 || first.value > -2) return null;
  const z = costOf(p, best);
  const names = namesOf(p, 3, 4);
  const fee = rng.step(60, 240, 20);
  const weeks = rng.pick([48, 50]);
  const net = (l - z - fee) * weeks;
  if (net < 500) return null;
  const pct = (x: number) => `${toDecimals(((x - z) / z) * 100, 1)}%`;
  const from = route(names, first.cell);
  const less = -first.value * move.moved;
  return {
    prompt: {
      text: `${intro(w, p)}\n\n(a) Make a first plan by the north-west corner rule, by the least cost method and by Vogel’s method. What does each of them cost?\n(b) Take the cheapest of the three. Test it with row and column figures, draw the loop, and improve it until no empty route saves money. Prove that the result is the best plan.\n(c) By how many per cent is each first plan dearer than the best one?\n(d) At present, the planner uses the least cost method each week and does no test. With test and improvement, the planner would need more time, worth ${inr(fee)} a week. Take this week’s saving as typical for the ${weeks} weeks of a year. What does the firm gain in a year? Advise the manager, and name one doubt about the figure.`,
      tables: [freightTable(p)],
    },
    conventions: [`Least cost method: ${TIES_LEAST}`, `Vogel’s method: ${CLOSED} ${TIES_VOGEL}`, START, WORST_FIRST, 'In (c), give the percentages to one decimal place.'],
    checkpoints: [
      rupeeCheck('n', 'Cost of the north-west corner plan', n, 'Go right when a column is full, down when a row is empty. Then add up load × freight.'),
      rupeeCheck('l', 'Cost of the least cost plan', l, 'Search the whole table for the lowest open rate each time.'),
      rupeeCheck('v', 'Cost of Vogel’s plan', v, 'Check the penalties after each load. A closed row or column no longer counts.'),
      rupeeCheck('less', 'Saving through the improvement', less, 'Index of the empty route × the lowest load that falls on the loop.'),
      rupeeCheck('z', 'Cost of the best plan', z, 'Cost of Vogel’s plan less the saving.', (o) => (o.v ?? 0) - (o.less ?? 0)),
      rupeeCheck('net', 'Gain in a year', net, 'Saving against the least cost plan, less the planner’s time, for all weeks.', (o) => ((o.l ?? 0) - (o.z ?? 0) - fee) * weeks),
    ],
    answer: [
      planPart(`**(a) Three first plans**\nSupply and demand are both ${num(sum(p.supply))}. Each plan needs 3 + 4 − 1 = 6 routes.\n\n**North-west corner rule**`, 'North-west corner plan (load × ₹)', p, nw.loads, names),
      { text: `Cost: ${costText(p, nw.loads)} = **${inr(n)}**.` },
      planPart(`**Least cost method**\nOrder: ${lc.order.map((c) => `${route(names, c)} ${num(loadAt(lc.loads, c))}`).join(', ')}.`, 'Least cost plan (load × ₹)', p, lc.loads, names),
      { text: `Cost: ${costText(p, lc.loads)} = **${inr(l)}**.` },
      { text: '**Vogel’s method**\nThe highest penalty is in bold.', tables: [vogelTable(vo.steps, vo.loads, names)] },
      planPart('', 'Vogel’s plan (load × ₹)', p, vo.loads, names),
      { text: `Cost: ${costText(p, vo.loads)} = **${inr(v)}**, the lowest of the three.` },
      { text: `**(b) Test of Vogel’s plan**\n${testPart(p, vo.loads, m1, names)}\n\nRoute ${from} has the index ${signed(first.value)}, so the plan is not the best yet.\n\n${loopPart(move.path, vo.loads, names, w, move.moved)} The saving is ${num(move.moved)} × ${-first.value} = **${inr(less)}**.` },
      planPart('**Improved plan**', 'Best plan (load × ₹)', p, best, names),
      { text: `Cost: ${num(v)} − ${num(less)} = **${inr(z)}**.\n\n**Second test**\n${testPart(p, best, m2, names)}\n\nEvery index is above nil. So no other plan is as cheap.` },
      { text: `**(c) Distance from the best plan**\n- North-west corner: ${num(n)} − ${num(z)} = ${num(n - z)}, or ${pct(n)}\n- Least cost: ${num(l)} − ${num(z)} = ${num(l - z)}, or ${pct(l)}\n- Vogel: ${num(v)} − ${num(z)} = ${num(v - z)}, or ${pct(v)}` },
      { text: `**(d) Advice**\nSaving in a week: ${num(l)} − ${num(z)} = ${inr(l - z)}. Less the planner’s time: ${num(l - z)} − ${num(fee)} = ${inr(l - z - fee)}.\nIn a year: ${num(l - z - fee)} × ${weeks} = **${inr(net)}**.\n\nThe manager should have each plan tested. Starting with Vogel’s method keeps the work short, as its plan was only ${pct(v)} above the best one. The doubt: this is the saving of one week. Supply and demand change, and in some weeks the least cost plan may already be the best. The planner should note the saving for a few weeks before the figure is relied on. A spreadsheet would make the test cheaper still.` },
    ],
    guide: [
      step(1, `North-west corner and least cost plans, at ${inr(n)} and ${inr(l)}`),
      step(1, `Vogel’s plan with its penalties, at ${inr(v)}`),
      step(1, `Row and column figures found, and route ${from} chosen by its index`),
      step(1, `Loop drawn, ${num(move.moved)} ${w.goods} moved, and the cost brought down to ${inr(z)}`),
      step(1, 'Second test, with every index above nil, as the proof'),
      step(1, 'Three percentages, all measured by the best plan'),
      step(0.5, `Gain of a year found: ${inr(net)}`),
      step(0.5, 'Weekly test advised, with a doubt about the figure'),
    ],
    watch: [
      'Work out the penalties afresh after each load.',
      'Once a plan is changed, all row and column figures must be found again.',
      'The percentages are measured by the best plan, not by the first plan.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const p = readSheet(s);
  const z = bestPlan(p)?.cost ?? NaN;
  const [n, l, v] = [costOf(p, northWest(p).loads), costOf(p, leastCostByRule(p).loads), costOf(p, vogelByRule(p).loads)];
  const [fee, weeks] = [grab(s, /worth ₹ ([\d,]+) a week/), grab(s, /the (\d+) weeks/)];
  return at([n, l, v], 0) > l && agrees(s, { n, l, v, less: v - z, z, net: (l - z - fee) * weeks });
}
export const startsUnit = unitsFor('N04')(1, 'Three first plans and the best one', 'First plans by all three methods, the test with a loop, their distance from the best plan, and advice on a weekly test', { build: drawUntil(build, 1200), verify });
