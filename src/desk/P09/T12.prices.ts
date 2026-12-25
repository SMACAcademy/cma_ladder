/** T12.d3: the same limits with new contributions: the best plan moves to another corner, and the point of indifference. */
import type { Rng } from '@/generators/rng';
import { Fraction } from '@/engine/math/fraction';
import { bestPlan, spare, type Point } from '@/engine/operations/linear';
import { drawMix } from '@/generators/T/T12.shared';
import type { DeskSheet } from '../types';
import { agrees, clean, inr, num, step, unitsFor } from './kit';
import { at, grab, limitText, pointText, rupeeCheck, samePoint, solveText, sumText, worthAt } from './T12.kit';

const SHOPS = [
  { firm: 'Aruna Sweets', x: 'boxes of laddu', y: 'boxes of barfi', season: 'the festival week' },
  { firm: 'Nila Handlooms', x: 'shawls', y: 'stoles', season: 'the winter season' },
  { firm: 'Vayu Kites', x: 'large kites', y: 'small kites', season: 'the kite festival' },
  { firm: 'Sagar Nets', x: 'fishing nets', y: 'hammocks', season: 'the summer months' },
  { firm: 'Kesar Umbrellas', x: 'garden umbrellas', y: 'hand umbrellas', season: 'the rainy season' },
] as const;

function build(rng: Rng): DeskSheet | null {
  const m = drawMix(rng);
  if (!m) return null;
  const g = rng.pick(SHOPS);
  const inner = m.points.filter((q) => q[0] > 0 && q[1] > 0);
  if (inner.length !== 2) return null;
  // The edge between the two inner corners lies on one limit.
  const [P, Q] = inner as [Point, Point];
  const edge = m.limits.find((l) => spare(l, P) === 0 && spare(l, Q) === 0);
  if (!edge || edge.a === 0 || edge.b === 0) return null;
  const d = edge.b * rng.step(10, 60, 5);
  const even = (d * edge.a) / edge.b;
  const c = even - rng.step(5, 40, 5);
  const c2 = even + rng.step(5, 60, 5);
  if (c < 20 || d < 20 || d > 250 || c2 > 300) return null;
  const [b1, b2] = [bestPlan(m.limits, [c, d], 'max'), bestPlan(m.limits, [c2, d], 'max')];
  if (b1.status !== 'one' || b2.status !== 'one' || !samePoint(at(b1.at, 0), P) || !samePoint(at(b2.at, 0), Q)) return null;
  const stay = worthAt([c2, d], P);
  const lost = b2.value - stay;
  if (!clean(b1.value, b2.value, lost, even) || lost < 100) return null;
  const value = (z: Point) => m.points.filter((q) => q[0] + q[1] > 0).map((q) => `- ${pointText(q)}: ${z[0]} × ${num(q[0])} + ${z[1]} × ${num(q[1])} = ${inr(worthAt(z, q))}`).join('\n');
  const lines = (q: Point) => m.limits.filter((l) => spare(l, q) === 0);
  const [p1, p2] = lines(P);
  const [q1, q2] = lines(Q);
  const slope = (a: number, b: number) => `−${new Fraction(a, b).toString()}`;
  return {
    prompt: {
      text: `${g.firm} makes x ${g.x} and y ${g.y} a week under these limits:\n${m.limits.map((l, i) => `${limitText(l)} (${['workshop hours', 'packing hours', 'demand and material'][i]})`).join('\n')}\nx, y ≥ 0\n\nEach unit of x contributes ${inr(c)} and each unit of y ${inr(d)}. In ${g.season} the contribution of x rises to ${inr(c2)}. That of y stays the same.\n\n(a) Find the corners of the feasible region, and the best plan at present.\n(b) Find the best plan for ${g.season}. What would the firm lose by keeping the present plan?\n(c) At what contribution of x would both plans earn the same? Explain with the slope of the profit line.`,
    },
    conventions: ['Points are written (x, y).', 'All quantities from nil upwards are allowed.'],
    checkpoints: [
      rupeeCheck('now', 'Highest contribution at present', b1.value, `Work out ${sumText([c, d])} at every corner.`),
      rupeeCheck('then', `Highest contribution in ${g.season}`, b2.value, `Work out ${sumText([c2, d])} at every corner.`),
      rupeeCheck('stay', `Contribution of the present plan in ${g.season}`, stay, 'The plan stays the same, and only the contribution of x is new.', (o) => (o.now ?? 0) + (c2 - c) * P[0]),
      rupeeCheck('lost', 'Loss from keeping the present plan', lost, 'The best contribution less that of the old plan.', (o) => (o.then ?? 0) - (o.stay ?? 0)),
      rupeeCheck('even', 'Contribution of x at which both plans earn the same', even, 'Set the contributions of the two plans equal, with c for the contribution of x.'),
    ],
    answer: [
      {
        text: `**(a) Corners and the present plan**\n${pointText(P)}: ${solveText(p1 as (typeof m.limits)[0], p2 as (typeof m.limits)[0], P)}.\n${pointText(Q)}: ${solveText(q1 as (typeof m.limits)[0], q2 as (typeof m.limits)[0], Q)}.\nThe other corners lie on the axes. Contribution at present:\n${value([c, d])}\nThe best plan is **${pointText(P)}**, with **${inr(b1.value)}**.`,
      },
      {
        text: `**(b) The plan for ${g.season}**\nThe limits are the same, and so are the corners.\n${value([c2, d])}\nThe best plan is now **${pointText(Q)}**, with **${inr(b2.value)}**. The present plan would earn ${inr(stay)}. Keeping it would lose **${inr(lost)}** a week.`,
      },
      {
        text: `**(c) When both plans earn the same**\nLet c be the contribution of x.\n${num(P[0])}c + ${d} × ${num(P[1])} = ${num(Q[0])}c + ${d} × ${num(Q[1])}\n${num(Q[0] - P[0])}c = ${d} × ${num(P[1] - Q[1])} = ${num(d * (P[1] - Q[1]))}\nc = **${inr(even)}**\n\nBoth corners lie on the line ${limitText({ ...edge, sense: '=' })}, which has the slope ${slope(edge.a, edge.b)}. The profit line has the slope −c/${d}. At c = ${even} the two slopes are equal, and every plan between the two corners is as good. Below that figure the profit line is flatter than this edge and the plan with more of y wins. Above it the line is steeper, and the plan with more of x wins.`,
      },
    ],
    guide: [
      step(1, `Corners ${pointText(P)} and ${pointText(Q)} found by solving pairs of lines`),
      step(1, 'Corners on the axes taken from the line nearest to the origin'),
      step(1, `Present plan ${pointText(P)} chosen by comparing all corners: ${inr(b1.value)}`),
      step(1, `New plan ${pointText(Q)}, with ${inr(b2.value)}, from the same corners`),
      step(1, `Old plan valued at the new contribution: ${inr(stay)}, a loss of ${inr(lost)}`),
      step(1, `Both plans set equal, and c = ${inr(even)} found`),
      step(1, 'Slope of the profit line compared with the slope of the edge'),
    ],
    watch: [
      'A change in contribution does not move the corners. Do not solve the lines again.',
      `Value the old plan at the **new** contribution before you compare it.`,
      'At the point of equality there is not one best plan, but a whole edge of them.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const ls = s.prompt.text.split('\n').flatMap((line) => {
    const m = /^(?:(\d*)x)?(?: ?\+? ?(\d*)y)? ≤ ([\d,]+) \(/.exec(line);
    const k = (t: string | undefined) => (t === undefined ? 0 : t === '' ? 1 : Number(t));
    return m ? [[k(m[1]), k(m[2]), Number((m[3] as string).replace(/,/g, ''))] as [number, number, number]] : [];
  });
  const [c, d, c2] = [grab(s, /x contributes ₹ ([\d,]+)/), grab(s, /unit of y ₹ ([\d,]+)/), grab(s, /x rises to ₹ ([\d,]+)/)];
  const best = (k: number) => {
    let top = { x: 0, y: 0, z: -1 };
    for (let x = 0; x <= 900; x += 1) {
      if (ls.some(([a, , h]) => a * x > h)) break;
      const y = Math.min(...ls.filter((l) => l[1] > 0).map(([a, b, h]) => (h - a * x) / b));
      if (k * x + d * y > top.z + 1e-6) top = { x, y, z: k * x + d * y };
    }
    return top;
  };
  const [one, two] = [best(c), best(c2)];
  const stay = c2 * one.x + d * one.y;
  return ls.length === 3 && agrees(s, { now: Math.round(one.z), then: Math.round(two.z), stay: Math.round(stay), lost: Math.round(two.z - stay), even: Math.round((d * (one.y - two.y)) / (two.x - one.x)) });
}

export const pricesUnit = unitsFor('T12')(3, 'When a contribution changes', 'The best plan before and after, the cost of not changing it, and the point where both plans are equal', { build, verify });
