/** N04.d4: the linear programme, the cost found a second way from u and v, and an extra order that two sources could make. */
import type { Rng } from '@/generators/rng';
import { bestPlan, detour, onlyBest } from '@/engine/operations/freightCases';
import { costOf, potentials, type Cell } from '@/engine/operations/transport';
import { COLS, ROWS, readPlan } from '@/generators/N/N04.shared';
import type { DeskSheet } from '../types';
import { agrees, inr, num, step, unitsFor } from './kit';
import { START, allCells, at, cap, costText, drawProblem, drawUntil, freightTable, grab, grown, intro, namesOf, pickWorld, planPart, rateOf, readSheet, rupeeCheck, signed, sum, testPart } from './N04.kit';

function build(rng: Rng): DeskSheet | null {
  const w = pickWorld(rng);
  const p = drawProblem(rng, 3, 3, { low: 5, high: 26 });
  const now = p && bestPlan(p);
  if (!p || !now || !onlyBest(p, now.loads)) return null;
  const m = potentials(p, now.loads);
  if (!m) return null;
  const c = rng.int(0, 2);
  const [r1, r2] = rng.shuffle([0, 1, 2]).slice(0, 2).sort() as [number, number];
  const [one, two]: [Cell, Cell] = [[r1, c], [r2, c]];
  const n = rng.pick([10, 15, 20]);
  const [d1, d2] = [detour(p, now.loads, one), detour(p, now.loads, two)];
  if (Math.min(d1, d2) < 3) return null;
  for (const [cell, d] of [[one, d1], [two, d2]] as const) if (bestPlan(grown(p, cell, n))?.cost !== now.cost + n * d) return null;
  const [make1, make2] = [rng.int(150, 190), rng.int(150, 190)];
  const [t1, t2] = [make1 + d1, make2 + d2];
  // The direct rates point to the other source, so that the figures of the test are needed.
  const naive1 = make1 + rateOf(p, one);
  const naive2 = make2 + rateOf(p, two);
  if (Math.abs(t1 - t2) < 2 || naive1 === naive2 || (t1 < t2) === (naive1 < naive2)) return null;
  const low = Math.min(t1, t2);
  const price = low + rng.pick([-8, -6, -5, -3, 4, 5, 6, 7, 8, 9]);
  const per = Math.abs(price - low);
  const profit = per * n;
  const [win, lose] = t1 < t2 ? [r1, r2] : [r2, r1];
  const names = namesOf(p, 3, 3);
  const x = (r: number, j: number) => `x${at(ROWS, r)}${at(COLS, j)}`;
  const aim = allCells(p).map(([r, j]) => `${rateOf(p, [r, j])}${x(r, j)}`).join(' + ');
  const rowsPart = sum(p.supply.map((s, i) => s * at(m.u, i)));
  const colsPart = sum(p.demand.map((s, i) => s * at(m.v, i)));
  const goods = (r: number) => `${cap(w.from)} ${at(ROWS, r)}`;
  return {
    prompt: {
      text: `${intro(w, p)} The second table shows the plan of the firm.\n\n(a) Write the problem as a linear programme.\n(b) Find the row and column figures of the plan, and prove that it is the best. Then find its cost in two ways: from the loads, and from the row and column figures.\n(c) ${cap(w.to)} ${at(COLS, c)} asks for ${n} ${w.goods} more a week and pays ${inr(price)} for one ${w.one}. ${goods(r1)} could make them at ${inr(make1)} each, ${w.from} ${at(ROWS, r2)} at ${inr(make2)} each. The manager says: “The direct rates decide which of the two should make them.” Is that right? Where should the order be made, and should the firm accept it?`,
      tables: [freightTable(p), { caption: 'Plan now', head: ['From', 'P', 'Q', 'R'], rows: now.loads.map((r, i) => [at(names.rows, i), ...r.map((v) => (v === null ? '—' : num(v)))]) }],
    },
    conventions: [START, 'In (c), the routes in use stay the same after the order, and only their loads change.', 'Fixed costs do not change with the order.'],
    checkpoints: [
      rupeeCheck('z', 'Cost of the plan', now.cost, 'Load × freight for each used route. Supply × u and demand × v must give the same total.'),
      rupeeCheck('t1', `Making and freight for one ${w.one} from ${at(ROWS, r1)}, by the figures of the plan`, t1, 'Cost of making + row figure + column figure.'),
      rupeeCheck('t2', `Making and freight for one ${w.one} from ${at(ROWS, r2)}, by the figures of the plan`, t2, 'Cost of making + row figure + column figure.'),
      rupeeCheck('per', `Difference between the price and the lower of the two costs, for one ${w.one}`, per, 'Take the source that is cheaper for the firm as a whole, and compare its cost with the price.', (o) => Math.abs(price - Math.min(o.t1 ?? 0, o.t2 ?? 0))),
      rupeeCheck('profit', 'Difference for the whole order in a week', profit, `Difference for one ${w.one} × size of the order.`, (o) => (o.per ?? 0) * n),
    ],
    answer: [
      { text: `**(a) Linear programme**\nLet xAP be the load from A to P, and so on.\nMinimise Z = ${aim}\nsubject to\n${p.supply.map((s, r) => `${p.demand.map((_, j) => x(r, j)).join(' + ')} = ${num(s)} (supply of ${at(ROWS, r)})`).join('\n')}\n${p.demand.map((d, j) => `${p.supply.map((_, r) => x(r, j)).join(' + ')} = ${num(d)} (demand of ${at(COLS, j)})`).join('\n')}\nAll loads ≥ 0.\nThe limits are equations, as supply and demand are both ${num(sum(p.supply))}.` },
      planPart('**(b) Proof and cost**', 'Plan now (load × ₹)', p, now.loads, names),
      { text: `${testPart(p, now.loads, m, names)}\n\nAll indices are above nil, so the plan is the best.\n\n**From the loads:** ${costText(p, now.loads)} = **${inr(now.cost)}**.\n**From the figures:**\nRows: ${p.supply.map((s, i) => `${num(s)} × ${at(m.u, i) < 0 ? `(${signed(at(m.u, i))})` : at(m.u, i)}`).join(' + ')} = ${signed(rowsPart)}\nColumns: ${p.demand.map((s, i) => `${num(s)} × ${at(m.v, i) < 0 ? `(${signed(at(m.v, i))})` : at(m.v, i)}`).join(' + ')} = ${signed(colsPart)}\nTogether: **${inr(now.cost)}**. The second way is the **dual** of the problem.` },
      { text: `**(c) The extra order**\nThe direct rate is not what counts. If a source sends more, other loads can shift, and one more unit costs the firm u + v.\n- From ${at(ROWS, r1)}: ${signed(at(m.u, r1))} + ${signed(at(m.v, c))} = ${inr(d1)}. With making: ${num(make1)} + ${d1} = **${inr(t1)}**.\n- From ${at(ROWS, r2)}: ${signed(at(m.u, r2))} + ${signed(at(m.v, c))} = ${inr(d2)}. With making: ${num(make2)} + ${d2} = **${inr(t2)}**.\nThe direct rates would give ${num(make1)} + ${rateOf(p, one)} = ${inr(naive1)} and ${num(make2)} + ${rateOf(p, two)} = ${inr(naive2)}, and so point to the wrong ${w.from}.\n\n**Advice:** the right place for the order is **${at(ROWS, win)}**, not ${at(ROWS, lose)}. ${price > low ? `The gain is ${num(price)} − ${num(low)} = **${inr(per)}** for one ${w.one}, or ${n} × ${per} = **${inr(profit)}** a week. Fixed costs stay, so the firm should accept. Before it does, it should make sure that ${at(ROWS, win)} really has the time free, and that other customers will not ask for the same price.` : `But even there one ${w.one} costs ${inr(low)}, and the price is only ${inr(price)}. The firm would lose ${num(low)} − ${num(price)} = **${inr(per)}** on each, or ${n} × ${per} = **${inr(profit)}** a week. It should not accept at this price, and ask for more than ${inr(low)}. Only a strong reason, such as larger orders later, could be worth this loss.`}` },
    ],
    guide: [
      step(1, 'Aim written with a rate for each of the nine loads'),
      step(1, 'Six equations for supply and demand, and loads not below nil'),
      step(1, 'Row and column figures found, with all indices above nil'),
      step(1, `Cost of ${inr(now.cost)} found from the loads and again from the figures`),
      step(1, 'Extra unit valued at u + v and not at the direct rate'),
      step(1, `Costs of ${inr(t1)} and ${inr(t2)} compared`),
      step(1, `Order placed at ${at(ROWS, win)} in thought, and ${price > low ? `accepted with a gain of ${inr(profit)}` : `declined, as it would lose ${inr(profit)}`}`),
    ],
    watch: [
      'Write the freight only in the aim. The limits count goods.',
      'Supply × row figure can be below nil. Add it with its sign.',
      'The figures u and v hold only while the same routes stay in use.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const [p, x] = [readSheet(s), readPlan(s)];
  const now = bestPlan(p)?.cost ?? NaN;
  const c = COLS.indexOf(/ ([PQR]) asks for/.exec(s.prompt.text)?.[1] ?? '');
  const n = grab(s, /asks for (\d+)/);
  const price = grab(s, /pays ₹ ([\d,]+)/);
  const m = / ([ABC]) could make them at ₹ (\d+) each, \S+ ([ABC]) at ₹ (\d+) each/.exec(s.prompt.text);
  if (!m || costOf(p, x) !== now) return false;
  const unit = (name: string | undefined, make: string | undefined) => Number(make) + ((bestPlan(grown(p, [ROWS.indexOf(name ?? ''), c], n))?.cost ?? NaN) - now) / n;
  const [t1, t2] = [unit(m[1], m[2]), unit(m[3], m[4])];
  const per = Math.abs(price - Math.min(t1, t2));
  return agrees(s, { z: now, t1, t2, per, profit: per * n });
}
export const orderUnit = unitsFor('N04')(4, 'What an extra order really costs', 'The linear programme, the cost found from loads and from row and column figures, and an order that two sources could make', { build: drawUntil(build, 2500), verify });
