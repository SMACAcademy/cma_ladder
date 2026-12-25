/** F20.d3: what the inflows earn when they are reinvested: ordinary and modified NPV, and modified IRR. */
import { toDecimals } from '@/engine/math/round';
import { modifiedInternalRate, pvFactors, terminalValue } from '@/engine/finance/investment';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { at, byYear, closing, dot, factorText, grab, presentValues, rupeeCheck, sum, yearColumn } from './finance.kit';
import { agrees, inr, num, pickFirm, step, unitsFor } from './kit';

function build(rng: Rng): DeskSheet | null {
  const firm = pickFirm(rng);
  const [r, k] = rng.pick([[8, 12], [10, 14], [10, 15], [12, 15], [10, 12], [8, 10], [12, 16]] as const);
  const f = pvFactors(k, 4, 3);
  const flows = Array.from({ length: 4 }, () => rng.step(80_000, 260_000, 5000));
  const pv = dot(flows, f);
  const grown = flows.map((x, i) => x * (1 + r / 100) ** (3 - i));
  const end = Math.round(terminalValue(flows, r));
  const today = Math.round(end * at(f, 3));
  const outlay = 10_000 * Math.round((today * rng.pick([0.84, 0.88, 0.92])) / 10_000);
  const [npv, mnpv] = [pv - outlay, today - outlay];
  const mirr = modifiedInternalRate(outlay, flows, r);
  if (new Set(flows).size < 4 || mnpv < 8000 || npv - mnpv < 2000 || mirr - k < 0.6) return null;
  const growth = [3, 2, 1, 0].map((p) => String(Number(toDecimals((1 + r / 100) ** p, 6))));

  return {
    prompt: {
      text: `${firm} will put ${inr(outlay)} into a project now. The inflows of its four years are in the table. The cost of capital is ${k}%. The finance manager thinks that the inflows can be reinvested at only ${r}% a year until the project ends.\n\n(a) Find the ordinary net present value.\n(b) Find the terminal value of the inflows at the end of year 4.\n(c) Find the modified net present value and the modified internal rate of return.\n(d) Why are the two net present values different? Should the project go ahead?`,
      tables: [byYear([['Cash inflow (₹)', flows], [`Factor at ${k}%`, f.map((x) => factorText(x))]])],
    },
    conventions: ['The inflows come at the end of each year and are after tax.', 'Work in whole rupees with the factors given. Give the rate to two decimals. The fourth root is the square root taken twice.'],
    checkpoints: [
      rupeeCheck('pv', 'Present value of the inflows', pv, 'Each inflow × the factor of its own year.'),
      rupeeCheck('npv', 'Ordinary net present value', npv, 'Take off the outlay.', (o) => (o.pv ?? 0) - outlay),
      rupeeCheck('end', 'Terminal value at the end of year 4', end, 'The first inflow grows for three years, and the last one does not grow at all.', undefined, 3),
      rupeeCheck('today', 'Present value of the terminal value', today, 'It is one sum at the end of year 4, so it takes one factor, at the cost of capital.', (o) => (o.end ?? 0) * at(f, 3), 3),
      rupeeCheck('mnpv', 'Modified net present value', mnpv, 'Take off the outlay.', (o) => (o.today ?? 0) - outlay, 3),
    ],
    answer: [
      { text: '**(a) Ordinary NPV**', tables: [presentValues(`Present values at ${k}%`, flows, f, k)] },
      { text: `NPV = ${inr(pv)} − ${inr(outlay)} = **${inr(npv)}**.` },
      { text: '**(b) Terminal value**', tables: [
        closing(byYear([['Cash inflow (₹)', flows], ['Years of growth', ['3', '2', '1', '0']], [`Growth at ${r}%`, growth], ['Value at the end of year 4 (₹)', grown]]), ['**Terminal value**', '', '', '', `**${num(end)}**`]),
      ] },
      { text: `**(c) Modified measures**\nToday the terminal value is worth ${inr(end)} × ${factorText(at(f, 3))} = ${inr(today)}.\nModified NPV = ${inr(today)} − ${inr(outlay)} = **${inr(mnpv)}**.\nEach rupee of outlay grows to ${num(end)} ÷ ${num(outlay)} = ${toDecimals(end / outlay, 4)} in four years. The fourth root is ${toDecimals(1 + mirr / 100, 4)}, so the modified IRR is **${toDecimals(mirr, 2)}%**.` },
      { text: `**(d) Comment**\nThe ordinary NPV takes the inflows as earning the cost of capital, ${k}%, once they are received. The modified NPV lets them earn only ${r}%. That lowers the result by ${inr(npv - mnpv)}.\nThe project should still go ahead. Even with the lower rate, the modified NPV is above nil and the modified IRR is above ${k}%.` },
    ],
    guide: [
      step(1, `Present value of the inflows, ${inr(pv)}`),
      step(0.5, `Ordinary NPV of ${inr(npv)}`),
      step(1, `Inflows grown for 3, 2, 1 and 0 years at ${r}%`),
      step(0.5, `Terminal value of ${inr(end)}`),
      step(1, `Terminal value brought back at ${k}%, and a modified NPV of ${inr(mnpv)}`),
      step(1, `Modified IRR of ${toDecimals(mirr, 2)}%, from the fourth root`),
      step(1, 'Reason for the gap: the rate at which inflows are reinvested'),
      step(1, 'Decision to go ahead, resting on both modified measures'),
    ],
    watch: [
      `Two rates, two jobs: inflows grow at ${r}%, and the terminal value is discounted at ${k}%.`,
      'The inflow of year 1 arrives at the end of that year. It has three years to grow, not four.',
      'Do not divide the total growth by four. Growth is compounded, so take the root.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const outlay = grab(s, /put ₹ ([\d,]+) into/);
  const g = 1 + grab(s, /only (\d+)% a year/) / 100;
  const flows = yearColumn(s, 'Cash inflow');
  const f = yearColumn(s, 'Factor');
  const end = Math.round(flows.reduce((v, x) => v * g + x, 0));
  const pv = sum(flows.map((x, i) => x * at(f, i)));
  const today = Math.round(end * at(f, 3));
  return agrees(s, { pv, npv: pv - outlay, end, today, mnpv: today - outlay });
}

export const reinvestUnit = unitsFor('F20')(3, 'Inflows reinvested at a lower rate', 'Ordinary NPV, terminal value, modified NPV and modified IRR, and the reason for the gap', { build, verify });
