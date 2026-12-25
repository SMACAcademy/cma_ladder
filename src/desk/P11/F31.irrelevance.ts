/** F31.d2: Modigliani and Miller, with and without a dividend: closing price, new shares and the value of the company. */
import { toDecimals } from '@/engine/math/round';
import { mmClosingPrice, mmNewMoney } from '@/engine/finance/capital';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { grab, paise, pickCompany, rupeeCheck, statement, unitCheck, whole } from './F16.kit';
import { agrees, inr, num, step, unitsFor } from './kit';

const unitOf = unitsFor('F31');

interface Case {
  p0: number;
  k: number;
  d: number;
}
/** Prices of today and next year, before and after the dividend, all in whole rupees. */
const CASES: Case[] = [];
for (const p0 of [50, 80, 100, 120, 125, 150, 200, 250]) {
  for (const k of [8, 10, 12, 15, 16, 20]) {
    for (let d = 3; d <= 25; d++) {
      const p1 = mmClosingPrice(p0, k, d);
      if (whole(p1) && [50, 80, 100, 110, 120, 125, 150, 160, 200, 220, 250].includes(Math.round(p1)) && d <= 0.15 * p0) CASES.push({ p0, k, d });
    }
  }
}

function build(rng: Rng): DeskSheet | null {
  const { p0, k, d } = rng.pick(CASES);
  const firm = pickCompany(rng);
  const n = rng.step(20_000, 100_000, 5_000);
  const [ex, cum] = [Math.round(mmClosingPrice(p0, k, d)), Math.round(mmClosingPrice(p0, k, 0))];
  // New shares without a dividend are chosen first; then the investment follows, and with it the case with a dividend.
  const fewer = rng.step(500, 12_000, 500);
  const profit = n * (d + rng.int(2, 10));
  const invest = profit + fewer * cum;
  const [money, less] = [mmNewMoney(invest, profit, d, n), mmNewMoney(invest, profit, 0, n)];
  const issued = money / ex;
  if (!whole(issued) || issued > 0.6 * n || invest > 4 * profit) return null;
  const more = Math.round(issued);
  const closing = [(n + more) * ex, (n + fewer) * cum] as const;
  const old = [closing[0] - invest + profit, closing[1] - invest + profit] as const;
  const value = n * p0;
  if (old[0] !== old[1] || Math.abs(old[0] / (1 + k / 100) - value) > 0.5) return null;
  const heads = ['With dividend', 'Without'];

  return {
    prompt: {
      text: `${firm} has ${num(n)} equity shares, which sell at ${paise(p0)} each. Its cost of equity is ${k}%. For this year it expects a profit of ${inr(profit)}, and it has new projects that need ${inr(invest)} at the end of the year. The board thinks of paying a dividend of ${paise(d)} a share at the end of the year. Money that is short will be raised by new shares at the price of that time.\n\nUse the model of Modigliani and Miller, and work out for both cases, with the dividend and without it:\n\n(a) the price of a share at the end of the year,\n(b) the money to be raised and the number of new shares,\n(c) the value of the company today.\n(d) What does the result show? Name three assumptions on which it rests.`,
    },
    conventions: ['There are no taxes, no issue costs and no loans.', 'New shares are issued after the dividend has been paid.'],
    checkpoints: [
      rupeeCheck('ex', 'Price at the end of the year, with the dividend', ex, 'Today’s price grows by the cost of equity, and the dividend comes off.', undefined, 0.4),
      rupeeCheck('money', 'Money to raise, with the dividend', money, 'Only the profit that is left after the dividend can go into the projects.'),
      unitCheck('more', 'Number of new shares, with the dividend', more, 'Divide the money by the price at which the shares are sold.', (o) => (o.money ?? 0) / (o.ex ?? 1)),
      unitCheck('fewer', 'Number of new shares, without a dividend', fewer, 'The price is higher and less money is short.'),
      rupeeCheck('value', 'Value of the company today', value, 'Worth of all shares at the end, less investment, plus profit, brought back by one year.', (o) => ((n + (o.more ?? 0)) * (o.ex ?? 0) - invest + profit) / (1 + k / 100)),
    ],
    answer: [
      { text: `**(a) Price at the end of the year**\nPrice = price today × (1 + cost of equity) − dividend.\nWith the dividend: ${paise(p0)} × ${toDecimals(1 + k / 100, 2)} − ${paise(d)} = **${inr(ex)}**. Without it: **${inr(cum)}**.` },
      {
        text: '**(b) New shares**',
        tables: [
          statement('Money to raise and new shares', heads, [
            ['Needed for projects (₹)', invest, invest],
            ['Profit (₹)', profit, profit],
            ['Less: Dividend (₹)', n * d, 0],
            ['Profit kept (₹)', profit - n * d, profit],
            ['**Money to raise (₹)**', money, less],
            ['Price of a new share (₹)', ex, cum],
            ['**New shares (number)**', more, fewer],
          ]),
        ],
      },
      {
        text: '**(c) Value of the company today**\nValue = (worth of all shares at the end − investment + profit) ÷ (1 + cost of equity).',
        tables: [
          statement('Value today (₹)', heads, [
            ['Shares at the end of the year (number)', n + more, n + fewer],
            ['Worth of these shares', closing[0], closing[1]],
            ['Less: Investment', invest, invest],
            ['Add: Profit', profit, profit],
            ['**Total at the end of the year**', old[0], old[1]],
            [`**Value today, ÷ ${toDecimals(1 + k / 100, 2)}**`, value, value],
          ]),
        ],
      },
      { text: `The value is **${inr(value)}** in both cases. This is also ${num(n)} shares × ${paise(p0)}.` },
      {
        text: `**(d) What this shows**\n- The dividend does not change the value of the company. Shareholders get ${paise(d)} in cash, and each share is worth ${paise(d)} less.\n- The projects are carried out in both cases. What is paid out comes back through ${num(more - fewer)} more new shares.\n- Assumptions: there are no taxes on dividends or gains; shares can be issued and sold without cost; everybody knows the same facts; and the investment plans do not depend on the dividend.\n- In real life issue costs and taxes make it cheaper for many companies to keep profit than to pay it out and raise it again.`,
      },
    ],
    guide: [
      step(1, `Prices of ${inr(ex)} with and ${inr(cum)} without the dividend`),
      step(1, `Money to raise with the dividend: ${inr(money)}`),
      step(1, `${num(more)} new shares with the dividend`),
      step(1, `Money to raise of ${inr(less)} and ${num(fewer)} new shares without it`),
      step(1, `Total at the end of the year of ${inr(old[0])} in both cases`),
      step(1, `Value today of ${inr(value)} in both cases`),
      step(1, 'Result put in words, with three assumptions'),
    ],
    watch: [
      'Divide by the price at the end of the year, and not by that of today.',
      'A dividend raises the money that is needed. Watch the sign.',
      'If the two values differ, look for the slip before you go on to part (d).',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const g = (re: RegExp) => grab(s, re);
  const [n, p0, k, e, i, d] = [g(/has ([\d,]+) equity shares/), g(/sell at ₹ (\d+)/), g(/cost of equity is (\d+)%/) / 100, g(/profit of ₹ ([\d,]+)/), g(/need ₹ ([\d,]+)/), g(/dividend of ₹ (\d+)/)];
  const ex = p0 + p0 * k - d;
  const money = i - e + n * d;
  return agrees(s, { ex, money, more: money / ex, fewer: (i - e) / (p0 + p0 * k), value: n * p0 });
}

export const irrelevanceUnit = unitOf(2, 'Does the dividend change the value?', 'Modigliani and Miller with and without a dividend: closing price, new shares and the value of the company', { build, verify });
