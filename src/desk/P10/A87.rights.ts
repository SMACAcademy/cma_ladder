/** A87.d2: a rights issue: theoretical price, factor, basic earnings per share of the year, and last year's figure restated. */
import { toDecimals } from '@/engine/math/round';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { perShare } from './A87.shared';
import { count, grab, inText, pickCompany, working } from './company.kit';
import { agrees, clean, inr, num, step, unitsFor } from './kit';

const DAYS = [['1 June 2026', 10], ['1 July 2026', 9], ['1 August 2026', 8], ['1 October 2026', 6], ['1 December 2026', 4], ['1 January 2027', 3]] as const;

function build(rng: Rng): DeskSheet | null {
  const [o, h] = rng.pick([[1, 2], [1, 3], [1, 4], [1, 5], [2, 3], [2, 5]] as const);
  const ex = rng.pick([24, 30, 36, 40, 45, 48, 50, 60, 72, 75, 80, 90, 96, 100, 120]);
  const off = rng.int(2, 12) * o;
  const market = ex + off;
  const price = ex - (off * h) / o;
  const n = 1200 * ex * rng.int(2, 12);
  const [day, k] = rng.pick(DAYS);
  const m = (n * o) / h;
  const before = ((n * market) / ex) * ((12 - k) / 12);
  const after = ((n + m) * k) / 12;
  const w = before + after;
  const [eps, was] = [rng.int(4, 18), rng.int(4, 18)];
  const [e1, e0] = [eps * w, (was * n * market) / ex];
  if (price < 10 || n < 60_000 || n > 1_500_000 || !clean(m, before, after, e1, e0) || eps === was || before === after) return null;
  const who = pickCompany(rng);
  const cost = m * price;
  return {
    prompt: {
      text: `${who} had ${num(n)} equity shares of ₹ 10 all through 2025-26. On ${day} it offered its shareholders ${o} new ${o === 1 ? 'share' : 'shares'} for every ${h} held, at ${inr(price)} each, and all were taken up. Just before that day a share was quoted at ${inr(market)}. Earnings for equity holders were ${inr(e0)} in 2025-26 and ${inr(e1)} in 2026-27.\n\n(a) Find the theoretical price of a share after the rights issue.\n(b) Find basic earnings per share for 2026-27.\n(c) Find the figure for 2025-26 as it was reported then, and as it is shown beside that of 2026-27. Say why the two differ.`,
    },
    conventions: ['Work in months. Keep the factor as a fraction, and round earnings per share to two decimal places.', 'Ind AS 33 and AS 20 lead to the same figures here.'],
    checkpoints: [
      perShare('ex', '(a) Theoretical price after the issue', ex, 'Old shares at the market price and new ones at the issue price, spread over all.'),
      count('before', '(b) Shares for the months before the issue, weighed', before, 'Apply the factor, and then the months.', (x) => ((n * market) / (x.ex ?? 1)) * ((12 - k) / 12)),
      count('w', '(b) Weighted average number of shares', w, 'Add the months after the issue. No factor is needed there.', (x) => (x.before ?? 0) + after),
      perShare('eps', '(b) Basic earnings per share, 2026-27', eps, 'Earnings over the weighted average.', (x) => e1 / (x.w ?? 1)),
      perShare('was', '(c) Restated earnings per share, 2025-26', was, 'Last year’s shares are raised by the same factor.', (x) => e0 / ((n * market) / (x.ex ?? 1))),
    ],
    answer: [
      {
        text: '**(a) Theoretical price**',
        tables: [
          working(`A holder of ${h} shares`, ['Shares', 'Price ₹', 'Value ₹'], [
            [`${h} old`, market, h * market],
            [`${o} new`, price, o * price],
            [`**${h + o} after the issue**`, ex, h * market + o * price],
          ]),
        ],
      },
      { text: `${num(h * market + o * price)} ÷ ${h + o} = **${inr(ex)}**. The factor is ${market}/${ex}: the market price before the issue over the theoretical price after it.` },
      {
        text: '**(b) Basic earnings per share for 2026-27**',
        tables: [
          working('Weighted average number of shares', ['Part of the year', 'Working', 'Shares'], [
            [`${12 - k} months before ${day}`, `${num(n)} × ${market}/${ex} × ${12 - k}/12`, before],
            [`${k} months from ${day}`, `(${num(n)} + ${num(m)}) × ${k}/12`, after],
            ['**Weighted average**', '', w],
          ]),
        ],
      },
      { text: `${num(e1)} ÷ ${num(w)} = **${inr(eps)}**. The issue brought in ${inr(cost)}.` },
      {
        text: `**(c) Figures for 2025-26**\nAs reported then: ${num(e0)} ÷ ${num(n)} = ₹ ${toDecimals(e0 / n, 2)}.\nRestated: ${num(e0)} ÷ (${num(n)} × ${market}/${ex}) = **${inr(was)}**.\nThe new shares were given below the market price. So a part of the issue is like a bonus: it brings more shares and no money for them. That part is carried back to last year. The rest was paid for, and counts only from ${day}.`,
      },
    ],
    guide: [
      step(1, `Theoretical price of ${inr(ex)}`),
      step(1, 'Factor: market price before the issue over the theoretical price'),
      step(1, 'Factor applied to the months before the issue only'),
      step(1, `Weighted average of ${num(w)} shares`),
      step(1, `Basic earnings per share for 2026-27: ${inr(eps)}`),
      step(1, `Figure for 2025-26 as reported, and restated to ${inr(was)}`),
      step(1, 'Reason: the bonus part of the issue is carried back'),
    ],
    watch: [
      'Do not apply the factor to the months after the issue. All the new shares are there in fact.',
      'The factor has the theoretical price below the line, and not the issue price.',
      'If the restated figure for last year is above the reported one, the fraction has been turned round.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const g = (re: RegExp) => grab(s, re);
  const [n, o, h] = [g(/had ([\d,]+) equity/), g(/shareholders (\d+) new/), g(/for every (\d+) held/)];
  const [, price, market, e0, e1] = inText(s) as [number, number, number, number, number];
  const k = DAYS.find(([d]) => s.prompt.text.includes(d))![1];
  // The market price falls by the gain on the new shares, spread over all.
  const ex = market - ((market - price) * o) / (o + h);
  const old = (n * market) / ex;
  const w = old - (k / 12) * (old - n * (1 + o / h));
  return agrees(s, { ex, before: (old * (12 - k)) / 12, w, eps: e1 / w, was: e0 / old });
}

export const rightsUnit = unitsFor('A87')(2, 'A rights issue below the market price', 'Theoretical price, and basic earnings per share for two years', { build, verify });
