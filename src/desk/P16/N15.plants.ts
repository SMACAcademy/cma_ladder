/** N15.d2: one order for two plants, the present half-and-half split, and an outside maker who offers any number of tonnes. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { agrees, inr, num, step, unitsFor } from './kit';
import { drawUntil, expr, fnIn, grab, peak, pickHeavy, plainCheck, rupeeCheck } from './N15.kit';

function build(rng: Rng): DeskSheet | null {
  const g = pickHeavy(rng);
  const buy = rng.bool();
  const [d1, d2] = [rng.int(1, 5), rng.int(1, 5)];
  const [x, y] = [rng.int(12, 60), rng.int(12, 60)];
  const c1 = rng.step(100, 400, 10);
  const worth = c1 + 2 * d1 * x;
  const c2 = worth - 2 * d2 * y;
  const Q = x + y;
  if (Q % 2 !== 0 || Math.abs(x - y) < 8 || c2 < 100 || c2 === c1 || d1 === d2) return null;
  const cost1 = (n: number) => c1 * n + d1 * n * n;
  const cost2 = (n: number) => c2 * n + d2 * n * n;
  const [best, half] = [cost1(x) + cost2(y), cost1(Q / 2) + cost2(Q / 2)];
  if (half - best < 0.015 * best) return null;
  // One step of t takes d2 tonnes from the first plant and d1 from the second.
  const t = rng.int(1, 5);
  const w = buy ? worth - 2 * d1 * d2 * t : worth + rng.int(8, 60);
  const [x2, y2] = buy ? [x - d2 * t, y - d1 * t] : [x, y];
  if (x2 < 4 || y2 < 4 || w < 30 || Math.abs(w - worth) < 8) return null;
  const B = Q - x2 - y2;
  const after = cost1(x2) + cost2(y2) + B * w;
  const saved = best - after;
  const from = x > Q / 2 ? 'second' : 'first';
  const to = x > Q / 2 ? 'first' : 'second';
  return {
    prompt: {
      text: `${g.firm} has to deliver ${Q} tonnes of ${g.goods} a day under a contract. It has two plants. The variable cost of a day, in rupees, is\n- in the first plant, for x tonnes: **C = ${expr([c1, 'x'], [d1, 'x²'])}**\n- in the second plant, for y tonnes: **K = ${expr([c2, 'y'], [d2, 'y²'])}**\n\nAt present, each plant makes half of the order.\n\n(a) How should the ${Q} tonnes be shared, so that the total variable cost is lowest? Show that it is the lowest and not the highest cost.\n(b) What does the better split save each day?\n(c) What is the multiplier of the ${Q} tonnes, and what does it tell the firm?\n(d) An outside maker of the same quality offers any number of tonnes at ${inr(w)} a tonne. How many tonnes, if any, should the firm buy? Give a recommendation with figures.`,
    },
    conventions: ['Each plant could make the whole order. Fixed costs go on in both plants, whatever they make.', 'Carriage to the customer is the same from both plants and from the outside maker, and is left out.'],
    checkpoints: [
      plainCheck('x', 'Tonnes for the first plant', x, 'The last tonne must cost the same in both plants.'),
      plainCheck('worth', 'Multiplier: the cost of one more tonne, in rupees', worth, 'Put your tonnes into the marginal cost of the first plant.', (own) => c1 + 2 * d1 * (own.x ?? 0)),
      rupeeCheck('best', 'Lowest total variable cost of a day', best, 'Add the variable costs of both plants at the best split.', (own) => cost1(own.x ?? 0) + cost2(Q - (own.x ?? 0))),
      plainCheck('saving', 'What the better split saves each day, in rupees', half - best, 'Work out the variable cost of the present split first.', (own) => half - (own.best ?? 0)),
      plainCheck('gap', 'Difference between the outside price and the cost of the last own tonne, in rupees without a sign', Math.abs(w - worth), 'Compare the offer with your multiplier.'),
      plainCheck('own', 'Tonnes a day that the two plants should still make together once the offer is there', Q - B, 'Which tonnes cost less to make than the outside maker asks?'),
    ],
    answer: [
      { text: `**(a) The best split**\nMarginal costs: dC/dx = ${expr([c1, ''], [2 * d1, 'x'])} and dK/dy = ${expr([c2, ''], [2 * d2, 'y'])}\nWith L = C + K + λ(${Q} − x − y), both must equal λ. So ${expr([c1, ''], [2 * d1, 'x'])} = ${expr([c2, ''], [2 * d2, 'y'])}, with y = ${Q} − x.\n${expr([c1, ''], [2 * d1, 'x'])} = ${expr([c2 + 2 * d2 * Q, ''], [-2 * d2, 'x'])}\n${2 * (d1 + d2)}x = ${num(c2 + 2 * d2 * Q - c1)}, so **x = ${x} tonnes** and **y = ${y} tonnes**.\nSecond test: with y = ${Q} − x, the second derivative of the total cost is ${2 * d1} + ${2 * d2} = ${2 * (d1 + d2)}, positive. This is a bottom: the lowest cost.` },
      {
        text: '**(b) The saving**',
        tables: [{ head: ['Split', 'First plant', 'Second plant', 'Total'], rows: [[`${Q / 2} and ${Q / 2} tonnes`, inr(cost1(Q / 2)), inr(cost2(Q / 2)), inr(half)], [`${x} and ${y} tonnes`, inr(cost1(x)), inr(cost2(y)), `**${inr(best)}**`]] }],
      },
      { text: `Saving: ${inr(half)} − ${inr(best)} = **${inr(half - best)}** a day. At the present split, the last tonne costs ${inr(c1 + d1 * Q)} in the first plant and ${inr(c2 + d2 * Q)} in the second. So work should move from the ${from} plant to the ${to}.` },
      { text: `**(c) The multiplier**\nλ = ${c1} + ${2 * d1} × ${x} = ${c2} + ${2 * d2} × ${y} = **${inr(worth)}**\nIf the contract asked for one tonne more, the lowest cost would rise by about ${inr(worth)}. For one tonne less, it would fall by about as much. The average tonne costs ${best % Q === 0 ? '' : 'about '}${inr(Math.round(best / Q))}, but this figure is no guide for a further tonne.` },
      buy
        ? { text: `**(d) The outside offer**\n${inr(w)} is ${inr(worth - w)} less than the last own tonne costs. So the firm should buy, but not the whole order: with fewer own tonnes, marginal cost falls. It buys until the last own tonne costs ${inr(w)} as well.\nFirst plant: ${expr([c1, ''], [2 * d1, 'x'])} = ${num(w)}, so x = ${x2}. Second plant: ${expr([c2, ''], [2 * d2, 'y'])} = ${num(w)}, so y = ${y2}. Together they make ${Q - B} tonnes.\nTo buy: ${Q} − ${Q - B} = **${B} tonnes**.\nTotal cost: ${inr(cost1(x2))} + ${inr(cost2(y2))} + ${B} × ${inr(w)} = ${inr(after)}, or ${inr(saved)} less than with own tonnes only.\n**Recommendation:** buy ${B} tonnes a day, make ${x2} in the first plant and ${y2} in the second. The multiplier of ${inr(worth)} is right for the first tonne only. ${B} × ${inr(worth - w)} would promise twice the true saving. Before signing, make sure that the outside maker delivers on time.` }
        : { text: `**(d) The outside offer**\n${inr(w)} is ${inr(w - worth)} more than the last own tonne costs, and every other own tonne costs less than the last one. So each tonne bought would raise the total cost by at least ${inr(w - worth)}.\n**Recommendation:** buy nothing. Make all ${Q} tonnes, ${x} in the first plant and ${y} in the second. The offer becomes of interest at a price below ${inr(worth)}, or if the customer wants so many more tonnes that marginal cost passes ${inr(w)}. Check the cost functions again if wages or fuel become dearer.` },
    ],
    guide: [
      step(1, 'Marginal cost of each plant'),
      step(1, `Equal marginal costs with the limit: ${x} and ${y} tonnes`),
      step(1, 'Second derivative above nil: the lowest cost'),
      step(1, `Lowest cost of ${inr(best)} and a saving of ${inr(half - best)} a day`),
      step(1, `Multiplier of ${inr(worth)} and what it means`),
      step(1, `Outside price of ${inr(w)} compared with the last own tonne, not with the average`),
      step(1, buy ? `Recommendation to buy ${B} tonnes, with the new split` : 'Recommendation to buy nothing, with the price at which this changes'),
    ],
    watch: [
      'Make the marginal costs equal and not the average costs.',
      buy ? 'The outside price is below the last own tonne, but not below the first ones. Do not buy the whole order.' : 'Compare the outside price with the last own tonne. The average cost would mislead.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const [C, K] = [fnIn(s, 'C'), fnIn(s, 'K')];
  const [Q, w] = [grab(s, /deliver (\d+) tonnes/), grab(s, /tonnes at ₹ ([\d,]+) a tonne/)];
  const total = (x: number) => C(x, 0) + K(0, Q - x);
  const x = Math.round(peak((n) => -total(n), 0, Q));
  const worth = (C(x + 1, 0) - C(x - 1, 0)) / 2;
  // Own tonnes with the offer: every whole split tried, and the rest bought.
  let [own, least] = [0, Infinity];
  for (let a = 0; a <= Q; a += 1) for (let b = 0; a + b <= Q; b += 1) {
    const cost = C(a, 0) + K(0, b) + (Q - a - b) * w;
    if (cost < least - 1e-9) [own, least] = [a + b, cost];
  }
  return agrees(s, { x, worth, best: total(x), saving: total(Q / 2) - total(x), gap: Math.abs(w - worth), own });
}
export const plantsUnit = unitsFor('N15')(2, 'One order, two plants and an outside maker', 'Lowest cost of a contract shared by two plants, the cost of one more tonne, and how much to buy outside', { build: drawUntil(build, 2000), verify });
