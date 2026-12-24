/** F14.d3: reading two years of a cash flow statement: free cash flow, cash ratios, how a gap was met, and the quality of profit. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { agrees, figure, given, inr, num, percentCheck, pickFirm, rupeeCheck, statement, step, unitsFor } from './F10.kit';

function build(rng: Rng): DeskSheet | null {
  const firm = pickFirm(rng);
  const t = 10_000;
  const stock = rng.bool();
  // Each year: profit, operating cash as a whole percentage of it and of current liabilities.
  const p0 = 100_000 * rng.int(8, 14);
  const p1 = p0 + 100_000 * rng.int(2, 5);
  const [q0, q1] = [rng.pick([110, 115, 120, 125]), rng.pick([40, 45, 50, 55, 60])];
  const [c0, c1] = [(p0 * q0) / 100, (p1 * q1) / 100];
  const l0 = 50;
  const fits = [20, 25, 30].filter((x) => Number.isInteger((c1 * 100) / x) && (c1 * 100) / x > (c0 * 100) / l0);
  if (fits.length === 0) return null;
  const l1 = rng.pick(fits);
  const [owed0, owed1] = [(c0 * 100) / l0, (c1 * 100) / l1];
  const [plant0, sale0, sale1, f1] = [t * rng.int(20, 40), t * rng.int(1, 5), t * rng.int(1, 5), t * rng.int(4, 15)];
  const [plant1, f0] = [c1 + sale1 - f1, c0 - (plant0 - sale0)];
  const [i0, i1, d0, d1, r0, r1] = [t * rng.int(5, 9), t * rng.int(6, 12), t * rng.int(12, 25), t * rng.int(20, 32), t * rng.int(5, 12), t * rng.int(5, 12)];
  const need = i1 + d1 + r1 - f1;
  if (need < 100_000) return null;
  const loan1 = t * rng.int(5, need / t - 3);
  const fall = need - loan1;
  // The chairman speaks of a higher dividend and of more spending on plant, so both must have risen.
  if (plant1 <= plant0 || d1 <= d0 || f0 < i0 + d0 + r0 + 20_000 || !Number.isInteger(owed0) || !Number.isInteger(owed1) || owed1 <= owed0) return null;
  const heads = ['2026-27', '2025-26'];
  const cause = stock ? 'stock' : 'debtors';
  const b0 = t * rng.int(30, 45);
  const grown = b0 + 5000 * Math.round((p1 - c1) / 5000) + t * rng.int(5, 12);

  return {
    prompt: {
      text: `The chairman of ${firm} says: “Profit has never been higher, we have raised the dividend, and we have spent on new plant. It was our best year.” Figures from the last two cash flow statements and balance sheets are given.\n\n(a) Find the free cash flow of each year.\n(b) For 2026-27, find operating cash as a percentage of profit after tax and of current liabilities.\n(c) How much more than its free cash flow did the company pay out in 2026-27, and how was the gap met?\n(d) Reply to the chairman in four or five lines.`,
      tables: [given('Figures of two years, in rupees', heads, [
        ['Profit after tax', p1, p0], ['Net cash from operating activities', c1, c0], ['Paid for plant', plant1, plant0], ['Received for old plant', sale1, sale0], ['Interest paid', i1, i0], ['Dividend paid', d1, d0], ['Long-term loans repaid', r1, r0], ['New long-term loan', loan1, 0], [`Closing ${cause}`, grown, b0], ['Closing current liabilities', owed1, owed0],
      ])],
    },
    conventions: ['Free cash flow is net operating cash less net spending on plant. Operating cash is after tax and before interest, which AS 3 puts under financing here.', 'Use closing current liabilities.'],
    checkpoints: [
      rupeeCheck('old', 'Free cash flow of 2025-26', f0, 'Operating cash less what plant cost after the sale of old plant.'),
      rupeeCheck('now', 'Free cash flow of 2026-27', f1, 'Operating cash less what plant cost after the sale of old plant.'),
      percentCheck('quality', 'Operating cash as a percentage of profit after tax, 2026-27', q1, 'Put the cash over the profit.'),
      percentCheck('dues', 'Operating cash as a percentage of current liabilities, 2026-27', l1, 'Put the cash over the closing current liabilities.'),
      rupeeCheck('need', 'Payments above the free cash flow, 2026-27', need, 'Interest, dividend and loans repaid are paid out of free cash flow.', (o) => i1 + d1 + r1 - (o.now ?? 0)),
      rupeeCheck('fall', 'Fall in the cash balance, 2026-27', fall, 'The new loan met only a part of the gap.', (o) => (o.need ?? 0) - loan1),
    ],
    answer: [
      { text: '**(a) and (c) Free cash flow, and what was paid out of it**', tables: [statement('Where the cash went', heads.map((h) => `${h} (₹)`), [
        ['Net cash from operating activities', c1, c0], ['Less: Net spending on plant', -(plant1 - sale1), -(plant0 - sale0)], ['**Free cash flow**', f1, f0],
        ['Less: Interest paid', -i1, -i0], ['Less: Dividend paid', -d1, -d0], ['Less: Loans repaid', -r1, -r0], ['**Left over, or short**', -need, f0 - i0 - d0 - r0], ['New long-term loan', loan1, 0], ['**Change in the cash balance**', -fall, f0 - i0 - d0 - r0],
      ])] },
      { text: `**(b) Cash ratios of 2026-27**\nOperating cash ÷ profit after tax = ${num(c1)} ÷ ${num(p1)} = **${q1}%**. The year before it was ${q0}%.\nOperating cash ÷ current liabilities = ${num(c1)} ÷ ${num(owed1)} = **${l1}%**. The year before it was ${l0}%.` },
      { text: `**(c) The gap**\nPayments of ${inr(i1 + d1 + r1)} were ${inr(need)} above the free cash flow. A new loan met ${inr(loan1)}, and the cash balance fell by ${inr(fall)}.` },
      { text: `**(d) Reply to the chairman**\nProfit rose by ${inr(p1 - p0)}, but operating cash fell by ${inr(c0 - c1)}. Closing ${cause} rose from ${inr(b0)} to ${inr(grown)}, so much of the profit is ${stock ? 'lying in goods that are not yet sold' : 'still owed by customers'}. The company could not pay for its dividend from its own cash. It borrowed, and it used up part of its balance.\nThe year’s cash now covers only ${l1}% of what falls due soon. That cannot go on for long.\n**Caution.** One year does not make a trend. ${stock ? 'The stock may have been built up for a large order' : 'A large sale late in March may have been paid in April'}, and the new plant may bring in cash later. ${stock ? 'Look at the age of the stock and the orders in hand' : 'Look at the age of the debts and at what came in after the year end'} before judging.` },
    ],
    guide: [
      step(1, `Free cash flow of ${inr(f0)} in 2025-26`),
      step(1, `Free cash flow of ${inr(f1)} in 2026-27`),
      step(1, `Both ratios: ${q1}% and ${l1}%`),
      step(1, `Gap of ${inr(need)} after interest, dividend and repayment`),
      step(1, `Gap met by a loan of ${inr(loan1)} and a fall in cash of ${inr(fall)}`),
      step(1, `Reply: profit up, cash down, and the rise in ${cause} named as the cause`),
      step(0.5, 'Reply: the dividend was not covered by the cash of the business'),
      step(0.5, 'A sensible caution, such as one year being too short to judge'),
    ],
    watch: [
      'The dividend is not part of free cash flow. It is paid out of it.',
      'Money from the sale of old plant lowers the net spending on plant.',
      'Do not stop at “cash fell”. Say what the profit turned into, and which figure shows it.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const f = (l: string, c = 1) => figure(s, l, c);
  const free = (c: number) => f('Net cash from operating activities', c) + f('Received for old plant', c) - f('Paid for plant', c);
  const need = f('Interest paid') + f('Dividend paid') + f('Long-term loans repaid') - free(1);
  const cash = f('Net cash from operating activities');
  const r = (n: number) => Math.round(n * 1e6) / 1e6;
  return agrees(s, { old: free(2), now: free(1), quality: r((100 * cash) / f('Profit after tax')), dues: r((100 * cash) / f('Closing current liabilities')), need, fall: need - f('New long-term loan') });
}

export const readingUnit = unitsFor('F14')(3, 'A record profit and a thin purse', 'Free cash flow of two years, two cash ratios, how a gap was met, and a reply to the chairman', { build, verify });
