/** T13.d1: three products and two kinds of hours, solved by the simplex method in three tables. */
import type { Rng } from '@/generators/rng';
import { entering, frac, indexRow, leaving, plan, ratios, shadowPrices, solve, total, type Programme, type Tableau } from '@/engine/operations/simplex';
import { drawProgramme, ft, namesOf, programmeText, readProgramme, tableauTable, X } from '@/generators/T/T13.shared';
import type { DeskSheet } from '../types';
import { agrees, inr, num, step, unitsFor } from './kit';
import { at, cap, rupeeCheck, unitCheck } from './T12.kit';

const SHOPS = [
  { firm: 'Jhelum Ceramics', goods: ['plates', 'jugs', 'tiles'], hours: ['moulding hours', 'glazing hours'] },
  { firm: 'Vindhya Furniture', goods: ['stools', 'shelves', 'benches'], hours: ['sawing hours', 'joining hours'] },
  { firm: 'Champa Textiles', goods: ['scarves', 'aprons', 'curtains'], hours: ['cutting hours', 'stitching hours'] },
  { firm: 'Udaya Bakers', goods: ['buns', 'rusks', 'tarts'], hours: ['mixing hours', 'oven hours'] },
  { firm: 'Nandi Metals', goods: ['trays', 'buckets', 'lids'], hours: ['pressing hours', 'polishing hours'] },
] as const;

const val = (f: { toNumber(): number }) => f.toNumber();

/** How the step from one table to the next is explained. */
function turnText(t: Tableau): string {
  const names = namesOf(t);
  const e = entering(t) as { col: number };
  const l = leaving(t, e.col) as { row: number };
  const rs = ratios(t, e.col);
  const shown = t.basis.map((b, i) => `${at(names, b)}: ${rs[i] ? `${ft(at(t.rhs, i))} ÷ ${ft(at(at(t.rows, i), e.col))} = ${ft(rs[i])}` : 'no ratio'}`).join('; ');
  return `The most negative index is ${ft(at(indexRow(t), e.col))}, so **${at(names, e.col)} enters**. Ratios: ${shown}. The lowest is that of ${at(names, at(t.basis, l.row))}, so **${at(names, at(t.basis, l.row))} leaves**. The key figure is ${ft(at(at(t.rows, l.row), e.col))}.`;
}

function build(rng: Rng): DeskSheet | null {
  const d = drawProgramme(rng, 3, 2, { den: 5 });
  if (!d) return null;
  const g = rng.pick(SHOPS);
  const [t1, t2, t3] = d.tables as [Tableau, Tableau, Tableau];
  if (t2.rhs.some((f) => f.denominator > 1) || !Number.isInteger(val(total(t2)))) return null;
  const x = plan(t3).map(val);
  const made = [0, 1, 2].filter((j) => at(x, j) > 0) as [number, number];
  const out = [0, 1, 2].find((j) => x[j] === 0) as number;
  const y = shadowPrices(t3).map(val) as [number, number];
  const z = val(total(t3));
  const first = val(total(t2));
  const p = d.p;
  const lost = val(at(indexRow(t3), out));
  const own = (j: number) => at(p.limits, 0).takes[j] as number;
  const own2 = (j: number) => at(p.limits, 1).takes[j] as number;
  const goods = (j: number) => at(g.goods, j);
  const worthOf = (q: readonly number[]) => p.worth.reduce((s, c, j) => s + c * (q[j] ?? 0), 0);
  return {
    prompt: {
      text: `${g.firm} makes ${g.goods[0]} (x₁), ${g.goods[1]} (x₂) and ${g.goods[2]} (x₃) and can sell all it makes. Its weekly plan is to solve this problem, with Z as the contribution in rupees:\n\n${programmeText(p, g.hours)}\n\n(a) Write the limits as equations, and set up the first simplex table.\n(b) Solve the problem by the simplex method. Say for each turn which variable enters and which leaves.\n(c) State the best plan. What is one more hour of each kind worth?\n(d) One product is not made. By how much would its contribution have to rise before it could come into the plan?`,
    },
    conventions: ['Use Zj − Cj for the index row.', 'Quantities may take any value from nil upwards.'],
    checkpoints: [
      rupeeCheck('one', 'Z after the first turn', first, 'Units that enter in the first turn × their contribution.'),
      unitCheck('a', `${cap(goods(made[0]))} in the best plan`, at(x, made[0]), 'Read the quantity at the end of the row of this product in the last table.'),
      unitCheck('b', `${cap(goods(made[1]))} in the best plan`, at(x, made[1]), 'Test your plan in the first limit: all these hours are used.', (o) => (at(p.limits, 0).rhs - own(made[0]) * (o.a ?? 0)) / own(made[1])),
      rupeeCheck('z', 'Highest contribution', z, 'Quantity × contribution, for the products made.', (o) => worthOf([0, 1, 2].map((j) => (j === made[0] ? (o.a ?? 0) : j === made[1] ? (o.b ?? 0) : 0)))),
      rupeeCheck('p', `Worth of one more of the ${g.hours[0]}`, y[0], 'Read the index row under the slack s₁.'),
      rupeeCheck('q', `Worth of one more of the ${g.hours[1]}`, y[1], 'All hours valued at their worth must come to Z.', (o) => ((o.z ?? 0) - at(p.limits, 0).rhs * (o.p ?? 0)) / at(p.limits, 1).rhs),
    ],
    answer: [
      { text: `**(a) Equations and first table**\n${p.limits.map((l, i) => `${l.takes.map((k, j) => `${k === 1 ? '' : k}${X[j]}`).join(' + ')} + s${'₁₂'[i]} = ${num(l.rhs)}`).join('\n')}\ns₁ and s₂ are the unused hours. At the start nothing is made, so they fill the basis.`, tables: [tableauTable(t1, { caption: 'Table 1' })] },
      { text: `**(b) First turn**\n${turnText(t1)}`, tables: [tableauTable(t2, { caption: 'Table 2' })] },
      { text: `**Second turn**\n${turnText(t2)}`, tables: [tableauTable(t3, { caption: 'Table 3' })] },
      { text: `**(c) The best plan**\nNo index figure is negative, so table 3 is the last. The plan is **${num(at(x, made[0]))} ${goods(made[0])} and ${num(at(x, made[1]))} ${goods(made[1])}**, with a contribution of **${inr(z)}**. Table 2 stood at ${inr(first)}.\nUnder s₁ and s₂ stand the worths of one more hour: **${inr(y[0])}** for the ${g.hours[0]} and **${inr(y[1])}** for the ${g.hours[1]}. Test: ${num(at(p.limits, 0).rhs)} × ${y[0]} + ${num(at(p.limits, 1).rhs)} × ${y[1]} = ${inr(z)}.` },
      { text: `**(d) The product left out**\nThe index of ${at(X, out)} is ${num(lost)}. One of the ${goods(out)} takes hours worth ${own(out)} × ${y[0]} + ${own2(out)} × ${y[1]} = ${inr(at(p.worth, out) + lost)} and brings ${inr(at(p.worth, out))}. Its contribution would have to rise by **${inr(lost)}** before it could compete. At just that figure other plans are equally good.` },
    ],
    guide: [
      step(1, 'Slacks added, and the first table set up with the index row'),
      step(1, 'First turn: entering and leaving variable with the ratios'),
      step(1, `Table 2 worked out, with Z = ${inr(first)}`),
      step(1, 'Second turn: entering and leaving variable with the ratios'),
      step(1, `Table 3 worked out, and shown to be the last: Z = ${inr(z)}`),
      step(1, `Plan stated in words, and hours valued at ${inr(y[0])} and ${inr(y[1])}`),
      step(1, `Rise of ${inr(lost)} read from the index of the product left out`),
    ],
    watch: [
      'Divide the **whole** leaving row by the key figure, with the quantity.',
      'Use the new row, not the old one, when you clear the other rows.',
      'Test the last table: put the plan into both limits, and value the hours.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const p: Programme = readProgramme(s.prompt.text);
  if (p.worth.length !== 3 || p.limits.length !== 2) return false;
  // Every pair of products (and each product alone) under both limits, without the simplex method.
  const [l, k] = p.limits as [Programme['limits'][0], Programme['limits'][0]];
  let best = { z: -1, x: [0, 0, 0] };
  for (const [i, j] of [[0, 1], [0, 2], [1, 2]] as const) {
    const det = at(l.takes, i) * at(k.takes, j) - at(l.takes, j) * at(k.takes, i);
    if (det === 0) continue;
    const u = (l.rhs * at(k.takes, j) - at(l.takes, j) * k.rhs) / det;
    const v = (at(l.takes, i) * k.rhs - l.rhs * at(k.takes, i)) / det;
    const z = at(p.worth, i) * u + at(p.worth, j) * v;
    if (u >= 0 && v >= 0 && z > best.z) best = { z, x: [0, 1, 2].map((m) => (m === i ? u : m === j ? v : 0)) };
  }
  const alone = p.worth.map((c, j) => c * Math.min(l.rhs / at(l.takes, j), k.rhs / at(k.takes, j)));
  const [a, b] = [0, 1, 2].filter((j) => at(best.x, j) > 1e-9) as [number, number];
  // The worths of the hours solve one equation for each product made.
  const det = at(l.takes, a) * at(k.takes, b) - at(k.takes, a) * at(l.takes, b);
  const y1 = (at(p.worth, a) * at(k.takes, b) - at(k.takes, a) * at(p.worth, b)) / det;
  const y2 = (at(l.takes, a) * at(p.worth, b) - at(p.worth, a) * at(l.takes, b)) / det;
  const lead = p.worth.indexOf(Math.max(...p.worth));
  const second = solve(p).tables[1];
  return (
    Math.max(...alone) < best.z &&
    second !== undefined && total(second).eq(frac(Math.round(at(alone, lead)))) &&
    agrees(s, { one: Math.round(at(alone, lead)), a: Math.round(at(best.x, a)), b: Math.round(at(best.x, b)), z: Math.round(best.z), p: Math.round(y1), q: Math.round(y2) })
  );
}

export const turnsUnit = unitsFor('T13')(1, 'Three products by the simplex method', 'Equations, three tables with the reasons for each turn, the best plan and the worth of an hour', { build, verify });
