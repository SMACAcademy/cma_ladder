/** D08.d1: two ways to forecast, tested on the same months: last month's figure against exponential smoothing. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { grab, plainCheck, statement, tidy } from './finance.kit';
import { agrees, clean, figure, num, step, unitsFor } from './kit';

const FIRMS = [['Kalindi Bakery', 'boxes of bread'], ['Shivalik Cycles', 'cycles'], ['Meghna Pumps', 'pumps'], ['Alaknanda Milk', 'crates of milk'], ['Pamba Umbrellas', 'umbrellas']] as const;
const MONTHS = ['January', 'February', 'March', 'April'] as const;
const minus = (x: number) => String(x).replace('-', '−');

function build(rng: Rng): DeskSheet | null {
  const [firm, goods] = rng.pick(FIRMS);
  const alpha = rng.pick([0.2, 0.4, 0.5]);
  const unit = alpha === 0.5 ? 2 : 5;
  const first = rng.step(400, 900, 20);
  // Errors of the smoothed forecast that change their signs, so that last month's figure swings too far.
  const signs = rng.pick([[1, -1, 1, -1], [-1, 1, -1, 1], [1, -1, 1, 1], [-1, 1, -1, -1]]);
  const e = signs.map((s) => s * unit * rng.int(4, unit === 2 ? 30 : 12));
  const f = [first];
  const act: number[] = [];
  e.forEach((x, i) => { act.push((f[i] as number) + x); f.push(tidy((f[i] as number) + alpha * x)); });
  const smooth = e.slice(1).map(Math.abs);
  const naive = [1, 2, 3].map((i) => Math.abs((act[i] as number) - (act[i - 1] as number)));
  const [mS, mN] = [smooth, naive].map((x) => x.reduce((a, b) => a + b, 0) / 3) as [number, number];
  if (!clean(...f, mS, mN) || mS >= mN || naive.includes(0)) return null;
  const [F2, F3, F4, F5] = f.slice(1) as [number, number, number, number];
  const [A1, A2, A3, A4] = act as [number, number, number, number];
  const b = tidy(1 - alpha);
  const next = (a: number, old: number, out: number) => `${alpha} × ${num(a)} + ${b} × ${num(old)} = ${num(out)}`;
  return {
    prompt: {
      text: `${firm} wants to forecast its sales of ${goods}. It compares two methods on the months of the past.\n\nMethod 1 takes the actual figure of the last month as the forecast for the next one.\nMethod 2 is exponential smoothing with α = ${alpha}. The forecast for January was ${num(first)}.\n\n(a) Work out the forecasts of method 2 for February, March, April and May.\n(b) Find the mean absolute error of both methods for February to April.\n(c) Which method is better, and what does it forecast for May?\n(d) Which kind of analytics is this? How does it differ from descriptive and from prescriptive analytics?`,
      tables: [{ head: ['Month', 'Actual sales (units)'], rows: MONTHS.map((m, i) => [m, num(act[i] as number)]) }],
    },
    conventions: ['New forecast = α × last actual figure + (1 − α) × last forecast.', 'The mean absolute error is the average of the errors without their signs. January is left out, since method 1 has no forecast for it.'],
    checkpoints: [
      plainCheck('feb', 'Smoothed forecast for February', F2, 'α times the actual figure of January, and the rest of the weight for the old forecast.'),
      plainCheck('mar', 'Smoothed forecast for March', F3, 'The same step with the figures of February.', (x) => tidy(alpha * A2 + b * (x.feb ?? 0))),
      plainCheck('apr', 'Smoothed forecast for April', F4, 'The same step with the figures of March.', (x) => tidy(alpha * A3 + b * (x.mar ?? 0))),
      plainCheck('may', 'Smoothed forecast for May', F5, 'The same step with the figures of April.', (x) => tidy(alpha * A4 + b * (x.apr ?? 0))),
      plainCheck('naive', 'Mean absolute error of method 1', mN, 'Changes from month to month without their signs, added up and divided by three.'),
      plainCheck('smooth', 'Mean absolute error of method 2', mS, 'Misses of February, March and April without their signs, divided by three.'),
    ],
    answer: [
      { text: `**(a) Exponential smoothing**\nFebruary: ${next(A1, first, F2)}\nMarch: ${next(A2, F2, F3)}\nApril: ${next(A3, F3, F4)}\nMay: ${next(A4, F4, F5)}` },
      {
        text: '**(b) Errors of the two methods**',
        tables: [statement('Actual less forecast', ['Actual', 'Method 1', 'Error 1', 'Method 2', 'Error 2'], [1, 2, 3].map((i) => [MONTHS[i as 0], num(act[i] as number), num(act[i - 1] as number), minus((act[i] as number) - (act[i - 1] as number)), num(f[i] as number), minus(e[i] as number)]))],
      },
      { text: `Method 1: (${naive.join(' + ')}) ÷ 3 = ${num(mN)}\nMethod 2: (${smooth.join(' + ')}) ÷ 3 = ${num(mS)}` },
      { text: `**(c) The better method**\nMethod 2 misses by ${num(mS)} units on average, and method 1 by ${num(mN)}. So method 2 did better, and it forecasts ${num(F5)} units for May. Three months are a short test, so the errors should be watched further.` },
      { text: '**(d) The kind of analytics**\nThis is **predictive** analytics: it estimates what may come. **Descriptive** analytics would only sum up the sales of the past months. **Prescriptive** analytics would go further and recommend an action, such as how much to make in May for the highest profit.' },
    ],
    guide: [
      step(1, `Smoothed forecasts of ${num(F2)} for February and ${num(F3)} for March`),
      step(1, `Smoothed forecasts of ${num(F4)} for April and ${num(F5)} for May`),
      step(1, `Mean absolute error of method 1: ${num(mN)}`),
      step(1, `Mean absolute error of method 2: ${num(mS)}`),
      step(1, `Method 2 chosen for its smaller error, with ${num(F5)} units for May`),
      step(1, 'Predictive analytics, with the reason'),
      step(1, 'The difference from descriptive and from prescriptive analytics'),
    ],
    watch: ['α is the weight of the actual figure, not of the old forecast.', 'Leave the signs out before you take the average. Otherwise errors up and down cancel.', 'Compare both methods on the same months.'],
  };
}

function verify(s: DeskSheet): boolean {
  const alpha = grab(s, /α = ([\d.]+)\. The/);
  const a = MONTHS.map((m) => figure(s, m));
  const f = [grab(s, /January was ([\d,]+)/)];
  for (const x of a) f.push((f.at(-1) as number) * (1 - alpha) + alpha * x);
  const mean = (g: (i: number) => number) => ([1, 2, 3].reduce((t, i) => t + Math.abs((a[i] as number) - g(i)), 0)) / 3;
  const [naive, smooth] = [mean((i) => a[i - 1] as number), mean((i) => f[i] as number)];
  return smooth < naive && agrees(s, { feb: f[1] as number, mar: f[2] as number, apr: f[3] as number, may: f[4] as number, naive, smooth });
}

export const forecastUnit = unitsFor('D08')(1, 'Two forecasts tested: last month’s figure against smoothing', 'Four smoothed forecasts, two mean absolute errors, the better method, and the kind of analytics', { build, verify });
