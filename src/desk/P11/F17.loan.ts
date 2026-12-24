/** F17.d3: the average before and after a new loan, and what the loan costs once its effect on the shares is counted. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { grab, percentCheck, pct, pickCompany, rupeeCheck, statement, whole } from './F16.kit';
import { agrees, figure, inr, step, unitsFor } from './kit';

const unitOf = unitsFor('F17');

/** Next dividend, price before, price after: both dividend yields are whole. */
const PRICES = [
  [12, 120, 100], [24, 240, 200], [30, 300, 250], [36, 450, 400], [36, 400, 360], [24, 300, 240], [18, 225, 200], [20, 250, 200], [45, 500, 450], [22, 275, 220], [27, 300, 270], [36, 400, 300],
] as const;

function build(rng: Rng): DeskSheet | null {
  const firm = pickCompany(rng);
  const tax = rng.pick([20, 25, 30, 40]);
  const [next, before, after] = rng.pick(PRICES);
  const growth = rng.int(4, 7);
  const equity = { capital: rng.step(10, 30, 5) * 100_000, reserves: rng.step(10, 40, 5) * 100_000 };
  const own = equity.capital + equity.reserves;
  const old = { amount: rng.step(10, 25, 5) * 100_000, rate: rng.int(8, 10) };
  const fresh = { amount: rng.step(10, 30, 5) * 100_000, rate: old.rate + rng.pick([1, 2]) };
  const net = (x: number) => (x * (100 - tax)) / 100;
  const [k0, k1] = [(100 * next) / before + growth, (100 * next) / after + growth];
  const [e0, e1, oldCost, newCost] = [(own * k0) / 100, (own * k1) / 100, (old.amount * net(old.rate)) / 100, (fresh.amount * net(fresh.rate)) / 100];
  const [y0, y1] = [e0 + oldCost, e1 + oldCost + newCost];
  const extra = y1 - y0;
  const [f0, f1] = [own + old.amount, own + old.amount + fresh.amount];
  const [w0, w1, real] = [(100 * y0) / f0, (100 * y1) / f1, (100 * extra) / fresh.amount];
  if (!whole(k0, k1, y0, y1) || old.amount + fresh.amount > 1.2 * own) return null;
  // The plant earns more than the interest after tax and less than the loan costs in all, or clears both.
  const earns = Math.floor(real) + rng.pick([-2, -1, 1, 2]);
  if (earns <= net(fresh.rate) + 0.5 || Math.abs(earns - real) < 0.4 || Math.abs(w1 - w0) < 0.1) return null;
  const good = earns > real;
  const profit = (fresh.amount * earns) / 100;
  if (!whole(profit)) return null;

  return {
    prompt: {
      text: `${firm} plans a new plant that costs ${inr(fresh.amount)}. A bank offers the whole sum as a long-term loan at ${fresh.rate}% interest. The company pays income tax at ${tax}%, and its present long-term funds are in the table.\n\nThe next dividend is expected to be ${inr(next)} a share. Dividends should grow at ${growth}% a year, with the loan or without it. The share now sells at ${inr(before)}. A merchant banker expects the price to fall to ${inr(after)} once the loan is taken, because the shares will be riskier.\n\nThe plant should earn ${earns}% a year after tax on its cost. The finance manager says: “The loan costs us only ${pct(net(fresh.rate))} after tax, so the plant is a good one.”\n\n(a) Work out the weighted average cost of capital before the loan.\n(b) Work out the weighted average cost of capital after the loan.\n(c) By how much does the yearly cost of all the funds rise? Express this as a percentage of the loan.\n(d) Is the finance manager right? Give your advice on the plant in three or four sentences.`,
      tables: [
        {
          head: ['Present long-term funds', 'Book value'],
          rows: [
            ['Equity share capital', inr(equity.capital)],
            ['Retained earnings', inr(equity.reserves)],
            [`${old.rate}% debentures`, inr(old.amount)],
          ],
        },
      ],
    },
    conventions: [
      'Use book values as weights, and the dividend growth approach for equity. Retained earnings cost the same as equity shares.',
      'Debentures and loan were taken at face value. There are no issue costs, and neither is due for repayment for a very long time.',
      'Give averages to two decimal places.',
    ],
    checkpoints: [
      percentCheck('k0', 'Cost of equity before the loan', k0, 'Next dividend on the present price, and the growth.'),
      rupeeCheck('y0', 'Yearly cost of all the funds before the loan', y0, 'Equity includes the reserves. Debentures count after tax.', (o) => (own * (o.k0 ?? 0)) / 100 + oldCost, 2),
      percentCheck('k1', 'Cost of equity after the loan', k1, 'Which price will new and old shareholders look at then?'),
      rupeeCheck('y1', 'Yearly cost of all the funds after the loan', y1, 'All the equity takes the new cost, and the loan is added.', (o) => (own * (o.k1 ?? 0)) / 100 + oldCost + newCost, 2),
      rupeeCheck('extra', 'Rise in the yearly cost', extra, 'Compare the two totals.', (o) => (o.y1 ?? 0) - (o.y0 ?? 0), 2),
    ],
    answer: [
      {
        text: `**Costs of the sources**\nEquity before: ${inr(next)} ÷ ${inr(before)} + ${growth}% = ${pct(k0 - growth)} + ${growth}% = **${pct(k0)}**.\nEquity after: ${inr(next)} ÷ ${inr(after)} + ${growth}% = ${pct(k1 - growth)} + ${growth}% = **${pct(k1)}**.\nDebentures: ${old.rate}% × ${100 - tax}% = ${pct(net(old.rate))}. New loan: ${fresh.rate}% × ${100 - tax}% = ${pct(net(fresh.rate))}.`,
      },
      {
        text: '**(a) and (b) The two averages**',
        tables: [
          statement('Yearly cost of the funds (₹)', ['Book value', 'Cost before', 'Yearly cost before', 'Cost after', 'Yearly cost after'], [
            ['Equity with retained earnings', own, pct(k0), e0, pct(k1), e1],
            [`${old.rate}% debentures`, old.amount, pct(net(old.rate)), oldCost, pct(net(old.rate)), oldCost],
            ['New loan', fresh.amount, '', null, pct(net(fresh.rate)), newCost],
            ['**Total**', '', '', y0, '', y1],
          ]),
        ],
      },
      { text: `Before: ${inr(y0)} ÷ ${inr(f0)} × 100 = **${pct(w0)}**.\nAfter: ${inr(y1)} ÷ ${inr(f1)} × 100 = **${pct(w1)}**.` },
      {
        text: `**(c) What the loan costs in all**\nThe yearly cost rises by ${inr(y1)} − ${inr(y0)} = **${inr(extra)}**. On the loan of ${inr(fresh.amount)} this is **${pct(real)}**.\nOnly ${inr(newCost)} of it is interest after tax. The other ${inr(e1 - e0)} is the higher return that shareholders now ask on ${inr(own)}, which makes the loan dearer than it looks.`,
      },
      {
        text: `**(d) Advice**\n- The finance manager is ${good ? 'right about the plant, but for a wrong reason' : 'wrong'}. The loan costs ${pct(net(fresh.rate))} in interest, but it also raises the cost of equity.\n- With both parts, the money costs ${pct(real)}. The plant earns ${earns}%, or ${inr(profit)} a year, against a cost of ${inr(extra)}.\n- So the plant ${good ? 'adds value, and it should be accepted on these figures' : 'does not cover the cost of its money, and it should be refused on these terms'}.\n- The result rests on the banker’s guess of ${inr(after)} for the share price. ${good ? 'If the price falls further, the answer may change.' : 'With a mix of loan and kept profit the shares might fall less, and the plant could be looked at again.'}`,
      },
    ],
    guide: [
      step(1, `Cost of equity before and after the loan: ${pct(k0)} and ${pct(k1)}`),
      step(1, `After-tax cost of the debentures, ${pct(net(old.rate))}, and of the loan, ${pct(net(fresh.rate))}`),
      step(1, `Average before the loan: ${inr(y0)} a year, or ${pct(w0)}`),
      step(1, `Average after the loan: ${inr(y1)} a year, or ${pct(w1)}`),
      step(1, `Rise of ${inr(extra)} in the yearly cost, or ${pct(real)} of the loan`),
      step(1, 'Reason: the loan raises the return that shareholders ask, and this is a cost of the loan too'),
      step(1, `Advice that sets ${earns}% against ${pct(real)}, and names what it rests on`),
    ],
    watch: [
      'The new cost of equity applies to **all** the equity, and not only to new money.',
      'Retained earnings are a part of equity. Leaving them out spoils both averages.',
      'Do not judge the plant by the interest rate alone.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const keep = 1 - grab(s, /income tax at (\d+)%/) / 100;
  const [loan, i] = [grab(s, /plant that costs ₹ ([\d,]+)/), grab(s, /loan at (\d+)% interest/)];
  const [d, g] = [grab(s, /to be ₹ ([\d,]+) a share/), grab(s, /grow at (\d+)%/)];
  const [p0, p1] = [grab(s, /now sells at ₹ ([\d,]+)/), grab(s, /fall to ₹ ([\d,]+)/)];
  const name = s.prompt.tables?.[0]?.rows[2]?.[0] ?? '';
  const own = figure(s, 'Equity share capital', 1) + figure(s, 'Retained earnings', 1);
  const fixed = figure(s, name, 1) * (Number(/^(\d+)%/.exec(name)?.[1]) / 100) * keep;
  const [k0, k1] = [(d / p0) * 100 + g, (d / p1) * 100 + g];
  const y0 = own * (k0 / 100) + fixed;
  const y1 = own * (k1 / 100) + fixed + loan * (i / 100) * keep;
  return agrees(s, { k0, y0, k1, y1, extra: y1 - y0 });
}

export const loanUnit = unitOf(3, 'Does a loan at a low rate make a plant cheap?', 'Average cost before and after a new loan, the full cost of the loan, and advice on the plant it pays for', { build, verify });
