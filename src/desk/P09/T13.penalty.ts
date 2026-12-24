/** T13.d4: a lowest cost with two "at least" limits, solved by the big M method in three tables. */
import type { Rng } from '@/generators/rng';
import { bigIndex, bigTotal, solveBigM, valueOf, type BigTable, type BigTurn, type Need } from '@/engine/operations/bigm';
import { bestPlan } from '@/engine/operations/linear';
import { bigTableau, equationText, ft, penaltyText, weightText, X } from '@/generators/T/T13.shared';
import type { DeskSheet } from '../types';
import { agrees, figure, inr, num, step, unitsFor } from './kit';
import { at, cap, ge, grab, plainCheck, rupeeCheck, sumText } from './T12.kit';

const MIXES = [
  { firm: 'Hamsa Hatchery', what: 'poultry feed', kinds: ['crushed maize', 'sunflower cake'], needs: ['protein', 'lime'] },
  { firm: 'Godavari Nursery', what: 'plant food', kinds: ['blue mix', 'green mix'], needs: ['nitrogen', 'potash'] },
  { firm: 'Kaveri Canteen', what: 'soup powder', kinds: ['pea flour', 'dried spinach'], needs: ['protein', 'iron'] },
  { firm: 'Pampa Goat Farm', what: 'goat feed', kinds: ['gram husk', 'cottonseed cake'], needs: ['protein', 'minerals'] },
] as const;
const val = (f: { toNumber(): number }) => f.toNumber();
const SUB = ['₁', '₂'];

/** Why the next table follows from this one. */
function turnText(t: BigTable, n: BigTurn): string {
  const enters = at(t.names, n.col);
  const leaves = at(t.names, at(t.basis, n.row));
  const shown = t.basis.map((b, i) => {
    const q = n.ratios[i];
    return `${at(t.names, b)}: ${q ? `${ft(at(t.rhs, i))} ÷ ${ft(at(at(t.rows, i), n.col))} = ${ft(q)}` : 'no ratio'}`;
  }).join('; ');
  return `The most negative index is ${weightText(at(bigIndex(t), n.col))}, so **${enters} enters**. Ratios: ${shown}. The lowest is that of ${leaves}, so **${leaves} leaves**. The key figure is ${ft(at(at(t.rows, n.row), n.col))}.`;
}

function build(rng: Rng): DeskSheet | null {
  const [a, b, c, d] = [rng.int(1, 5), rng.int(1, 5), rng.int(1, 5), rng.int(1, 5)] as const;
  const det = Math.abs(a * d - b * c);
  if (det === 0 || det > 9) return null;
  // Start from whole prices of the needs and whole quantities, so that the last table reads easily.
  const worth = [rng.int(2, 9), rng.int(2, 9)] as const;
  const kg = [rng.step(10, 90, 5), rng.step(10, 90, 5)] as const;
  const cost = [a * worth[0] + c * worth[1], b * worth[0] + d * worth[1]] as const;
  const needs: Need[] = [
    { takes: [a, b], sense: '>=', rhs: a * kg[0] + b * kg[1] },
    { takes: [c, d], sense: '>=', rhs: c * kg[0] + d * kg[1] },
  ];
  const run = solveBigM(cost, needs);
  if (run.tie || run.tables.length !== 3 || cost[0] === cost[1]) return null;
  const [t1, t2, t3] = run.tables as [BigTable, BigTable, BigTable];
  const [n1, n2] = run.turns as [BigTurn, BigTurn];
  // Two turns must clear both artificial variables.
  if (t3.names.some((n) => n.startsWith('A')) || t2.rhs.some((f) => f.denominator > 1)) return null;
  const lead = n1.col;
  const other = 1 - lead;
  const left = 1 - n1.row;
  const start = val(valueOf(t2, at(X, lead)));
  const short = val(valueOf(t2, `A${at(SUB, left)}`));
  if (short < 1) return null;
  const z = cost[0] * kg[0] + cost[1] * kg[1];
  const g = rng.pick(MIXES);
  const need = (i: number) => at(needs, i);
  const table = (t: BigTable, i: number) => bigTableau(t, `Table ${i}`);
  return {
    prompt: {
      text: `${g.firm} mixes ${g.what} from ${g.kinds[0]} (x₁ kg) and ${g.kinds[1]} (x₂ kg). A batch needs at least ${num(need(0).rhs)} units of ${g.needs[0]} and at least ${num(need(1).rhs)} units of ${g.needs[1]}. The table shows what a kg holds and costs.\n\n(a) Write the problem of the cheapest batch. Turn it into a maximum with surplus and artificial variables, and give the artificial variables the penalty M.\n(b) Solve it by the big M method. Say for each turn which variable enters and which leaves.\n(c) State the cheapest batch and its cost.\n(d) What would one more unit of ${g.needs[0]} add to the cost, and what one more unit of ${g.needs[1]}?`,
      tables: [{
        head: ['Material', `Units of ${g.needs[0]}`, `Units of ${g.needs[1]}`, 'Cost of a kg'],
        rows: g.kinds.map((k, j) => [cap(k), String(at(need(0).takes, j)), String(at(need(1).takes, j)), inr(at(cost, j))]),
      }],
    },
    conventions: ['Use Zj − Cj for the index row. The variable with the most negative figure enters.', 'A batch may have any weight, and more than the needed units does no harm.'],
    checkpoints: [
      plainCheck('start', `${cap(at(g.kinds, lead))} after the first turn (kg)`, start, 'Compare the figures with M first. Then find the lowest ratio in that column.'),
      plainCheck('short', `Artificial variable still in the basis after the first turn (units of ${at(g.needs, left)})`, short, 'It is the part of this need that the kg of the first turn do not cover.', (o) => need(left).rhs - at(need(left).takes, lead) * (o.start ?? 0)),
      plainCheck('a', `${cap(g.kinds[0])} in the cheapest batch (kg)`, kg[0], 'Read the quantity at the end of the row of x₁ in the last table.'),
      plainCheck('b', `${cap(g.kinds[1])} in the cheapest batch (kg)`, kg[1], 'Both needs are just met. Put your first figure into one of them.', (o) => (need(0).rhs - a * (o.a ?? 0)) / b, 0.01),
      rupeeCheck('z', 'Lowest cost', z, 'Kg × cost of a kg, for both materials.', (o) => cost[0] * (o.a ?? 0) + cost[1] * (o.b ?? 0)),
      rupeeCheck('p', `Cost of one more unit of ${g.needs[0]}`, worth[0], 'Read the index row of the last table under the surplus variable of this need.'),
    ],
    answer: [
      { text: `**(a) The problem**\nMinimise C = ${sumText(cost, X)}\nsubject to\n${needs.map((n, i) => `${sumText(n.takes, X)} ≥ ${num(n.rhs)} (${g.needs[i]})`).join('\n')}\nx₁, x₂ ≥ 0\n\nAs a maximum, with s₁ and s₂ for what lies above the needs and A₁ and A₂ as artificial variables:\n${penaltyText(cost, needs)}\n${needs.map(equationText).join('\n')}\nAll variables are nil or more. A₁ and A₂ fill the first basis.`, tables: [table(t1, 1)] },
      { text: `**(b) First turn**\n${turnText(t1, n1)}\nTable 2 has ${num(start)} kg of ${at(g.kinds, lead)}. A${at(SUB, left)} still stands at ${num(short)}, so ${num(short)} units of ${at(g.needs, left)} are missing. The column of A${at(SUB, n1.row)} is left out, as this variable must not come back.`, tables: [table(t2, 2)] },
      { text: `**Second turn**\n${turnText(t2, n2)}`, tables: [table(t3, 3)] },
      { text: `**(c) The cheapest batch**\nNo index figure is negative and no artificial variable is left, so table 3 is the last. The batch is **${num(kg[0])} kg of ${g.kinds[0]} and ${num(kg[1])} kg of ${g.kinds[1]}**. Z is ${weightText(bigTotal(t3))}, so the lowest cost is **${inr(z)}**: ${num(kg[0])} × ${cost[0]} + ${num(kg[1])} × ${cost[1]}.` },
      { text: `**(d) One more unit of a need**\nThe index row has ${worth[0]} under s₁ and ${worth[1]} under s₂. One more unit of ${g.needs[0]} would add **${inr(worth[0])}** to the cost, and one more unit of ${g.needs[1]} **${inr(worth[1])}**. Test: ${num(need(0).rhs)} × ${worth[0]} + ${num(need(1).rhs)} × ${worth[1]} = ${inr(z)}.` },
    ],
    guide: [
      step(1, 'Problem written, with surplus and artificial variables and the penalty −M'),
      step(1, 'First table set up, with the index row in terms of M'),
      step(1, `First turn: ${at(X, lead)} enters and A${at(SUB, n1.row)} leaves, with the ratios`),
      step(1, 'Table 2 worked out with its index row'),
      step(1, `Second turn: ${at(X, other)} enters and A${at(SUB, left)} leaves, and table 3 worked out`),
      step(1, `Cheapest batch stated, with its cost of ${inr(z)}`),
      step(1, `Costs of one more unit: ${inr(worth[0])} and ${inr(worth[1])}`),
    ],
    watch: [
      'An “at least” limit needs both variables: the surplus is taken off, the artificial one is added.',
      'M is larger than any other figure. Compare the numbers of M first, and the plain figures only if these are equal.',
      'Z is the cost with its sign turned. State the cost itself in your answer.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const names = (s.prompt.tables?.[0]?.rows ?? []).map((r) => r[0] as string);
  const m = names.map((n) => [1, 2, 3].map((c) => figure(s, n, c)) as [number, number, number]);
  const rhs = [grab(s, /at least ([\d,]+) units/), grab(s, /and at least ([\d,]+) units/)] as const;
  const [x, y] = [at(m, 0), at(m, 1)];
  // The corners of the graph, without any table.
  const best = bestPlan([ge(x[0], y[0], rhs[0]), ge(x[1], y[1], rhs[1])], [x[2], y[2]], 'min');
  if (best.status !== 'one') return false;
  // In the first table the number of M in a column is the sum of its units, and only one need can stop the rise.
  const lead = x[0] + x[1] > y[0] + y[1] ? x : y;
  const start = Math.min(rhs[0] / lead[0], rhs[1] / lead[1]);
  const short = Math.max(rhs[0] - start * lead[0], rhs[1] - start * lead[1]);
  const [u, v] = at(best.at, 0);
  const more = (x[2] * y[1] - y[2] * x[1]) / (x[0] * y[1] - y[0] * x[1]);
  return agrees(s, { start: Math.round(start), short: Math.round(short), a: Math.round(u), b: Math.round(v), z: Math.round(best.value), p: Math.round(more) });
}

export const penaltyUnit = unitsFor('T13')(4, 'A lowest cost by the big M method', 'Surplus and artificial variables, three tables with the penalty M, the cheapest batch, and the cost of one more unit', { build, verify });
