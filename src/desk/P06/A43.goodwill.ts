/** A43.d2: goodwill by three methods from profits that need correcting, and the entries when the newcomer brings only a part of the premium. */
import { averageProfit, goodwillByAverage, goodwillBySuperProfit, goodwillFromSuperProfit, superProfit } from '@/engine/accounting/partnership';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { grab, journal, money, people, ratioIn, sum } from './A42.kit';
import { agrees, clean, figure, inr, num, pickFirm, step, unitsFor } from './kit';

const L = { profit: 'Profit in the books' } as const;
const YEARS = ['2023-24', '2024-25', '2025-26'] as const;

function build(rng: Rng): DeskSheet | null {
  const [a, b, c] = people(rng, 3) as [string, string, string];
  const old = rng.pick([[3, 2], [2, 1], [5, 3], [3, 1], [1, 1]] as const) as readonly number[];
  const k = rng.pick([4, 5, 6]);
  const [fire, sale, van] = [rng.step(6000, 24_000, 1000), rng.step(5000, 18_000, 1000), rng.step(20_000, 60_000, 5000)];
  const wear = (van * 10) / 100;
  const pay = rng.step(24_000, 60_000, 6000);
  const rate = rng.pick([10, 12, 15]);
  const [assets, debts] = [rng.step(6_00_000, 11_00_000, 10_000), rng.step(60_000, 1_60_000, 10_000)];
  const net = assets - debts;
  // Every later figure is exact when the super profit is a multiple of this.
  const part = 60 * k * sum(old);
  const extra = part * rng.int(Math.ceil(24_000 / part), Math.floor(80_000 / part));
  const avg = extra + (net * rate) / 100;
  const near = () => 1000 * Math.round((avg + pay + rng.step(-24_000, 24_000, 1000)) / 1000);
  const [first, second] = [near(), near()];
  const books = [first, second, 3 * avg - (first + fire - sale + second + van - wear) + 3 * pay];
  // The fire was in the first year, the sale in the second; the van was bought on the first day of the last year.
  const fixed = [first + fire - pay, second - sale - pay, (books[2] ?? 0) + van - wear - pay];
  const [y1, y2] = [2, rng.pick([3, 4])];
  const [byAvg, bySuper, byCap] = [goodwillByAverage(avg, y1), goodwillBySuperProfit(extra, y2), goodwillFromSuperProfit(extra, rate)];
  const premium = bySuper / k;
  const paid = premium / 2;
  const [pa, pb] = old.map((x) => (premium * x) / sum(old)) as [number, number];
  if (averageProfit(fixed) !== avg || superProfit(avg, net, rate) !== extra || !clean(...fixed, ...books, avg, extra, byCap, premium, paid, pa, pb, pa / 2, pb / 2) || Math.min(...books) < 40_000) return null;
  const brings = rng.step(1_00_000, 2_50_000, 10_000);

  return {
    prompt: {
      text: `${a} and ${b} share the profits of ${pickFirm(rng)} ${old.join(':')}. They want to value the goodwill, as ${c} is to be admitted on 1 April 2026 for a 1/${k} share. The old partners keep their ratio between themselves. The profits of three years are given below. It is found that:\n- the profit of 2023-24 is after charging a loss by fire of ${inr(fire)}\n- the profit of 2024-25 includes a gain of ${inr(sale)} on the sale of an old machine\n- a van bought for ${inr(van)} on 1 April 2025 was charged to expenses; vans are depreciated at 10% a year\n- fair pay of ${inr(pay)} a year for the two partners has not been charged in any year.\n\nOn 31 March 2026 the assets, with the van at its proper value and without goodwill, are ${inr(assets)} and the outside liabilities ${inr(debts)}. Similar firms earn ${rate}% on capital employed.\n\n(a) Find the average of the corrected profits.\n(b) Value the goodwill at ${y1} years’ purchase of the average profit, at ${y2} years’ purchase of the super profit, and by capitalising the super profit.\n(c) The partners choose the second method. ${c} brings ${inr(brings)} as capital, but only half of the premium. Pass the journal entries for the premium and the capital.`,
      tables: [{ caption: 'Amounts in ₹', head: ['Particulars', ...YEARS], rows: [[L.profit, ...books.map(num)]] }],
    },
    conventions: ['Capital employed is the assets less the outside liabilities on 31 March 2026.', `Goodwill is not kept in the books. The missing half of the premium is debited to the Capital Account of ${c}.`],
    checkpoints: [
      money('avg', 'Average of the corrected profits', avg, 'Four corrections, one of them in all three years.'),
      money('extra', 'Super profit', extra, 'Deduct the normal return on capital employed.', (o) => (o.avg ?? 0) - (net * rate) / 100),
      money('goodwill', 'Goodwill from years’ purchase of the super profit', bySuper, 'The super profit for the agreed number of years.', (o) => (o.extra ?? 0) * y2),
      money('cap', 'Goodwill by capitalising the super profit', byCap, 'The capital that would normally earn this super profit.', (o) => ((o.extra ?? 0) * 100) / rate),
      money('first', `Credited to ${a} in all for the premium`, pa, `The whole share of ${c}, paid or not, divided in the sacrificing ratio.`, (o) => ((o.goodwill ?? 0) / k) * ((old[0] ?? 0) / sum(old))),
    ],
    answer: [
      {
        text: '**(a)**',
        tables: [{
          caption: 'Corrected profits (₹)',
          head: ['Particulars', ...YEARS],
          rows: [
            [L.profit, ...books.map(num)], ['Add: loss by fire', num(fire), '', ''], ['Less: gain on sale of machine', '', `(${num(sale)})`, ''], ['Add: cost of the van', '', '', num(van)],
            ['Less: depreciation of the van, 10%', '', '', `(${num(wear)})`], ['Less: pay of the partners', ...YEARS.map(() => `(${num(pay)})`)], ['**Corrected profit**', ...fixed.map((x) => `**${num(x)}**`)],
          ],
        }],
      },
      {
        text: [
          `Average: ${inr(sum(fixed))} ÷ 3 = ${inr(avg)}.`,
          '',
          '**(b)**',
          `1. Average profit: ${inr(avg)} × ${y1} = **${inr(byAvg)}**.`,
          `2. Capital employed: ${inr(assets)} − ${inr(debts)} = ${inr(net)}. Normal profit at ${rate}%: ${inr((net * rate) / 100)}. Super profit: ${inr(avg)} − ${inr((net * rate) / 100)} = ${inr(extra)}. Goodwill: ${inr(extra)} × ${y2} = **${inr(bySuper)}**.`,
          `3. Capitalised super profit: ${inr(extra)} × 100/${rate} = **${inr(byCap)}**.`,
        ].join('\n'),
      },
      {
        text: `**(c)** Share of ${c} in the goodwill: ${inr(bySuper)} × 1/${k} = ${inr(premium)}, of which ${inr(paid)} is paid.`,
        tables: [journal('Journal, 1 April 2026', [
          { dr: [['Bank', brings + paid]], cr: [[`${c}’s Capital`, brings], ['Premium for Goodwill', paid]], why: `Being the capital and half of the premium brought in by ${c}` },
          { dr: [['Premium for Goodwill', paid], [`${c}’s Capital`, premium - paid]], cr: [[`${a}’s Capital`, pa], [`${b}’s Capital`, pb]], why: `Being the full premium credited to the old partners in the sacrificing ratio, ${old.join(':')}, and the part not paid debited to ${c}` },
        ])],
      },
    ],
    guide: [
      step(1, 'Corrections for the fire and the sale, each with the right sign'),
      step(1, 'Cost of the van added back and its depreciation charged; pay of the partners in every year'),
      step(0.5, `Average profit of ${inr(avg)}`),
      step(0.5, `Goodwill of ${inr(byAvg)} from the average profit`),
      step(1, `Capital employed and super profit of ${inr(extra)}, with goodwill of ${inr(bySuper)}`),
      step(0.5, `Goodwill of ${inr(byCap)} by capitalising`),
      step(1, `First entry: bank with ${inr(brings + paid)}, split into capital and premium`),
      step(1, `Second entry: the full premium of ${inr(premium)} to the old partners`),
      step(0.5, 'Narrations that give the reason'),
    ],
    watch: [
      'A loss that will not come again is added back, and such a gain is taken off.',
      'The van is an asset, but its depreciation is an expense of the year.',
      `The old partners receive the full premium. What ${c} does not pay is charged to ${c}.`,
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const g = (re: RegExp) => grab(s, re);
  const van = g(/van bought for ₹ ([\d,]+)/);
  const books = sum([1, 2, 3].map((i) => figure(s, L.profit, i)));
  const avg = (books + g(/fire of ₹ ([\d,]+)/) - g(/gain of ₹ ([\d,]+)/) + van * 0.9) / 3 - g(/pay of ₹ ([\d,]+)/);
  const rate = g(/earn (\d+)%/) / 100;
  const extra = avg - (g(/goodwill, are ₹ ([\d,]+)/) - g(/liabilities ₹ ([\d,]+)/)) * rate;
  const goodwill = extra * Number(/at (\d) years’ purchase of the super/.exec(s.prompt.text)?.[1]);
  const [x = NaN, y = NaN] = ratioIn(s);
  const k = Number(/for a 1\/(\d) share/.exec(s.prompt.text)?.[1]);
  return agrees(s, Object.fromEntries(Object.entries({ avg, extra, goodwill, cap: extra / rate, first: (goodwill * x) / (k * (x + y)) }).map(([key, v]) => [key, Math.round(v * 100) / 100])));
}

export const goodwillUnit = unitsFor('A43')(2, 'Goodwill by three methods, and the premium', 'Corrected profits, three valuations and journal entries', { build, verify });
