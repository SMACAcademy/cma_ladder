/** V23.d1: a plan that pays in on four dates, one payment beside it, then a plan that takes money out. */
import type { Rng } from '@/generators/rng';
import { unitsText } from '@/generators/V/V23.shared';
import { toDecimals } from '@/engine/math/round';
import type { DeskSheet } from '../types';
import { grab, rupeeCheck, unitCheck } from '../P11/finance.kit';
import { patient } from '../P16/K16.kit';
import { agrees, clean, inr, num, step, unitsFor } from './kit';

const PRICES = [20, 24, 25, 30, 32, 40, 48, 50, 60] as const;
const PEOPLE = [
  { who: 'A physiotherapist', other: 'A colleague' }, { who: 'A bus driver', other: 'A cousin' }, { who: 'A school librarian', other: 'A neighbour' },
  { who: 'A tailor', other: 'A brother' }, { who: 'A lab assistant', other: 'A sister' }, { who: 'A choir leader', other: 'A friend' },
] as const;
const IN = ['1 April 2025', '1 July 2025', '1 October 2025', '1 January 2026'] as const;
const OUT = ['30 April 2026', '31 May 2026', '30 June 2026'] as const;
const sum = (xs: readonly number[]) => xs.reduce((a, b) => a + b, 0);

function build(rng: Rng): DeskSheet | null {
  const p = rng.pick(PEOPLE);
  const s = rng.pick([12_000, 24_000, 36_000]);
  const navs = [0, 1, 2, 3].map(() => rng.pick(PRICES));
  const now = rng.pick([24, 25, 30, 32, 40, 48, 50, 60]);
  const outs = [0, 1, 2].map(() => rng.pick(PRICES));
  const all = [...navs, now, ...outs];
  if (new Set(navs).size < 3 || new Set(outs).size < 2 || Math.max(...all) > 2.1 * Math.min(...all)) return null;
  if ([now, ...outs].some((x, i) => i > 0 && Math.max(x, all[3 + i] as number) > 1.35 * Math.min(x, all[3 + i] as number))) return null;
  const units = navs.map((x) => s / x);
  const have = sum(units);
  const lump = (4 * s) / (navs[0] as number);
  const [plan, once] = [have * now, lump * now];
  const w = rng.pick([6000, 12_000]);
  const gone = outs.map((x) => w / x);
  const left = have - sum(gone);
  const last = outs[2] as number;
  if (!clean(...units, lump, plan, once, ...gone, left, left * last) || left < 0.3 * have || Math.abs(plan - once) < 0.03 * once) return null;
  const mean = sum(navs) / 4;
  const cost = (4 * s) / have;
  const wins = plan > once;
  const inLoss = plan < 4 * s;
  if (!inLoss && rng.bool(0.4)) return null;
  const c2 = (x: number) => `₹ ${toDecimals(x, 2)}`;
  return {
    prompt: {
      text: `${p.who} has put ${inr(s)} into an equity scheme on each of four dates. ${p.other} paid ${inr(4 * s)} into the same scheme at once, on 1 April 2025. On 1 April 2026 the NAV is ₹ ${now}.\n\nThe seller had said: “With a systematic investment plan you cannot lose, as your average cost lies below the average price.”\n\n(a) Find the units and the average cost of a unit under the plan. Compare the worth of both holdings on 1 April 2026.\n(b) From April 2026 on, the first investor takes out ${inr(w)} at the end of each month through a systematic withdrawal plan. How many units are left after three months, and what are they worth on that day?\n(c) What do you say to the seller’s sentence? Use the figures.`,
      tables: [
        { caption: 'Money paid in', head: ['Date', 'NAV'], rows: IN.map((d, i) => [d, `₹ ${navs[i]}`]) },
        { caption: 'Money taken out', head: ['Date', 'NAV'], rows: OUT.map((d, i) => [d, `₹ ${outs[i]}`]) },
      ],
    },
    conventions: ['Units are bought and redeemed at the NAV of the day, with no load, tax or other charge. Round the average cost to paise.'],
    checkpoints: [
      unitCheck('units', 'Units bought through the investment plan', have, 'Divide the instalment by the NAV of each date, and add up.'),
      rupeeCheck('plan', 'Worth of the plan on 1 April 2026', plan, 'All units are worth the NAV of this day.', (o) => (o.units ?? 0) * now),
      rupeeCheck('once', 'Worth of the single payment on 1 April 2026', once, 'All its units were bought at the first NAV.'),
      unitCheck('left', 'Units left after three withdrawals', left, 'More units have to go when the NAV is low.', (o) => (o.units ?? 0) - sum(gone)),
      rupeeCheck('rest', 'Worth of the units left on 30 June 2026', left * last, 'Take the NAV of the last withdrawal.', (o) => (o.left ?? 0) * last),
    ],
    answer: [
      {
        text: '**(a) Units and worth**',
        tables: [{ head: ['Date', 'NAV (₹)', 'Money paid in (₹)', 'Units'], rows: [...IN.map((d, i) => [d, String(navs[i]), num(s), unitsText(units[i] as number, 0)]), ['**Total**', '', `**${num(4 * s)}**`, `**${unitsText(have, 0)}**`]] }],
      },
      { text: `Average cost of a unit: ${num(4 * s)} ÷ ${unitsText(have, 0)} = **${c2(cost)}**. The average NAV of the four dates is ${c2(mean)}.\n- Plan: ${unitsText(have, 0)} × ₹ ${now} = **${inr(plan)}**\n- Single payment: ${num(4 * s)} ÷ ${navs[0]} = ${unitsText(lump, 0)} units, × ₹ ${now} = **${inr(once)}**\n\nThe plan is ${inr(Math.abs(plan - once))} ${wins ? 'ahead' : 'behind'}. ${wins ? 'After the first date it bought units more cheaply on the whole.' : 'After the first date the units cost more on the whole.'}` },
      {
        text: '**(b) Withdrawals**',
        tables: [{ head: ['Date', 'NAV (₹)', 'Units redeemed', 'Units left'], rows: OUT.map((d, i) => [d, String(outs[i]), unitsText(gone[i] as number, 0), unitsText(have - sum(gone.slice(0, i + 1)), 0)]) }],
      },
      { text: `Left: **${unitsText(left, 0)} units**, worth ${unitsText(left, 0)} × ₹ ${last} = **${inr(left * last)}**.` },
      {
        text: [
          '**(c) The seller’s sentence**',
          `1. **The first half is wrong.** ${inLoss ? `The average cost is ${c2(cost)}, but the NAV is only ₹ ${now}. The holding has lost ${inr(4 * s - plan)}.` : `The holding has gained ${inr(plan - 4 * s)} here, but only because the NAV of ₹ ${now} lies above the average cost of ${c2(cost)}. Had the NAV fallen below it, there would be a loss.`}`,
          `2. **The second half is right, but proves nothing.** The average cost of ${c2(cost)} is below the average NAV of ${c2(mean)}, as the same sum buys more units on cheap days. What counts for a gain is the NAV on the day of sale.`,
          `3. **The plan need not beat a single payment.** ${wins ? 'It did here. With a NAV that rises from the first date on, it would not.' : 'It did not here.'} Its use is that it saves regularly and does not hang on one day.`,
        ].join('\n'),
      },
    ],
    guide: [
      step(1, `Units of the four dates: ${unitsText(have, 0)}`),
      step(1, `Average cost ${c2(cost)} from money and units, and not from the NAVs`),
      step(1, `Worth of both holdings: ${inr(plan)} and ${inr(once)}`),
      step(1, `Units redeemed on the three dates, ${unitsText(left, 0)} left`),
      step(1, `Worth of the units left: ${inr(left * last)}`),
      step(1, 'Reply: a cost below the average NAV does not shut out a loss'),
      step(1, 'Reply: the comparison with a single payment depends on the prices, shown with the figures'),
    ],
    watch: [
      'The average cost is money divided by units. The plain average of the NAVs is something else.',
      'Every unit is worth the NAV of today, whatever it has cost.',
      'A withdrawal plan redeems units. When the NAV is low, the holding shrinks faster.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const n = (x: string | undefined) => Number((x ?? '').replace(/[^\d.]/g, ''));
  const [paid, out] = [0, 1].map((t) => (s.prompt.tables?.[t]?.rows ?? []).map((r) => n(r[1]))) as [number[], number[]];
  const [each, all, now, w] = [grab(s, /put ₹ ([\d,]+) into/), grab(s, /paid ₹ ([\d,]+) into/), grab(s, /NAV is ₹ (\d+)\./), grab(s, /takes out ₹ ([\d,]+) at/)];
  let units = 0;
  for (const x of paid) units += each / x;
  let left = units;
  for (const x of out) left -= w / x;
  const plan = units * now;
  const said = s.answer.map((a) => a.text).join('\n');
  return said.includes('has lost') === plan < all && agrees(s, { units, plan, once: (all / (paid[0] ?? NaN)) * now, left, rest: left * (out[2] ?? NaN) });
}

export const plansUnit = unitsFor('V23')(1, 'Money in by a plan, money out by a plan', 'Units and average cost of an investment plan, a single payment beside it, a withdrawal plan, and an answer to a seller', { build: patient(build, 3000), verify });
