/** F18.d4: a replacement in which tax looks at each machine by itself, so the sale of the old one gives a gain or a loss. */
import { annuityFactor, pvFactor } from '@/engine/finance/investment';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { factorText, grab, rupeeCheck, signed, statement } from './finance.kit';
import { agrees, clean, inr, pickFirm, step, unitsFor } from './kit';

const MACHINES = ['a printing press', 'an oven', 'a moulding machine', 'a stitching machine', 'a grinding machine', 'a filling machine'] as const;

function build(rng: Rng): DeskSheet | null {
  const firm = pickFirm(rng);
  const machine = rng.pick(MACHINES);
  const k = rng.pick([10, 12, 14, 15]);
  const tax = rng.pick([25, 30, 40]);
  const [a, f] = [annuityFactor(k, 5, 3), pvFactor(k, 5, 3)];
  const used = rng.pick([3, 5]);
  const life = used + 5;
  const oldDep = rng.step(30_000, 70_000, 5000);
  const book = oldDep * 5;
  const gap = rng.pick([1, -1, -1]) * rng.step(20_000, 100_000, 10_000);
  const sale = book + gap;
  const due = (gap * tax) / 100;
  const price = rng.step(900_000, 1_600_000, 50_000);
  const scrap = rng.pick([50_000, 100_000]);
  const newDep = (price - scrap) / 5;
  const wc = rng.step(20_000, 60_000, 10_000);
  const saving = rng.step(220_000, 480_000, 10_000);
  const net = price + wc - sale + due;
  const more = newDep - oldDep;
  const flow = saving - ((saving - more) * tax) / 100;
  const pv = Math.round(flow * a) + Math.round((scrap + wc) * f);
  const npv = pv - net;
  const size = Math.abs(npv);
  if (sale < 80_000 || !clean(net, more, flow, Math.abs(due)) || saving <= more || size < 12_000 || size > 180_000) return null;
  const go = npv > 0;
  const gain = gap > 0;

  return {
    prompt: {
      text: `${firm} bought ${machine} ${used} years ago for ${inr(oldDep * life)}. It is written off to nil by equal amounts over ${life} years. It can be sold today for ${inr(sale)}, or used for 5 more years, after which it will be worth nothing.\n\nA new machine would do the same work and save ${inr(saving)} a year of cash costs, before tax. It costs ${inr(price)} in place. It will be written off by equal amounts over 5 years to ${inr(scrap)}, and sold for that sum. It needs ${inr(wc)} more working capital, which is released at the end. The tax rate is ${tax}% and the cost of capital is ${k}%. At ${k}%, the annuity factor for 5 years is ${factorText(a)}, and the factor for year 5 alone is ${factorText(f)}.\n\n(a) Find the net outlay of the replacement.\n(b) Find the extra cash flow after tax of each year.\n(c) Find the net present value, and advise the firm.\n(d) The works manager says: “The old machine still stands in our books at ${inr(book)}. We cannot replace it before that is written off.” Do you agree?`,
    },
    conventions: [
      'Tax looks at each machine by itself, and uses the depreciation stated. Gains are taxed, and losses save tax, at the rate given.',
      'The tax on today’s sale counts as cash of today. Yearly flows come at the end of each year.',
      'The firm has enough profit for every tax saving. Work to the nearest rupee.',
    ],
    checkpoints: [
      rupeeCheck('book', 'Value for tax of the old machine today', book, 'How many of its years are still to be written off?'),
      rupeeCheck('net', 'Net outlay', net, 'New machine and working capital, less what the old machine brings in after tax.', (o) => price + wc - sale + ((sale - (o.book ?? 0)) * tax) / 100),
      rupeeCheck('more', 'Extra depreciation of one year', more, 'The charge on the old machine stops when it is sold.'),
      rupeeCheck('flow', 'Extra cash flow after tax of one year', flow, 'Tax falls on the saving less the extra depreciation. Depreciation itself is not a payment.', (o) => saving - ((saving - (o.more ?? 0)) * tax) / 100),
      rupeeCheck('pv', 'Present value of the extra flows', pv, 'Two sums come back at the end of year 5. They take the factor of that year alone.', (o) => (o.flow ?? 0) * a + (scrap + wc) * f, 3),
      rupeeCheck('size', 'Net present value, without its sign', size, 'Compare the present value with the net outlay.', (o) => Math.abs((o.pv ?? 0) - (o.net ?? 0)), 3),
    ],
    answer: [
      { text: `**(a) Net outlay**\nValue for tax of the old machine: ${inr(oldDep * life)} × 5/${life} = ${inr(book)}. The sale at ${inr(sale)} gives a ${gain ? 'gain' : 'loss'} of ${inr(Math.abs(gap))}. At ${tax}%, that ${gain ? 'costs' : 'saves'} ${inr(Math.abs(due))} of tax.`, tables: [
        statement('Net outlay', ['Amount (₹)'], [
          ['New machine in place', price],
          ['Add: working capital', wc],
          ['Less: sale of the old machine', -sale],
          [gain ? 'Add: tax on the gain' : 'Less: tax saved by the loss', due],
          ['**Net outlay**', net],
        ]),
      ] },
      { text: `**(b) Extra cash flow of each year**\nDepreciation: new (${inr(price)} − ${inr(scrap)}) ÷ 5 = ${inr(newDep)}, old ${inr(oldDep)}, so ${inr(more)} more.`, tables: [
        statement('Extra cash flow of one year', ['Amount (₹)'], [
          ['Saving in cash costs', saving],
          ['Less: extra depreciation', -more],
          ['Extra taxable profit', saving - more],
          [`Less: tax at ${tax}%`, -((saving - more) * tax) / 100],
          ['Add: extra depreciation, which is not a payment', more],
          ['**Extra cash flow**', flow],
        ]),
      ] },
      { text: '**(c) Net present value**', tables: [
        statement('Net present value', ['Amount (₹)'], [
          [`Yearly cash: ${inr(flow)} × ${factorText(a)}`, Math.round(flow * a)],
          [`Sale and working capital in year 5: ${inr(scrap + wc)} × ${factorText(f)}`, Math.round((scrap + wc) * f)],
          ['**Present value**', pv],
          ['Less: net outlay', -net],
          ['**NPV**', npv],
        ]),
      ] },
      { text: `**Advice:** ${go ? 'replace the machine' : 'keep the old machine'}. NPV is **${signed(npv)}**, so the savings are worth ${go ? 'more' : 'less'} than they cost.` },
      { text: `**(d) The value in the books**\nNo. What was paid for the old machine is a sunk cost, and so is the part that is not written off yet. The money is gone whether the firm keeps the machine or sells it. The value of ${inr(book)} matters in two ways only. It decides the tax on the sale, and it shows the yearly charge that stops. Both are in the figures above. The choice rests on the net present value.` },
    ],
    guide: [
      step(0.5, `Value for tax of the old machine, ${inr(book)}`),
      step(1, `${gain ? 'Tax on the gain' : 'Tax saved by the loss'}, ${inr(Math.abs(due))}`),
      step(1, `Net outlay of ${inr(net)}, with the working capital`),
      step(1, `Extra depreciation of ${inr(more)}, new less old`),
      step(1, `Extra cash flow of ${inr(flow)} a year`),
      step(0.5, 'Sale of the new machine and release of working capital in year 5'),
      step(1, `Net present value of ${signed(npv)}, and advice that follows from it`),
      step(1, 'Value in the books explained as a sunk cost that matters only for tax'),
    ],
    watch: [
      gain ? 'A gain on the old machine costs tax, so it makes the net outlay larger.' : 'A loss on the old machine saves tax, so it makes the net outlay smaller.',
      'Take the old machine’s yearly charge off the new one’s. Only the extra depreciation saves extra tax.',
      'If the old machine were in a block that goes on, its sale would give no gain or loss today. Read which case the question sets.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const g = (re: RegExp) => grab(s, re);
  const [used, cost, life, sale] = [g(/ (\d+) years ago/), g(/years ago for ₹ ([\d,]+)/), g(/amounts over (\d+) years\. It can/), g(/sold today for ₹ ([\d,]+)/)];
  const [saving, price, scrap, wc] = [g(/save ₹ ([\d,]+)/), g(/costs ₹ ([\d,]+) in place/), g(/over 5 years to ₹ ([\d,]+)/), g(/needs ₹ ([\d,]+) more/)];
  const t = g(/tax rate is (\d+)%/) / 100;
  const [a, f] = [g(/5 years is (\d\.\d+)/), g(/alone is (\d\.\d+)/)];
  const [was, now] = [cost / life, (price - scrap) / 5];
  const book = cost - used * was;
  const net = Math.round(price + wc - (sale * (1 - t) + book * t));
  // Saving after tax, and the tax shield of the extra charge.
  const flow = Math.round(saving * (1 - t) + (now - was) * t);
  const pv = Math.round(flow * a) + Math.round((scrap + wc) * f);
  return life - used === 5 && agrees(s, { book, net, more: now - was, flow, pv, size: Math.abs(pv - net) });
}

export const oldAloneUnit = unitsFor('F18')(4, 'An old machine with a value of its own', 'Tax on the sale of the old machine, net outlay, extra depreciation and cash, NPV, and the value in the books', { build, verify });
