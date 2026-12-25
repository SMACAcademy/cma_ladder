/** F20.d4: a whole exam question. Cash profits before depreciation and tax lead to payback, accounting rate, NPV, index and IRR. */
import { toDecimals } from '@/engine/math/round';
import { interpolatedRate, payback, pvFactors, straightLine } from '@/engine/finance/investment';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { at, byYear, closing, dot, factorText, grab, inColumn, rupeeCheck, signed, sum, yearColumn } from './finance.kit';
import { agrees, clean, inr, num, pickFirm, step, unitsFor } from './kit';

const ASSETS = ['a spice grinding unit', 'a carton plant', 'a tyre retreading line', 'a paper cup machine', 'a dye house', 'a sugar cube line'] as const;

function build(rng: Rng): DeskSheet | null {
  const firm = pickFirm(rng);
  const asset = rng.pick(ASSETS);
  const [low, high] = rng.pick([[8, 12], [10, 14], [10, 15], [12, 16], [14, 18], [15, 20]] as const);
  const dear = rng.bool();
  const k = dear ? high : low;
  const tax = rng.pick([25, 30, 40]);
  const outlay = rng.step(600_000, 1_500_000, 50_000);
  const dep = straightLine(outlay, 0, 5);
  const cash = Array.from({ length: 5 }, () => 10_000 * Math.round((outlay * rng.int(24, 48)) / 1_000_000));
  const taxes = cash.map((x) => ((x - dep) * tax) / 100);
  const profits = cash.map((x, i) => x - dep - at(taxes, i));
  const flows = profits.map((x) => x + dep);
  const [f, g] = [pvFactors(low, 5, 3), pvFactors(high, 5, 3)];
  const [pvLow, pvHigh] = [dot(flows, f), dot(flows, g)];
  const [over, short] = [pvLow - outlay, outlay - pvHigh];
  if (new Set(cash).size < 5 || taxes.some((x) => x <= 0) || !clean(...taxes, ...flows, pvLow, pvHigh, over, short) || over < 8000 || short < 8000 || Math.abs(over - short) < 3000) return null;
  const mean = sum(profits) / 5;
  const running = flows.map((_, i) => sum(flows.slice(0, i + 1)));
  const back = payback(outlay, flows) as number;
  const full = Math.floor(back);
  const before = at(running, full - 1);
  if (!clean(mean) || full < 2 || before === outlay) return null;
  const rate = (mean / (outlay / 2)) * 100;
  const [pv, npv] = dear ? [pvHigh, -short] : [pvLow, over];
  const index = pv / outlay;
  const irr = interpolatedRate(low, over, high, -short);
  // When NPV says no, the accounting rate still looks good: that is what part (e) is about.
  if (toDecimals(index, 2) === '1.00' || (dear && rate < k + 1)) return null;
  const factors = (xs: readonly number[]) => xs.map((x) => factorText(x));

  return {
    prompt: {
      text: `${firm} is thinking of buying ${asset} for ${inr(outlay)}. It will last 5 years and have no value at the end. The table gives the cash profit it will bring in each year, before depreciation and tax. Depreciation is by equal amounts, and tax allows the same. The tax rate is ${tax}% and the cost of capital is ${k}%.\n\n(a) Find the profit after tax and the cash flow after tax of each year.\n(b) Find the payback period, and the accounting rate of return after tax on the average investment.\n(c) Find the net present value and the profitability index at ${k}%.\n(d) Find the internal rate of return by interpolation. Use ${low}% and ${high}%.\n(e) Advise the firm. Which of the five measures can settle the matter, and why?`,
      tables: [byYear([['Cash profit (₹)', cash], [`Factor at ${low}%`, factors(f)], [`Factor at ${high}%`, factors(g)]])],
    },
    conventions: [
      'For the payback, cash comes in evenly within a year. For present values, it comes at the end of the year. Tax is paid in the same year.',
      'Use the factors given. Show the years, the rates and the index to two decimals.',
    ],
    checkpoints: [
      rupeeCheck('dep', 'Depreciation of one year', dep, 'The whole cost is written off by equal amounts over the life.'),
      rupeeCheck('flow1', 'Cash flow after tax of year 1', at(flows, 0), 'Tax falls on the cash profit less depreciation. Then add depreciation back.', (o) => at(cash, 0) - ((at(cash, 0) - (o.dep ?? 0)) * tax) / 100),
      rupeeCheck('mean', 'Average yearly profit after tax', mean, 'Add the five profits after tax and divide by 5. Do not use the cash flows here.'),
      rupeeCheck('low', `Present value of the cash flows at ${low}%`, pvLow, 'Each cash flow × the factor of its own year.'),
      rupeeCheck('high', `Present value of the cash flows at ${high}%`, pvHigh, 'The same cash flows, with the other column of factors.'),
      rupeeCheck('size', `Net present value at ${k}%, without its sign`, Math.abs(npv), 'Set the present value at the cost of capital against the outlay.', (o) => Math.abs(((dear ? o.high : o.low) ?? 0) - outlay)),
    ],
    answer: [
      { text: `**(a) Profit and cash flow after tax**\nDepreciation = ${inr(outlay)} ÷ 5 = ${inr(dep)} a year.`, tables: [
        closing(
          byYear([['Cash profit (₹)', cash], ['After depreciation (₹)', cash.map((x) => x - dep)], [`Tax at ${tax}% (₹)`, taxes], ['Profit after tax (₹)', profits], ['Cash flow (₹)', flows], ['Running total (₹)', running]]),
          ['**Total**', num(sum(cash)), num(sum(cash) - outlay), num(sum(taxes)), `**${num(sum(profits))}**`, `**${num(sum(flows))}**`, ''],
        ),
      ] },
      { text: 'Cash flow = profit after tax + depreciation.' },
      { text: `**(b) Payback and accounting rate**\nAfter ${full} years, ${inr(before)} is back and ${inr(outlay - before)} is still missing. Year ${full + 1} brings ${inr(at(flows, full))}.\nPayback = ${full} + ${num(outlay - before)} ÷ ${num(at(flows, full))} = **${toDecimals(back, 2)} years**.\nAverage profit after tax = ${inr(sum(profits))} ÷ 5 = ${inr(mean)}. Average investment = (${inr(outlay)} + nil) ÷ 2 = ${inr(outlay / 2)}.\nAccounting rate of return = ${num(mean)} ÷ ${num(outlay / 2)} = **${toDecimals(rate, 2)}%**.` },
      { text: '**Working for (c) and (d): present values**', tables: [
        closing(
          byYear([['Cash flow (₹)', flows], [`Factor ${low}%`, factors(f)], [`Present value at ${low}% (₹)`, flows.map((x, i) => x * at(f, i))], [`Factor ${high}%`, factors(g)], [`Present value at ${high}% (₹)`, flows.map((x, i) => x * at(g, i))]]),
          ['**Total**', '', '', `**${num(pvLow)}**`, '', `**${num(pvHigh)}**`],
          ['Less: outlay', '', '', num(outlay), '', num(outlay)],
          ['**NPV**', '', '', `**${inColumn(over)}**`, '', `**${inColumn(-short)}**`],
        ),
      ] },
      { text: `**(c) NPV and index at ${k}%**\nNPV = ${inr(pv)} − ${inr(outlay)} = **${signed(npv)}**.\nIndex = ${inr(pv)} ÷ ${inr(outlay)} = **${toDecimals(index, 2)}**.` },
      { text: `**(d) Internal rate of return**\nNPV falls from ${inr(over)} at ${low}% to ${signed(-short)} at ${high}%. That is a fall of ${inr(over + short)} over ${high - low} points.\nIRR = ${low} + ${num(over)} ÷ ${num(over + short)} × ${high - low} = **${toDecimals(irr, 2)}%**.` },
      { text: dear
        ? `**(e) Advice**\nDo not buy it. NPV is below nil, the index is below 1, and the IRR of about ${toDecimals(irr, 2)}% is less than the ${k}% that the money costs.\nThe payback and the accounting rate do not show this. The outlay does come back within ${toDecimals(back, 2)} years, but payback asks for no return on it. The accounting rate of ${toDecimals(rate, 2)}% is above ${k}%, but it is worked on profit and on half of the outlay, and it treats late profit like early profit. It cannot be set beside the cost of capital.\nNPV settles the matter. It counts all the cash, each sum at its worth today. For one project with a single outlay followed by inflows, the index and the IRR always agree with it.`
        : `**(e) Advice**\nBuy it. NPV is above nil, the index is above 1, and the IRR of about ${toDecimals(irr, 2)}% is more than the ${k}% that the money costs.\nThe payback of ${toDecimals(back, 2)} years shows how long the outlay is at risk. It leaves out interest, and all cash after that date. The accounting rate of ${toDecimals(rate, 2)}% is worked on profit and on half of the outlay, and it treats late profit like early profit. It cannot be set beside the cost of capital. Neither settles the matter.\nNPV does. It counts all the cash, each sum at its worth today. For one project with a single outlay followed by inflows, the index and the IRR always agree with it.` },
    ],
    guide: [
      step(0.5, `Depreciation of ${inr(dep)} a year`),
      step(1, 'Profit after tax and cash flow after tax of all five years'),
      step(0.5, `Payback of ${toDecimals(back, 2)} years, with the part of a year shown`),
      step(0.5, `Average profit of ${inr(mean)}`),
      step(0.5, `Accounting rate of ${toDecimals(rate, 2)}% on the average investment`),
      step(0.5, `Present value at ${low}%, ${inr(pvLow)}`),
      step(0.5, `Present value at ${high}%, ${inr(pvHigh)}`),
      step(0.5, `NPV of ${signed(npv)} at the cost of capital`),
      step(0.5, `Index of ${toDecimals(index, 2)}`),
      step(1, `IRR of about ${toDecimals(irr, 2)}%, with the interpolation shown`),
      step(1, 'Advice that rests on NPV, and the limits of payback and of the accounting rate'),
    ],
    watch: [
      'The accounting rate uses profit after tax. Every other measure here uses cash flow after tax.',
      'If a question gives profit after depreciation in place of cash profit, take off the tax and then add depreciation. Do not take it off twice.',
      `Only the present value at ${k}%, the cost of capital, gives the NPV and the index. The other rate serves the interpolation.`,
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const [outlay, t, k] = [grab(s, /for ₹ ([\d,]+)\. It will/), grab(s, /tax rate is (\d+)%/) / 100, grab(s, /capital is (\d+)%/)];
  const [low, high] = [grab(s, /Use (\d+)% and/), grab(s, /Use \d+% and (\d+)%/)];
  // Cash profit after tax, and the tax that depreciation saves.
  const flows = yearColumn(s, 'Cash profit').map((x) => Math.round(x * (1 - t) + (outlay / 5) * t));
  const value = (r: number) => dot(flows, yearColumn(s, `Factor at ${r}%`));
  return agrees(s, { dep: outlay / 5, flow1: at(flows, 0), mean: (sum(flows) - outlay) / 5, low: value(low), high: value(high), size: Math.abs(value(k) - outlay) });
}

export const wholeUnit = unitsFor('F20')(4, 'From cash profits to five measures', 'Cash flow after tax, payback, accounting rate, NPV, index and IRR of one project, and advice', { build, verify });
