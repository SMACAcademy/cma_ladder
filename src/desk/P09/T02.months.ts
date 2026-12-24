/** T02.d1: seven months of sales, and the eighth by a moving average, a weighted average and a trend line; then the errors. */
import { fitLine, movingAverage, onLine, weightedAverage } from '@/engine/operations/forecast';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { add, count, drawUntil, grab, minus, pickMonths, pickSeller, plainCheck, plus, printedColumn, signed, unitCheck } from './T02.kit';
import { agrees, clean, step, unitsFor } from './kit';

const X = [-3, -2, -1, 0, 1, 2, 3];

function build(rng: Rng): DeskSheet | null {
  const [s, m] = [pickSeller(rng), pickMonths(rng, 7)];
  const [a, b] = [10 * rng.int(50, 95), 2 * rng.int(4, 12)];
  // Noise that leaves the line where it is: its sum is nil, and so is its sum with X.
  const noise = drawUntil(() => {
    const free = Array.from({ length: 5 }, () => 2 * rng.int(-12, 12));
    const [sum, cross] = [add(free), add(free.map((e, i) => e * (X[i] as number)))];
    const last = 2 * sum - cross;
    const out = [...free, -sum - last, last];
    return out.every((e) => Math.abs(e) <= 34) && out.filter((e) => Math.abs(e) > 5).length > 4 ? out : null;
  });
  if (!noise) return null;
  const xs = X.map((x, i) => a + b * x + (noise[i] as number));
  const w = rng.pick([[0.2, 0.3, 0.5], [0.1, 0.3, 0.6], [0.1, 0.2, 0.7]] as const);
  const line = fitLine(X, xs);
  const [simple, weighted, trend] = [movingAverage(xs, 5), Math.round(weightedAverage(xs.slice(-3), w) * 1e6) / 1e6, onLine(line, 4)];
  const actual = trend + rng.pick([-9, -7, -5, 5, 7, 9]);
  const miss = [simple, weighted, trend].map((f) => Math.abs(actual - f));
  if (!clean(simple, weighted, trend, line.a, line.b) || Math.min(miss[0] as number, miss[1] as number) <= (miss[2] as number) + 3 || Math.max(simple, weighted) >= trend) return null; // The averages run behind the growth, as the answer says.
  const [p, q, r] = xs.slice(-3) as [number, number, number];
  const cross = xs.map((y, i) => y * (X[i] as number));
  const names = m.past;
  return {
    prompt: {
      text: `${s.firm} sells ${s.goods}. The table gives its sales of the last seven months.\n\n(a) Forecast the sales of ${m.next} by a five-month simple moving average.\n(b) Forecast them by a weighted average with weights of ${w[2]} for ${names[6]}, ${w[1]} for ${names[5]} and ${w[0]} for ${names[4]}.\n(c) Fit a straight line by least squares and read off the forecast for ${m.next}.\n(d) In fact, ${count(actual)} units were sold in ${m.next}. By how much was each forecast wrong? Say in two sentences why the averages did worse than the line.`,
      tables: [{ head: ['Month', 'Sales (units)'], rows: names.map((n, i) => [n, count(xs[i] as number)]) }],
    },
    conventions: [`In (c), give the middle month, ${names[3]}, the value X = 0, and count one for each month.`],
    checkpoints: [
      unitCheck('simple', `Forecast for ${m.next}, moving average`, simple, `Take the five latest months only: ${names[2]} to ${names[6]}.`),
      unitCheck('weighted', `Forecast for ${m.next}, weighted average`, weighted, `${names[6]} gets the largest weight. The weights add to 1.`),
      plainCheck('level', 'Height of the line at X = 0, in units', line.a, 'All seven months, divided by 7.'),
      plainCheck('slope', 'Rise of the line in a month, in units', line.b, 'ΣXY ÷ ΣX². Mind the minus signs of the first three months.'),
      unitCheck('trend', `Forecast for ${m.next}, trend line`, trend, `What is X for ${m.next}?`, (o) => (o.level ?? 0) + 4 * (o.slope ?? 0)),
      plainCheck('miss', 'Error of the trend line, in units, without its sign', miss[2] as number, 'Actual sales less the forecast of the line.', (o) => Math.abs(actual - (o.trend ?? 0))),
    ],
    answer: [
      { text: `**(a) Five-month simple moving average**\n(${plus(xs.slice(-5))}) ÷ 5 = ${count(add(xs.slice(-5)))} ÷ 5 = **${count(simple)} units**.` },
      { text: `**(b) Weighted average**\n${w[2]} × ${count(r)} + ${w[1]} × ${count(q)} + ${w[0]} × ${count(p)} = **${count(weighted)} units**.` },
      {
        text: '**(c) Trend line**',
        tables: [
          {
            caption: 'Working for the line',
            head: ['Month', 'X', 'Y', 'XY', 'X²'],
            rows: [...names.map((n, i) => [n, minus(X[i] as number), count(xs[i] as number), minus(cross[i] as number), String((X[i] as number) ** 2)]), ['**Total**', '0', `**${count(add(xs))}**`, `**${count(add(cross))}**`, '**28**']],
          },
        ],
      },
      { text: `a = ΣY ÷ n = ${count(add(xs))} ÷ 7 = ${count(line.a)}. b = ΣXY ÷ ΣX² = ${count(add(cross))} ÷ 28 = ${line.b}.\nThe line is Y = ${count(line.a)} + ${line.b}X. For ${m.next}, X = 4: ${count(line.a)} + ${line.b} × 4 = **${count(trend)} units**.` },
      {
        text: '**(d) Errors**',
        tables: [
          {
            caption: `Forecasts for ${m.next} against actual sales of ${count(actual)} units`,
            head: ['Method', 'Forecast', 'Actual − forecast'],
            rows: [['Moving average', count(simple), signed(actual - simple)], ['Weighted average', count(weighted), signed(actual - weighted)], ['Trend line', count(trend), signed(actual - trend)]],
          },
        ],
      },
      { text: `Sales grow by about ${line.b} units a month. An average of past months lies in the middle of these months and so runs behind the growth, while the line carries the growth on. The weighted average is ${(miss[1] as number) < (miss[0] as number) ? 'nearer than the simple one, as it leans on the latest months' : 'no nearer than the simple one here, as the latest months were uneven'}.` },
    ],
    guide: [
      step(1, `Moving average of the latest five months: ${count(simple)}`),
      step(1, `Weights matched with the right months: ${count(weighted)}`),
      step(1, 'Table with X from −3 to 3, XY and X²'),
      step(1, `a = ${count(line.a)} and b = ${line.b}`),
      step(1, `Forecast of the line with X = 4: ${count(trend)}`),
      step(1, 'Error of each of the three forecasts, with its sign'),
      step(1, 'Reason: averages run behind a trend, and the line carries it on'),
    ],
    watch: [
      'The first three products XY are negative. Forgetting this gives a slope far too steep.',
      'The month after X = 3 has X = 4, not X = 8. The count starts from the middle.',
      'Do not divide a weighted average by 3 when the weights add to 1.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const y = printedColumn(s, 1);
  const w = [...s.prompt.text.matchAll(/(0\.\d) for [A-Z][a-z]+/g)].map((m) => Number(m[1]));
  const actual = grab(s, /In fact, ([\d,]+) units/);
  const months = [1, 2, 3, 4, 5, 6, 7];
  // The general formulas with X = 1 to 7.
  const b = (7 * add(months.map((t) => t * (y[t - 1] as number))) - 28 * add(y)) / (7 * 140 - 28 * 28);
  const trend = add(y) / 7 + 4 * b;
  return y.length === 7 && w.length === 3 && Math.abs(add(w) - 1) < 1e-9 && agrees(s, {
    simple: (add(y) - (y[0] as number) - (y[1] as number)) / 5,
    weighted: (w[0] as number) * (y[6] as number) + (w[1] as number) * (y[5] as number) + (w[2] as number) * (y[4] as number),
    level: add(y) / 7, slope: b, trend, miss: Math.abs(actual - trend),
  });
}

export const monthsUnit = unitsFor('T02')(1, 'Three forecasts for the next month', 'A moving average, a weighted average and a trend line from the same seven months, and their errors', { build, verify });
