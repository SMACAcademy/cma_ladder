/** T02.d2: four years of quarterly sales: the trend of the years, the seasonal relatives, and the four quarters of the next year. */
import { fitLine, onLine, seasonalRelatives } from '@/engine/operations/forecast';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { add, count, minus, percentCheck, pickSeller, plainCheck, plus, printedColumn, unitCheck } from './T02.kit';
import { agrees, clean, step, unitsFor } from './kit';

const X = [-3, -1, 1, 3];
const Q = ['Q1', 'Q2', 'Q3', 'Q4'];

function build(rng: Rng): DeskSheet | null {
  const s = pickSeller(rng);
  const rel = rng.pick([[80, 125, 115, 80], [70, 130, 110, 90], [125, 90, 60, 125], [90, 140, 100, 70], [75, 85, 110, 130], [130, 110, 85, 75]] as const);
  const mid = 20 * rng.int(15, 40);
  const b = rng.int(4, 12);
  const bend = rng.pick([1, -1, 2, -2]);
  const [u, v] = [rng.pick([[3, -2, -3, 2], [-2, 3, 1, -2], [1, -4, 2, 1]] as const), rng.pick([[2, -1, 1, -2], [-1, 2, -2, 1], [1, 1, -3, 1]] as const)];
  const years = X.map((x, k) => rel.map((r, i) => (mid * r) / 100 + b * x + bend * ([1, -3, 3, -1][k] as number) + (u[k] as number) * (v[i] as number)));
  const totals = years.map(add);
  const line = fitLine(X, totals);
  const year = onLine(line, 5);
  const relatives = seasonalRelatives(years).map((r) => Math.round(r * 1e6) / 1e4);
  const next = relatives.map((r) => ((year / 4) * r) / 100);
  if (!clean(...years.flat(), line.a, line.b, year, ...relatives, year / 4, ...next)) return null;
  const from = 2022;
  const sums = Q.map((_, i) => add(years.map((y) => y[i] as number)));
  const [hi, lo] = [relatives.indexOf(Math.max(...relatives)), relatives.indexOf(Math.min(...relatives))];
  if (relatives.filter((r) => r === relatives[hi]).length > 1 || relatives.filter((r) => r === relatives[lo]).length > 1) return null;
  const cross = totals.map((t, k) => t * (X[k] as number));
  return {
    prompt: {
      text: `The table gives the sales of ${s.goods} by ${s.firm}, in units, for four years.\n\n(a) Fit a straight line to the yearly totals by least squares, and forecast the total of 2026.\n(b) Find the seasonal relative of each quarter by the method of simple averages.\n(c) Forecast each quarter of 2026.\n(d) In one sentence, say what the relative of ${Q[lo]} tells the works manager.`,
      tables: [{ head: ['Year', ...Q, 'Total'], rows: years.map((y, k) => [String(from + k), ...y.map(count), count(totals[k] as number)]) }],
    },
    conventions: ['In (a), count X in half-years from the middle of the four years: −3, −1, 1 and 3.', 'Trend and season are multiplied. An average quarter has a relative of 100%.'],
    checkpoints: [
      plainCheck('slope', 'Rise of the line in half a year, in units', line.b, 'ΣXY ÷ ΣX². ΣX² is 9 + 1 + 1 + 9.'),
      unitCheck('year', 'Total forecast for 2026', year, 'The average of the totals, plus the slope times X. What is X for 2026?', (o) => line.a + 5 * (o.slope ?? 0)),
      percentCheck('high', `Seasonal relative of ${Q[hi]}`, relatives[hi] as number, 'Average of the quarter, divided by the average of all sixteen quarters.'),
      percentCheck('low', `Seasonal relative of ${Q[lo]}`, relatives[lo] as number, 'Average of the quarter, divided by the average of all sixteen quarters.'),
      unitCheck('nextHigh', `Forecast for ${Q[hi]} of 2026`, next[hi] as number, 'A quarter of the yearly forecast, times the relative.', (o) => ((o.year ?? 0) * (o.high ?? 0)) / 400),
      unitCheck('nextLow', `Forecast for ${Q[lo]} of 2026`, next[lo] as number, 'A quarter of the yearly forecast, times the relative.', (o) => ((o.year ?? 0) * (o.low ?? 0)) / 400),
    ],
    answer: [
      {
        text: '**(a) Trend of the yearly totals**',
        tables: [
          {
            caption: 'Working for the line',
            head: ['Year', 'X', 'Y', 'XY', 'X²'],
            rows: [...totals.map((t, k) => [String(from + k), minus(X[k] as number), count(t), minus(cross[k] as number), String((X[k] as number) ** 2)]), ['**Total**', '0', `**${count(add(totals))}**`, `**${count(add(cross))}**`, '**20**']],
          },
        ],
      },
      { text: `a = ${count(add(totals))} ÷ 4 = ${count(line.a)}. b = ${count(add(cross))} ÷ 20 = ${count(line.b)} for half a year. The line is Y = ${count(line.a)} + ${count(line.b)}X.\nFor 2026, X = 5: ${count(line.a)} + ${count(line.b)} × 5 = **${count(year)} units**.` },
      {
        text: '**(b) Seasonal relatives**',
        tables: [
          {
            caption: 'Averages of the quarters',
            head: ['', ...Q, 'All'],
            rows: [
              ['Total of four years', ...sums.map(count), count(add(sums))],
              ['Average of a quarter', ...sums.map((x) => count(x / 4)), count(add(sums) / 16)],
              ['**Relative**', ...relatives.map((r) => `**${r}%**`), '100%'],
            ],
          },
        ],
      },
      { text: `Average of ${Q[0]}: (${plus(years.map((y) => y[0] as number))}) ÷ 4 = ${count((sums[0] as number) / 4)}. Relative: ${count((sums[0] as number) / 4)} ÷ ${count(add(sums) / 16)} = ${relatives[0]}%. The others follow in the same way. Check: the four relatives add to 400%.` },
      {
        text: `**(c) Quarters of 2026**\nAverage quarter: ${count(year)} ÷ 4 = ${count(year / 4)} units.`,
        tables: [{ caption: 'Forecast for 2026', head: ['Quarter', 'Average quarter', 'Relative', 'Forecast'], rows: [...Q.map((n, i) => [n, count(year / 4), `${relatives[i]}%`, count(next[i] as number)]), ['**Total**', '', '', `**${count(year)}**`]] }],
      },
      { text: `**(d) Meaning**\nIn ${Q[lo]}, only ${relatives[lo]}% of an average quarter is sold, year after year. The manager can place repairs, holidays or production for stock there.` },
    ],
    guide: [
      step(1, 'Table for the line with X from −3 to 3 in steps of two'),
      step(1, `a = ${count(line.a)}, b = ${count(line.b)} for half a year`),
      step(1, `2026 taken as X = 5: ${count(year)} units`),
      step(1, 'Average of each quarter, and of all sixteen quarters'),
      step(1, `Relatives ${relatives.map((r) => `${r}%`).join(', ')}, which add to 400%`),
      step(1, 'Four quarterly forecasts: a quarter of the year times the relative'),
      step(1, `What the relative of ${Q[lo]} means, with a use for the works`),
    ],
    watch: [
      'With an even number of years, the next year adds 2 to X, not 1.',
      'A relative compares a quarter with an average quarter, not with the year.',
      'Multiply to put the season in. The four forecasts must add up to the year.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const q = [1, 2, 3, 4].map((c) => printedColumn(s, c));
  const totals = [0, 1, 2, 3].map((k) => add(q.map((c) => c[k] as number)));
  if (totals.join() !== printedColumn(s, 5).join()) return false;
  // With years 1 to 4: rise of a year, then the fifth year.
  const rise = (4 * add(totals.map((t, k) => t * (k + 1))) - 10 * add(totals)) / 20;
  const year = add(totals) / 4 + 2.5 * rise;
  const shares = q.map((c) => (400 * add(c)) / add(totals));
  const [hi, lo] = [Math.max(...shares), Math.min(...shares)];
  return agrees(s, { slope: rise / 2, year, high: hi, low: lo, nextHigh: (year * hi) / 400, nextLow: (year * lo) / 400 });
}

export const seasonsUnit = unitsFor('T02')(2, 'A year by its trend, its quarters by the season', 'A least-squares line for four yearly totals, seasonal relatives, and four quarterly forecasts', { build, verify });
