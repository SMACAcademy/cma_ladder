/** N02.d1: a whole question. A maximum with two ceilings and a promise by the big M method, what the promise costs, and advice on the buyer's offer. */
import type { DeskSheet } from '../types';
import type { Rng } from '@/generators/rng';
import { agrees, inr, num, step, unitsFor } from './kit';
import { GONE, RULE_MAX, amount, at, cap, clean, drawUntil, ft, fullObjective, goodsText, grab, indexAt, modelLines, n0, nameOf, needLine, readModel, round, rupeeCheck, search, solveModel, tablesOf, turnWords, unitCheck, type Model } from './N02.kit';

const CASES = [
  { firm: 'Kalpavriksha Crafts', x: 'stools', y: 'racks', limits: ['sawing hours', 'polishing hours'], buyer: 'a hotel' },
  { firm: 'Mayurpankh Weavers', x: 'rugs', y: 'bags', limits: ['loom hours', 'sewing hours'], buyer: 'an airline' },
  { firm: 'Devdaru Toys', x: 'carts', y: 'puzzles', limits: ['cutting hours', 'painting hours'], buyer: 'a school' },
  { firm: 'Meenakari Metals', x: 'trays', y: 'bowls', limits: ['pressing hours', 'enamel hours'], buyer: 'a museum shop' },
] as const;

function build(rng: Rng): DeskSheet | null {
  const k = rng.pick(CASES);
  const [a1, b1, a2, b2] = [rng.int(1, 5), rng.int(1, 5), rng.int(1, 5), rng.int(1, 5)];
  const [x0, y0] = [rng.int(8, 40), rng.int(8, 40)];
  const P = y0 + rng.int(3, 15);
  const m: Model = {
    aim: 'max', worth: [rng.step(20, 120, 5), rng.step(20, 120, 5)],
    needs: [{ takes: [a1, b1], sense: '<=', rhs: a1 * x0 + b1 * y0 }, { takes: [a2, b2], sense: '<=', rhs: a2 * x0 + b2 * y0 }, { takes: [0, 1], sense: '>=', rhs: P }],
  };
  const s = solveModel(m);
  const free = solveModel({ ...m, needs: m.needs.slice(0, 2) });
  if (!clean(s) || !clean(free) || s.stages.length > 4) return null;
  if (s.stages.some(({ table: t }) => [...t.rows.flat(), ...t.rhs].some((f) => f.denominator > 5))) return null;
  const [x, y] = [n0(amount(s.last.table, 'x₁')), n0(amount(s.last.table, 'x₂'))];
  const [fx, fy] = [n0(amount(free.last.table, 'x₁')), n0(amount(free.last.table, 'x₂'))];
  const [z, zFree] = [n0(s.last.z.k), n0(free.last.z.k)];
  const cost = zFree - z;
  if (x === 0 || fx === 0 || cost <= 0 || y !== P) return null;
  const b = Math.round((cost * rng.pick([0.6, 0.75, 1.3, 1.6])) / P);
  const extra = b * P;
  if (b < 2 || Math.abs(extra - cost) < 0.12 * cost) return null;
  const take = extra > cost;
  const gap = Math.abs(extra - cost);
  const [c, d] = m.worth as [number, number];
  const the = k.buyer.replace(/^an? /, 'the ');
  const each = -n0(indexAt(s.last, 's₃'));
  // One more unit must be possible, and must cost what the last row says.
  const more = solveModel({ ...m, needs: m.needs.map((n, i) => (i === 2 ? { ...n, rhs: P + 1 } : n)) });
  if (more.ending !== 'best' || Math.abs(z - n0(more.last.z.k) - each) > 1e-9 || !Number.isInteger(each)) return null;
  const basis = s.last.table.basis.map((j, i) => `${nameOf(s.last, j)} = ${ft(at(s.last.table.rhs, i))}`).join(', ');
  return {
    prompt: {
      text: `${k.firm} makes x₁ ${k.x} and x₂ ${k.y} a week. ${cap(k.buyer)} wants at least ${P} ${k.y} each week. The planner has written the problem with this wish:\n${modelLines(m, [...k.limits, `wish of ${the}`])}\nZ is the contribution in rupees at the usual prices.\n\n(a) Bring the problem into standard form for the big M method, and set up the first simplex table. (4 marks)\n(b) Carry the work on to the best plan. (5 marks)\n(c) ${cap(the)} would pay ${inr(b)} on top of the usual price for each of the ${P} ${k.y}. The firm is free to refuse. Find what the wish costs the firm, and give your advice. (5 marks)`,
    },
    conventions: ['Print Cj − Zj as the last row of each table, not Zj − Cj.', RULE_MAX, 'The column of an artificial variable may be dropped when it has left the basis.', 'The extra price is not part of Z. All goods can be sold.'],
    checkpoints: [
      unitCheck('x', `${cap(k.x)} in the best plan with the wish`, x, 'The work ends when no figure of Cj − Zj is positive. Then read the column of quantities.'),
      unitCheck('y', `${cap(k.y)} in the best plan with the wish`, y, 'The wish binds, so just what is asked for is made.'),
      rupeeCheck('z', 'Highest contribution with the wish', z, 'Sum of Cb times quantity.', (o) => c * (o.x ?? 0) + d * (o.y ?? 0)),
      rupeeCheck('free', 'Highest contribution without the wish', zFree, 'Leave the third limit out and solve again. The first basis then needs no artificial variable.'),
      rupeeCheck('cost', 'What the wish costs a week', cost, 'Take the lower contribution from the higher one.', (o) => (o.free ?? 0) - (o.z ?? 0)),
      rupeeCheck('gap', 'Difference between the extra income and this cost', gap, `Extra income is the extra price times the ${k.y} asked for.`, (o) => Math.abs(extra - (o.cost ?? 0))),
    ],
    answer: [
      {
        text: `**(a) Standard form**\ns₁ and s₂ are slacks, s₃ is the surplus of the wish, and A₃ its artificial variable with −M.\n**${fullObjective(m)}**\n${m.needs.map((n, i) => `${needLine(n).replace(/ [≤≥] /, i < 2 ? ` + s${'₁₂'[i]} = ` : ' − s₃ + A₃ = ')}`).join('\n')}\nThe first basis is s₁, s₂, A₃. ${GONE}`,
        tables: tablesOf(s).slice(0, 1),
      },
      { text: `**(b) On to the best plan**\n${s.stages.slice(0, -1).map((g, i) => `**Turn ${i + 1}.** ${turnWords(g)}`).join('\n')}`, tables: tablesOf(s, 1) },
      { text: `No figure of Cj − Zj is positive, and A₃ has left the basis. The best plan has ${basis}. The firm makes **${goodsText(x, k.x)} and ${goodsText(y, k.y)}** and earns **${inr(z)}** a week.` },
      {
        text: `**(c) What the wish costs, and advice**\nWithout the third limit, the last table is:`,
        tables: tablesOf(free).slice(-1).map((t) => ({ ...t, caption: 'Last table without the wish' })),
      },
      {
        text: `Without the wish: ${goodsText(fx, k.x)} and ${goodsText(fy, k.y)}, with **${inr(zFree)}**\nCost of the wish: ${inr(zFree)} − ${inr(z)} = **${inr(cost)}** a week\nExtra income: ${P} × ${inr(b)} = ${inr(extra)} a week\n\n**Advice:** ${take ? `accept. The extra income is **${inr(gap)}** a week above the cost.` : `refuse at this price. The extra income is **${inr(gap)}** a week below the cost. The firm needs at least ${inr(Math.ceil(cost / P))} on each of the ${k.y} to be no worse off, so it should ask for a better price.`} In table ${s.stages.length}, Cj − Zj of s₃ is −${num(each)}. So one more of the ${k.y} would cost a further ${inr(each)}, and the firm should not let the number grow at the same price. It should also ask how long the order will last, because hours that are tied up cannot serve other customers.`,
      },
    ],
    guide: [
      step(1, 'Slacks, surplus and artificial variable in the right limits, and −M in the objective'),
      step(1, 'First table with the basis s₁, s₂, A₃ and the row Cj − Zj in terms of M'),
      step(1, 'x₂ let in first, and the leaving row found by the lowest ratio'),
      step(1, 'Rows worked out by the pivot in each further table, with no quantity below nil'),
      step(1, `Best plan read off: ${goodsText(x, k.x)} and ${goodsText(y, k.y)}, with ${inr(z)}`),
      step(1, `Contribution of ${inr(zFree)} without the wish, and a cost of ${inr(cost)}`),
      step(1, `Extra income of ${inr(extra)} compared with the cost, and a clear advice`),
    ],
    watch: [
      'M outweighs every plain figure. While M stands in the last row, do not choose by contribution.',
      `Do not count the extra price in Z and again in the advice. Here Z has the usual prices only.`,
      `Compare the extra income with what the wish **costs**, not with the contribution of the ${k.y}.`,
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const m = readModel(s.prompt.text);
  const limits = m.needs.map((n) => ({ a: at(n.takes, 0), b: at(n.takes, 1), sense: n.sense, rhs: n.rhs }));
  const z = [at(m.worth, 0), at(m.worth, 1)] as const;
  const [one, two] = [search(limits, z, 'max'), search(limits.slice(0, 2), z, 'max')];
  const extra = grab(s, /pay ₹ ([\d,]+) on top/) * grab(s, /at least (\d+)/);
  const cost = round(two.value - one.value);
  const accept = (s.answer.at(-1)?.text ?? '').includes('**Advice:** accept');
  return accept === extra > cost && agrees(s, { x: round(one.at[0]), y: round(one.at[1]), z: round(one.value), free: round(two.value), cost, gap: round(Math.abs(extra - cost)) });
}

export const promiseUnit = unitsFor('N02')(1, 'A buyer’s wish in a simplex table', 'Standard form, all tables by the big M method, the cost of a floor, and advice on an extra price', { build: drawUntil(build, 3000), verify });
