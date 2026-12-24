/**
 * T02 figure templates: moving and weighted averages, exponential smoothing, trend and causal lines, seasonal relatives
 * and the size of forecast errors. Each `check` works from the printed question by another route than the generator.
 */
import { toDecimals } from '@/engine/math/round';
import { table } from '@/content/rich';
import { centredAverages, fitLine, forecastErrors, movingAverage, onLine, seasonalRelatives, smooth, weightedAverage } from '@/engine/operations/forecast';
import type { Template } from '../api';
import { computedTextTemplate, count, err, figureTemplate, grab, sum } from '../C/costing.shared';
import { ONE_PLACE, QUARTERS, TWO_PLACES, UNITS, column, dec, drawUntil, numbersIn, pickMonths, pickSeller, plus, salesTable, signed, twoMarks } from './T02.shared';

const at = <T>(xs: readonly T[], i: number): T => xs.at(i) as T;
const distinct = (xs: readonly number[]) => new Set(xs).size === xs.length;
const whole = (...xs: number[]) => xs.every((x) => Math.abs(x - Math.round(x)) < 1e-9);
const WORD = ['nil', 'one', 'two', 'three', 'four', 'five', 'six'] as const;
const mean = (xs: readonly number[]) => sum(xs) / xs.length;

// ---------------------------------------------------------------- c3: moving averages

const simpleAverage = figureTemplate({
  id: 'T02.moving-average',
  conceptId: 'c3',
  difficulty: 'easy',
  format: UNITS,
  build(rng) {
    const [s, m] = [pickSeller(rng), pickMonths(rng, 7)];
    const n = rng.int(4, 5);
    const xs = m.past.map(() => 10 * rng.int(40, 95));
    const answer = movingAverage(xs, n);
    if (!distinct(xs) || !whole(answer)) return null;
    const used = xs.slice(-n);
    return {
      text: `${s.firm} sells ${s.goods}. What is the forecast for ${m.next} by a **${WORD[n]}-month** simple moving average?`,
      tables: [salesTable(m.past, xs)],
      hints: [`Which ${WORD[n]} months come right before ${m.next}?`],
      working: [{ title: 'Latest months', text: `${plus(used)} = ${count(sum(used))}` }, { title: 'Average', text: `${count(sum(used))} ÷ ${n} = ${count(answer)}` }],
      explanation: `Only the latest ${WORD[n]} months count, each with the same weight: ${count(answer)} units.`,
      answer,
      errors: [
        err(mean(xs), 'Averaged all seven months.', `A ${WORD[n]}-month average drops the older months.`, true),
        err(mean(xs.slice(0, n)), `Averaged the first ${WORD[n]} months.`, 'The oldest months say least about the next one.'),
        err(at(xs, -1), 'Repeated the latest month.', `The method takes the mean of ${WORD[n]} months.`),
        err(mean(xs.slice(-n + 1)), `Averaged ${WORD[n - 1]} months only.`, `One month was left out. The average runs over ${WORD[n]}.`),
        err(mean(xs.slice(-n - 1, -1)), 'Stopped one month too early.', `The month right before ${m.next} is the most useful one.`),
      ],
    };
  },
  check: (q) => {
    const xs = column(q);
    const n = q.prompt.text.includes('**four') ? 4 : 5;
    let total = 0;
    for (let i = xs.length - n; i < xs.length; i++) total += xs[i] as number;
    return total / n;
  },
});

const weighted = figureTemplate({
  id: 'T02.weighted-moving-average',
  conceptId: 'c3',
  difficulty: 'easy',
  format: UNITS,
  build(rng) {
    const [s, m] = [pickSeller(rng), pickMonths(rng, 3)];
    const w = rng.pick([[0.1, 0.3, 0.6], [0.2, 0.3, 0.5], [0.1, 0.2, 0.7], [0.1, 0.4, 0.5]] as const);
    const xs = m.past.map(() => 10 * rng.int(30, 120));
    const answer = weightedAverage(xs, w);
    const [x1, x2, x3] = xs as [number, number, number];
    if (Math.min(Math.abs(x1 - x2), Math.abs(x2 - x3), Math.abs(x1 - x3)) < 60) return null;
    return {
      text: `${s.firm} forecasts its sales of ${s.goods} by a weighted average of three months. The weights are ${toDecimals(w[2], 2)} for ${at(m.past, 2)}, ${toDecimals(w[1], 2)} for ${at(m.past, 1)} and ${toDecimals(w[0], 2)} for ${at(m.past, 0)}. What is the forecast for ${m.next}?`,
      tables: [salesTable(m.past, xs)],
      hints: ['Give each month its own weight. The weights are listed from the latest month to the oldest.'],
      working: [{ title: 'Weigh and add', text: `${w[2]} × ${count(x3)} + ${w[1]} × ${count(x2)} + ${w[0]} × ${count(x1)} = ${dec(w[2] * x3)} + ${dec(w[1] * x2)} + ${dec(w[0] * x1)}` }, { title: 'Forecast', text: `${count(answer)} units. The weights add to 1, so nothing is divided.` }],
      explanation: `The latest month counts most. The forecast is ${count(answer)} units.`,
      answer,
      errors: [
        err(weightedAverage(xs, [w[2], w[1], w[0]]), 'Gave the largest weight to the oldest month.', `The question gives ${toDecimals(w[2], 2)} to ${at(m.past, 2)}, the latest month.`, true),
        err(mean(xs), 'Took the simple average.', 'That gives a third to each month and leaves the weights out.'),
        err(weightedAverage(xs, [w[1], w[0], w[2]]), 'Exchanged the two smaller weights.', 'Match each weight with the month named beside it.'),
        err(answer / 3, 'Divided by 3 at the end.', 'The weights already add to 1.'),
        err(w[1] * x2 + w[2] * x3, 'Left out the oldest month.', 'Its weight is small, but it belongs to the sum.'),
      ],
    };
  },
  check: (q) => {
    const rows = q.prompt.tables?.[0]?.rows ?? [];
    return rows.reduce((t, r) => t + Number(new RegExp(`(0\\.\\d+) for ${r[0]}`).exec(q.prompt.text)?.[1]) * Number((r[1] ?? '').replace(/,/g, '')), 0);
  },
});

const salesBehind = figureTemplate({
  id: 'T02.sales-behind-an-average',
  conceptId: 'c3',
  difficulty: 'medium',
  format: UNITS,
  build(rng) {
    const [s, m] = [pickSeller(rng), pickMonths(rng, 5)];
    const xs = m.past.map(() => 10 * rng.int(40, 95));
    const [f0, now] = [movingAverage(xs.slice(0, 4), 4), movingAverage(xs, 4)];
    if (!distinct(xs) || !whole(f0, now) || Math.abs(f0 - now) < 15) return null;
    const answer = at(xs, 4);
    const known = xs.slice(1, 4);
    return {
      text: `${s.firm} forecasts its sales of ${s.goods} by a four-month simple moving average. The forecast for ${at(m.past, 4)} was ${count(f0)} units. The forecast for ${m.next} is ${count(now)} units. The table shows the sales up to ${at(m.past, 3)}. How many units were sold in ${at(m.past, 4)}?`,
      tables: [salesTable(m.past.slice(0, 4), xs.slice(0, 4))],
      hints: [`Which four months stand behind the forecast for ${m.next}?`, 'Turn the average back into a total.'],
      working: [{ title: 'Total behind the new forecast', text: `4 × ${count(now)} = ${count(4 * now)}` }, { title: 'Known months in it', text: `${plus(known)} = ${count(sum(known))}` }, { title: at(m.past, 4), text: `${count(4 * now)} − ${count(sum(known))} = ${count(answer)}` }],
      explanation: `The new average drops ${at(m.past, 0)} and takes in ${at(m.past, 4)}. Its total of ${count(4 * now)} leaves ${count(answer)} units for ${at(m.past, 4)}.`,
      answer,
      errors: [
        err(4 * now - sum(xs.slice(0, 3)), `Took off ${at(m.past, 0)} to ${at(m.past, 2)}.`, `${at(m.past, 0)} is no longer in the average for ${m.next}, and ${at(m.past, 3)} is.`, true),
        err(at(xs, 0) + (now - f0), 'Added the change of the average itself to the month that was dropped.', 'A change of 1 in the average means 4 in the total.'),
        err(at(xs, 3) + 4 * (now - f0), `Started from ${at(m.past, 3)}.`, `The new month replaces ${at(m.past, 0)}, so its figure is the one to start from.`),
        err(now, 'Took the forecast for the sales.', 'The forecast is an average of four months.'),
        err(4 * f0 - sum(known), `Used the forecast for ${at(m.past, 4)}.`, `That forecast was made before the sales of ${at(m.past, 4)} were known.`),
      ],
    };
  },
  // The average moves by a quarter of the difference between the month that comes in and the one that goes out.
  check: (q) => (column(q)[0] as number) + 4 * (grab(q, /is ([\d,]+) units\. The table/) - grab(q, /was ([\d,]+) units/)),
});

// ---------------------------------------------------------------- c4: exponential smoothing

const RULE = 'New forecast = old forecast + smoothing constant × (actual − old forecast).';
const smoothOnce = figureTemplate({
  id: 'T02.smoothing-one-step',
  conceptId: 'c4',
  difficulty: 'easy',
  format: UNITS,
  build(rng) {
    const [s, m] = [pickSeller(rng), pickMonths(rng, 1)];
    const alpha = rng.pick([0.1, 0.2, 0.3, 0.4]);
    const old = 10 * rng.int(50, 150);
    const gap = 10 * rng.int(6, 24) * (rng.bool() ? 1 : -1);
    const actual = old + gap;
    const answer = old + alpha * gap;
    const month = at(m.past, 0);
    return {
      text: `The forecast of ${s.firm} for ${month} was ${count(old)} ${s.goods}. In fact ${count(actual)} were sold. What is the forecast for ${m.next} by exponential smoothing with a constant of ${alpha}?`,
      conventions: [],
      hints: ['By how much was the old forecast wrong? Which part of that error is corrected?'],
      working: [{ title: 'Error', text: `${count(actual)} − ${count(old)} = ${signed(gap)}` }, { title: 'Part that is corrected', text: `${alpha} × ${count(Math.abs(gap))} = ${count(alpha * Math.abs(gap))}` }, { title: 'New forecast', text: `${count(old)} ${gap > 0 ? '+' : '−'} ${count(alpha * Math.abs(gap))} = ${count(answer)}` }],
      explanation: `${RULE} The forecast moves by ${alpha} of the error towards what was really sold.`,
      answer,
      errors: [
        err(actual - alpha * gap, 'Moved from the actual figure and not from the old forecast.', `That gives the actual figure a weight of ${dec(1 - alpha)} in place of ${alpha}.`, true),
        err(old - alpha * gap, 'Corrected in the wrong direction.', `Sales were ${gap > 0 ? 'higher' : 'lower'} than the forecast, so the new forecast is ${gap > 0 ? 'higher' : 'lower'} too.`),
        err((old + actual) / 2, 'Took the average of forecast and sales.', 'That is right only for a constant of 0.5.'),
        err(actual, 'Repeated the latest sales.', 'That is right only for a constant of 1.'),
        err(old + gap, 'Corrected the whole error.', `Only ${alpha} of the error is carried over.`),
      ],
    };
  },
  // As a weighted mean of the two printed figures.
  check: (q) => {
    const [alpha, old, actual] = [grab(q, /constant of (0\.\d+)/), grab(q, /was ([\d,]+)/), grab(q, /In fact ([\d,]+)/)];
    return alpha * actual + (1 - alpha) * old;
  },
});

const smoothTwice = figureTemplate({
  id: 'T02.smoothing-two-steps',
  conceptId: 'c4',
  difficulty: 'medium',
  format: UNITS,
  build(rng) {
    const [s, m] = [pickSeller(rng), pickMonths(rng, 2)];
    const alpha = rng.pick([0.2, 0.3, 0.4]);
    const first = 100 * rng.int(5, 14);
    const xs = [first + 100 * rng.pick([-2, -1, 1, 2, 3]), 0];
    const f = first + alpha * ((xs[0] as number) - first);
    xs[1] = f + 50 * rng.pick([-4, -3, -2, 2, 3, 4]);
    const [, f2, answer] = smooth(first, xs, alpha) as [number, number, number];
    const [x1, x2] = xs as [number, number];
    if (!whole(f2, answer) || Math.abs(x1 - x2) < 40) return null;
    return {
      text: `${s.firm} forecasts its sales of ${s.goods} by exponential smoothing with a constant of ${alpha}. The forecast for ${at(m.past, 0)} was ${count(first)} units. What is the forecast for ${m.next}?`,
      tables: [salesTable(m.past, xs)],
      hints: [`Work out the forecast for ${at(m.past, 1)} first.`],
      working: [{ title: `Forecast for ${at(m.past, 1)}`, text: `${count(first)} + ${alpha} × (${count(x1)} − ${count(first)}) = ${count(f2)}` }, { title: `Forecast for ${m.next}`, text: `${count(f2)} + ${alpha} × (${count(x2)} − ${count(f2)}) = ${count(answer)}` }],
      explanation: `Each forecast starts from the one before it. The forecast for ${m.next} is ${count(answer)} units.`,
      answer,
      errors: [
        err(first + alpha * (x2 - first), `Went from the first forecast straight to ${m.next}.`, `The sales of ${at(m.past, 0)} are then lost. They have moved the forecast to ${count(f2)}.`, true),
        err(f2, `Stopped at the forecast for ${at(m.past, 1)}.`, `The sales of ${at(m.past, 1)} are known too, and call for one more step.`),
        err(smooth(first, xs, 1 - alpha)[2] as number, 'Gave the constant to the old forecast.', `The constant ${alpha} is the weight of the actual figure.`),
        err((first + x1 + x2) / 3, 'Took the average of the three figures.', 'Smoothing weighs them differently.'),
        err(first + alpha * (x1 - first + x2 - first), 'Measured both errors from the first forecast.', `The error of ${at(m.past, 1)} is measured from the forecast for ${at(m.past, 1)}.`),
      ],
    };
  },
  check: (q) => {
    const [a, first, [x1, x2]] = [grab(q, /constant of (0\.\d+)/), grab(q, /was ([\d,]+)/), column(q) as [number, number]];
    return a * x2 + a * (1 - a) * x1 + (1 - a) ** 2 * first;
  },
});

const constantBehind = figureTemplate({
  id: 'T02.constant-behind-a-forecast',
  conceptId: 'c4',
  difficulty: 'medium',
  format: TWO_PLACES,
  build(rng) {
    const [s, m] = [pickSeller(rng), pickMonths(rng, 1)];
    const alpha = rng.pick([0.15, 0.2, 0.25, 0.3, 0.35, 0.4, 0.6, 0.65, 0.7, 0.75, 0.8]);
    const old = 20 * rng.int(20, 60);
    const gap = 20 * rng.int(4, 14) * (rng.bool() ? 1 : -1);
    const [actual, next] = [old + gap, old + alpha * gap];
    if (!whole(next)) return null;
    const month = at(m.past, 0);
    return {
      text: `${s.firm} uses exponential smoothing. For ${month} it had forecast ${count(old)} ${s.goods}, and ${count(actual)} were sold. The forecast for ${m.next} is ${count(next)}. Which smoothing constant is used?`,
      hints: ['Which part of the error has been carried into the new forecast?'],
      working: [{ title: 'Error of the old forecast', text: `${count(actual)} − ${count(old)} = ${signed(gap)}` }, { title: 'Change of the forecast', text: `${count(next)} − ${count(old)} = ${signed(next - old)}` }, { title: 'Constant', text: `${count(Math.abs(next - old))} ÷ ${count(Math.abs(gap))} = ${toDecimals(alpha, 2)}` }],
      explanation: `The forecast moved by ${count(Math.abs(next - old))} of an error of ${count(Math.abs(gap))}. So the constant is ${toDecimals(alpha, 2)}.`,
      answer: alpha,
      errors: [
        err(1 - alpha, 'Gave the weight of the old forecast.', 'The constant is the share of the error that is corrected, and the rest stays with the old forecast.', true),
        ...(alpha < 0.5 ? [err(Math.abs(next - old) / Math.abs(next - actual), 'Divided the change by the error that is left.', 'The change is compared with the whole error of the old forecast.')] : []),
        err(Math.abs(next - old) / old, 'Compared the change with the old forecast.', 'The constant is a share of the error, and not of the forecast.'),
        err(Math.abs(next - old) / actual, 'Compared the change with the sales.', 'The constant is a share of the error, and not of the sales.'),
        err(Math.abs(gap) / old, 'Gave the error as a share of the old forecast.', 'The question asks which part of the error was corrected.'),
      ],
    };
  },
  check: (q) => {
    const [old, actual, next] = [grab(q, /had forecast ([\d,]+)/), grab(q, /and ([\d,]+) were sold/), grab(q, /forecast for [A-Z][a-z]+ is ([\d,]+)\./)];
    // The constant for which the weighted mean of sales and old forecast gives the new one.
    for (let a = 0.05; a < 1; a += 0.05) if (Math.abs(a * actual + (1 - a) * old - next) < 1e-6) return Math.round(a * 100) / 100;
    return NaN;
  },
});

// ---------------------------------------------------------------- c5: lines

const evenYears = figureTemplate({
  id: 'T02.trend-over-even-years',
  conceptId: 'c5',
  difficulty: 'medium',
  format: ONE_PLACE,
  build(rng) {
    const s = pickSeller(rng);
    const n = rng.pick([4, 6]);
    const year = rng.int(2018, 2020);
    const xs = Array.from({ length: n }, (_, i) => 2 * i - (n - 1));
    const [a, b] = [rng.int(60, 180), rng.int(2, 6)];
    // Whole deviations that leave the line as it is: they add to nil, and so do their products with X.
    const noise = n === 4 ? rng.pick([[1, -3, 3, -1], [-1, 3, -3, 1], [2, -2, -2, 2], [-2, 2, 2, -2]]) : rng.pick([[1, -1, 0, -2, 3, -1], [2, -1, -1, -1, -1, 2], [-2, 3, -1, -1, 3, -2], [1, -2, 1, -1, 2, -1], [-1, 1, 2, -2, -1, 1]]);
    const ys = xs.map((x, i) => a + b * x + (noise[i] as number));
    const line = fitLine(xs, ys);
    const ahead = rng.int(1, 3);
    const target = year + n - 1 + ahead;
    const x = n - 1 + 2 * ahead;
    const answer = onLine(line, x);
    if (!whole(line.a, line.b) || line.b < 1) return null;
    const sxx = sum(xs.map((v) => v * v));
    const sxy = sum(xs.map((v, i) => v * (ys[i] as number)));
    return {
      text: `The yearly sales of ${s.firm} are given below. Fit a straight line by least squares. What does it forecast for ${target}, in thousand units?`,
      tables: [table(['Year', 'Sales (thousand units)'], ys.map((y, i) => [String(year + i), String(y)]))],
      conventions: ['The trend goes on as before.'],
      hints: [`The middle lies between two years. Count X in half-years from there: ${xs.map((v) => (v < 0 ? `−${-v}` : `+${v}`)).join(', ')}.`],
      working: [
        { title: 'Height at the middle', text: `a = ${count(sum(ys))} ÷ ${n} = ${line.a}` },
        { title: 'Rise for half a year', text: `b = ΣXY ÷ ΣX² = ${sxy} ÷ ${sxx} = ${line.b}` },
        { title: `X for ${target}`, text: `${n - 1} + 2 × ${ahead} = ${x}` },
        { title: 'Forecast', text: `${line.a} + ${line.b} × ${x} = ${answer}` },
      ],
      explanation: `With an even number of years, X moves by 2 from one year to the next. The forecast is ${line.a} + ${line.b} × ${x} = ${answer} thousand units.`,
      answer,
      errors: [
        err(line.a + line.b * (n - 1 + ahead), 'Counted one step of X for each year.', 'One year is two half-years, so X rises by 2 for each year.', true),
        err(line.a + line.b * ahead, 'Counted X from the last year.', 'X is counted from the middle of the years, where a was found.'),
        err(at(ys, -1) + 2 * line.b * ahead, 'Added the trend to the sales of the last year.', 'The line starts from its own height, and not from a single year that may lie off it.'),
        err(line.a, 'Gave the average of the years.', 'That is the height of the line in the middle of the past.'),
        err(line.a + 2 * line.b * x, 'Doubled the slope as well as X.', 'The slope for half a year goes with X in half-years.'),
        err(mean(ys.slice(-2)) + 2 * line.b * ahead, 'Started from the average of the last two years.', 'The line runs through the average of all the years, at the middle.'),
      ],
    };
  },
  // Plain formula with X = 1, 2, 3, …, which must give the same line.
  check: (q) => {
    const [years, ys] = [column(q, 0), column(q, 1)];
    const xs = years.map((_, i) => i + 1);
    const n = xs.length;
    const b = (n * sum(xs.map((x, i) => x * (ys[i] as number))) - sum(xs) * sum(ys)) / (n * sum(xs.map((x) => x * x)) - sum(xs) ** 2);
    return sum(ys) / n + b * (grab(q, /forecast for (\d{4})/) - (years[0] as number) + 1 - sum(xs) / n);
  },
});

interface Cause { text: string; driver: string; ahead: (n: number) => string; y: string }
const CAUSES: Cause[] = [
  { text: 'A paint maker finds that its sales in a district depend on the number of new houses there.', driver: 'New houses (hundred)', ahead: (n) => `a district where ${n} hundred houses are being built`, y: 'Paint sold (thousand litres)' },
  { text: 'A maker of school desks finds that its sales in a town depend on the number of pupils.', driver: 'Pupils (thousand)', ahead: (n) => `a town with ${n} thousand pupils`, y: 'Desks sold (hundred)' },
  { text: 'A phone maker finds that the bookings at a fair depend on the number of its sales staff there.', driver: 'Sales staff', ahead: (n) => `a fair with ${n} sales staff`, y: 'Phones booked' },
  { text: 'A seller of scooters finds that yearly sales in a town depend on its population.', driver: 'Population (lakh)', ahead: (n) => `a town of ${n} lakh people`, y: 'Scooters sold (hundred)' },
  { text: 'A bottler finds that the crates sold in a town depend on the number of shops that keep them cold.', driver: 'Shops', ahead: (n) => `a town with ${n} such shops`, y: 'Crates sold a day' },
  { text: 'A maker of spare tyres finds that its sales in a district depend on the lorries registered there.', driver: 'Lorries (thousand)', ahead: (n) => `a district with ${n} thousand lorries`, y: 'Tyres sold (hundred)' },
  { text: 'A caterer finds that the meals sold in an office park depend on the number of its workers.', driver: 'Workers (hundred)', ahead: (n) => `a park with ${n} hundred workers`, y: 'Meals sold a day (ten)' },
  { text: 'A clinic chain finds that the tests ordered in a suburb depend on the number of doctors there.', driver: 'Doctors', ahead: (n) => `a suburb with ${n} doctors`, y: 'Tests a day' },
];
const causalFromSums = figureTemplate({
  id: 'T02.demand-from-its-cause',
  conceptId: 'c5',
  difficulty: 'complex',
  format: ONE_PLACE,
  build(rng) {
    const c = rng.pick(CAUSES);
    const xs = rng.pick([[2, 4, 5, 6, 8], [3, 5, 6, 7, 9], [4, 6, 8, 9, 13], [5, 7, 8, 11, 14], [2, 3, 5, 8, 12], [6, 8, 10, 11, 15]] as const);
    const ys = xs.map((x) => rng.int(4, 12) + rng.int(2, 5) * x);
    const line = fitLine(xs, ys);
    if (!whole(line.b * 10, line.a * 10) || line.b < 1 || line.a < 2) return null;
    const x = (at(xs, -1) as number) + rng.int(1, 4);
    const answer = onLine(line, x);
    const [sx, sy, sxy, sxx] = [sum(xs), sum(ys), sum(xs.map((v, i) => v * (ys[i] as number))), sum(xs.map((v) => v * v))];
    const n = 5;
    return {
      text: `${c.text} The records of ${n} cases give: n = ${n}, ΣX = ${sx}, ΣY = ${sy}, ΣXY = ${count(sxy)} and ΣX² = ${sxx}. X stands for “${c.driver}” and Y for “${c.y}”. What does the regression line of Y on X forecast for ${c.ahead(x)}?`,
      hints: ['b = (nΣXY − ΣX·ΣY) ÷ (nΣX² − (ΣX)²)', 'a = (ΣY − bΣX) ÷ n'],
      working: [
        { title: 'Slope', text: `b = (5 × ${count(sxy)} − ${sx} × ${sy}) ÷ (5 × ${sxx} − ${sx}²) = ${count(5 * sxy - sx * sy)} ÷ ${count(5 * sxx - sx * sx)} = ${dec(line.b)}` },
        { title: 'Height at X = 0', text: `a = (${sy} − ${dec(line.b)} × ${sx}) ÷ 5 = ${dec(line.a)}` },
        { title: 'Forecast', text: `${dec(line.a)} + ${dec(line.b)} × ${x} = ${dec(answer)}` },
      ],
      explanation: `Y = ${dec(line.a)} + ${dec(line.b)}X. At X = ${x} it gives ${dec(answer)}.`,
      answer,
      errors: [
        err(line.b * x, 'Left out the height a.', `The line does not start at nil. At X = 0 it stands at ${dec(line.a)}.`, true),
        err(sy / n, 'Gave the average of Y.', 'That is the height of the line at the average X, and not at this one.'),
        err(line.b * x - line.a, 'Took a off.', 'The line starts above nil, so a is added.'),
        err(sy / n + line.b * x, 'Used the average of Y as a.', 'The average of Y is a only if X is counted from its own average.'),
        err((sy / sx) * x, 'Took Y in proportion to X.', `That is a line through nil. This one has a height of ${dec(line.a)} there.`),
        err(line.a * x + line.b, 'Exchanged a and b.', 'The slope b goes with X.'),
        err((sxy / sxx) * x, 'Divided ΣXY by ΣX².', 'This short form holds only if ΣX is nil.'),
        err(line.a + (sxy / sxx) * x, 'Used the short form for the slope.', 'ΣXY ÷ ΣX² gives the slope only if ΣX is nil.'),
      ],
    };
  },
  check: (q) => {
    const t = q.prompt.text;
    const [n, sx, sy, sxy, sxx] = [/n = (\d+)/, /ΣX = (\d+)/, /ΣY = (\d+)/, /ΣXY = ([\d,]+)/, /ΣX² = (\d+)/].map((re) => grab(q, re)) as [number, number, number, number, number];
    const x = grab(q, /forecast for [^?]*?(\d+)[^?]*\?/);
    // The two normal equations by Cramer's rule.
    const d = n * sxx - sx * sx;
    return t === '' ? NaN : (sy * sxx - sx * sxy) / d + ((n * sxy - sx * sy) / d) * x;
  },
});

// ---------------------------------------------------------------- c6: seasons

const seasonalise = figureTemplate({
  id: 'T02.quarter-from-the-year',
  conceptId: 'c6',
  difficulty: 'easy',
  format: UNITS,
  build(rng) {
    const s = pickSeller(rng);
    const r = rng.pick([[80, 125, 115, 80], [70, 130, 110, 90], [120, 95, 60, 125], [90, 135, 105, 70], [60, 85, 115, 140], [130, 115, 85, 70]] as const);
    const year = 400 * rng.int(8, 40);
    const i = rng.int(0, 3);
    const rel = r[i] as number;
    const answer = ((year / 4) * rel) / 100;
    if (!whole(answer) || Math.abs(rel - 100) < 10) return null;
    return {
      text: `${s.firm} expects to sell ${count(year)} ${s.goods} in the coming year. The table gives the seasonal relatives of the quarters, as percentages of an average quarter. How many units should be forecast for **${QUARTERS[i]}**?`,
      tables: [table(['Quarter', 'Seasonal relative'], r.map((x, k) => [QUARTERS[k] as string, `${x}%`]))],
      hints: ['What would the quarter sell if all quarters were alike?'],
      working: [{ title: 'Average quarter', text: `${count(year)} ÷ 4 = ${count(year / 4)}` }, { title: `${QUARTERS[i]}`, text: `${count(year / 4)} × ${rel}% = ${count(answer)}` }],
      explanation: `An average quarter sells ${count(year / 4)}. ${QUARTERS[i]} sells ${rel}% of that: ${count(answer)} units.`,
      answer,
      errors: [
        err((year / 4 / rel) * 100, 'Divided by the relative.', 'Dividing takes the season out of a figure. Here it has to be put in.', true),
        err((year * rel) / 1200, 'Shared the year among twelve months.', 'A quarter is three months, so the year is divided by 4.'),
        err(year / 4, 'Left the season out.', `${QUARTERS[i]} is not an average quarter.`),
        err(((year / 4) * (200 - rel)) / 100, 'Moved the figure in the wrong direction.', `A relative of ${rel}% means ${rel > 100 ? 'more' : 'less'} than average.`),
        err((year * rel) / 100 / 3, 'Shared the year among three quarters.', 'A year has four quarters.'),
      ],
    };
  },
  check: (q) => {
    const quarter = /\*\*(Q\d)\*\*/.exec(q.prompt.text)?.[1];
    const rows = q.prompt.tables?.[0]?.rows ?? [];
    const rel = (l: string | undefined) => Number((rows.find((x) => x[0] === l)?.[1] ?? '').replace('%', ''));
    return (grab(q, /sell ([\d,]+)/) * rel(quarter)) / sum(rows.map((x) => rel(x[0])));
  },
});

const strongest = computedTextTemplate({
  id: 'T02.strongest-quarter-without-season',
  conceptId: 'c6',
  difficulty: 'medium',
  build(rng) {
    const s = pickSeller(rng);
    const r = rng.shuffle(rng.pick([[80, 120, 110, 90], [75, 125, 110, 90], [60, 140, 120, 80], [70, 130, 80, 120]] as const));
    const base = 20 * rng.int(10, 30);
    const level = rng.shuffle([base, base + 20, base + 40, base + 80]);
    const xs = r.map((x, i) => ((level[i] as number) * x) / 100);
    if (!whole(...xs) || !distinct(xs)) return null;
    const best = level.indexOf(Math.max(...level));
    const seen = xs.indexOf(Math.max(...xs));
    if (best === seen) return null;
    const say = (i: number) => `${QUARTERS[i]}, with ${count(level[i] as number)} units`;
    const others = [0, 1, 2, 3].filter((i) => i !== best && i !== seen);
    const why = 'Divide the sales of each quarter by its relative, and compare the results.';
    return {
      text: `The table shows what ${s.firm} sold in the four quarters of last year, and the seasonal relatives (average quarter = 1.00). In which quarter was business best **once the season is taken out**, and what is the figure of that quarter without the season?`,
      tables: [table(['Quarter', 'Units sold', 'Seasonal relative'], xs.map((x, i) => [QUARTERS[i] as string, count(x), toDecimals((r[i] as number) / 100, 2)]))],
      hints: ['Divide each figure by its relative.'],
      working: xs.map((x, i) => ({ title: QUARTERS[i] as string, text: `${count(x)} ÷ ${toDecimals((r[i] as number) / 100, 2)} = ${count(level[i] as number)}` })),
      explanation: `${say(best)}. ${QUARTERS[seen]} sold most, but it is always a strong quarter.`,
      correct: say(best),
      errors: [
        err(`${QUARTERS[seen]}, with ${count(level[seen] as number)} units`, 'Chose the quarter with the highest sales.', why, true),
        ...others.map((i) => err(say(i), 'Chose a quarter that is not the best after division.', why)),
        err(`${QUARTERS[best]}, with ${count(((xs[best] as number) * (r[best] as number)) / 100)} units`, 'Multiplied by the relative.', 'The season is already in the figure. Dividing takes it out.'),
        err(`${QUARTERS[seen]}, with ${count(((xs[seen] as number) * (r[seen] as number)) / 100)} units`, 'Multiplied by the relative and took the highest result.', 'The season is already in the figure. Dividing takes it out.'),
      ],
    };
  },
  check: (q) => {
    const rows = (q.prompt.tables?.[0]?.rows ?? []).map((r) => [r[0] as string, numbersIn(r[1] as string)[0] as number, Number(r[2])] as const);
    const best = [...rows].sort((a, b) => b[1] * a[2] - a[1] * b[2])[0] as (typeof rows)[number];
    return `${best[0]}, with ${count(Math.round(best[1] / best[2]))} units`;
  },
});

const relativeOf = figureTemplate({
  id: 'T02.seasonal-relative-by-averages',
  conceptId: 'c6',
  difficulty: 'complex',
  format: TWO_PLACES,
  build(rng) {
    const s = pickSeller(rng);
    const start = rng.int(2022, 2023);
    const rel = rng.pick([[80, 120, 110, 90], [70, 130, 115, 85], [90, 140, 100, 70], [125, 110, 85, 80], [60, 95, 105, 140]] as const);
    const mid = 20 * rng.int(4, 12);
    const step = 2 * rng.int(1, 4);
    const wobble = rng.shuffle([-2, 0, 2]);
    // Seasons keep their averages: what one year has more, another has less.
    const years = [-1, 0, 1].map((y, k) => rel.map((r, i) => (mid * r) / 100 + y * step + (i % 2 === 0 ? 1 : -1) * (wobble[k] as number)));
    const i = rng.int(0, 3);
    const relatives = seasonalRelatives(years);
    const answer = relatives[i] as number;
    if (!whole(...years.flat()) || Math.min(...years.flat()) < 10 || !whole(answer * 100)) return null;
    const col = years.map((y) => y[i] as number);
    const total = sum(years.flat());
    const last = at(years, -1);
    return {
      text: `The table shows how many hundred ${s.goods} ${s.firm} sold in three years. What is the seasonal relative of **${QUARTERS[i]}** by the method of simple averages?`,
      tables: [table(['Year', ...QUARTERS, 'Total'], years.map((y, k) => [String(start + k), ...y.map(String), String(sum(y))]))],
      conventions: ['An average quarter has a relative of 1.00.', TWO_PLACES.roundingNote],
      hints: [`Compare the average of ${QUARTERS[i]} with the average of all twelve quarters.`],
      working: [{ title: `Average of ${QUARTERS[i]}`, text: `(${col.join(' + ')}) ÷ 3 = ${dec(sum(col) / 3)}` }, { title: 'Average of all quarters', text: `${count(total)} ÷ 12 = ${dec(total / 12)}` }, { title: 'Relative', text: `${dec(sum(col) / 3)} ÷ ${dec(total / 12)} = ${toDecimals(answer, 2)}` }],
      explanation: `${QUARTERS[i]} sells ${toDecimals(answer, 2)} times as much as an average quarter.`,
      answer,
      errors: [
        err(answer / 4, 'Compared the quarter with the whole year.', 'The relative compares it with an average quarter. That is a quarter of the year.', true),
        err((last[i] as number) / (sum(last) / 4), 'Used the last year only.', 'All three years go into the average.'),
        err(1 / answer, 'Turned the fraction round.', 'The average of the quarter stands above the line.'),
        err((years[0]?.[i] as number) / (total / 12), 'Compared the first year with the average of all years.', 'All three years of the quarter go into its average.'),
        err(2 - answer, 'Measured the distance from 1 on the wrong side.', `The quarter sells ${answer > 1 ? 'more' : 'less'} than the average.`),
        err(sum(col) / 3 / (total / 9), 'Divided the total by nine quarters.', 'Three years have twelve quarters.'),
      ],
    };
  },
  check: (q) => {
    const col = Number(/\*\*Q(\d)\*\*/.exec(q.prompt.text)?.[1]);
    // Twelve quarters against three: the averages differ by a factor of 4.
    return (4 * sum(column(q, col))) / sum(column(q, 5));
  },
});

const trendAndSeason = figureTemplate({
  id: 'T02.trend-with-season',
  conceptId: 'c6',
  difficulty: 'complex',
  format: UNITS,
  build(rng) {
    const s = pickSeller(rng);
    const [a, b] = [100 * rng.int(4, 12), 10 * rng.int(1, 5)];
    const r = rng.pick([[80, 125, 115, 80], [70, 130, 110, 90], [120, 90, 60, 130], [90, 140, 100, 70], [60, 80, 120, 140]] as const);
    const past = rng.pick([8, 12]);
    const i = rng.int(0, 3);
    const t = past + 1 + i;
    const rel = r[i] as number;
    const trend = a + b * t;
    const answer = (trend * rel) / 100;
    if (!whole(answer) || Math.abs(rel - 100) < 10) return null;
    const [first, next] = [2026 - past / 4, 2026];
    return {
      text: `From the quarterly sales of ${first} to 2025, the planner of ${s.firm} has worked out the trend of the sales of ${s.goods}: T = ${count(a)} + ${b}t units, with t = 1 for the first quarter of ${first}. The table gives the seasonal relatives. What is the forecast for **${QUARTERS[i]} of ${next}**?`,
      tables: [table(['Quarter', 'Seasonal relative'], r.map((x, k) => [QUARTERS[k] as string, toDecimals(x / 100, 2)]))],
      conventions: ['The parts of the series are multiplied.'],
      hints: [`How many quarters lie between the first quarter of ${first} and this one? Count both.`, 'Read the trend, then put the season in.'],
      working: [{ title: 'Number of the quarter', text: `${past / 4} years have ${past} quarters, so t = ${past} + ${i + 1} = ${t}` }, { title: 'Trend', text: `${count(a)} + ${b} × ${t} = ${count(trend)}` }, { title: 'With the season', text: `${count(trend)} × ${toDecimals(rel / 100, 2)} = ${count(answer)}` }],
      explanation: `The trend stands at ${count(trend)}, and the season makes it ${count(answer)} units.`,
      answer,
      errors: [
        err(trend, 'Left the season out.', `${QUARTERS[i]} is not an average quarter.`, true),
        err(((a + b * (i + 1)) * rel) / 100, `Began to count t anew in ${next}.`, `The line counts all quarters from the start of ${first}.`),
        err((trend / rel) * 100, 'Divided by the relative.', 'Dividing takes a season out. A forecast needs it in.'),
        err(((a + b * past) * rel) / 100, `Used the last quarter of ${next - 1} for t.`, `${QUARTERS[i]} of ${next} is quarter number ${t}.`),
        err(a + (b * t * rel) / 100, 'Put the season on the growth only.', 'The whole trend figure is multiplied.'),
      ],
    };
  },
  check: (q) => {
    const [, a, b] = /T = ([\d,]+) \+ (\d+)t/.exec(q.prompt.text) as unknown as [string, string, string];
    const [, k, year] = /\*\*Q(\d) of (\d{4})\*\*/.exec(q.prompt.text) as unknown as [string, string, string];
    const from = grab(q, /quarterly sales of (\d{4})/);
    const t = 4 * (Number(year) - from) + Number(k);
    return (Number(a.replace(/,/g, '')) + Number(b) * t) * Number(q.prompt.tables?.[0]?.rows[Number(k) - 1]?.[1]);
  },
});

const centred = figureTemplate({
  id: 'T02.centred-average',
  conceptId: 'c6',
  difficulty: 'complex',
  format: ONE_PLACE,
  build(rng) {
    const s = pickSeller(rng);
    const season = rng.shuffle([-24, -8, 10, 26]);
    const base = rng.int(70, 140);
    const xs = Array.from({ length: 8 }, (_, i) => base + 2 * i + (season[i % 4] as number) + rng.int(-3, 3));
    const k = rng.int(3, 5);
    const all = centredAverages(xs);
    const answer = all[k] as number;
    if (!whole(answer * 10)) return null;
    const name = (i: number) => `${QUARTERS[i % 4]} of ${i < 4 ? 2024 : 2025}`;
    const [early, late] = [mean(xs.slice(k - 2, k + 2)), mean(xs.slice(k - 1, k + 3))];
    return {
      text: `${s.firm} wants to find seasonal relatives by centred moving averages. The table shows its sales of ${s.goods} in hundred units. What is the **centred four-quarter average** that belongs to ${name(k)}?`,
      tables: [table(['Year', ...QUARTERS], [0, 4].map((o) => [String(2024 + o / 4), ...xs.slice(o, o + 4).map(String)]))],
      hints: ['Two averages of four quarters lie on either side of the quarter. Take the mean of the two.'],
      working: [{ title: 'Average that ends one quarter later', text: `(${xs.slice(k - 2, k + 2).join(' + ')}) ÷ 4 = ${dec(early)}` }, { title: 'Average that ends two quarters later', text: `(${xs.slice(k - 1, k + 3).join(' + ')}) ÷ 4 = ${dec(late)}` }, { title: 'Centred', text: `(${dec(early)} + ${dec(late)}) ÷ 2 = ${dec(answer)}` }],
      explanation: `The first average has its middle just before ${name(k)}, the second just after it. Their mean, ${dec(answer)}, belongs to the quarter itself.`,
      answer,
      errors: [
        err(mean(xs.slice(k - 3, k + 1)), 'Took the average of the four quarters that end with this one.', 'Its middle lies one and a half quarters earlier.', true),
        err(early, 'Stopped at the first average.', 'Its middle lies between two quarters. It has to be centred.'),
        err(late, 'Stopped at the second average.', 'Its middle lies between two quarters. It has to be centred.'),
        err(mean(xs), 'Averaged all eight quarters.', 'The average must belong to this quarter.'),
        err(xs[k] as number, 'Gave the sales of the quarter itself.', 'They still hold the season. The average is what they are compared with.'),
        err(mean(xs.slice(k - 1, k + 2)), 'Averaged three quarters.', 'Four are needed, so that each season is in it.'),
      ],
    };
  },
  check: (q) => {
    const xs = (q.prompt.tables?.[0]?.rows ?? []).flatMap((r) => r.slice(1).map(Number));
    const [, k, year] = /belongs to Q(\d) of (\d{4})/.exec(q.prompt.text) as unknown as [string, string, string];
    const i = 4 * (Number(year) - 2024) + Number(k) - 1;
    // Half of the two ends and the whole of the three in between.
    return ((xs[i - 2] as number) / 2 + (xs[i - 1] as number) + (xs[i] as number) + (xs[i + 1] as number) + (xs[i + 2] as number) / 2) / 4;
  },
});

// ---------------------------------------------------------------- c7: errors

const madOf = figureTemplate({
  id: 'T02.mean-absolute-deviation',
  conceptId: 'c7',
  difficulty: 'medium',
  format: ONE_PLACE,
  build(rng) {
    const [s, m] = [pickSeller(rng), pickMonths(rng, 5)];
    const forecast = m.past.map(() => 10 * rng.int(40, 80));
    const errors = m.past.map(() => rng.int(4, 40) * (rng.bool() ? 1 : -1));
    const actual = forecast.map((f, i) => f + (errors[i] as number));
    const { mad, bias } = forecastErrors(actual, forecast);
    const plusses = errors.filter((e) => e > 0);
    if (plusses.length < 2 || plusses.length > 3 || Math.abs(bias) < 1.5) return null;
    return {
      text: `What is the mean absolute deviation of the forecasts of ${s.firm}?`,
      tables: [table(['Month', 'Forecast (units)', 'Actual (units)'], m.past.map((p, i) => [p, count(forecast[i] as number), count(actual[i] as number)]))],
      hints: ['How far off was each forecast, whether too high or too low?'],
      working: [{ title: 'Errors, actual − forecast', text: errors.map(signed).join(', ') }, { title: 'Without the signs', text: `${errors.map(Math.abs).join(' + ')} = ${sum(errors.map(Math.abs))}` }, { title: 'Average', text: `${sum(errors.map(Math.abs))} ÷ 5 = ${toDecimals(mad, 1)}` }],
      explanation: `On average a forecast was off by ${toDecimals(mad, 1)} units, in one direction or the other.`,
      answer: mad,
      errors: [
        err(Math.abs(bias), 'Added the errors with their signs.', 'Errors of different signs then cancel out. That gives the bias.', true),
        err((mad * 5) / 4, 'Divided by 4.', 'There are five forecasts.'),
        err(sum(plusses) / 5, 'Counted only the months with a positive error.', 'A forecast that was too high is off as well.'),
        err(Math.max(...errors.map(Math.abs)), 'Gave the largest error.', 'The average of all five is wanted.'),
        err(Math.sqrt(sum(errors.map((e) => e * e)) / 5), 'Squared the errors and took the root.', 'That is another measure. This one takes the plain average of the sizes.'),
      ],
    };
  },
  check: (q) => {
    const [f, a] = [column(q, 1), column(q, 2)];
    return sum(f.map((x, i) => Math.max(x, a[i] as number) - Math.min(x, a[i] as number))) / f.length;
  },
});

const betterMethod = computedTextTemplate({
  id: 'T02.better-of-two-methods',
  conceptId: 'c7',
  difficulty: 'complex',
  build(rng) {
    const [s, m] = [pickSeller(rng), pickMonths(rng, 6)];
    // Multiples of 30 give whole averages of three months.
    const xs = drawUntil(() => {
      const ys = m.past.map(() => 30 * rng.int(14, 26));
      const gap = (f: readonly number[]) => forecastErrors(ys.slice(3), f).mad;
      const [a, b] = [gap([3, 4, 5].map((i) => movingAverage(ys.slice(0, i), 3))), gap(ys.slice(2, 5))];
      return whole(a, b) && Math.abs(a - b) >= 10 && distinct(ys) ? ys : null;
    });
    if (!xs) return null;
    const three = [3, 4, 5].map((i) => movingAverage(xs.slice(0, i), 3));
    const last = [2, 3, 4].map((i) => xs[i] as number);
    const real = xs.slice(3);
    const [A, B] = [forecastErrors(real, three), forecastErrors(real, last)];
    const signedA = Math.abs(A.bias);
    const signedB = Math.abs(B.bias);
    const say = (first: boolean, a: number, b: number) => `${first ? 'The three-month average' : 'The latest month'}: ${dec(first ? a : b, 1)} against ${dec(first ? b : a, 1)}`;
    const right = A.mad < B.mad;
    const correct = say(right, A.mad, B.mad);
    const months = m.past.slice(3).join(', ').replace(/, ([^,]+)$/, ' and $1');
    const wrongs = [
      err(say(!right, A.mad, B.mad), 'Chose the method with the larger errors.', 'The smaller the average error, the nearer the forecasts came.', true),
      err(say(signedA < signedB, signedA, signedB), 'Let errors of different signs cancel out.', 'The mean absolute deviation takes each error without its sign.'),
      err(say(!(signedA < signedB), signedA, signedB), 'Let errors of different signs cancel out, and chose the larger figure.', 'The mean absolute deviation takes each error without its sign, and the smaller one is better.'),
      err(say(right, 3 * A.mad, 3 * B.mad), 'Gave the sums of the errors.', 'The mean absolute deviation is their average over three months.'),
    ];
    return {
      text: `${s.firm} compares two ways of forecasting its sales of ${s.goods}: a three-month simple moving average, and simply the sales of the latest month. Which way had the smaller mean absolute deviation in ${months}, and what are the two figures?`,
      tables: [salesTable(m.past, xs)],
      hints: ['Write down both forecasts for each of the three months, then the errors.'],
      working: [
        { title: 'Three-month average', text: `Forecasts ${three.map((x) => count(x)).join(', ')}. Errors ${A.errors.map(signed).join(', ')}. Average size ${dec(A.mad, 1)}.` },
        { title: 'Latest month', text: `Forecasts ${last.map((x) => count(x)).join(', ')}. Errors ${B.errors.map(signed).join(', ')}. Average size ${dec(B.mad, 1)}.` },
      ],
      explanation: `${correct}. The smaller figure marks the better fit on these months.`,
      correct,
      errors: wrongs,
    };
  },
  check: (q) => {
    const xs = column(q);
    const gap = (f: (i: number) => number) => [3, 4, 5].reduce((t, i) => t + Math.abs((xs[i] as number) - f(i)), 0) / 3;
    const a = Math.round(gap((i) => ((xs[i - 1] as number) + (xs[i - 2] as number) + (xs[i - 3] as number)) / 3) * 10) / 10;
    const b = Math.round(gap((i) => xs[i - 1] as number) * 10) / 10;
    return a < b ? `The three-month average: ${a} against ${b}` : `The latest month: ${b} against ${a}`;
  },
});

export const figureTemplates: Template[] = (
  [simpleAverage, weighted, salesBehind, smoothOnce, smoothTwice, constantBehind, evenYears, causalFromSums, seasonalise, strongest, relativeOf, trendAndSeason, centred, madOf, betterMethod] as unknown as Template[]
).map(twoMarks as (t: Template) => Template);
