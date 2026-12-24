/** F19.d2: two rival machines on which payback, the accounting rate and net present value need not agree. */
import { toDecimals } from '@/engine/math/round';
import { annuityFactor, payback, pvFactors } from '@/engine/finance/investment';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { at, byYear, closing, dot, factorText, grab, plainCheck, rupeeCheck, sum, yearColumn } from './finance.kit';
import { agrees, clean, inr, num, pickFirm, step, unitsFor } from './kit';

const pct = (x: number): string => `${toDecimals(x, 2)}%`;

/** Yearly cash of A and its payback in months, for costs that five and six years of depreciation divide evenly. */
const LEVEL: readonly (readonly [level: number, months: number])[] = [18, 20, 21, 24, 25, 27, 28, 30, 32, 33, 35, 36]
  .flatMap((x) => [28, 30, 32, 33, 34, 36, 38, 39, 40].map((m) => [x * 10_000, m] as const))
  .filter(([level, m]) => (level * m) % 720_000 === 0);

function build(rng: Rng): DeskSheet | null {
  const firm = pickFirm(rng);
  const k = rng.pick([10, 12, 14, 15]);
  const [level, months] = rng.pick(LEVEL);
  const cost = (level * months) / 12;
  const f = pvFactors(k, 6, 3);
  const a5 = annuityFactor(k, 5, 3);
  const dep = cost / 5;
  const start = Math.round((cost * rng.pick([0.12, 0.15, 0.18, 0.21])) / 10_000) * 10_000;
  const gap = Math.round((cost * rng.pick([0.06, 0.08, 0.1])) / 10_000) * 10_000;
  const slow = [0, 1, 2, 3, 3, 3].map((x, i) => start + x * gap - (i === 4 ? rng.step(10_000, 40_000, 10_000) : 0));
  // The last year is trimmed so that the average is a round figure.
  slow[5] = at(slow, 5) - (sum(slow) % 60_000);
  const depB = cost / 6;
  const slowYears = payback(cost, slow);
  if (slowYears === null || slowYears > 5.8 || slowYears * 12 < months + 2 || new Set(slow).size < 5) return null;
  const npvA = level * a5 - cost;
  const pvB = dot(slow, f);
  const npvB = pvB - cost;
  const [meanA, meanB] = [level - dep, sum(slow) / 6 - depB];
  if (!clean(npvA, npvB, meanA, meanB) || npvA < 20_000 || npvB < 20_000 || Math.abs(npvA - npvB) < 15_000 || meanA < 20_000 || meanB < 20_000) return null;
  const [rateA, rateB] = [(meanA / (cost / 2)) * 100, (meanB / (cost / 2)) * 100];
  if (Math.abs(rateA - rateB) < 1 || rateA > 60 || rateB > 60) return null;
  const full = Math.floor(slowYears);
  const running = slow.map((_, i) => sum(slow.slice(0, i + 1)));
  const [better, other] = npvB > npvA ? ['B', 'A'] : ['A', 'B'];
  const rateBest = rateA > rateB ? 'A' : 'B';
  const agree = better === 'A' && rateBest === 'A';

  return {
    prompt: {
      text: `${firm} needs one machine and has two offers. Each costs ${inr(cost)} and has no value at the end. Machine A lasts 5 years and brings in ${inr(level)} a year. Machine B lasts 6 years, and its cash flows are in the table. All cash flows are after tax. The cost of capital is ${k}%, and at that rate the annuity factor for 5 years is ${factorText(a5)}.\n\n(a) Find the payback period of each machine.\n(b) Find the accounting rate of return of each, on the average investment.\n(c) Find the net present value of each.\n(d) Which machine does each measure favour? What do you advise?`,
      tables: [byYear([['Cash flow of B (₹)', slow], [`Factor at ${k}%`, f.map((x) => factorText(x))]])],
    },
    conventions: ['Depreciation is by equal amounts over the life of each machine.', 'For payback, cash comes in evenly within a year. For net present value, it comes at the end of the year.', 'The machine will not be needed again after its life, so the lives need no further adjustment.'],
    checkpoints: [
      plainCheck('months', 'Payback of machine A, in months', months, 'Outlay ÷ yearly cash gives years. Turn them into months.'),
      rupeeCheck('meanB', 'Average yearly profit of B', meanB, 'Average the six cash flows. The cost of B is written off over six years.'),
      rupeeCheck('npvA', 'Net present value of A', npvA, 'Equal flows take the annuity factor.'),
      rupeeCheck('pvB', 'Present value of the cash flows of B', pvB, 'Each flow × the factor of its own year.'),
      rupeeCheck('npvB', 'Net present value of B', npvB, 'Take off the outlay.', (o) => (o.pvB ?? 0) - cost),
      rupeeCheck('extra', 'By how much the better machine is ahead in net present value', Math.abs(npvA - npvB), 'Compare the two net present values.', (o) => Math.abs((o.npvA ?? 0) - (o.npvB ?? 0))),
    ],
    answer: [
      { text: `**(a) Payback**\nMachine A: ${inr(cost)} ÷ ${inr(level)} = ${toDecimals(months / 12, 2)} years, or **${months} months**.\nMachine B: after ${full} years, ${inr(at(running, full - 1))} is back and ${inr(cost - at(running, full - 1))} is missing. Year ${full + 1} brings ${inr(at(slow, full))}. So payback is **${toDecimals(slowYears, 2)} years**.` },
      { text: `**(b) Accounting rate of return**\nThe average investment is ${inr(cost)} ÷ 2 = ${inr(cost / 2)} for both.\nMachine A: ${inr(level)} − depreciation of ${inr(dep)} = ${inr(meanA)}, which is **${pct(rateA)}**.\nMachine B: ${inr(sum(slow))} ÷ 6 = ${inr(sum(slow) / 6)}, less depreciation of ${inr(depB)} = ${inr(meanB)}, which is **${pct(rateB)}**.` },
      { text: `**(c) Net present value**\nMachine A: ${inr(level)} × ${factorText(a5)} − ${inr(cost)} = **${inr(npvA)}**.\nMachine B:`, tables: [
        closing(byYear([['Cash flow (₹)', slow], [`Factor at ${k}%`, f.map((x) => factorText(x))], ['Present value (₹)', slow.map((x, i) => x * at(f, i))]]), ['**Total**', '', '', `**${num(pvB)}**`], ['Less: Outlay', '', '', num(cost)], ['**NPV**', '', '', `**${num(npvB)}**`]),
      ] },
      { text: `**(d) Advice**\n- Payback favours A, which recovers its cost sooner.\n- The accounting rate favours ${rateBest}.\n- Net present value favours ${better}.\n${agree ? 'All three point to A.' : 'The measures do not agree.'} The firm should take **machine ${better}**. It adds ${inr(Math.abs(npvA - npvB))} more than ${other} in today’s money. Net present value counts every cash flow and its timing. Payback stops when the cost is recovered, and the accounting rate averages the years.${better === 'B' ? ' If cash will be short in the first years, the slower recovery of B should be planned for.' : ''}` },
    ],
    guide: [
      step(1, `Payback of A, ${months} months`),
      step(1, `Payback of B, ${toDecimals(slowYears, 2)} years, from running totals`),
      step(1, 'Average profits after depreciation over the right lives'),
      step(1, `Rates of ${pct(rateA)} and ${pct(rateB)} on the average investment`),
      step(1, 'Both net present values'),
      step(1, 'What each measure favours'),
      step(1, `Advice to take ${better}, resting on net present value, with the reason`),
    ],
    watch: [
      'The two machines have different lives, so their yearly depreciation differs.',
      'Do not average the flows of B to find its payback. They start low.',
      'With no end value, the average investment is half the cost. Say which base you use.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const g = (re: RegExp) => grab(s, re);
  const [cost, level, a] = [g(/Each costs ₹ ([\d,]+)/), g(/brings in ₹ ([\d,]+) a year/), g(/5 years is (\d\.\d+)/)];
  const [b, f] = [yearColumn(s, 'Cash flow of B'), yearColumn(s, 'Factor')];
  const pvB = b.reduce((v, x, i) => v + x * at(f, i), 0);
  return agrees(s, { months: (cost / level) * 12, meanB: (sum(b) - cost) / 6, npvA: level * a - cost, pvB, npvB: pvB - cost, extra: Math.abs(level * a - pvB) });
}

export const rivalsUnit = unitsFor('F19')(2, 'Two machines, three measures', 'Payback, accounting rate of return and NPV of two rivals, and which one to take', { build, verify });
