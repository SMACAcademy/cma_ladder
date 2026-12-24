/** T12.d2: the cheapest mix that meets three needs, with its surplus and the saving against one ingredient alone. */
import type { Rng } from '@/generators/rng';
import { bestPlan, corners, spare, type Limit, type Point } from '@/engine/operations/linear';
import type { DeskSheet } from '../types';
import { agrees, figure, inr, num, step, unitsFor } from './kit';
import { at, cap, cornerTable, endsText, ge, limitText, plainCheck, pointText, rupeeCheck, samePoint, solveText, sumText, whole, worthAt } from './T12.kit';

const MIXES = [
  { firm: 'Kamadhenu Feeds', what: 'cattle feed', x: 'husk', y: 'oilcake', parts: ['Protein', 'Minerals', 'Fibre'] },
  { firm: 'Harita Manures', what: 'garden manure', x: 'compost', y: 'neem mix', parts: ['Nitrogen', 'Potash', 'Phosphate'] },
  { firm: 'Annada Kitchens', what: 'a school meal', x: 'millet', y: 'lentils', parts: ['Protein', 'Iron', 'Calcium'] },
  { firm: 'Dhatu Alloys', what: 'an alloy', x: 'ore', y: 'scrap', parts: ['Copper', 'Zinc', 'Tin'] },
  { firm: 'Meenakshi Fish Farm', what: 'fish feed', x: 'bran', y: 'dried shrimp', parts: ['Protein', 'Fat', 'Calcium'] },
] as const;

/** Three needs whose lines cross at two whole points, with whole ends on the axes. */
function draw(rng: Rng): { limits: [Limit, Limit, Limit]; points: Point[] } | null {
  for (let i = 0; i < 400; i++) {
    const c = Array.from({ length: 6 }, () => rng.int(1, 8)) as [number, number, number, number, number, number];
    const [a1, b1, a2, b2, a3, b3] = c;
    if (a1 * b2 <= a2 * b1 || a2 * b3 <= a3 * b2) continue;
    const k = rng.int(2, 10);
    const p: Point = [rng.step(5, 40, 5), 5 * rng.int(1, 6) + k * a2];
    const q: Point = [p[0] + k * b2, p[1] - k * a2];
    const limits: [Limit, Limit, Limit] = [ge(a1, b1, a1 * p[0] + b1 * p[1]), ge(a2, b2, a2 * p[0] + b2 * p[1]), ge(a3, b3, a3 * q[0] + b3 * q[1])];
    const points = corners(limits);
    if (points.length === 4 && points.every((x) => whole(...x)) && k * Math.min(a2, b2) >= 5) return { limits, points };
  }
  return null;
}

function build(rng: Rng): DeskSheet | null {
  const m = draw(rng);
  if (!m) return null;
  const g = rng.pick(MIXES);
  const z: Point = [rng.step(8, 60, 2), rng.step(8, 60, 2)];
  const b = bestPlan(m.limits, z, 'min');
  if (b.status !== 'one') return null;
  const p = at(b.at, 0);
  const free = m.limits.findIndex((l) => spare(l, p) > 0);
  if (p[0] === 0 || p[1] === 0) return null;
  const loose = at(m.limits, free);
  const [one, two] = m.limits.filter((l) => l !== loose) as [Limit, Limit];
  const part = (l: Limit) => at(g.parts, m.limits.indexOf(l));
  const extra = spare(loose, p);
  const [onlyY, onlyX] = [at(m.points, 0), at(m.points, 3)];
  const alone = Math.min(worthAt(z, onlyX), worthAt(z, onlyY));
  const other = m.points.find((q) => !samePoint(q, p) && q[0] > 0 && q[1] > 0) as Point;
  const [o1, o2] = m.limits.filter((l) => spare(l, other) === 0) as [Limit, Limit];
  const [X, Y] = [cap(g.x), cap(g.y)];
  return {
    prompt: {
      text: `${g.firm} mixes ${g.what} from ${g.x} and ${g.y}. The table shows the units of each content in a kg, and the least units that a batch must hold.\n\n(a) Write the linear programme for the cheapest batch. Let x be the kg of ${g.x} and y the kg of ${g.y}.\n(b) Find the corners of the feasible region. Say on which side of the lines it lies, and why.\n(c) Find the cheapest batch. What does it save against the cheaper batch made of one ingredient only?\n(d) Which content is above its least figure, and by how much?`,
      tables: [{
        head: ['Content', `Units in a kg of ${g.x}`, `Units in a kg of ${g.y}`, 'Least units in a batch'],
        rows: [...m.limits.map((l, i) => [at(g.parts, i), String(l.a), String(l.b), num(l.rhs)]), ['Cost per kg', inr(z[0]), inr(z[1]), '—']],
      }],
    },
    conventions: ['A batch may have any weight.', 'More than the least units of a content does no harm.'],
    checkpoints: [
      plainCheck('x', `${X} in the cheapest batch (kg)`, p[0], 'Solve two lines at a time, and keep only the crossings that meet the third need.'),
      plainCheck('y', `${Y} in the cheapest batch (kg)`, p[1], 'Put your first figure into one of the two lines that cross at this corner.', (o) => (one.rhs - one.a * (o.x ?? 0)) / one.b, 0.01),
      rupeeCheck('cost', 'Cost of the cheapest batch', b.value, 'Kg × cost per kg, for both ingredients.', (o) => (o.x ?? 0) * z[0] + (o.y ?? 0) * z[1]),
      rupeeCheck('save', 'Saving against one ingredient only', alone - b.value, 'With one ingredient, all three needs must be met. The hardest one sets the kg.', (o) => alone - (o.cost ?? 0)),
      plainCheck('extra', `Units of ${part(loose).toLowerCase()} above the least figure`, extra, 'Work out what the cheapest batch holds of this content.', (o) => loose.a * (o.x ?? 0) + loose.b * (o.y ?? 0) - loose.rhs),
    ],
    answer: [
      { text: `**(a) The model**\nMinimise Z = ${sumText(z)}\nsubject to\n${m.limits.map((l) => `${limitText(l)} (${part(l).toLowerCase()})`).join('\n')}\nx, y ≥ 0` },
      {
        text: `**(b) The region and its corners**\n${m.limits.map((l) => `- ${part(l)}: a line through ${endsText(l)}.`).join('\n')}\nAn empty batch (the origin) meets no need. So the region lies on the far side of all three lines, and it is open on the outside.\n\n${part(one)} and ${part(two).toLowerCase()} cross: ${solveText(one, two, p)}.\n${part(o1)} and ${part(o2).toLowerCase()} cross: ${solveText(o1, o2, other)}.\nOn each axis the **highest** end is the corner, because all needs must be met: ${pointText(onlyY)} and ${pointText(onlyX)}.`,
      },
      { text: '**(c) The cheapest batch**', tables: [cornerTable('Cost at each corner', [`${X} (kg)`, `${Y} (kg)`, 'Cost'], z, m.points, p)] },
      { text: `The cheapest batch has **${num(p[0])} kg of ${g.x} and ${num(p[1])} kg of ${g.y}** and costs **${inr(b.value)}**. The cheaper batch of one ingredient costs ${inr(alone)}, so mixing saves ${inr(alone - b.value)}.` },
      { text: `**(d) Surplus**\n${m.limits.map((l) => `${part(l)}: ${l.a} × ${num(p[0])} + ${l.b} × ${num(p[1])} = ${num(l.rhs + spare(l, p))}, least figure ${num(l.rhs)}`).join('\n')}\n${part(loose)} has a surplus of **${num(extra)} units**. The other two needs are just met.` },
    ],
    guide: [
      step(1, 'Variables named, and the objective written with “minimise”'),
      step(1, 'Three needs written with ≥, and x, y ≥ 0'),
      step(1, 'Region on the far side of the lines, since the origin meets no need'),
      step(1, `Crossing of ${part(one).toLowerCase()} and ${part(two).toLowerCase()} solved: ${pointText(p)}`),
      step(1, 'Other corners found, with the highest end taken on each axis'),
      step(1, `Cost worked out at every corner, and the cheapest named: ${inr(b.value)}`),
      step(1, `Saving of ${inr(alone - b.value)}, and a surplus of ${num(extra)} units of ${part(loose).toLowerCase()}`),
    ],
    watch: [
      'On an axis take the **higher** end of the lines. The lower one leaves a need unmet.',
      'Take each limit from a row of the table: one content, both ingredients.',
      'What lies above a “≥” limit is called surplus, not slack.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const rows = (s.prompt.tables?.[0]?.rows ?? []).slice(0, 3).map((r) => r[0] as string);
  const ls = rows.map((r) => [1, 2, 3].map((c) => figure(s, r, c)) as [number, number, number]);
  const [c, d] = [figure(s, 'Cost per kg', 1), figure(s, 'Cost per kg', 2)];
  let low = { x: 0, y: 0, z: Infinity };
  for (let x = 0; x <= 2000; x += 1) {
    const y = Math.max(0, ...ls.map(([a, b, h]) => (h - a * x) / b));
    if (c * x + d * y < low.z - 1e-6) low = { x, y, z: c * x + d * y };
  }
  const one = Math.min(c * Math.max(...ls.map(([a, , h]) => h / a)), d * Math.max(...ls.map(([, b, h]) => h / b)));
  const over = ls.map(([a, b, h]) => a * low.x + b * low.y - h).filter((v) => v > 1e-6);
  return over.length === 1 && agrees(s, { x: low.x, y: Math.round(low.y), cost: Math.round(low.z), save: Math.round(one - low.z), extra: Math.round(at(over, 0)) });
}

export const blendUnit = unitsFor('T12')(2, 'The cheapest mix that meets three needs', 'The model, the open region and its corners, the cheapest batch, and the surplus', { build, verify });
