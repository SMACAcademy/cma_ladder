/** N16.d2: a line through eight quarters, seasonal indices by ratio to trend, the last jump without its season, and how many people to engage. */
import { fitLine } from '@/engine/operations/forecast';
import { toDecimals } from '@/engine/math/round';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { agrees, num, step, unitsFor } from './kit';
import { SHORT, at, drawUntil, grab, plainCheck, quarterOf, readSeries, seriesTable, sg, total, yearName } from './N16.kit';

const FIRMS = [
  { firm: 'Lokayat Movers', does: 'moves households from town to town', goods: 'moves', people: 'crews', one: 'crew', work: 'carry out', shape: [85, 90, 120, 105] },
  { firm: 'Sugandhini Tailors', does: 'sews school uniforms and suits', goods: 'pieces', people: 'tailors', one: 'tailor', work: 'sew', shape: [135, 80, 95, 90] },
  { firm: 'Nirjhara Pumps', does: 'repairs water pumps', goods: 'pumps', people: 'fitters', one: 'fitter', work: 'repair', shape: [125, 75, 90, 110] },
  { firm: 'Kasauti Surveys', does: 'measures land for buyers', goods: 'plots', people: 'surveyors', one: 'surveyor', work: 'measure', shape: [130, 100, 95, 75] },
  { firm: 'Bahaar Caterers', does: 'cooks for weddings and offices', goods: 'orders', people: 'cooks', one: 'cook', work: 'prepare', shape: [100, 65, 110, 125] },
] as const;
const FROM = 2024;
const CODES = [-7, -5, -3, -1, 1, 3, 5, 7];
const one = (n: number) => Math.round(n * 10 + 1e-7) / 10;

/** Indices from printed sales, with percentages of one decimal place, or with none rounded at all. */
function indicesOf(sales: readonly number[], a: number, b: number, round: (n: number) => number): number[] {
  const pc = sales.map((y, i) => round((100 * y) / (a + b * at(CODES, i))));
  const mean = [0, 1, 2, 3].map((q) => (at(pc, q) + at(pc, q + 4)) / 2);
  return mean.map((m) => (m * 400) / total(mean));
}

function build(rng: Rng): DeskSheet | null {
  const k = rng.pick(FIRMS);
  const [base, half] = [rng.step(600, 2400, 50), rng.int(6, 30)];
  const sales = CODES.map((x, i) => Math.round(((base + half * x) * (at(k.shape, i % 4) + rng.int(-5, 5))) / 100));
  // The two last figures are moved a little, so that constant and slope are whole.
  const b = Math.round(total(CODES.map((x, i) => x * at(sales, i))) / 168);
  const a = Math.round(total(sales) / 8);
  const [r1, r2] = [8 * a - total(sales), 168 * b - total(CODES.map((x, i) => x * at(sales, i)))];
  const u = (r2 - 5 * r1) / 2;
  if (!Number.isInteger(u) || Math.abs(u) > 25 || Math.abs(r1 - u) > 25 || b < 4) return null;
  sales[7] = at(sales, 7) + u;
  sales[6] = at(sales, 6) + r1 - u;
  const [exact, rounded] = [indicesOf(sales, a, b, (n) => n), indicesOf(sales, a, b, one)];
  const idx = rounded.map(Math.round);
  // Whoever keeps all decimals must come to the same whole indices.
  if (total(idx) !== 400 || exact.some((e, q) => Math.round(e) !== at(idx, q) || Math.abs(e - Math.floor(e) - 0.5) < 0.06)) return null;
  const values = CODES.map((x) => a + b * x);
  const pc = sales.map((y, i) => one((100 * y) / at(values, i)));
  const mean = [0, 1, 2, 3].map((q) => (at(pc, q) + at(pc, q + 4)) / 2);
  const [y7, y8] = [at(sales, 6), at(sales, 7)];
  const [d7, d8] = [Math.round((100 * y7) / at(idx, 2)), Math.round((100 * y8) / at(idx, 3))];
  const trend = a + 9 * b;
  const next = Math.round((trend * at(idx, 0)) / 100);
  const [raw, real] = [y8 - y7, d8 - d7];
  const each = rng.step(20, 60, 5);
  const staff = Math.round((next * rng.int(80, 112)) / (100 * each));
  const can = staff * each;
  const more = Math.max(0, Math.ceil((next - can) / each));
  const same = y8 + raw;
  const planned = Math.ceil((same - can) / each);
  const clean = (n: number) => Math.abs(n - Math.floor(n) - 0.5) > 0.03;
  if (Math.abs(raw) < 0.06 * y7 || Math.abs(real) < 6 || same < 0.2 * a || !clean((trend * at(idx, 0)) / 100) || !clean((100 * y7) / at(idx, 2)) || !clean((100 * y8) / at(idx, 3))) return null;
  if (Math.abs(next - can) < 8 || (more > 0 && (next - can) % each === 0) || Math.abs(same - can) < each || Math.abs(Math.ceil(same / each) - Math.ceil(next / each)) < 2 || staff < 8 || more > 15 || next <= 0) return null;
  const up = raw > 0;
  const nextName = quarterOf(8, FROM);
  const claim = planned > 0 ? `It will be the same again, so we need ${planned} more ${planned === 1 ? k.one : k.people}` : `It will be the same again, so ${Math.floor((can - same) / each)} ${Math.floor((can - same) / each) === 1 ? `${k.one}` : k.people} can go`;
  if (planned <= 0 && Math.floor((can - same) / each) < 1) return null;
  const spare = can - next;
  const season = `The index of January to March is ${at(idx, 3)}, that of October to December ${at(idx, 2)}`;
  const share = Math.sign(real) !== Math.sign(raw)
    ? `Without the season, business ${real > 0 ? 'grew' : 'fell'} although the figures ${up ? 'rose' : 'fell'}`
    : Math.abs(real) >= Math.abs(raw)
      ? `The season even hid a part of the ${up ? 'rise' : 'fall'}`
      : `The season explains ${num(Math.abs(raw) - Math.abs(real))} of the ${num(Math.abs(raw))} ${k.goods}`;
  return {
    prompt: {
      text: `${k.firm} ${k.does}. The table shows its ${k.goods} in eight quarters. It has ${staff} ${k.people}, and each can ${k.work} ${each} ${k.goods} in a quarter.\n\nThe manager says: “In the last quarter we had ${num(Math.abs(raw))} ${k.goods} ${up ? 'more' : 'fewer'} than in the quarter before. ${claim}.”\n\n(a) Fit a trend line to the eight quarters by least squares. Count the time in half-quarters from the middle of the series.\n(b) Find the seasonal index of each quarter by the ratio-to-trend method.\n(c) Take the season out of the last two quarters. What do you say to the manager’s first sentence?\n(d) Forecast the ${k.goods} from ${nextName}.\n(e) How many ${k.people} does the firm need in this quarter? Advise the manager.`,
      tables: [seriesTable(sales, FROM)],
    },
    conventions: ['Percentages of the trend: one decimal place. Seasonal indices, forecast and figures without the season: whole numbers.', 'The parts are multiplied. The four indices must add up to 400.', 'Everybody works at the same pace in each quarter.'],
    checkpoints: [
      plainCheck('a', 'Constant of the trend line', a, 'With coded time, it is the average of the eight quarters.'),
      plainCheck('b', 'Slope for one step of the code', b, 'Sum of x × y divided by the sum of x².'),
      plainCheck('trend', `Trend of ${nextName}`, trend, 'The codes go in steps of 2. Which one follows 7?', (own) => (own.a ?? 0) + 9 * (own.b ?? 0)),
      plainCheck('index', 'Seasonal index of April to June', at(idx, 0), 'Average the two percentages of this quarter, then multiply by 400 ÷ the sum of the four averages.', undefined, 0.5),
      plainCheck('next', `Forecast for ${nextName}`, next, 'Trend times index.', (own) => ((own.trend ?? 0) * (own.index ?? 0)) / 100, 0.5),
      plainCheck('need', `${k.people.charAt(0).toUpperCase()}${k.people.slice(1)} needed in this quarter`, staff + (next > can ? more : -Math.floor(spare / each)), 'Divide by the work of one person and round up.', (own) => Math.ceil((own.next ?? 0) / each)),
    ],
    answer: [
      {
        text: '**(a) Trend line**',
        tables: [{ head: ['Quarter', 'y', 'x', 'x × y', 'x²', 'Trend', 'y in % of trend'], rows: [...sales.map((y, i) => [`${at(SHORT, i % 4)} ${yearName(FROM + Math.floor(i / 4))}`, num(y), String(at(CODES, i)).replace('-', '−'), num(at(CODES, i) * y).replace('-', '−'), String(at(CODES, i) ** 2), num(at(values, i)), toDecimals(at(pc, i), 1)]), ['**Total**', num(total(sales)), '0', num(168 * b), '168', '', '']] }],
      },
      { text: `a = ${num(total(sales))} ÷ 8 = **${num(a)}**. b = ${num(168 * b)} ÷ 168 = **${b}**.\nTrend: y = ${num(a)} + ${b}x. A step of the code is half a quarter, so the trend rises by ${2 * b} ${k.goods} a quarter.` },
      {
        text: '**(b) Seasonal indices**',
        tables: [{ head: ['Quarter', 'Percentages', 'Average', 'Index'], rows: [...SHORT.map((x, q) => [x, `${toDecimals(at(pc, q), 1)} and ${toDecimals(at(pc, q + 4), 1)}`, toDecimals(at(mean, q), 2), `**${at(idx, q)}**`]), ['**Total**', '', toDecimals(total(mean), 2), '400']] }],
      },
      { text: `Each average is multiplied by 400 ÷ ${toDecimals(total(mean), 2)}.` },
      { text: `**(c) The last two quarters without the season**\nOctober to December: ${num(y7)} ÷ ${at(idx, 2)}% = ${num(d7)}. January to March: ${num(y8)} ÷ ${at(idx, 3)}% = ${num(d8)}.\nThe manager is right about the figures: ${sg(raw)} ${k.goods}. But without the season, the change is **${sg(real)}**. ${season}. ${share}.` },
      { text: `**(d) Forecast**\nThe code after 7 is 9. Trend: ${num(a)} + 9 × ${b} = ${num(trend)}. With the season: ${num(trend)} × ${at(idx, 0)}% = **${num(next)}** ${k.goods}.` },
      {
        text: `**(e) Advice**\n${num(next)} ÷ ${each} = ${toDecimals(next / each, 2)}, so ${staff + (next > can ? more : -Math.floor(spare / each))} ${k.people} are needed. The ${staff} ${k.people} can ${k.work} ${num(can)}. ${next > can
          ? `The firm is ${num(next - can)} ${k.goods} short. It needs **${more} more** ${more === 1 ? k.one : k.people}.`
          : `**The ${staff} ${k.people} are enough**, with room for ${num(spare)} more ${k.goods}.${Math.floor(spare / each) > 0 ? ` In this quarter, ${Math.floor(spare / each)} ${Math.floor(spare / each) === 1 ? `${k.one} has` : `${k.people} have`} no work, but one quarter is no reason to let people go: other quarters have other seasons.` : ''}`} The manager simply repeated the last change and came to ${num(same)} ${k.goods}. This carries a season into a quarter that has a different one.\n${next > can ? `Before long contracts are signed, the other quarters should be forecast in the same way. If they need fewer ${k.people}, help for one quarter is better.` : 'The other quarters of the year should be forecast in the same way before any plan for the staff is made.'} The line rests on eight quarters only, so the forecast must be compared with the first weeks of the new quarter.`,
      },
    ],
    guide: [
      step(1, `Coded time and trend line: ${num(a)} + ${b}x`),
      step(1, 'Eight percentages of the trend'),
      step(1, 'Averages, brought to a sum of 400'),
      step(1, 'Last two quarters without the season, and what this says about the change'),
      step(1, `Trend with x = 9, and forecast of ${num(next)}`),
      step(1, `People needed, against the ${staff} at hand`),
      step(0.5, 'Why the last change must not be repeated'),
      step(0.5, 'A limit of the forecast, or what to check next'),
    ],
    watch: [
      'The code goes from 7 to 9. With x = 8, the forecast stands half a quarter too early.',
      'To take the season out, divide. To put it in, multiply.',
      'A change from one quarter to the next holds two different seasons.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const y = readSeries(s);
  const line = fitLine([0, 1, 2, 3, 4, 5, 6, 7], y);
  const on = (i: number) => line.a + line.b * i;
  const raw = [0, 1, 2, 3].map((q) => at(y, q) / on(q) + at(y, q + 4) / on(q + 4));
  const index = Math.round((400 * at(raw, 0)) / total(raw));
  const next = Math.round((Math.round(on(8)) * index) / 100);
  return agrees(s, { a: on(3.5), b: line.b / 2, trend: on(8), index, next, need: Math.ceil(next / grab(s, /each can \D+(\d+)/)) });
}
export const staffUnit = unitsFor('N16')(2, 'A jump, a season and the staff', 'A line through eight quarters, seasonal indices by ratio to trend, the last change without its season, and the people needed', { build: drawUntil(build, 20000), verify });
