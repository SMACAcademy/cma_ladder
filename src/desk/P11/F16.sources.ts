/** F16.d1: the cost of debentures, preference shares, new equity and retained earnings of one company. */
import { redeemableCost } from '@/engine/finance/capital';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { grab, percentCheck, pct, pickCompany, rupeeCheck, statement, whole } from './F16.kit';
import { agrees, figure, inr, num, printed, step, unitsFor } from './kit';

const unitOf = unitsFor('F16');

/** Next dividend, market price, and what a new share brings in: both yields are whole. */
const SHARES = [
  [9, 100, 90], [18, 200, 180], [27, 300, 270], [11, 110, 100], [22, 220, 200], [33, 330, 300], [33, 300, 275], [39, 325, 300], [36, 300, 240], [12, 120, 100],
] as const;

function build(rng: Rng): DeskSheet | null {
  const firm = pickCompany(rng);
  const tax = rng.pick([20, 25, 30, 40]);
  const debt = { count: rng.step(10_000, 60_000, 5000), rate: rng.int(9, 13), discount: rng.pick([2, 3, 4, 5]), cost: rng.pick([1, 2, 3]), years: rng.pick([5, 8, 10]), premium: rng.pick([0, 5]) };
  const pref = { count: rng.step(5000, 30_000, 5000), rate: rng.int(10, 14), cost: rng.pick([2, 3, 4, 5]), years: rng.pick([5, 8, 10]), premium: rng.pick([5, 10]) };
  const [next, price, got] = rng.pick(SHARES);
  const growth = rng.int(4, 7);
  const below = Math.round((price - got) * rng.pick([0.4, 0.5, 0.6]));

  const [dNet, dBack] = [debt.count * (100 - debt.discount - debt.cost), debt.count * (100 + debt.premium)];
  const interest = debt.count * debt.rate;
  const kept = (interest * (100 - tax)) / 100;
  const dYear = kept + (dBack - dNet) / debt.years;
  const [pNet, pBack] = [pref.count * (100 - pref.cost), pref.count * (100 + pref.premium)];
  const pYear = pref.count * pref.rate + (pBack - pNet) / pref.years;
  const [fresh, old] = [(next / got) * 100 + growth, (next / price) * 100 + growth];
  if (!whole(kept, dYear, pYear, fresh, old) || pref.rate <= debt.rate || dNet === pNet || dYear === pYear) return null;
  const kd = redeemableCost(kept / debt.count, 100 + debt.premium, dNet / debt.count, debt.years);
  const kp = redeemableCost(pref.rate, 100 + pref.premium, pNet / pref.count, pref.years);
  if (kp >= old - 0.3 || kd >= kp) return null;
  const avg = (a: number, b: number) => (a + b) / 2;

  return {
    prompt: {
      text: `${firm} is raising money for a new plant from four sources. The table gives the terms. The company pays income tax at ${tax}%.\n\nThe market price of its equity share is ${inr(price)}. The next dividend is expected to be ${inr(next)} a share, and dividends should grow at ${growth}% a year. To attract buyers, new shares will be offered at ${inr(below)} below the market price, and the issue will cost a further ${inr(price - got - below)} a share.\n\n(a) Work out the after-tax cost of the debentures and of the preference shares, by the short formula.\n(b) Work out the cost of new equity shares and of retained earnings, by the dividend growth approach.\n(c) Rank the four sources by cost, and say in two or three sentences why the order is what it is.`,
      tables: [
        {
          head: ['Particulars', 'Debentures', 'Preference shares'],
          rows: [
            ['Number, of ₹ 100 each', num(debt.count), num(pref.count)],
            ['Yearly interest or dividend', `${debt.rate}%`, `${pref.rate}%`],
            ['Discount on issue', `₹ ${debt.discount} each`, 'None'],
            ['Issue cost', `₹ ${debt.cost} each`, `₹ ${pref.cost} each`],
            ['Repaid after', `${debt.years} years`, `${pref.years} years`],
            ['Repaid at', `₹ ${100 + debt.premium} each`, `₹ ${100 + pref.premium} each`],
          ],
        },
      ],
    },
    conventions: [
      'Short formula: (yearly payment + yearly share of the gap between redemption value and net proceeds) ÷ average of the two.',
      'Only the interest is allowed for tax. Leave out the taxes and the brokerage of shareholders.',
      'Give rates to two decimal places where they are not whole.',
    ],
    checkpoints: [
      rupeeCheck('dNet', 'Net proceeds of all the debentures', dNet, 'Face value, less discount, less issue cost.'),
      rupeeCheck('dYear', 'Yearly cost of all the debentures after tax, with the share of the gap', dYear, 'Interest less the tax it saves, and then the gap spread over the years.', (o) => kept + (dBack - (o.dNet ?? 0)) / debt.years),
      rupeeCheck('pNet', 'Net proceeds of all the preference shares', pNet, 'Face value less issue cost.'),
      rupeeCheck('pYear', 'Yearly cost of all the preference shares, with the share of the gap', pYear, 'Does a dividend save any tax?', (o) => pref.count * pref.rate + (pBack - (o.pNet ?? 0)) / pref.years),
      percentCheck('fresh', 'Cost of new equity shares', fresh, 'Set the next dividend against what the company gets for a share, and add the growth.'),
      percentCheck('old', 'Cost of retained earnings', old, 'No new share is sold, so use the market price.'),
    ],
    answer: [
      {
        text: '**(a) Debentures and preference shares**',
        tables: [
          statement('Yearly cost and average funds (₹)', ['Debentures', 'Preference shares'], [
            ['Face value', debt.count * 100, pref.count * 100],
            ['Less: Discount', debt.count * debt.discount, null],
            ['Less: Issue cost', debt.count * debt.cost, pref.count * pref.cost],
            ['**Net proceeds**', dNet, pNet],
            ['Redemption value', dBack, pBack],
            ['Interest or dividend for a year', interest, pref.count * pref.rate],
            [`Less: Tax saved at ${tax}%`, interest - kept, null],
            ['**Payment after tax**', kept, pref.count * pref.rate],
            ['Add: Yearly share of the gap', (dBack - dNet) / debt.years, (pBack - pNet) / pref.years],
            ['**Yearly cost**', dYear, pYear],
            ['Average of net proceeds and redemption value', avg(dNet, dBack), avg(pNet, pBack)],
            ['**Cost of the source**', pct(kd), pct(kp)],
          ]),
        ],
      },
      { text: 'The preference dividend is paid out of profit after tax. It saves no tax, so nothing comes off it.' },
      {
        text: `**(b) Equity**\nA new share brings in ${inr(price)} − ${inr(below)} − ${inr(price - got - below)} = ${inr(got)}.\nCost of new equity: ${inr(next)} ÷ ${inr(got)} + ${growth}% = ${pct(fresh - growth)} + ${growth}% = **${pct(fresh)}**.\nCost of retained earnings: ${inr(next)} ÷ ${inr(price)} + ${growth}% = ${pct(old - growth)} + ${growth}% = **${pct(old)}**. No shares are sold, so there is no discount and no issue cost.`,
      },
      {
        text: `**(c) Ranking**\nFrom the cheapest: debentures ${pct(kd)}, preference shares ${pct(kp)}, retained earnings ${pct(old)}, new equity ${pct(fresh)}.\n- Lenders are paid first and at a fixed rate, and their interest saves tax. So debt is cheapest.\n- Preference shareholders come after lenders, and their dividend saves no tax.\n- Equity shareholders are paid last and bear the most risk, so they ask for the most. New shares cost more than kept profit, because the company gets less than the market price.`,
      },
    ],
    guide: [
      step(1, `Net proceeds of ${inr(dNet)} for the debentures and ${inr(pNet)} for the preference shares`),
      step(1, `Tax taken off the interest, giving ${inr(kept)}, and the gap spread over ${debt.years} years`),
      step(1, `Cost of the debentures, ${pct(kd)}, on the average of net proceeds and redemption value`),
      step(1, `Cost of the preference shares, ${pct(kp)}, with no tax taken off the dividend`),
      step(1, `Cost of new equity, ${pct(fresh)}, on the net price of ${inr(got)}`),
      step(1, `Cost of retained earnings, ${pct(old)}, on the market price`),
      step(1, 'Ranking of the four, explained by risk, by the tax saved on interest and by the cost of a new issue'),
    ],
    watch: [
      'Do not take tax off the preference dividend. The tax rate is in the question for the debentures only.',
      'The dividend given is the **next** one. Do not raise it by the growth again.',
      'Retained earnings are not free. Leaving them out of the ranking, or at nil, loses the mark.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const f = (l: string, c: number) => figure(s, l, c);
  const tax = grab(s, /income tax at (\d+)%/);
  const all = (c: number, tax1: number) => {
    const count = f('Number, of ₹ 100 each', c);
    const net = 100 - (printed(s, 'Discount on issue', c)[0] ?? 0) - f('Issue cost', c);
    return { net: count * net, year: count * ((f('Yearly interest or dividend', c) * (100 - tax1)) / 100 + (f('Repaid at', c) - net) / f('Repaid after', c)) };
  };
  const [d, p] = [all(1, tax), all(2, 0)];
  const [price, next, below, cost] = [grab(s, /share is ₹ ([\d,]+)/), grab(s, /to be ₹ ([\d,]+) a share/), grab(s, /offered at ₹ ([\d,]+) below/), grab(s, /further ₹ ([\d,]+)/)];
  const g = grab(s, /grow at (\d+)%/);
  return agrees(s, { dNet: d.net, dYear: d.year, pNet: p.net, pYear: p.year, fresh: (100 * next) / (price - below - cost) + g, old: (100 * next) / price + g });
}

export const sourcesUnit = unitOf(1, 'What do four sources of funds cost?', 'Cost of debentures, preference shares, new equity and retained earnings, and a ranking with reasons', { build, verify });
