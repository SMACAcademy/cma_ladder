/** T12.d1: a product mix under three limits, from words to the model, the corners, the best plan and the slack. */
import type { Rng } from '@/generators/rng';
import { drawMix } from '@/generators/T/T12.shared';
import { bestPlan, spare, type Limit, type Point } from '@/engine/operations/linear';
import type { DeskSheet } from '../types';
import { agrees, figure, inr, num, step, unitsFor } from './kit';
import { at, cap, cornerTable, endsText, limitText, plainCheck, pointText, rupeeCheck, samePoint, solveText, sumText, unitCheck, worthAt } from './T12.kit';

const SHOPS = [
  { firm: 'Rewa Woodcraft', x: 'desks', y: 'racks', work: ['Sawing', 'Sanding', 'Painting'] },
  { firm: 'Kaira Garments', x: 'shirts', y: 'kurtas', work: ['Cutting', 'Stitching', 'Ironing'] },
  { firm: 'Bhima Lighting', x: 'lamps', y: 'lanterns', work: ['Casting', 'Wiring', 'Testing'] },
  { firm: 'Sona Leather', x: 'bags', y: 'belts', work: ['Cutting', 'Sewing', 'Finishing'] },
  { firm: 'Tapan Pottery', x: 'vases', y: 'bowls', work: ['Turning', 'Glazing', 'Firing'] },
  { firm: 'Ravi Toys', x: 'carts', y: 'puzzles', work: ['Shaping', 'Fitting', 'Packing'] },
] as const;

function build(rng: Rng): DeskSheet | null {
  const m = drawMix(rng);
  if (!m || m.limits.some((l) => l.a === 0 || l.b === 0)) return null;
  const g = rng.pick(SHOPS);
  const z: Point = [rng.step(20, 120, 5), rng.step(20, 120, 5)];
  const b = bestPlan(m.limits, z, 'max');
  if (b.status !== 'one') return null;
  const p = at(b.at, 0);
  const binding = m.limits.filter((l) => spare(l, p) === 0);
  const free = m.limits.findIndex((l) => spare(l, p) > 0);
  if (p[0] === 0 || p[1] === 0 || binding.length !== 2) return null;
  const loose = at(m.limits, free);
  const points = m.points;
  const alone = Math.max(...points.filter((q) => q[0] === 0 || q[1] === 0).map((q) => worthAt(z, q)));
  const slack = spare(loose, p);
  const [X, Y] = [cap(g.x), cap(g.y)];
  const [one, two] = binding as [Limit, Limit];
  const edge = (q: Point) => m.limits.filter((l) => spare(l, q) === 0);
  const work = (l: Limit) => at(g.work, m.limits.indexOf(l));
  const other = points.find((q) => !samePoint(q, p) && q[0] > 0 && q[1] > 0) as Point;
  const [o1, o2] = edge(other) as [Limit, Limit];
  return {
    prompt: {
      text: `${g.firm} makes ${g.x} and ${g.y} and can sell all it makes. The table shows the hours for one piece, the hours there are in a week, and the contribution of a piece.\n\n(a) Write the problem as a linear programme. Let x be the number of ${g.x} and y the number of ${g.y}.\n(b) Show how each limit is drawn on a graph, and find the corners of the feasible region.\n(c) Find the best plan and its contribution. How much more does it earn than the better plan with one product only?\n(d) Which hours are not used up, and how many are left?`,
      tables: [{
        head: ['Work', X, Y, 'Hours in the week'],
        rows: [...m.limits.map((l, i) => [at(g.work, i), String(l.a), String(l.b), num(l.rhs)]), ['Contribution of a piece', inr(z[0]), inr(z[1]), '—']],
      }],
    },
    conventions: ['Parts of a piece may be carried over to the next week, so any quantity from nil upwards is allowed.'],
    checkpoints: [
      unitCheck('x', `${X} in the best plan`, p[0], 'Find the corners by solving two lines at a time, and leave out crossings that break the third limit.'),
      unitCheck('y', `${Y} in the best plan`, p[1], 'Put your first figure into one of the two lines that cross at this corner.', (o) => (one.rhs - one.a * (o.x ?? 0)) / one.b),
      rupeeCheck('z', 'Highest contribution', b.value, 'Pieces × contribution of a piece, for both products.', (o) => (o.x ?? 0) * z[0] + (o.y ?? 0) * z[1]),
      rupeeCheck('more', 'Gain over the better plan with one product', b.value - alone, 'For one product alone, the tightest of the three limits decides.', (o) => (o.z ?? 0) - alone),
      plainCheck('slack', `${work(loose)} hours left over`, slack, 'Work out what the best plan takes of these hours.', (o) => loose.rhs - loose.a * (o.x ?? 0) - loose.b * (o.y ?? 0)),
    ],
    answer: [
      { text: `**(a) The model**\nMaximise Z = ${sumText(z)}\nsubject to\n${m.limits.map((l) => `${limitText(l)} (${work(l).toLowerCase()} hours)`).join('\n')}\nx, y ≥ 0` },
      {
        text: `**(b) The graph**\n${m.limits.map((l) => `- ${work(l)}: a straight line through ${endsText(l)}.`).join('\n')}\nThe origin keeps every limit, so the feasible region lies between the axes and the lines.\n\n${work(one)} and ${work(two).toLowerCase()} cross: ${solveText(one, two, p)}.\n${work(o1)} and ${work(o2).toLowerCase()} cross: ${solveText(o1, o2, other)}.\nEach of these points keeps the third limit as well. On the axes, the line nearest to the origin gives the corner.`,
      },
      { text: '**(c) The best plan**', tables: [cornerTable('Contribution at each corner', [X, Y, 'Contribution'], z, points, p)] },
      { text: `The best plan is **${num(p[0])} ${g.x} and ${num(p[1])} ${g.y}** a week, with a contribution of **${inr(b.value)}**. The better plan with one product earns ${inr(alone)}, so making both earns ${inr(b.value - alone)} more.` },
      { text: `**(d) Hours left**\n${m.limits.map((l) => `${work(l)}: ${l.a} × ${num(p[0])} + ${l.b} × ${num(p[1])} = ${num(l.rhs - spare(l, p))} of ${num(l.rhs)} hours`).join('\n')}\n${work(loose)} has a slack of **${num(slack)} ${slack === 1 ? 'hour' : 'hours'}**. The other two limits are binding.` },
    ],
    guide: [
      step(1, 'Variables named, and the objective written with “maximise”'),
      step(1, 'Three limits with the right sign, and x, y ≥ 0'),
      step(1, 'Two ends worked out for each line, and the side of the region stated'),
      step(1, `Crossing of ${work(one).toLowerCase()} and ${work(two).toLowerCase()} solved: ${pointText(p)}`),
      step(1, 'All corners listed, without crossings that lie outside the region'),
      step(1, `Contribution worked out at every corner, and the best plan named: ${inr(b.value)}`),
      step(1, `Gain over one product alone, and the slack of ${num(slack)} ${work(loose).toLowerCase()} ${slack === 1 ? 'hour' : 'hours'}`),
    ],
    watch: [
      'Do not stop at the first crossing you find. Test it in the third limit before you call it a corner.',
      'Say what x and y stand for. Without that the model has no meaning.',
      'Work out Z at **every** corner, also at those on the axes.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const rows = (s.prompt.tables?.[0]?.rows ?? []).slice(0, 3).map((r) => r[0] as string);
  const ls = rows.map((r) => [1, 2, 3].map((c) => figure(s, r, c)) as [number, number, number]);
  const [c, d] = [figure(s, 'Contribution of a piece', 1), figure(s, 'Contribution of a piece', 2)];
  // Every whole number of the first product, with as much of the second as the hours allow.
  let top = { x: 0, y: 0, z: -1 };
  let one = 0;
  for (let x = 0; x <= 600; x += 1) {
    const y = Math.min(...ls.map(([a, b, h]) => (h - a * x) / b));
    if (y < 0) break;
    if (c * x + d * y > top.z + 1e-6) top = { x, y, z: c * x + d * y };
    if (x === 0) one = d * y;
    one = Math.max(one, c * x);
  }
  one = Math.max(one, c * Math.min(...ls.map(([a, , h]) => h / a)));
  const left = ls.map(([a, b, h]) => h - a * top.x - b * top.y).filter((v) => v > 1e-6);
  return left.length === 1 && agrees(s, { x: top.x, y: Math.round(top.y), z: Math.round(top.z), more: Math.round(top.z - one), slack: Math.round(at(left, 0)) });
}

export const mixUnit = unitsFor('T12')(1, 'A product mix under three limits', 'The model, the lines and corners of the graph, the best plan, and the hours left over', { build, verify });
