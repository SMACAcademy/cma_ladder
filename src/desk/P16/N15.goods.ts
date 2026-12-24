/** N15.d1: a whole question. Two linked goods, a limit of hours by substitution and by the Lagrange method, and a block of further hours for rent. */
import type { Rng } from '@/generators/rng';
import { wholeQuestion } from '../desk';
import type { DeskSheet } from '../types';
import { agrees, inr, num, step, unitsFor } from './kit';
import { bestWhole, drawUntil, expr, fig, grab, pickPair, plainCheck, printQuad, quadAt, quadIn, quadOf, testFigure, whole, type Point } from './N15.kit';

function build(rng: Rng): DeskSheet | null {
  const g = pickPair(rng);
  const want = rng.pick(['take', 'refuse'] as const);
  const [a, b, e1, e2] = [rng.int(1, 4), rng.int(1, 4), rng.int(1, 2), rng.int(1, 2)];
  const link = rng.pick([1, -1]);
  const [e, hx] = [link * (e1 + e2), rng.int(1, 3)];
  const free: Point = { x: rng.int(15, 45), y: rng.int(15, 45) };
  const f = quadOf(2 * a * free.x + e * free.y, e * free.x + 2 * b * free.y, a, e, b);
  const D = testFigure(f);
  if (D < 3 || free.x === free.y) return null;
  /** The best plan when an hour is worth `l`. */
  const at = (l: number): Point => ({ x: free.x - (l * (2 * b * hx - e)) / D, y: free.y - (l * (2 * a - e * hx)) / D });
  const l1 = rng.int(20, 90);
  const l2 = l1 - 2 * rng.int(5, 30);
  const [held, more] = [at(l1), at(l2)];
  if (l2 < 4 || !whole(held.x, held.y, more.x, more.y) || Math.min(held.x, held.y) < 4 || [held, more].some((z) => z.x === free.x || z.y === free.y)) return null;
  const hours = (p: Point) => hx * p.x + p.y;
  const [need, m] = [hours(free), hours(held)];
  const H = hours(more) - m;
  const mean = (l1 + l2) / 2;
  const w = want === 'take' ? rng.int(Math.ceil(mean * 0.6), mean - 3) : rng.int(mean + 3, l1 - 2);
  if (H < 5 || need - m > 0.6 * need || w < 5 || w >= l1 || w === l2) return null;
  const [c, d] = [10 * rng.int(4, 40), 10 * rng.int(4, 40)];
  const [A, B] = [c + f.x, d + f.y];
  const [low1, low2] = [(p: Point) => f.x - a * p.x - link * e1 * p.y, (p: Point) => f.y - link * e2 * p.x - b * p.y];
  if (f.x < 40 || f.y < 40 || [free, held, more].some((p) => low1(p) < 10 || low2(p) < 10)) return null;
  const [top, now, then] = [quadAt(f, free), quadAt(f, held), quadAt(f, more)];
  const gain = then - now;
  const net = gain - H * w;
  if (Math.abs(net) < 30) return null;
  // The limit put into the function: k0 + k1·x + k2·x².
  const [k0, k1, k2] = [f.y * m - b * m * m, f.x - hx * f.y - e * m + 2 * b * hx * m, -a + e * hx - b * hx * hx];
  const y = expr([m, ''], [-hx, 'x']);
  const plan = (p: Point) => `${p.x} ${g.x} and ${p.y} ${g.y}`;
  const slopeX = expr([f.x, ''], [-2 * a, 'x'], [-e, 'y']);
  const slopeY = expr([f.y, ''], [-e, 'x'], [-2 * b, 'y']);
  const lam = (n: number) => (n === 1 ? 'λ' : `${n}λ`);
  return {
    prompt: {
      text: `${g.firm} makes x ${g.x} and y ${g.y} a week. The two goods are linked in the market, and these prices in rupees have been fitted:\n- A ${g.oneX}: **p = ${expr([A, ''], [-a, 'x'], [-link * e1, 'y'])}**\n- A ${g.oneY}: **q = ${expr([B, ''], [-link * e2, 'x'], [-b, 'y'])}**\n\nThe variable cost is ${inr(c)} for a ${g.oneX} and ${inr(d)} for a ${g.oneY}. In ${g.place}, a ${g.oneX} takes ${hx} ${hx === 1 ? 'hour' : 'hours'} and a ${g.oneY} 1 hour. There are ${m} hours a week.\n\n(a) Suppose that hours were not scarce. Find the plan with the highest contribution, and prove that it is a top.\n(b) Show that there are too few hours for this plan. Put the limit into the function and find the best plan for ${m} hours.\n(c) Find the same plan with the Lagrange method. What is the multiplier, and what does it say?\n(d) A neighbour offers ${H} further hours a week at ${inr(w)} an hour, all of them or none. The production manager writes: “An hour is worth more than ${inr(w)} to us, so we gain on every one of them.” Test this statement and advise the firm.`,
    },
    conventions: ['Variable cost does not contain the hours. The present hours are paid for in any case, and hours may stay unused.', 'The functions hold for all plans that are looked at here. Whole numbers are wanted.', 'The firm wants the highest contribution of a week.'],
    checkpoints: [
      plainCheck('freeX', `Best number of ${g.x} without a limit`, free.x, 'Write the contribution as one function. Set both partial derivatives to nil and solve.'),
      plainCheck('freeY', `Best number of ${g.y} without a limit`, free.y, 'Put the first number into one of the two equations.', (own) => (f.x - 2 * a * (own.freeX ?? 0)) / e),
      plainCheck('heldX', `Best number of ${g.x} for ${m} hours`, held.x, `Replace y by ${y}. The slope for x must be nil.`),
      plainCheck('worth', 'Multiplier: the worth of one more hour, in rupees', l1, `The slope for a ${g.oneX}, divided by its hours.`, (own) => (f.x - 2 * a * (own.heldX ?? 0) - e * (m - hx * (own.heldX ?? 0))) / hx),
      plainCheck('gain', `Contribution that the ${H} hours add in all, before their price, in rupees`, gain, `Find the best plan for ${m + H} hours and compare both contributions.`),
      plainCheck('net', 'What the offer adds or takes away after its price, in rupees without a sign', Math.abs(net), 'Take the price of all the hours from what they bring.', (own) => Math.abs((own.gain ?? 0) - H * w)),
    ],
    answer: [
      { text: `**(a) Hours are not scarce**\nContribution: P = (p − ${num(c)})x + (q − ${num(d)})y = ${printQuad(f)}\n∂P/∂x = ${slopeX} = 0\n∂P/∂y = ${slopeY} = 0\nSolved together: **x = ${free.x}, y = ${free.y}**.\nD = (−${2 * a}) × (−${2 * b}) − (${fig(-e)})² = ${D}, above nil, and ∂²P/∂x² = −${2 * a} is negative. So the point is a top.\nContribution: **${inr(top)}** a week. ${link > 0 ? 'The goods press on each other, so each is made in smaller numbers than if it were planned alone.' : 'The goods help each other, so each is made in larger numbers than if it were planned alone.'}` },
      { text: `**(b) The limit put into the function**\nHours needed: ${hx === 1 ? '' : `${hx} × `}${free.x} + ${free.y} = ${need}, more than ${m}. The limit binds, so ${expr([hx, 'x'], [1, 'y'])} = ${m} and y = ${y}.\nP = ${expr([f.x, 'x'])} + ${num(f.y)}(${y}) − ${expr([a, 'x²'])} ${e > 0 ? '−' : '+'} ${expr([Math.abs(e), 'x'])}(${y}) − ${b === 1 ? '' : b}(${y})²\n= ${expr([k0, ''], [k1, 'x'], [k2, 'x²'])}\ndP/dx = ${expr([k1, ''], [2 * k2, 'x'])} = 0, so **x = ${held.x}** and y = ${m} − ${hx === 1 ? '' : `${hx} × `}${held.x} = **${held.y}**.\nThe second derivative is ${fig(2 * k2)}, negative: a top along the limit.\nContribution: **${inr(now)}**, ${inr(top - now)} less than without the limit.` },
      { text: `**(c) The Lagrange method**\nL = P + λ(${m} − ${expr([hx, 'x'])} − y)\nSlope for x: ${slopeX} = ${lam(hx)}\nSlope for y: ${slopeY} = λ\nSlope for λ: ${expr([hx, 'x'], [1, 'y'])} = ${m}\nWith x = ${held.x} and y = ${held.y}, a further ${g.oneX} brings ${inr(hx * l1)}${hx === 1 ? ' for its one hour' : `, or ${inr(l1)} for each hour`}. A further ${g.oneY} brings ${inr(l1)} for its one hour. Both agree, so the plan is right and **λ = ${inr(l1)}**.\nOne more hour a week would add about ${inr(l1)}, in whichever of the two goods it is used.` },
      {
        text: `**(d) The offer of ${H} hours**\nWith ${m + H} hours, the same equations give ${plan(more)}.`,
        tables: [{ head: ['Hours', g.x[0]!.toUpperCase() + g.x.slice(1), g.y[0]!.toUpperCase() + g.y.slice(1), 'Contribution', 'Multiplier'], rows: [[num(m), num(held.x), num(held.y), inr(now), inr(l1)], [num(m + H), num(more.x), num(more.y), inr(then), inr(l2)]] }],
      },
      { text: `The hours bring ${inr(then)} − ${inr(now)} = **${inr(gain)}**, or ${inr(mean)} an hour on average. They cost ${H} × ${inr(w)} = ${inr(H * w)}.\nThe manager counts with ${H} × ${inr(l1)} = ${inr(H * l1)}. That is wrong, for the multiplier falls from ${inr(l1)} to ${inr(l2)} while the hours are filled.${l2 < w ? ` The last of the hours bring less than ${inr(w)} each${net > 0 ? ', though the block as a whole still pays' : ''}.` : ` Even the last hour still brings more than ${inr(w)}, so the statement is true here, but the gain is smaller than the first multiplier suggests.`}\n${net > 0 ? `**Advice:** take the ${H} hours and make ${plan(more)}. The firm gains **${inr(net)}** a week.` : `**Advice:** refuse the ${H} hours at this price. The firm would lose **${inr(-net)}** a week. It should stay with ${plan(held)}.`} The block is worth taking at any price below ${inr(mean)} an hour. ${net > 0 ? 'If the neighbour asks for more, the sum must be done again.' : `The firm could offer less than ${inr(mean)}, or ask for a smaller block, as the first hours bring the most.`}` },
    ],
    guide: [
      step(1, 'Contribution as one function, with both partial derivatives set to nil'),
      step(1, `Best plan without a limit, ${plan(free)}, and D = ${D} with a negative second derivative`),
      step(1, `${need} hours needed, more than ${m}, and the limit put into the function`),
      step(1, `Best plan for ${m} hours: ${plan(held)}, with the second test`),
      step(1, `Three equations of the Lagrange method, a multiplier of ${inr(l1)} and its meaning`),
      step(1, `Best plan for ${m + H} hours and a true gain of ${inr(gain)}, not ${inr(H * l1)}`),
      step(1, `Advice from the gain of ${inr(gain)} against a price of ${inr(H * w)}`),
    ],
    watch: [
      'Both slopes hold x and y. Leaving out the link gives another plan.',
      `At the best plan, the slopes of the two goods are equal for each hour${hx === 1 ? '. Here a unit of either takes one hour' : ', not for each unit'}.`,
      'The multiplier is the worth of the next hour. For a block of hours, compare the two best plans.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const [p, q] = [quadIn(s, 'p'), quadIn(s, 'q')];
  const [c, d] = [grab(s, /variable cost is ₹ ([\d,]+)/), grab(s, /and ₹ ([\d,]+) for a/)];
  const [hx, m, H, w] = [grab(s, /takes (\d) hour/), grab(s, /There are (\d+) hours/), grab(s, /offers (\d+) further/), grab(s, /hours a week at ₹ ([\d,]+)/)];
  const value = ({ x, y }: Point) => x * (quadAt(p, { x, y }) - c) + y * (quadAt(q, { x, y }) - d);
  const [free, held, more] = [Infinity, m, m + H].map((h) => bestWhole(value, (z) => hx * z.x + z.y <= h, 130)) as [Point, Point, Point];
  const gain = value(more) - value(held);
  // One hour more, given to the good that takes one hour, by the slope between two neighbours.
  const worth = (value({ x: held.x, y: held.y + 1 }) - value({ x: held.x, y: held.y - 1 })) / 2;
  return agrees(s, { freeX: free.x, freeY: free.y, heldX: held.x, worth, gain, net: Math.abs(gain - H * w) });
}
export const goodsUnit = wholeQuestion(unitsFor('N15')(1, 'Two linked goods and too few hours', 'Best plan without and with a limit, substitution and the Lagrange method, the multiplier, and a block of further hours', { build: drawUntil(build, 4000), verify }));
