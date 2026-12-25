/** N01.d4: a contract, several best plans, and a choice among them by something the model does not know. */
import type { DeskSheet } from '../types';
import { bestPlan, corners, type Limit, type Point } from '@/engine/operations/linear';
import type { Rng } from '@/generators/rng';
import { agrees, inr, num, step, unitsFor } from './kit';
import { at, cap, cornerTable, drawUntil, ge, grab, le, limitText, plainCheck, pointText, round, rowOf, rupeeCheck, unitCheck, whole, worthAt } from './N01.kit';

const CASES = [
  { firm: 'Neelambari Dyers', x: 'bedsheets', y: 'curtains', oneX: 'bedsheet', oneY: 'curtain', one: 'Dyeing hours', two: 'Steaming hours', extra: 'litres of river water', short: 'water', why: 'The river runs low in summer, and the village depends on it' },
  { firm: 'Mrinmayi Tiles', x: 'floor tiles', y: 'roof tiles', oneX: 'floor tile', oneY: 'roof tile', one: 'Moulding minutes', two: 'Kiln minutes', extra: 'grams of coal dust in the air', short: 'dust', why: 'A school stands next to the works' },
  { firm: 'Deepshikha Candles', x: 'pillar candles', y: 'table candles', oneX: 'pillar candle', oneY: 'table candle', one: 'Pouring minutes', two: 'Cooling minutes', extra: 'grams of waste wax', short: 'waste', why: 'The town charges for waste from next year on' },
  { firm: 'Parijata Soaps', x: 'bath soaps', y: 'laundry soaps', oneX: 'bath soap', oneY: 'laundry soap', one: 'Cutting minutes', two: 'Drying minutes', extra: 'litres of waste water', short: 'waste water', why: 'The drain of the works is nearly full' },
] as const;

function build(rng: Rng): DeskSheet | null {
  const k = rng.pick(CASES);
  const [a1, b1, a2, b2] = [rng.int(1, 6), rng.int(1, 6), rng.int(1, 6), rng.int(1, 6)];
  if (a1 === b1 || a1 * b2 === a2 * b1) return null;
  const P: Point = [rng.step(20, 120, 10), rng.step(20, 120, 10)];
  const [H1, H2] = [a1 * P[0] + b1 * P[1], a2 * P[0] + b2 * P[1]];
  const promise = rng.step(10, 60, 10);
  // The first resource has the slope of the objective.
  const m = rng.int(3, 9);
  const z: Point = [a1 * m, b1 * m];
  const limits: Limit[] = [le(a1, b1, H1), le(a2, b2, H2), ge(0, 1, promise)];
  const best = bestPlan(limits, z, 'max');
  const points = corners(limits);
  if (best.status !== 'many' || !points.every((p) => whole(...p)) || points.length !== 4) return null;
  const [A, B] = [at(best.at, 0), at(best.at, 1)];
  const e: Point = [rng.int(2, 9), rng.int(2, 9)];
  const [eA, eB] = [worthAt(e, A), worthAt(e, B)];
  if (A[0] === 0 || B[0] === 0 || Math.abs(eA - eB) < 0.08 * Math.max(eA, eB)) return null;
  const [good, bad] = eA < eB ? [A, B] : [B, A];
  const [low, high] = [Math.min(eA, eB), Math.max(eA, eB)];
  const gcd = (p: number, q: number): number => (q === 0 ? p : gcd(q, p % q));
  const g = gcd(Math.abs(A[0] - B[0]), Math.abs(A[1] - B[1]));
  const [sx, sy] = [Math.abs(A[0] - B[0]) / g, Math.abs(A[1] - B[1]) / g];
  const left = H2 - worthAt([a2, b2], good);
  return {
    prompt: {
      text: `${k.firm} makes x ${k.x} and y ${k.y} each day. It has promised at least ${promise} ${k.y} a day to a dealer. The table shows what one piece needs and earns. Each ${k.oneX} also costs the neighbourhood ${e[0]} ${k.extra}, and each ${k.oneY} ${e[1]}. This is not in the contribution.\n\n(a) Find the corners of the feasible region and the highest contribution. (3 marks)\n(b) Show why there is more than one best plan, and count those in whole pieces. (2 marks)\n(c) Which of the best plans should the firm choose? Show the figures behind your advice. (2 marks)`,
      tables: [{ head: ['One piece', cap(k.x), cap(k.y), 'There are'], rows: [[k.one, String(a1), String(b1), num(H1)], [k.two, String(a2), String(b2), num(H2)], ['Contribution', inr(z[0]), inr(z[1]), '—']] }],
    },
    conventions: ['A plan is written (x, y). All figures are for one day.', 'All pieces can be sold.'],
    checkpoints: [
      rupeeCheck('best', 'Highest contribution a day', best.value, 'Test each corner. The promise is a floor for y.'),
      plainCheck('plans', 'Best plans in whole pieces, both corners included', g + 1, 'Find the smallest whole step along the edge. The number of plans is one more than the number of steps.'),
      unitCheck('x', `${cap(k.x)} in the plan to be chosen`, good[0], `Work out the ${k.short} at both ends of the best edge, and take the lower one.`),
      unitCheck('y', `${cap(k.y)} in the plan to be chosen`, good[1], `The plan lies on the line of the ${k.one.toLowerCase()}, so these are all used.`, (o) => (H1 - a1 * (o.x ?? 0)) / b1),
      plainCheck('least', `${cap(k.short)} of this plan (${k.extra})`, low, 'Pieces times the figure for one piece, for both products.', (o) => e[0] * (o.x ?? 0) + e[1] * (o.y ?? 0)),
      plainCheck('saved', `${cap(k.short)} saved against the other best corner`, high - low, 'Take the smaller figure from the larger one.', (o) => high - (o.least ?? 0)),
    ],
    answer: [
      {
        text: `**(a) Corners and contribution**\n${k.one}: ${limitText(at(limits, 0))}\n${k.two}: ${limitText(at(limits, 1))}\nPromise: ${limitText(at(limits, 2))}, and x ≥ 0\n**Maximise Z = ${z[0]}x + ${z[1]}y**`,
        tables: [cornerTable('Corners of the region', [cap(k.x), cap(k.y), 'Contribution'], z, points, A, B)],
      },
      { text: `The highest contribution is **${inr(best.value)}** a day, at ${pointText(A)} and at ${pointText(B)}.` },
      {
        text: `**(b) More than one best plan**\nBoth corners lie on the line of the ${k.one.toLowerCase()}. Its slope is −${a1}/${b1}, and the slope of the profit line is −${z[0]}/${z[1]}, which is the same. So each of the ${k.one.toLowerCase()} earns ${inr(m)}, whichever product it goes to, and every plan on this edge is a best plan.\nSmallest whole step along the edge: ${num(sx)} ${sx === 1 ? k.oneX : k.x} against ${num(sy)} ${sy === 1 ? k.oneY : k.y}.\nSteps: ${num(Math.abs(A[0] - B[0]))} ÷ ${num(sx)} = ${num(g)}. Best plans in whole pieces: ${num(g)} + 1 = **${num(g + 1)}**.`,
      },
      {
        text: `**(c) The choice**\nThe contribution cannot decide, so look at what it leaves out:\n${pointText(A)}: ${e[0]} × ${num(A[0])} + ${e[1]} × ${num(A[1])} = **${num(eA)}** ${k.extra}\n${pointText(B)}: ${e[0]} × ${num(B[0])} + ${e[1]} × ${num(B[1])} = **${num(eB)}** ${k.extra}\nAll plans between them lie between these two figures.\n\n**Advice:** make ${num(good[0])} ${k.x} and ${num(good[1])} ${k.y}. The plan earns the same as ${pointText(bad)} and saves **${num(high - low)}** ${k.extra} a day. ${k.why}. The change costs the firm nothing. ${left > 0 ? `It also leaves ${num(left)} ${k.two.toLowerCase()} free.` : `It uses all ${k.two.toLowerCase()}, so a breakdown there would hurt at once.`}`,
      },
    ],
    guide: [
      step(1, `Three limits, with the promise as a floor: ${limitText(at(limits, 2))}`),
      step(1, 'Four corners of the region found'),
      step(1, `Highest contribution of ${inr(best.value)} at two corners`),
      step(1, `Slope of the profit line equal to that of the ${k.one.toLowerCase()}`),
      step(1, `Whole steps along the edge counted: ${num(g + 1)} plans`),
      step(1, `${cap(k.short)} worked out at both ends: ${num(low)} and ${num(high)}`),
      step(1, `Clear advice for ${pointText(good)}, with the reason and the saving`),
    ],
    watch: [
      'Do not stop at the first corner with the highest figure. Compare all of them.',
      `${num(g)} steps join ${num(g + 1)} plans. Both ends count.`,
      'Say in the advice that the contribution is the same. That is why another factor may decide.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const [h, k, z] = [rowOf(s, 0), rowOf(s, 1), rowOf(s, 2)] as [number[], number[], number[]];
  const promise = grab(s, /at least (\d+)/);
  const m = /neighbourhood (\d+) .*?, and each [a-z ]+ (\d+)\./.exec(s.prompt.text);
  const e = [Number(m?.[1]), Number(m?.[2])] as const;
  // All plans in whole pieces.
  let top = { z: -1, n: 0, low: Infinity, high: -Infinity, x: 0, y: 0 };
  for (let x = 0; at(h, 0) * x <= at(h, 2); x++) for (let y = promise; at(h, 0) * x + at(h, 1) * y <= at(h, 2); y++) {
    if (at(k, 0) * x + at(k, 1) * y > at(k, 2)) break;
    const v = at(z, 0) * x + at(z, 1) * y;
    const w = e[0] * x + e[1] * y;
    if (v > top.z) top = { z: v, n: 1, low: w, high: w, x, y };
    else if (v === top.z) top = { z: v, n: top.n + 1, low: Math.min(top.low, w), high: Math.max(top.high, w), ...(w < top.low ? { x, y } : { x: top.x, y: top.y }) };
  }
  return agrees(s, { best: top.z, plans: top.n, x: top.x, y: top.y, least: top.low, saved: round(top.high - top.low) });
}

export const tiesUnit = unitsFor('N01')(4, 'Several best plans, and one advice', 'Corners with a promise, a count of the best plans, and a choice by a factor outside the model', { build: drawUntil(build, 1000), verify });
