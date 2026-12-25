/** V23.d2: one scheme over three years, held with growth, payout or reinvestment, and in the direct plan. */
import type { Rng } from '@/generators/rng';
import { unitsText } from '@/generators/V/V23.shared';
import { formatRupees } from '@/engine/math/money';
import { roundTo, toDecimals } from '@/engine/math/round';
import { wholeQuestion } from '../desk';
import type { DeskSheet } from '../types';
import { grab, rupeeCheck } from '../P11/finance.kit';
import { near, patient } from '../P16/K16.kit';
import { agrees, inr, num, step, unitsFor } from './kit';

const FUNDS = ['Sampige Mutual Fund', 'Rohini Mutual Fund', 'Anjali Mutual Fund', 'Madhavi Mutual Fund', 'Ashoka Blossom Mutual Fund', 'Dhanishta Mutual Fund'] as const;
const p2 = (x: number) => toDecimals(x, 2);
const paise = (x: number) => roundTo(x, 2);
/** 7,200.00, for a column of money with paise. */
const m2 = (x: number) => formatRupees(x, { paise: true }).replace('₹ ', '');
const pc = (g: number) => `${g < 0 ? '−' : '+'}${Math.abs(g)}%`;
const times = (g: number) => toDecimals(1 + g / 100, 3).replace(/0$/, '');
/** Too near to a half for a safe rounding. */
const edgy = (x: number, dp: number) => { const v = Math.abs(x) * 10 ** dp; return Math.abs(v - Math.floor(v) - 0.5) < 0.02; };

function build(rng: Rng): DeskSheet | null {
  const fund = rng.pick(FUNDS);
  const start = rng.pick([20, 25, 40, 50]);
  const units = rng.step(4000, 12_000, 1000);
  const money = units * start;
  const g = [rng.int(10, 20), rng.int(-10, 16), rng.pick([rng.int(-14, -6), rng.int(8, 18)])] as [number, number, number];
  const d = [paise(start * rng.pick([0.06, 0.08, 0.1])), paise(start * rng.pick([0.04, 0.05, 0.06]))] as [number, number];
  const tax = rng.pick([10, 20]);
  const e = rng.pick([0.5, 0.8, 1]);
  if (Math.abs(g[1]) < 4) return null;
  const raw: number[] = [];
  const at = (x: number, k: number) => { const v = x * (1 + k / 100); raw.push(v); return paise(v); };
  const gr = [at(start, g[0]), 0, 0];
  gr[1] = at(gr[0] as number, g[1]);
  gr[2] = at(gr[1] as number, g[2]);
  const before = [at(start, g[0]), 0, 0] as [number, number, number];
  const after = [paise(before[0] - d[0]), 0] as [number, number];
  before[1] = at(after[0], g[1]);
  after[1] = paise(before[1] - d[1]);
  before[2] = at(after[1], g[2]);
  const net = (100 - tax) / 100;
  const n1 = (units * d[0] * net) / after[0];
  const u1 = units + roundTo(n1, 3);
  const n2 = (u1 * d[1] * net) / after[1];
  const u2 = roundTo(u1 + roundTo(n2, 3), 3);
  const growth = units * (gr[2] as number);
  const cash = units * (d[0] + d[1]) * net;
  const held = units * before[2];
  const again = u2 * before[2];
  const direct = money * (1 + (g[0] + e) / 100) * (1 + (g[1] + e) / 100) * (1 + (g[2] + e) / 100);
  if (raw.some((x) => edgy(x, 2)) || edgy(n1, 3) || edgy(n2, 3) || edgy(again, 0) || edgy(direct, 0) || [growth, cash, held].some((x) => Math.abs(x - Math.round(x)) > 1e-6)) return null;
  const v = { growth: near(growth), cash: near(cash), payout: near(held + cash), again: near(again), gap: near(direct) - near(growth) };
  const lead = v.growth > v.payout;
  /** What the money paid out would have earned in the scheme until the end, tax left aside. */
  const missed = growth - held - units * (d[0] + d[1]);
  if (Math.abs(missed) < 0.05 * units) return null;
  if (Math.abs(v.growth - v.payout) < 0.004 * v.growth || v.growth <= v.again || v.gap < 1000) return null;
  const need = near((units * d[1] * net) / 1000) * 1000;
  return {
    prompt: {
      text: `A flexible equity scheme of ${fund} offered three options on 1 April 2023, all at a NAV of ₹ ${start}: growth, payout and reinvestment. Three investors chose one option each and got ${unitsText(units, 0)} units each for ${inr(money)}. All three are in the regular plan.\n\nThe table shows by how much the assets of the regular plan grew in each year, after expenses, and what the payout and reinvestment options distributed at the end of the year. The scheme holds back ${tax}% of each distribution as tax. No other tax is to be reckoned with. The investor with the payout option keeps the money at home without interest.\n\nIn each year the direct plan of the scheme has grown by ${e} percentage point${e === 1 ? '' : 's'} more than the regular plan.\n\n(a) Follow the NAV of the growth option and that of the payout option to 31 March 2026.\n(b) What does each of the three investors have on that day?\n(c) What would the growth investor have had with the same money in the direct plan?\n(d) A fourth investor will need about ${inr(need)} each year and thinks of the payout option. A fifth will need nothing for ten years. Advise both, and say what the figures of (b) do not prove.`,
      tables: [{ head: ['Year to 31 March', 'Growth of the assets', 'Distribution a unit'], rows: ['2024', '2025', '2026'].map((y, i) => [y, pc(g[i as 0]), i < 2 ? `₹ ${p2(d[i as 0])}` : 'none']) }],
    },
    conventions: ['A distribution is made at the end of the year, after the growth of that year. Round each NAV to paise, units to three decimals and other amounts to the nearest rupee. For the direct plan, work with the yearly rates and round only the result.'],
    checkpoints: [
      rupeeCheck('growth', 'Worth of the growth option on 31 March 2026', v.growth, 'The number of units stays the same. Only the NAV moves.', undefined, Math.max(1, near(units * 0.02))),
      rupeeCheck('cash', 'Money received with the payout option, after tax', v.cash, 'Two distributions on the same number of units, less the tax held back.'),
      rupeeCheck('payout', 'Units and money of the payout option together', v.payout, 'Take each distribution off the NAV before the next year’s growth.', (o) => held + (o.cash ?? 0), Math.max(1, near(units * 0.02))),
      rupeeCheck('again', 'Worth of the reinvestment option', v.again, 'New units are given at the NAV after the distribution, for the money left after tax. In the second year the new units get a distribution too.', undefined, Math.max(1, near(units * 0.02))),
      rupeeCheck('gap', 'What the direct plan would have brought more than the growth option in the regular plan', v.gap, 'Raise each yearly rate by the difference in costs.', (o) => near(direct) - (o.growth ?? 0), Math.max(1, near(Math.min(units * 0.02, v.gap * 0.009)))),
    ],
    answer: [
      {
        text: '**(a) The two NAVs**',
        tables: [
          { caption: 'NAV (₹)', head: ['Year to 31 March', 'Growth option', 'Payout: before', 'Distribution', 'Payout: after'], rows: [0, 1, 2].map((i) => [String(2024 + i), p2(gr[i] as number), p2(before[i as 0]), i < 2 ? p2(d[i as 0]) : 'none', p2(i < 2 ? after[i as 0] : before[2])]) },
        ],
      },
      { text: `Each NAV is that of the year before × (1 + the rate, or 1 − the rate in a year of loss): for the growth option ₹ ${p2(start)} × ${times(g[0])} = ₹ ${p2(gr[0] as number)}, and so on. The payout and the reinvestment option have the same NAV, as both distribute the same sum a unit.` },
      {
        text: '**(b) The three investors on 31 March 2026**',
        tables: [
          { caption: 'Units of the reinvestment option', head: ['31 March', 'Money after tax (₹)', 'NAV (₹)', 'New units', 'All units'], rows: [['2024', m2(units * d[0] * net), p2(after[0]), unitsText(n1), unitsText(u1)], ['2025', m2(u1 * d[1] * net), p2(after[1]), unitsText(n2), unitsText(u2)]] },
          { caption: 'Worth (₹)', head: ['Particulars', 'Growth', 'Payout', 'Reinvestment'], rows: [['Units × NAV', num(v.growth), num(near(held)), num(v.again)], ['Money received', 'Nil', num(v.cash), 'Nil'], ['**Together**', `**${num(v.growth)}**`, `**${num(v.payout)}**`, `**${num(v.again)}**`]] },
        ],
      },
      { text: `Growth and reinvestment differ only by the tax held back at each distribution and by what this money would have earned: ${inr(v.growth - v.again)}. ${!lead ? 'The payout investor is ahead, only because the money at home was spared a year of loss.' : missed > 0 ? 'The payout investor is behind, as the money at home had no part in the later growth, and tax was paid early.' : 'The payout investor is behind only because of the tax. The money at home was spared a loss, but this was less than the tax held back.'}` },
      { text: `**(c) The direct plan**\n${inr(money)} × ${times(g[0] + e)} × ${times(g[1] + e)} × ${times(g[2] + e)} = ${inr(near(direct))}. This is **${inr(v.gap)}** more than the growth option of the regular plan, with the same portfolio. The difference is the cost of the distributor and the return on it.` },
      {
        text: [
          '**(d) Advice**',
          `1. **The investor who needs about ${inr(need)} a year** should not count on payouts. In this case nothing was distributed in the third year. A growth option with a systematic withdrawal plan gives a fixed sum on fixed dates. Units shrink with it, faster in a bad year.`,
          '2. **The investor who needs nothing for ten years** is served better by the growth option. No tax falls due on the way, and all the money stays at work. If no advice is wanted from a distributor, the direct plan is the cheaper way to the same portfolio.',
          `3. **What (b) does not prove:** ${lead ? `growth is not ahead in every period. ${missed > 0 ? 'Had the last year brought a heavy loss, the money taken out earlier would have been spared it.' : 'With a lower tax or a deeper loss in the last year, the payout investor would have been ahead.'}` : 'that payouts are better. The payout investor was lucky that the last year brought a loss. In a good last year the money at home would have missed the gain.'} A payout itself adds nothing. It takes the NAV down by the same sum.`,
        ].join('\n'),
      },
    ],
    guide: [
      step(1, `NAV of the growth option over the three years, ₹ ${p2(gr[2] as number)} at the end`),
      step(1, `NAV of the payout option with each distribution taken off, ₹ ${p2(before[2])} at the end`),
      step(0.5, `Growth investor: ${inr(v.growth)}`),
      step(1, `Payout investor: ${inr(v.cash)} of money and ${inr(v.payout)} in all`),
      step(1, `Reinvestment: new units at the lower NAV from the money after tax, ${inr(v.again)} at the end`),
      step(1, `Direct plan with the higher yearly rates: ${inr(v.gap)} more`),
      step(1, 'Advice to both investors, with a reason from the case'),
      step(0.5, 'What the figures of one period do not prove'),
    ],
    watch: [
      'The distribution leaves the pool. The next year’s growth starts from the lower NAV.',
      'New units are bought at the NAV after the distribution.',
      'In the second year the reinvestment investor gets the distribution on the new units as well.',
      'Compare units and money together. Units alone make the payout option look poorer than it is.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const rows = s.prompt.tables?.[0]?.rows ?? [];
  const rate = (r: string[]) => (r[1]?.startsWith('−') ? -1 : 1) * Number((r[1] ?? '').replace(/[^\d.]/g, ''));
  const [start, units, tax, e] = [grab(s, /NAV of ₹ (\d+): growth/), grab(s, /got ([\d,]+) units/), grab(s, /holds back (\d+)% of/), grab(s, /grown by ([\d.]+) percentage/)];
  const keep = 1 - tax / 100;
  let [grow, pay, more, cash, factor] = [start, start, units, 0, 1];
  for (const r of rows) {
    const k = rate(r);
    grow = roundTo(grow * (1 + k / 100), 2);
    pay = roundTo(pay * (1 + k / 100), 2);
    factor *= 1 + (k + e) / 100;
    const paid = Number(/₹ ([\d.]+)/.exec(r[2] ?? '')?.[1] ?? 0);
    if (paid > 0) {
      pay = roundTo(pay - paid, 2);
      cash += units * paid * keep;
      more += roundTo((more * paid * keep) / pay, 3);
    }
  }
  const growth = near(units * grow);
  const text = s.answer.map((a) => a.text).join('\n');
  return text.includes('is behind') === growth > units * pay + cash && agrees(s, { growth, cash: near(cash), payout: near(units * pay + cash), again: near(more * pay), gap: near(units * start * factor) - growth });
}

export const optionsUnit = wholeQuestion(unitsFor('V23')(2, 'One scheme, three options, two plans', 'NAVs of the growth and payout options over three years, what three investors end up with, the direct plan beside them, and advice for two others', { build: patient(build, 6000), verify }));
