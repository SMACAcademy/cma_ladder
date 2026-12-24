/** F18.d1: from a file with useful and useless figures to the outlay, yearly cash, end flows and NPV of a new product. */
import { pvFactors, straightLine } from '@/engine/finance/investment';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { at, byYear, closing, dot, factorText, grab, inColumn, rupeeCheck, signed, statement, sum, yearColumn } from './finance.kit';
import { agrees, clean, inr, num, pickFirm, step, unitsFor } from './kit';

const PRODUCTS = [['a fruit jam', 'pickles'], ['a baby soap', 'bath soaps'], ['a school bag', 'travel bags'], ['a table lamp', 'ceiling lamps'], ['a steel bottle', 'plastic bottles'], ['a rain jacket', 'umbrellas']] as const;

function build(rng: Rng): DeskSheet | null {
  const firm = pickFirm(rng);
  const [product, others] = rng.pick(PRODUCTS);
  const k = rng.pick([10, 12, 14, 15]);
  const tax = rng.pick([25, 30, 40]);
  const f = pvFactors(k, 4, 3);
  const [fixing, wc, scrap] = [rng.step(40_000, 100_000, 10_000), rng.step(80_000, 200_000, 20_000), rng.step(80_000, 200_000, 20_000)];
  const dep = rng.step(150_000, 300_000, 10_000);
  const price = dep * 4 + scrap - fixing;
  const lost = rng.step(20_000, 60_000, 10_000);
  const share = rng.step(25_000, 75_000, 10_000);
  const trial = rng.step(30_000, 90_000, 5000);
  const gain = rng.pick([1, -1]) * rng.step(20_000, 60_000, 20_000);
  const sale = scrap + gain;
  const first = rng.step(320_000, 520_000, 20_000);
  const profits = [first, first + rng.step(40_000, 100_000, 20_000), first + rng.step(60_000, 160_000, 20_000), first - rng.step(20_000, 80_000, 20_000)];
  const taxOn = (x: number) => (x * tax) / 100;
  const cash = profits.map((p) => p - lost);
  const taxes = cash.map((c) => taxOn(c - dep));
  const flows = cash.map((c, i) => c - at(taxes, i));
  const saleTax = taxOn(gain);
  const end = sale - saleTax + wc;
  const all = flows.map((x, i) => (i === 3 ? x + end : x));
  const pvs = all.map((x, i) => x * at(f, i));
  const outlay = price + fixing + wc;
  const npv = dot(all, f) - outlay;
  if (cash.some((c) => c - dep < 40_000) || !clean(npv, end, ...flows, ...pvs) || npv < 15_000 || npv > 260_000 || share === lost) return null;

  return {
    prompt: {
      text: `${firm} is thinking of making ${product}. Its file holds these facts.\n\n- The machine costs ${inr(price)}, and ${inr(fixing)} more to install.\n- Working capital of ${inr(wc)} is needed at the start. It is released at the end of year 4.\n- A trial batch was made last month and paid for: ${inr(trial)}.\n- The table shows the yearly cash profit of the new product, before tax.\n- The firm’s ${others} will lose ${inr(lost)} a year of contribution to the new product.\n- The accounts will charge the product with ${inr(share)} a year of the present office rent.\n- For tax, the whole cost of the installed machine is written off by equal amounts over 4 years, down to ${inr(scrap)}. The machine will be sold for ${inr(sale)} at the end of year 4.\n- The tax rate is ${tax}% and the cost of capital is ${k}%.\n\n(a) Find the outlay at the start.\n(b) Find the cash flow after tax of each year, before the flows of the last day.\n(c) Find the cash that comes in on the last day, after tax.\n(d) Find the net present value and advise the firm. Say which figures you have left out, and why.`,
      tables: [byYear([['Cash profit (₹)', profits], [`Factor at ${k}%`, f.map((x) => factorText(x))]])],
    },
    conventions: ['Yearly flows come at the end of each year, and tax is paid in the same year.', 'Tax looks at the machine by itself, and allows the charge for all 4 years. Gains are taxed, and losses save tax, at the rate given.', 'Use the factors given.'],
    checkpoints: [
      rupeeCheck('outlay', 'Outlay at the start', outlay, 'What has to be paid only if the firm goes ahead? The stock and debtors count too.'),
      rupeeCheck('dep', 'Depreciation of one year', dep, 'Start from the cost of the machine in place, and take off what it will be written down to.'),
      rupeeCheck('flow1', 'Cash flow after tax of year 1', at(flows, 0), 'Take off the lost contribution. Tax is charged after depreciation, but depreciation is not a payment.', (o) => at(cash, 0) - taxOn(at(cash, 0) - (o.dep ?? 0))),
      rupeeCheck('end', 'Cash of the last day, after tax', end, 'Compare the sale price with the value for tax. Then add what is released.'),
      rupeeCheck('pv', 'Present value of all inflows', npv + outlay, 'The cash of the last day belongs with year 4.'),
      rupeeCheck('npv', 'Net present value', npv, 'Take off the outlay.', (o) => (o.pv ?? 0) - (o.outlay ?? 0)),
    ],
    answer: [
      { text: `**(a) Outlay**\n${inr(price)} + ${inr(fixing)} + ${inr(wc)} = **${inr(outlay)}**.` },
      { text: `**(b) Yearly cash flow**\nDepreciation = (${inr(price + fixing)} − ${inr(scrap)}) ÷ 4 = ${inr(dep)} a year.`, tables: [
        byYear([['Cash profit (₹)', profits], ['After lost contribution (₹)', cash], ['After depreciation (₹)', cash.map((c) => c - dep)], [`Tax at ${tax}% (₹)`, taxes], ['Cash flow (₹)', flows]]),
      ] },
      { text: 'Tax is charged on what is left after depreciation. The cash flow is the figure after lost contribution, less the tax.' },
      { text: '**(c) Cash of the last day**', tables: [
        statement('Cash of the last day', ['Amount (₹)'], [
          ['Sale of the machine', sale],
          [gain > 0 ? `Less: tax on the gain of ${inr(gain)}` : `Add: tax saved by the loss of ${inr(-gain)}`, -saleTax],
          ['Working capital released', wc],
          ['**Cash of the last day**', end],
        ]),
      ] },
      { text: '**(d) Net present value**', tables: [
        closing(byYear([['Cash flow (₹)', all], [`Factor at ${k}%`, f.map((x) => factorText(x))], ['Present value (₹)', pvs]]), ['**Total**', '', '', `**${num(sum(pvs))}**`], ['Less: Outlay', '', '', num(outlay)], ['**NPV**', '', '', `**${inColumn(npv)}**`]),
      ] },
      { text: `Year 4 holds ${inr(at(flows, 3))} from the year’s work and ${inr(end)} from the last day.\n**Advice:** make the product, as NPV is **${signed(npv)}** and above nil.\n- The trial batch of ${inr(trial)} is left out. It is a sunk cost.\n- The office rent of ${inr(share)} is left out. It is the same with or without the product.\n- The lost contribution of ${inr(lost)} is counted. It is lost only because of the new product.` },
    ],
    guide: [
      step(1, `Outlay of ${inr(outlay)}, with installation and working capital`),
      step(0.5, `Depreciation of ${inr(dep)} a year`),
      step(0.5, 'Lost contribution taken off each year'),
      step(1, 'Tax of each of the four years, on the profit after depreciation'),
      step(0.5, 'Cash flow of each year, with depreciation not treated as a payment'),
      step(1, `Cash of the last day of ${inr(end)}, with ${gain > 0 ? 'tax on the gain' : 'tax saved by the loss'}`),
      step(1, `Net present value of ${inr(npv)}`),
      step(0.5, 'Advice that follows from the net present value'),
      step(1, 'Trial batch and office rent left out, with the reasons'),
    ],
    watch: [
      'Installation is a part of the cost that is written off, not a cost of year 1.',
      'Depreciation is taken off only to find the tax. Do not leave it out of the cash flow twice.',
      'Working capital comes back in full. It is not income, so no tax is charged on it.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const g = (re: RegExp) => grab(s, re);
  const [price, fixing, wc] = [g(/machine costs ₹ ([\d,]+),/), g(/and ₹ ([\d,]+) more to install/), g(/capital of ₹ ([\d,]+) is/)];
  const [lost, scrap, sale] = [g(/lose ₹ ([\d,]+) a year/), g(/down to ₹ ([\d,]+)\./), g(/sold for ₹ ([\d,]+) at/)];
  const t = g(/tax rate is (\d+)%/) / 100;
  const f = yearColumn(s, 'Factor');
  const dep = straightLine(price + fixing, scrap, 4);
  const flows = yearColumn(s, 'Cash profit').map((p) => (p - lost) * (1 - t) + dep * t);
  const end = sale * (1 - t) + scrap * t + wc;
  const pv = flows.reduce((v, x, i) => v + x * at(f, i), 0) + end * at(f, 3);
  const outlay = price + fixing + wc;
  return agrees(s, { outlay, dep, flow1: at(flows, 0), end, pv, npv: pv - outlay });
}

export const newLineUnit = unitsFor('F18')(1, 'A new product, from the file to the NPV', 'Outlay, yearly cash after tax, cash of the last day, NPV, and what is left out', { build, verify });
