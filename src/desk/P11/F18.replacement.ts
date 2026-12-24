/** F18.d2: replacing a machine inside a tax block, judged by the flows that change. */
import { pvFactors, wdvCharges } from '@/engine/finance/investment';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { at, byYear, closing, dot, factorText, grab, inColumn, rupeeCheck, signed, sum, tidy, yearColumn } from './finance.kit';
import { agrees, clean, inr, num, pickFirm, step, unitsFor } from './kit';

const MACHINES = ['a kiln', 'a power loom', 'a bottling machine', 'a paint booth', 'a drying machine', 'a cutting machine'] as const;

function build(rng: Rng): DeskSheet | null {
  const firm = pickFirm(rng);
  const machine = rng.pick(MACHINES);
  const k = rng.pick([10, 12, 14, 15]);
  const [d, tax] = [rng.pick([10, 20, 40]), rng.pick([25, 30, 40])];
  const f = pvFactors(k, 4, 3);
  const oldSale = rng.step(150_000, 350_000, 50_000);
  const net = rng.step(800_000, 1_500_000, 50_000);
  const price = net + oldSale;
  const oldCost = rng.step(600_000, 900_000, 20_000);
  const [oldEnd, newEnd] = [rng.step(20_000, 60_000, 10_000), rng.step(150_000, 350_000, 10_000)];
  const saving = rng.step(240_000, 520_000, 10_000);
  const paid = oldSale * rng.pick([3, 4]);
  const keep = saving - (saving * tax) / 100;
  const deps = wdvCharges(net, d, 4).map(tidy);
  const shields = deps.map((x) => tidy((x * tax) / 100));
  const flows = shields.map((x) => tidy(x + keep));
  const last = newEnd - oldEnd;
  const all = flows.map((x, i) => (i === 3 ? tidy(x + last) : x));
  const pvs = all.map((x, i) => Math.round(x * at(f, i)));
  const pv = sum(pvs);
  const npv = pv - net;
  const size = Math.abs(npv);
  if (!clean(...deps, ...shields, ...flows, keep) || size < 15_000 || size > 200_000) return null;
  const go = npv > 0;

  return {
    prompt: {
      text: `${firm} uses ${machine} that it bought some years ago for ${inr(paid)}. It can be sold today for ${inr(oldSale)}, or used for 4 more years and then sold for ${inr(oldEnd)}. A new machine does the same work. It costs ${inr(price)} in all, and can be sold for ${inr(newEnd)} after 4 years.\n\nRunning costs, in cash, are ${inr(oldCost + saving)} a year with the old machine and ${inr(oldCost)} with the new one. For tax, both belong to a block with many other machines. Depreciation is ${d}% a year on the written-down value. The tax rate is ${tax}% and the cost of capital is ${k}%.\n\n(a) Find the net outlay of the replacement.\n(b) Find the extra depreciation and the extra cash flow after tax of each year.\n(c) Find the net present value of the replacement, and advise the firm.\n(d) Why does the sale of the old machine cause no gain or loss for tax? What part does its first cost play?`,
      tables: [byYear([[`Factor at ${k}%`, f.map((x) => factorText(x))]])],
    },
    conventions: [
      'The exchange takes place at the start of a tax year. Yearly flows come at the end of each year.',
      'A sale after 4 years takes place on the day after year 4 ends. Take its price as cash of year 4. Leave out its effect on tax, and every tax effect after year 4.',
      'The firm has enough profit for every tax saving. Work to the nearest rupee.',
    ],
    checkpoints: [
      rupeeCheck('net', 'Net outlay', net, 'What does the firm pay, less what the old machine brings in today?'),
      rupeeCheck('dep1', 'Extra depreciation of year 1', at(deps, 0), 'The block grows by the price of the new machine less the sale price of the old one.', (o) => ((o.net ?? 0) * d) / 100),
      rupeeCheck('flow1', 'Extra cash flow of year 1', at(flows, 0), 'Take the saving in running costs after tax. Then add the tax saved by the extra depreciation.', (o) => keep + ((o.dep1 ?? 0) * tax) / 100),
      rupeeCheck('flow4', 'Extra cash flow of year 4, with the sales', at(all, 3), 'The extra depreciation has fallen for three years. One sale price is gained and another is given up.', undefined, 3),
      rupeeCheck('pv', 'Present value of the extra flows', pv, 'Each extra flow × the factor of its own year.', undefined, 5),
      rupeeCheck('size', 'Net present value, without its sign', size, 'Compare the present value with the net outlay.', (o) => Math.abs((o.pv ?? 0) - (o.net ?? 0)), 5),
    ],
    answer: [
      { text: `**(a) Net outlay**\n${inr(price)} − ${inr(oldSale)} = **${inr(net)}**. This is also the growth of the block.` },
      { text: `**(b) Extra flows**\nSaving in running costs: ${inr(oldCost + saving)} − ${inr(oldCost)} = ${inr(saving)}. After tax at ${tax}%, ${inr(keep)} is kept.\nSale prices at the end: ${inr(newEnd)} gained, ${inr(oldEnd)} given up, so ${inr(last)} more.`, tables: [
        byYear([['Extra depreciation (₹)', deps], ['Tax saved by it (₹)', shields], ['Saving after tax (₹)', flows.map(() => keep)], ['Sales (₹)', [0, 0, 0, last]], ['Extra cash flow (₹)', all]]),
      ] },
      { text: '**(c) Net present value**', tables: [
        closing(byYear([['Extra cash flow (₹)', all], [`Factor at ${k}%`, f.map((x) => factorText(x))], ['Present value (₹)', pvs]]), ['**Total**', '', '', `**${num(pv)}**`], ['Less: Net outlay', '', '', num(net)], ['**NPV**', '', '', `**${inColumn(npv)}**`]),
      ] },
      { text: `**Advice:** ${go ? 'replace the machine' : 'keep the old machine'}. NPV is **${signed(npv)}**, so the savings are worth ${go ? 'more' : 'less'} than they cost.` },
      { text: `**(d) Tax and the first cost**\nTax treats the block as one sum. Other machines remain in it, so the sale price of ${inr(oldSale)} is only taken off the block. That lowers later depreciation, which the sheet has allowed for.\nThe first cost of ${inr(paid)} is sunk. It is the same whether the firm replaces the machine or not.` },
    ],
    guide: [
      step(1, `Net outlay of ${inr(net)}`),
      step(1, `Saving in running costs of ${inr(keep)} a year after tax`),
      step(1, `Extra depreciation worked on ${inr(net)}, falling by ${d}% a year`),
      step(1, 'Tax saved by it added to the yearly flows'),
      step(0.5, `Sale prices at the end brought in as a difference of ${inr(last)}`),
      step(1, `Net present value of ${signed(npv)}`),
      step(0.5, 'Advice that follows from the net present value'),
      step(1, 'Block and sunk cost explained'),
    ],
    watch: [
      'The old machine’s later sale price is given up when it is sold today. It must come off the flows of year 4.',
      'Do not work out a gain or loss on the old machine. It has no value of its own in the block.',
      'Compare the two courses once. Do not count the full running cost of the new machine and the saving as well.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const g = (re: RegExp) => grab(s, re);
  const [oldSale, oldEnd, price, newEnd] = [g(/sold today for ₹ ([\d,]+)/), g(/then sold for ₹ ([\d,]+)/), g(/costs ₹ ([\d,]+) in all/), g(/can be sold for ₹ ([\d,]+) after/)];
  const [was, now, d, t] = [g(/are ₹ ([\d,]+) a year with the old/), g(/and ₹ ([\d,]+) with the new/), g(/Depreciation is (\d+)%/) / 100, g(/tax rate is (\d+)%/) / 100];
  const f = yearColumn(s, 'Factor');
  let block = price - oldSale;
  const flows: number[] = [];
  const first = block * d;
  for (let y = 1; y <= 4; y += 1) {
    const dep = block * d;
    block -= dep;
    // Extra profit is taxed; depreciation is then added back.
    flows.push((was - now - dep) * (1 - t) + dep + (y === 4 ? newEnd - oldEnd : 0));
  }
  const pv = flows.reduce((v, x, i) => v + Math.round(tidy(x) * at(f, i)), 0);
  const net = price - oldSale;
  return agrees(s, { net, dep1: tidy(first), flow1: tidy(at(flows, 0)), flow4: tidy(at(flows, 3)), pv, size: Math.abs(pv - net) }) && dot(flows, f) > 0;
}

export const replacementUnit = unitsFor('F18')(2, 'Should the old machine go?', 'Net outlay, extra depreciation on the block, extra cash flows, NPV and advice', { build, verify });
