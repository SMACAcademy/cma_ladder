/** N16.d1: a whole question. Three years of quarters, centred averages, seasonal amounts, the next year, and overtime or a rented store for its peak. */
import { centredAverages } from '@/engine/operations/forecast';
import { levelToNil } from '@/engine/operations/timeSeries';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { agrees, inr, num, step, unitsFor } from './kit';
import { QUARTERS, SHORT, add, at, drawUntil, grab, plainCheck, quarterOf, readSeries, rupeeCheck, seriesTable, sg, total, twelveQuarters, yearName } from './N16.kit';

const WORKS = [
  { firm: 'Varshini Raincoats', goods: 'raincoats', one: 'raincoat', shape: [5, 45, -30, -20], watch: 'The rains may come early or late, and stock that is left over must wait a year.', saves: [100, 150] },
  { firm: 'Shishira Shawls', goods: 'woollen shawls', one: 'shawl', shape: [-35, -10, 50, -5], watch: 'A mild winter can leave shawls on the shelf, and patterns go out of fashion.', saves: [100, 150, 200] },
  { firm: 'Hemanta Geysers', goods: 'water heaters', one: 'heater', shape: [-30, -20, 50, 0], watch: 'New rules on power use may force a new model, and old stock would then lose value.', saves: [200, 250, 300] },
  { firm: 'Toshali Coolers', goods: 'air coolers', one: 'cooler', shape: [30, -40, -35, 45], watch: 'A rainy April can cut the demand of the dealers, and a rival has brought out a cheaper model.', saves: [200, 250, 300] },
  { firm: 'Panchang Prints', goods: 'boxes of wall calendars', one: 'box', shape: [-30, -20, 65, -15], watch: 'Calendars that are not sold by January are worth nothing.', saves: [100, 150] },
] as const;
const FROM = 2023;

function build(rng: Rng): DeskSheet | null {
  const k = rng.pick(WORKS);
  const base = rng.step(300, 800, 20);
  const rise = 2 * rng.int(2, 7);
  const sales = twelveQuarters(rng, base, rise, k.shape.map((s) => Math.round((s * base) / 100)), base > 500 ? 2 : 1);
  const trend = centredAverages(sales, 4).slice(2, 10) as number[];
  const gaps = trend.map((t, i) => at(sales, i + 2) - t);
  const pairs = [0, 1, 2, 3].map((q) => gaps.filter((_, i) => (i + 2) % 4 === q));
  const means = pairs.map((p) => total(p) / 2);
  const off = total(means);
  const [first, last] = [at(trend, 0), at(trend, 7)];
  const step7 = (last - first) / 7;
  if (off === 0 || off % 4 !== 0 || !means.every(Number.isInteger) || !Number.isInteger(step7) || step7 < 2) return null;
  if (trend.some((t, i) => i > 0 && t <= at(trend, i - 1)) || pairs.every((p) => p[0] === p[1])) return null;
  const amounts = levelToNil(means);
  const lines = [0, 1, 2, 3].map((q) => last + (3 + q) * step7);
  const next = lines.map((t, q) => t + at(amounts, q));
  const p = next.indexOf(Math.max(...next));
  const peak = at(next, p);
  const second = Math.max(...next.filter((_, q) => q !== p));
  const lowest = Math.ceil((second + 5) / 5) * 5;
  const highest = Math.floor((peak - 25) / 5) * 5;
  if (p === 0 || highest <= lowest) return null;
  const can = rng.step(lowest, highest, 5);
  const short = peak - can;
  const spare = can - at(next, p - 1);
  if (spare < short + 10) return null;
  const saves = rng.pick(k.saves);
  const keep = rng.step(20, 60, 10);
  const over = keep + saves;
  const even = Math.round((short * rng.int(55, 160)) / 100);
  const rent = even * saves;
  if (Math.abs(even - short) < 6 || even < 10) return null;
  const [store, extra] = [rent + short * keep, short * over];
  const renting = store < extra;
  const year = yearName(FROM + 3);
  const [peakName, beforeName] = [at(QUARTERS, p), at(QUARTERS, p - 1)];
  const missBy = Math.abs(short - even);
  return {
    prompt: {
      text: `The table shows how many ${k.goods} ${k.firm} has sold. The firm grows, but its season has kept about the same size in units.\n\nThe works can make ${num(can)} ${k.goods} in a quarter. For ${year}, the owner has two plans for the quarter in which this is not enough:\n- **Overtime** in that quarter. It costs ${inr(over)} more for each ${k.one}.\n- **A rented store.** The missing ${k.goods} are made in the quarter before, in normal hours. The rent is ${inr(rent)} for the season, whatever is stored. Keeping one ${k.one} costs ${inr(keep)} on top.\n\nBoth plans can cover any number that is missing, and no customer is to be turned away. All quarters begin without stock, apart from what the second plan stores.\n\nThe sales head warns: “${k.watch}”\n\n(a) Find the trend by centred four-quarter moving averages.\n(b) Find the seasonal amount of each quarter.\n(c) Forecast the four quarters of ${year}.\n(d) In which quarter is the works too small, and by how much? Compare the costs of the two plans.\n(e) At how many missing ${k.goods} do both plans cost the same, and from which number on is the store cheaper?\n(f) Advise the owner. Say also how far the forecast of this quarter may be wrong before your advice changes.`,
      tables: [seriesTable(sales, FROM)],
    },
    conventions: ['The parts are added: sales = trend + season + irregular part. The four seasonal amounts must add up to nil.', 'The trend goes on by its average rise between the first and the last centred average.'],
    checkpoints: [
      plainCheck('last', `Trend of ${quarterOf(9, FROM)}`, last, 'Add up two neighbouring sums of four quarters and divide by 8. This is the last quarter with a centred average.'),
      plainCheck('rise', 'Average rise of the trend in a quarter', step7, 'Eight trend values have seven steps between them.', (own) => ((own.last ?? 0) - first) / 7),
      plainCheck('season', `Seasonal amount of ${peakName}, after levelling`, at(amounts, p), 'Average the two differences of this quarter. Then take a fourth of the sum of all four averages off.'),
      plainCheck('peak', `Forecast for ${peakName} of ${year}`, peak, `Count the quarters from ${quarterOf(9, FROM)}. Then add the season.`, (own) => (own.last ?? 0) + (3 + p) * (own.rise ?? 0) + (own.season ?? 0)),
      rupeeCheck('extra', 'Cost of the overtime plan', extra, 'Only what the works cannot make in normal hours needs overtime.', (own) => ((own.peak ?? 0) - can) * over),
      rupeeCheck('store', 'Cost of the store plan', store, 'Rent plus the cost of keeping what is missing.', (own) => rent + ((own.peak ?? 0) - can) * keep),
    ],
    answer: [
      {
        text: `**(a) Trend**\nThe first sum of four quarters is ${add(sales.slice(0, 4).map(num))} = ${num(total(sales.slice(0, 4)))}, the second ${num(total(sales.slice(1, 5)))}. Both together ÷ 8 = ${num(first)}. This belongs to ${quarterOf(2, FROM)}. The others follow in the same way.`,
        tables: [{ head: ['Quarter', 'Sales', 'Sum of four', 'Trend', 'Sales − trend'], rows: sales.map((x, i) => [`${at(SHORT, i % 4)} ${yearName(FROM + Math.floor(i / 4))}`, num(x), i < 9 ? num(total(sales.slice(i, i + 4))) : '–', i < 2 || i > 9 ? '–' : num(at(trend, i - 2)), i < 2 || i > 9 ? '–' : sg(at(gaps, i - 2))]) }],
      },
      { text: 'Each sum stands in the row of its **first** quarter. The first two and the last two quarters have no centred average.' },
      {
        text: '**(b) Season**',
        tables: [{ head: ['Quarter', 'Differences', 'Average', 'Seasonal amount'], rows: SHORT.map((x, q) => [x, at(pairs, q).map(sg).join(' and '), sg(at(means, q)), `**${sg(at(amounts, q))}**`]) }],
      },
      { text: `The averages add up to ${sg(off)}. A fourth of this is ${sg(off / 4)}. It is taken off each quarter, so that the season adds up to nil.` },
      {
        text: `**(c) Forecast for ${year}**\nRise of the trend: (${num(last)} − ${num(first)}) ÷ 7 = **${step7}** a quarter. ${at(QUARTERS, 0)} of ${year} lies 3 quarters after the last trend value.`,
        tables: [{ head: ['Quarter', 'Trend', 'Season', 'Forecast'], rows: SHORT.map((x, q) => [x, `${num(last)} + ${3 + q} × ${step7} = ${num(at(lines, q))}`, sg(at(amounts, q)), `**${num(at(next, q))}**`]) }],
      },
      {
        text: `**(d) The peak**\nOnly ${peakName} needs more than ${num(can)}. The works is ${num(peak)} − ${num(can)} = **${num(short)}** ${k.goods} short. In the quarter before, ${num(can)} − ${num(at(next, p - 1))} = ${num(spare)} more can be made in normal hours, which is enough.`,
        tables: [{ head: ['Cost (₹)', 'Overtime', 'Store'], rows: [['Rent', '—', num(rent)], [`${num(short)} ${k.goods} at ${over} or ${keep}`, num(extra), num(short * keep)], ['**Total**', `**${num(extra)}**`, `**${num(store)}**`]] }],
      },
      { text: `The ${renting ? 'store' : 'overtime'} plan is cheaper by ${inr(Math.abs(store - extra))}. A mixture of both cannot be cheaper: once the rent is paid, each stored ${k.one} costs less than one made in overtime, and without a store there is no rent.` },
      { text: `**(e) Break-even**\nThe store saves ${inr(over)} − ${inr(keep)} = ${inr(saves)} on each ${k.one}. ${inr(rent)} ÷ ${inr(saves)} = **${num(even)}** ${k.goods}. At this number, both plans cost the same. From **${num(even + 1)}** on, the store is cheaper.` },
      {
        text: `**(f) Advice**\n${renting
          ? `Rent the store and make the ${num(short)} missing ${k.goods} from ${beforeName}. This saves ${inr(extra - store)}. The store stays the cheaper plan as long as more than ${num(even)} are missing. If the forecast of ${num(peak)} is ${num(missBy)} too high, both plans cost the same, and beyond that, overtime would have been cheaper. But this money is spent before the season begins.`
          : `Work overtime from ${peakName} and rent nothing. This saves ${inr(store - extra)}. The advice changes only if more than ${num(even)} are missing, that is, if the forecast of ${num(peak)} is more than ${num(missBy)} too low. Overtime also lets the owner wait and see how the season begins.`}\n${renting ? 'The warning of the sales head speaks for storing no more than the forecast asks for.' : 'The warning of the sales head speaks for waiting too: what is made late is not left over.'} The forecast takes it for granted that trend and season go on as in the last three years. ${!renting
          ? `The owner should compare the sales from April on with the forecast and correct it before ${peakName} begins.`
          : p === 1
            ? `The store is needed from April on, before any quarter of ${year} can be checked. So the owner should first ask the dealers what they are going to order.`
            : `The owner should compare the sales of the quarters before ${beforeName} with the forecast and correct it before the store is rented.`}`,
      },
    ],
    guide: [
      step(1, 'Eight centred averages, each against its own quarter'),
      step(0.5, 'Differences between sales and trend with their signs'),
      step(1, 'Average difference of each quarter, levelled to a sum of nil'),
      step(0.5, `Rise of the trend: ${step7} a quarter over seven steps`),
      step(1, `Four forecasts, with ${num(peak)} for the peak`),
      step(1, `Shortage of ${num(short)} and costs of ${inr(extra)} and ${inr(store)}`),
      step(0.5, `Same cost at ${num(even)} ${k.goods}, store cheaper from ${num(even + 1)} on`),
      step(0.5, `Advice for ${renting ? 'the store' : 'overtime'}, tied to the figures`),
      step(1, 'How far the forecast may be wrong, and what else to watch'),
    ],
    watch: [
      'The last trend value does not belong to the last quarter. Two more steps lead to the end of the year.',
      'Level the four seasonal amounts before you use them.',
      `The rent is paid in full, also for a single ${k.one}. So the answer depends on how many are missing.`,
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const xs = readSeries(s);
  // A centred average as one weighted mean of five quarters.
  const t = (i: number) => (at(xs, i - 2) + 2 * (at(xs, i - 1) + at(xs, i) + at(xs, i + 1)) + at(xs, i + 2)) / 8;
  const gap = (i: number) => at(xs, i) - t(i);
  const all = [2, 3, 4, 5, 6, 7, 8, 9].map(gap);
  const mean = [(gap(4) + gap(8)) / 2, (gap(5) + gap(9)) / 2, (gap(2) + gap(6)) / 2, (gap(3) + gap(7)) / 2].map((m) => m - total(all) / 8);
  const rise = (t(9) - t(2)) / 7;
  const next = mean.map((m, q) => t(9) + rise * (3 + q) + m);
  const [can, over, rent, keep] = [grab(s, /can make ([\d,]+)/), grab(s, /costs ₹ ([\d,]+) more for/), grab(s, /rent is ₹ ([\d,]+)/), grab(s, /costs ₹ ([\d,]+) on top/)];
  const short = next.map((n) => Math.max(0, n - can));
  const p = short.findIndex((x) => x > 0);
  return short.filter((x) => x > 0).length === 1
    && agrees(s, { last: t(9), rise, season: at(mean, p), peak: at(next, p), extra: at(short, p) * over, store: rent + at(short, p) * keep });
}
export const worksUnit = unitsFor('N16')(1, 'Overtime or a rented store?', 'Centred averages, seasonal amounts, a year ahead, and two plans for the quarter in which the works is too small', { build: drawUntil(build, 20000), verify });
