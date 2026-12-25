/** V28 figure templates on returns: a holding over a year, steady growth, the last holding, and how two returns move together. */
import { table } from '@/content/rich';
import { covarianceOf, deviationProducts, expected, varianceOf } from '@/engine/finance/riskReturn';
import type { Template } from '../api';
import {
  CHANCES, LAKH, NO_COSTS, PERCENT, SIGNED_1, SIGNED_2, SQUARED_UNIT, add, at, bare, columnOf, err, figureTemplate, grab, keyed, patiently, percent, percents, pickPerson, pickShares, plain, rate,
  rupees, signedRupees, signedTemplate, statesOf, statesTable, twoMarks, within,
} from './V28.shared';

const YEARS = [2022, 2023, 2024, 2025, 2026] as const;

const fromPrices = figureTemplate({
  id: 'V28.return-of-two-holdings-from-prices',
  conceptId: 'c1',
  difficulty: 'easy',
  format: PERCENT,
  build: patiently((rng) => {
    const [p, q] = pickShares(rng, 2) as [string, string];
    const count = [rng.int(2, 12) * 100, rng.int(2, 12) * 100];
    const start = [rng.int(6, 20) * 10, rng.int(25, 60) * 10];
    const end = [at(start, 0) + rng.int(-3, 8) * 5, at(start, 1) + rng.int(-6, 12) * 10];
    const paid = [rng.pick([30, 40, 50, 60]), rng.pick([80, 100, 120, 150])];
    const cost = count.map((n, i) => n * at(start, i));
    const total = add(cost);
    const gains = count.map((n, i) => n * (at(end, i) - at(start, i)));
    const dividends = count.map((n, i) => (n * at(paid, i)) / 10);
    const answer = ((add(gains) + add(dividends)) / total) * 100;
    if (answer < 3 || at(end, 0) === at(start, 0) || at(end, 1) === at(start, 1) || Math.abs(at(cost, 0) / at(cost, 1) - 1) < 0.2) return null;
    const single = cost.map((c, i) => ((at(gains, i) + at(dividends, i)) / c) * 100);
    const late = count.map((n, i) => n * at(end, i));
    return {
      text: `${pickPerson(rng)} held two shares for a year. All shares have a face value of ₹ 10. What was the return of the whole portfolio for the year?`,
      tables: [table(['Share', 'Number held', 'Price at the start (₹)', 'Price at the end (₹)', 'Dividend (% of face value)'], [p, q].map((x, i) => [x, rupees(at(count, i)).slice(2), String(at(start, i)), String(at(end, i)), `${at(paid, i)}%`]))],
      conventions: ['The dividends came at the end of the year.', NO_COSTS],
      hints: ['A dividend of 40% on a share of ₹ 10 is ₹ 4.', 'Set the whole gain against the whole sum at the start.'],
      working: [
        { title: 'Value at the start', text: `${rupees(at(cost, 0))} + ${rupees(at(cost, 1))} = ${rupees(total)}` },
        { title: 'Dividends', text: `${rupees(at(count, 0)).slice(2)} × ₹ ${at(paid, 0) / 10} + ${rupees(at(count, 1)).slice(2)} × ₹ ${at(paid, 1) / 10} = ${rupees(add(dividends))}` },
        { title: 'Change in prices', text: `${signedRupees(at(gains, 0))} ${at(gains, 1) < 0 ? '−' : '+'} ${rupees(Math.abs(at(gains, 1)))} = ${signedRupees(add(gains))}` },
        { title: 'Return', text: `${rupees(add(gains) + add(dividends))} ÷ ${rupees(total)} = ${rate(answer)}` },
      ],
      explanation: `The money at the start earned ${rate(answer)}. The same figure comes out if the two returns of ${rate(at(single, 0))} and ${rate(at(single, 1))} are weighted by the values at the start.`,
      answer,
      errors: keyed(rng, [
        err((add(gains) + at(late, 0) * (at(paid, 0) / 100) + at(late, 1) * (at(paid, 1) / 100)) / total * 100, 'Took the dividend rate on the market price.', 'A dividend rate is declared on the face value of ₹ 10.'),
        err((add(gains) / total) * 100, 'Left out the dividends.', 'The return is made of dividend and change in price.'),
        err(add(single) / 2, 'Took the plain average of the two returns.', 'The two holdings differ in value, so they need weights.'),
        err((single.reduce((s, r, i) => s + r * at(late, i), 0) / add(late)), 'Weighted by the values at the end.', 'The money was at work from the start, so the values at the start are the weights.'),
        err(((add(gains) + add(dividends)) / add(late)) * 100, 'Divided by the value at the end.', 'A return is measured on the money at the start.'),
        err((single.reduce((s, r, i) => s + r * at(count, i), 0) / add(count)), 'Weighted by the numbers of shares.', 'What counts is the money in each holding: number × price.'),
      ], 4),
    };
  }),
  check: (q) => {
    const [n, a, b, d] = [1, 2, 3, 4].map((i) => columnOf(q, i)) as [number[], number[], number[], number[]];
    const end = n.reduce((s, x, i) => s + x * (at(b, i) + at(d, i) / 10), 0);
    return (end / n.reduce((s, x, i) => s + x * at(a, i), 0) - 1) * 100;
  },
});

const steady = figureTemplate({
  id: 'V28.steady-rate-behind-two-uneven-years',
  conceptId: 'c1',
  difficulty: 'medium',
  format: PERCENT,
  build: patiently((rng) => {
    const up = rng.int(20, 60);
    const down = -rng.int(8, 30);
    const [a, b] = rng.bool() ? [up, down] : [down, up];
    const end = (1 + a / 100) * (1 + b / 100);
    const answer = (Math.sqrt(end) - 1) * 100;
    if (answer < 1.5) return null;
    const start = rng.int(2, 12) * LAKH;
    return {
      text: `A portfolio of ${rupees(start)} returned ${rate(a)} in its first year and ${rate(b)} in its second. Nothing was added or taken out. Which steady yearly rate would have led to the same final sum?`,
      conventions: ['Dividends were put back into the portfolio, and the returns contain them.'],
      hints: ['What has ₹ 1 become after two years?', 'Two equal steps that lead there: take a square root.'],
      working: [
        { title: '₹ 1 after two years', text: `${plain(1 + a / 100)} × ${plain(1 + b / 100)} = ${plain(end)}` },
        { title: 'Steady rate', text: `√${plain(end)} − 1 = ${rate(answer)}` },
        { title: 'Final sum', text: `${rupees(start)} × ${plain(end)} = ${rupees(Math.round(start * end))}` },
      ],
      explanation: `This is the geometric mean, ${rate(answer)} a year. The arithmetic mean of ${rate((a + b) / 2)} is higher, as a loss is taken from a sum of another size than the gain. The more the returns swing, the wider this gap.`,
      answer,
      errors: keyed(rng, [
        ...rng.shuffle([
          err((end ** (1 / 3) - 1) * 100, 'Took the third root.', 'Start, middle and end are three dates, but only two years lie between them.'),
          err(answer / 2, 'Halved the rate after taking the root.', 'The root has already turned two years into one.'),
        ]).slice(0, rng.int(0, 2)),
        err((a + b) / 2, 'Took the arithmetic mean.', 'Money grows by multiplying, and not by adding rates.'),
        err(((end - 1) * 100) / 2, 'Halved the growth of both years together.', 'The second year also earns on the result of the first.'),
        err((end - 1) * 100, 'Gave the growth of both years together.', 'The question asks for a yearly rate.'),
      ], 2),
    };
  }),
  check: (q) => {
    const m = /returned (−?[\d.]+)% in its first year and (−?[\d.]+)%/.exec(q.prompt.text);
    const [a, b] = [m?.[1], m?.[2]].map((x) => 1 + Number((x ?? '').replace('−', '-')) / 100) as [number, number];
    return Math.exp((Math.log(a) + Math.log(b)) / 2) * 100 - 100;
  },
});

const lastHolding = figureTemplate({
  id: 'V28.return-needed-from-the-last-holding',
  conceptId: 'c1',
  difficulty: 'easy',
  format: PERCENT,
  build: patiently((rng) => {
    const w = rng.pick([[0.3, 0.45, 0.25], [0.25, 0.35, 0.4], [0.2, 0.5, 0.3], [0.4, 0.35, 0.25], [0.3, 0.5, 0.2], [0.45, 0.15, 0.4]] as const);
    const total = rng.int(4, 20) * LAKH;
    const [a, b] = [rng.int(6, 9), rng.int(10, 15)];
    const goal = rng.pick([10.5, 11, 11.5, 12, 12.5, 13]);
    const have = w[0] * a + w[1] * b;
    const answer = (goal - have) / w[2];
    if (answer < 9 || answer > 26) return null;
    const names = ['Government bonds', 'Shares of large firms', 'Shares of small firms'];
    return {
      text: `${pickPerson(rng)} has ${rupees(total)} in three holdings and hopes for ${rate(goal)} on the whole. Which return must the shares of small firms bring?`,
      tables: [table(['Holding', 'Amount', 'Expected return'], names.map((x, i) => [x, rupees(Math.round(at(w, i) * total)), i === 2 ? 'To be found' : rate(i === 0 ? a : b)]))],
      hints: ['Which gain is needed in rupees, or in points of the whole?', 'Take off what the first two holdings bring.'],
      working: [
        { title: 'First two holdings', text: `${percent(w[0])} × ${a}% + ${percent(w[1])} × ${b}% = ${rate(have)} of the whole` },
        { title: 'Still needed', text: `${rate(goal)} − ${rate(have)} = ${rate(goal - have)}` },
        { title: 'On the last holding', text: `${rate(goal - have)} ÷ ${plain(w[2])} = ${rate(answer)}` },
      ],
      explanation: `The last ${percent(w[2])} of the money must bring ${rate(answer)}. Whether a holding can honestly be expected to do so is another question.`,
      answer,
      errors: keyed(rng, [
        err(3 * goal - a - b, 'Treated the three holdings as if they were of equal size.', 'Each return counts with the money in its holding.'),
        err(have, 'Gave what the first two holdings bring.', 'The last holding has to fill the gap up to the goal.'),
        err(goal, 'Took the goal of the whole as the goal of the last holding.', 'Together the first two holdings do not bring the goal, so the last one has to make up for them.'),
        err((goal - have) / (1 - w[2]), 'Divided by the weight of the other two.', 'The gap is filled by the last holding alone.'),
      ].filter((e) => e.value > 0 && e.value < 60), 2),
    };
  }),
  check: (q) => {
    const m = columnOf(q, 1);
    const r = columnOf(q, 2);
    const goal = percents(q)[0] as number;
    return (add(m) * goal - at(m, 0) * at(r, 0) - at(m, 1) * at(r, 1)) / at(m, 2);
  },
});

/** Yearly returns of two shares, each with a whole number as its average. */
const twoSeries = (rng: { int: (a: number, b: number) => number }, n: number): [number[], number[]] | null => {
  const draw = (lo: number, hi: number): number[] => Array.from({ length: n }, () => rng.int(lo, hi));
  const [x, y] = [draw(-6, 28), draw(-10, 34)];
  const fine = (r: readonly number[]) => Number.isInteger(add(r) / n) && add(r) / n >= 5 && Math.min(...r) <= 4 && new Set(r).size === n;
  return fine(x) && fine(y) ? [x, y] : null;
};
const yearsOf = (names: readonly [string, string], x: readonly number[], y: readonly number[]) =>
  table(['Year', ...names], x.map((v, i) => [String(at(YEARS, YEARS.length - x.length + i)), rate(v), rate(at(y, i))]));

const pastCovariance = signedTemplate({
  id: 'V28.covariance-from-past-years',
  conceptId: 'c2',
  difficulty: 'medium',
  format: SIGNED_1,
  build: patiently((rng) => {
    const n = rng.pick([4, 5]);
    const pair = twoSeries(rng, n);
    if (!pair) return null;
    const [x, y] = pair;
    const names = pickShares(rng, 2) as [string, string];
    const sample = rng.bool();
    const all = deviationProducts(x, y);
    const [mx, my] = [add(x) / n, add(y) / n];
    const by = sample ? n - 1 : n;
    const answer = all / by;
    if (Math.abs(answer) < 12) return null;
    const products = x.map((v, i) => (v - mx) * (at(y, i) - my));
    return {
      text: `Find the covariance between the yearly returns of two shares. ${sample ? 'Treat the years as a **sample** and divide by one less than their number.' : 'Treat the years as the **whole population** and divide by their number.'}`,
      tables: [yearsOf(names, x, y)],
      conventions: [SQUARED_UNIT],
      hints: ['First the two averages, then the distance of each year from its own average.', 'A product is below nil if one share did well and the other badly.'],
      working: [
        { title: 'Averages', text: `${rate(mx)} and ${rate(my)}` },
        { title: 'Products of the distances', text: products.map((v) => plain(v)).join('; ') },
        { title: 'Covariance', text: `${plain(all)} ÷ ${by} = ${plain(answer, 2)}` },
      ],
      explanation: `The covariance is ${plain(answer, 1)}. ${answer > 0 ? 'The years in which both shares lay on the same side of their averages weigh more than the rest.' : 'The years in which one share lay above its average and the other below weigh more than the rest.'}`,
      answer,
      errors: keyed(rng, [
        err(all / (sample ? n : n - 1), sample ? 'Divided by the number of years.' : 'Divided by one less than the number of years.', sample ? 'The question treats the years as a sample.' : 'The question treats the years as the whole population.'),
        err(add(products.map(Math.abs)) / by, 'Dropped the minus signs of the products.', 'A year in which the two moved apart pulls the covariance down.'),
        err(all, 'Did not divide the sum of the products.', 'A covariance is an average.'),
        err(add(x.map((v, i) => v * at(y, i))) / by, 'Multiplied the returns themselves.', 'Take each return as a distance from its own average.'),
        err(-answer, 'Turned the sign round.', 'Two distances with the same sign give a product above nil.'),
      ], 2),
    };
  }),
  check: (q) => {
    const [x, y] = [columnOf(q, 1), columnOf(q, 2)];
    const n = x.length;
    const top = x.reduce((s, v, i) => s + v * at(y, i), 0) - (add(x) * add(y)) / n;
    return top / (/\*\*sample\*\*/.test(q.prompt.text) ? n - 1 : n);
  },
});

const pastCorrelation = signedTemplate({
  id: 'V28.correlation-over-past-years',
  conceptId: 'c2',
  difficulty: 'medium',
  format: SIGNED_2,
  build: patiently((rng) => {
    const pair = twoSeries(rng, 4);
    if (!pair) return null;
    const [x, y] = pair;
    const names = pickShares(rng, 2) as [string, string];
    const [xy, xx, yy] = [deviationProducts(x, y), deviationProducts(x, x), deviationProducts(y, y)];
    const answer = xy / Math.sqrt(xx * yy);
    if (Math.abs(answer) < 0.15 || Math.abs(answer) > 0.95) return null;
    const [mx, my] = [add(x) / 4, add(y) / 4];
    const same = x.filter((v, i) => (v - mx) * (at(y, i) - my) > 0).length;
    return {
      text: 'What is the correlation between the yearly returns of these two shares over the four years?',
      tables: [yearsOf(names, x, y)],
      hints: ['You need three sums: of the products of the distances, and of the squares of each.', 'The number of years cancels out.'],
      working: [
        { title: 'Averages', text: `${rate(mx)} and ${rate(my)}` },
        { title: 'Sum of the products', text: `${x.map((v, i) => plain((v - mx) * (at(y, i) - my))).join('; ')}: together ${plain(xy)}` },
        { title: 'Sums of the squares', text: `${plain(xx)} and ${plain(yy)}` },
        { title: 'Correlation', text: `${plain(xy)} ÷ √(${plain(xx)} × ${plain(yy)}) = ${plain(answer, 2)}` },
      ],
      explanation: `The correlation is ${plain(answer, 2)}. It does not matter whether you divide by the years or by one less, as long as you do the same on top and below.`,
      answer,
      errors: keyed(rng, within([
        err(answer * answer, 'Squared the correlation.', 'The square tells how much of one variance the other explains. The question asks for the correlation itself.'),
        err((answer * 4) / 3, 'Divided the products by three and the squares by four.', 'Use one divisor for all three sums.'),
        err(-answer, 'Turned the sign round.', 'Two distances with the same sign give a product above nil.'),
        err(xy / xx, 'Divided by the variance of the first share alone.', 'A correlation is measured against both standard deviations.'),
        err(xy / yy, 'Divided by the variance of the second share alone.', 'A correlation is measured against both standard deviations.'),
        err((2 * same - 4) / 4, 'Only counted the years in which the two moved the same way.', 'The size of the movements matters as well.'),
      ], -1, 1), 2),
    };
  }),
  check: (q) => {
    const z = (r: readonly number[]) => {
      const m = add(r) / r.length;
      const s = Math.sqrt(add(r.map((v) => (v - m) ** 2)) / r.length);
      return r.map((v) => (v - m) / s);
    };
    const [a, b] = [z(columnOf(q, 1)), z(columnOf(q, 2))];
    return add(a.map((v, i) => v * at(b, i))) / a.length;
  },
});

const mixFromStates = figureTemplate({
  id: 'V28.risk-of-a-mixture-straight-from-the-states',
  conceptId: 'c2',
  difficulty: 'complex',
  format: PERCENT,
  build: patiently((rng) => {
    const p = rng.pick(CHANCES);
    const w = rng.pick([0.25, 0.4, 0.5, 0.6, 0.75]);
    const a = [rng.int(24, 40), rng.int(10, 18), -rng.int(4, 20)];
    const b = rng.bool() ? [rng.int(-4, 6), rng.int(8, 14), rng.int(16, 26)] : [rng.int(14, 24), rng.int(8, 12), rng.int(0, 6)];
    const mix = a.map((x, i) => w * x + (1 - w) * at(b, i));
    const names = pickShares(rng, 2) as [string, string];
    const mean = expected(mix, p);
    const variance = varianceOf(mix, p);
    const answer = Math.sqrt(variance);
    const [sa, sb] = [a, b].map((r) => Math.sqrt(varianceOf(r, p))) as [number, number];
    const cov = covarianceOf(a, b, p);
    if (answer < 1.2 || Math.abs(mean * 100 - Math.round(mean * 100)) > 1e-6) return null;
    const even = add(mix) / 3;
    return {
      text: `${percent(w)} of a portfolio is in ${names[0]} and the rest in ${names[1]}. What is the standard deviation of the return of the portfolio?`,
      tables: [statesTable(rng, p, [[names[0], a], [names[1], b]])],
      conventions: ['The probabilities cover all states.'],
      hints: ['There is a short way: what does the whole portfolio return in each state?', 'Treat the portfolio as a single security from then on.'],
      working: [
        { title: 'Portfolio in each state', text: mix.map((x) => rate(x)).join('; ') },
        { title: 'Expected return', text: mix.map((x, i) => `${at(p, i)} × ${bare(x)}`).join(' + ') + ` = ${rate(mean)}` },
        { title: 'Variance', text: `${mix.map((x, i) => `${at(p, i)} × ${bare(x - mean)}²`).join(' + ')} = ${plain(variance, 2)}` },
        { title: 'Standard deviation', text: `√${plain(variance, 2)} = ${rate(answer)}` },
      ],
      explanation: `The standard deviation is ${rate(answer)}. The long way, with two variances and the covariance of ${plain(cov, 2)}, gives the same figure.`,
      answer,
      errors: keyed(rng, [
        err(w * sa + (1 - w) * sb, 'Averaged the two standard deviations.', 'This holds only for a correlation of +1.'),
        err(Math.sqrt((w * sa) ** 2 + ((1 - w) * sb) ** 2), 'Left the covariance out.', `The two shares move ${cov > 0 ? 'together' : 'against each other'}, and this changes the risk.`),
        err(Math.sqrt(add(mix.map((x) => (x - even) ** 2)) / 3), 'Gave the three states equal weight.', 'Each squared distance counts with its probability.'),
        err(variance, 'Stopped at the variance.', 'The standard deviation is its square root.'),
      ], 2),
    };
  }),
  check: (q) => {
    const { p, r: a } = statesOf(q);
    const b = statesOf(q, 3).r;
    const w = grab(q, /^([\d.]+)%/) / 100;
    const m = a.map((x, i) => w * x + (1 - w) * at(b, i));
    return Math.sqrt(m.reduce((s, x, i) => s + at(p, i) * x * x, 0) - m.reduce((s, x, i) => s + at(p, i) * x, 0) ** 2);
  },
});

export const returnTemplates: Template[] = [fromPrices, steady, lastHolding, pastCovariance, pastCorrelation, mixFromStates].map((t) => twoMarks(t as Template));
