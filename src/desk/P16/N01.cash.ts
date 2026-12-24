/** N01.d3: cash over two quarters. What is not spent in the first can be spent in the second. */
import type { DeskSheet } from '../types';
import { bestPlan, corners, type Limit, type Point } from '@/engine/operations/linear';
import type { Rng } from '@/generators/rng';
import { agrees, inr, num, step, unitsFor } from './kit';
import { at, cap, cornerTable, drawUntil, le, limitText, pointText, rowOf, rupeeCheck, samePoint, search, round, unitCheck, whole } from './N01.kit';

const CASES = [
  { firm: 'Jaltaranga Boats', x: 'canoes', y: 'dinghies', oneX: 'a canoe', oneY: 'a dinghy', work: 'Hull hours', season: 'monsoon' },
  { firm: 'Govardhan Carts', x: 'hand carts', y: 'water carts', oneX: 'a hand cart', oneY: 'a water cart', work: 'Welding hours', season: 'summer' },
  { firm: 'Swarlipi Instruments', x: 'sitars', y: 'harmoniums', oneX: 'a sitar', oneY: 'a harmonium', work: 'Carving hours', season: 'winter' },
  { firm: 'Vanya Beehives', x: 'small hives', y: 'large hives', oneX: 'a small hive', oneY: 'a large hive', work: 'Joinery hours', season: 'spring' },
] as const;

function build(rng: Rng): DeskSheet | null {
  const k = rng.pick(CASES);
  const [a1, b1, a2, b2] = [100 * rng.int(4, 15), 100 * rng.int(4, 15), 100 * rng.int(4, 15), 100 * rng.int(4, 15)];
  const [h1, h2] = [rng.int(2, 9), rng.int(2, 9)];
  const P: Point = [rng.step(10, 60, 5), rng.step(10, 60, 5)];
  const total = (a1 + a2) * P[0] + (b1 + b2) * P[1];
  const left = rng.step(2000, 12000, 1000);
  const C1 = a1 * P[0] + b1 * P[1] + left;
  const C2 = total - C1;
  const H = h1 * P[0] + h2 * P[1];
  const z: Point = [rng.step(300, 1500, 50), rng.step(300, 1500, 50)];
  if (C2 <= 0 || C1 % 1000 !== 0 || C2 % 1000 !== 0) return null;
  const [first, both, work, alone]: [Limit, Limit, Limit, Limit] = [le(a1, b1, C1), le(a1 + a2, b1 + b2, C1 + C2), le(h1, h2, H), le(a2, b2, C2)];
  const limits = [first, both, work];
  const one = bestPlan(limits, z, 'max');
  const two = bestPlan([first, alone, work], z, 'max');
  if (one.status !== 'one' || !samePoint(at(one.at, 0), P) || two.status !== 'one') return null;
  const Q = at(two.at, 0);
  const points = corners(limits).filter((p) => p[0] + p[1] > 0);
  if (!whole(...Q) || !points.every((p) => whole(...p)) || points.length < 3) return null;
  const less = one.value - two.value;
  if (less < 0.03 * one.value) return null;
  return {
    prompt: {
      text: `${k.firm} will build x ${k.x} and y ${k.y} in the next two quarters and sell them all in the ${k.season} after that. No money comes in from sales before then. The firm has ${inr(C1)} in cash for the first quarter. A loan brings another ${inr(C2)} at the start of the second. Cash that is left after the first quarter can be spent in the second. The table shows what one piece needs and earns.\n\n(a) Write the objective and the three limits. (3 marks)\n(b) Find the best plan and the contribution. (2 marks)\n(c) How much cash passes from the first quarter to the second? What would the contribution be if it could not be used there? (2 marks)`,
      tables: [{
        head: ['One piece', cap(k.x), cap(k.y), 'There is'],
        rows: [
          ['Cash in quarter 1', inr(a1), inr(b1), inr(C1)], ['Cash in quarter 2', inr(a2), inr(b2), inr(C2)],
          [k.work, String(h1), String(h2), num(H)], ['Contribution', inr(z[0]), inr(z[1]), '—'],
        ],
      }],
    },
    conventions: [`${k.work} may be used in either quarter, and the figure is for both together.`, 'Interest is left out.'],
    checkpoints: [
      unitCheck('x', `${cap(k.x)} in the best plan`, P[0], 'By the end of quarter 2, all cash spent so far must be covered by all cash so far. Draw this line, not the cash of quarter 2 alone.'),
      unitCheck('y', `${cap(k.y)} in the best plan`, P[1], 'Take both figures from the same corner.'),
      rupeeCheck('best', 'Contribution of the best plan', one.value, 'Pieces times contribution, for both products.', (o) => z[0] * (o.x ?? 0) + z[1] * (o.y ?? 0)),
      rupeeCheck('left', 'Cash that passes to quarter 2', left, 'Cash of quarter 1 less what the plan spends in it.', (o) => C1 - a1 * (o.x ?? 0) - b1 * (o.y ?? 0)),
      rupeeCheck('fall', 'Fall in contribution if cash could not be carried over', less, 'Solve again with quarter 2 on its own.', (o) => (o.best ?? 0) - two.value),
    ],
    answer: [
      {
        text: `**(a) The model**\n**Maximise Z = ${num(z[0])}x + ${num(z[1])}y**, subject to:\nCash in quarter 1: ${limitText(first)}\nCash in quarter 2: ${num(a2)}x + ${num(b2)}y ≤ ${num(C2)} + (${num(C1)} − ${num(a1)}x − ${num(b1)}y)\nBrought together: ${limitText(both)}\n${k.work}: ${limitText(work)}\nx, y ≥ 0`,
      },
      { text: '**(b) The best plan**', tables: [cornerTable('Corners other than the origin', [cap(k.x), cap(k.y), 'Contribution'], z, points, P)] },
      { text: `The best plan is **${num(P[0])} ${k.x} and ${num(P[1])} ${k.y}**, with a contribution of **${inr(one.value)}**.` },
      {
        text: `**(c) Cash carried over**\nSpent in quarter 1: ${num(a1)} × ${num(P[0])} + ${num(b1)} × ${num(P[1])} = ${inr(C1 - left)}\nLeft for quarter 2: ${inr(C1)} − ${inr(C1 - left)} = **${inr(left)}**\n\nIf this money could not be used, the limit for quarter 2 would be ${limitText(alone)}. The best corner would then be ${pointText(Q)}, with ${num(z[0])} × ${num(Q[0])} + ${num(z[1])} × ${num(Q[1])} = ${inr(two.value)}. The contribution would fall by **${inr(less)}**. So the link between the two quarters is worth that much to the firm.`,
      },
    ],
    guide: [
      step(1, 'Objective, and the limit on cash in quarter 1'),
      step(1, `Quarter 2: cash of that quarter plus what is left, shortened to ${limitText(both)}`),
      step(1, `${k.work} written as a limit, with no quantity below nil`),
      step(1, `Corners found, and ${pointText(P)} chosen`),
      step(1, `Contribution of ${inr(one.value)}`),
      step(1, `Cash of ${inr(left)} left after quarter 1`),
      step(1, `Quarter 2 on its own: ${inr(two.value)}, a fall of ${inr(less)}`),
    ],
    watch: [
      `Do not write ${limitText(alone)} for part (a). It throws away the cash that is left.`,
      `Do not carry over all ${inr(C1)}. Only what the plan leaves unspent passes on.`,
      'The first limit stays in the model. The loan cannot be spent before it comes in.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const [q1, q2, h, z] = [0, 1, 2, 3].map((r) => rowOf(s, r)) as [number[], number[], number[], number[]];
  const lim = (r: number[]): Limit => ({ a: at(r, 0), b: at(r, 1), sense: '<=', rhs: at(r, 2) });
  const worth: Point = [at(z, 0), at(z, 1)];
  const one = search([lim(q1), lim(q1.map((v, i) => v + at(q2, i))), lim(h)], worth, 'max');
  const two = search([lim(q1), lim(q2), lim(h)], worth, 'max');
  return agrees(s, {
    x: round(one.at[0]), y: round(one.at[1]), best: round(one.value),
    left: round(at(q1, 2) - at(q1, 0) * one.at[0] - at(q1, 1) * one.at[1]), fall: round(one.value - two.value),
  });
}

export const cashUnit = unitsFor('N01')(3, 'Cash over two quarters', 'Limits with cash carried over, the best plan, and what the link between the quarters is worth', { build: drawUntil(build, 6000), verify });
