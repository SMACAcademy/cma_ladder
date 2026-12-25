/** N01.d2: two depots and three buyers cut down to two unknowns, the cheapest plan, and the cost of a weak bridge. */
import type { DeskSheet } from '../types';
import { bestPlan, corners, type Limit, type Point } from '@/engine/operations/linear';
import type { Rng } from '@/generators/rng';
import { agrees, inr, num, step, unitsFor } from './kit';
import { at, drawUntil, ge, le, limitText, plainCheck, pointText, rowOf, rupeeCheck, samePoint } from './N01.kit';

const CASES = [
  { firm: 'Himkana Ice', goods: 'ice', from: ['Ghat', 'Fort'], to: ['Harbour', 'Lake', 'Market'] },
  { firm: 'Shyamala Bricks', goods: 'bricks', from: ['North kiln', 'South kiln'], to: ['School site', 'Dam site', 'Hostel site'] },
  { firm: 'Girishikhar Quarries', goods: 'gravel', from: ['Hill pit', 'River pit'], to: ['Bypass', 'Airstrip', 'Canal'] },
  { firm: 'Nirjhar Water', goods: 'drinking water', from: ['East plant', 'West plant'], to: ['Hospital', 'Station', 'College'] },
] as const;

const signed = (n: number) => (n < 0 ? `(−${-n})` : String(n));

function build(rng: Rng): DeskSheet | null {
  const k = rng.pick(CASES);
  const need = [rng.int(8, 30), rng.int(8, 30), rng.int(8, 30)];
  const all = need.reduce((a, b) => a + b, 0);
  const S = rng.int(at(need, 2) + 4, all - 12);
  const f = [0, 1].map(() => [0, 1, 2].map(() => rng.step(200, 1200, 50)));
  const [p, q] = [at(f, 0), at(f, 1)];
  const [cx, cy] = [at(p, 0) - at(p, 2) - at(q, 0) + at(q, 2), at(p, 1) - at(p, 2) - at(q, 1) + at(q, 2)];
  const base = at(p, 2) * S + at(q, 0) * at(need, 0) + at(q, 1) * at(need, 1) + at(q, 2) * (at(need, 2) - S);
  // The best plan sends much along P–B, and the bridge on that road holds less.
  if (cy >= 0 || cx >= 0 || cx === cy) return null;
  const limits: Limit[] = [le(1, 1, S), ge(1, 1, S - at(need, 2)), le(1, 0, at(need, 0)), le(0, 1, at(need, 1))];
  const one = bestPlan(limits, [cx, cy], 'min');
  if (one.status !== 'one') return null;
  const P = at(one.at, 0);
  const most = P[1] - rng.int(3, 8);
  if (most < 3 || P[0] === 0) return null;
  const two = bestPlan([...limits, le(0, 1, most)], [cx, cy], 'min');
  if (two.status !== 'one') return null;
  const Q = at(two.at, 0);
  if (samePoint(P, Q) || Q[1] !== most) return null;
  const roads = ([x, y]: Point) => [[x, y, S - x - y], [at(need, 0) - x, at(need, 1) - y, at(need, 2) - S + x + y]];
  const [z1, z2] = [base + one.value, base + two.value];
  const plan = (r: Point) => roads(r).map((row, i) => [at(k.from, i), ...row.map(num), num(row.reduce((a, b) => a + b, 0))]);
  const points = corners(limits);
  const [A, B, C] = k.to;
  const [from, other] = k.from;
  return {
    prompt: {
      text: `${k.firm} sends ${k.goods} from two places to three buyers. All ${num(all)} loads there are to be sent, and each buyer gets just what it wants. ${from} sends x loads to ${A} and y loads to ${B}. The table shows the freight for one load.\n\n(a) Write the other four loads with x and y, and the limits that follow. (2 marks)\n(b) Write the total freight as an objective in x and y. (2 marks)\n(c) Find the cheapest plan by the corners, and its freight. (2 marks)\n(d) A weak bridge now lets at most ${most} loads through on the road from ${from} to ${B}. By how much does the freight rise? (1 mark)`,
      tables: [{ head: ['From', A, B, C, 'Loads there'], rows: [[from, ...p.map(inr), num(S)], [other, ...q.map(inr), num(all - S)], ['Loads wanted', ...need.map(num), num(all)]] }],
    },
    conventions: ['Only whole loads are sent. All corners turn out to be whole.', 'No load can be below nil.'],
    checkpoints: [
      rupeeCheck('base', 'Fixed part of the freight, with x = 0 and y = 0', base, `With x = y = 0, ${from} sends all its loads to ${C}. The load from ${other} to ${C} may come out below nil. It still belongs to the sum.`),
      plainCheck('x', `Loads from ${from} to ${A}`, P[0], 'Test all corners in the objective. Both signs in it are minus, so high loads on both roads are welcome.'),
      plainCheck('y', `Loads from ${from} to ${B}`, P[1], 'Take both figures from the same corner.'),
      rupeeCheck('freight', 'Freight of the cheapest plan', z1, 'Put x and y into the objective.', (o) => (o.base ?? 0) + cx * (o.x ?? 0) + cy * (o.y ?? 0)),
      rupeeCheck('rise', 'Rise in freight because of the bridge', z2 - z1, 'Add the new limit on y, and look for the best corner again.', (o) => z2 - (o.freight ?? 0)),
    ],
    answer: [
      {
        text: `**(a) Six roads, two unknowns**\n${from} to ${C}: ${S} − x − y\n${other} to ${A}: ${at(need, 0)} − x\n${other} to ${B}: ${at(need, 1)} − y\n${other} to ${C}: ${at(need, 2)} − (${S} − x − y) = x + y − ${S - at(need, 2)}\n\nAs no load is below nil: ${limits.map(limitText).join(', ')}, and x, y ≥ 0.`,
      },
      {
        text: `**(b) The objective**\nOne more load on x changes four roads: ${num(at(p, 0))} − ${num(at(p, 2))} − ${num(at(q, 0))} + ${num(at(q, 2))} = −${num(-cx)}\nOne more load on y: ${num(at(p, 1))} − ${num(at(p, 2))} − ${num(at(q, 1))} + ${num(at(q, 2))} = −${num(-cy)}\nWith x = y = 0: ${num(at(p, 2))} × ${S} + ${num(at(q, 0))} × ${at(need, 0)} + ${num(at(q, 1))} × ${at(need, 1)} + ${num(at(q, 2))} × ${signed(at(need, 2) - S)} = **${inr(base)}**\n\n**Minimise Z = ${num(base)} − ${num(-cx)}x − ${num(-cy)}y**`,
      },
      {
        text: `**(c) The cheapest plan**`,
        tables: [
          { caption: 'Corners', head: ['x', 'y', 'Freight'], rows: points.map((r) => { const row = [num(r[0]), num(r[1]), inr(base + cx * r[0] + cy * r[1])]; return samePoint(r, P) ? row.map((v) => `**${v}**`) : row; }) },
          { caption: 'Loads in the cheapest plan', head: ['From', A, B, C, 'Total'], rows: plan(P) },
        ],
      },
      { text: `The cheapest plan has x = **${num(P[0])}** and y = **${num(P[1])}**, with a freight of **${inr(z1)}**.` },
      {
        text: `**(d) The weak bridge**\nNew limit: y ≤ ${most}. The old plan breaks it. The best corner is now ${pointText(Q)}:\n${num(base)} − ${num(-cx)} × ${num(Q[0])} − ${num(-cy)} × ${num(Q[1])} = ${inr(z2)}\nThe freight rises by ${inr(z2)} − ${inr(z1)} = **${inr(z2 - z1)}**. This is also the most that the firm should pay for the use of another bridge.`,
      },
    ],
    guide: [
      step(1, 'Four loads written with x and y'),
      step(1, 'Limits from “no load below nil”, with the floor for x + y'),
      step(1, `Figures of x and y as the change on four roads: ${num(-cx)} and ${num(-cy)} less`),
      step(1, `Fixed part of ${inr(base)} kept in the objective`),
      step(1, `Corners worked out, and ${pointText(P)} chosen`),
      step(1, `All six loads shown, with a freight of ${inr(z1)}`),
      step(1, `New limit on y, and a rise of ${inr(z2 - z1)}`),
    ],
    watch: [
      'Do not count only the roads of x and y. Each load on them changes three other roads as well.',
      `The limit x + y ≥ ${S - at(need, 2)} is often forgotten. It keeps the road from ${other} to ${C} from falling below nil.`,
      'Show the loads of all six roads at the end. The firm needs them, not only x and y.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const [p, q, need] = [rowOf(s, 0), rowOf(s, 1), rowOf(s, 2)] as [number[], number[], number[]];
  const cap = Number(/at most (\d+) loads/.exec(s.prompt.text)?.[1]);
  const S = at(p, 3);
  // Every plan in whole loads.
  const run = (most: number) => {
    let best = { x: -1, y: -1, z: Infinity, ties: 0 };
    for (let x = 0; x <= at(need, 0); x++) for (let y = 0; y <= Math.min(most, at(need, 1)); y++) {
      const loads = [x, y, S - x - y, at(need, 0) - x, at(need, 1) - y, at(need, 2) - S + x + y];
      if (loads.some((v) => v < 0)) continue;
      const z = loads.reduce((t, v, i) => t + v * at([...p.slice(0, 3), ...q.slice(0, 3)], i), 0);
      best = z < best.z ? { x, y, z, ties: 0 } : z === best.z ? { ...best, ties: best.ties + 1 } : best;
    }
    return best;
  };
  const [one, two] = [run(Infinity), run(cap)];
  const base = at(p, 2) * S + at(q, 0) * at(need, 0) + at(q, 1) * at(need, 1) + at(q, 2) * (at(need, 2) - S);
  return one.ties === 0 && agrees(s, { base, x: one.x, y: one.y, freight: one.z, rise: two.z - one.z });
}

export const freightUnit = unitsFor('N01')(2, 'Six roads with two unknowns', 'Loads and freight written with x and y, the cheapest plan, and the cost of a weak bridge', { build: drawUntil(build), verify });
