/** A83.d1: profit of one year under three concepts of capital maintenance, and what is left if all the profit in money is paid out. */
import type { Rng } from '@/generators/rng';
import { profitAbove, toKeep } from '@/generators/A/A83.shared';
import type { DeskSheet } from '../types';
import { count, grab, money, pickCompany, statement } from './company.kit';
import { agrees, clean, inr, num, step, unitsFor } from './kit';

function build(rng: Rng): DeskSheet | null {
  const who = pickCompany(rng);
  const units = 100 * rng.int(8, 40);
  const cost = 50 * rng.int(10, 40);
  const today = cost + 10 * rng.int(4, 20);
  const infl = rng.pick([4, 5, 6, 8]);
  const opening = units * cost;
  const price = 10 * Math.round((cost * rng.pick([1.5, 1.6, 1.7])) / 10);
  const costs = 1000 * Math.round((opening * rng.pick([0.05, 0.08, 0.1])) / 1000);
  const closing = units * price - costs;
  const [k1, k2, k3] = [toKeep('money', opening, infl, 0), toKeep('power', opening, infl, 0), toKeep('physical', opening, infl, units * today)];
  const [p1, p2, p3] = [k1, k2, k3].map((k) => profitAbove({ opening, closing }, k)) as [number, number, number];
  const left = opening / today;
  if (!clean(k2, p1, p2, p3, left) || k3 - k2 < opening * 0.01) return null;
  return {
    prompt: {
      text: `On 1 April 2026 the owners put ${inr(opening)} into ${who}. On that day it bought ${num(units)} ceiling fans at ${inr(cost)} each for the whole sum. By 31 March 2027 it had sold all of them at ${inr(price)} each and paid costs of ${inr(costs)}, all in cash. On 31 March 2027 a fan costs ${inr(today)} to buy. Prices in general rose by ${infl}% in the year.\n\n(a) Find the profit if the company maintains (i) financial capital in money, (ii) financial capital in constant purchasing power, and (iii) physical capital.\n(b) Show how much of the rise in equity is a capital maintenance adjustment in each case.\n(c) The owners want the whole profit under (i) to be paid out. How many fans can the company buy after that? What does this show?`,
    },
    conventions: ['There is no tax, and there were no other dealings with the owners in the year.', 'Physical capital is the number of fans that the company can hold.'],
    checkpoints: [
      money('closing', 'Net assets on 31 March 2027', closing, 'All goods are sold, so only cash is left.'),
      money('p1', 'Profit, financial capital in money', p1, 'Keep the rupees put in.', (o) => (o.closing ?? 0) - opening),
      money('p2', 'Profit, financial capital in constant purchasing power', p2, 'Raise the opening capital by the general rise in prices.', (o) => (o.closing ?? 0) - k2),
      money('p3', 'Profit, physical capital', p3, 'Keep enough to buy the same number of fans again.', (o) => (o.closing ?? 0) - k3),
      count('fans', 'Number of fans that can be bought after the payment', left, 'What is left is the money of the first day. Use the price of the last day.'),
    ],
    answer: [
      {
        text: `**Net assets on 31 March 2027**\n${num(units)} × ${num(price)} − ${num(costs)} = **${inr(closing)}**, all in cash. The rise in equity is ${inr(closing - opening)}.`,
      },
      {
        text: `**(a) and (b) Capital to be kept, and profit**\n- Money: ${inr(opening)}\n- Constant purchasing power: ${num(opening)} + ${infl}% = ${inr(k2)}\n- Physical capital: ${num(units)} × ${num(today)} = ${inr(k3)}`,
        tables: [
          statement('Three profits for 2026-27', [
            ['Net assets on 31 March 2027', closing, closing, closing],
            ['Less: opening capital in money', -opening, -opening, -opening],
            ['Rise in equity', closing - opening, closing - opening, closing - opening],
            ['Less: capital maintenance adjustment', 0, -(k2 - opening), -(k3 - opening)],
            ['**Profit**', p1, p2, p3],
          ], ['Money ₹', 'Purchasing power ₹', 'Physical ₹']),
        ],
      },
      {
        text: `**(c) If ${inr(p1)} is paid out**\nThe company is left with ${inr(opening)}. At ${inr(today)} each this buys ${num(opening)} ÷ ${num(today)} = **${num(left)} fans**, and not ${num(units)}.`,
      },
      {
        text: `The rupees of the owners are all there, but the business has become smaller. To hold ${num(units)} fans again, no more than ${inr(p3)} may be paid out. Accounts under Ind AS mostly show profit in money, so directors have to bear rising prices in mind when they fix a dividend.`,
      },
    ],
    guide: [
      step(1, `Net assets at the end: ${inr(closing)}`),
      step(1, `Profit in money: ${inr(p1)}`),
      step(1, `Opening capital raised by ${infl}%, and profit of ${inr(p2)}`),
      step(1, `Cost of ${num(units)} fans today, and profit of ${inr(p3)}`),
      step(1, 'Capital maintenance adjustments shown as a part of equity'),
      step(1, `${num(left)} fans after the payment`),
      step(1, 'Conclusion: money is kept, but not the power to do the same business'),
    ],
    watch: [
      'Use the general rise in prices for purchasing power, and the price of the fans for physical capital. Do not mix the two.',
      'The adjustment is no expense and no loss. It stays in equity.',
      'Money that owners pay in or take out during a year is left out of profit under every concept.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const g = (re: RegExp) => grab(s, re);
  const [units, cost, price, costs, today, infl] = [g(/bought ([\d,]+) ceiling/), g(/fans at ₹ ([\d,]+) each for/), g(/them at ₹ ([\d,]+) each and/), g(/costs of ₹ ([\d,]+)/), g(/a fan costs ₹ ([\d,]+)/), g(/rose by (\d+)%/)];
  const p1 = units * (price - cost) - costs;
  return agrees(s, {
    closing: units * price - costs,
    p1,
    p2: p1 - (units * cost * infl) / 100,
    p3: units * (price - today) - costs,
    fans: (units * cost) / today,
  });
}

export const capitalUnit = unitsFor('A83')(1, 'One year, three concepts of capital', 'Profit under each concept, the adjustments, and the effect of paying out all the profit', { build, verify });
