/** F03 figure templates on one security and on two together: returns, spread, covariance, and mixes. */
import { table } from '@/content/rich';
import { covarianceOf, expected, holdingReturn, leastRiskWeight, pairRisk, pairVariance, pastVariance, varianceOf } from '@/engine/finance/riskReturn';
import { toDecimals, roundTo } from '@/engine/math/round';
import type { Template } from '../api';
import {
  CHANCES, PERCENT, RATIO, SQUARED, add, amounts, at, bare, beside, computedTextTemplate, err, figureTemplate, grab, percents, pickCompany, points, rate, readRate, rupees, statesOf, statesTable, twoMarks,
} from './F03.shared';

const SPREAD = 'The probabilities cover all states, so the spread is that of the whole population.';
const near = (x: number, step: number): number => roundTo(Math.round(x / step) * step, 6);
const exact = (x: number, dp: number): boolean => Math.abs(x - roundTo(x, dp)) < 1e-9;

// ---------------------------------------------------------------- c1: the return of a year

const oneYear = figureTemplate({
  id: 'F03.return-of-one-year-on-a-share',
  conceptId: 'c1',
  difficulty: 'easy',
  format: PERCENT,
  build(rng) {
    const start = rng.int(8, 60) * 10;
    const end = start + rng.int(-6, 14) * Math.round(start / 50) * 2;
    const dividend = rng.int(1, 6) * Math.max(1, Math.round(start / 100)) * 2;
    if (Math.abs(end - start) < 0.03 * start || end === start) return null;
    const answer = holdingReturn(start, end, dividend);
    if (answer <= 1) return null;
    const gain = ((end - start) / start) * 100;
    return {
      text: `A share of ${pickCompany(rng)} was bought for ₹ ${start}. During the year it paid a dividend of ₹ ${dividend}, and at the end of the year it is quoted at ₹ ${end}. What is the return for the year?`,
      conventions: ['Ignore tax and brokerage. The dividend was received at the end of the year.'],
      hints: ['What did the holder gain in all, and on what sum?'],
      working: [
        { title: 'Gain in all', text: `Dividend ₹ ${dividend} ${end > start ? `and rise of ₹ ${end - start}` : `less fall of ₹ ${start - end}`} = ₹ ${end - start + dividend}` },
        { title: 'Return', text: `₹ ${end - start + dividend} ÷ ₹ ${start} = ${rate(answer)}` },
      ],
      explanation: `The total return is dividend and change in price together, on the price paid: ${rate(answer)}.`,
      answer,
      errors: [
        err((dividend / start) * 100, 'Took the dividend alone.', 'That is the dividend yield. The change in price belongs to the return too.', true),
        err(gain, 'Took the change in price alone.', 'The dividend is a part of the return.'),
        err(gain + dividend, 'Added the rupees of the dividend to the percentage of the gain.', 'Turn the dividend into a percentage of the price paid before adding.'),
        err(((end - start + dividend) / (start - dividend)) * 100, 'Took the dividend off the price paid.', 'The money put in was the full price. The dividend came later.'),
        err(((end - start + dividend) / end) * 100, 'Divided by the price at the end.', 'The return is measured on the money put in at the start.'),
        err(gain - (dividend / start) * 100, 'Took the dividend off the gain.', 'The holder receives the dividend, so it adds to the return.'),
        err(-gain + (dividend / start) * 100, 'Counted the fall in price as a gain.', 'A fall in price reduces the return.'),
        err((dividend / end) * 100, 'Set the dividend against the price at the end.', 'Gain and dividend together are set against the price at the start.'),
      ],
    };
  },
  check: (q) => {
    const [start, dividend, end] = amounts(q) as [number, number, number];
    return ((end + dividend) / start - 1) * 100;
  },
});

const YEARS_OF = [2023, 2024, 2025, 2026];
const averageOfYears = figureTemplate({
  id: 'F03.average-return-from-prices-and-dividends',
  conceptId: 'c1',
  difficulty: 'medium',
  format: PERCENT,
  build(rng) {
    const price = [rng.int(5, 30) * 20];
    const dividend = [0];
    const returns: number[] = [];
    for (let i = 0; i < 3; i++) {
      const p = at(price, i);
      const next = Math.round((p * rng.pick([0.85, 0.9, 1.05, 1.1, 1.2, 1.25, 1.3])) / 2) * 2;
      const d = Math.max(2, Math.round(p * rng.pick([0.02, 0.03, 0.04])));
      price.push(next);
      dividend.push(d);
      returns.push(holdingReturn(p, next, d));
    }
    const answer = add(returns) / 3;
    if (answer < 3 || Math.min(...returns) > 0) return null;
    const gains = [0, 1, 2].map((i) => (at(price, i + 1) / at(price, i) - 1) * 100);
    const all = (at(price, 3) - at(price, 0) + add(dividend)) / at(price, 0);
    return {
      text: `These are the prices and dividends of a share of ${pickCompany(rng)}. What was the arithmetic average of its three yearly returns?`,
      tables: [table(['Year', 'Price at the end of the year (₹)', 'Dividend paid in the year (₹)'], YEARS_OF.map((y, i) => [String(y), String(at(price, i)), i === 0 ? '−' : String(at(dividend, i))]))],
      conventions: ['The return of a year is dividend and change in price, on the price at the start of the year.'],
      hints: ['Four prices give three yearly returns. Find each one first.'],
      working: [
        ...returns.map((r, i) => ({ title: String(at(YEARS_OF, i + 1)), text: `(${at(price, i + 1)} + ${at(dividend, i + 1)}) ÷ ${at(price, i)} − 1 = ${rate(r)}` })),
        { title: 'Average', text: `Sum of the three ÷ 3 = ${rate(answer)}` },
      ],
      explanation: `The three returns are ${returns.map((r) => rate(r)).join(', ')}, and their plain average is ${rate(answer)}. A steady rate that leads to the same end would be a little lower.`,
      answer,
      errors: [
        err(add(gains) / 3, 'Left out the dividends.', 'A holder earns the dividend as well as the rise in price.', true),
        err((all / 3) * 100, 'Took the gain of all years on the first price, and divided by three.', 'Each year’s return is measured on the price at the start of that year.'),
        err(add(returns) / 4, 'Divided by the number of prices.', 'Four prices make only three yearly returns.'),
        err(add(returns.map(Math.abs)) / 3, 'Counted a loss as a gain.', 'A year with a loss brings the average down.'),
        err(add(returns.filter((r) => r > 0)) / returns.filter((r) => r > 0).length, 'Left out the year with a loss.', 'All three years count.'),
      ],
    };
  },
  check: (q) => {
    const rows = q.prompt.tables?.[0]?.rows.map((r) => [Number(r[1]), Number(r[2])]) ?? [];
    return (rows.slice(1).reduce((s, r, i) => s + ((r[0] as number) + (r[1] as number)) / (rows[i]?.[0] as number), 0) / 3 - 1) * 100;
  },
});

// ---------------------------------------------------------------- c2: expected return and its spread

/** Returns in three states, from high to low. */
const threeReturns = (pick: { int: (a: number, b: number) => number }): number[] => {
  const mid = pick.int(6, 16);
  return [mid + pick.int(4, 16), mid, mid - pick.int(5, 22)];
};

const expectedReturn = figureTemplate({
  id: 'F03.expected-return-over-three-states',
  conceptId: 'c2',
  difficulty: 'easy',
  format: PERCENT,
  build(rng) {
    const p = rng.pick(CHANCES);
    const r = threeReturns(rng);
    if (at(r, 2) >= 0) return null;
    const answer = expected(r, p);
    return {
      text: `The return on a share of ${pickCompany(rng)} depends on the coming year. What is its expected return?`,
      tables: [statesTable(rng, p, [['Return', r]])],
      hints: ['Weigh each return by its probability. Mind the sign of the loss.'],
      working: [{ title: 'Expected return', text: `${r.map((x, i) => `${at(p, i)} × ${bare(x)}`).join(' + ')} = ${rate(answer)}` }],
      explanation: `The expected return is the average weighted by probability: ${rate(answer)}. It need not be one of the three results.`,
      answer,
      errors: [
        err(add(r) / 3, 'Took a plain average.', 'The states are not equally likely, so each return needs its own weight.', true),
        err(expected(r.map(Math.abs), p), 'Took the loss as a gain.', 'A loss carries a minus sign into the sum.'),
        err(at(r, 1), 'Gave the most likely return.', 'The expected return weighs all three states.'),
        err(at(p, 0) * at(r, 0) + at(p, 1) * at(r, 1), 'Left out the worst state.', 'A loss counts too, with its probability.'),
      ],
    };
  },
  check: (q) => {
    const { p, r } = statesOf(q);
    return p.reduce((s, x, i) => s + x * at(r, i), 0);
  },
});

const spreadOverStates = figureTemplate({
  id: 'F03.standard-deviation-of-a-return',
  conceptId: 'c2',
  difficulty: 'medium',
  format: PERCENT,
  build(rng) {
    const p = rng.pick(CHANCES);
    const r = threeReturns(rng);
    const [mean, variance] = [expected(r, p), varianceOf(r, p)];
    if (!exact(mean, 1)) return null;
    const answer = Math.sqrt(variance);
    const m = add(r) / 3;
    return {
      text: `Find the standard deviation of the return on a share of ${pickCompany(rng)}.`,
      tables: [statesTable(rng, p, [['Return', r]])],
      conventions: [SPREAD],
      hints: ['Expected return first. Then the squared distance of each state, weighted by its probability.'],
      working: [
        { title: 'Expected return', text: rate(mean) },
        { title: 'Variance', text: `${r.map((x, i) => `${at(p, i)} × ${bare(x - mean)}²`).join(' + ')} = ${bare(variance, 2)}` },
        { title: 'Standard deviation', text: `√${bare(variance, 2)} = ${rate(answer)}` },
      ],
      explanation: `Around an expected return of ${rate(mean)} the results typically lie about ${points(answer)} away.`,
      answer,
      errors: [
        err(variance, 'Stopped at the variance.', 'The variance is in squared percent. Its square root is the standard deviation.', true),
        err(Math.sqrt(add(r.map((x) => (x - m) ** 2)) / 3), 'Gave the three states equal weight.', 'Each squared distance is weighted by its probability.'),
        err(add(r.map((x, i) => at(p, i) * Math.abs(x - mean))), 'Averaged the distances without squaring them.', 'That is the mean deviation.'),
        err(Math.sqrt(add(r.map((x) => (x - mean) ** 2)) / 2), 'Divided the squared distances by two in place of using probabilities.', 'That is a rule for a sample of past years.'),
        err((at(r, 0) - at(r, 2)) / 2, 'Took half of the range.', 'The range leaves out how likely each state is.'),
      ],
    };
  },
  check: (q) => {
    const { p, r } = statesOf(q);
    const mean = p.reduce((s, x, i) => s + x * at(r, i), 0);
    // Mean of the squares less the square of the mean.
    return Math.sqrt(p.reduce((s, x, i) => s + x * at(r, i) ** 2, 0) - mean ** 2);
  },
});

const pastSpread = figureTemplate({
  id: 'F03.risk-from-the-returns-of-past-years',
  conceptId: 'c2',
  difficulty: 'medium',
  format: PERCENT,
  build(rng) {
    const n = rng.pick([4, 5]);
    const r = Array.from({ length: n }, () => rng.int(-8, 30));
    const mean = add(r) / n;
    const sample = rng.bool();
    if (!Number.isInteger(mean) || mean < 4 || new Set(r).size < n || Math.min(...r) > 0) return null;
    const squares = add(r.map((x) => (x - mean) ** 2));
    const answer = Math.sqrt(pastVariance(r, sample));
    return {
      text: `Here are the yearly returns on a share of ${pickCompany(rng)}. Estimate its risk as a standard deviation. ${sample ? 'Treat the years as a **sample**, and divide by one less than their number.' : 'Treat the years as the **whole population**, and divide by their number.'}`,
      tables: [table(['Year', ...r.map((_, i) => String(2027 - n + i))], [['Return', ...r.map((x) => rate(x))]])],
      hints: ['Average return first, then the squared distances from it. Look at what they must be divided by.'],
      working: [
        { title: 'Average return', text: `${bare(add(r))} ÷ ${n} = ${rate(mean)}` },
        { title: 'Squared distances', text: `${r.map((x) => bare((x - mean) ** 2)).join(' + ')} = ${bare(squares)}` },
        { title: 'Standard deviation', text: `√(${bare(squares)} ÷ ${sample ? n - 1 : n}) = ${rate(answer)}` },
      ],
      explanation: `${sample ? `A sample tends to show too little spread, so its squares are divided by ${n - 1} and not by ${n}` : `The years are taken as the whole population, so the squares are divided by ${n}`}. The standard deviation is ${rate(answer)}.`,
      answer,
      errors: [
        err(Math.sqrt(pastVariance(r, !sample)), sample ? 'Divided by the number of years.' : 'Divided by one less than the number of years.', sample ? 'The question treats the years as a sample.' : 'The question treats the years as the whole population.', true),
        err(add(r.map((x) => Math.abs(x - mean))) / n, 'Averaged the distances without squaring them.', 'That is the mean deviation.'),
        err(Math.sqrt(add(r.map((x) => x * x)) / n), 'Squared the returns themselves.', 'Take each return as a distance from the average first.'),
        err(Math.sqrt(squares), 'Did not divide the squares at all.', 'The squares have to be averaged before the root is taken.'),
      ],
    };
  },
  check: (q) => {
    const r = q.prompt.tables?.[0]?.rows[0]?.slice(1).map(readRate) ?? [];
    const n = r.length;
    const total = r.reduce((s, x) => s + x * x, 0) - r.reduce((s, x) => s + x, 0) ** 2 / n;
    return Math.sqrt(total / (/\*\*sample\*\*/.test(q.prompt.text) ? n - 1 : n));
  },
});

const perPoint = figureTemplate({
  id: 'F03.risk-for-each-point-of-return',
  conceptId: 'c2',
  difficulty: 'easy',
  format: RATIO,
  build(rng) {
    const mean = rng.pick([8, 10, 12, 15, 16, 18, 20, 24, 25]);
    const sd = rng.int(4, 36);
    const answer = sd / mean;
    if (Math.abs(answer - 1) < 0.1 || answer < 0.25) return null;
    return {
      text: `The return on a share of ${pickCompany(rng)} has an expected value of ${mean}% and a **variance** of ${sd * sd}, measured in percent squared. What is its coefficient of variation?`,
      hints: ['Which measure of spread is in the same unit as the return?'],
      working: [
        { title: 'Standard deviation', text: `√${sd * sd} = ${sd}%` },
        { title: 'Coefficient of variation', text: `${sd} ÷ ${mean} = ${toDecimals(answer, 2)}` },
      ],
      explanation: `For each point of expected return there are ${toDecimals(answer, 2)} points of risk. The measure helps to compare shares whose expected returns differ.`,
      answer,
      errors: [
        err(mean / sd, 'Divided the return by the risk.', 'The coefficient puts the risk on top, so a low figure is better.', true),
        err((sd * sd) / mean, 'Divided the variance by the return.', 'Take the root first, so that both are in percent.'),
        err(sd / (mean + sd), 'Divided by return and risk together.', 'The divisor is the expected return alone.'),
        err(Math.sqrt(sd / mean), 'Took the root of the ratio.', 'The root belongs to the variance alone.'),
        err((sd - mean) / mean, 'Took the return off the risk.', 'The coefficient is a plain ratio of the two.'),
        err((sd + mean) / mean, 'Added the return to the risk.', 'The coefficient is a plain ratio of the two.'),
      ],
    };
  },
  check: (q) => Math.sqrt(grab(q, /\*\* of (\d+)/)) / (percents(q)[0] as number),
});

// ---------------------------------------------------------------- c3: two securities together

const mixReturn = figureTemplate({
  id: 'F03.expected-return-of-three-holdings',
  conceptId: 'c3',
  difficulty: 'easy',
  format: PERCENT,
  build(rng) {
    const sums = [0, 1, 2].map(() => rng.int(2, 12) * 50_000);
    const r = [rng.int(12, 24), rng.int(10, 20), rng.pick([6, 6.5, 7, 7.5])];
    if (new Set(sums).size < 3 || new Set(r).size < 3) return null;
    const total = add(sums);
    const answer = add(sums.map((s, i) => (s * at(r, i)) / total));
    const names = ['Shares of company P', 'Shares of company Q', 'Government bonds'];
    return {
      text: 'Farhan has put savings into three securities. What return can be expected on the whole?',
      tables: [table(['Holding', 'Amount', 'Expected return'], names.map((x, i) => [x, rupees(at(sums, i)), rate(at(r, i))]))],
      hints: ['A large holding counts for more than a small one.'],
      working: [
        { title: 'Expected gain in rupees', text: `${sums.map((s, i) => `${rupees(s)} × ${at(r, i)}%`).join(' + ')} = ${rupees(Math.round((answer * total) / 100))}` },
        { title: 'On the whole', text: `${rupees(Math.round((answer * total) / 100))} ÷ ${rupees(total)} = ${rate(answer)}` },
      ],
      explanation: `The return of a portfolio is the average of the returns, weighted by the money in each: ${rate(answer)}.`,
      answer,
      errors: [
        err(add(r) / 3, 'Took the plain average of the three rates.', 'The sums differ, so the rates need weights.', true),
        err(add(r.map((x, i) => x * at(sums, 2 - i))) / total, 'Gave the weights in the wrong order.', 'Each rate goes with its own sum.'),
        err((at(sums, 0) * at(r, 0) + at(sums, 1) * at(r, 1)) / (at(sums, 0) + at(sums, 1)), 'Left out the bonds.', 'The bonds are a part of the savings.'),
        err(at(r, sums.indexOf(Math.max(...sums))), 'Gave the return of the largest holding.', 'All three holdings count.'),
      ],
    };
  },
  check: (q) => {
    const rows = q.prompt.tables?.[0]?.rows.map((r) => [Number((r[1] ?? '').replace(/[₹,\s]/g, '')), readRate(r[2])]) ?? [];
    return rows.reduce((s, r) => s + (r[0] as number) * (r[1] as number), 0) / rows.reduce((s, r) => s + (r[0] as number), 0);
  },
});

const weightWanted = figureTemplate({
  id: 'F03.share-of-money-for-a-wanted-return',
  conceptId: 'c3',
  difficulty: 'medium',
  format: PERCENT,
  build(rng) {
    const [low, high] = [rng.int(6, 10), rng.int(14, 24)];
    const w = rng.pick([20, 25, 30, 35, 40, 60, 65, 70, 75, 80]);
    const target = low + ((high - low) * w) / 100;
    if (!exact(target, 2)) return null;
    return {
      text: `Security P is expected to return ${high}% and Security Q ${low}%. Leela wants an expected return of ${rate(target)} from a mix of the two. What percentage of the money must go into P?`,
      hints: ['How far must the return climb from that of Q, and how far does P reach?'],
      working: [
        { title: 'Climb needed', text: `${rate(target)} − ${low}% = ${rate(target - low)}` },
        { title: 'Climb if all is in P', text: `${high}% − ${low}% = ${high - low}%` },
        { title: 'Share of P', text: `${rate(target - low)} ÷ ${high - low}% = ${w}%` },
      ],
      explanation: `With ${w}% in P and ${100 - w}% in Q the return is ${rate(target)}. The higher return also brings the risk of P.`,
      answer: w,
      errors: [
        err(100 - w, 'Gave the share of Q.', 'Measured from the return of Q, the climb gives the share of P.', true),
        err((target / high) * 100, 'Divided the wanted return by that of P.', 'The rest of the money earns the return of Q, and not nil.'),
        err((target / (high + low)) * 100, 'Divided by both returns added up.', 'The weights must bring the mix to the wanted return.'),
        err((high / (high + low)) * 100, 'Split the money as the two returns stand.', 'This leaves the wanted return out.'),
        err(50, 'Split the money equally.', 'Equal shares give the middle of the two returns.'),
      ],
    };
  },
  check: (q) => {
    const [h, l, t] = percents(q) as [number, number, number];
    return ((l - t) / (l - h)) * 100;
  },
});

const covarianceStates = figureTemplate({
  id: 'F03.covariance-of-two-shares-over-states',
  conceptId: 'c3',
  difficulty: 'complex',
  format: SQUARED,
  build(rng) {
    const p = rng.pick(CHANCES);
    const a = threeReturns(rng);
    const b = [0, 1, 2].map(() => rng.int(-10, 26));
    const [ea, eb] = [expected(a, p), expected(b, p)];
    const answer = covarianceOf(a, b, p);
    if (!exact(ea, 1) || !exact(eb, 1) || answer < 8 || eb < 2) return null;
    const plain = add(a.map((x, i) => (x - ea) * (at(b, i) - eb)));
    return {
      text: 'Find the covariance between the returns of Share A and Share B.',
      tables: [statesTable(rng, p, [['Share A', a], ['Share B', b]])],
      conventions: [SPREAD],
      hints: ['For each state multiply the two distances, with their signs, and weigh the product by the probability.'],
      working: [
        { title: 'Expected returns', text: `A ${rate(ea)}; B ${rate(eb)}` },
        { title: 'Covariance', text: `${a.map((x, i) => `${at(p, i)} × ${bare(x - ea)} × ${bare(at(b, i) - eb)}`).join(' + ')} = ${bare(answer, 3)}` },
      ],
      explanation: `The covariance is ${bare(answer, 1)}. It is above nil, so on balance the two shares do well and badly together.`,
      answer,
      errors: [
        err(plain / 3, 'Took a plain average of the products.', 'The states have their own probabilities.', true),
        err(add(a.map((x, i) => at(p, i) * x * at(b, i))), 'Multiplied the returns themselves.', 'Take each return as a distance from its expected value first.'),
        err(add(a.map((x, i) => at(p, i) * Math.abs((x - ea) * (at(b, i) - eb)))), 'Dropped the signs of the distances.', 'A state where one is above and the other below counts against the rest.'),
        err(Math.sqrt(varianceOf(a, p) * varianceOf(b, p)), 'Multiplied the two standard deviations.', 'That product still has to be multiplied by the correlation.'),
        err(Math.sqrt(answer), 'Took the square root.', 'A root turns a variance into a standard deviation. A covariance is left as it is.'),
      ],
    };
  },
  check: (q) => {
    const [a, b] = [statesOf(q, 2), statesOf(q, 3)];
    const mean = (r: number[]) => r.reduce((s, x, i) => s + x * at(a.p, i), 0);
    return a.p.reduce((s, x, i) => s + x * at(a.r, i) * at(b.r, i), 0) - mean(a.r) * mean(b.r);
  },
});

const covarianceCorrelation = figureTemplate({
  id: 'F03.covariance-from-a-correlation',
  conceptId: 'c3',
  difficulty: 'easy',
  format: SQUARED,
  build(rng) {
    const [a, b, r] = [rng.int(8, 30), rng.int(8, 30), rng.pick([0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8])];
    if (Math.abs(a - b) < 3) return null;
    const answer = roundTo(r * a * b, 6);
    return {
      text: `The returns of two shares have standard deviations of ${a}% and ${b}%. Their correlation is ${r}. What is the covariance of the returns?`,
      hints: ['Correlation is covariance divided by both standard deviations.'],
      working: [{ title: 'Covariance', text: `${r} × ${a} × ${b} = ${bare(answer, 2)}` }],
      explanation: `Covariance = correlation × both standard deviations = ${bare(answer, 1)}.`,
      answer,
      errors: [
        err(a * b, 'Left out the correlation.', 'That would be right only if the two moved in perfect step.', true),
        err(2 * answer, 'Doubled the covariance.', 'The factor of 2 belongs to the formula for the variance of a mix.'),
        err((r * (a * a + b * b)) / 2, 'Used the average of the two variances.', 'Multiply the two standard deviations with each other.'),
        err(r * (a + b), 'Added the standard deviations.', 'They are multiplied.'),
        err(r * a * a, 'Used the first standard deviation twice.', 'That mixes a variance into the covariance.'),
      ],
    };
  },
  check: (q) => (percents(q)[0] as number) * (percents(q)[1] as number) * grab(q, /correlation is (\d\.\d)/),
});

/** Two securities, a weight and a correlation, as a table and in words. */
const CORRELATIONS = [-0.6, -0.5, -0.4, -0.2, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6] as const;
const twoTable = (rows: readonly (readonly [string, string, string])[]) => table(['Item', 'Security P', 'Security Q'], rows.map((r) => [...r]));

const mixRisk = figureTemplate({
  id: 'F03.risk-of-a-mix-of-two-securities',
  conceptId: 'c3',
  difficulty: 'medium',
  format: PERCENT,
  build(rng) {
    const [a, b, r] = [rng.int(10, 32), rng.int(8, 26), rng.pick(CORRELATIONS)];
    const w = rng.pick([0.3, 0.4, 0.5, 0.6, 0.7]);
    if (Math.abs(a - b) < 4) return null;
    const [own, other, both] = [(w * a) ** 2, ((1 - w) * b) ** 2, 2 * w * (1 - w) * r * a * b];
    const answer = pairRisk(w, a, b, r);
    return {
      text: `A portfolio holds two securities whose returns have a correlation of ${bare(r).replace(/[()]/g, '')}. What is the standard deviation of the portfolio?`,
      tables: [twoTable([['Share of the money', `${roundTo(w * 100, 0)}%`, `${roundTo(100 - w * 100, 0)}%`], ['Standard deviation', `${a}%`, `${b}%`]])],
      hints: ['Two squares and one joint term make up the variance.'],
      working: [
        { title: 'Variance', text: `(${w} × ${a})² + (${roundTo(1 - w, 2)} × ${b})² + 2 × ${w} × ${roundTo(1 - w, 2)} × ${bare(r)} × ${a} × ${b} = ${bare(own, 2)} + ${bare(other, 2)} + ${bare(both, 2)} = ${bare(answer ** 2, 2)}` },
        { title: 'Standard deviation', text: `√${bare(answer ** 2, 2)} = ${rate(answer)}` },
      ],
      explanation: `The risk of the mix is ${rate(answer)}, less than the weighted average of ${rate(w * a + (1 - w) * b)}, because the two do not move in perfect step.`,
      answer,
      errors: [
        err(w * a + (1 - w) * b, 'Took the weighted average of the two risks.', 'That holds only if the correlation is +1.', true),
        err(Math.sqrt(own + other), 'Left out the joint term.', 'That holds only if the correlation is nil.'),
        err(Math.sqrt(own + other + both / 2), 'Forgot to double the joint term.', 'The pair counts twice in the square of a sum.'),
        err(Math.sqrt(Math.max(0, own + other - both)), 'Took the joint term with the wrong sign.', 'The joint term has the sign of the correlation.'),
        err(Math.sqrt(own + other + 2 * w * (1 - w) * r), 'Left the standard deviations out of the joint term.', 'The joint term needs the covariance, and not the bare correlation.'),
      ],
    };
  },
  check: (q) => {
    const [w, a, b] = [beside(q, 'Share of the money') / 100, beside(q, 'Standard deviation'), beside(q, 'Standard deviation', 2)];
    const r = readRate(/correlation of (−?\d\.\d)/.exec(q.prompt.text)?.[1]);
    // Split P into the part that moves with Q and the part that does not.
    return Math.hypot(w * a * r + (1 - w) * b, w * a * Math.sqrt(1 - r * r));
  },
});

const saved = figureTemplate({
  id: 'F03.risk-removed-by-holding-both',
  conceptId: 'c3',
  difficulty: 'complex',
  format: PERCENT,
  build(rng) {
    const [a, b, r] = [rng.int(12, 34), rng.int(10, 28), rng.pick([-0.5, -0.4, -0.3, -0.2, 0, 0.1, 0.2, 0.3])];
    const w = rng.pick([0.4, 0.5, 0.6]);
    const plain = w * a + (1 - w) * b;
    const risk = pairRisk(w, a, b, r);
    const answer = plain - risk;
    if (answer < 1.5 || a === b) return null;
    const cov = roundTo(r * a * b, 4);
    return {
      text: 'The table shows a portfolio of two securities. By how many percentage points is its standard deviation below the weighted average of the two?',
      tables: [twoTable([['Share of the money', `${roundTo(w * 100, 0)}%`, `${roundTo(100 - w * 100, 0)}%`], ['Standard deviation', `${a}%`, `${b}%`], ['Covariance of the two', bare(cov).replace(/[()]/g, ''), bare(cov).replace(/[()]/g, '')]])],
      conventions: ['The covariance is in percent squared.'],
      hints: ['The covariance already contains the correlation and both standard deviations.'],
      working: [
        { title: 'Weighted average', text: `${w} × ${a} + ${roundTo(1 - w, 2)} × ${b} = ${rate(plain)}` },
        { title: 'Variance of the mix', text: `(${w} × ${a})² + (${roundTo(1 - w, 2)} × ${b})² + 2 × ${w} × ${roundTo(1 - w, 2)} × ${bare(cov)} = ${bare(risk ** 2, 2)}` },
        { title: 'Risk removed', text: `${rate(plain)} − √${bare(risk ** 2, 2)} = ${rate(plain)} − ${rate(risk)} = ${rate(answer)}` },
      ],
      explanation: `Held together, the securities have a risk of ${rate(risk)} and not ${rate(plain)}. The risk falls by ${points(answer)}, because some movements cancel out.`,
      answer,
      errors: [
        err(risk, 'Gave the risk of the mix itself.', 'The question asks how far it lies below the weighted average.', true),
        err(plain - Math.hypot(w * a, (1 - w) * b), 'Left out the joint term.', r === 0 ? 'The joint term is nil here.' : 'The covariance is not nil, so it moves the variance.'),
        err((a + b) / 2 - risk, 'Took the plain average of the two risks.', 'The money is not split equally, so the average needs weights.'),
        err(a - risk, 'Compared the mix with P alone.', 'The weighted average of both is the yardstick.'),
        err(plain, 'Gave the weighted average.', 'The risk of the mix still has to be taken off.'),
        err(Math.abs(b - risk), 'Compared the mix with Q alone.', 'The weighted average of both is the yardstick.'),
      ],
    };
  },
  check: (q) => {
    const [w, v, a, b, cov] = [beside(q, 'Share of the money') / 100, beside(q, 'Share of the money', 2) / 100, beside(q, 'Standard deviation'), beside(q, 'Standard deviation', 2), beside(q, 'Covariance of the two')];
    return w * a + v * b - Math.sqrt(w * (w * a * a + v * cov) + v * (v * b * b + w * cov));
  },
});

// ---------------------------------------------------------------- c4: the mix with the least risk

const leastRisk = figureTemplate({
  id: 'F03.share-of-money-in-the-safest-mix',
  conceptId: 'c4',
  difficulty: 'complex',
  format: PERCENT,
  build(rng) {
    const [a, b, r] = [rng.int(8, 30), rng.int(8, 30), rng.pick([-0.5, -0.4, -0.2, 0.1, 0.2, 0.3, 0.4, 0.5])];
    if (Math.abs(a - b) < 3) return null;
    const cov = roundTo(r * a * b, 4);
    const w = leastRiskWeight(a, b, r) * 100;
    if (w < 8 || w > 92 || !Number.isInteger(cov)) return null;
    return {
      text: 'What percentage of the money must be in Security P, if a portfolio of P and Q is to have the lowest possible risk?',
      tables: [twoTable([['Standard deviation', `${a}%`, `${b}%`], ['Covariance of the two', bare(cov).replace(/[()]/g, ''), bare(cov).replace(/[()]/g, '')]])],
      conventions: ['The covariance is in percent squared. All the money goes into the two securities, and neither is sold short.'],
      hints: ['Share of P = (variance of Q − covariance) ÷ (both variances − 2 × covariance).'],
      working: [
        { title: 'Variances', text: `P: ${a}² = ${a * a}. Q: ${b}² = ${b * b}` },
        { title: 'Share of P', text: `(${b * b} − ${bare(cov)}) ÷ (${a * a} + ${b * b} − 2 × ${bare(cov)}) = ${bare(b * b - cov)} ÷ ${bare(a * a + b * b - 2 * cov)} = ${rate(w)}` },
      ],
      explanation: `With ${rate(w)} in P the risk is as low as these two allow. More of the money goes into the security with the lower risk.`,
      answer: w,
      errors: [
        err(100 - w, 'Gave the share of Q.', 'The variance of Q stands on top for the share of P.', true),
        err(((b * b) / (a * a + b * b)) * 100, 'Left out the covariance.', 'That is right only when the two are not related.'),
        err((b / (a + b)) * 100, 'Used the standard deviations in place of the variances.', 'That is right only for a correlation of −1.'),
        err(((b * b - cov) / (a * a + b * b - cov)) * 100, 'Took the covariance off once below the line.', 'It is taken off twice, once for each security.'),
        err(((b * b + cov) / (a * a + b * b + 2 * cov)) * 100, 'Added the covariance.', 'It is taken off, above and below the line.'),
      ],
    };
  },
  check: (q) => {
    const [a, b, cov] = [beside(q, 'Standard deviation') ** 2, beside(q, 'Standard deviation', 2) ** 2, beside(q, 'Covariance of the two')];
    // At the least risk, moving a rupee from one to the other changes nothing: w(a − cov) = (1 − w)(b − cov).
    return 100 / (1 + (a - cov) / (b - cov));
  },
});

const noRisk = figureTemplate({
  id: 'F03.mix-that-removes-all-risk',
  conceptId: 'c4',
  difficulty: 'medium',
  format: PERCENT,
  build(rng) {
    const w = rng.pick([20, 25, 30, 40, 60, 70, 75, 80]);
    const k = rng.pick([0.25, 0.3, 0.4, 0.5]);
    const [a, b] = [roundTo((100 - w) * k, 2), roundTo(w * k, 2)];
    const [ra, rb] = [rng.int(8, 24), rng.int(8, 24)];
    if (Math.min(a, b) < 5 || Math.abs(ra - rb) < 4) return null;
    const answer = (w * ra + (100 - w) * rb) / 100;
    return {
      text: 'The returns of two securities have a correlation of −1. Money is split between them so that the risk of the portfolio is nil. What return does this portfolio give?',
      tables: [twoTable([['Expected return', `${ra}%`, `${rb}%`], ['Standard deviation', rate(a), rate(b)]])],
      hints: ['Each share of the money is in proportion to the risk of the other security.'],
      working: [
        { title: 'Share of P', text: `${bare(b)} ÷ (${bare(a)} + ${bare(b)}) = ${w}%` },
        { title: 'Test of the risk', text: `${w}% × ${bare(a)} − ${100 - w}% × ${bare(b)} = 0` },
        { title: 'Return', text: `${w}% × ${ra}% + ${100 - w}% × ${rb}% = ${rate(answer)}` },
      ],
      explanation: `With ${w}% in P, the ups of one security cancel the downs of the other. The portfolio gives ${rate(answer)} for sure, so it should be compared with the risk-free rate.`,
      answer,
      errors: [
        err(((100 - w) * ra + w * rb) / 100, 'Put more money into the riskier security.', 'The security with the higher risk must get the smaller share.', true),
        err((ra + rb) / 2, 'Split the money equally.', 'Equal sums cancel out only if the two risks are equal.'),
        err(Math.max(ra, rb), 'Gave the higher of the two returns.', 'Money is needed in both securities to remove the risk.'),
        err(Math.min(ra, rb), 'Gave the lower of the two returns.', 'A portfolio without risk still earns the average of what it holds.'),
      ],
    };
  },
  check: (q) => {
    const [a, b] = [beside(q, 'Standard deviation'), beside(q, 'Standard deviation', 2)];
    return (b * beside(q, 'Expected return') + a * beside(q, 'Expected return', 2)) / (a + b);
  },
});

const safest = computedTextTemplate({
  id: 'F03.which-of-four-mixes-is-dominated',
  conceptId: 'c4',
  difficulty: 'medium',
  build(rng) {
    const names = ['K', 'L', 'M', 'N'];
    const r = [rng.int(8, 10), rng.int(12, 13), rng.int(15, 16), rng.int(18, 21)];
    const s = [rng.int(6, 8), rng.int(10, 12), rng.int(14, 17), rng.int(20, 26)];
    const k = rng.int(1, 3);
    // One mix is moved so that another offers more return for less risk; all other pairs stay a true choice.
    const lower = rng.bool();
    if (lower) s[k - 1] = at(s, k) + rng.int(1, 2);
    else r[k] = at(r, k - 1) - rng.int(1, 2);
    const bad = lower ? k - 1 : k;
    const beats = (i: number, j: number) => at(r, i) >= at(r, j) && at(s, i) <= at(s, j);
    const losers = names.map((_, j) => names.some((_x, i) => i !== j && beats(i, j)));
    if (losers.filter(Boolean).length !== 1 || !losers[bad]) return null;
    const better = names.findIndex((_, i) => i !== bad && beats(i, bad));
    const order = rng.shuffle([0, 1, 2, 3]);
    const label = (i: number) => names[order.indexOf(i)] as string;
    const cv = [0, 1, 2, 3].map((i) => at(s, i) / at(r, i));
    const others = [0, 1, 2, 3].filter((i) => i !== bad);
    const riskiest = others.reduce((x, y) => (at(s, y) > at(s, x) ? y : x));
    return {
      text: 'An investor who dislikes risk may choose one of four portfolios. Which of them is **not efficient**, whatever the taste for risk?',
      tables: [table(['Portfolio', 'Expected return', 'Standard deviation'], order.map((i, j) => [names[j] as string, rate(at(r, i)), rate(at(s, i))]))],
      conventions: ['Only these four can be chosen, one at a time, and they cannot be mixed.'],
      hints: ['Look for a portfolio that another one beats on return and on risk.'],
      working: [{ title: 'Comparison', text: `${label(better)} gives ${rate(at(r, better))} with a risk of ${rate(at(s, better))}. ${label(bad)} gives ${rate(at(r, bad))} with a risk of ${rate(at(s, bad))}.` }],
      explanation: `Portfolio ${label(bad)} is beaten by ${label(better)}, which offers more return for less risk. Each of the others can suit someone.`,
      correct: `Portfolio ${label(bad)}`,
      errors: others.map((i) => err(
        `Portfolio ${label(i)}`,
        i === riskiest ? 'Ruled out the portfolio with the highest risk.' : at(cv, i) === Math.max(...others.map((o) => at(cv, o))) ? 'Ruled out a portfolio for its risk alone.' : 'Ruled out a portfolio for its low return.',
        `No other portfolio offers at least ${rate(at(r, i))} with no more risk than ${rate(at(s, i))}, so this is a fair choice.`,
        i === riskiest ? true : undefined,
      )),
    };
  },
  check: (q) => {
    const rows = q.prompt.tables?.[0]?.rows.map((x) => ({ name: x[0], r: readRate(x[1]), s: readRate(x[2]) })) ?? [];
    return `Portfolio ${rows.find((x) => rows.some((y) => y.name !== x.name && y.r > x.r && y.s < x.s))?.name}`;
  },
});

const varianceCut = figureTemplate({
  id: 'F03.correlation-that-explains-the-risk-of-a-mix',
  conceptId: 'c4',
  difficulty: 'complex',
  format: RATIO,
  build(rng) {
    const [a, b] = [rng.int(5, 15) * 2, rng.int(5, 15) * 2];
    const r = rng.pick([0.1, 0.2, 0.25, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8]);
    const v = pairVariance(0.5, a, b, r);
    if (a === b || !exact(v, 2)) return null;
    const own = (a * a + b * b) / 4;
    return {
      text: `Half of a portfolio is in Security P, with a standard deviation of ${a}%, and half in Security Q, with ${b}%. The **variance** of the portfolio is ${bare(v, 2)} in percent squared. What is the correlation between P and Q?`,
      hints: ['Take the two squares off the variance. What is left is the joint term.'],
      working: [
        { title: 'Two squares', text: `(0.5 × ${a})² + (0.5 × ${b})² = ${bare(own)}` },
        { title: 'Joint term', text: `${bare(v, 2)} − ${bare(own)} = ${bare(v - own, 2)}` },
        { title: 'Correlation', text: `${bare(v - own, 2)} ÷ (2 × 0.5 × 0.5 × ${a} × ${b}) = ${toDecimals(r, 2)}` },
      ],
      explanation: `The joint term of ${bare(v - own, 2)} is explained by a correlation of ${toDecimals(r, 2)}.`,
      answer: r,
      errors: [
        err(r / 2, 'Divided the joint term by the two standard deviations alone.', 'The joint term is 2 × 0.5 × 0.5 = 0.5 times correlation and both standard deviations.', true),
        err(2 * r, 'Left out the 2 of the joint term.', 'The pair enters the variance twice.'),
        err(v / (a * b), 'Divided the whole variance by the two standard deviations.', 'The squares of the two parts have to come off first.'),
        err(Math.sqrt(v) / ((a + b) / 2), 'Divided the risk of the mix by the average risk.', 'That ratio shows how much risk is left, and not the correlation.'),
        err(r * r, 'Squared the correlation.', 'The joint term contains the correlation itself.'),
        err(1 - r, 'Took the result away from 1.', 'The joint term gives the correlation at once.'),
      ],
    };
  },
  check: (q) => {
    const [a, b] = percents(q) as [number, number];
    const v = grab(q, /portfolio is ([\d.]+) in/);
    return (4 * v - a * a - b * b) / (2 * a * b);
  },
});

const perfectStep = figureTemplate({
  id: 'F03.risk-of-a-mix-in-a-special-case',
  conceptId: 'c4',
  difficulty: 'easy',
  format: PERCENT,
  build(rng) {
    const [a, b] = [rng.int(10, 30), rng.int(8, 28)];
    const w = rng.pick([0.25, 0.4, 0.5, 0.6, 0.75]);
    const together = rng.bool();
    if (Math.abs(a - b) < 4) return null;
    const [x, y] = [w * a, (1 - w) * b];
    const answer = together ? x + y : Math.abs(x - y);
    if (answer < 1.5) return null;
    return {
      text: `${near(w * 100, 1)}% of a portfolio is in a share with a standard deviation of ${a}%, and the rest in one with ${b}%. The returns of the two have a correlation of ${together ? '+1' : '−1'}. What is the standard deviation of the portfolio?`,
      hints: [together ? 'The two always move in step. Can anything cancel out?' : 'The two always move in opposite ways, so one takes away from the other.'],
      working: [{ title: 'Risk of the mix', text: `${w} × ${a} ${together ? '+' : '−'} ${roundTo(1 - w, 2)} × ${b} = ${bare(x, 2)} ${together ? '+' : '−'} ${bare(y, 2)}, which is ${rate(answer)}${!together && y > x ? ' without the sign' : ''}` }],
      explanation: together ? `At +1 nothing cancels out, and the risk is the weighted average, ${rate(answer)}.` : `At −1 the two parts work against each other, and only the difference is left: ${rate(answer)}.`,
      answer,
      errors: [
        err(together ? Math.abs(x - y) : x + y, together ? 'Took one part off the other.' : 'Added the two parts.', together ? 'That is right for a correlation of −1.' : 'That is right for a correlation of +1.', true),
        err(Math.hypot(x, y), 'Left out the joint term.', 'That is right for a correlation of nil.'),
        err(together ? (a + b) / 2 : Math.abs(a - b), 'Left out the weights.', 'The two holdings are not of equal size or do not stand alone.'),
        err(together ? (1 - w) * a + w * b : Math.abs((1 - w) * a - w * b), 'Exchanged the two weights.', 'The first share has the weight given first.'),
        err(Math.max(a, b), 'Gave the higher of the two risks.', 'Each security has only a part of the money.'),
      ],
    };
  },
  check: (q) => {
    const [w, a, b] = percents(q) as [number, number, number];
    return Math.abs(w * a + (/of \+1/.test(q.prompt.text) ? 1 : -1) * (100 - w) * b) / 100;
  },
});

export const pairTemplates: Template[] = [
  oneYear, averageOfYears, expectedReturn, spreadOverStates, pastSpread, perPoint,
  mixReturn, weightWanted, covarianceStates, covarianceCorrelation, mixRisk, saved,
  perfectStep, noRisk, safest, leastRisk, varianceCut,
].map((t) => twoMarks(t as Template));
