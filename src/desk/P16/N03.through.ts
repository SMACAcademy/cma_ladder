/** N03.d3: a cheapest mix of two materials for three needs, solved through its dual, so that no artificial variables are needed. */
import type { DeskSheet } from '../types';
import { frac } from '@/engine/operations/simplex';
import type { Rng } from '@/generators/rng';
import { agrees, inr, num, step, unitsFor } from './kit';
import { INDEX, RULE_MAX, amount, at, cap, drawLast, drawUntil, dualTables, dualTurn, ft, grab, n0, plainCheck, rowOf, rupeeCheck, search, worthEnds, worthRow } from './N03.kit';

const CASES = [
  { firm: 'Dhavala Hatchery', mix: 'feed', parts: ['oyster grit', 'maize meal'], needs: ['lime', 'energy', 'protein'] },
  { firm: 'Haritha Manures', mix: 'manure', parts: ['bone dust', 'neem cake'], needs: ['phosphate', 'nitrogen', 'potash'] },
  { firm: 'Urvashi Stables', mix: 'fodder', parts: ['oat straw', 'gram husk'], needs: ['fibre', 'starch', 'protein'] },
  { firm: 'Indumati Aquaria', mix: 'fish food', parts: ['shrimp meal', 'wheat germ'], needs: ['protein', 'fat', 'iodine'] },
] as const;

function build(rng: Rng): DeskSheet | null {
  const k = rng.pick(CASES);
  // The dual is drawn: three prices, two ceilings (the prices of the materials).
  const drawn = drawLast(rng, { aim: 'max', n: 3, senses: ['<=', '<='], worth: [20, 200, 5], plan: [2, 12, 1], takes: 6, den: 6, turns: [2, 2] }, (g) => g.table.basis.every((b) => b < 3) && g.index.slice(3).every((w) => w.k.denominator === 1));
  if (!drawn) return null;
  const { m, s, g } = drawn;
  const [c1, c2] = m.needs.map((n) => n.rhs) as [number, number];
  const [x1, x2] = [0, 1].map((i) => -n0(at(g.index, 3 + i).k)) as [number, number];
  const y = [0, 1, 2].map((i) => n0(amount(g.table, `x${'₁₂₃'[i]}`)));
  const free = y.indexOf(0);
  const j = rng.pick([0, 1, 2].filter((r) => r !== free));
  const reach = worthEnds(g, j)?.up ?? 0;
  if (reach < 3 || c1 === c2 || x1 < 2 || x2 < 2) return null;
  const by = rng.int(2, Math.min(reach - 1, 20));
  const a = (i: number, r: number) => at(at(m.needs, i).takes, r);
  const cost = c1 * x1 + c2 * x2;
  const more = by * at(y, j);
  const need = (r: number) => at(k.needs, r);
  const row = at(g.table.rows, g.table.basis.indexOf(j));
  const over = a(0, free) * x1 + a(1, free) * x2;
  // The new mix: the figures under t₁ and t₂ in the row of this price show how the materials move.
  const nx = [0, 1].map((i) => ft(at(row, 3 + i).mul(frac(by)).sub(at(g.index, 3 + i).k)));
  return {
    prompt: {
      text: `${k.firm} makes a batch of ${k.mix} from ${k.parts[0]} (x₁ kg) and ${k.parts[1]} (x₂ kg) at the lowest cost. The table shows the units in a kg, the units that a batch must hold at least, and the prices.\n\n(a) Write the problem and its dual. Why is the dual the shorter way here? (2 marks)\n(b) Solve the dual by the simplex method, and read the cheapest batch from its last table. (4 marks)\n(c) The need for ${need(j)} rises by ${by} units. What does the cheapest batch cost then? (1 mark)`,
      tables: [{ head: ['One kg of', ...k.needs.map(cap), 'Price'], rows: [...k.parts.map((p, i) => [cap(p), ...[0, 1, 2].map((r) => String(a(i, r))), inr(at([c1, c2], i))]), ['Least units', ...m.worth.map(num), '—']] }],
    },
    conventions: ['y₁, y₂ and y₃ are the prices of the needs, in the order of the table. t₁ and t₂ are the slacks of the dual.', INDEX, RULE_MAX, 'A batch may weigh what it likes, and kg may be fractions.'],
    checkpoints: [
      plainCheck('x1', `Kg of ${k.parts[0]} in the cheapest batch`, x1, 'The kg stand in the last row of the dual, under its slacks. Turn the sign.'),
      plainCheck('x2', `Kg of ${k.parts[1]} in the cheapest batch`, x2, 'Look under the second slack.'),
      rupeeCheck('cost', 'Cost of the cheapest batch', cost, 'Kg times price. W in the last table must be the same.', (o) => c1 * (o.x1 ?? 0) + c2 * (o.x2 ?? 0)),
      rupeeCheck('y', `Price of a unit of ${need(j)}`, at(y, j), 'The quantities of the last table of the dual are prices.'),
      rupeeCheck('later', 'Cost with the higher need', cost + more, 'Old cost, and the further units at their price.', (o) => (o.cost ?? 0) + by * (o.y ?? 0)),
    ],
    answer: [
      {
        text: `**(a) The problem and its dual**\nMinimise Z = ${c1}x₁ + ${c2}x₂, with\n${[0, 1, 2].map((r) => `${worthRow([a(0, r), a(1, r)], ['x₁', 'x₂'])} ≥ ${num(at(m.worth, r))} (${need(r)})`).join('\n')}\nx₁, x₂ ≥ 0\n\n**Dual:** Maximise W = ${m.worth.map((b, r) => `${num(b)}y${'₁₂₃'[r]}`).join(' + ')}, with\n${[0, 1].map((i) => `${worthRow([0, 1, 2].map((r) => a(i, r)))} ≤ ${at([c1, c2], i)} (${k.parts[i]})`).join('\n')}\ny₁, y₂, y₃ ≥ 0\n\nThe problem itself has three limits with ≥, so it needs three surpluses and three artificial variables. The dual has two limits with ≤. Its slacks can start at once, and each table has two rows only.`,
      },
      { text: `**(b) The dual in tables**\n${s.stages.slice(0, -1).map((v, n) => `**Turn ${n + 1}.** ${dualTurn(v)}`).join('\n')}`, tables: dualTables(s) },
      {
        text: `No figure of Cj − Zj is positive. The figures under t₁ and t₂, with the sign turned, are the kg:\n**${num(x1)} kg of ${k.parts[0]} and ${num(x2)} kg of ${k.parts[1]}**\nCost: ${num(x1)} × ${c1} + ${num(x2)} × ${c2} = **${inr(cost)}** = W\nTest of the needs: ${[0, 1, 2].map((r) => `${need(r)} ${num(a(0, r) * x1 + a(1, r) * x2)}`).join(', ')}. The need for ${need(free)} is ${over === at(m.worth, free) ? 'just met' : `passed by ${num(over - at(m.worth, free))}`}, and its price is nil.`,
      },
      {
        text: `**(c) A higher need for ${need(j)}**\nIts price is y${'₁₂₃'[j]} = **${inr(at(y, j))}** a unit. The need is a contribution in the dual. In the row of y${'₁₂₃'[j]}, the figures outside the basis show that the last row keeps its signs up to a rise of ${num(reach)} units, so ${by} units are inside the range.\nNew cost: ${num(cost)} + ${by} × ${at(y, j)} = **${inr(cost + more)}**\nThe mix does change, to ${nx[0]} kg and ${nx[1]} kg.`,
      },
    ],
    guide: [
      step(1, 'Three needs ≥ in the problem, and two ceilings ≤ in the dual'),
      step(1, 'Reason given: no artificial variables, and two rows in place of three'),
      step(1, 'First table of the dual with t₁ and t₂ in the basis'),
      step(1, 'First turn right: entering price, lowest ratio, new rows'),
      step(1, 'Second turn right, with no positive figure left in the last row'),
      step(1, `Batch read from the last row, ${num(x1)} kg and ${num(x2)} kg, for ${inr(cost)}`),
      step(1, `Price of the need used for ${by} units: ${inr(cost + more)}`),
    ],
    watch: [
      'The quantities of the dual are prices in rupees. The kg stand in its last row.',
      'Read down the columns for the lines of the dual: one line for each material.',
      `Do not charge the price for the whole need for ${need(j)}. Only the ${by} further units count.`,
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const [p, q, b] = [0, 1, 2].map((r) => rowOf(s, r)) as [number[], number[], number[]];
  const names = (s.prompt.tables?.[0]?.head ?? []).slice(1, 4).map((v) => v.toLowerCase());
  const j = names.indexOf(/need for (\S+) rises/.exec(s.prompt.text)?.[1] ?? '');
  const by = grab(s, /rises by (\d+) units/);
  const best = (d: number) => search([0, 1, 2].map((r) => ({ a: at(p, r), b: at(q, r), sense: '>=' as const, rhs: at(b, r) + (r === j ? d : 0) })), [at(p, 3), at(q, 3)], 'min');
  const [one, two] = [best(0), best(by)];
  return agrees(s, { x1: Math.round(one.at[0]), x2: Math.round(one.at[1]), cost: Math.round(one.value), y: Math.round((best(0.01).value - one.value) * 100), later: Math.round(two.value) });
}

export const throughUnit = unitsFor('N03')(3, 'The cheapest mix through its dual', 'A minimum with three needs solved by the tables of its dual, and the cost of a higher need', { build: drawUntil(build, 1500), verify });
