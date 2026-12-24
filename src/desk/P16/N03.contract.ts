/** N03.d2: a maximum with an equation. The dual with a free price, both plans from two short systems of equations, the proof, and the worth of a longer contract. */
import type { DeskSheet } from '../types';
import type { Rng } from '@/generators/rng';
import { agrees, inr, num, step, unitsFor } from './kit';
import { at, bestByPlans, cap, drawUntil, grab, listed, rowOf, rupeeCheck, unitCheck, type Model } from './N03.kit';

const CASES = [
  { firm: 'Aparajita Candles', goods: ['pillar', 'jar', 'tea light box'], many: ['pillars', 'jars', 'tea light boxes'], hours: 'casting', buyer: 'a hotel chain' },
  { firm: 'Madhumalati Soaps', goods: ['bar', 'bottle', 'gift set'], many: ['bars', 'bottles', 'gift sets'], hours: 'packing', buyer: 'an airport shop' },
  { firm: 'Tilottama Frames', goods: ['small frame', 'large frame', 'mirror'], many: ['small frames', 'large frames', 'mirrors'], hours: 'joinery', buyer: 'a furniture house' },
  { firm: 'Vrindavani Masks', goods: ['lion mask', 'tiger mask', 'king mask'], many: ['lion masks', 'tiger masks', 'king masks'], hours: 'painting', buyer: 'a theatre' },
] as const;
const X = ['x₁', 'x₂', 'x₃'];

function build(rng: Rng): DeskSheet | null {
  const k = rng.pick(CASES);
  const a = rng.shuffle([1, 2, 3, 4, 5, 6]).slice(0, 3);
  const [y1, y2] = [rng.int(5, 25), rng.int(3, 24) * rng.pick([-1, 1])];
  const out = rng.int(0, 2);
  const [i, j] = [0, 1, 2].filter((v) => v !== out) as [number, number];
  const gap = rng.int(2, 9);
  const c = a.map((v, r) => v * y1 + y2 - (r === out ? gap : 0));
  const [xi, xj] = [rng.int(10, 60), rng.int(10, 60)];
  const [K, H] = [xi + xj, at(a, i) * xi + at(a, j) * xj];
  if (c.some((v) => v < 8) || new Set(c).size < 3) return null;
  const m: Model = { aim: 'max', worth: c, needs: [{ takes: a, sense: '<=', rhs: H }, { takes: [1, 1, 1], sense: '=', rhs: K }] };
  const z = at(c, i) * xi + at(c, j) * xj;
  if (Math.abs(bestByPlans(m) - z) > 1e-6) return null;
  // A longer contract: whole pieces of both goods, and both above nil.
  const d = rng.int(2, 10);
  const di = (0 - at(a, j) * d) / (at(a, i) - at(a, j));
  const [ni, nj] = [xi + di, xj + d - di];
  if (!Number.isInteger(ni) || ni < 2 || nj < 2) return null;
  const change = Math.abs(d * y2);
  const up = y2 > 0;
  const good = (r: number) => at(k.goods, r);
  const many = (r: number) => at(k.many, r);
  const lineOf = (r: number) => `${at(a, r) === 1 ? '' : at(a, r)}y₁ + y₂`;
  const [big, small] = at(a, i) > at(a, j) ? [i, j] : [j, i];
  const [xb, xs] = big === i ? [xi, xj] : [xj, xi];
  const da = at(a, big) - at(a, small);
  const w = (v: number) => (v < 0 ? `(−${num(-v)})` : num(v));
  return {
    prompt: {
      text: `${k.firm} has a contract with ${k.buyer} for exactly ${K} pieces a week in all, of any kind. It has no other buyers. There are ${num(H)} ${k.hours} hours a week.\n\nThe planner is sure that the best plan has **no ${many(out)}**, and that all hours are used.\n\n(a) Write the problem and its dual. (2 marks)\n(b) Find the plan and the two best prices without a simplex table, and prove that the planner is right. (3 marks)\n(c) ${cap(k.buyer.replace(/^an? /, 'the '))} would like ${d} pieces more a week, at the same prices and with the same ${k.hours} hours. What does this change, and what should the firm answer? (2 marks)`,
      tables: [{ head: ['One piece', `${cap(k.hours)} hours`, 'Contribution'], rows: k.goods.map((n, r) => [cap(n), String(at(a, r)), inr(at(c, r))]) }],
    },
    conventions: ['x₁, x₂ and x₃ are the pieces, in the order of the table.', 'y₁ is the price of an hour and y₂ that of a piece in the contract.', 'Give the size of y₂ without its sign in the boxes, and the sign in your answer.'],
    checkpoints: [
      unitCheck('xb', `${cap(many(big))} in the plan`, xb, 'Two goods, two equations: pieces and hours. Take the pieces, times the lower hours, off the hours.'),
      unitCheck('xs', `${cap(many(small))} in the plan`, xs, 'The two goods make up the contract.', (o) => K - (o.xb ?? 0)),
      rupeeCheck('y1', 'y₁, the price of an hour', y1, 'Both goods are made, so both lines of the dual hold as equations. Take one from the other.'),
      rupeeCheck('y2', 'y₂, its size', Math.abs(y2), 'Put y₁ into one of the two equations.', (o) => Math.abs(at(c, small) - at(a, small) * (o.y1 ?? 0))),
      rupeeCheck('z', 'Highest contribution a week', z, 'Pieces times contribution. W must give the same.', (o) => at(c, big) * (o.xb ?? 0) + at(c, small) * (o.xs ?? 0)),
      rupeeCheck('change', 'Change of the contribution with the longer contract', change, 'Further pieces times their price. Test that both quantities stay above nil.', (o) => d * (o.y2 ?? 0)),
    ],
    answer: [
      {
        text: `**(a) The problem and its dual**\nMaximise Z = ${c.map((v, r) => `${v}${at(X, r)}`).join(' + ')}, with\n${a.map((v, r) => `${v === 1 ? '' : v}${at(X, r)}`).join(' + ')} ≤ ${num(H)} (${k.hours} hours)\nx₁ + x₂ + x₃ = ${K} (contract)\nx₁, x₂, x₃ ≥ 0\n\n**Dual:** Minimise W = ${num(H)}y₁ + ${K}y₂, with\n${[0, 1, 2].map((r) => `${lineOf(r)} ≥ ${at(c, r)} (${good(r)})`).join('\n')}\ny₁ ≥ 0, and **y₂ free**, as the contract is an equation`,
      },
      {
        text: `**(b) The plan and the prices**\nWithout ${many(out)}, two equations are left:\n${at(X, small)} + ${at(X, big)} = ${K} and ${at(a, small) === 1 ? '' : at(a, small)}${at(X, small)} + ${at(a, big)}${at(X, big)} = ${num(H)}\n${at(X, big)} = (${num(H)} − ${at(a, small)} × ${K}) ÷ ${da} = **${num(xb)}** and ${at(X, small)} = ${K} − ${num(xb)} = **${num(xs)}**\n\nBoth goods are made, so their lines hold as equations:\n${lineOf(small)} = ${at(c, small)} and ${lineOf(big)} = ${at(c, big)}\ny₁ = (${at(c, big)} − ${at(c, small)}) ÷ ${da} = **${inr(y1)}**\ny₂ = ${at(c, small)} − ${at(a, small)} × ${y1} = **${up ? '' : '−'}${inr(Math.abs(y2))}**`,
      },
      {
        text: `**Proof.** The line of the ${good(out)}: ${at(a, out)} × ${y1} ${up ? '+' : '−'} ${Math.abs(y2)} = ${at(c, out) + gap}, not below ${at(c, out)}. So the prices are allowed.\nZ = ${xb} × ${at(c, big)} + ${xs} × ${at(c, small)} = **${inr(z)}**\nW = ${num(H)} × ${y1} + ${K} × ${w(y2)} = ${inr(z)}\nThe two values are equal, so both plans are the best. The planner is right: a ${good(out)} takes hours and a place in the contract that are worth ${inr(gap)} more than it brings.`,
      },
      {
        text: `**(c) ${d} pieces more**\nThe price of a piece in the contract is ${up ? '' : '−'}${inr(Math.abs(y2))}. The plan becomes ${listed([[i, ni], [j, nj]].map(([r, v]) => `${num(v as number)} ${many(r as number)}`))}. Both stay above nil, so the prices hold.\nChange: ${d} × ${w(y2)}, a ${up ? 'rise' : 'fall'} of **${inr(change)}** a week\n\n**Advice:** ${up ? `agree. The ${d} pieces add to the contribution, although no hour is added, because the firm shifts to goods that take less time.` : `do not agree at the present prices. More pieces with the same hours push the plan towards goods that take less time and earn less. The firm can agree if the buyer pays more than ${inr(change)} a week on top, or ${inr(Math.abs(y2))} for each further piece.`}`,
      },
    ],
    guide: [
      step(1, 'Problem with a ceiling and an equation, and the contributions in the objective'),
      step(1, 'Dual with three lines ≥ and a free price for the contract'),
      step(1, `Plan from two equations: ${num(xb)} ${many(big)} and ${num(xs)} ${many(small)}`),
      step(1, `Prices from the lines of the goods that are made, with y₁ = ${inr(y1)}`),
      step(1, `Line of the ${good(out)} tested, and both values equal to ${inr(z)}`),
      step(1, `New plan tested, and a change of ${inr(change)} with its sign`),
      step(1, 'Clear answer to the buyer, with the reason'),
    ],
    watch: [
      'An equation has a free price. Do not write y₂ ≥ 0 by habit.',
      `Only goods that are made give equations. The line of the ${good(out)} has a gap.`,
      'Equal values alone prove nothing if one of the two plans breaks a limit. Test the lines too.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const rows = [0, 1, 2].map((r) => rowOf(s, r)) as [number, number][];
  const [K, H, d] = [grab(s, /exactly (\d+) pieces/), grab(s, /There are ([\d,]+) /), grab(s, /would like (\d+) pieces/)] as [number, number, number];
  const z = (h: number, n: number) => bestByPlans({ aim: 'max', worth: rows.map((r) => r[1]), needs: [{ takes: rows.map((r) => r[0]), sense: '<=', rhs: h }, { takes: [1, 1, 1], sense: '=', rhs: n }] });
  // The best mix of two goods over all pairs that use all hours.
  let best = { v: -Infinity, big: 0, small: 0 };
  for (const p of rows) for (const q of rows) {
    if (p[0] <= q[0]) continue;
    const x = (H - q[0] * K) / (p[0] - q[0]);
    if (x >= 0 && x <= K && x * p[1] + (K - x) * q[1] > best.v) best = { v: x * p[1] + (K - x) * q[1], big: x, small: K - x };
  }
  const y2 = Math.round((z(H, K + 0.01) - z(H, K)) * 100);
  const change = Math.round(z(H, K + d) - z(H, K));
  return Math.abs(z(H, K) - best.v) < 1e-6 && (s.answer.at(-1)?.text ?? '').includes('**Advice:** agree') === change > 0
    && agrees(s, { xb: best.big, xs: best.small, y1: Math.round((z(H + 0.01, K) - z(H, K)) * 100), y2: Math.abs(y2), z: Math.round(best.v), change: Math.abs(change) });
}

export const contractUnit = unitsFor('N03')(2, 'A contract with a price of its own', 'The dual of a mixed problem, both plans from equations, a proof, and the worth of further pieces', { build: drawUntil(build, 3000), verify });
