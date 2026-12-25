/** T13.d3: the cheapest mix of three materials for two needs, solved through the graph of the dual. */
import { toDecimals } from '@/engine/math/round';
import type { Rng } from '@/generators/rng';
import { shadowPrices, total } from '@/engine/operations/simplex';
import { corners, type Limit } from '@/engine/operations/linear';
import { drawProgramme } from '@/generators/T/T13.shared';
import type { DeskSheet } from '../types';
import { agrees, figure, inr, num, step, unitsFor } from './kit';
import { at, cap, grab, limitText, le, plainCheck, pointText, rupeeCheck, solveText, sumText, whole, worthAt } from './T12.kit';

const MIXES = [
  { firm: 'Surabhi Dairy', what: 'cattle feed', kinds: ['maize', 'bran', 'oilcake'], needs: ['protein', 'minerals'] },
  { firm: 'Vasudha Farms', what: 'manure', kinds: ['compost', 'neem mix', 'bone meal'], needs: ['nitrogen', 'phosphate'] },
  { firm: 'Annam Hostel', what: 'a meal mix', kinds: ['millet', 'lentils', 'groundnuts'], needs: ['protein', 'iron'] },
  { firm: 'Matsya Farms', what: 'fish feed', kinds: ['rice bran', 'soya meal', 'shrimp meal'], needs: ['protein', 'calcium'] },
] as const;
const val = (f: { toNumber(): number }) => f.toNumber();

function build(rng: Rng): DeskSheet | null {
  const d = drawProgramme(rng, 2, 3, { plan: [2, 9, 1], price: [5, 40, 5], den: 60 });
  if (!d || new Set(d.p.limits.map((l) => l.rhs)).size < 3) return null;
  const g = rng.pick(MIXES);
  const need = [at(d.p.worth, 0), at(d.p.worth, 1)] as [number, number];
  const lines: Limit[] = d.p.limits.map((l) => le(at(l.takes, 0), at(l.takes, 1), l.rhs));
  const points = corners(lines);
  const z = val(total(d.last));
  const best = points.find((p) => Math.abs(worthAt(need, p) - z) < 1e-9);
  if (!best || !whole(...best)) return null;
  const kg = shadowPrices(d.last).map(val);
  const used = [0, 1, 2].filter((i) => at(kg, i) > 0) as [number, number];
  const out = kg.indexOf(0);
  const [L, K] = [at(lines, used[0]), at(lines, used[1])];
  const O = at(lines, out);
  const alone = lines.map((l) => l.rhs * Math.max(need[0] / l.a, need[1] / l.b));
  const lowest = Math.min(...alone);
  const cheap = Math.round(lowest);
  if (!whole(lowest) || cheap - z < 20) return null;
  const two = (n: number) => (Number.isInteger(n) ? num(n) : toDecimals(n, 2));
  const kind = (i: number) => at(g.kinds, i);
  const value = O.a * best[0] + O.b * best[1];
  return {
    prompt: {
      text: `${g.firm} mixes ${g.what} from ${g.kinds[0]}, ${g.kinds[1]} and ${g.kinds[2]}. A batch needs at least ${num(need[0])} units of ${g.needs[0]} and at least ${num(need[1])} units of ${g.needs[1]}. The table shows what a kg holds and costs.\n\n(a) Write the problem of the cheapest batch, with x₁, x₂ and x₃ for the kg of the three materials. Then write its dual.\n(b) Solve the dual with the help of a graph.\n(c) Find the cheapest batch from the solution of the dual, and test it.\n(d) What does the firm save against the cheapest batch made of one material only?`,
      tables: [{
        head: ['Material', `Units of ${g.needs[0]}`, `Units of ${g.needs[1]}`, 'Cost of a kg'],
        rows: lines.map((l, i) => [cap(kind(i)), String(l.a), String(l.b), inr(l.rhs)]),
      }],
    },
    conventions: ['A batch may have any weight.', 'More than the needed units does no harm.'],
    checkpoints: [
      rupeeCheck('y', `Price of a unit of ${g.needs[0]} in the best solution of the dual`, best[0], 'Compare the corners of the graph. The best one lies where two limits cross.'),
      rupeeCheck('w', 'Best value of the dual', z, 'Units needed × price of a unit, for both needs.'),
      plainCheck('a', `${cap(kind(used[0]))} in the cheapest batch (kg)`, at(kg, used[0]), 'Only the materials whose limits cross at the best corner are used. Both needs are then just met.'),
      plainCheck('b', `${cap(kind(used[1]))} in the cheapest batch (kg)`, at(kg, used[1]), 'Put your first figure into the equation of one need.', (o) => (need[0] - L.a * (o.a ?? 0)) / K.a, 0.01),
      rupeeCheck('save', 'Saving against one material only', cheap - z, 'For one material alone, the harder of the two needs sets the kg.', (o) => cheap - (o.w ?? 0)),
    ],
    answer: [
      { text: `**(a) The problem and its dual**\nMinimise Z = ${lines.map((l, i) => `${l.rhs}x${'₁₂₃'[i]}`).join(' + ')}\nsubject to\n${lines.map((l, i) => `${l.a === 1 ? '' : l.a}x${'₁₂₃'[i]}`).join(' + ')} ≥ ${num(need[0])} (${g.needs[0]})\n${lines.map((l, i) => `${l.b === 1 ? '' : l.b}x${'₁₂₃'[i]}`).join(' + ')} ≥ ${num(need[1])} (${g.needs[1]})\nx₁, x₂, x₃ ≥ 0\n\nLet x and y be the prices of a unit of ${g.needs[0]} and of ${g.needs[1]}. The dual is:\nMaximise W = ${num(need[0])}x + ${num(need[1])}y\nsubject to\n${lines.map((l, i) => `${limitText(l)} (${kind(i)})`).join('\n')}\nx, y ≥ 0` },
      {
        text: `**(b) The dual on a graph**\nThe dual has only two variables, so it can be drawn. Its corners are:`,
        tables: [{ head: ['Corner', 'Price x (₹)', 'Price y (₹)', 'W'], rows: points.filter((p) => p[0] + p[1] > 0).map((p, i) => { const row = [String.fromCharCode(65 + i), two(p[0]), two(p[1]), inr(Math.round(worthAt(need, p)))]; return p === best ? row.map((v) => `**${v}**`) : row; }) }],
      },
      { text: `The best corner lies where the limits of ${kind(used[0])} and ${kind(used[1])} cross: ${solveText(L, K, best)}. So a unit of ${g.needs[0]} is priced at **${inr(best[0])}** and a unit of ${g.needs[1]} at ${inr(best[1])}, and W = **${inr(z)}**.` },
      {
        text: `**(c) The cheapest batch**\nAt these prices the units in a kg of ${kind(out)} are worth ${O.a} × ${best[0]} + ${O.b} × ${best[1]} = ${inr(value)}, less than its cost of ${inr(O.rhs)}. So the batch has no ${kind(out)}. Both prices are above nil, so both needs are just met:\n${sumText([L.a, K.a], ['p', 'q'])} = ${num(need[0])}\n${sumText([L.b, K.b], ['p', 'q'])} = ${num(need[1])}\np = **${num(at(kg, used[0]))} kg of ${kind(used[0])}** and q = **${num(at(kg, used[1]))} kg of ${kind(used[1])}**.\nTest: ${num(at(kg, used[0]))} × ${L.rhs} + ${num(at(kg, used[1]))} × ${K.rhs} = ${inr(z)}, the same as W.`,
      },
      { text: `**(d) One material only**\n${lines.map((l, i) => `- ${cap(kind(i))}: ${two(Math.max(need[0] / l.a, need[1] / l.b))} kg, ${inr(Math.round(at(alone, i)))}`).join('\n')}\nThe cheapest of these costs ${inr(cheap)}. The mix saves ${num(cheap)} − ${num(z)} = **${inr(cheap - z)}**.` },
    ],
    guide: [
      step(1, 'Given problem written with three variables and two “at least” limits'),
      step(1, 'Dual written as a maximum with two prices and three “≤” limits'),
      step(1, 'Lines of the dual drawn, and its corners found'),
      step(1, `Best corner ${pointText(best)} found, with W = ${inr(z)}`),
      step(1, `No ${kind(out)} in the batch, as the units in a kg are worth less than the kg costs`),
      step(1, `Both needs set as equations and solved, and the cost tested: ${inr(z)}`),
      step(1, `Batches of one material worked out, and the saving of ${inr(cheap - z)}`),
    ],
    watch: [
      'Each limit of the dual comes from a **row** of this table, since each row is one material.',
      'The corner gives prices, not kg. The kg come from the two needs.',
      'With one material alone, both needs must still be met. Take the higher weight.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const names = (s.prompt.tables?.[0]?.rows ?? []).map((r) => r[0] as string);
  const m = names.map((n) => [1, 2, 3].map((c) => figure(s, n, c)) as [number, number, number]);
  const [p, q] = [grab(s, /at least ([\d,]+) units/), grab(s, /and at least ([\d,]+) units/)];
  // Search the mixes directly: one material, or two that just meet both needs.
  const alone = Math.min(...m.map(([a, b, c]) => c * Math.max(p / a, q / b)));
  let low = { z: alone, i: -1, j: -1, u: 0, v: 0 };
  m.forEach(([a, b, c], i) =>
    m.forEach(([d, e, f], j) => {
      const det = a * e - d * b;
      if (j <= i || det === 0) return;
      const [u, v] = [(p * e - d * q) / det, (a * q - b * p) / det];
      if (u >= 0 && v >= 0 && c * u + f * v < low.z) low = { z: c * u + f * v, i, j, u, v };
    }),
  );
  if (low.i < 0) return false;
  const [L, K] = [at(m, low.i), at(m, low.j)];
  const y = (L[2] * K[1] - L[1] * K[2]) / (L[0] * K[1] - L[1] * K[0]);
  return agrees(s, { y: Math.round(y), w: Math.round(low.z), a: Math.round(low.u), b: Math.round(low.v), save: Math.round(alone - low.z) });
}

export const dualUnit = unitsFor('T13')(3, 'A cheapest mix through the dual', 'The problem and its dual, the graph of the dual, the mix found from it, and the saving', { build, verify });
