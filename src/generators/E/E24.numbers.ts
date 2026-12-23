/**
 * E24 figure templates: moving average, average yearly increase, growth at a steady rate, the least-squares line,
 * scaling up a survey, correcting the sales staff's estimates, and reading a market test. Every wrong
 * option is the exact result of a named slip. Each verify reads the printed tables and reworks the answer
 * by another route.
 */
import type { Difficulty, McqQuestion } from '@/content/types';
import { rich, table } from '@/content/rich';
import type { Template } from '../api';
import type { Rng } from '../rng';
import { cellsOf, count, COUNT, err, numericMcq, readNumber, RUPEES, shows, withRetries, type McqBody, type OptionFormat } from '../shared/objective';
import { builders } from './E24.builders';
import { average, leastSquares, movingForecast, trendForecast } from './E24.math';

const { meta } = builders('E24');

const MAKERS = [
  ['Kaveri Fans', 'fans'],
  ['Sahyadri Cycles', 'bicycles'],
  ['Malwa Pumps', 'pump sets'],
  ['Nandi Lamps', 'lamps'],
  ['Konkan Coolers', 'coolers'],
  ['Tapti Mixers', 'mixers'],
  ['Chilika Bags', 'school bags'],
  ['Aravalli Heaters', 'heaters'],
] as const;
const FIRST = 2021;
const YEARS = [0, 1, 2, 3, 4].map((i) => FIRST + i);

const salesTable = (ys: readonly number[]) => table(['Year', 'Sales (units)'], ys.map((y, i) => [String(FIRST + i), count(y)]));
/** The second column of the first table, as numbers. */
const column = (q: McqQuestion) => (q.prompt.tables?.[0]?.rows ?? []).map((r) => readNumber(r[1]));
const whole = (x: number) => Math.abs(x - Math.round(x)) < 1e-9;
const plus = (n: number) => count(n);

/** Five years of rising sales with uneven steps. */
function rising(rng: Rng): number[] {
  const ys = [rng.step(800, 4000, 100)];
  const unit = rng.pick([10, 20, 50]);
  for (let i = 1; i < 5; i++) ys.push((ys[i - 1] as number) + unit * rng.int(-1, 8));
  return ys;
}

const figure = (name: string, conceptId: string, difficulty: Difficulty, build: (rng: Rng) => McqBody | null, verify: (q: McqQuestion) => boolean): Template<McqQuestion> => ({
  ...meta(name, conceptId, difficulty),
  generate: withRetries(build, 40),
  verify,
});

// ---------------------------------------------------------------- c5: moving average, trend, growth

const MA_RULE = 'Three-year moving average: the forecast for a year is the simple average of actual sales in the three years just before it.';

export const movingAverageTemplate = figure(
  'moving-average',
  'c5',
  'easy',
  (rng) => {
    const [firm, goods] = rng.pick(MAKERS);
    const ys = rising(rng);
    const [y1, y2, y3, y4, y5] = ys as [number, number, number, number, number];
    const answer = movingForecast(ys);
    if (!whole(answer)) return null;
    return numericMcq(rng, {
      prompt: rich(`${firm} sells ${goods}. What is the three-year moving average forecast for ${FIRST + 5}?`, [salesTable(ys)]),
      conventions: [MA_RULE],
      hints: ['Use only the latest three years.'],
      working: [{ title: 'Average of the latest three years', text: `(${plus(y3)} + ${plus(y4)} + ${plus(y5)}) ÷ 3 = ${plus(answer)} units` }],
      explanation: `The forecast is the average of ${FIRST + 2}, ${FIRST + 3} and ${FIRST + 4}: ${plus(answer)} units.`,
      answer,
      errors: [
        err(average(ys), 'Averaged all five years.', 'A three-year moving average uses only the latest three years.', true),
        err(y5, 'Took the latest year’s sales as the forecast.', 'The method averages three years to smooth out one odd year.'),
        err((y2 + y3 + y4) / 3, 'Averaged the middle three years.', `That is the average centred on ${FIRST + 2}; the forecast uses the three years just before ${FIRST + 5}.`),
        err((y1 + y2 + y3) / 3, 'Averaged the first three years.', 'The oldest year is dropped as each new year comes in.'),
      ],
      format: COUNT,
    });
  },
  (q) => {
    const ys = column(q);
    return ys.length === 5 && shows(q, ((ys[2] ?? NaN) + (ys[3] ?? NaN) + (ys[4] ?? NaN)) / 3);
  },
);

export const movingChangeTemplate = figure(
  'moving-change',
  'c5',
  'complex',
  (rng) => {
    const [firm, goods] = rng.pick(MAKERS);
    const ys = rising(rng);
    const [, y2, y3, y4, y5] = ys as [number, number, number, number, number];
    const old = (y2 + y3 + y4) / 3;
    const next = movingForecast(ys);
    if (!whole(old) || !whole(next)) return null;
    return numericMcq(rng, {
      prompt: rich(`${firm} forecasts its sales of ${goods} by a three-year moving average. By how many units is the forecast for ${FIRST + 5} higher than the forecast that was made for ${FIRST + 4}?`, [salesTable(ys)]),
      conventions: [MA_RULE],
      hints: [`Work out both forecasts. The one for ${FIRST + 4} used the three years before it.`],
      working: [
        { title: `Forecast for ${FIRST + 4}`, text: `(${plus(y2)} + ${plus(y3)} + ${plus(y4)}) ÷ 3 = ${plus(old)} units` },
        { title: `Forecast for ${FIRST + 5}`, text: `(${plus(y3)} + ${plus(y4)} + ${plus(y5)}) ÷ 3 = ${plus(next)} units` },
        { title: 'Difference', text: `${plus(next)} − ${plus(old)} = ${plus(next - old)} units` },
      ],
      explanation: `Two of the three years are common to both forecasts. The change is one-third of the gap between ${FIRST + 4} and ${FIRST + 1}: ${plus(next - old)} units.`,
      answer: next - old,
      errors: [
        err(y5 - old, `Compared actual sales of ${FIRST + 4} with the forecast for ${FIRST + 4}.`, 'That is the forecast error for the year, not the change between two forecasts.', true),
        err(y5 - y2, 'Did not divide by 3.', 'The year that comes in and the year that goes out each carry a weight of one-third.'),
        err(y5 - y4, 'Took the rise in actual sales over the last year.', 'The question asks about two forecasts, each an average of three years.'),
        err(y5 - next, `Compared actual sales of ${FIRST + 4} with the new forecast.`, 'Both figures compared must be forecasts.'),
      ],
      format: COUNT,
    });
  },
  (q) => {
    const ys = column(q);
    return ys.length === 5 && shows(q, ((ys[4] ?? NaN) - (ys[1] ?? NaN)) / 3);
  },
);

export const trendTemplate = figure(
  'trend',
  'c5',
  'medium',
  (rng) => {
    const [firm, goods] = rng.pick(MAKERS);
    const ys = rising(rng);
    const [y1, , , y4, y5] = ys as [number, number, number, number, number];
    const ahead = rng.pick([2, 3]);
    const step = (y5 - y1) / 4;
    if (!whole(step) || step <= 0) return null;
    return numericMcq(rng, {
      prompt: rich(`${firm} expects sales of ${goods} to go on rising by the average yearly increase of ${FIRST} to ${FIRST + 4}. What is the forecast for ${FIRST + 4 + ahead}?`, [salesTable(ys)]),
      conventions: ['Average yearly increase = total increase from the first year to the last ÷ number of yearly increases between them.', 'The forecast starts from the sales of the last year.'],
      hints: ['How many yearly increases lie between the first and the last year?'],
      working: [
        { title: 'Average yearly increase', text: `(${plus(y5)} − ${plus(y1)}) ÷ 4 = ${plus(step)} units` },
        { title: 'Forecast', text: `${plus(y5)} + ${ahead} × ${plus(step)} = ${plus(trendForecast(ys, ahead))} units` },
      ],
      explanation: `Five years have four yearly increases between them. Another ${ahead} increases of ${plus(step)} units give ${plus(trendForecast(ys, ahead))} units.`,
      answer: trendForecast(ys, ahead),
      errors: [
        err(y5 + (ahead * (y5 - y1)) / 5, 'Divided the total increase by 5.', 'Five years give only four yearly increases.', true),
        err(y5 + step, 'Added the increase for one year only.', `${FIRST + 4 + ahead} is ${ahead} years after ${FIRST + 4}.`),
        err(y5 + ahead * (y5 - y4), 'Repeated the increase of the last year alone.', 'The question uses the average increase over the whole period.'),
        err(average(ys) + ahead * step, 'Started from average sales.', 'The increases are added to the sales of the last year.'),
        err(y5 + (y5 - y1), 'Added the whole five-year increase once.', 'The increase has to be brought to a yearly figure first.'),
      ],
      format: COUNT,
    });
  },
  (q) => {
    const ys = column(q);
    const target = Number(/forecast for (\d{4})\?/.exec(q.prompt.text)?.[1]);
    const [y1, y5] = [ys[0] ?? NaN, ys[4] ?? NaN];
    // The straight line through the first and last points, read off at the target year.
    return shows(q, y1 + ((target - FIRST) * (y5 - y1)) / 4);
  },
);

export const growthTemplate = figure(
  'growth',
  'c5',
  'medium',
  (rng) => {
    const [firm, goods] = rng.pick(MAKERS);
    const base = rng.step(2000, 20000, 1000);
    const rate = rng.pick([5, 10, 20]);
    const years = rng.pick([2, 3]);
    const answer = base * (1 + rate / 100) ** years;
    if (!whole(answer)) return null;
    const grow = Array.from({ length: years }, (_, i) => base * (1 + rate / 100) ** (i + 1));
    return numericMcq(rng, {
      prompt: rich(`${firm} sold ${count(base)} ${goods} in ${FIRST + 4}. Sales are expected to grow at ${rate}% a year on the previous year’s sales. What are the forecast sales for ${FIRST + 4 + years}?`),
      conventions: ['Each year’s growth is worked on the sales of the year before it.'],
      hints: ['Each year starts from the higher figure of the year before.'],
      working: grow.map((v, i) => ({ title: String(FIRST + 5 + i), text: `${count(i === 0 ? base : (grow[i - 1] as number))} × ${(1 + rate / 100).toFixed(2)} = ${count(v)} units` })),
      explanation: `After ${years} years of ${rate}% growth on the previous year, sales are ${count(answer)} units.`,
      answer,
      errors: [
        err(base * (1 + (rate * years) / 100), 'Added the same increase each year.', 'The increase grows, as each year’s rate applies to the higher sales of the year before.', true),
        err(base * (1 + rate / 100), 'Allowed for one year of growth only.', `${FIRST + 4 + years} is ${years} years ahead.`),
        err(base * (1 + rate / 100) ** (years + 1), 'Allowed for one year too many.', `Count the years from ${FIRST + 4}, not including it.`),
        err(answer - base, 'Gave only the increase.', 'The question asks for total sales in the year.'),
      ],
      format: COUNT,
      minGap: 2,
    });
  },
  (q) => {
    const t = q.prompt.text;
    let v = readNumber(/sold ([\d,]+)/.exec(t)?.[1]);
    const rate = Number(/grow at (\d+)%/.exec(t)?.[1]);
    const to = Number(/sales for (\d{4})\?/.exec(t)?.[1]);
    for (let y = FIRST + 4; y < to; y++) v += (v * rate) / 100;
    return shows(q, v);
  },
);

// ---------------------------------------------------------------- c6: least squares

const LS_RULE = `Least-squares line Y = a + bX with X = 0 at the middle year, ${FIRST + 2}, and one year as the unit: a = ΣY ÷ n and b = ΣXY ÷ ΣX².`;

/** Five years of sales whose least-squares a and b are whole numbers. */
function fitted(rng: Rng) {
  const ys = rising(rng);
  const fit = leastSquares(ys);
  return whole(fit.a) && whole(fit.b) && fit.b >= 20 ? { ys, ...fit } : null;
}
const xyText = (ys: readonly number[]) => ys.map((y, i) => `(${i < 2 ? `−${2 - i}` : i - 2} × ${count(y)})`).join(' + ');

export const slopeTemplate = figure(
  'ls-slope',
  'c6',
  'medium',
  (rng) => {
    const [firm, goods] = rng.pick(MAKERS);
    const d = fitted(rng);
    if (!d) return null;
    const { ys, b, sumXY } = d;
    const [y1, , , y4, y5] = ys as [number, number, number, number, number];
    return numericMcq(rng, {
      prompt: rich(`A least-squares trend line is fitted to the sales of ${goods} by ${firm}. By how many units a year do sales rise along the line (the value of b)?`, [salesTable(ys)]),
      conventions: [LS_RULE],
      hints: ['X runs −2, −1, 0, 1, 2, so ΣX² = 10.'],
      working: [
        { title: 'ΣXY', text: `${xyText(ys)} = ${count(sumXY)}` },
        { title: 'ΣX²', text: '4 + 1 + 0 + 1 + 4 = 10' },
        { title: 'b', text: `${count(sumXY)} ÷ 10 = ${count(b)} units a year` },
      ],
      explanation: `b = ΣXY ÷ ΣX² = ${count(sumXY)} ÷ 10 = ${count(b)} units a year.`,
      answer: b,
      errors: [
        err(sumXY / 5, 'Divided ΣXY by the number of years.', 'n divides ΣY to give a. For b, ΣXY is divided by ΣX², which is 10.', true),
        err((y5 - y1) / 4, 'Used only the first and the last year.', 'The least-squares line takes all five years into account.'),
        err((y5 - y1) / 5, 'Spread the total increase over five years.', 'b comes from ΣXY ÷ ΣX², not from the two end years.'),
        err(y5 - y4, 'Took the increase of the last year.', 'One year’s increase is not the slope of the line.'),
        err(sumXY / 6, 'Added the sizes of X instead of their squares.', 'ΣX² = 4 + 1 + 0 + 1 + 4 = 10.'),
      ],
      format: COUNT,
    });
  },
  (q) => {
    const ys = column(q);
    const xs = YEARS.map((y) => y - (FIRST + 2));
    // Ordinary slope formula with n, ΣX, ΣY, so no use is made of ΣX = 0.
    const s = (v: number[]) => v.reduce((p, c) => p + c, 0);
    const n = ys.length;
    return n === 5 && shows(q, (n * s(xs.map((x, i) => x * (ys[i] ?? NaN))) - s(xs) * s(ys)) / (n * s(xs.map((x) => x * x)) - s(xs) ** 2));
  },
);

export const lineTemplate = figure(
  'ls-forecast',
  'c6',
  'medium',
  (rng) => {
    const [firm, goods] = rng.pick(MAKERS);
    const a = rng.step(1000, 6000, 100);
    const b = rng.step(50, 300, 10);
    const x = rng.int(3, 6);
    const year = FIRST + 2 + x;
    return numericMcq(rng, {
      prompt: rich(`The least-squares trend line for the sales of ${goods} by ${firm}, fitted to the years ${FIRST} to ${FIRST + 4}, is Y = ${count(a)} + ${count(b)}X. What does it forecast for ${year}?`),
      conventions: [`X = 0 at the middle year, ${FIRST + 2}; X is counted in years; Y is in units.`],
      hints: [`How many years after ${FIRST + 2} is ${year}?`],
      working: [
        { title: 'Value of X', text: `${year} − ${FIRST + 2} = ${x}` },
        { title: 'Forecast', text: `${count(a)} + ${count(b)} × ${x} = ${count(a + b * x)} units` },
      ],
      explanation: `X is ${x} for ${year}, so the forecast is ${count(a + b * x)} units.`,
      answer: a + b * x,
      errors: [
        err(a + b * (x - 2), `Counted X from the last year of the data, ${FIRST + 4}.`, `X is counted from the middle year, ${FIRST + 2}.`, true),
        err(a + b * (x + 2), `Counted X from the first year of the data, ${FIRST}.`, `X is counted from the middle year, ${FIRST + 2}.`),
        err(a + b * (x + 3), `Numbered the years from 1 and took ${year} as year ${x + 3}.`, `Here X = 0 at ${FIRST + 2}, so the numbering starts there.`),
        err(a, 'Gave a, the average of the period, as the forecast.', 'The yearly rise b must be added for each year after the middle year.'),
        err(b * x, 'Left out a.', 'bX is only the rise since the middle year.'),
      ],
      format: COUNT,
    });
  },
  (q) => {
    const eq = /Y = ([\d,]+) \+ ([\d,]+)X/.exec(q.prompt.text);
    const year = Number(/forecast for (\d{4})\?/.exec(q.prompt.text)?.[1]);
    const zero = Number(/middle year, (\d{4})/.exec(q.conventions[0] ?? '')?.[1]);
    let y = readNumber(eq?.[1]);
    for (let t = zero; t < year; t++) y += readNumber(eq?.[2]);
    return shows(q, y);
  },
);

export const fitForecastTemplate = figure(
  'ls-full',
  'c6',
  'complex',
  (rng) => {
    const [firm, goods] = rng.pick(MAKERS);
    const d = fitted(rng);
    if (!d) return null;
    const { ys, a, b, sumXY } = d;
    const y5 = ys[4] as number;
    return numericMcq(rng, {
      prompt: rich(`Fit a least-squares trend line to the sales of ${goods} by ${firm} and use it to forecast ${FIRST + 5}.`, [salesTable(ys)]),
      conventions: [LS_RULE],
      hints: ['X runs −2, −1, 0, 1, 2, so ΣX² = 10. The next year has X = 3.'],
      working: [
        { title: 'a', text: `ΣY ÷ n = ${count(a * 5)} ÷ 5 = ${count(a)}` },
        { title: 'b', text: `ΣXY ÷ ΣX² = ${count(sumXY)} ÷ 10 = ${count(b)}` },
        { title: `Forecast for ${FIRST + 5} (X = 3)`, text: `${count(a)} + 3 × ${count(b)} = ${count(a + 3 * b)} units` },
      ],
      explanation: `The line is Y = ${count(a)} + ${count(b)}X, and ${FIRST + 5} is three years after the middle year, so the forecast is ${count(a + 3 * b)} units.`,
      answer: a + 3 * b,
      errors: [
        err(a + (3 * sumXY) / 5, 'Divided ΣXY by the number of years to get b.', 'b = ΣXY ÷ ΣX², and ΣX² is 10.', true),
        err(a + b, 'Took X = 1 for the year after the data.', `X is counted from the middle year, so ${FIRST + 5} has X = 3.`),
        err(a + 6 * b, 'Took X = 6, numbering the years from 1.', `With X = 0 at ${FIRST + 2}, ${FIRST + 5} has X = 3.`),
        err(y5 + b, `Added the yearly rise to the actual sales of ${FIRST + 4}.`, 'The forecast is read from the line, not from the last actual figure.'),
        err(a, 'Gave the average of the five years.', 'The trend from the middle year to the forecast year must be added.'),
      ],
      format: COUNT,
    });
  },
  (q) => {
    const ys = column(q);
    // For five years the line at X = 3 is a fixed weighting of the five figures: (−4, −1, 2, 5, 8) ÷ 10.
    return ys.length === 5 && shows(q, [-4, -1, 2, 5, 8].reduce((s, w, i) => s + w * (ys[i] ?? NaN), 0) / 10);
  },
);

// ---------------------------------------------------------------- c3: scaling up opinions

const TOWNS = ['Salem', 'Hubballi', 'Rajkot', 'Guntur', 'Kota', 'Jalgaon', 'Karnal', 'Thrissur'] as const;

export const surveyTemplate = figure(
  'survey-scale',
  'c3',
  'easy',
  (rng) => {
    const sample = rng.pick([200, 250, 400, 500]);
    const share = rng.pick([20, 25, 30, 35, 40, 60, 65, 70, 75]);
    const say = (sample * share) / 100;
    const all = rng.step(8000, 60000, 2000);
    const answer = (all * share) / 100;
    if (!whole(say) || !whole(answer)) return null;
    return numericMcq(rng, {
      prompt: rich(`A firm asks ${count(sample)} households in ${rng.pick(TOWNS)} if they will buy its new water filter this year. ${count(say)} say they will buy one each. The town has ${count(all)} households. What is the forecast demand in the town?`),
      conventions: ['The sample is taken to be typical of the town, and all who say they will buy do so.'],
      hints: ['What share of the sample will buy?'],
      working: [
        { title: 'Share that will buy', text: `${count(say)} ÷ ${count(sample)} = ${share}%` },
        { title: 'Forecast', text: `${share}% of ${count(all)} = ${count(answer)} filters` },
      ],
      explanation: `${share}% of the sample will buy, so ${share}% of ${count(all)} households gives ${count(answer)} filters.`,
      answer,
      errors: [
        err(all, 'Counted every household as a buyer.', `Only ${share}% of the sample said they would buy.`, true),
        err(all - answer, 'Used the share that will not buy.', 'The demand comes from those who said they would buy.'),
        err((all * sample) / say, 'Turned the share upside down.', 'Multiply by buyers ÷ sample, not sample ÷ buyers.'),
        err(all - say, 'Took the number of buyers in the sample away from the town’s households.', 'The sample gives a share, and the share is applied to the town.'),
        err(all / 2, 'Assumed that half the households will buy.', 'The sample gives the share to use.'),
      ],
      format: COUNT,
    });
  },
  (q) => {
    const n = [...q.prompt.text.matchAll(/\d[\d,]*/g)].map((x) => readNumber(x[0]));
    return n.length === 3 && shows(q, ((n[1] ?? NaN) * (n[2] ?? NaN)) / (n[0] ?? NaN));
  },
);

export const expectedTemplate = figure(
  'intentions',
  'c3',
  'medium',
  (rng) => {
    const [firm, goods] = rng.pick(MAKERS);
    const n = [rng.step(100, 400, 50), rng.step(200, 600, 50), rng.step(300, 900, 50)] as const;
    const pct = [rng.pick([90, 80]), rng.pick([50, 40, 60]), rng.pick([10, 20])] as const;
    const parts = n.map((x, i) => (x * (pct[i] as number)) / 100);
    if (!parts.every(whole)) return null;
    const total = n[0] + n[1] + n[2];
    const answer = parts.reduce((a, b) => a + b, 0);
    return numericMcq(rng, {
      prompt: rich(`${firm} asked customers at its dealers’ shops whether they will buy one of its ${goods} next year. From experience it knows what share of each group really buys. What demand should it expect from these customers?`, [
        table(['Reply', 'Customers', 'Share that really buys'], [
          ['Surely', count(n[0]), `${pct[0]}%`],
          ['Perhaps', count(n[1]), `${pct[1]}%`],
          ['Unlikely', count(n[2]), `${pct[2]}%`],
        ]),
      ]),
      conventions: ['Each customer who buys takes one unit.'],
      hints: ['Work each row by itself, then add.'],
      working: [
        ...(['Surely', 'Perhaps', 'Unlikely'] as const).map((t, i) => ({ title: t, text: `${count(n[i] as number)} × ${pct[i]}% = ${count(parts[i] as number)}` })),
        { title: 'Expected demand', text: `${parts.map((x) => count(x)).join(' + ')} = ${count(answer)} units` },
      ],
      explanation: `Each group’s number is multiplied by its own share: ${count(answer)} units in all.`,
      answer,
      errors: [
        err(n[0] + n[1], 'Counted everyone who said “surely” or “perhaps” in full.', 'Not all who say so go on to buy; each group has its own share.', true),
        err((total * (pct[0] + pct[1] + pct[2])) / 300, 'Applied the simple average of the shares to all customers.', 'The groups differ in size, so each share goes with its own group.'),
        err((parts[0] as number) + (parts[1] as number), 'Left out the “unlikely” group.', 'A small share of that group buys as well.'),
        err(parts[0] as number, 'Counted only the “surely” group.', 'The other two groups also bring some buyers.'),
        err(total, 'Counted all customers asked.', 'Only a share of each group buys.'),
      ],
      format: COUNT,
    });
  },
  (q) => {
    const rows = q.prompt.tables?.[0]?.rows ?? [];
    return rows.length === 3 && shows(q, rows.reduce((s, r) => s + readNumber(r[1]) * readNumber(r[2]), 0) / 100);
  },
);

export const opinionTemplate = figure(
  'staff-estimates',
  'c3',
  'complex',
  (rng) => {
    const [firm, goods] = rng.pick(MAKERS);
    const est = [rng.step(1000, 5000, 500), rng.step(1000, 5000, 500), rng.step(1000, 5000, 500)] as const;
    const pct = rng.shuffle([rng.pick([80, 85, 90]), rng.pick([95, 100, 105]), rng.pick([110, 120, 125])]) as [number, number, number];
    const parts = est.map((x, i) => (x * (pct[i] as number)) / 100);
    const total = est[0] + est[1] + est[2];
    const answer = parts.reduce((a, b) => a + b, 0);
    if (!parts.every(whole) || new Set(est).size < 3) return null;
    return numericMcq(rng, {
      prompt: rich(`Salespeople of ${firm} estimate next year’s sales of ${goods} in their areas. Past records show how actual sales compared with each one’s estimates. What is the corrected forecast for the firm?`, [
        table(['Area', 'Estimate (units)', 'Past actual sales as % of estimate'], [
          ['North', count(est[0]), `${pct[0]}%`],
          ['Central', count(est[1]), `${pct[1]}%`],
          ['South', count(est[2]), `${pct[2]}%`],
        ]),
      ]),
      conventions: ['Each estimate is corrected by its own area’s past record, and the corrected figures are added.'],
      hints: ['Correct each area first, then add.'],
      working: [
        ...(['North', 'Central', 'South'] as const).map((t, i) => ({ title: t, text: `${count(est[i] as number)} × ${pct[i]}% = ${count(parts[i] as number)}` })),
        { title: 'Corrected forecast', text: `${parts.map((x) => count(x)).join(' + ')} = ${count(answer)} units` },
      ],
      explanation: `After each estimate is scaled by its own record, the total is ${count(answer)} units, against ${count(total)} units before correction.`,
      answer,
      errors: [
        err(total, 'Added the estimates without correcting them.', 'Past records show that some areas estimate too high and some too low.', true),
        err(est.reduce((s, x, i) => s + (x * 100) / (pct[i] as number), 0), 'Divided by the past percentage instead of multiplying.', 'Actual sales were that percentage of the estimate, so multiply.'),
        err((total * (pct[0] + pct[1] + pct[2])) / 300, 'Applied the simple average percentage to the total.', 'The areas differ in size, so each needs its own percentage.'),
        err(est.reduce((s, x, i) => s + (x * (pct[2 - i] as number)) / 100, 0), 'Matched the percentages with the areas in the wrong order.', 'Each percentage belongs to the area in its own row.'),
        err(2 * total - answer, 'Moved each correction the wrong way.', 'Below 100% means actual sales fell short, so the estimate is cut.'),
      ],
      format: COUNT,
    });
  },
  (q) => {
    const rows = q.prompt.tables?.[0]?.rows ?? [];
    return rows.length === 3 && shows(q, rows.reduce((s, r) => s + readNumber(r[1]) * readNumber(r[2]), 0) / 100);
  },
);

// ---------------------------------------------------------------- c4: market tests

const POINTS: OptionFormat = { dp: 0, text: (x) => `${count(x)}%`, roundingNote: 'Percentages in the options are rounded to the nearest whole number.' };

export const effectTemplate = figure(
  'test-effect',
  'c4',
  'medium',
  (rng) => {
    const [t1, t2] = rng.shuffle(TOWNS) as [string, string];
    const before = [rng.step(400, 2000, 100), rng.step(400, 2000, 100)] as const;
    const up = [rng.pick([20, 25, 30, 35, 40]), rng.pick([4, 5, 6, 8, 10])] as const;
    const after = [before[0] * (1 + up[0] / 100), before[1] * (1 + up[1] / 100)] as const;
    if (!whole(after[0]) || !whole(after[1])) return null;
    const change = rng.pick(['a new pack', 'a television campaign', 'a free sample offer', 'a home delivery service']);
    return numericMcq(rng, {
      prompt: rich(`A tea firm tries ${change} in ${t1}, while nothing is changed in ${t2}, a similar town. By what percentage did the trial itself raise sales?`, [
        table(['Town', 'Monthly packs before', 'Monthly packs after'], [
          [`${t1} (changed)`, count(before[0]), count(after[0])],
          [`${t2} (unchanged)`, count(before[1]), count(after[1])],
        ]),
      ]),
      conventions: ['The effect is the percentage rise in the changed town less the percentage rise in the unchanged town. Each rise is on that town’s own sales before the trial.'],
      hints: ['Sales in the unchanged town rose too. That part was not caused by the trial.'],
      working: [
        { title: t1, text: `${count(after[0] - before[0])} ÷ ${count(before[0])} = ${up[0]}%` },
        { title: t2, text: `${count(after[1] - before[1])} ÷ ${count(before[1])} = ${up[1]}%` },
        { title: 'Effect', text: `${up[0]}% − ${up[1]}% = ${up[0] - up[1]}%` },
      ],
      explanation: `Sales would have risen by about ${up[1]}% anyway, so the trial accounts for the other ${up[0] - up[1]}%.`,
      answer: up[0] - up[1],
      errors: [
        err(up[0], 'Gave the whole rise in the changed town.', 'Part of that rise came in the unchanged town too, so the trial did not cause it.', true),
        err(up[0] + up[1], 'Added the two rises.', 'The rise that would have come anyway is taken away, not added.'),
        err(up[1], 'Gave the rise in the unchanged town.', 'That is the rise with no change made.'),
        err((up[0] + up[1]) / 2, 'Averaged the two rises.', 'The unchanged town is the comparison, so its rise is subtracted.'),
      ],
      format: POINTS,
    });
  },
  (q) => {
    const [c, u] = [0, 1].map((r) => cellsOf(q, r).slice(1).map(readNumber)) as [number[], number[]];
    const rise = (v: number[]) => 100 * ((v[1] ?? NaN) / (v[0] ?? NaN) - 1);
    return shows(q, rise(c) - rise(u));
  },
);

export const priceTestTemplate = figure(
  'price-test',
  'c4',
  'complex',
  (rng) => {
    const cost = rng.step(20, 60, 5);
    const step = rng.pick([5, 10]);
    const prices = [1, 2, 3].map((k) => cost + step * (k + rng.int(0, 1)));
    if (new Set(prices).size < 3) return null;
    const units: [number, number, number] = [rng.step(900, 1500, 50), rng.step(500, 1100, 50), rng.step(200, 800, 50)];
    if (!((units[0] ?? 0) > units[1] && units[1] > units[2])) return null;
    const profit = prices.map((p, i) => (p - cost) * (units[i] as number));
    const revenue = prices.map((p, i) => p * (units[i] as number));
    const best = profit.indexOf(Math.max(...profit));
    const byRevenue = revenue.indexOf(Math.max(...revenue));
    if (best === byRevenue || new Set(profit).size < 3) return null;
    const answer = profit[best] as number;
    return numericMcq(rng, {
      prompt: rich(`A firm tests a new lunch box at three prices in three similar towns. Each box costs ${RUPEES.text(cost)} to make and sell. What monthly profit does the most profitable of the three prices earn?`, [
        table(['Price', 'Boxes sold in a month'], prices.map((p, i) => [RUPEES.text(p), count(units[i] as number)])),
      ]),
      conventions: ['Profit = (price − cost for each box) × boxes sold. There is no other cost.'],
      hints: ['Work out the profit at all three prices before choosing.'],
      working: prices.map((p, i) => ({ title: `At ${RUPEES.text(p)}`, text: `(${p} − ${cost}) × ${count(units[i] as number)} = ${RUPEES.text(profit[i] as number)}` })),
      explanation: `The best of the three prices is ${RUPEES.text(prices[best] as number)}, with a profit of ${RUPEES.text(answer)} a month. The price with the highest sales value is not the most profitable one.`,
      answer,
      errors: [
        err(profit[byRevenue] as number, 'Chose the price with the highest sales value.', 'Sales value ignores the cost of each box; compare profits.', true),
        err(profit[3 - best - byRevenue] as number, 'Chose a price that earns less profit.', 'Work out the profit at each price and take the largest.'),
        err(revenue[best] as number, 'Gave the sales value at the best price.', 'The cost of the boxes has to be taken away.'),
        err(cost * (units[best] as number), 'Gave the cost of the boxes sold at the best price.', 'Profit is sales value less this cost.'),
      ],
      format: RUPEES,
    });
  },
  (q) => {
    const cost = readNumber(/costs (₹ [\d,]+)/.exec(q.prompt.text)?.[1]);
    const rows = q.prompt.tables?.[0]?.rows ?? [];
    return rows.length === 3 && shows(q, Math.max(...rows.map((r) => readNumber(r[0]) * readNumber(r[1]) - cost * readNumber(r[1]))));
  },
);
