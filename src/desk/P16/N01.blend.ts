/** N01.d1: a whole question. A blend of two coals with limits on shares, its cheapest mix, and a tighter limit on ash for a higher price. */
import type { DeskSheet } from '../types';
import { bestPlan, corners, type Limit, type Point } from '@/engine/operations/linear';
import type { Rng } from '@/generators/rng';
import { agrees, inr, num, step, unitsFor } from './kit';
import { at, cornerTable, drawUntil, ge, grab, le, limitText, pairLimit, plainCheck, pointText, round, rowOf, rupeeCheck, search, term, whole, worthAt } from './N01.kit';

const FIRMS = ['Ulka Coke Works', 'Deepanjali Coal Depot', 'Jwalamukhi Fuels', 'Angara Coal Traders'];
const gcd = (a: number, b: number): number => (b === 0 ? Math.abs(a) : gcd(b, a % b));

/** 'at most' limit on the share of a bad part: (p − w)x ≤ (w − q)y, in lowest terms. */
const share = (p: number, q: number, w: number, sense: '<=' | '>='): Limit => {
  const g = gcd(p - w, w - q);
  return sense === '<=' ? le((p - w) / g, -(w - q) / g, 0) : ge((p - w) / g, -(w - q) / g, 0);
};

function build(rng: Rng): DeskSheet | null {
  const firm = rng.pick(FIRMS);
  // Coal P is hot and cheap but rich in ash; coal Q is cooler, cleaner and dearer.
  const [heatP, heatQ] = [rng.int(26, 32), rng.int(16, 21)];
  const [ashP, ashQ] = [rng.int(16, 24), rng.int(6, 10)];
  const least = rng.int(heatQ + 1, heatQ + 4);
  const w = rng.int(ashQ + 4, ashP - 3);
  const w2 = w - rng.int(1, 3);
  const N = rng.step(200, 900, 50);
  const z: Point = [rng.step(3000, 4500, 100), rng.step(4800, 6500, 100)];
  if (w2 <= ashQ + 1) return null;
  const order = ge(1, 1, N);
  const heat = share(heatP, heatQ, least, '>=');
  const ash = share(ashP, ashQ, w, '<=');
  const ash2 = share(ashP, ashQ, w2, '<=');
  const y1 = (N * (ashP - w)) / (ashP - ashQ);
  const y2 = (N * (ashP - w2)) / (ashP - ashQ);
  const yHeat = (N * (heatP - least)) / (heatP - heatQ);
  const Y = Math.ceil(yHeat / 50) * 50 + 50 * rng.int(1, 3);
  const supply = le(0, 1, Y);
  const limits = [order, heat, ash, supply];
  const tight = [order, heat, ash2, supply];
  const points = corners(limits);
  if (!whole(y1 / 5, y2 / 5, yHeat) || points.length !== 4 || !points.every((p) => whole(...p))) return null;
  const [one, two] = [bestPlan(limits, z, 'min'), bestPlan(tight, z, 'min')];
  if (one.status !== 'one' || two.status !== 'one') return null;
  const [P, Q] = [at(one.at, 0), at(two.at, 0)];
  if (P[1] !== y1 || Q[1] !== y2) return null;
  const more = two.value - one.value;
  const per = more / N;
  const offer = rng.step(20, 400, 10);
  if (!whole(per) || Math.abs(offer - per) < 15 || Math.abs(offer - per) > 0.6 * per) return null;
  const take = offer > per;
  const gain = Math.abs(offer - per) * N;
  const [c, d] = z;
  const others = points.filter((p) => p !== P && !(p[0] === P[0] && p[1] === P[1]));
  return {
    prompt: {
      text: `${firm} blends x tonnes of coal P with y tonnes of coal Q for a steel plant. The plant wants at least ${num(N)} tonnes. The blend must give a heat of at least ${least} units per kg and may hold at most ${w}% ash. The mine can supply at most ${num(Y)} tonnes of coal Q.\n\n(a) Write the problem as a linear programme, with each limit on heat and ash in its shortest form. (4 marks)\n(b) Find the cheapest blend by a graph, and its cost. Say which limits hold it back. (6 marks)\n(c) The plant would pay ${inr(offer)} more for each of the ${num(N)} tonnes if the ash were ${w2}% at most. What should the firm do? (4 marks)`,
      tables: [{ head: ['One tonne of', 'Heat (units per kg)', 'Ash', 'Cost'], rows: [['Coal P', String(heatP), `${ashP}%`, inr(c)], ['Coal Q', String(heatQ), `${ashQ}%`, inr(d)]] }],
    },
    conventions: ['Heat and ash of the blend are the averages of the two coals, weighted by tonnes.', 'All other costs and the price of coal stay as they are.', 'Any number of tonnes may be bought.'],
    checkpoints: [
      plainCheck('x', 'Coal P in the cheapest blend (tonnes)', P[0], 'It lies where the order meets the ash limit. Coal P is cheaper, so take as much of it as the ash allows.'),
      plainCheck('y', 'Coal Q in the cheapest blend (tonnes)', P[1], 'The rest of the order.', (o) => N - (o.x ?? 0)),
      rupeeCheck('cost', 'Cost of the cheapest blend', one.value, 'Tonnes of each coal times its cost.', (o) => c * (o.x ?? 0) + d * (o.y ?? 0)),
      rupeeCheck('strict', 'Cost of the cheapest blend with less ash', two.value, 'Only the ash limit changes. Find where it meets the order now.'),
      rupeeCheck('per', 'Lowest rise in price that covers the extra cost, per tonne', per, 'Difference of the two costs, over the tonnes of the order.', (o) => ((o.strict ?? 0) - (o.cost ?? 0)) / N),
    ],
    answer: [
      {
        text: `**(a) The model**\nLet x and y be the tonnes of coal P and coal Q.\n**Minimise Z = ${num(c)}x + ${num(d)}y**, subject to:\nOrder: ${limitText(order)}\nHeat: ${heatP}x + ${heatQ}y ≥ ${least}(x + y), so ${term(heatP - least, 'x')} ≥ ${term(least - heatQ, 'y')}${short(heatP - least, '≥', least - heatQ)}\nAsh: ${ashP}x + ${ashQ}y ≤ ${w}(x + y), so ${term(ashP - w, 'x')} ≤ ${term(w - ashQ, 'y')}${short(ashP - w, '≤', w - ashQ)}\nSupply: ${limitText(supply)}\nx ≥ 0, y ≥ 0`,
      },
      {
        text: `**(b) The cheapest blend**\nThe lines of heat and ash start at the origin. The order cuts the origin away, and the supply closes the region at the top. The corners are the crossings of these four lines:`,
        tables: [cornerTable('Corners of the region', ['P (tonnes)', 'Q (tonnes)', 'Cost'], z, points, P)],
      },
      {
        text: `The cheapest blend takes **${num(P[0])} tonnes of coal P and ${num(P[1])} tonnes of coal Q** and costs **${inr(one.value)}**.\nIt lies where the order meets the ash limit. These two hold the firm back. The heat limit has room: the blend gives ${round((heatP * P[0] + heatQ * P[1]) / N)} units per kg. ${num(Y - P[1])} tonnes of the supply of Q stay unused.`,
      },
      {
        text: `**(c) The offer for less ash**\nNew ash limit: ${term(ashP - w2, 'x')} ≤ ${term(w2 - ashQ, 'y')}${short(ashP - w2, '≤', w2 - ashQ)}. It meets the order at ${pointText(Q)}, which keeps all other limits.\nCost: ${num(Q[0])} × ${num(c)} + ${num(Q[1])} × ${num(d)} = **${inr(two.value)}**\nExtra cost: ${inr(two.value)} − ${inr(one.value)} = ${inr(more)}, or ${inr(more)} ÷ ${num(N)} = **${inr(per)}** per tonne\nExtra income: ${inr(offer)} per tonne\n\n**Advice:** ${take ? `accept. The offer brings ${inr(offer)} − ${inr(per)} = ${inr(offer - per)} a tonne more than it costs, ${inr(gain)} on the order.` : `do not accept at this price. The offer falls short by ${inr(per)} − ${inr(offer)} = ${inr(per - offer)} a tonne, ${inr(gain)} on the order. Ask for more than ${inr(per)} a tonne.`} Before it signs, the firm should test whether the ash in both coals is as steady as the table says. A single poor load of P could break the tighter limit.`,
      },
    ],
    guide: [
      step(0.5, 'Unknowns named, and the cost to be made lowest written down'),
      step(0.5, `Order ${limitText(order)} and supply ${limitText(supply)} with the right signs`),
      step(1, `Heat and ash set against all tonnes, x + y, and shortened`),
      step(1, 'Region on the far side of the order, between the two lines from the origin'),
      step(1, `Four corners tested, and ${pointText(P)} found cheapest at ${inr(one.value)}`),
      step(0.5, 'Order and ash named as the limits that hold the firm back'),
      step(0.5, `New ash limit written, meeting the order at ${pointText(Q)}`),
      step(1, `New cost of ${inr(two.value)}, and the extra ${inr(per)} a tonne`),
      step(1, `Offer of ${inr(offer)} compared with the extra cost, and a clear advice`),
    ],
    watch: [
      `Ash is ${w}% of all tonnes, not of one tonne. The right side is ${w}(x + y).`,
      'Do not shade the region at the origin. An empty blend does not fill the order.',
      `Compare the offer with the **extra** cost per tonne, not with the whole cost of a tonne.`,
      others.length > 0 ? 'The heat limit does not touch the best corner. Still, test that the new blend keeps it.' : 'Test the new blend in all limits.',
    ],
  };
}
/** ', or 2x ≥ 3y' when the figures can be shortened. */
function short(m: number, sign: '≥' | '≤', n: number): string {
  return gcd(m, n) === 1 ? '' : `, or ${pairLimit(m, sign, n)}`;
}

function verify(s: DeskSheet): boolean {
  const [P, Q] = [rowOf(s, 0), rowOf(s, 1)] as [number[], number[]];
  const g = (re: RegExp) => grab(s, re);
  const [N, h, w, Y, w2] = [g(/at least ([\d,]+) tonnes/), g(/heat of at least (\d+)/), g(/at most (\d+)% ash/), g(/at most ([\d,]+) tonnes/), g(/ash were (\d+)%/)] as [number, number, number, number, number];
  const run = (cap: number) => search([
    { a: 1, b: 1, sense: '>=', rhs: N }, { a: at(P, 0) - h, b: at(Q, 0) - h, sense: '>=', rhs: 0 },
    { a: at(P, 1) - cap, b: at(Q, 1) - cap, sense: '<=', rhs: 0 }, { a: 0, b: 1, sense: '<=', rhs: Y },
  ], [at(P, 2), at(Q, 2)], 'min');
  const [one, two] = [run(w), run(w2)];
  const per = round((two.value - one.value) / N);
  const accept = /\*\*Advice:\*\* accept/.test(s.answer.at(-1)?.text ?? '');
  return accept === g(/pay ₹ ([\d,]+) more/) > per && worthAt([at(P, 2), at(Q, 2)], one.at) === one.value
    && agrees(s, { x: round(one.at[0]), y: round(one.at[1]), cost: round(one.value), strict: round(two.value), per });
}

export const blendUnit = unitsFor('N01')(1, 'A blend with limits on shares, and a stricter buyer', 'A model with shares, the cheapest blend by graph, the cost of a tighter ash limit, and advice on an offer', { build: drawUntil(build, 3000), verify });
