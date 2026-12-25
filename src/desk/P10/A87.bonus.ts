/** A87.d1: basic earnings per share with a cash issue, a buy-back and a bonus issue, and last year's figure restated. */
import { toDecimals } from '@/engine/math/round';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { count, grab, money, pickCompany, statement, working } from './company.kit';
import { perShare } from './A87.shared';
import { agrees, clean, figure, inr, num, step, unitsFor } from './kit';

const L = { pbt: 'Profit before tax', tax: 'Tax expense', pref: 'Dividend for the year on cumulative preference shares', eq: 'Equity dividend for the year before, paid in the year' } as const;
const DAYS = [['1 June 2026', 10], ['1 July 2026', 9], ['1 August 2026', 8], ['1 October 2026', 6]] as const;
const LATE = [['1 December 2026', 4], ['1 January 2027', 3], ['1 February 2027', 2]] as const;
const left = (t: string) => [...DAYS, ...LATE].find(([d]) => t.includes(d))![1];

function build(rng: Rng): DeskSheet | null {
  const [a, b] = rng.pick([[1, 1], [1, 2], [1, 4], [1, 3], [1, 5]] as const);
  const n = 60_000 * rng.int(4, 12);
  const m = 60_000 * rng.int(1, 4);
  const back = 12_000 * rng.int(1, 4);
  const [d1, k1] = rng.pick(DAYS);
  const [d2, k2] = rng.pick(LATE);
  const base = n + (m * k1) / 12 - (back * k2) / 12;
  const w = (base * (a + b)) / b;
  const [eps, was] = [rng.int(5, 24), rng.int(4, 20)];
  const old = (was * (a + b)) / b;
  const pref = 20_000 * rng.int(8, 30);
  const [e1, e0] = [eps * w, old * n];
  const [t1, t0] = [e1 + pref, e0 + pref];
  const pbt1 = (t1 * 4) / 3;
  const pbt0 = (t0 * 4) / 3;
  const eq1 = 10_000 * rng.int(15, 60);
  if (!clean(w, base, e1, pbt1, pbt0, e0) || !Number.isInteger((n + m - back) * (a / b)) || eps === was) return null;
  const who = pickCompany(rng);
  const total = ((n + m - back) * (a + b)) / b;
  return {
    prompt: {
      text: `${who} had ${num(n)} equity shares all through 2025-26. In 2026-27 it issued ${num(m)} equity shares for cash at the market price on ${d1}, and bought back ${num(back)} equity shares at the market price on ${d2}. On 1 March 2027 it gave ${a} bonus share for every ${b === 1 ? 'share' : `${b} shares`} then held. Its preference shares are classified as equity, and their dividend is declared only after the end of each year.\n\nFind basic earnings per share for 2026-27, and the figure for 2025-26 that is shown beside it.`,
      tables: [{ head: ['Year ended 31 March', '2027 ₹', '2026 ₹'], rows: [[L.pbt, num(pbt1), num(pbt0)], [L.tax, num(pbt1 - t1), num(pbt0 - t0)], [L.pref, num(pref), num(pref)], [L.eq, num(eq1), num(eq1 - 50_000)]] }],
    },
    conventions: ['Work in months. Round earnings per share to two decimal places.', 'Ind AS 33 and AS 20 lead to the same figures here.'],
    checkpoints: [
      money('earn', 'Earnings for equity holders, 2026-27', e1, 'Start from profit after tax. A cumulative dividend counts even if it is not declared.'),
      count('base', 'Average number of shares before the bonus, 2026-27', base, 'Weigh the issue and the buy-back by the months left in the year.'),
      count('w', 'Number of shares with the bonus, 2026-27', w, 'The bonus raises the whole of the average.', (o) => ((o.base ?? 0) * (a + b)) / b),
      perShare('eps', 'Basic earnings per share, 2026-27', eps, 'Earnings over the number of shares with the bonus.', (o) => (o.earn ?? 0) / (o.w ?? 1)),
      money('earn0', 'Earnings for equity holders, 2025-26', e0, 'Work as for 2026-27.'),
      perShare('old', 'Restated earnings per share, 2025-26', was, 'Put last year’s shares on the number after the bonus.', (o) => (o.earn0 ?? 0) / ((n * (a + b)) / b)),
    ],
    answer: [
      {
        text: '**1. Earnings for equity holders**',
        tables: [
          statement('Earnings', [[L.pbt, pbt1, pbt0], ['Less: Tax expense', -(pbt1 - t1), -(pbt0 - t0)], ['Profit after tax', t1, t0], ['Less: Preference dividend for the year', -pref, -pref], ['**Earnings for equity holders**', e1, e0]], ['2026-27 ₹', '2025-26 ₹']),
        ],
      },
      { text: 'The preference dividend is owed for each year, so it is deducted though it was not yet declared at the year-end. The equity dividend is paid out of these earnings and is not deducted.' },
      {
        text: '**2. Number of shares for 2026-27**',
        tables: [
          working('Weighted average', ['Item', 'Working', 'Shares'], [
            ['Shares on 1 April 2026', `${num(n)} × 12/12`, n],
            [`Issue on ${d1}`, `${num(m)} × ${k1}/12`, (m * k1) / 12],
            [`Less: Buy-back on ${d2}`, `${num(back)} × ${k2}/12`, `(${num((back * k2) / 12)})`],
            ['**Average before the bonus**', '', base],
            ['Bonus, carried back in full', `${num(base)} × ${a}/${b}`, (base * a) / b],
            ['**Number of shares used**', '', w],
          ]),
        ],
      },
      {
        text: '**3. Earnings per share**',
        tables: [
          working('Basic earnings per share', ['Year', 'Working', '₹'], [
            ['**2026-27**', `${num(e1)} ÷ ${num(w)}`, eps],
            ['2025-26, as reported then', `${num(e0)} ÷ ${num(n)}`, toDecimals(old, 2)],
            ['**2025-26, restated**', `${num(e0)} ÷ (${num(n)} × ${a + b}/${b})`, was],
          ]),
        ],
      },
      { text: `On 31 March 2027 the company has ${num(total)} equity shares. This number is not used, as the cash issue and the buy-back count only from their dates.` },
    ],
    guide: [
      step(1, 'Profit after tax less the cumulative dividend, for both years'),
      step(0.5, 'Equity dividend left out of the working'),
      step(1, 'Issue weighed by the months left in the year'),
      step(1, 'Buy-back weighed by the months left in the year'),
      step(1, `Bonus carried back in full: ${num(w)} shares`),
      step(1, `Basic earnings per share for 2026-27: ${inr(eps)}`),
      step(1, `Figure for 2025-26 restated to ${inr(was)}`),
      step(0.5, 'Reason for carrying the bonus back, in a line'),
    ],
    watch: [
      'Do not weigh the bonus shares by time. They brought in no money.',
      'Restate last year for the bonus only. The cash issue and the buy-back do not touch last year.',
      'Work the average first, and then the bonus. The bonus was given on the new shares as well.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const t = s.prompt.text;
  const g = (re: RegExp) => grab(s, re);
  const [n, m, back] = [g(/had ([\d,]+) equity/), g(/issued ([\d,]+) equity/), g(/bought back ([\d,]+) equity/)];
  const cut = t.indexOf('bought back');
  const [k1, k2] = [left(t.slice(0, cut)), left(t.slice(cut))];
  const per = /for every (\d+) shares/.test(t) ? g(/for every (\d+) shares/) : 1;
  const f = 1 + g(/gave (\d+) bonus/) / per;
  const col = (c: number) => figure(s, L.pbt, c) - figure(s, L.tax, c) - figure(s, L.pref, c);
  // Period by period, on shares of the size after the bonus.
  const w = (f * (n * (12 - k1) + (n + m) * (k1 - k2) + (n + m - back) * k2)) / 12;
  return agrees(s, { earn: col(1), base: w / f, w, eps: col(1) / w, earn0: col(2), old: col(2) / (n * f) });
}

export const bonusUnit = unitsFor('A87')(1, 'Cash issue, buy-back and bonus in one year', 'Basic earnings per share for two years', { build, verify });
