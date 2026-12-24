/** T02.d3: a three-month average against exponential smoothing: forecasts, mean absolute deviations, and the better method for the next month. */
import type { Rng } from '@/generators/rng';
import { forecastErrors, movingAverage, smooth } from '@/engine/operations/forecast';
import type { DeskSheet } from '../types';
import { add, count, dec, drawUntil, grab, pickMonths, pickSeller, plainCheck, printedColumn, signed, unitCheck } from './T02.kit';
import { agrees, clean, step, unitsFor } from './kit';

interface Draw { xs: number[]; first: number; alpha: number }
function draw(rng: Rng): Draw | null {
  const alpha = rng.pick([0.2, 0.4]);
  const base = 30 * rng.int(10, 26);
  const early = [base + 3 * rng.int(-8, 8), base + 3 * rng.int(-8, 8), base + 3 * rng.int(-8, 8)];
  const first = Math.round(add(early) / 3) + rng.int(-9, 9);
  const xs = [...early];
  let f = first;
  // An error that is a multiple of 5 moves the forecast by a whole number. Sales are kept to multiples of 3 for the averages.
  for (let i = 0; i < 4; i++) {
    const fit = [-10, -9, -8, -7, -6, -5, -4, -3, -2, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((k) => 5 * k).filter((e) => (f + e) % 3 === 0);
    if (fit.length === 0) return null;
    const e = rng.pick(fit);
    xs.push(f + e);
    f += alpha * e;
    f = Math.round(f);
  }
  return { xs, first, alpha };
}

function build(rng: Rng): DeskSheet | null {
  const [s, m] = [pickSeller(rng), pickMonths(rng, 7)];
  const got = drawUntil(() => {
    const d = draw(rng);
    if (!d) return null;
    const A = [3, 4, 5, 6, 7].map((i) => movingAverage(d.xs.slice(0, i), 3));
    const B = smooth(d.first, d.xs.slice(3), d.alpha).map((x) => Math.round(x * 1e6) / 1e6);
    const real = d.xs.slice(3);
    const [ea, eb] = [forecastErrors(real, A.slice(0, 4)), forecastErrors(real, B.slice(0, 4))];
    return clean(...A, ...B, ea.mad, eb.mad) && Math.abs(ea.mad - eb.mad) >= 3 && A[4] !== B[4] ? { ...d, A, B, ea, eb, real } : null;
  });
  if (!got) return null;
  const { xs, first, alpha, A, B, ea, eb, real } = got;
  const names = m.past.slice(3);
  const smoothing = eb.mad < ea.mad;
  const next = (smoothing ? B[4] : A[4]) as number;
  const [x4, x7] = [xs[3] as number, xs[6] as number];
  const others = (errors: readonly number[]) => add(errors.slice(0, 3).map(Math.abs));
  const lean = Math.abs(add(eb.errors)) >= Math.abs(add(ea.errors)) ? 'smoothing' : 'average';
  return {
    prompt: {
      text: `The planner of ${s.firm} compares two methods on the sales of ${s.goods} in the table: a three-month simple moving average, and exponential smoothing with a constant of ${alpha}. The smoothed forecast for ${names[0]} was ${count(first)} units.\n\n(a) Work out the forecasts of both methods for ${names[0]}, ${names[1]}, ${names[2]} and ${names[3]}.\n(b) Work out the mean absolute deviation of each method over these four months.\n(c) Forecast ${m.next} with the method that did better.\n(d) Add up the errors of each method with their signs. What do the two sums tell the planner?`,
      tables: [{ head: ['Month', 'Sales (units)'], rows: m.past.map((n, i) => [n, count(xs[i] as number)]) }],
    },
    conventions: ['Error = actual sales − forecast.'],
    checkpoints: [
      unitCheck('ma', `Forecast for ${names[3]}, moving average`, A[3] as number, `The three months right before ${names[3]}.`),
      unitCheck('sm', `Forecast for ${names[3]}, smoothing`, B[3] as number, `Go month by month from ${names[0]}. Each forecast starts from the one before.`),
      plainCheck('madA', 'Mean absolute deviation of the moving average, in units', ea.mad, 'Sizes of the four errors without signs, divided by 4.', (o) => (others(ea.errors) + Math.abs(x7 - (o.ma ?? 0))) / 4, 0.3),
      plainCheck('madB', 'Mean absolute deviation of smoothing, in units', eb.mad, 'Sizes of the four errors without signs, divided by 4.', (o) => (others(eb.errors) + Math.abs(x7 - (o.sm ?? 0))) / 4, 0.3),
      unitCheck('next', `Forecast for ${m.next}, better method`, next, `Take the method with the smaller deviation one month further.`, (o) => ((o.madA ?? 0) < (o.madB ?? 0) ? (o.ma ?? 0) + (x7 - x4) / 3 : (o.sm ?? 0) + alpha * (x7 - (o.sm ?? 0)))),
    ],
    answer: [
      {
        text: '**(a) Forecasts and errors**',
        tables: [
          {
            caption: 'Two methods over four months (units)',
            head: ['Month', 'Actual', 'Moving average', 'Error', 'Smoothing', 'Error'],
            rows: names.map((n, i) => [n, count(real[i] as number), count(A[i] as number), signed(ea.errors[i] as number), count(B[i] as number), signed(eb.errors[i] as number)]),
          },
        ],
      },
      { text: [`Moving average for ${names[0]}: (${xs.slice(0, 3).map(count).join(' + ')}) ÷ 3 = ${count(A[0] as number)}. Each month, the oldest figure drops out and the newest comes in.`, `Smoothing: ${[1, 2, 3].map((i) => `${names[i]} ${count(B[i - 1] as number)} ${(eb.errors[i - 1] as number) < 0 ? '−' : '+'} ${alpha} × ${count(Math.abs(eb.errors[i - 1] as number))} = ${count(B[i] as number)}`).join('; ')}.`].join('\n') },
      { text: `**(b) Mean absolute deviation**\nMoving average: (${ea.errors.map((e) => count(Math.abs(e))).join(' + ')}) ÷ 4 = **${count(ea.mad)} units**.\nSmoothing: (${eb.errors.map((e) => count(Math.abs(e))).join(' + ')}) ÷ 4 = **${count(eb.mad)} units**.` },
      { text: `**(c) Forecast for ${m.next}**\n${smoothing ? `Smoothing did better: ${count(B[3] as number)} ${(eb.errors[3] as number) < 0 ? '−' : '+'} ${alpha} × ${count(Math.abs(eb.errors[3] as number))}` : `The moving average did better: (${xs.slice(-3).map(count).join(' + ')}) ÷ 3`} = **${count(next)} units**.` },
      { text: `**(d) Lean of the errors**\nMoving average: ${ea.errors.map(signed).join(' ')} = ${signed(add(ea.errors))}. Smoothing: ${eb.errors.map(signed).join(' ')} = ${signed(add(eb.errors))}.\nThe sums show whether a method lies too low or too high as a rule. A sum above nil means that sales were, on the whole, above the forecasts. Here ${lean === 'smoothing' ? 'smoothing' : 'the moving average'} leans ${Math.abs(add(eb.errors)) === Math.abs(add(ea.errors)) ? 'just as much as the other method' : 'more to one side'}. A sum near nil does not make the single errors small, as plus and minus cancel out. Four months are also too few to be sure, so the check should go on.` },
    ],
    guide: [
      step(1, 'Four moving averages, each from the three months before'),
      step(1, `Smoothed forecasts step by step, up to ${count(B[3] as number)} for ${names[3]}`),
      step(1, 'Eight errors with their signs'),
      step(1, `Deviation of the moving average: ${dec(ea.mad)}`),
      step(1, `Deviation of smoothing: ${dec(eb.mad)}`),
      step(1, `Method with the smaller deviation named, and ${count(next)} for ${m.next}`),
      step(1, 'Sums with signs, and what they say: a lean to one side, not the size of the errors'),
    ],
    watch: [
      'The constant is the weight of the actual figure. The rest stays with the old forecast.',
      'Leave out the signs for the mean absolute deviation, and keep them for the lean.',
      'Compare both methods over the same months.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const y = printedColumn(s, 1);
  const a = grab(s, /constant of (0\.\d)/);
  const x = (i: number) => y[i] as number;
  const ma = (i: number) => (x(i - 1) + x(i - 2) + x(i - 3)) / 3;
  /** The smoothed forecast as a weighted sum of the first forecast and the sales since. */
  const sm = (i: number): number => (i === 3 ? grab(s, /was ([\d,]+) units/) : a * x(i - 1) + (1 - a) * sm(i - 1));
  const mad = (f: (i: number) => number) => add([3, 4, 5, 6].map((i) => Math.abs(x(i) - f(i)))) / 4;
  const [madA, madB] = [mad(ma), mad(sm)];
  return y.length === 7 && agrees(s, { ma: ma(6), sm: sm(6), madA, madB, next: madA < madB ? ma(7) : sm(7) });
}

export const errorsUnit = unitsFor('T02')(3, 'Two methods judged by their errors', 'Forecasts by a moving average and by smoothing, the mean absolute deviation of each, and the choice', { build, verify });
