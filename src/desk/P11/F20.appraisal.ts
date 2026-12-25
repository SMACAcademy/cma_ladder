/** F20.d1: one project with uneven inflows, judged by NPV, index, discounted payback and IRR. */
import { toDecimals } from '@/engine/math/round';
import { interpolatedRate, pvFactors } from '@/engine/finance/investment';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { at, byYear, closing, dot, factorText, grab, inColumn, rupeeCheck, signed, sum, yearColumn } from './finance.kit';
import { agrees, clean, inr, num, pickFirm, step, unitsFor } from './kit';

const ASSETS = ['a packing line', 'a cold store', 'a testing laboratory', 'a printing unit', 'a repair workshop', 'a water plant'] as const;

function build(rng: Rng): DeskSheet | null {
  const firm = pickFirm(rng);
  const asset = rng.pick(ASSETS);
  const [k, high] = rng.pick([[10, 14], [10, 15], [12, 16], [12, 18], [14, 18], [15, 20]] as const);
  const [f, g] = [pvFactors(k, 5, 3), pvFactors(high, 5, 3)];
  const flows = Array.from({ length: 5 }, () => rng.step(100_000, 300_000, 5000));
  const [pv, pvHigh] = [dot(flows, f), dot(flows, g)];
  const outlay = 10_000 * Math.round((pv * rng.pick([0.4, 0.5, 0.6]) + pvHigh * rng.pick([0.4, 0.5, 0.6])) / 10_000);
  const [npv, short] = [pv - outlay, outlay - pvHigh];
  const pvs = flows.map((x, i) => x * at(f, i));
  const running = pvs.map((_, i) => sum(pvs.slice(0, i + 1)));
  const whole = running.findIndex((x) => x >= outlay);
  if (!clean(pv, npv, pvHigh, short) || npv < 8000 || short < 8000 || Math.abs(npv - short) < 3000 || new Set(flows).size < 5 || whole < 3) return null;
  const before = at(running, whole - 1);
  const left = outlay - before;
  if (left < 5000 || at(pvs, whole) - left < 3000) return null;
  const years = whole + left / at(pvs, whole);
  const irr = interpolatedRate(k, npv, high, -short);
  const index = pv / outlay;

  return {
    prompt: {
      text: `${firm} plans to set up ${asset}, which will cost ${inr(outlay)} now. The table gives the cash it will bring in after tax. The cost of capital is ${k}%.\n\n(a) Find the net present value and the profitability index.\n(b) Find the discounted payback period.\n(c) Find the internal rate of return, by interpolating between ${k}% and ${high}%.\n(d) What do you advise, and does each measure support it?`,
      tables: [byYear([['Cash inflow (₹)', flows], [`Factor at ${k}%`, f.map((x) => factorText(x))], [`Factor at ${high}%`, g.map((x) => factorText(x))]])],
    },
    conventions: ['Each inflow comes at the end of its year. For the payback, take the present value of a year as spread evenly over it.', 'Use the factors given. Show the index, the years and the rate to two decimals.'],
    checkpoints: [
      rupeeCheck('pv', `Present value of the inflows at ${k}%`, pv, 'Each inflow × the factor of its own year, then add up.'),
      rupeeCheck('npv', `Net present value at ${k}%`, npv, 'Take the outlay off the present value of the inflows.', (o) => (o.pv ?? 0) - outlay),
      rupeeCheck('before', 'Present value recovered by the end of the last full year of the payback', before, 'Add up the present values year by year, and stop before the total passes the outlay.'),
      rupeeCheck('pvHigh', `Present value of the inflows at ${high}%`, pvHigh, 'The same inflows, with the second column of factors.'),
      rupeeCheck('short', `By how much the inflows fall short of the outlay at ${high}%`, short, 'At the higher rate the outlay is the larger figure.', (o) => outlay - (o.pvHigh ?? 0)),
    ],
    answer: [
      {
        text: '**Working: present values at both rates**',
        tables: [
          closing(
            byYear([['Inflow (₹)', flows], [`Factor ${k}%`, f.map((x) => factorText(x))], ['Present value (₹)', pvs], ['Running total (₹)', running], [`Factor ${high}%`, g.map((x) => factorText(x))], ['Present value (₹)', flows.map((x, i) => x * at(g, i))]]),
            ['**Total**', `**${num(sum(flows))}**`, '', `**${num(pv)}**`, '', '', `**${num(pvHigh)}**`],
            ['Less: Outlay', '', '', num(outlay), '', '', num(outlay)],
            ['**NPV**', '', '', `**${inColumn(npv)}**`, '', '', `**${inColumn(-short)}**`],
          ),
        ],
      },
      { text: `**(a) NPV and index**\nNPV = ${inr(pv)} − ${inr(outlay)} = **${inr(npv)}**.\nIndex = ${inr(pv)} ÷ ${inr(outlay)} = **${toDecimals(index, 2)}**.` },
      { text: `**(b) Discounted payback**\nAfter ${whole} years, ${inr(before)} is recovered and ${inr(left)} is still missing. Year ${whole + 1} brings ${inr(at(pvs, whole))} in present value.\n${whole} + ${num(left)} ÷ ${num(at(pvs, whole))} = **${toDecimals(years, 2)} years**.` },
      { text: `**(c) Internal rate of return**\nNPV is ${inr(npv)} at ${k}% and ${signed(-short)} at ${high}%, so it falls by ${inr(npv + short)} over ${high - k} points.\nIRR = ${k} + ${num(npv)} ÷ ${num(npv + short)} × ${high - k} = **${toDecimals(irr, 2)}%**.` },
      { text: `**(d) Advice**\nGo ahead. NPV is above nil, the index is above 1, and the IRR is above the cost of capital of ${k}%. For one project with a single outlay followed by inflows, these three always agree. The outlay is recovered in today’s money within the life of 5 years, which also shows that NPV is positive. Whether ${toDecimals(years, 2)} years is short enough depends on the limit that the firm sets.` },
    ],
    guide: [
      step(1, `Present value of the inflows at ${k}%, ${inr(pv)}`),
      step(1, `NPV of ${inr(npv)}`),
      step(0.5, `Index of ${toDecimals(index, 2)}`),
      step(1, `Running total of present values, with ${inr(before)} recovered after ${whole} years`),
      step(0.5, `Discounted payback of ${toDecimals(years, 2)} years`),
      step(1, `Present value at ${high}%, ${inr(pvHigh)}, and an NPV below nil`),
      step(1, `IRR of about ${toDecimals(irr, 2)}%, with the interpolation shown`),
      step(1, 'Advice to go ahead, with each measure set against its own test'),
    ],
    watch: [
      'The NPV at the higher rate is below nil. In the interpolation the two sizes are added.',
      'Divide what is missing by the present value of the next year, and not by its cash inflow.',
      `Another pair of rates would give a slightly different IRR, so name the pair used: ${k}% and ${high}%.`,
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const outlay = grab(s, /cost ₹ ([\d,]+) now/);
  const flows = yearColumn(s, 'Cash inflow');
  const at2 = (head: string) => yearColumn(s, `Factor at ${head}%`);
  const [k, high] = [grab(s, /between (\d+)%/), grab(s, /and (\d+)%\.\n/)];
  const [p, h] = [String(k), String(high)].map((r) => flows.map((x, i) => x * at(at2(r), i))) as [number[], number[]];
  let before = 0;
  for (const x of p) {
    if (before + x >= outlay) break;
    before += x;
  }
  return agrees(s, { pv: sum(p), npv: sum(p) - outlay, before, pvHigh: sum(h), short: outlay - sum(h) });
}

export const appraisalUnit = unitsFor('F20')(1, 'One project by four measures', 'NPV and index, discounted payback, IRR by interpolation, and advice', { build, verify });
