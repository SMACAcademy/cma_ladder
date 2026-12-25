/** F18.d3: a tax block over three years, from a late purchase to the sale that empties it. */
import { pvFactors } from '@/engine/finance/investment';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { at, byYear, closing, factorText, grab, inColumn, rupeeCheck, statement, sum, tidy, yearColumn } from './finance.kit';
import { agrees, clean, inr, pickFirm, step, unitsFor } from './kit';

function build(rng: Rng): DeskSheet | null {
  const firm = pickFirm(rng);
  const [d, tax, k] = [rng.pick([20, 30, 40]), rng.pick([25, 30, 40]), rng.pick([10, 12, 14, 15])];
  const f = pvFactors(k, 3, 3);
  const open = rng.step(1_200_000, 2_600_000, 100_000);
  const bought = rng.step(400_000, 900_000, 50_000);
  const days = rng.int(70, 160);
  const sold = rng.step(200_000, 450_000, 50_000);
  const dep1 = tidy((open * d) / 100 + (bought * d) / 200);
  const close1 = open + bought - dep1;
  const dep2 = tidy(((close1 - sold) * d) / 100);
  const close2 = tidy(close1 - sold - dep2);
  const end = 10_000 * Math.round((close2 * rng.pick([0.55, 0.65, 0.75, 1.12, 1.2])) / 10_000);
  const gap = end - close2;
  const savings = [dep1, dep2, -gap].map((x) => tidy((x * tax) / 100));
  const pvs = savings.map((x, i) => Math.round(x * at(f, i)));
  const pv = sum(pvs);
  if (!clean(dep1, dep2, close2, ...savings.map(Math.abs)) || Math.abs(gap) < 30_000) return null;
  const gain = gap > 0;
  const word = gain ? 'gain' : 'loss';

  return {
    prompt: {
      text: `The machines of ${firm} form one tax block. Its written-down value is ${inr(open)} at the start of year 1. These things happen:\n\n- Year 1: a new machine is bought for ${inr(bought)} and used for ${days} days of the year.\n- Year 2: one of the old machines is sold for ${inr(sold)}.\n- Year 3: the firm closes the workshop and sells all the machines that are left for ${inr(end)}. It buys no others.\n\nDepreciation is ${d}% a year on the written-down value, and the tax rate is ${tax}%, on gains too.\n\n(a) Show the block for the three years, with the depreciation allowed.\n(b) Find the capital gain or loss of year 3. Say whether it is short-term or long-term.\n(c) Find the tax saved, or caused, in each year, and the present value of the three amounts at ${k}%.\n(d) How would year 3 differ if one small machine had been kept?`,
      tables: [byYear([[`Factor at ${k}%`, f.map((x) => factorText(x))]])],
    },
    conventions: ['Income tax rules of India, as in December 2026. Ignore additional depreciation.', 'The firm has enough profit, and enough other short-term gains, to use every deduction in its own year. Tax is settled at the end of each year.', 'Work to the nearest rupee.'],
    checkpoints: [
      rupeeCheck('dep1', 'Depreciation of year 1', dep1, 'The new machine was used for less than 180 days in its first year.'),
      rupeeCheck('dep2', 'Depreciation of year 2', dep2, 'Take the sale price out of the block before you use the rate.', (o) => ((open + bought - (o.dep1 ?? 0) - sold) * d) / 100),
      rupeeCheck('close2', 'Value of the block at the end of year 2', close2, 'Last year’s value, less the sale and the depreciation.', (o) => open + bought - (o.dep1 ?? 0) - sold - (o.dep2 ?? 0)),
      rupeeCheck('gap', 'Size of the capital gain or loss of year 3', Math.abs(gap), 'No depreciation is allowed for a year that ends with an empty block.', (o) => Math.abs(end - (o.close2 ?? 0))),
      rupeeCheck('pv', 'Present value of the tax saved, net', pv, 'Take the tax on each amount. A loss saves tax, and a gain costs tax.', (o) => Math.round(((o.dep1 ?? 0) * tax * at(f, 0) + (o.dep2 ?? 0) * tax * at(f, 1) + ((o.close2 ?? 0) - end) * tax * at(f, 2)) / 100), 5),
    ],
    answer: [
      { text: '**(a) The block**', tables: [
        statement('Block of machines', ['Year 1 (₹)', 'Year 2 (₹)', 'Year 3 (₹)'], [
          ['Value at the start', open, close1, close2],
          ['Add: purchase', bought, null, null],
          ['Less: sale price', null, -sold, -end],
          ['Value before depreciation', open + bought, close1 - sold, null],
          ['Less: depreciation', -dep1, -dep2, null],
          ['**Value at the end**', close1, close2, null],
        ]),
      ] },
      { text: `Year 1: ${d}% of ${inr(open)} is ${inr((open * d) / 100)}. The new machine was used for ${days} days, fewer than 180, so it gets half the rate: ${d / 2}% of ${inr(bought)} is ${inr((bought * d) / 200)}. Together, **${inr(dep1)}**.\nYear 2: ${d}% of ${inr(close1 - sold)} is **${inr(dep2)}**.\nYear 3: the block is empty at the end of the year, so no depreciation is allowed.` },
      { text: `**(b) Capital ${word}**\nThe sale brings ${inr(end)}, against a value of ${inr(close2)}. The ${word} is **${inr(Math.abs(gap))}**. It is short-term, however long the machines were held, as depreciation has been allowed on them.` },
      { text: '**(c) Tax and its present value**', tables: [
        closing(byYear([['Deduction, or gain in brackets (₹)', [dep1, dep2, -gap]], [`Tax at ${tax}% (₹)`, savings], [`Factor at ${k}%`, f.map((x) => factorText(x))], ['Present value (₹)', pvs]]), ['**Net saving**', '', '', '', `**${inColumn(pv)}**`]),
      ] },
      { text: `Depreciation saves tax in years 1 and 2. In year 3 the ${word} ${gain ? 'causes tax' : 'saves tax'}. Today the three are worth **${inr(pv)}** in all.` },
      { text: gain
        ? `**(d) If one machine had been kept**\nThe block would still have an asset. The price of ${inr(end)} is more than the whole value of the block, so the excess of ${inr(gap)} would be a short-term gain all the same. Nothing would be left in the block to depreciate.`
        : `**(d) If one machine had been kept**\nThe block would go on. The price of ${inr(end)} would only be taken off its value, and there would be no loss in year 3. The rest, ${inr(-gap)}, would stay in the block, and depreciation at ${d}% would be allowed on it, year after year. The tax saving would come more slowly.` },
    ],
    guide: [
      step(0.5, `Full rate on the opening value of ${inr(open)}`),
      step(1, `Half the rate on the new machine, and depreciation of ${inr(dep1)}`),
      step(1, `Sale taken out of the block, and depreciation of ${inr(dep2)} for year 2`),
      step(0.5, 'No depreciation in year 3, with the reason'),
      step(1, `Capital ${word} of ${inr(Math.abs(gap))}, named as short-term`),
      step(1, 'Tax of each year, with the right sign for year 3'),
      step(1, `Net present value of the tax saved, ${inr(pv)}`),
      step(1, 'What changes when the block is not empty'),
    ],
    watch: [
      'Half the rate applies only to the new machine, and only for its first year. From year 2 it is a part of the block like the rest.',
      'What leaves the block is the sale price, and not the old cost of the machine sold.',
      'A capital gain or loss on such assets is short-term, even after ten years of use.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const g = (re: RegExp) => grab(s, re);
  const [open, bought, sold, end] = [g(/value is ₹ ([\d,]+) at/), g(/bought for ₹ ([\d,]+) and/), g(/machines is sold for ₹ ([\d,]+)/), g(/are left for ₹ ([\d,]+)/)];
  const [d, t] = [g(/Depreciation is (\d+)%/) / 100, g(/tax rate is (\d+)%/) / 100];
  const f = yearColumn(s, 'Factor');
  const half = g(/used for (\d+) days/) < 180 ? 0.5 : 1;
  // Follow the older machines and the new one apart; the sum must be the same.
  const [old1, new1] = [open * (1 - d), bought * (1 - d * half)];
  const dep1 = tidy(open + bought - old1 - new1);
  const close2 = tidy((old1 + new1 - sold) * (1 - d));
  const dep2 = tidy((old1 + new1 - sold) * d);
  const pv = [dep1, dep2, close2 - end].reduce((v, x, i) => v + Math.round(tidy(x * t) * at(f, i)), 0);
  return agrees(s, { dep1, dep2, close2, gap: tidy(Math.abs(end - close2)), pv });
}

export const blockUnit = unitsFor('F18')(3, 'A block of machines until it is empty', 'Depreciation with a late purchase and a sale, the capital gain or loss, and the tax it moves', { build, verify });
