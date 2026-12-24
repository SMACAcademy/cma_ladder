/** F20.d2: an outlay in two stages, level cash that starts late, an end value, and the least cash that would do. */
import { toDecimals } from '@/engine/math/round';
import { annuityFactor, pvFactor } from '@/engine/finance/investment';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { factorText, grab, rupeeCheck, statement, tidy } from './finance.kit';
import { agrees, clean, inr, pickFirm, step, unitsFor } from './kit';

const PLANTS = ['a solar plant', 'a bottling plant', 'a warehouse', 'a recycling plant', 'a training centre', 'a bakery'] as const;

function build(rng: Rng): DeskSheet | null {
  const firm = pickFirm(rng);
  const plant = rng.pick(PLANTS);
  const k = rng.pick([10, 12, 14, 15, 16, 18]);
  const n = rng.int(6, 9);
  const [f1, fn, a] = [pvFactor(k, 1, 3), pvFactor(k, n, 3), annuityFactor(k, n, 3)];
  const late = Number(toDecimals(a - f1, 3));
  const yearly = rng.step(200_000, 500_000, 10_000);
  const end = rng.step(100_000, 400_000, 20_000);
  const ins = tidy(yearly * late + end * fn);
  const second = rng.step(200_000, 500_000, 20_000);
  const target = ins / (1 + rng.int(4, 22) / 100);
  const first = 20_000 * Math.round((target - second * f1) / 20_000);
  const outs = tidy(first + second * f1);
  const npv = ins - outs;
  const least = Math.round((outs - end * fn) / late);
  if (first < 200_000 || first === second || !clean(ins, outs, npv) || npv < 15_000 || least >= yearly) return null;
  const index = ins / outs;
  const fall = ((yearly - least) / yearly) * 100;

  return {
    prompt: {
      text: `${firm} will build ${plant} in two stages. It pays ${inr(first)} now and ${inr(second)} at the end of year 1. The work starts to earn only after the second stage: it brings in ${inr(yearly)} at the end of each year from year 2 to year ${n}. At the end of year ${n} it can be sold for ${inr(end)}. The cost of capital is ${k}%.\n\n(a) Find the present value of the outlays.\n(b) Find the present value of the inflows.\n(c) Find the net present value and the profitability index.\n(d) What is the least yearly cash with which the plan would still be worth taking up? By what percentage could the yearly cash fall short of the estimate?`,
      tables: [{ head: [`Factors at ${k}%`, 'Value'], rows: [['End of year 1', factorText(f1)], [`End of year ${n}`, factorText(fn)], [`Annuity, years 1 to ${n}`, factorText(a)]] }],
    },
    conventions: ['All flows are after tax. Use the factors given.', 'Give the least yearly cash to the nearest rupee, and the index and the percentage to two decimals.'],
    checkpoints: [
      rupeeCheck('outs', 'Present value of the outlays', outs, 'The first payment is made today. The second has to be discounted for a year.'),
      rupeeCheck('ins', 'Present value of all inflows', ins, `The yearly cash is missing in year 1. Take the factor of year 1 off the annuity factor.`),
      rupeeCheck('npv', 'Net present value', npv, 'Inflows less outlays, both in today’s money.', (o) => (o.ins ?? 0) - (o.outs ?? 0)),
      rupeeCheck('least', 'Least yearly cash', least, 'NPV is nil at that figure. The sale at the end still covers its part of the outlays.', (o) => (o.outs ?? 0) / late - (end * fn) / late, 2),
    ],
    answer: [
      { text: '**(a) and (b) Present values**', tables: [
        statement(`Present values at ${k}%`, ['Cash (₹)', 'Factor', 'Present value (₹)'], [
          ['First stage, now', first, '1.000', first],
          ['Second stage, end of year 1', second, factorText(f1), second * f1],
          ['**Outlays**', null, null, outs],
          [`Yearly cash, years 2 to ${n}`, yearly, factorText(late), yearly * late],
          [`Sale, end of year ${n}`, end, factorText(fn), end * fn],
          ['**Inflows**', null, null, ins],
          ['**Net present value**', null, null, npv],
        ]),
      ] },
      { text: `The annuity factor of ${factorText(a)} covers years 1 to ${n}. There is no cash in year 1, so the factor needed is ${factorText(a)} − ${factorText(f1)} = ${factorText(late)}.` },
      { text: `**(c) NPV and index**\nNPV = ${inr(ins)} − ${inr(outs)} = **${inr(npv)}**.\nIndex = ${inr(ins)} ÷ ${inr(outs)} = **${toDecimals(index, 2)}**.\nThe plan is worth taking up.` },
      { text: `**(d) Least yearly cash**\nThe sale covers ${inr(end * fn)} of the outlays. The yearly cash must cover the rest: ${inr(outs)} − ${inr(end * fn)} = ${inr(outs - end * fn)}.\n${inr(outs - end * fn)} ÷ ${factorText(late)} = **${inr(least)}** a year.\nThe estimate is ${inr(yearly)}. It could fall short by ${inr(yearly - least)}, or **${toDecimals(fall, 2)}%**, before NPV drops to nil.` },
    ],
    guide: [
      step(1, `Second stage discounted for one year, ${inr(second * f1)}`),
      step(0.5, `Outlays of ${inr(outs)} in today’s money`),
      step(1, `Factor of ${factorText(late)} for years 2 to ${n}, with the reason`),
      step(0.5, `Sale at the end worth ${inr(end * fn)} today`),
      step(1, `Inflows of ${inr(ins)} in today’s money`),
      step(1, `NPV of ${inr(npv)} and an index of ${toDecimals(index, 2)}`),
      step(1, `Least yearly cash of ${inr(least)}`),
      step(1, `Room for a fall of ${toDecimals(fall, 2)}%, with the decision`),
    ],
    watch: [
      'The second payment belongs with the outlays, below the line of the index. Do not take it off the inflows.',
      `Cash runs for ${n - 1} years and not for ${n}. Using the annuity factor of ${factorText(a)} counts a year with no cash.`,
      'Do not leave out the sale when you look for the least yearly cash.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const v = (row: number) => Number(s.prompt.tables?.[0]?.rows[row]?.[1]);
  const [f1, fn, a] = [v(0), v(1), v(2)];
  const [first, second, yearly, end] = [/pays ₹ ([\d,]+) now/, /now and ₹ ([\d,]+) at/, /in ₹ ([\d,]+) at the end of each/, /sold for ₹ ([\d,]+)/].map((re) => grab(s, re)) as [number, number, number, number];
  const outs = first + second * f1;
  const ins = yearly * a - yearly * f1 + end * fn;
  return agrees(s, { outs, ins, npv: ins - outs, least: Math.round((outs - end * fn) / (a - f1)) });
}

export const stagesUnit = unitsFor('F20')(2, 'A plant built in two stages', 'Present values of outlays and inflows, NPV, index, and the least cash that would do', { build, verify });
