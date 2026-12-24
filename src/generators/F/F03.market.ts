/** F03 figure templates on the market: two kinds of risk, beta, the required return, and the capital market line. */
import { table } from '@/content/rich';
import { alpha, betaFromCorrelation, capitalLineReturn, deviationProducts, marketVariancePart, requiredReturn } from '@/engine/finance/riskReturn';
import { toDecimals, roundTo } from '@/engine/math/round';
import type { Template } from '../api';
import {
  LETTERS, PERCENT, RATIO, SQUARED, add, at, bare, beside, computedTextTemplate, err, figureTemplate, grab, percents, pickCompany, points, rate, readRate, rupees, twoMarks,
} from './F03.shared';

const exact = (x: number, dp: number): boolean => Math.abs(x - roundTo(x, dp)) < 1e-9;
const BETAS = [0.5, 0.6, 0.7, 0.8, 0.9, 1.1, 1.2, 1.3, 1.4, 1.5, 1.6] as const;

// ---------------------------------------------------------------- c5: two kinds of risk

const ownPart = figureTemplate({
  id: 'F03.risk-that-spreading-can-remove',
  conceptId: 'c5',
  difficulty: 'complex',
  format: SQUARED,
  build(rng) {
    const [b, m, s] = [rng.pick(BETAS), rng.int(10, 20), rng.int(18, 40)];
    const market = roundTo(marketVariancePart(b, m), 6);
    const answer = roundTo(s * s - market, 6);
    if (answer < 0.12 * s * s || answer > 0.88 * s * s) return null;
    return {
      text: `The return on a share of ${pickCompany(rng)} has a standard deviation of ${s}%. Its beta is ${b}, and the market has a standard deviation of ${m}%. How much of the **variance** of the share can be removed by holding many different shares?`,
      conventions: ['The part of a return that is special to one share is not related to the market.'],
      hints: ['Total variance = market part + own part. What does beta tell about the market part?'],
      working: [
        { title: 'Total variance', text: `${s}² = ${s * s}` },
        { title: 'Market part', text: `${b}² × ${m}² = ${bare(market)}` },
        { title: 'Own part', text: `${s * s} − ${bare(market)} = ${bare(answer)}` },
      ],
      explanation: `The own part of ${bare(answer, 1)} fades as more shares are added. The market part of ${bare(market, 1)} stays, and only for this part does the market pay.`,
      answer,
      errors: [
        err(market, 'Gave the market part.', 'All shares move with the market to some degree, so a wide spread cannot remove that part.', true),
        err(s * s - b * m * m, 'Did not square beta.', 'Beta multiplies the return of the market, so its square multiplies the variance.'),
        err(s * s - m * m, 'Took off the variance of the market.', 'The share does not follow the market one for one. Beta says how strongly.'),
        err((s - b * m) ** 2, 'Subtracted standard deviations and squared the result.', 'Variances may be added and subtracted here, but not standard deviations.'),
        err(s * s, 'Gave the whole variance.', 'Spreading removes only the part that is special to the share.'),
      ],
    };
  },
  check: (q) => {
    const [s, m] = percents(q) as [number, number];
    const b = grab(q, /beta is (\d\.\d)/);
    return (s - b * m) * (s + b * m);
  },
});

const marketShare = figureTemplate({
  id: 'F03.market-part-of-the-risk',
  conceptId: 'c5',
  difficulty: 'medium',
  format: PERCENT,
  build(rng) {
    const r = rng.pick([0.4, 0.5, 0.55, 0.6, 0.65, 0.75, 0.8, 0.85, 0.9]);
    const s = rng.int(15, 40);
    const answer = r * r * 100;
    return {
      text: `The return on a share has a standard deviation of ${s}%. Its correlation with the return of the market is ${r}. What percentage of the **variance** of the share comes from the market?`,
      hints: ['Which square tells how much of one variation is explained by another?'],
      working: [{ title: 'Share of the market', text: `${r}² = ${bare(r * r)} = ${rate(answer)}` }],
      explanation: `${rate(answer)} of the variance is market risk. The other ${rate(100 - answer)} belongs to the share alone and can be spread away.`,
      answer,
      errors: [
        err(100 - answer, 'Gave the part that belongs to the share alone.', 'The square of the correlation is the part shared with the market.', true),
        err(r * 100, 'Took the correlation itself.', 'A correlation compares standard deviations. For variances it must be squared.'),
        err(r * s, 'Multiplied the correlation by the risk of the share.', 'That is the market risk as a standard deviation, and not a part of the variance.'),
        err((1 - r) * 100, 'Took the correlation away from 100%.', 'Square it first, and then see which part is asked for.'),
        err(Math.sqrt(1 - r * r) * 100, 'Took the root of the part that belongs to the share alone.', 'The question asks for a part of the variance, and for the part of the market.'),
      ],
    };
  },
  check: (q) => {
    const r = grab(q, /market is (0\.\d+)/);
    return 100 - 100 * (1 - r) * (1 + r);
  },
});

// ---------------------------------------------------------------- c6: beta

const betaCov = figureTemplate({
  id: 'F03.beta-from-a-covariance',
  conceptId: 'c6',
  difficulty: 'easy',
  format: RATIO,
  build(rng) {
    const m = rng.int(8, 20);
    const s = rng.int(14, 40);
    const b = rng.pick(BETAS);
    const cov = roundTo(b * m * m, 1);
    if (b * m > 0.9 * s) return null;
    return {
      text: `The returns of a share and of the market have a covariance of ${bare(cov)}, in percent squared. The standard deviation is ${s}% for the share and ${m}% for the market. What is the beta of the share?`,
      hints: ['Beta compares the joint movement with the movement of the market alone.'],
      working: [
        { title: 'Variance of the market', text: `${m}² = ${m * m}` },
        { title: 'Beta', text: `${bare(cov)} ÷ ${m * m} = ${toDecimals(b, 2)}` },
      ],
      explanation: `The beta is ${toDecimals(b, 2)}. If the market moves by 10%, the share tends to move by about ${rate(b * 10)}.`,
      answer: b,
      errors: [
        err(cov / (s * m), 'Divided by both standard deviations.', 'That gives the correlation.', true),
        err(cov / (s * s), 'Divided by the variance of the share.', 'Beta measures the share against the market, so the variance of the market is the divisor.'),
        err(s / m, 'Divided the risk of the share by that of the market.', 'That would be beta only if the two moved in perfect step.'),
        err((m * m) / cov, 'Turned the ratio round.', 'The covariance stands on top.'),
      ],
    };
  },
  check: (q) => {
    const [s, m] = percents(q) as [number, number];
    return ((grab(q, /covariance of ([\d.]+),/) / (s * m)) * s) / m;
  },
});

const betaCor = figureTemplate({
  id: 'F03.beta-from-a-correlation',
  conceptId: 'c6',
  difficulty: 'medium',
  format: RATIO,
  build(rng) {
    const [s, m, r] = [rng.int(12, 42), rng.int(8, 22), rng.pick([0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9])];
    const answer = betaFromCorrelation(r, s, m);
    if (answer < 0.3 || answer > 2.4 || Math.abs(s - m) < 3 || Math.abs(answer - 1) < 0.04) return null;
    return {
      text: `The return on a share of ${pickCompany(rng)} has a standard deviation of ${s}%, and that of the market ${m}%. The two have a correlation of ${r}. What is the beta of the share?`,
      hints: ['Covariance = correlation × both standard deviations. Divide it by the variance of the market.'],
      working: [{ title: 'Beta', text: `${r} × ${s} × ${m} ÷ ${m}² = ${r} × ${s} ÷ ${m} = ${toDecimals(answer, 2)}` }],
      explanation: `Beta is ${toDecimals(answer, 2)}, so the share carries ${answer > 1 ? 'more' : 'less'} market risk than an average share. ${answer < s / m ? `Its total risk is ${toDecimals(s / m, 2)} times that of the market, but a part of it can be spread away.` : ''}`.trim(),
      answer,
      errors: [
        err((r * m) / s, 'Divided by the risk of the share.', 'The risk of the market is the divisor.', true),
        err(s / m, 'Left out the correlation.', 'A part of the share’s movement has nothing to do with the market.'),
        err(r * r * (s / m), 'Squared the correlation.', 'The square belongs to the question of how much variance the market explains.'),
        err((r * s * s) / (m * m), 'Used the variances in place of the standard deviations.', 'One standard deviation of the market cancels out.'),
        err(r, 'Took the correlation as beta.', 'They are equal only if share and market have the same risk.'),
      ],
    };
  },
  check: (q) => {
    const [s, m] = percents(q) as [number, number];
    return (grab(q, /correlation of (0\.\d)/) * s * m) / (m * m);
  },
});

const betaYears = figureTemplate({
  id: 'F03.beta-from-the-returns-of-past-years',
  conceptId: 'c6',
  difficulty: 'complex',
  format: RATIO,
  build(rng) {
    const n = 4;
    const market = Array.from({ length: n }, () => rng.int(-6, 24));
    const b = rng.pick([0.6, 0.8, 1.2, 1.4, 1.6]);
    const share = market.map((x) => Math.round(b * x + rng.int(-5, 6)));
    // The last year is moved a little, so that both averages are whole.
    for (const xs of [market, share]) xs[n - 1] = at(xs, n - 1) + ((n - (add(xs) % n)) % n);
    const [mm, ms] = [add(market) / n, add(share) / n];
    if (new Set(market).size < n || mm < 2) return null;
    const [cross, square] = [deviationProducts(share, market), deviationProducts(market, market)];
    const own = deviationProducts(share, share);
    const answer = cross / square;
    if (square < 80 || answer < 0.4 || answer > 2 || Math.abs(answer - 1) < 0.05) return null;
    return {
      text: `Estimate the beta of a share of ${pickCompany(rng)} from these yearly returns.`,
      tables: [table(['Year', 'Share', 'Market'], market.map((x, i) => [String(2023 + i), rate(at(share, i)), rate(x)]))],
      conventions: ['Beta = covariance with the market ÷ variance of the market, both over the same years. The number by which the sums are divided then cancels out.'],
      hints: ['Averages first. Then the products of the distances, and the squared distances of the market.'],
      working: [
        { title: 'Averages', text: `Share ${rate(ms)}; market ${rate(mm)}` },
        { title: 'Products of the distances', text: `${share.map((x, i) => `${bare(x - ms)} × ${bare(at(market, i) - mm)}`).join(' + ')} = ${bare(cross)}` },
        { title: 'Squared distances of the market', text: `${market.map((x) => bare((x - mm) ** 2)).join(' + ')} = ${bare(square)}` },
        { title: 'Beta', text: `${bare(cross)} ÷ ${bare(square)} = ${toDecimals(answer, 2)}` },
      ],
      explanation: `The beta is about ${toDecimals(answer, 2)}. A few years give only a rough estimate.`,
      answer,
      errors: [
        err(cross / own, 'Divided by the squares of the share.', 'The market is the yardstick, so its squares are the divisor.', true),
        err(add(share.map((x, i) => x * at(market, i))) / add(market.map((x) => x * x)), 'Used the returns as they stand.', 'Take each return as a distance from its average first.'),
        err(ms / mm, 'Divided one average return by the other.', 'Beta is about movement together, and not about the level of the returns.'),
        err(cross / Math.sqrt(own * square), 'Worked out the correlation.', 'Beta divides by the variance of the market alone.'),
        err(Math.sqrt(own / square), 'Divided the risk of the share by that of the market.', 'That leaves out how far the two move together.'),
      ],
    };
  },
  check: (q) => {
    const rows = q.prompt.tables?.[0]?.rows.map((r) => [readRate(r[1]), readRate(r[2])] as const) ?? [];
    const s = (f: (r: readonly [number, number]) => number) => rows.reduce((t, r) => t + f(r), 0);
    const n = rows.length;
    // The slope of the line through the points, by the short formula.
    return (n * s(([y, x]) => x * y) - s(([y]) => y) * s(([, x]) => x)) / (n * s(([, x]) => x * x) - s(([, x]) => x) ** 2);
  },
});

const betaMix = figureTemplate({
  id: 'F03.beta-of-a-whole-portfolio',
  conceptId: 'c6',
  difficulty: 'medium',
  format: RATIO,
  build(rng) {
    const sums = [rng.int(2, 9), rng.int(2, 9), rng.int(2, 9)].map((x) => x * 100_000);
    const betas = [rng.pick([1.2, 1.3, 1.4, 1.5, 1.6]), rng.pick([0.6, 0.7, 0.8, 0.9, 1.1])];
    const total = add(sums);
    const answer = (at(sums, 0) * at(betas, 0) + at(sums, 1) * at(betas, 1)) / total;
    if (new Set(sums).size < 3) return null;
    return {
      text: 'What is the beta of this portfolio?',
      tables: [table(['Holding', 'Market value', 'Beta'], [['Shares of company P', rupees(at(sums, 0)), String(at(betas, 0))], ['Shares of company Q', rupees(at(sums, 1)), String(at(betas, 1))], ['Treasury bills, taken as risk-free', rupees(at(sums, 2)), 'Not given']])],
      hints: ['How far does a risk-free holding move with the market?'],
      working: [
        { title: 'Beta of the treasury bills', text: 'Nil, as they do not move with the market' },
        { title: 'Beta of the portfolio', text: `(${rupees(at(sums, 0))} × ${at(betas, 0)} + ${rupees(at(sums, 1))} × ${at(betas, 1)} + 0) ÷ ${rupees(total)} = ${toDecimals(answer, 2)}` },
      ],
      explanation: `The beta of a portfolio is the average of the betas, weighted by market value: ${toDecimals(answer, 2)}. The risk-free part pulls it down.`,
      answer,
      errors: [
        err((answer * total) / (total - at(sums, 2)), 'Left the treasury bills out of the total.', 'They are a part of the portfolio, with a beta of nil.', true),
        err((answer * total + at(sums, 2)) / total, 'Gave the treasury bills a beta of 1.', 'A beta of 1 belongs to the market. A risk-free holding has nil.'),
        err((at(betas, 0) + at(betas, 1)) / 3, 'Took a plain average of the three betas.', 'Weigh each beta by the money in the holding.'),
        err((at(sums, 1) * at(betas, 0) + at(sums, 0) * at(betas, 1)) / total, 'Exchanged the weights of the two shares.', 'Each beta goes with its own market value.'),
        err((at(betas, 0) + at(betas, 1)) / 2, 'Took a plain average of the two betas.', 'Weigh each beta by the money, and count the treasury bills.'),
      ],
    };
  },
  check: (q) => {
    const rows = q.prompt.tables?.[0]?.rows.map((r) => [Number((r[1] ?? '').replace(/[₹,\s]/g, '')), Number(r[2]) || 0]) ?? [];
    return rows.reduce((s, r) => s + (r[0] as number) * (r[1] as number), 0) / rows.reduce((s, r) => s + (r[0] as number), 0);
  },
});

const likelyMove = figureTemplate({
  id: 'F03.move-of-a-share-for-a-move-of-the-market',
  conceptId: 'c6',
  difficulty: 'easy',
  format: PERCENT,
  build(rng) {
    const [b, m] = [rng.pick(BETAS), rng.int(3, 15)];
    const down = rng.bool();
    const answer = roundTo(b * m, 6);
    return {
      text: `A share has a beta of ${b}. In one week the market ${down ? 'falls' : 'rises'} by ${m}%, and nothing else touches the company. By about how much should the share ${down ? 'fall' : 'rise'}?`,
      conventions: ['Ignore the small risk-free return of a week.'],
      hints: ['Beta says how strongly the share follows the market.'],
      working: [{ title: 'Likely move', text: `${b} × ${m}% = ${rate(answer)}` }],
      explanation: `With a beta of ${b} the share tends to move ${b > 1 ? 'more' : 'less'} than the market: ${rate(answer)}.`,
      answer,
      errors: [
        err(m, 'Took the share to move just like the market.', 'That needs a beta of 1.', true),
        err(m / b, 'Divided by beta.', 'Beta multiplies the move of the market.'),
        err(m + b, 'Added beta to the move of the market.', 'Beta is a multiplier.'),
        err((1 + b) * m, 'Added the move of the market once more.', 'Beta times the move of the market is the whole move.'),
        err(Math.abs(m - b), 'Took beta off the move of the market.', 'Beta is a multiplier.'),
      ],
    };
  },
  check: (q) => grab(q, /beta of (\d\.\d)/) * (percents(q)[0] as number),
});

// ---------------------------------------------------------------- c7: the required return

const premiumGiven = figureTemplate({
  id: 'F03.required-return-with-the-premium-given',
  conceptId: 'c7',
  difficulty: 'easy',
  format: PERCENT,
  build(rng) {
    const [f, p, b] = [rng.pick([5, 5.5, 6, 6.5, 7]), rng.int(5, 10), rng.pick(BETAS)];
    if (p === f) return null;
    const answer = roundTo(f + b * p, 6);
    return {
      text: `Treasury bills give ${rate(f)}. The **risk premium of the market** is ${p}%. A share has a beta of ${b}. What return should an investor require on it under the capital asset pricing model?`,
      hints: ['Is the premium the whole return of the market, or only the part above the risk-free rate?'],
      working: [{ title: 'Required return', text: `${rate(f)} + ${b} × ${p}% = ${rate(answer)}` }],
      explanation: `The premium is already the market return less the risk-free rate. So the required return is ${rate(answer)}.`,
      answer,
      errors: [
        err(f + b * (p - f), 'Took the premium for the return of the market.', 'The risk-free rate has already been taken off.', true),
        err(b * p, 'Left out the risk-free rate.', 'That is only the reward for bearing risk.'),
        err(b * (f + p), 'Multiplied the whole market return by beta.', 'The risk-free part does not grow with beta.'),
        err(f + p, 'Gave the return of the market.', 'That fits a beta of 1.'),
        err(b * f + p, 'Applied beta to the risk-free rate.', 'Beta belongs to the premium.'),
      ],
    };
  },
  check: (q) => {
    const [f, p] = percents(q) as [number, number];
    return p * grab(q, /beta of (\d\.\d)/) + f;
  },
});

const verdict = (a: number): string => `${a > 0 ? 'Underpriced' : 'Overpriced'}: it offers ${points(a)} ${a > 0 ? 'more' : 'less'} than required`;
const mispriced = computedTextTemplate({
  id: 'F03.priced-too-high-or-too-low',
  conceptId: 'c7',
  difficulty: 'medium',
  build(rng) {
    const [f, m, b] = [rng.pick([5, 6, 7]), rng.int(11, 16), rng.pick(BETAS)];
    const need = requiredReturn(f, b, m);
    const offers = roundTo(need + rng.pick([-3, -2.5, -2, -1.5, -1, 1, 1.5, 2, 2.5, 3]), 2);
    const a = alpha(offers, f, b, m);
    const plain = roundTo(offers - m, 6);
    // The slip that compares with the market must not lead to the right words.
    if (Math.abs(plain) < 0.4 || verdict(plain) === verdict(a) || verdict(plain) === verdict(-a)) return null;
    return {
      text: `The risk-free rate is ${f}%, and the market is expected to return ${m}%. A share has a beta of ${b}, and at its present price an analyst expects a return of ${rate(offers)}. How is the share priced under the capital asset pricing model?`,
      conventions: ['The analyst’s estimate is taken as right.'],
      hints: ['Compare the return expected with the return required for this beta.', 'If a share offers more than required, buyers will bid its price up.'],
      working: [
        { title: 'Required return', text: `${f}% + ${b} × (${m}% − ${f}%) = ${rate(need)}` },
        { title: 'Expected less required', text: `${rate(offers)} − ${rate(need)} = ${a < 0 ? '−' : ''}${points(a)}` },
      ],
      explanation: `${verdict(a)}. The share lies ${a > 0 ? 'above' : 'below'} the security market line, and its price would have to ${a > 0 ? 'rise' : 'fall'} to bring it back to the line.`,
      correct: verdict(a),
      errors: [
        err(verdict(-a), 'Turned price and return round.', 'A high return for the risk means a low price today.', true),
        err(verdict(plain), 'Compared the share with the market and left out beta.', `With a beta of ${b} the yardstick is ${rate(need)}, and not ${m}%.`),
        err('Fairly priced: it offers just what is required', 'Took the analyst’s figure for the required return.', `The model asks for ${rate(need)}.`),
      ],
    };
  },
  check: (q) => {
    const [f, m, e] = percents(q) as [number, number, number];
    const b = grab(q, /beta of (\d\.\d)/);
    return verdict(roundTo(e - (1 - b) * f - b * m, 6));
  },
});

const lineBehind = figureTemplate({
  id: 'F03.risk-free-rate-behind-two-fair-shares',
  conceptId: 'c7',
  difficulty: 'complex',
  format: PERCENT,
  build(rng) {
    const [f, p] = [rng.pick([4, 5, 5.5, 6, 6.5, 7]), rng.int(5, 10)];
    const [b1, b2] = [rng.pick([0.5, 0.6, 0.8, 0.9]), rng.pick([1.2, 1.4, 1.5, 1.6])];
    const [r1, r2] = [roundTo(f + b1 * p, 6), roundTo(f + b2 * p, 6)];
    if (!exact(r1, 1) || !exact(r2, 1)) return null;
    return {
      text: `Two shares are fairly priced under the capital asset pricing model. Share A has a beta of ${b1} and an expected return of ${rate(r1)}. Share B has a beta of ${b2} and an expected return of ${rate(r2)}. What risk-free rate lies behind these prices?`,
      hints: ['How much return does one full point of beta add?', 'Then go from Share A down to a beta of nil.'],
      working: [
        { title: 'Premium for one point of beta', text: `(${rate(r2)} − ${rate(r1)}) ÷ (${b2} − ${b1}) = ${rate(p)}` },
        { title: 'Risk-free rate', text: `${rate(r1)} − ${b1} × ${rate(p)} = ${rate(f)}` },
      ],
      explanation: `Both shares lie on one straight line. It climbs by ${rate(p)} for each point of beta and starts at ${rate(f)}, the return at a beta of nil.`,
      answer: f,
      errors: [
        err(p, 'Gave the premium of the market.', 'That is the slope of the line. The risk-free rate is where the line starts.', true),
        err(f + p, 'Gave the return of the market.', 'That is the return at a beta of 1.'),
        err(r2 - r1, 'Took one return off the other.', 'The difference has to be spread over the difference in beta.'),
        err(r1 / b1 - p, 'Divided the return of A by its beta.', 'The risk-free rate is not multiplied by beta, so the return cannot be divided by it.'),
        err(r1 - p, 'Took a full premium off Share A.', 'Share A has a beta below 1 and earns only a part of the premium.'),
      ],
    };
  },
  check: (q) => {
    const [r1, r2] = percents(q) as [number, number];
    const [b1, b2] = [grab(q, /A has a beta of (\d\.\d)/), grab(q, /B has a beta of (\d\.\d)/)];
    return (r1 * b2 - r2 * b1) / (b2 - b1);
  },
});

const fairPrice = figureTemplate({
  id: 'F03.fair-price-for-one-year-of-holding',
  conceptId: 'c7',
  difficulty: 'complex',
  format: { dp: 2, text: (n) => `₹ ${toDecimals(n, 2)}`, roundingNote: 'Prices in the options are rounded to two decimal places.' },
  build(rng) {
    const [f, m, b] = [rng.pick([5, 6, 7]), rng.int(11, 16), rng.pick(BETAS)];
    const [end, d] = [rng.int(12, 60) * 10, rng.int(2, 15)];
    const need = requiredReturn(f, b, m);
    const answer = (end + d) / (1 + need / 100);
    return {
      text: `A share of ${pickCompany(rng)} should pay a dividend of ₹ ${d} and then stand at ₹ ${end} one year from now. Its beta is ${b}. The risk-free rate is ${f}% and the expected market return ${m}%. What is a fair price today under the capital asset pricing model?`,
      hints: ['The model gives the rate at which next year’s money is discounted.'],
      working: [
        { title: 'Required return', text: `${f}% + ${b} × (${m}% − ${f}%) = ${rate(need)}` },
        { title: 'Price today', text: `₹ ${end + d} ÷ ${bare(1 + need / 100)} = ₹ ${toDecimals(answer, 2)}` },
      ],
      explanation: `At ₹ ${toDecimals(answer, 2)} the holder earns just the ${rate(need)} that the risk calls for. A higher price would give less, and a lower price more.`,
      answer,
      errors: [
        err((end + d) / (1 + m / 100), 'Discounted at the return of the market.', `With a beta of ${b} the share needs its own rate.`, true),
        err(end / (1 + need / 100), 'Left out the dividend.', 'The dividend is a part of next year’s money.'),
        err((end + d) * (1 - need / 100), 'Took the rate off next year’s money.', 'The return is earned on today’s price, so divide by 1 + rate.'),
        err((end + d) / (1 + (f + b * m) / 100), 'Applied beta to the whole return of the market.', 'Beta belongs to the premium over the risk-free rate.'),
        err((end + d) / (1 + f / 100), 'Discounted at the risk-free rate.', 'The sums of next year are not certain.'),
      ],
    };
  },
  check: (q) => {
    const [f, m] = percents(q) as [number, number];
    const b = grab(q, /beta is (\d\.\d)/);
    return (100 * (grab(q, /dividend of ₹ (\d+)/) + grab(q, /stand at ₹ (\d+)/))) / (100 + f * (1 - b) + m * b);
  },
});

const best = computedTextTemplate({
  id: 'F03.share-with-the-highest-alpha',
  conceptId: 'c7',
  difficulty: 'complex',
  build(rng) {
    const [f, m] = [rng.pick([5, 6, 7]), rng.int(12, 16)];
    const betas = rng.shuffle([0.6, 0.8, 0.9, 1.1, 1.3, 1.5, 1.6]).slice(0, 4);
    const alphas = rng.shuffle([-2, -1, 0.5, 1, 1.5, 2.5, 3]).slice(0, 4);
    const offers = betas.map((b, i) => roundTo(requiredReturn(f, b, m) + at(alphas, i), 2));
    const top = alphas.indexOf(Math.max(...alphas));
    const highest = offers.indexOf(Math.max(...offers));
    const lowBeta = betas.indexOf(Math.min(...betas));
    if (at(alphas, top) < 1 || highest === top || new Set(offers).size < 4) return null;
    const perBeta = betas.map((b, i) => at(offers, i) / b);
    const ratioTop = perBeta.indexOf(Math.max(...perBeta));
    return {
      text: `The risk-free rate is ${f}% and the market is expected to return ${m}%. Which share offers the most **above the return required** by the capital asset pricing model?`,
      tables: [table(['Share', 'Beta', 'Expected return'], betas.map((b, i) => [LETTERS[i as 0], String(b), rate(at(offers, i))]))],
      hints: ['Work out the required return for each beta, and compare.'],
      working: betas.map((b, i) => ({ title: `Share ${LETTERS[i as 0]}`, text: `Required ${f}% + ${b} × ${m - f}% = ${rate(requiredReturn(f, b, m))}; expected ${rate(at(offers, i))}; difference ${at(alphas, i) < 0 ? '−' : ''}${points(at(alphas, i))}` })),
      explanation: `Share ${LETTERS[top as 0]} offers ${points(at(alphas, top))} more than its risk calls for. This difference is called alpha.`,
      correct: `Share ${LETTERS[top as 0]}`,
      errors: [0, 1, 2, 3].filter((i) => i !== top).map((i) => err(
        `Share ${LETTERS[i as 0]}`,
        i === highest ? 'Chose the highest expected return.' : i === ratioTop ? 'Divided the expected return by beta.' : i === lowBeta ? 'Chose the lowest beta.' : 'Did not compare with the return required.',
        `It offers ${points(at(alphas, i))} ${at(alphas, i) > 0 ? 'more' : 'less'} than required. Share ${LETTERS[top as 0]} offers ${points(at(alphas, top))} more.`,
        i === highest ? true : undefined,
      )),
    };
  },
  check: (q) => {
    const [f, m] = percents(q) as [number, number];
    const rows = q.prompt.tables?.[0]?.rows.map((r) => ({ name: r[0], a: readRate(r[2]) - f - Number(r[1]) * (m - f) })) ?? [];
    return `Share ${rows.reduce((x, y) => (y.a > x.a ? y : x)).name}`;
  },
});

// ---------------------------------------------------------------- c8: the capital market line

const capitalLine = figureTemplate({
  id: 'F03.return-on-the-capital-market-line',
  conceptId: 'c8',
  difficulty: 'medium',
  format: PERCENT,
  build(rng) {
    const [f, m, s] = [rng.pick([5, 6, 7]), rng.int(12, 17), rng.pick([15, 16, 18, 20, 25])];
    const w = rng.pick([0.4, 0.5, 0.6, 0.75, 0.8, 1.2, 1.25, 1.4]);
    const risk = roundTo(w * s, 6);
    const answer = roundTo(capitalLineReturn(f, m, s, risk), 6);
    return {
      text: 'An investor combines the market portfolio with lending or borrowing at the risk-free rate, and accepts the risk shown. What expected return is possible?',
      tables: [table(['Item', 'Rate'], [['Risk-free rate', rate(f)], ['Expected return of the market', rate(m)], ['Standard deviation of the market', rate(s)], ['Standard deviation accepted', rate(risk)]])],
      hints: ['How many times the risk of the market does the investor accept?'],
      working: [
        { title: 'Share of own money in the market', text: `${bare(risk)} ÷ ${s} = ${bare(w)}` },
        { title: 'Expected return', text: `${f}% + ${bare(w)} × (${m}% − ${f}%) = ${rate(answer)}` },
      ],
      explanation: `${w > 1 ? `The investor borrows and puts ${rate(w * 100)} of the own money into the market` : `The investor puts ${rate(w * 100)} of the money into the market and lends the rest`}. The expected return is ${rate(answer)}.`,
      answer,
      errors: [
        err(w * m, 'Left out the risk-free part.', w > 1 ? 'Interest has to be paid on the borrowed money.' : 'The money not in the market earns the risk-free rate.', true),
        err(f + w * m, 'Applied the share to the whole return of the market.', 'Only the premium grows with risk.'),
        err(f + ((m - f) * s) / risk, 'Turned the ratio of the risks round.', 'More risk accepted must lead to a higher expected return.'),
        ...(w < 1 ? [err((1 - w) * m + w * f, 'Exchanged the two parts of the money.', 'The ratio of the risks is the part in the market, and not the part that is lent.')] : []),
        err(m, 'Gave the return of the market.', 'The risk accepted is not that of the market.'),
      ],
    };
  },
  check: (q) => {
    const [f, m, s, x] = ['Risk-free rate', 'Expected return of the market', 'Standard deviation of the market', 'Standard deviation accepted'].map((l) => beside(q, l)) as [number, number, number, number];
    return (f * (s - x) + m * x) / s;
  },
});

export const marketTemplates: Template[] = [
  marketShare, ownPart, betaCov, likelyMove, betaCor, betaMix, betaYears, premiumGiven, mispriced, lineBehind, fairPrice, best, capitalLine,
].map((t) => twoMarks(t as Template));
