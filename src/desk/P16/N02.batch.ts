/** N02.d3: a batch of fixed size at the lowest cost, with one need, by the big M method; and the price at which the material left out would come in. */
import type { DeskSheet } from '../types';
import type { Rng } from '@/generators/rng';
import { agrees, inr, num, step, unitsFor } from './kit';
import { GONE, RULE_MIN, amount, at, bestByPlans, clean, drawUntil, fullObjective, grab, indexAt, n0, needLine, plainCheck, rowOf, rupeeCheck, solveModel, tablesOf, turnWords, type Model } from './N02.kit';

const CASES = [
  { firm: 'Godhuma Flours', batch: 'flour mix', parts: ['soya flour', 'maize flour', 'gram flour'], need: 'protein' },
  { firm: 'Khetrapal Manures', batch: 'manure', parts: ['bone meal', 'leaf mould', 'oil cake'], need: 'nitrogen' },
  { firm: 'Citrakala Colours', batch: 'paint base', parts: ['white paste', 'chalk paste', 'zinc paste'], need: 'pigment' },
  { firm: 'Gajanan Cattle Feeds', batch: 'cattle feed', parts: ['groundnut cake', 'rice bran', 'cotton seed'], need: 'fat' },
] as const;

function build(rng: Rng): DeskSheet | null {
  const k = rng.pick(CASES);
  const N = rng.step(60, 300, 20);
  const a = [rng.int(2, 9), rng.int(1, 6), rng.int(1, 9)];
  const least = rng.int(2, 7);
  const m: Model = { aim: 'min', worth: [rng.int(12, 60), rng.int(6, 40), rng.int(8, 50)], needs: [{ takes: [1, 1, 1], sense: '=', rhs: N }, { takes: a, sense: '>=', rhs: least * N }] };
  if (new Set(a).size < 3 || new Set(m.worth).size < 3) return null;
  const s = solveModel(m);
  if (!clean(s) || s.stages.length < 3 || s.stages.length > 4 || s.stages.some(({ table: t, index }) => [...t.rows.flat(), ...t.rhs, ...index.flatMap((w) => [w.m, w.k])].some((f) => f.denominator > 7))) return null;
  const X3 = ['x₁', 'x₂', 'x₃'];
  const q = X3.map((x) => n0(amount(s.last.table, x)));
  const out = q.indexOf(0);
  const used = [0, 1, 2].filter((j) => at(q, j) > 0) as [number, number];
  if (used.length !== 2 || out < 0) return null;
  const drop = n0(indexAt(s.last, at(X3, out)));
  const cost = n0(s.last.z.k);
  const price = at(m.worth, out) - drop;
  if (!Number.isInteger(drop) || price < 2) return null;
  const [i, j] = used;
  const first = N + least * N;
  const part = (n: number) => at(k.parts, n);
  return {
    prompt: {
      text: `${k.firm} mixes batches of exactly ${N} kg of ${k.batch} from three materials. On average, a kg of the batch must hold at least ${least} units of ${k.need}. Let x₁, x₂ and x₃ be the kg of ${part(0)}, ${part(1)} and ${part(2)}.\n\n(a) Write the problem as a linear programme, and set up the first table of the big M method. (2 marks)\n(b) Find the cheapest batch by the simplex method. (4 marks)\n(c) One material is left out. At which price per kg would it be worth buying? (1 mark)`,
      tables: [{ head: ['One kg of', `${k.need.charAt(0).toUpperCase()}${k.need.slice(1)} (units)`, 'Price'], rows: k.parts.map((p, n) => [p.charAt(0).toUpperCase() + p.slice(1), String(at(a, n)), inr(at(m.worth, n))]) }],
    },
    conventions: ['Print Cj − Zj as the last row of each table, not Zj − Cj.', RULE_MIN, 'The column of an artificial variable may be dropped when it has left the basis.'],
    checkpoints: [
      plainCheck('m', 'Cost of the first table, as a number of M', first, 'Both artificial variables are in the first basis, at M each. Add their quantities.'),
      plainCheck('one', `Kg of ${part(i)} in the cheapest batch`, at(q, i), 'Go on until no figure of Cj − Zj is negative.'),
      plainCheck('two', `Kg of ${part(j)} in the cheapest batch`, at(q, j), 'The two materials together make up the batch.', (o) => N - (o.one ?? 0)),
      rupeeCheck('cost', 'Cost of the cheapest batch', cost, 'Kg times price, for both materials.', (o) => at(m.worth, i) * (o.one ?? 0) + at(m.worth, j) * (o.two ?? 0)),
      rupeeCheck('price', `Price at which ${part(out)} would be worth buying`, price, 'Take its Cj − Zj in the last table off its present price.'),
    ],
    answer: [
      {
        text: `**(a) The model and the first table**\nMinimise Z = ${m.worth.map((c, n) => `${c}${at(X3, n)}`).join(' + ')}, subject to:\nBatch: ${needLine(at(m.needs, 0))}\n${k.need.charAt(0).toUpperCase()}${k.need.slice(1)}: ${needLine(at(m.needs, 1))}, as ${least} × ${N} = ${num(least * N)}\nx₁, x₂, x₃ ≥ 0\n\nThe equation gets A₁. The need gets the surplus s₂ and A₂. In a minimum, artificial variables cost +M:\n**${fullObjective(m)}**\nThe first plan costs ${N}M + ${num(least * N)}M = **${num(first)}M**. ${GONE}`,
        tables: tablesOf(s).slice(0, 1),
      },
      { text: `**(b) On to the cheapest batch**\n${s.stages.slice(0, -1).map((g, n) => `**Turn ${n + 1}.** ${turnWords(g)}`).join('\n')}`, tables: tablesOf(s, 1) },
      {
        text: `No figure of Cj − Zj is negative, and both artificial variables have left. The cheapest batch has **${num(at(q, i))} kg of ${part(i)} and ${num(at(q, j))} kg of ${part(j)}**.\nCost: ${num(at(q, i))} × ${at(m.worth, i)} + ${num(at(q, j))} × ${at(m.worth, j)} = **${inr(cost)}**\nTest: ${num(at(q, i))} + ${num(at(q, j))} = ${N} kg, with ${at(a, i)} × ${num(at(q, i))} + ${at(a, j)} × ${num(at(q, j))} = ${num(at(a, i) * at(q, i) + at(a, j) * at(q, j))} units of ${k.need}.`,
      },
      { text: `**(c) The material left out**\nCj − Zj of ${at(X3, out)} is ${num(drop)} in the last table. Each kg of ${part(out)} would raise the cost by ${inr(drop)}. At ${inr(at(m.worth, out))} − ${inr(drop)} = **${inr(price)}** a kg it would cost the firm nothing to use it, and below this price it would make the batch cheaper.` },
    ],
    guide: [
      step(1, 'Equation for the batch, need for the whole batch, and prices in the objective'),
      step(1, `First table with A₁ and A₂ at M each, a cost of ${num(first)}M`),
      step(1, `First turn: ${turnShort(s.stages[0])}`),
      step(1, 'Further turns by the most negative Cj − Zj, until none is negative'),
      step(1, `Cheapest batch: ${num(at(q, i))} kg and ${num(at(q, j))} kg`),
      step(1, `Cost of ${inr(cost)}, and the plan put back into both limits`),
      step(1, `Price of ${inr(price)} for the material left out`),
    ],
    watch: [
      `The need is for the whole batch: ${least} units for each of ${N} kg. Do not write ${least} alone on the right side.`,
      'An equation has no slack and no surplus. It needs an artificial variable only.',
      'In a minimum, the most negative figure enters. Compare the terms in M first.',
    ],
  };
}
const turnShort = (g: { table: { names: string[]; basis: number[] }; turn: { col: number; row: number } | null } | undefined): string =>
  g?.turn ? `${at(g.table.names, g.turn.col)} enters and ${at(g.table.names, at(g.table.basis, g.turn.row))} leaves` : '';

function verify(s: DeskSheet): boolean {
  const rows = [0, 1, 2].map((r) => rowOf(s, r)) as [number, number][];
  const [N, least] = [grab(s, /exactly (\d+) kg/), grab(s, /at least (\d+) units/)] as [number, number];
  // Two materials at most: every pair that fills the batch and meets the need with nothing over, and each material alone.
  const cost = (price: number[]) => {
    let best = { z: Infinity, x: [0, 0, 0] };
    const test = (x: number[]) => {
      if (x.some((v) => v < -1e-9) || x.reduce((t, v, n) => t + v * at(rows, n)[0], 0) < least * N - 1e-9) return;
      const z = x.reduce((t, v, n) => t + v * at(price, n), 0);
      if (z < best.z - 1e-9) best = { z, x };
    };
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) {
      if (i === j) { test([0, 1, 2].map((n) => (n === i ? N : 0))); continue; }
      const [u, v] = [at(rows, i)[0], at(rows, j)[0]];
      if (u === v) continue;
      const x = (N * (least - v)) / (u - v);
      test([0, 1, 2].map((n) => (n === i ? x : n === j ? N - x : 0)));
    }
    return best;
  };
  const prices = rows.map((r) => r[1]);
  const best = cost(prices);
  const out = best.x.findIndex((v) => v < 1e-9);
  const [i, j] = [0, 1, 2].filter((n) => n !== out) as [number, number];
  // The price below which the cost of the batch begins to fall.
  let price = at(prices, out);
  while (price > 0 && cost(prices.map((p, n) => (n === out ? price - 1 : p))).z >= best.z - 1e-6) price -= 1;
  const m: Model = { aim: 'min', worth: prices, needs: [{ takes: [1, 1, 1], sense: '=', rhs: N }, { takes: rows.map((r) => r[0]), sense: '>=', rhs: least * N }] };
  return Math.abs(bestByPlans(m) - best.z) < 1e-6 && agrees(s, { m: N + least * N, one: Math.round(at(best.x, i)), two: Math.round(at(best.x, j)), cost: Math.round(best.z), price });
}

export const batchUnit = unitsFor('N02')(3, 'The cheapest batch of fixed size', 'A minimum with an equation and a need by the big M method, and the price that would bring a material in', { build: drawUntil(build, 4000), verify });
