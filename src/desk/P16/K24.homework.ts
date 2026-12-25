/** K24.d2: labour paid by the piece turns the ranking round. The gain of the firm is smaller than what the home workers lose, so a new rate is worth a talk. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { agrees, allText, at, grab, inr, num, patient, pickFirm, rate, rupeeCheck, statement, step, unitsFor } from './K21.kit';

const GOODS = [['shawls', 'scarves', 'embroidery', 'loom'], ['lamps', 'clocks', 'painting', 'lathe'], ['baskets', 'mats', 'edging', 'dye bath'], ['dolls', 'puppets', 'sewing', 'cutting press'], ['boxes', 'trays', 'inlay work', 'planing machine']] as const;

function build(rng: Rng): DeskSheet | null {
  const [gx, gy, work, machine] = rng.pick(GOODS);
  const hours = rng.step(400, 900, 20);
  const [mx, my] = [rng.pick([0.5, 1, 1.5, 2]), rng.pick([0.5, 1, 1.5, 2])];
  const [tx, ty] = [rng.step(200, 800, 10), rng.step(200, 800, 10)];
  const [matX, matY] = [rng.step(60, 300, 10), rng.step(60, 300, 10)];
  const [wx, wy] = [rng.step(100, 400, 10), rng.step(20, 120, 10)];
  const [dx, dy] = [rng.step(200, 700, 20), rng.step(200, 700, 20)];
  const fixed = rng.step(40_000, 120_000, 5000);
  const x = { t: tx, m: mx, w: wx, most: dx };
  const y = { t: ty, m: my, w: wy, most: dy };
  // By throughput the first product leads, after the pay for each piece the second one.
  if (tx / mx < (ty / my) * 1.1 || (tx - wx) / mx > ((ty - wy) / my) * 0.92 || tx - wx < 20) return null;
  const plan = (a: typeof x, b: typeof x) => {
    const na = Math.min(a.most, hours / a.m);
    const nb = Math.min(b.most, (hours - na * a.m) / b.m);
    return [na, nb] as const;
  };
  const [x1, y1] = plan(x, y);
  const [y2, x2] = plan(y, x);
  if (![x1, y1, x2, y2].every(Number.isInteger) || y1 < 20 || x2 < 20 || x1 * mx + y1 * my !== hours || x2 * mx + y2 * my !== hours) return null;
  const T = (nx: number, ny: number) => nx * tx + ny * ty;
  const W = (nx: number, ny: number, r = wx) => nx * r + ny * wy;
  const [p1, p2] = [T(x1, y1) - W(x1, y1) - fixed, T(x2, y2) - W(x2, y2) - fixed];
  const gain = p2 - p1;
  // The rate at which the firm does as well with the first plan as with the second one at the present rates.
  const even = wx - gain / x1;
  if (!Number.isInteger(even) || even < wx * 0.55 || even > wx - 10 || p1 < 5000 || gain < 3000) return null;
  const [pay1, pay2, deal] = [W(x1, y1), W(x2, y2), W(x1, y1, even)];
  if (deal - pay2 < 2000) return null;
  const X = gx.charAt(0).toUpperCase() + gx.slice(1);
  const Y = gy.charAt(0).toUpperCase() + gy.slice(1);

  return {
    prompt: {
      text: `${pickFirm(rng)} makes ${gx} and ${gy}. The ${machine} is the bottleneck, with ${num(hours)} hours a month. The ${work} is done by people at home, who are paid only for each piece. All other staff are paid by the month, which with rent comes to ${inr(fixed)}.\n\nA consultant has brought in throughput accounting. The consultant treats all labour as operating expense and has set the plan by throughput for an hour of the ${machine}. The cost accountant doubts this.\n\n(a) Which plan does the consultant’s ranking give, and which profit?\n(b) Find the plan with the highest profit at the present rates, and explain why the two rankings differ.\n(c) The home workers would talk about a lower rate for the ${gx} if the firm promised them the pieces of the consultant’s plan. At which rate would the firm be just as well off as with the plan of (b)? What would the home workers earn in a month then, and what with the plan of (b) at the present rates?\n(d) Advise the firm, with the home workers in mind.`,
      tables: [
        {
          head: ['For each piece', X, Y],
          rows: [
            ['Price', inr(tx + matX), inr(ty + matY)],
            ['Material', inr(matX), inr(matY)],
            [`Rate for the ${work}`, inr(wx), inr(wy)],
            [`Hours at the ${machine}`, String(mx), String(my)],
            ['Most that can be sold in a month', num(dx), num(dy)],
          ],
        },
      ],
    },
    conventions: [`The home workers can do all the work of either plan. The rate for the ${gy} stays as it is. No order has been accepted yet, and nobody outside can take over the work of the ${machine}.`],
    checkpoints: [
      rupeeCheck('p1', 'Monthly profit with the consultant’s plan', p1, 'Rank by throughput for an hour. The pay of the home workers still has to be met.'),
      rupeeCheck('p2', 'Monthly profit with the best plan', p2, 'Take the pay for each piece off the throughput before you rank.'),
      rupeeCheck('gain', 'Lead of the best plan in a month', gain, 'Compare the two profits.', (own) => (own.p2 ?? 0) - (own.p1 ?? 0)),
      rupeeCheck('even', `Rate for the ${work} of ${gx} at which the firm is as well off as in (b)`, even, 'Spread the lead of the best plan over the pieces of the consultant’s plan.', (own) => wx - (own.gain ?? 0) / x1),
      rupeeCheck('pay2', 'Pay of the home workers in a month with the best plan', pay2, 'Pieces of each kind × the present rates.'),
      rupeeCheck('deal', 'Their pay with the consultant’s plan at the new rate', deal, 'More of the well-paid pieces, at the lower rate.', (own) => x1 * (own.even ?? 0) + y1 * wy),
    ],
    answer: [
      {
        text: `**(a) and (b) Two rankings**`,
        tables: [
          {
            caption: `What an hour of the ${machine} leaves (₹)`,
            head: ['Particulars', X, Y],
            rows: [
              ['Throughput of a piece', num(tx), num(ty)],
              ['For an hour', rate(tx / mx).replace('₹ ', ''), rate(Math.round((ty / my) * 100) / 100).replace('₹ ', '')],
              ['After the pay for the piece', num(tx - wx), num(ty - wy)],
              ['For an hour', rate(Math.round(((tx - wx) / mx) * 100) / 100).replace('₹ ', ''), rate(Math.round(((ty - wy) / my) * 100) / 100).replace('₹ ', '')],
            ],
          },
          statement('The two plans for a month (₹)', [`${X} first`, `${Y} first`], [
            [`Pieces of ${gx}`, x1, x2],
            [`Pieces of ${gy}`, y1, y2],
            ['Throughput', T(x1, y1), T(x2, y2)],
            ['Pay of the home workers', -pay1, -pay2],
            ['Other cost', -fixed, -fixed],
            ['**Profit**', p1, p2],
          ]),
        ],
      },
      { text: `The consultant’s plan brings ${inr(p1)}. The plan that begins with the ${gy} brings ${inr(p2)}, which is ${inr(gain)} more.\nThe rankings differ because the pay for the ${work} ends with each piece. It is **totally variable** and belongs to the material, not to the operating expense. Throughput leaves out labour only where it is paid in any case.` },
      {
        text: `**(c) A new rate**\nThe consultant’s plan is behind by ${inr(gain)}. Spread over its ${num(x1)} ${gx} this is ${inr(gain / x1)} a piece. The rate would have to be ${inr(wx)} − ${inr(gain / x1)} = **${inr(even)}**.\nPay with the consultant’s plan at this rate: ${num(x1)} × ${inr(even)} + ${num(y1)} × ${inr(wy)} = **${inr(deal)}**.\nPay with the plan of (b): ${num(x2)} × ${inr(wx)} + ${num(y2)} × ${inr(wy)} = **${inr(pay2)}**.`,
      },
      {
        text: [
          '**(d) Advice**',
          `1. **At the present rates, make the ${gy} first.** The firm gains ${inr(gain)} a month against the consultant’s plan.`,
          `2. **But talk to the home workers first.** They earn ${inr(pay1)} in the consultant’s plan today and would fall to ${inr(pay2)}. At a rate a little below ${inr(even)}, with a promise of ${num(x1)} ${gx} a month, the firm would do better than with the plan of (b). The home workers would earn nearly ${inr(deal)}, which is about ${inr(deal - pay2)} more than with that plan.`,
          `3. This is possible because the consultant’s plan has the higher throughput: ${inr(T(x1, y1))} against ${inr(T(x2, y2))}. The difference of ${inr(deal - pay2)} is there to be shared.`,
          `4. The new rate means more pieces for each rupee, so it has to be agreed freely. Someone who does the ${gx} must still get a fair pay for an hour. If they refuse, the plan of (b) stands.`,
        ].join('\n'),
      },
    ],
    guide: [
      step(1, `Consultant’s plan: ${num(x1)} ${gx} and ${num(y1)} ${gy}, profit ${inr(p1)}`),
      step(1, 'Ranking after the pay for each piece'),
      step(1, `Best plan: ${num(x2)} ${gx} and ${num(y2)} ${gy}, profit ${inr(p2)}`),
      step(1, 'Pay by the piece is totally variable, so it comes off like material'),
      step(1, `Firm as well off as in (b) at a rate of ${inr(even)}`),
      step(1, `Pay of ${inr(deal)} at the new rate, against ${inr(pay2)}`),
      step(1, 'Advice: talk about the rate first, else the best plan at the present rates'),
    ],
    watch: [
      'Both plans use all hours of the bottleneck.',
      'The monthly pay of the other staff is the same in both plans.',
      'Look at the plan from the side of the home workers too.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const col = (c: number) => ({ t: at(s, 0, 0, c) - at(s, 0, 1, c), w: at(s, 0, 2, c), m: at(s, 0, 3, c), most: at(s, 0, 4, c) });
  const [x, y] = [col(1), col(2)];
  const [hours, fixed] = [grab(s, /with ([\d,]+) hours a month/), grab(s, /rent comes to ₹ ([\d,]+)\./)];
  // Every number of the first product, with as many of the second as fit.
  const search = (rateX: number, score: (nx: number, ny: number) => number) => {
    let top = { v: -Infinity, nx: 0, ny: 0 };
    for (let nx = 0; nx <= x.most && nx * x.m <= hours; nx++) {
      const ny = Math.min(y.most, Math.floor((hours - nx * x.m) / y.m + 1e-9));
      const v = score(nx, ny);
      if (v > top.v + 1e-9) top = { v, nx, ny };
    }
    return { ...top, profit: top.nx * (x.t - rateX) + top.ny * (y.t - y.w) - fixed, pay: top.nx * rateX + top.ny * y.w };
  };
  const first = search(x.w, (a, b) => a * x.t + b * y.t);
  const best = search(x.w, (a, b) => a * (x.t - x.w) + b * (y.t - y.w));
  // The rate falls rupee by rupee until the consultant's plan reaches the profit of the best plan at the present rates.
  let even = x.w;
  const lead = (r: number) => best.profit - (first.nx * (x.t - r) + first.ny * (y.t - y.w) - fixed);
  while (even > 0 && lead(even) > 1e-6) even -= 1;
  if (Math.abs(lead(even)) > 1e-6 || !allText(s).includes('talk to the home workers')) return false;
  return agrees(s, { p1: first.profit, p2: best.profit, gain: best.profit - first.profit, even, pay2: best.pay, deal: first.nx * even + first.ny * y.w });
}

export const homeworkUnit = unitsFor('K24')(2, 'The home workers and the consultant', 'Throughput against contribution where labour is paid by the piece, the rate at which both agree, and advice that holds for both sides', { build: patient(build, 60_000), verify });
