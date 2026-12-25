/**
 * N16 figure templates: averages over half a series and over an even number of periods, lines whose origin or unit is
 * changed, seasonal figures by several methods, growth behind season and price, and the size of errors. Each `check`
 * works the answer out again from the printed question.
 */
import { table } from '@/content/rich';
import { toDecimals } from '@/engine/math/round';
import { errorSizes, halfAverages, linkChain } from '@/engine/operations/timeSeries';
import type { Template } from '../api';
import { COUNT, PERCENT, computedTextTemplate, count, err, figureTemplate, grab, percents } from '../C/costing.shared';
import { POINTS, QUARTERS, SHORT, again, amountsOf, at, column, listTable, noise, pickTrade, plain, plus, readSigned, seasonOf, sg, total, twoMarks, yearName } from './N16.shared';

const uniq = <T>(xs: readonly T[]) => [...new Set(xs)];
const pc = (n: number, dp = 2) => `${plain(n, dp)}%`;
const LEVEL = 'Seasonal indices are in per cent. An average quarter has the index 100.';

// ---------------------------------------------------------------- c2: how the parts are joined

const joined = computedTextTemplate({
  id: 'N16.adding-or-multiplying',
  conceptId: 'c2',
  difficulty: 'medium',
  build(rng) {
    const t = pickTrade(rng);
    const x = again(rng, (r) => {
      const [base, step] = [r.step(400, 900, 20), r.step(60, 200, 20)];
      const trend = [0, 1, 2, 3].map((i) => base + i * step);
      const peak = r.bool();
      const adds = r.bool();
      const gap = (peak ? 1 : -1) * (adds ? r.step(80, 240, 20) : r.step(15, 45, 5));
      const sales = trend.map((v) => (adds ? v + gap : (v * (100 + gap)) / 100));
      return sales.every(Number.isInteger) && Math.min(...sales) > 100 ? { trend, sales, adds, gap, peak } : null;
    });
    if (!x) return null;
    const { trend, sales, adds, gap, peak } = x;
    const gaps = sales.map((s, i) => s - at(trend, i));
    const shares = sales.map((s, i) => (100 * s) / at(trend, i));
    const q = t.shape.indexOf(peak ? Math.max(...t.shape) : Math.min(...t.shape));
    const add = (n: number) => `Additive model, with a season of ${sg(n)} units`;
    const mul = (n: number) => `Multiplicative model, with an index of ${pc(n, 0)}`;
    const side = peak ? 'above' : 'below';
    return {
      text: `The table compares the sales of ${t.goods} by ${t.firm} in the quarter from ${at(QUARTERS, q)} with the trend of the same quarter. Which model suits these figures, and what is the seasonal figure of this quarter?`,
      tables: [listTable('Year', trend.map((_, i) => yearName(2022 + i)), [['Trend (units)', trend], ['Sales (units)', sales]])],
      conventions: ['There are no cyclical or irregular movements in these figures.'],
      hints: ['Compare the first year with the last. What stays the same: the distance from the trend, or its share?'],
      working: [{ title: 'Sales − trend', text: gaps.map(sg).join(', ') }, { title: 'Sales ÷ trend', text: shares.map((s) => pc(s, 1)).join(', ') }],
      explanation: adds
        ? `The sales lie ${count(Math.abs(gap))} units ${side} the trend in each year, while the share changes from ${pc(at(shares, 0), 1)} to ${pc(at(shares, 3), 1)}. A season of the same size is added to the trend.`
        : `The sales are ${pc(100 + gap)} of the trend in each year, while the distance grows from ${count(Math.abs(at(gaps, 0)))} to ${count(Math.abs(at(gaps, 3)))} units. A season that grows with the trend is multiplied.`,
      correct: adds ? add(gap) : mul(100 + gap),
      errors: adds
        ? [
            err(mul(at(shares, 0)), 'Looked at the first year only.', `In the last year, the share is ${pc(at(shares, 3), 1)}. It is the distance that stays the same.`, true),
            err(add(-gap), 'Turned the sign round.', `Season = sales − trend, and the sales lie ${side} the trend.`),
            err(mul(Math.round(total(shares) / 4)), 'Averaged shares that move in one direction.', 'The share changes from year to year, so no single index fits.'),
          ]
        : [
            err(add(at(gaps, 0)), 'Looked at the first year only.', `In the last year, the distance is ${count(Math.abs(at(gaps, 3)))} units. It is the share that stays the same.`, true),
            err(mul(Math.abs(gap)), 'Gave the distance in per cent as the index.', `The index compares the sales with the trend: ${pc(100 + gap)}.`),
            err(add(Math.round(total(gaps) / 4)), 'Averaged distances that grow.', 'The distance grows with the trend, so no single amount fits.'),
          ],
    };
  },
  check: (q) => {
    const [t, s] = [column(q, 1), column(q, 2)];
    const d = s.map((x, i) => x - at(t, i));
    return uniq(d).length === 1 ? `Additive model, with a season of ${sg(at(d, 0))} units` : `Multiplicative model, with an index of ${Math.round((100 * at(s, 0)) / at(t, 0))}%`;
  },
});

const rest = figureTemplate({
  id: 'N16.what-season-and-trend-leave',
  conceptId: 'c2',
  difficulty: 'medium',
  format: PERCENT,
  build(rng) {
    const t = pickTrade(rng);
    const q = rng.int(0, 3);
    const s = at(seasonOf(rng, t), q);
    const r = rng.bool() ? rng.int(85, 96) : rng.int(104, 118);
    const trend = rng.step(2000, 9000, 200);
    const sales = (trend * s * r) / 10000;
    if (s === 100 || !Number.isInteger(sales)) return null;
    return {
      text: `${t.firm} sold ${count(sales)} ${t.goods} from ${at(QUARTERS, q)}. The trend of this quarter is ${count(trend)} units, and its seasonal index is ${s}%. How large is the part that comes from the cycle and from chance together, in per cent?`,
      conventions: ['The parts are multiplied: sales = trend × season × cycle × irregular part.'],
      hints: ['Put trend and season together first. How do the sales compare with that?'],
      working: [{ title: 'Trend × season', text: `${count(trend)} × ${s}% = ${plain((trend * s) / 100)} units` }, { title: 'What is left', text: `${count(sales)} ÷ ${plain((trend * s) / 100)} = ${r}%` }],
      explanation: `Trend and season alone would give ${plain((trend * s) / 100)} units. The sales were ${r}% of this, so cycle and chance together ${r > 100 ? `added ${r - 100}%` : `took ${100 - r}% away`}.`,
      answer: r,
      errors: [
        err((100 * sales) / trend, 'Left the season in.', `The sales are compared with the trend only. The index of ${s}% must be divided out as well.`, true),
        err((sales * s) / trend, 'Multiplied by the season.', 'The season is already in the sales, so it is divided out.'),
        err(100 + (100 * sales) / trend - s, 'Took the season off instead of dividing.', 'In this model, the parts are factors.'),
        err(1000000 / (r * 100), 'Turned the fraction round.', 'The sales stand on top, and trend × season below.'),
        err(200 - r, 'Mixed up more and less.', `The sales are ${r > 100 ? 'above' : 'below'} what trend and season give.`),
      ],
    };
  },
  check: (q) => {
    const [sales, trend] = [grab(q, /sold ([\d,]+)/), grab(q, /quarter is ([\d,]+) units/)];
    return (sales / ((percents(q)[0] as number) / 100) / trend) * 100;
  },
});

// ---------------------------------------------------------------- c3: trend by averages

const SPANS = [
  { of: 'quarterly sales', unit: 'quarters', k: 4, why: 'four-quarter' },
  { of: 'monthly sales', unit: 'months', k: 12, why: 'twelve-month' },
  { of: 'daily bookings', unit: 'days', k: 7, why: 'seven-day' },
  { of: 'yearly output', unit: 'years', k: 6, why: 'six-year' },
  { of: 'yearly orders', unit: 'years', k: 5, why: 'five-year' },
  { of: 'sales by shift, with three shifts a day,', unit: 'shifts', k: 3, why: 'three-shift' },
] as const;
const howMany = computedTextTemplate({
  id: 'N16.how-many-trend-values',
  conceptId: 'c3',
  difficulty: 'easy',
  build(rng) {
    const s = rng.pick(SPANS);
    const n = s.k * rng.int(3, 6) + (s.unit === 'years' ? rng.int(0, 3) : 0);
    const even = s.k % 2 === 0;
    const right = even ? n - s.k : n - s.k + 1;
    const half = Math.floor(s.k / 2);
    return {
      text: `The trend of ${s.of} is found by a ${s.why} moving average${even ? ', which is centred' : ''}. There are figures for ${n} ${s.unit}. How many ${s.unit} get a trend value?`,
      hints: [`How many ${s.unit} at each end have too few neighbours?`],
      working: [{ title: 'Lost at each end', text: even ? `Half of ${s.k}: ${half} ${half === 1 ? 'period' : 'periods'}` : `(${s.k} − 1) ÷ 2 = ${half} ${half === 1 ? 'period' : 'periods'}` }, { title: 'Trend values', text: `${n} − 2 × ${half} = ${right}` }],
      explanation: even
        ? `A centred average of ${s.k} ${s.unit} reaches ${half} back and ${half} forward. So the first ${half} and the last ${half} get none, and ${right} are left.`
        : `An average of ${s.k} ${s.unit} stands on the middle one and needs ${half} on each side. ${right} ${s.unit} have them. No centring is needed for an odd number.`,
      correct: String(right),
      errors: [
        even ? err(String(n - s.k + 1), 'Counted the averages before they were centred.', 'Each centred value needs two neighbouring averages, so there is one value less.', true) : err(String(n - s.k), 'Took one value off for centring.', 'With an odd number, each average stands on a period already.', true),
        err(String(n - half), 'Lost periods at one end only.', 'The average reaches back and forward, so both ends lose values.'),
        err(String(n - 2 * s.k), 'Took the whole span off at each end.', 'Only about half of the span is missing at each end.'),
        err(String(n), 'Expected a value for each period.', 'The first and the last periods have too few neighbours.'),
      ],
    };
  },
  check: (q) => {
    const n = grab(q, /figures for (\d+)/);
    const k = SPANS.find((s) => q.prompt.text.includes(`a ${s.why} `))?.k ?? NaN;
    // Counts the periods that have enough neighbours on both sides.
    const reach = Math.floor(k / 2);
    return String(Array.from({ length: n }, (_, i) => i).filter((i) => i - reach >= 0 && i + reach < n).length);
  },
});

const halves = figureTemplate({
  id: 'N16.line-through-two-halves',
  conceptId: 'c3',
  difficulty: 'medium',
  format: COUNT,
  build(rng) {
    const t = pickTrade(rng);
    const n = rng.pick([6, 7, 8, 9]);
    const h = Math.floor(n / 2);
    const [first, rise, ahead] = [rng.step(300, 900, 10), rng.step(12, 60, 2), rng.int(1, 3)];
    const apart = n - h;
    const second = first + rise * apart;
    const mk = (m: number) => noise(rng, h, 25).map((e, i) => Math.round(m + rise * (i - (h - 1) / 2) * 0.8) + e);
    const [a, b] = [mk(first), mk(second)];
    // Rounding may move the sums, so the last figure of each half sets them right.
    a[h - 1] = (a[h - 1] as number) + first * h - total(a);
    b[h - 1] = (b[h - 1] as number) + second * h - total(b);
    const middle = n % 2 === 1 ? [Math.round((first + second) / 2) + rng.int(-30, 30)] : [];
    const ys = [...a, ...middle, ...b];
    const from = 2025 - n + 1;
    const steps = (h - 1) / 2 + ahead;
    const answer = second + rise * steps;
    if (!Number.isInteger(answer) || Math.min(...ys) < 50) return null;
    const last = 2025 + ahead;
    const slip = halfAverages(ys);
    const wrongRise = (second - first) / h;
    return {
      text: `The table gives the yearly sales of ${t.firm}. Draw the trend line through the averages of the two halves of the series. What does it forecast for ${yearName(last)}?`,
      tables: [listTable('Year', ys.map((_, i) => yearName(from + i)), [[`Sales of ${t.goods}`, ys]])],
      conventions: ['Each average stands against the middle of its half.', ...(n % 2 === 1 ? ['With an odd number of years, the middle year is left out.'] : [])],
      hints: ['How many years lie between the middles of the two halves?'],
      working: [{ title: 'Averages', text: `First ${h} years: ${count(slip.first)}. Last ${h} years: ${count(slip.second)}.` }, { title: 'Rise in a year', text: `(${count(second)} − ${count(first)}) ÷ ${apart} = ${plain(rise)}` }, { title: 'Forecast', text: `From the middle of the second half to ${yearName(last)}: ${plain(steps)} years. ${count(second)} + ${plain(steps)} × ${plain(rise)} = ${count(answer)}` }],
      explanation: `The two averages lie ${apart} years apart, so the trend rises by ${plain(rise)} a year. The line is followed from the middle of the second half, and not from the last year.`,
      answer,
      errors: [
        err(second + rise * ahead, 'Counted from the last year.', `The second average stands against the middle of its half, ${plain((h - 1) / 2)} ${(h - 1) / 2 === 1 ? 'year' : 'years'} before the last year.`, true),
        err(at(ys, n - 1) + rise * ahead, 'Started from the sales of the last year.', 'One year holds chance as well. The line runs through the averages.'),
        ...(n % 2 === 1 ? [err(second + wrongRise * steps, 'Forgot the year in the middle.', `The middles of the halves lie ${apart} years apart, as one year lies between the halves.`)] : [err(second + ((second - first) / (n - 1)) * steps, 'Divided the rise by the wrong number of years.', `The middles of the halves lie ${apart} years apart.`)]),
        err(second + rise * (steps + 1), 'Went one year too far.', `${yearName(last)} lies ${plain(steps)} years after the middle of the second half.`),
        err(first + rise * steps, 'Counted from the first half.', 'The steps were counted from the middle of the second half.'),
      ],
    };
  },
  check: (q) => {
    const ys = column(q);
    const h = Math.floor(ys.length / 2);
    const [m1, m2] = [total(ys.slice(0, h)) / h, total(ys.slice(-h)) / h];
    const [x1, x2] = [(h - 1) / 2, ys.length - h + (h - 1) / 2];
    const start = Number((q.prompt.tables?.[0]?.rows[0]?.[0] ?? '').slice(0, 4));
    const x = grab(q, /forecast for (\d{4})/) - start;
    return m1 + ((m2 - m1) * (x - x1)) / (x2 - x1);
  },
});

const beyond = figureTemplate({
  id: 'N16.trend-carried-past-the-averages',
  conceptId: 'c3',
  difficulty: 'complex',
  format: COUNT,
  build(rng) {
    const t = pickTrade(rng);
    const [first, rise] = [rng.step(400, 1200, 5), rng.step(4, 24, 1)];
    const amounts = amountsOf(rng, t, first, 10);
    const ahead = rng.int(1, 4);
    // Twelve quarters: averages from the third quarter of 2023-24 to the second of 2025-26.
    const last = first + 7 * rise;
    const steps = 2 + ahead;
    const q = ahead - 1;
    const s = at(amounts, q);
    const answer = last + steps * rise + s;
    if (s === 0 || answer < 100) return null;
    return {
      text: `${t.firm} has quarterly sales of ${t.goods} for ${yearName(2023)} to ${yearName(2025)}. The centred four-quarter averages rise from ${count(first)} (${at(QUARTERS, 2)} of ${yearName(2023)}) to ${count(last)} (${at(QUARTERS, 1)} of ${yearName(2025)}). The table shows the seasonal amounts. What is the forecast for ${at(QUARTERS, q)} of ${yearName(2026)}?`,
      tables: [table(['Quarter', 'Seasonal amount (units)'], SHORT.map((x, i) => [x, sg(at(amounts, i))]))],
      conventions: ['The parts are added. The trend goes on with the average rise that the centred averages show for one quarter.'],
      hints: ['How many steps lie between the two averages? And how many between the last average and the quarter that is asked for?'],
      working: [{ title: 'Rise in a quarter', text: `(${count(last)} − ${count(first)}) ÷ 7 steps = ${rise}` }, { title: 'Trend', text: `${steps} quarters after the last average: ${count(last)} + ${steps} × ${rise} = ${count(last + steps * rise)}` }, { title: 'Season', text: `${count(last + steps * rise)} ${sg(s)} = ${count(answer)}` }],
      explanation: `The last centred average belongs to ${at(QUARTERS, 1)} of ${yearName(2025)}, so ${steps} steps are needed. Two of them only bring the trend to the end of the year.`,
      answer,
      errors: [
        err(last + ahead * rise + s, 'Put the last average at the end of the year.', 'The last two quarters have no centred average, so two more steps are needed.', true),
        err(last + steps * rise, 'Left out the season.', `This quarter lies ${count(Math.abs(s))} units ${s > 0 ? 'above' : 'below'} the trend.`),
        err(last + steps * rise - s, 'Used the season the wrong way round.', 'To forecast, the season is added with its own sign.'),
        err(last + s, 'Left out the growth after the last average.', 'The trend goes on rising until the quarter that is asked for.'),
        err(first + steps * rise + s, 'Started from the first average.', 'The steps are counted from the last average.'),
      ],
    };
  },
  check: (q) => {
    const [a, b] = [grab(q, /rise from ([\d,]+)/), grab(q, /\) to ([\d,]+)/)];
    const k = QUARTERS.findIndex((x) => q.prompt.text.includes(`forecast for ${x}`));
    const s = readSigned(at(at(q.prompt.tables ?? [], 0).rows, k)[1]);
    // Quarters counted from the first of 2023-24 as 0: the averages stand on 2 and 9.
    return a + ((b - a) * (12 + k - 2)) / 7 + s;
  },
});

// ---------------------------------------------------------------- c4: the line and the clock

const CURVES = { line: 'Straight line: y = a + bx', power: 'Exponential curve: log y = a + bx', bend: 'Parabola: y = a + bx + cx²', none: 'No trend: the plain average of the years' } as const;
const shapeOf = (ys: readonly number[]): keyof typeof CURVES => {
  const d = ys.slice(1).map((y, i) => y - at(ys, i));
  const r = ys.slice(1).map((y, i) => y / at(ys, i));
  const same = (xs: readonly number[]) => Math.max(...xs) - Math.min(...xs) < 0.004;
  if (same(d)) return 'line';
  if (same(r)) return 'power';
  if (same(d.slice(1).map((x, i) => x - at(d, i)))) return 'bend';
  return 'none';
};
const curve = computedTextTemplate({
  id: 'N16.which-curve-for-the-trend',
  conceptId: 'c4',
  difficulty: 'easy',
  build(rng) {
    const t = pickTrade(rng);
    const kind = rng.pick(['line', 'power', 'bend', 'none'] as const);
    const ys = again(rng, (r) => {
      const base = r.step(200, 900, 10);
      if (kind === 'line') { const b = r.step(20, 90, 5); return [0, 1, 2, 3, 4].map((i) => base + b * i); }
      if (kind === 'power') { const [p, q, start] = r.pick([[6, 5, 625], [5, 4, 256], [11, 10, 10000], [3, 2, 160], [2, 1, 50]] as const); const m = r.int(1, 3); return [0, 1, 2, 3, 4].map((i) => (m * start * p ** i) / q ** i); }
      if (kind === 'bend') { const [b, c] = [r.step(10, 40, 5), r.step(8, 30, 2)]; return [0, 1, 2, 3, 4].map((i) => base + b * i + (c * i * (i - 1)) / 2); }
      const [u, v] = [r.int(8, 30), r.int(8, 30)];
      return [base + u, base - v, base + r.int(-5, 5), base - v, base + u];
    });
    if (!ys || !ys.every(Number.isInteger) || shapeOf(ys) !== kind) return null;
    const d = ys.slice(1).map((y, i) => y - at(ys, i));
    const facts = {
      line: `Sales rise by the same ${count(at(d, 0))} units each year. That is a straight line.`,
      power: `Sales grow by the same share each year, ${pc((100 * at(ys, 1)) / at(ys, 0) - 100)}. So their logarithms lie on a straight line.`,
      bend: `The rises are ${d.map((x) => count(x)).join(', ')}. The rise itself grows by the same ${count(at(d, 1) - at(d, 0))} units each year. That is a parabola.`,
      none: 'The figures go up and down around the same level, and the last year stands where the first one stood. There is nothing to carry forward but the average.',
    };
    const means = {
      line: ['Took any rise for a straight line.', 'A straight line needs the same rise in units each year.'],
      power: ['Took a growing series for an exponential curve.', 'An exponential curve needs the same growth in per cent each year.'],
      bend: ['Expected a bend.', 'A parabola needs a rise that itself changes by the same number of units each year.'],
      none: ['Missed the trend.', 'The figures move in one direction from year to year.'],
    } as const;
    const nearest = kind === 'line' ? 'power' : kind === 'none' ? 'bend' : 'line';
    const reason = (k: keyof typeof CURVES) => (kind === 'none' && k !== 'none' ? 'These figures do not rise at all from the first year to the last.' : means[k][1]);
    return {
      text: `${t.firm} looks for the trend of its yearly sales of ${t.goods}. Which kind of trend do these figures follow?`,
      tables: [listTable('Year', [0, 1, 2, 3, 4].map((i) => yearName(2021 + i)), [['Sales (units)', ys]])],
      hints: ['Work out the rise from year to year, in units and in per cent.'],
      working: [{ title: 'Change in units', text: d.map(sg).join(', ') }, { title: 'Change in per cent', text: d.map((x, i) => `${x < 0 ? '−' : '+'} ${pc(Math.abs((100 * x) / at(ys, i)), 1)}`).join(', ') }],
      explanation: facts[kind],
      correct: CURVES[kind],
      errors: (['line', 'power', 'bend', 'none'] as const).filter((k) => k !== kind).map((k) => err(CURVES[k], means[k][0], reason(k), k === nearest ? true : undefined)),
    };
  },
  check: (q) => CURVES[shapeOf(column(q))],
});

const lineText = (a: number, b: number) => `y = ${count(a)} + ${count(b)}x`;
const origin = computedTextTemplate({
  id: 'N16.move-the-origin',
  conceptId: 'c4',
  difficulty: 'easy',
  build(rng) {
    const t = pickTrade(rng);
    const [a, b, k] = [rng.step(400, 1500, 10), rng.step(12, 60, 1), rng.int(3, 6)];
    const from = rng.int(2017, 2020);
    return {
      text: `The trend of the yearly sales of ${t.goods} by ${t.firm} is ${lineText(a, b)}, in units, with ${yearName(from)} as the origin and x in years. The planner wants ${yearName(from + k)} as the new origin. How does the equation read then?`,
      hints: ['What does the old equation give for the new origin?'],
      working: [{ title: 'New constant', text: `x = ${k}: ${count(a)} + ${k} × ${b} = ${count(a + k * b)}` }, { title: 'Slope', text: `${b} units a year, as before` }],
      explanation: `The constant is the trend value of the origin, so it becomes ${count(a + k * b)}. A year still brings ${b} units more, so the slope stays.`,
      correct: lineText(a + k * b, b),
      errors: [
        err(lineText(a - k * b, b), 'Moved the constant the wrong way.', `The trend rises, so a later origin has a higher value: ${count(a)} + ${k} × ${b}.`, true),
        err(lineText(a, b * k), 'Changed the slope and not the constant.', 'The rise of one year does not depend on the origin.'),
        err(lineText(a + k * b, b * k), 'Changed the slope as well.', `x is still counted in years, and one year still brings ${b} units.`),
        err(lineText(a + k, b), 'Added the years to the constant.', `${k} years bring ${k} × ${b} units and not ${k}.`),
      ],
    };
  },
  check: (q) => {
    const m = /is y = ([\d,]+) \+ (\d+)x, in units, with (\d{4})-\d\d as the origin .+ wants (\d{4})/.exec(q.prompt.text) as RegExpExecArray;
    const [a, b] = [Number((m[1] as string).replace(/,/g, '')), Number(m[2])];
    let y = a;
    for (let year = Number(m[3]); year < Number(m[4]); year++) y += b;
    return lineText(y, b);
  },
});

const partYear = figureTemplate({
  id: 'N16.quarter-from-a-yearly-line',
  conceptId: 'c4',
  difficulty: 'complex',
  format: COUNT,
  build(rng) {
    const t = pickTrade(rng);
    const b = rng.step(10, 50, 2);
    const [B, A, k] = [16 * b, 4 * rng.step(500, 1500, 10), rng.int(1, 4)];
    const q = rng.pick([0, 3, 0, 3, 1, 2]);
    const off = q - 1.5;
    const answer = A / 4 + b * (4 * k + off);
    return {
      text: `A straight line was fitted to the **yearly** sales of ${t.goods} by ${t.firm}. The trend is y = ${count(A)} + ${count(B)}x units a year, with x in years and the origin in the middle of ${yearName(2023)}. What is the trend value of the single quarter from ${at(QUARTERS, q)} of ${yearName(2023 + k)}?`,
      conventions: ['Trend values do not hold a season.', 'The trend rises evenly within each year.'],
      hints: ['A quarter sells a fourth of a year. By how much does a quarter lie above the quarter before it?'],
      working: [{ title: 'An average quarter of the year', text: `(${count(A)} + ${k} × ${count(B)}) ÷ 4 = ${count((A + k * B) / 4)}` }, { title: 'Rise from quarter to quarter', text: `${count(B)} ÷ 4 = ${count(B / 4)} for a quarter’s sales in a year, and ÷ 4 again = ${b} in a quarter` }, { title: 'Place in the year', text: `${plain(Math.abs(off))} quarters ${off < 0 ? 'before' : 'after'} the middle of the year: ${count((A + k * B) / 4)} ${sg(b * off)} = ${count(answer)}` }],
      explanation: `The constant is divided by 4 and the slope by 16. The quarter lies ${plain(Math.abs(off))} quarters ${off < 0 ? 'before' : 'after'} the middle of its year, so ${count(b * Math.abs(off))} units ${off < 0 ? 'come off' : 'are added'}.`,
      answer,
      errors: [
        err((A + k * B) / 4, 'Gave each quarter a fourth of the year.', 'The trend rises within the year too. Only the middle of the year has this value.', true),
        err((A + k * B) / 4 - b * off, 'Went the wrong way from the middle of the year.', `${at(QUARTERS, q)} comes ${off < 0 ? 'before' : 'after'} the middle of a year that begins in April.`),
        err(A / 4 + b * (4 * k + q), 'Took the first quarter for the origin.', 'The origin is the middle of the year, between the second and the third quarter.'),
        err((A + k * B) / 4 + (B / 4) * off, 'Divided the slope by 4 only.', 'The sales of a quarter rise by a fourth of the slope in a whole year, and by a sixteenth in one quarter.'),
        err(A / 4 + b * k, 'Moved on by single quarters instead of years.', `${yearName(2023 + k)} lies ${k} ${k === 1 ? 'year' : 'years'}, or ${4 * k} quarters, after the origin.`),
      ],
    };
  },
  check: (q) => {
    const m = /y = ([\d,]+) \+ ([\d,]+)x/.exec(q.prompt.text) as RegExpExecArray;
    const [A, B] = [m[1], m[2]].map((x) => Number((x as string).replace(/,/g, ''))) as [number, number];
    const year = grab(q, /of (\d{4})-\d\d\?/) - 2023;
    const i = QUARTERS.findIndex((x) => q.prompt.text.includes(`quarter from ${x}`));
    // Four values in even steps that add to the year, with the same step from year to year.
    const step = B / 16;
    const firstQuarter = (A + B * year - 6 * step) / 4;
    return firstQuarter + i * step;
  },
});

// ---------------------------------------------------------------- c5: seasonal figures

const toHundred = figureTemplate({
  id: 'N16.bring-the-indices-to-400',
  conceptId: 'c5',
  difficulty: 'easy',
  format: POINTS,
  build(rng) {
    const t = pickTrade(rng);
    const raw = seasonOf(rng, t).map((s) => s + rng.int(-6, 6));
    const S = total(raw);
    const q = rng.int(0, 3);
    const r = at(raw, q);
    if (Math.abs(S - 400) < 6) return null;
    return {
      text: `The sales of ${t.goods} by ${t.firm} were divided by their moving averages. The table shows the average of these percentages for each quarter. What is the seasonal index of the quarter from ${at(QUARTERS, q)}?`,
      tables: [table(['Quarter', 'Average (%)'], SHORT.map((x, i) => [x, String(at(raw, i))]))],
      conventions: ['The parts are multiplied. The four indices must add to 400.'],
      hints: ['What do the four averages add up to?'],
      working: [{ title: 'Sum', text: `${plus(raw)} = ${S}` }, { title: 'Index', text: `${r} × 400 ÷ ${S} = ${toDecimals((r * 400) / S, 1)}` }],
      explanation: `The averages add to ${S} and not to 400, so each is multiplied by 400 ÷ ${S}. This gives ${toDecimals((r * 400) / S, 1)}.`,
      answer: (r * 400) / S,
      errors: [
        err(r, 'Left the average as it was.', `With a sum of ${S}, the four figures would make the whole year ${S > 400 ? 'too high' : 'too low'}.`, true),
        err((r * S) / 400, 'Turned the correction round.', `The sum is ${S > 400 ? 'too high, so each figure must go down' : 'too low, so each figure must go up'}.`),
        err((r * 100) / S, 'Made the four add to 100.', 'An average quarter has the index 100, so four of them have 400.'),
        err(r + (400 - S), 'Put the whole gap on one quarter.', 'All four quarters share the correction, each in proportion.'),
      ],
    };
  },
  check: (q) => {
    const xs = column(q);
    const i = QUARTERS.findIndex((x) => q.prompt.text.includes(`quarter from ${x}`));
    return (100 * at(xs, i)) / (total(xs) / 4);
  },
});

const toNil = computedTextTemplate({
  id: 'N16.bring-the-amounts-to-nil',
  conceptId: 'c5',
  difficulty: 'easy',
  build(rng) {
    const t = pickTrade(rng);
    const amounts = amountsOf(rng, t, rng.step(300, 800, 50), 5);
    const c = rng.pick([-1, 1]) * rng.int(2, 9);
    const raw = amounts.map((a) => a + c);
    const q = rng.int(0, 3);
    const r = at(raw, q);
    if (amounts.some((a) => Math.abs(a) < 15) || Math.abs(r) === 4 * Math.abs(c)) return null;
    return {
      text: `The moving averages were taken off the sales of ${t.goods} by ${t.firm}. The table shows the average difference of each quarter. What is the seasonal amount of the quarter from ${at(QUARTERS, q)}, in units?`,
      tables: [table(['Quarter', 'Average difference (units)'], SHORT.map((x, i) => [x, sg(at(raw, i))]))],
      conventions: ['The parts are added. The four seasonal amounts must add to nil.'],
      hints: ['What do the four differences add up to? Share this among the four quarters.'],
      working: [{ title: 'Sum', text: `${raw.map(sg).join(' ')} = ${sg(4 * c)}` }, { title: 'Correction', text: `${sg(4 * c)} ÷ 4 = ${sg(c)}, taken off each quarter` }, { title: 'Seasonal amount', text: `${sg(r)} ${sg(-c)} = ${sg(r - c)}` }],
      explanation: `The four differences add to ${sg(4 * c)}. A fourth of this, ${sg(c)}, is taken off each quarter: ${sg(r - c)}.`,
      correct: sg(r - c),
      errors: [
        err(sg(r), 'Left the difference as it was.', `The four figures would push the whole year ${c > 0 ? 'up' : 'down'} by ${count(4 * Math.abs(c))} units.`, true),
        err(sg(r + c), 'Corrected in the wrong direction.', `The sum is ${c > 0 ? 'above' : 'below'} nil, so each quarter must go ${c > 0 ? 'down' : 'up'}.`),
        err(sg(r - 4 * c), 'Took the whole sum off one quarter.', 'The four quarters share it.'),
        err(sg(c - r), 'Turned the sign round.', `This quarter sells ${r - c > 0 ? 'more' : 'less'} than the trend.`),
      ],
    };
  },
  check: (q) => {
    const xs = column(q);
    const i = QUARTERS.findIndex((x) => q.prompt.text.includes(`quarter from ${x}`));
    return sg(at(xs, i) - total(xs) / 4);
  },
});

const ratioTrend = figureTemplate({
  id: 'N16.index-by-ratio-to-trend',
  conceptId: 'c5',
  difficulty: 'medium',
  format: POINTS,
  build(rng) {
    const t = pickTrade(rng);
    const q = rng.int(0, 3);
    const s = at(t.shape, q);
    const x = again(rng, (r) => {
      const [base, step] = [r.step(200, 600, 20), r.step(20, 100, 20)];
      const trend = [0, 1, 2].map((i) => base + i * step);
      const ratios = [0, 1, 2].map(() => s + r.int(-9, 9));
      const sales = trend.map((v, i) => (v * at(ratios, i)) / 100);
      return sales.every(Number.isInteger) && total(ratios) % 3 === 0 && uniq(ratios).length === 3 ? { trend, ratios, sales } : null;
    });
    if (!x) return null;
    const { trend, ratios, sales } = x;
    const mean = total(ratios) / 3;
    const S = 400 + rng.pick([-1, 1]) * rng.int(7, 16);
    const answer = (mean * 400) / S;
    return {
      text: `${t.firm} finds its seasonal indices by the ratio-to-trend method. The table shows the figures for the quarter from ${at(QUARTERS, q)}. After the same work, the averages of all four quarters add to ${S}. What is the seasonal index of this quarter?`,
      tables: [listTable('Year', [0, 1, 2].map((i) => yearName(2023 + i)), [['Trend by the fitted line', trend], [`${t.goods.charAt(0).toUpperCase()}${t.goods.slice(1)} sold`, sales]])],
      conventions: ['The percentages of the three years are averaged. The four indices must add to 400.'],
      hints: ['State each year’s sales as a percentage of its trend value first.'],
      working: [{ title: 'Sales ÷ trend', text: ratios.map((r) => `${r}%`).join(', ') }, { title: 'Average', text: `${mean}%` }, { title: 'Adjusted', text: `${mean} × 400 ÷ ${S} = ${toDecimals(answer, 1)}` }],
      explanation: `The sales are ${ratios.map((r) => `${r}%`).join(', ')} of the trend, ${mean}% on average. As the four averages add to ${S}, the index is ${mean} × 400 ÷ ${S} = ${toDecimals(answer, 1)}.`,
      answer,
      errors: [
        err(mean, 'Forgot to bring the sum to 400.', `The four averages add to ${S}, so each needs the factor 400 ÷ ${S}.`, true),
        err((mean * S) / 400, 'Turned the correction round.', `The sum is ${S > 400 ? 'too high' : 'too low'}, so the average must go ${S > 400 ? 'down' : 'up'}.`),
        err((at(ratios, 2) * 400) / S, 'Used the last year only.', 'The average of the three years evens out chance.'),
        err((at(ratios, 0) * 400) / S, 'Used the first year only.', 'The average of the three years evens out chance.'),
        err((10000 / mean) * (400 / S), 'Divided the trend by the sales.', 'The index shows the sales as a percentage of the trend.'),
      ],
    };
  },
  check: (q) => {
    const [t, s] = [column(q, 1), column(q, 2)];
    return ((400 / grab(q, /quarters add to (\d+)/)) * total(s.map((x, i) => (100 * x) / at(t, i)))) / 3;
  },
});

const links = figureTemplate({
  id: 'N16.chain-of-link-relatives',
  conceptId: 'c5',
  difficulty: 'complex',
  format: POINTS,
  build(rng) {
    const t = pickTrade(rng);
    const x = again(rng, (r) => {
      const s = seasonOf(r, t);
      const g = 1 + r.int(2, 6) / 100;
      const ls = s.map((v, i) => Math.round(((100 * v) / at(s, (i + 3) % 4)) * g));
      return ls.every((l) => l >= 30 && l <= 330) ? ls : null;
    }, 200);
    if (!x) return null;
    const c = linkChain(x);
    const q = rng.pick([1, 2, 3]);
    const [right, raw] = [at(c.corrected, q), at(c.chain, q)];
    if (c.drift < 1.2 || c.chain.some((v) => v > 500)) return null;
    const one = (n: number) => toDecimals(n, 1);
    return {
      text: `${t.firm} works out its seasonal indices by link relatives. The table shows the average link relative of each quarter, that is, its sales in per cent of the quarter before. The chain begins with 100 for April to June. What is the **corrected** chain relative of the quarter from ${at(QUARTERS, q)}?`,
      tables: [table(['Quarter', 'Average link relative (%)'], SHORT.map((v, i) => [v, String(at(x, i))]))],
      conventions: ['The chain is closed with April to June of the next year. What it then shows above 100 is taken off in equal steps.', 'Keep all decimals until the end. Figures in the options are rounded to one decimal place.'],
      hints: ['Go once round the year. By how much does the second value of April to June differ from 100?'],
      working: [
        { title: 'Chain', text: c.chain.map(one).join(', ') },
        { title: 'April to June again', text: `${one(at(c.chain, 3))} × ${at(x, 0)}% = ${one(c.second)}` },
        { title: 'Drift for a quarter', text: `(${one(c.second)} − 100) ÷ 4 = ${toDecimals(c.drift, 2)}` },
        { title: 'Corrected', text: `${one(raw)} − ${q} × ${toDecimals(c.drift, 2)} = ${one(right)}` },
      ],
      explanation: `After one year, the chain stands at ${one(c.second)} instead of 100, because the trend is still in it. The quarter asked for lies ${q} ${q === 1 ? 'step' : 'steps'} after the start, so ${q} ${q === 1 ? 'part' : 'parts'} of the drift come off. The four corrected figures would then be brought to an average of 100.`.replace('1 part of the drift come off', '1 part of the drift comes off'),
      answer: right,
      errors: [
        err(raw, 'Left the trend in the chain.', `The chain ends at ${one(c.second)} and not at 100. This drift must be taken out.`, true),
        err(raw - (c.second - 100), 'Took the whole drift off this quarter.', 'It is spread over the four steps of the year.'),
        err(raw + q * c.drift, 'Added the drift.', 'The chain has run too high, so the drift is taken off.'),
        ...(q === 1 ? [] : [err(raw - c.drift, 'Took one step of the drift off.', `This quarter lies ${q} steps after the start, so the drift counts ${q} times.`)]),
        err(at(x, q), 'Gave the link relative.', 'A link compares with the quarter before. The chain compares with April to June.'),
        err(raw - ((c.second - 100) * q) / 3, 'Spread the drift over three quarters.', 'Four steps lead from April to June to the same quarter of the next year.'),
      ],
    };
  },
  check: (q) => {
    const xs = column(q);
    const i = QUARTERS.findIndex((x) => q.prompt.text.includes(`quarter from ${x}?`));
    const upTo = (k: number) => xs.slice(1, k + 1).reduce((a, l) => (a * l) / 100, 100);
    const close = (upTo(3) * at(xs, 0)) / 100;
    return upTo(i) - ((close - 100) * i) / 4;
  },
});

// ---------------------------------------------------------------- c6: taking the season out and putting it in

const pace = figureTemplate({
  id: 'N16.year-at-this-pace',
  conceptId: 'c6',
  difficulty: 'easy',
  format: COUNT,
  build(rng) {
    const t = pickTrade(rng);
    const high = rng.bool();
    const i = high ? rng.step(120, 180, 5) : rng.step(40, 80, 5);
    const flat = rng.step(200, 900, 20);
    const sold = (flat * i) / 100;
    if (!Number.isInteger(sold)) return null;
    return {
      text: `In ${high ? t.high : t.low}, ${t.firm} sold ${count(sold)} ${t.goods}. The seasonal index of this month is ${i}%. If business goes on like this, how many will be sold in a whole year?`,
      conventions: ['The indices of the twelve months average 100. There is no trend.'],
      hints: ['What would an average month have sold?'],
      working: [{ title: 'An average month', text: `${count(sold)} ÷ ${i}% = ${count(flat)}` }, { title: 'A year', text: `${count(flat)} × 12 = ${count(12 * flat)}` }],
      explanation: `${high ? t.high : t.low} is ${high ? 'a strong' : 'a weak'} month. Without the season, it stands for ${count(flat)} units a month, or ${count(12 * flat)} a year.`,
      answer: 12 * flat,
      errors: [
        err(12 * sold, 'Multiplied a month with its season by 12.', `This month sells ${i}% of an average month, so it cannot stand for the others.`, true),
        err((12 * sold * i) / 100, 'Multiplied by the index.', 'The season is in the figure already. It must be divided out.'),
        err(12 * (sold + 100 - i), 'Took per cent for units.', `The index is a percentage. ${count(sold)} is divided by ${i}%.`),
        err(11 * flat + sold, 'Put the season back for one month only.', 'Over a whole year, strong and weak months cancel out. Twelve average months give the year.'),
      ],
    };
  },
  check: (q) => (1200 * grab(q, /sold ([\d,]+)/)) / (percents(q)[0] as number),
});

const counted = figureTemplate({
  id: 'N16.count-the-quarters',
  conceptId: 'c6',
  difficulty: 'medium',
  format: COUNT,
  build(rng) {
    const t = pickTrade(rng);
    const season = seasonOf(rng, t);
    const [a, b] = [rng.step(400, 1600, 20), rng.step(5, 40, 1)];
    const [from, years, q] = [rng.int(2021, 2023), rng.int(3, 5), rng.int(0, 3)];
    const n = 4 * years + q;
    const s = at(season, q);
    const trend = a + b * n;
    const answer = (trend * s) / 100;
    if (!Number.isInteger(answer) || s === 100) return null;
    return {
      text: `The trend of the quarterly sales of ${t.firm} is y = ${count(a)} + ${b}t units, with t in quarters and t = 0 for April to June of ${yearName(from)}. The table shows the seasonal indices. How many ${t.goods} are forecast for ${at(QUARTERS, q)} of ${yearName(from + years)}?`,
      tables: [table(['Quarter', 'Seasonal index (%)'], SHORT.map((x, i) => [x, String(at(season, i))]))],
      conventions: [LEVEL, 'The parts are multiplied.'],
      hints: ['How many quarters lie between the origin and the quarter that is asked for?'],
      working: [{ title: 't', text: `${years} years × 4 + ${q} = ${n}` }, { title: 'Trend', text: `${count(a)} + ${b} × ${n} = ${count(trend)}` }, { title: 'With the season', text: `${count(trend)} × ${s}% = ${count(answer)}` }],
      explanation: `The quarter lies ${n} quarters after the origin. The trend of ${count(trend)} units is multiplied by ${s}%.`,
      answer,
      errors: [
        err(((a + b * (n + 1)) * s) / 100, 'Counted the origin as quarter 1.', 't is 0 in the first quarter, so the quarter asked for has a t that is one lower.'),
        err(((a + b * (years + (q === 0 ? 0 : 1))) * s) / 100, 'Counted years and not quarters.', `t goes up by 4 in each year, so it is ${n}.`, true),
        err(trend, 'Left out the season.', `This quarter sells ${s}% of the trend.`),
        err((trend * 100) / s, 'Divided by the index.', 'The season is put in here, so the trend is multiplied.'),
        err((trend * at(season, (q + 1) % 4)) / 100, 'Used the index of the next quarter.', `The index of ${at(QUARTERS, q)} is ${s}%.`),
      ],
    };
  },
  check: (q) => {
    const m = /y = ([\d,]+) \+ (\d+)t/.exec(q.prompt.text) as RegExpExecArray;
    const from = grab(q, /April to June of (\d{4})/);
    const to = /forecast for (.+?) of (\d{4})/.exec(q.prompt.text) as RegExpExecArray;
    const i = QUARTERS.indexOf(to[1] as (typeof QUARTERS)[number]);
    return ((Number((m[1] as string).replace(/,/g, '')) + Number(m[2]) * ((Number(to[2]) - from) * 4 + i)) * at(column(q), i)) / 100;
  },
});

const behind = figureTemplate({
  id: 'N16.growth-behind-season-and-price',
  conceptId: 'c6',
  difficulty: 'complex',
  format: PERCENT,
  build(rng) {
    const t = pickTrade(rng);
    const x = again(rng, (r) => {
      const season = seasonOf(r, t);
      const [i, j] = r.pick([[1, 2], [2, 3], [0, 1], [0, 2], [1, 3], [0, 3]] as const);
      const [s1, s2] = [at(season, i), at(season, j)];
      const [g, p, flat] = [r.pick([2, 4, 5, 8, 10, 12, 15]), r.pick([4, 5, 6, 8, 10]), r.step(200, 900, 20)];
      const [v1, v2] = [(flat * s1) / 100, (flat * (100 + g) * s2 * (100 + p)) / 1000000];
      return s1 !== s2 && g !== p && Number.isInteger(v1) && Math.abs(v2 * 100 - Math.round(v2 * 100)) < 1e-6 ? { i, j, s1, s2, g, p, v1, v2: Math.round(v2 * 100) / 100, flat } : null;
    }, 400);
    if (!x) return null;
    const { i, j, s1, s2, g, p, v1, v2, flat } = x;
    const lakh = (n: number) => `₹ ${plain(n)} lakh`;
    return {
      text: `${t.firm} sold ${t.goods} for ${lakh(v1)} from ${at(QUARTERS, i)} and for ${lakh(v2)} from ${at(QUARTERS, j)} of the same year. The seasonal indices of the two quarters are ${s1}% and ${s2}%. Between them, all selling prices went up by ${p}%. By how much per cent did the **quantity** grow, if the season is left out?`,
      conventions: [LEVEL, 'The parts are multiplied.'],
      hints: ['Take the season out of both amounts. What else has moved the second amount, besides the quantity?'],
      working: [
        { title: 'Without the season', text: `${plain(v1)} ÷ ${s1}% = ${plain(flat)}; ${plain(v2)} ÷ ${s2}% = ${plain((v2 * 100) / s2, 3)} (₹ lakh)` },
        { title: 'At the old prices', text: `${plain((v2 * 100) / s2, 3)} ÷ ${(100 + p) / 100} = ${plain((flat * (100 + g)) / 100)}` },
        { title: 'Growth', text: `${plain((flat * (100 + g)) / 100)} ÷ ${plain(flat)} − 1 = ${g}%` },
      ],
      explanation: `Without the season, sales rose by ${pc(((100 + g) * (100 + p)) / 100 - 100)}. Higher prices alone would have brought ${p}%. The rest is quantity: ${plain(((100 + g) * (100 + p)) / 10000, 4)} ÷ ${(100 + p) / 100} = ${(100 + g) / 100}, a growth of ${g}%.`,
      answer: g,
      errors: [
        err(((100 + g) * (100 + p)) / 100 - 100, 'Left the higher prices in.', `Part of the growth in rupees comes from prices that are ${p}% higher.`, true),
        err(((100 + g) * (100 + p)) / 100 - 100 - p, 'Took the price rise off instead of dividing.', 'Quantity and price multiply, so the price rise is divided out.'),
        err(Math.abs((100 * v2) / v1 - 100), 'Compared the amounts as they stand.', 'The two quarters have different seasons, and prices have changed.'),
        err(p, 'Gave the rise of the prices.', 'The question asks for the quantity.'),
        err(Math.abs(((100 * v2) / v1) * (100 / (100 + p)) - 100), 'Left the season in.', `The indices of ${s1}% and ${s2}% must be divided out.`),
        err(((100 + g) * (100 + p) * (100 + p)) / 10000 - 100, 'Multiplied by the price rise.', 'Higher prices are already in the second amount. They must be divided out.'),
      ],
    };
  },
  check: (q) => {
    const m = [...q.prompt.text.matchAll(/₹ ([\d,.]+) lakh/g)].map((y) => Number((y[1] as string).replace(/,/g, ''))) as [number, number];
    const [s1, s2, p] = percents(q) as [number, number, number];
    return ((m[1] / s2) * s1 * 10000) / (m[0] * (100 + p)) - 100;
  },
});

// ---------------------------------------------------------------- c7: errors

const MONTHS = ['August', 'September', 'October', 'November'] as const;
const mape = figureTemplate({
  id: 'N16.average-error-in-per-cent',
  conceptId: 'c7',
  difficulty: 'medium',
  format: PERCENT,
  build(rng) {
    const t = pickTrade(rng);
    const x = again(rng, (r) => {
      const pcs = [0, 1, 2, 3].map(() => r.pick([-1, 1]) * r.pick([2, 4, 5, 6, 8, 10, 12, 15, 20]));
      const actual = [0, 1, 2, 3].map(() => r.step(150, 950, 25));
      const forecast = actual.map((a, i) => a - (a * at(pcs, i)) / 100);
      return forecast.every(Number.isInteger) && total(pcs.map(Math.abs)) % 2 === 0 && Math.abs(total(pcs)) > 3 && pcs.some((v) => v < 0) && pcs.some((v) => v > 0) ? { pcs, actual, forecast } : null;
    }, 400);
    if (!x) return null;
    const { pcs, actual, forecast } = x;
    const e = errorSizes(actual, forecast);
    const errors = actual.map((a, i) => a - at(forecast, i));
    return {
      text: `The table compares the forecasts of ${t.firm} with the ${t.goods} that were sold. What is the mean absolute percentage error of the four months?`,
      tables: [listTable('Month', MONTHS, [['Forecast', forecast], ['Sold', actual]])],
      conventions: ['Each error is taken in per cent of the actual sales of its month.'],
      hints: ['Find the error of each month in per cent first, without its sign.'],
      working: [{ title: 'Errors in units', text: errors.map(sg).join(', ') }, { title: 'In per cent, without signs', text: pcs.map((v) => `${Math.abs(v)}%`).join(', ') }, { title: 'Average', text: `${total(pcs.map(Math.abs))}% ÷ 4 = ${toDecimals(e.mape, 2)}%` }],
      explanation: `The forecasts are off by ${toDecimals(e.mape, 2)}% of the sales on average. The measure has no unit, so it can be compared with that of other goods.`,
      answer: e.mape,
      errors: [
        err(Math.abs(total(pcs)) / 4, 'Let plus and minus cancel out.', 'The signs are left out. A forecast that is once too high and once too low is still wrong twice.', true),
        err(total(errors.map((v, i) => (100 * Math.abs(v)) / at(forecast, i))) / 4, 'Took per cent of the forecasts.', 'The base is what was really sold.'),
        err((100 * total(errors.map(Math.abs))) / total(actual), 'Divided all errors by all sales.', 'The percentages of the single months are averaged, so each month counts alike.'),
        err(total(pcs.map(Math.abs)), 'Forgot to divide by the months.', 'It is an average of four months.'),
        err(Math.max(...pcs.map(Math.abs)), 'Took the worst month.', 'The measure is an average of all months.'),
      ],
    };
  },
  check: (q) => {
    const [f, a] = [column(q, 1), column(q, 2)];
    return (25 * total(a.map((x, i) => Math.abs(1 - at(f, i) / x) * 100))) / 100;
  },
});

const peak = figureTemplate({
  id: 'N16.output-for-the-season',
  conceptId: 'c7',
  difficulty: 'complex',
  format: COUNT,
  build(rng) {
    const t = pickTrade(rng);
    const i = rng.step(130, 180, 10);
    const trend = rng.step(300, 900, 10);
    const errors = again(rng, (r) => {
      const xs = [0, 1, 2, 3].map(() => r.pick([-1, 1]) * r.int(5, 40));
      return total(xs.map(Math.abs)) % 4 === 0 && Math.abs(total(xs)) >= 12 && total(xs) % 4 === 0 && xs.some((v) => v < 0) && xs.some((v) => v > 0) ? xs : null;
    }, 400);
    if (!errors) return null;
    const mad = total(errors.map(Math.abs)) / 4;
    const k = rng.pick([2, 3]);
    const stock = rng.step(40, 200, 10);
    const need = (trend * i) / 100;
    const answer = need + k * mad - stock;
    if (!Number.isInteger(need) || answer < 100) return null;
    return {
      text: `For ${t.high}, the trend of ${t.firm} is ${count(trend)} ${t.goods}, and the seasonal index of the month is ${i}%. At the end of the month, the firm wants a safety stock of ${k === 2 ? 'twice' : 'three times'} the mean absolute deviation of its last four forecasts. The month begins with ${count(stock)} units in stock. How many units must be made, if sales come out as forecast?`,
      tables: [table(['Month', 'Sales − forecast (units)'], [1, 2, 3, 4].map((m) => [`${5 - m} ${m === 4 ? 'month' : 'months'} before`, sg(at(errors, m - 1))]))],
      conventions: ['The parts are multiplied.'],
      hints: ['Forecast + safety stock − stock at the start.'],
      working: [{ title: 'Forecast', text: `${count(trend)} × ${i}% = ${count(need)}` }, { title: 'Mean absolute deviation', text: `(${plus(errors.map(Math.abs))}) ÷ 4 = ${mad}` }, { title: 'Safety stock', text: `${k} × ${mad} = ${k * mad}` }, { title: 'To be made', text: `${count(need)} + ${k * mad} − ${stock} = ${count(answer)}` }],
      explanation: `The forecast is ${count(need)} units. The errors have an average size of ${mad}, so ${k * mad} units are kept as a cushion. With ${count(stock)} in stock, ${count(answer)} must be made.`,
      answer,
      errors: [
        err(need + (k * Math.abs(total(errors))) / 4 - stock, 'Let the errors cancel out.', `The signs are left out. The average size of the errors is ${mad}.`, true),
        err(need - stock, 'Left out the safety stock.', 'The firm wants units in hand at the end of the month.'),
        err(need + k * mad, 'Forgot the stock at the start.', `${count(stock)} units are there already.`),
        err(trend + k * mad - stock, 'Left out the season.', `${t.high} sells ${i}% of the trend.`),
        err(need + k * total(errors.map(Math.abs)) - stock, 'Took the sum of the errors.', 'The deviation is an average of four months.'),
      ],
    };
  },
  check: (q) => {
    const errors = column(q);
    const k = q.prompt.text.includes('twice') ? 2 : 3;
    const want = (grab(q, /is ([\d,]+) /) * (percents(q)[0] as number)) / 100;
    return want + (k * total(errors.map(Math.abs))) / errors.length - grab(q, /begins with ([\d,]+)/);
  },
});

export const figureTemplates: Template[] = [
  joined, rest, howMany, halves, beyond, curve, origin, partYear, toHundred, toNil, ratioTrend, links, pace, counted, behind, mape, peak,
].map((t) => twoMarks(t as Template));
