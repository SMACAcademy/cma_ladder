/** T02.d5: three years of quarterly sales: centred four-quarter averages, ratios to them, relatives brought to 400%, and two forecasts. */
import { centredAverages } from '@/engine/operations/forecast';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { add, count, drawUntil, grab, percentCheck, pickSeller, plainCheck, printedColumn, unitCheck } from './T02.kit';
import { agrees, step, unitsFor } from './kit';

const Q = ['Q1', 'Q2', 'Q3', 'Q4'];
/** Rounds to a whole, or gives null where the figure lies too close to a half for a learner to round it safely. */
const safe = (x: number): number | null => (Math.abs(x - Math.floor(x) - 0.5) < 0.03 ? null : Math.round(x));

function build(rng: Rng): DeskSheet | null {
  const s = pickSeller(rng);
  const from = 2023;
  const got = drawUntil(() => {
    const rel = rng.shuffle(rng.pick([[80, 125, 110, 85], [70, 130, 105, 95], [120, 90, 65, 125], [75, 90, 115, 120]] as const));
    const [base, rise] = [8 * rng.int(50, 120), 8 * rng.int(1, 4)];
    // Multiples of 8, so that every centred average is whole.
    const xs = Array.from({ length: 12 }, (_, t) => 8 * Math.round(((base + rise * t) * (rel[t % 4] as number)) / 800 + rng.int(-1, 1)));
    const mid = centredAverages(xs) as number[];
    const ratio = xs.map((x, t) => (mid[t] ? safe((100 * x) / mid[t]) : null));
    const pairs = Q.map((_, q) => ratio.filter((_r, t) => t % 4 === q && t > 1 && t < 10));
    if (pairs.flat().includes(null)) return null;
    const mean = pairs.map((p) => add(p as number[]) / 2);
    const total = add(mean);
    if (total === 400 || Math.abs(total - 400) > 6) return null;
    const last = mean.map((m) => safe((m * 400) / total));
    if (last.includes(null) || add(last as number[]) !== 400) return null;
    const out = last as number[];
    const [hi, lo] = [out.indexOf(Math.max(...out)), out.indexOf(Math.min(...out))];
    if (out[hi] === mean[hi] || new Set(out).size < 4) return null;
    // The trend is printed in steps that keep the forecast whole.
    const trend = (q: number) => {
      const pace = [10, 20, 25, 50, 100].find((p) => (p * (out[q] as number)) % 100 === 0) as number;
      return pace * Math.round((base + rise * (12 + q)) / pace);
    };
    const [up, down] = [trend(hi), trend(lo)];
    if (up === down || up > down !== hi > lo) return null;
    return { xs, mid, ratio: ratio as number[], pairs: pairs as number[][], mean, total, out, hi, lo, up, down };
  });
  if (!got) return null;
  const { xs, mid, ratio, pairs, mean, total, out, hi, lo, up, down } = got;
  const trend = (q: number) => (q === hi ? up : down);
  const next = (q: number) => (trend(q) * (out[q] as number)) / 100;
  const four = (t: number) => add(xs.slice(t, t + 4));
  const year = (t: number) => `${from + Math.floor(t / 4)}, ${Q[t % 4]}`;
  const inside = (t: number) => t > 1 && t < 10;
  return {
    prompt: {
      text: `The table gives the sales of ${s.goods} by ${s.firm}, in units, for the quarters of three years.\n\n(a) Work out the centred four-quarter moving averages.\n(b) State the sales as percentages of these averages, and find the seasonal relative of each quarter. Adjust the four relatives, so that they add up to 400%.\n(c) A trend line gives ${count(trend(hi))} units for ${Q[hi]} of ${from + 3} and ${count(trend(lo))} units for ${Q[lo]}. Put the season in, and forecast these two quarters.\n(d) Why are the averages centred, and what do they do better than an average of all quarters?`,
      tables: [{ head: ['Year', ...Q], rows: [0, 1, 2].map((k) => [String(from + k), ...xs.slice(4 * k, 4 * k + 4).map(count)]) }],
    },
    conventions: ['Round the eight percentages, and later the adjusted relatives, to whole per cents. Do not round the averages in between.', 'Trend and season are multiplied. An average quarter has a relative of 100%.'],
    checkpoints: [
      plainCheck('first', `Centred average of ${Q[2]} of ${from}, in units`, mid[2] as number, 'Two sums of four quarters: one from the first quarter on, one from the second. Add them and divide by 8.'),
      plainCheck('last', `Centred average of ${Q[1]} of ${from + 2}, in units`, mid[9] as number, 'This is the last quarter with two quarters behind it and two ahead of it.'),
      percentCheck('high', `Adjusted relative of ${Q[hi]}`, out[hi] as number, 'Average of its two percentages × 400 ÷ sum of the four averages.'),
      percentCheck('low', `Adjusted relative of ${Q[lo]}`, out[lo] as number, 'Average of its two percentages × 400 ÷ sum of the four averages.'),
      unitCheck('nextHigh', `Forecast for ${Q[hi]} of ${from + 3}`, next(hi), 'Trend × relative.', (o) => (trend(hi) * (o.high ?? 0)) / 100),
      unitCheck('nextLow', `Forecast for ${Q[lo]} of ${from + 3}`, next(lo), 'Trend × relative.', (o) => (trend(lo) * (o.low ?? 0)) / 100),
    ],
    answer: [
      {
        text: '**(a) Centred averages, and (b) sales as percentages of them**\nA sum of four quarters has its middle between the second and the third of them. Two neighbouring sums together stand on one quarter. They hold eight quarters, so their total is divided by 8.',
        tables: [
          {
            caption: 'Ratio to the centred moving average',
            head: ['Quarter', 'Sales', 'Four quarters, earlier sum', 'Four quarters, later sum', 'Both ÷ 8', 'Sales as % of it'],
            rows: xs.map((x, t) => [year(t), count(x), ...(inside(t) ? [count(four(t - 2)), count(four(t - 1)), count(mid[t] as number), `${ratio[t]}%`] : ['–', '–', '–', '–'])]),
          },
        ],
      },
      { text: `First line: the earlier sum runs from ${Q[0]} to ${Q[3]} of ${from}, ${count(four(0))}. The later sum runs from ${Q[1]} of ${from} to ${Q[0]} of ${from + 1}, ${count(four(1))}. (${count(four(0))} + ${count(four(1))}) ÷ 8 = **${count(mid[2] as number)}**. The last average, for ${Q[1]} of ${from + 2}, is **${count(mid[9] as number)}**. The first two and the last two quarters get none.` },
      {
        text: '**(b) Seasonal relatives**',
        tables: [
          {
            caption: 'From two percentages to one relative',
            head: ['', ...Q, 'Sum'],
            rows: [
              ['Earlier percentage', ...pairs.map((p) => `${p[0]}%`), ''],
              ['Later percentage', ...pairs.map((p) => `${p[1]}%`), ''],
              ['Average', ...mean.map((m) => `${m}%`), `${total}%`],
              [`**Adjusted: × 400 ÷ ${total}**`, ...out.map((r) => `**${r}%**`), '**400%**'],
            ],
          },
        ],
      },
      { text: `**(c) Forecasts for ${from + 3}**\n${Q[hi]}: ${count(trend(hi))} × ${out[hi]}% = **${count(next(hi))} units**.\n${Q[lo]}: ${count(trend(lo))} × ${out[lo]}% = **${count(next(lo))} units**.` },
      { text: '**(d) Why centred?**\nWith four quarters, an average falls between two quarters. No sales figure belongs there. The mean of two neighbouring averages stands on a quarter and can be compared with its sales. The centred average also moves along with the trend, so growth is not mistaken for season. An average of all quarters stays the same for three years, and makes the later quarters look stronger than they are.' },
    ],
    guide: [
      step(1, 'Sums of four quarters, each moved on by one quarter'),
      step(1, `Centred averages set against the right quarters, from ${count(mid[2] as number)} to ${count(mid[9] as number)}`),
      step(1, 'Eight percentages of sales to centred average'),
      step(1, `Average of the two percentages of each quarter, ${total}% together`),
      step(1, `Relatives adjusted to ${out.map((r) => `${r}%`).join(', ')}`),
      step(1, `Forecasts of ${count(next(hi))} and ${count(next(lo))} units`),
      step(1, 'Reason for centring, and the advantage where there is a trend'),
    ],
    watch: [
      'A centred average belongs to the middle of its quarters, not to the last one.',
      `Without the adjustment, the four relatives add to ${total}%, and the year as a whole would be forecast wrongly.`,
      'Three years of figures give two percentages for each quarter, not three.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const cols = [1, 2, 3, 4].map((c) => printedColumn(s, c));
  const y = [0, 1, 2].flatMap((k) => cols.map((c) => c[k] as number));
  if (y.length !== 12) return false;
  // Mean of two neighbouring averages, each of four quarters.
  const avg = (t: number) => ((y[t] as number) + (y[t + 1] as number) + (y[t + 2] as number) + (y[t + 3] as number)) / 4;
  const centre = (t: number) => (avg(t - 2) + avg(t - 1)) / 2;
  const share = (t: number) => Math.round(((y[t] as number) / centre(t)) * 100);
  const own = [(share(4) + share(8)) / 2, (share(5) + share(9)) / 2, (share(2) + share(6)) / 2, (share(3) + share(7)) / 2];
  const out = own.map((r) => Math.round((400 * r) / add(own)));
  const [high, low] = [Math.max(...out), Math.min(...out)];
  const [t1, t2] = [grab(s, /gives ([\d,]+) units for/), grab(s, /and ([\d,]+) units for/)];
  return agrees(s, { first: centre(2), last: centre(9), high, low, nextHigh: (t1 * high) / 100, nextLow: (t2 * low) / 100 }) && s.prompt.text.includes(`units for Q${out.indexOf(high) + 1} of`) && s.prompt.text.includes(`units for Q${out.indexOf(low) + 1}.`);
}

export const centredUnit = unitsFor('T02')(5, 'Seasonal relatives by centred moving averages', 'Centred averages of three years, sales as percentages of them, relatives brought to 400%, and two forecasts', { build, verify });
