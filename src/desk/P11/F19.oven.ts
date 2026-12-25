/** F19.d1: one project by payback, cash after payback, and the accounting rate of return on both bases. */
import { toDecimals } from '@/engine/math/round';
import { averageInvestment, payback, straightLine } from '@/engine/finance/investment';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { at, byYear, closing, grab, rupeeCheck, sum, yearColumn } from './finance.kit';
import { agrees, clean, inr, num, pickFirm, step, unitsFor } from './kit';

const ASSETS = ['a delivery fleet', 'a cold room', 'a dyeing machine', 'an X-ray unit', 'a set of game machines', 'a rice mill'] as const;
const pct = (x: number): string => `${toDecimals(x, 2)}%`;

function build(rng: Rng): DeskSheet | null {
  const firm = pickFirm(rng);
  const asset = rng.pick(ASSETS);
  const tax = rng.pick([25, 30, 40]);
  const dep = rng.step(100_000, 220_000, 10_000);
  const scrap = rng.step(60_000, 180_000, 20_000);
  const cost = dep * 5 + scrap;
  const wc = rng.step(60_000, 160_000, 20_000);
  const cash = Array.from({ length: 5 }, () => rng.step(200_000, 560_000, 20_000));
  const profits = cash.map((x) => ((x - dep) * (100 - tax)) / 100);
  const flows = profits.map((x) => x + dep);
  const outlay = cost + wc;
  const years = payback(outlay, flows);
  if (years === null || years < 2.05 || years > 4.4 || new Set(cash).size < 5 || cash.some((x) => x - dep < 20_000)) return null;
  const full = Math.floor(years);
  const running = flows.map((_, i) => sum(flows.slice(0, i + 1)));
  const before = at(running, full - 1);
  const [mean, base] = [sum(profits) / 5, averageInvestment(cost, scrap, wc)];
  const after = sum(flows) + scrap + wc - outlay;
  if (!clean(mean, base, after, before, ...flows) || outlay - before < 10_000) return null;
  const [first, average] = [(mean / outlay) * 100, (mean / base) * 100];
  const limit = rng.pick([3, 4]);
  const target = rng.pick([15, 20, 25]);
  if (Math.abs(years - limit) < 0.1 || Math.abs(average - target) < 0.5) return null;
  const [inTime, enough] = [years <= limit, average >= target];

  return {
    prompt: {
      text: `${firm} is thinking of buying ${asset} for ${inr(cost)}. Working capital of ${inr(wc)} is also needed at the start. After 5 years, the assets will be sold for ${inr(scrap)} and the working capital recovered in full. The table shows the cash profits, before depreciation and tax. The tax rate is ${tax}%.\n\nThe firm accepts projects that recover the whole outlay within ${limit} years and earn an accounting rate of return of at least ${target}% after tax on the average investment.\n\n(a) Find the profit after tax and the cash flow of each year.\n(b) Find the payback period, and the cash that comes in after it.\n(c) Find the accounting rate of return on the initial and on the average investment.\n(d) Does the project pass the two tests? What do they leave out?`,
      tables: [byYear([['Cash profit (₹)', cash]])],
    },
    conventions: ['Depreciation is by equal amounts, down to the sale price, in the books and for tax.', 'Within a year, cash comes in evenly. Tax is paid in the same year.', 'The outlay to be recovered includes the working capital. Give years and rates to two decimals.'],
    checkpoints: [
      rupeeCheck('dep', 'Depreciation of one year', dep, 'Only the part of the cost that is lost over the 5 years is written off.'),
      rupeeCheck('flow1', 'Cash flow after tax of year 1', at(flows, 0), 'Tax is charged after depreciation, but depreciation is not a payment.', (o) => (at(cash, 0) * (100 - tax) + (o.dep ?? 0) * tax) / 100),
      rupeeCheck('before', 'Cash recovered by the end of the last full year of the payback', before, 'Add up the cash flows, and stop before the total passes the outlay.'),
      rupeeCheck('after', 'Cash that comes in after payback', after, 'Take the outlay off everything that comes in, with the flows of the last day.'),
      rupeeCheck('mean', 'Average yearly profit after tax', mean, 'Use the profits, not the cash flows, of all five years.', (o) => ((sum(cash) / 5 - (o.dep ?? 0)) * (100 - tax)) / 100),
      rupeeCheck('base', 'Average investment', base, 'Take the middle of the first and the last value of the assets. Working capital counts in full.'),
    ],
    answer: [
      { text: `**(a) Profits and cash flows**\nDepreciation = (${inr(cost)} − ${inr(scrap)}) ÷ 5 = ${inr(dep)} a year.`, tables: [
        closing(byYear([['Cash profit (₹)', cash], ['Profit before tax (₹)', cash.map((x) => x - dep)], ['Profit after tax (₹)', profits], ['Cash flow (₹)', flows], ['Running total (₹)', running]]), ['**Total**', `**${num(sum(cash))}**`, `**${num(sum(cash) - 5 * dep)}**`, `**${num(sum(profits))}**`, `**${num(sum(flows))}**`]),
      ] },
      { text: `**(b) Payback**\nOutlay: ${inr(cost)} + ${inr(wc)} = ${inr(outlay)}.\nAfter ${full} years, ${inr(before)} is back and ${inr(outlay - before)} is missing. Year ${full + 1} brings ${inr(at(flows, full))}.\n${full} + ${num(outlay - before)} ÷ ${num(at(flows, full))} = **${toDecimals(years, 2)} years**.\nCash after payback: ${inr(sum(flows))} + ${inr(scrap)} + ${inr(wc)} − ${inr(outlay)} = **${inr(after)}**.` },
      { text: `**(c) Accounting rate of return**\nAverage profit after tax: ${inr(sum(profits))} ÷ 5 = ${inr(mean)}.\nOn the initial investment: ${inr(mean)} ÷ ${inr(outlay)} = **${pct(first)}**.\nAverage investment: (${inr(cost)} + ${inr(scrap)}) ÷ 2 + ${inr(wc)} = ${inr(base)}.\nOn the average investment: ${inr(mean)} ÷ ${inr(base)} = **${pct(average)}**.` },
      { text: `**(d) The two tests**\n- Payback of ${toDecimals(years, 2)} years is ${inTime ? 'within' : 'beyond'} the limit of ${limit} years.\n- A return of ${pct(average)} on the average investment is ${enough ? 'above' : 'below'} the target of ${target}%.\nSo the project ${inTime && enough ? 'passes both tests' : inTime || enough ? `passes only the test of ${inTime ? 'payback' : 'return'}, and the firm’s rule turns it down` : 'fails both tests'}.\nPayback leaves out what comes later. The accounting rate uses profit and hides its timing. Neither discounts, so the firm should look at the net present value before it decides.` },
    ],
    guide: [
      step(0.5, `Depreciation of ${inr(dep)} a year`),
      step(1, 'Profit after tax of each year'),
      step(0.5, 'Depreciation added back to reach the cash flows'),
      step(1, `Payback of ${toDecimals(years, 2)} years on an outlay of ${inr(outlay)}`),
      step(0.5, `Cash after payback of ${inr(after)}`),
      step(0.5, `Average yearly profit of ${inr(mean)}`),
      step(0.5, `Rate of ${pct(first)} on the initial investment`),
      step(1, `Average investment of ${inr(base)}, and the rate of ${pct(average)} on it`),
      step(0.5, 'Both tests applied to the right figures'),
      step(1, 'What the two measures leave out'),
    ],
    watch: [
      'Payback works on the cash flows and the accounting rate on the profits. Do not exchange the two columns.',
      'The sale price is added to the cost before halving. It is not taken off.',
      'The sale and the release of working capital come on the last day. They do not shorten the payback.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const g = (re: RegExp) => grab(s, re);
  const [cost, wc, scrap] = [g(/ for ₹ ([\d,]+)\. Working/), g(/capital of ₹ ([\d,]+) is/), g(/sold for ₹ ([\d,]+) and/)];
  const t = g(/tax rate is (\d+)%/) / 100;
  const dep = straightLine(cost, scrap, 5);
  const flows = yearColumn(s, 'Cash profit').map((x) => x - (x - dep) * t);
  let before = 0;
  for (const x of flows) {
    if (before + x >= cost + wc) break;
    before += x;
  }
  const total = sum(flows) - 5 * dep;
  // All cash after payback is the total profit of the project.
  return agrees(s, { dep, flow1: at(flows, 0), before, after: total, mean: total / 5, base: (cost + wc + scrap + wc) / 2 });
}

export const ovenUnit = unitsFor('F19')(1, 'One project against two rules', 'Profits and cash flows, payback, cash after payback, and the accounting rate on both bases', { build, verify });
