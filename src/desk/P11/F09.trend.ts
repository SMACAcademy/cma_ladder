/** F09.d3: trend percentages of sales, debtors and profit over four years, with a check on prices, and a reading. */
import { toDecimals } from '@/engine/math/round';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { table } from '@/content/rich';
import { agrees, figure, inr, num, percentCheck, pickFirm, plainCheck, rupeeCheck, step, unitsFor } from './F10.kit';

const YEARS = ['2023-24', '2024-25', '2025-26', '2026-27'] as const;

function build(rng: Rng): DeskSheet | null {
  const firm = pickFirm(rng);
  const slow = rng.bool();
  const sales = [100, rng.int(108, 114), rng.int(122, 130), rng.pick([143, 150, 154, 165])] as const;
  const price = rng.pick([110, 125].filter((p) => Number.isInteger((sales[3] * 100) / p)));
  if (price === undefined) return null;
  const debtors = slow ? ([100, rng.int(116, 124), rng.int(142, 155), rng.int(185, 210)] as const) : ([100, rng.int(102, 106), rng.int(108, 114), rng.int(115, 122)] as const);
  const profit = [100, rng.int(104, 109), rng.int(112, 118), rng.int(119, 126)] as const;
  const [us, ud, up] = [10_000 * rng.int(4, 12), 1000 * rng.int(5, 14), 1000 * rng.int(4, 9)];
  const volume = (sales[3] * 100) / price;
  const period = (i: 0 | 3) => (12 * debtors[i] * ud) / (sales[i] * us);
  const margin = (i: 0 | 3) => (100 * profit[i] * up) / (sales[i] * us);
  if (period(0) < 0.8 || period(3) > 5 || margin(0) < 4) return null;

  return {
    prompt: {
      text: `Figures of ${firm} for four years are given. All sales are on credit. The sales of 2025-26 have been lost, but their trend percentage was ${sales[2]}.\n(a) Prepare a table of trend percentages with 2023-24 as the base year.\n(b) Find the lost figure.\n(c) Selling prices in 2026-27 were ${price - 100}% higher than in 2023-24. By what percentage did the quantity sold grow?\n(d) Comment on the three trends in four or five lines.`,
      tables: [table(['Year', 'Net sales (₹)', 'Debtors at the year end (₹)', 'Net profit (₹)'], YEARS.map((y, i) => [y, i === 2 ? 'Lost' : num(sales[i]! * us), num(debtors[i]! * ud), num(profit[i]! * up)]))],
    },
    conventions: ['The mix of goods did not change. Closing debtors are used.'],
    checkpoints: [
      plainCheck('sales', 'Trend percentage of net sales, 2026-27', sales[3], 'Divide by the sales of the base year.'),
      plainCheck('debtors', 'Trend percentage of debtors, 2026-27', debtors[3], 'Divide by the debtors of the base year.'),
      plainCheck('gap', 'Points by which the trend of net profit lies below that of net sales, 2026-27', sales[3] - profit[3], 'Work out both trend percentages first.', (o) => (o.sales ?? NaN) - profit[3]),
      rupeeCheck('lost', 'Net sales of 2025-26', sales[2] * us, 'The trend percentage is a percentage of the base year.'),
      percentCheck('volume', 'Growth in quantity since 2023-24', volume - 100, 'Divide the trend of sales by the trend of prices.', (o) => ((o.sales ?? NaN) * 100) / price - 100),
    ],
    answer: [
      { text: '**(a) Trend percentages**', tables: [{ caption: 'Trend percentages, 2023-24 = 100', head: ['Year', 'Net sales', 'Debtors', 'Net profit'], rows: YEARS.map((y, i) => [y, String(sales[i]), String(debtors[i]), String(profit[i])]) }] },
      { text: `**(b) The lost figure**\n${num(100 * us)} × ${sales[2]} ÷ 100 = ${inr(sales[2] * us)}.` },
      { text: `**(c) Growth in quantity**\nTrend of sales ÷ trend of prices = ${sales[3]} ÷ ${price} × 100 = ${volume}. The quantity grew by **${volume - 100}%**, not by ${sales[3] - 100}%. The rest came from higher prices.` },
      { text: `**(d) What the trends say**\n**Sales and profit.** Sales are at ${sales[3]} and profit is at ${profit[3]}, so profit lies ${sales[3] - profit[3]} points behind. It was ${toDecimals(margin(0), 2)}% of sales in 2023-24 and is ${toDecimals(margin(3), 2)}% now. Costs have grown faster than sales.\n**Sales and debtors.** Debtors are at ${debtors[3]}. ${slow
        ? `They grew faster than sales, and customers now take ${toDecimals(period(3), 1)} months to pay against ${toDecimals(period(0), 1)} before. Ask for the age of the debts.`
        : `They grew more slowly than sales, and customers now take ${toDecimals(period(3), 1)} months to pay against ${toDecimals(period(0), 1)} before. Collection has improved. Ask if discounts for early payment have cut the profit.`}\n**Caution.** The picture depends on 2023-24 being a normal year. Compare it with the trade before judging.` },
    ],
    guide: [
      step(1, `Trend percentages of net sales, up to ${sales[3]}`),
      step(1, `Trend percentages of debtors and of net profit, up to ${debtors[3]} and ${profit[3]}`),
      step(1, `Lost sales of ${inr(sales[2] * us)}`),
      step(1, `Growth in quantity of ${volume - 100}%, by dividing the two trends`),
      step(1, 'Profit compared with sales, with the falling margin named'),
      step(1, `Debtors compared with sales: collection has become ${slow ? 'slower' : 'faster'}`),
      step(1, 'A caution on the base year or on comparison with the trade'),
    ],
    watch: [
      'Every percentage is taken on 2023-24. Do not use the year before as the base.',
      `In (c) do not take ${price - 100} from ${sales[3] - 100}. Quantity and price multiply, so divide.`,
      'In (d) compare the trends with one another. Each trend by itself only says that a figure rose.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const f = (y: string, c: number) => figure(s, y, c);
  const trend = (c: number) => Math.round((1e8 * f('2026-27', c)) / f('2023-24', c)) / 1e6;
  const third = Number(/trend percentage was (\d+)/.exec(s.prompt.text)?.[1]);
  const rise = Number(/were (\d+)% higher/.exec(s.prompt.text)?.[1]);
  return agrees(s, { sales: trend(1), debtors: trend(2), gap: Math.round(1e6 * (trend(1) - trend(3))) / 1e6, lost: (f('2023-24', 1) * third) / 100, volume: Math.round(1e6 * ((100 * trend(1)) / (100 + rise) - 100)) / 1e6 });
}

export const trendUnit = unitsFor('F09')(3, 'Four years and a lost figure', 'Trend percentages of sales, debtors and profit, growth without the price rise, and a reading', { build, verify });
