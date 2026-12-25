/** V32 figure templates on the two market lines, alpha and prices, and the line behind fairly priced shares. */
import type { Template } from '../api';
import { table } from '@/content/rich';
import type { CommonError } from '@/content/types';
import { alpha, capitalLineReturn, requiredReturn } from '@/engine/finance/riskReturn';
import { lineThrough } from '@/engine/investment/capm';
import { roundTo, toDecimals } from '@/engine/math/round';
import {
  FAIR, LETTERS, PERCENT, POINTS, RATIO, at, bare, computedTextTemplate, err, figureTemplate, gap, grab, keyed, neat, percents, pickListed, points,
  rate, readRate, readShares, sharesTable, tidy, twoMarks,
} from './V32.shared';

const halfWay = (x: number, dp: number): boolean => Math.abs(((Math.abs(x) * 10 ** dp) % 1) - 0.5) < 1e-6;

// ---------------------------------------------------------------- c2: two lines

const alongLine = figureTemplate({
  id: 'V32.another-point-on-the-capital-line',
  conceptId: 'c2',
  difficulty: 'easy',
  format: PERCENT,
  build(rng) {
    const f = rng.pick([5, 6, 7]);
    const slope = rng.pick([0.3, 0.35, 0.4, 0.45, 0.5, 0.55]);
    const [s1, s2] = [rng.step(10, 30, 2), rng.step(8, 34, 2)];
    const r1 = tidy(f + slope * s1);
    const answer = tidy(f + slope * s2);
    if (Math.abs(s1 - s2) < 4) return null;
    return {
      text: `Portfolio P lies on the capital market line. Its expected return is ${rate(r1)} and its standard deviation ${s1}%. The risk-free rate is ${f}%. Portfolio Q lies on the same line and has a standard deviation of ${s2}%. What is the expected return of Q?`,
      hints: ['How much return does the line add for each point of standard deviation?'],
      working: [
        { title: 'Reward for one point of risk', text: `(${rate(r1)} − ${f}%) ÷ ${s1} = ${bare(slope)} points` },
        { title: 'Portfolio Q', text: `${f}% + ${bare(slope)} × ${s2} = ${rate(answer)}` },
      ],
      explanation: `The line starts at the risk-free rate and climbs by ${bare(slope)} points for each point of standard deviation. This slope is called the market price of risk.`,
      answer,
      errors: keyed(rng, [
        err((r1 * s2) / s1, 'Changed the whole return in proportion to the risk.', 'The line starts at the risk-free rate and not at nil. Only the part above it grows with risk.'),
        err(slope * s2, 'Left out the risk-free rate.', 'That is only the reward for risk.'),
        err(r1 + s2 - s1, 'Added the difference in risk to the return.', `One point of risk brings only ${bare(slope)} points of return.`),
        err(f + ((r1 - f) * s1) / s2, 'Turned the ratio of the two risks round.', 'More risk on the line goes with more return.'),
        err(r1 + slope * s2, 'Started from the return of P.', 'The reward for the full risk of Q is added to the risk-free rate.'),
      ]),
    };
  },
  check(q) {
    const [r1, s1, f, s2] = percents(q) as [number, number, number, number];
    return capitalLineReturn(f, r1, s1, s2);
  },
});

const betweenLines = figureTemplate({
  id: 'V32.gap-between-the-two-lines',
  conceptId: 'c2',
  difficulty: 'medium',
  format: POINTS,
  build(rng) {
    const [f, m] = [rng.pick([5, 6, 7]), rng.int(12, 16)];
    const sm = rng.pick([15, 16, 18, 20]);
    const [s, r] = [rng.int(22, 42), rng.pick([0.3, 0.4, 0.5, 0.6, 0.7, 0.75])];
    const slope = (m - f) / sm;
    const answer = slope * s * (1 - r);
    const efficient = f + slope * s;
    const own = f + slope * s * r;
    if (answer < 1.2) return null;
    return {
      text: `A share of ${pickListed(rng)} is fairly priced under the capital asset pricing model. Its standard deviation is ${s}%, and its correlation with the market is ${r}. The market portfolio is expected to return ${m}% with a standard deviation of ${sm}%. The risk-free rate is ${f}%. How much **more** would an efficient portfolio with the same standard deviation of ${s}% be expected to return?`,
      conventions: ['The efficient portfolio is a mix of the market portfolio with lending or borrowing at the risk-free rate.'],
      hints: ['The efficient portfolio lies on the capital market line.', 'For the share, find beta first: correlation × standard deviation of the share ÷ standard deviation of the market.'],
      working: [
        { title: 'Efficient portfolio', text: `${f}% + ${s} ÷ ${sm} × ${m - f}% = ${rate(efficient)}` },
        { title: 'Share', text: `Beta ${r} × ${s} ÷ ${sm} = ${toDecimals((r * s) / sm, 3)}. Return ${f}% + ${toDecimals((r * s) / sm, 3)} × ${m - f}% = ${rate(own)}` },
        { title: 'Difference', text: `${points(answer)}` },
      ],
      explanation: `The share lies on the security market line, yet ${points(answer)} below the capital market line. Nothing is paid for the part of its risk that spreading would remove.`,
      answer,
      errors: keyed(rng, [
        err(slope * s * r, 'Gave the premium that the share itself earns.', 'The question asks what is lost, that is the part of the premium that it does not earn.'),
        err(slope * s * (1 - r * r), 'Squared the correlation.', 'The square belongs to variances. Along both lines, return follows standard deviation and beta.'),
        err(slope * s, 'Gave the whole premium of the efficient portfolio.', 'The share earns a part of it as well.'),
        err(Math.abs(efficient - m), 'Compared the efficient portfolio with the market.', 'It has to be compared with the share.'),
        err(own, 'Gave the expected return of the share.', 'The question asks for the difference between two returns.'),
      ]),
    };
  },
  check(q) {
    const [s, m, sm, f] = percents(q) as [number, number, number, number];
    const b = (grab(q, /market is (0\.\d+)/) * s) / sm;
    return capitalLineReturn(f, m, sm, s) - requiredReturn(f, b, m);
  },
});

// ---------------------------------------------------------------- c4: the line behind fair shares

const behindReturn = figureTemplate({
  id: 'V32.beta-behind-a-fair-return',
  conceptId: 'c4',
  difficulty: 'easy',
  format: RATIO,
  build(rng) {
    const [f, m] = [rng.pick([5, 6, 7]), rng.int(11, 16)];
    const b = rng.pick([0.4, 0.5, 0.6, 0.7, 0.8, 1.2, 1.3, 1.4, 1.5, 1.6]);
    const r = requiredReturn(f, b, m);
    return {
      text: `A share of ${pickListed(rng)} is fairly priced and is expected to return ${rate(r)}. The risk-free rate is ${f}% and the expected return of the market ${m}%. What is the beta of the share?`,
      conventions: [FAIR],
      hints: ['How much of the return is a reward for risk?', 'Set it against the reward of the market.'],
      working: [
        { title: 'Reward for risk on the share', text: `${rate(r)} − ${f}% = ${points(r - f)}` },
        { title: 'Reward for risk on the market', text: `${m}% − ${f}% = ${points(m - f)}` },
        { title: 'Beta', text: `${bare(r - f)} ÷ ${m - f} = ${toDecimals(b, 2)}` },
      ],
      explanation: `The share earns ${toDecimals(b, 2)} times the premium of the market, so this is its beta.`,
      answer: b,
      errors: keyed(rng, [
        err(r / m, 'Divided the whole returns.', 'Both hold the risk-free rate, which has nothing to do with beta. Take it off first.'),
        err((r - f) / m, 'Set the premium of the share against the whole market return.', 'Take the risk-free rate off the market return too.'),
        err(r / (m - f), 'Set the whole return of the share against the premium of the market.', 'Take the risk-free rate off the return of the share too.'),
        err((m - f) / (r - f), 'Turned the ratio round.', 'The premium of the share stands on top.'),
      ]),
    };
  },
  check(q) {
    const [r, f, m] = percents(q) as [number, number, number];
    return (r - f) / (m - f);
  },
});

const thirdShare = figureTemplate({
  id: 'V32.fair-return-of-a-third-share',
  conceptId: 'c4',
  difficulty: 'medium',
  format: PERCENT,
  build(rng) {
    const [f, p] = [rng.pick([4, 5, 5.5, 6, 6.5, 7]), rng.int(5, 10)];
    const [b1, b2, b3] = [rng.pick([0.5, 0.6, 0.7, 0.8]), rng.pick([1.1, 1.2, 1.3, 1.4]), rng.pick([0.9, 1.5, 1.6, 1.8, 2])];
    const [r1, r2, answer] = [b1, b2, b3].map((b) => tidy(f + b * p)) as [number, number, number];
    if (!neat(r1, r2)) return null;
    return {
      text: `Share A has a beta of ${b1} and an expected return of ${rate(r1)}. Share B has a beta of ${b2} and an expected return of ${rate(r2)}. Both are fairly priced. What return should an investor require on Share C with a beta of ${b3}?`,
      conventions: [`${FAIR} The risk-free rate and the market return are not known.`],
      hints: ['A and B are two points on one straight line. How steep is it?', 'Go along this line from B to the beta of C.'],
      working: [
        { title: 'Return for one point of beta', text: `(${rate(r2)} − ${rate(r1)}) ÷ (${b2} − ${b1}) = ${rate(p)}` },
        { title: 'Risk-free rate', text: `${rate(r1)} − ${b1} × ${rate(p)} = ${rate(f)}` },
        { title: 'Share C', text: `${rate(f)} + ${b3} × ${rate(p)} = ${rate(answer)}` },
      ],
      explanation: `The line starts at ${rate(f)} and climbs by ${rate(p)} for each point of beta. Share C needs ${rate(answer)}.`,
      answer,
      errors: keyed(rng, [
        err((r1 * b3) / b1, 'Raised the return of A in proportion to beta.', 'The risk-free part of a return does not grow with beta.'),
        err((r2 * b3) / b2, 'Changed the return of B in proportion to beta.', 'The risk-free part of a return does not change with beta.'),
        err(b3 * p, 'Left out the risk-free rate.', 'That is only the reward for risk.'),
        err(r2 + b3 * p, 'Started from the return of B.', 'The full beta of C is applied from the risk-free rate on.'),
        err((r1 + r2) / 2, 'Took the average of the two returns.', 'That fits a beta half way between A and B.'),
      ]),
    };
  },
  check(q) {
    const [r1, r2] = percents(q) as [number, number];
    const [b1, b2, b3] = [/A has a beta of ([\d.]+\d)/, /B has a beta of ([\d.]+\d)/, /C with a beta of (\d(?:\.\d)?)/].map((x) => grab(q, x)) as [number, number, number];
    return r1 + ((b3 - b1) / (b2 - b1)) * (r2 - r1);
  },
});

const offWords = (i: number, a: number): string => `Share ${LETTERS[i as 0]}: its price is too ${a > 0 ? 'low' : 'high'}`;
const offLine = computedTextTemplate({
  id: 'V32.share-off-the-line',
  conceptId: 'c4',
  difficulty: 'complex',
  build(rng) {
    const [f, p] = [rng.pick([4, 5, 6, 7]), rng.int(5, 10)];
    const betas = rng.shuffle([0.4, 0.5, 0.6, 0.8, 0.9, 1.1, 1.2, 1.4, 1.5, 1.6, 1.8]).slice(0, 4);
    const odd = rng.int(0, 3);
    const off = rng.pick([-2.5, -2, -1.5, 1.5, 2, 2.5]);
    const returns = betas.map((b, i) => tidy(f + b * p + (i === odd ? off : 0)));
    const gaps = betas.flatMap((b, i) => betas.slice(i + 1).map((c) => Math.abs(b - c)));
    if (!neat(...returns) || new Set(returns).size < 4 || Math.min(...gaps) < 0.19) return null;
    const others = rng.shuffle([0, 1, 2, 3].filter((i) => i !== odd)) as [number, number, number];
    const top = others.reduce((a, b) => (at(returns, b) > at(returns, a) ? b : a));
    const low = others.reduce((a, b) => (at(returns, b) < at(returns, a) ? b : a));
    const onLine = 'It lies on the straight line on which two others lie as well.';
    const rest: CommonError<string>[] = [
      err(offWords(top, -1), 'Took a high return for a sign of a high price.', `${onLine} Its beta explains its return.`),
      err(offWords(low, -1), 'Took a low return for a sign that the share is dear.', `${onLine} For its beta this return is enough.`),
      err(offWords(top, 1), 'Took a high return for a sign of a bargain.', `${onLine} Its beta explains its return.`),
    ];
    const good = betas.map((b, i) => ({ b, r: at(returns, i), i })).filter((x) => x.i !== odd).sort((x, y) => x.b - y.b);
    return {
      text: 'Three of these four shares are fairly priced. One is not. Which one, and how is it priced?',
      tables: [sharesTable(betas, returns)],
      conventions: [`${FAIR} The risk-free rate and the market return are not known.`],
      hints: ['Three points on one straight line show the same rise for each point of beta.', 'Put the shares in the order of beta and compare the steps.'],
      working: [
        { title: 'Steps among three of them', text: good.slice(1).map((x, k) => `${LETTERS[good[k]?.i as 0]} to ${LETTERS[x.i as 0]}: (${rate(x.r)} − ${rate(good[k]?.r ?? 0)}) ÷ ${bare(x.b - (good[k]?.b ?? 0))} = ${rate(p)}`).join('; ') },
        { title: 'The line', text: `Risk-free rate ${rate(f)}, premium ${rate(p)}` },
        { title: `Share ${LETTERS[odd as 0]}`, text: `Required ${rate(f)} + ${at(betas, odd)} × ${rate(p)} = ${rate(f + at(betas, odd) * p)}, expected ${rate(at(returns, odd))}` },
      ],
      explanation: `Share ${LETTERS[odd as 0]} is expected to return ${points(off)} ${off > 0 ? 'more' : 'less'} than the line asks for. It lies ${off > 0 ? 'above' : 'below'} the security market line, so its price is too ${off > 0 ? 'low' : 'high'}.`,
      correct: offWords(odd, off),
      errors: [err(offWords(odd, -off), 'Turned price and return round.', 'The lower the price today, the higher the return that can be expected from it.', true), ...rest],
    };
  },
  check(q) {
    const xs = readShares(q);
    for (const i of [0, 1, 2, 3]) {
      const [a, b, c] = xs.filter((_, k) => k !== i) as [(typeof xs)[0], (typeof xs)[0], (typeof xs)[0]];
      const l = lineThrough(a, b);
      const need = (x: (typeof xs)[0]) => l.riskFree + x.beta * l.premium;
      const own = at(xs.map((x) => x.ret - need(x)), i);
      if (Math.abs(c.ret - need(c)) < 1e-6 && Math.abs(own) > 1e-6) return offWords(i, own);
    }
    return '';
  },
});

// ---------------------------------------------------------------- c3: alpha and price

const verdict = (a: number): string => `${gap(a)}: the price is too ${a > 0 ? 'low' : 'high'}`;
/** Three other verdicts, each at least 0.3 points from the right one. */
type Slip = readonly [value: number, mistake: string, why: string];
const wrongVerdicts = (a: number, slips: readonly Slip[]): CommonError<string>[] | null => {
  const [x, y] = slips.filter(([v]) => Math.abs(v - a) > 0.3 && Math.abs(v + a) > 0.3 && Math.abs(v) > 0.05 && Math.abs(v) < 25);
  if (x === undefined || y === undefined || Math.abs(x[0] - y[0]) < 0.3) return null;
  return [
    err(verdict(-a), 'Took the two returns away from each other the wrong way round.', 'Alpha is the expected return less the required one. A plus means that the share offers more than its risk calls for.', true),
    ...[x, y].map(([v, mistake, why]) => err(verdict(tidy(v)), mistake, why)),
  ];
};

const alphaFromPrice = computedTextTemplate({
  id: 'V32.alpha-from-price-and-dividend',
  conceptId: 'c3',
  difficulty: 'medium',
  build(rng) {
    const [f, p, b] = [rng.pick([5, 6, 7]), rng.int(5, 9), rng.pick([0.6, 0.7, 0.8, 0.9, 1.1, 1.2, 1.3, 1.4, 1.5])];
    const need = tidy(f + b * p);
    const a = rng.pick([-3, -2.5, -2, -1.5, -1, 1, 1.5, 2, 2.5, 3]);
    const offers = tidy(need + a);
    // A price at which the whole gain is a whole number of rupees, and the rise alone a neat rate.
    const price = rng.shuffle([200, 250, 400, 500, 600, 750, 800, 1000]).find((x) => Number.isInteger(tidy((x * offers) / 100)));
    if (price === undefined) return null;
    const d = (rng.int(1, 4) * price) / (price % 500 === 0 ? 125 : 50);
    const up = tidy((price * offers) / 100) - d;
    if (up < 0.02 * price) return null;
    const errors = wrongVerdicts(a, rng.shuffle<Slip>([
      [tidy((up / price) * 100 - need), 'Left out the dividend.', 'The holder gets the dividend as well as the rise in price.'],
      [tidy(offers - f - p), 'Compared the share with the market.', `With a beta of ${b} the yardstick is ${rate(need)} and not ${f + p}%.`],
      [tidy(offers - b * (f + p)), 'Multiplied the whole market return by beta.', 'Beta belongs to the premium over the risk-free rate.'],
      [tidy(offers - b * p), 'Compared the return with the premium only.', 'The required return also holds the risk-free rate.'],
    ]));
    if (errors === null) return null;
    return {
      text: `A share of ${pickListed(rng)} stands at ₹ ${price}. An analyst expects a dividend of ₹ ${d} and a price of ₹ ${price + up} in one year. The beta is ${b}, the risk-free rate ${f}% and the market premium ${p}%. What is the alpha of the share, and what does it say?`,
      conventions: ['The analyst’s estimates are taken as right. The market premium is the market return less the risk-free rate.'],
      hints: ['First the return that today’s price offers.', 'Then the return that the beta calls for.'],
      working: [
        { title: 'Expected return', text: `(${price + up} − ${price} + ${d}) ÷ ${price} = ${rate(offers)}` },
        { title: 'Required return', text: `${f}% + ${b} × ${p}% = ${rate(need)}` },
        { title: 'Alpha', text: `${rate(offers)} − ${rate(need)} = ${gap(a)}` },
      ],
      explanation: `${verdict(a)}. The price would have to ${a > 0 ? 'rise' : 'fall'} today until a new buyer can expect ${rate(need)}, and no more or less.`,
      correct: verdict(a),
      errors,
    };
  },
  check(q) {
    const [price, d, end] = [/stands at ₹ (\d+)/, /dividend of ₹ (\d+)/, /price of ₹ (\d+)/].map((x) => grab(q, x)) as [number, number, number];
    const [f, p] = percents(q) as [number, number];
    return verdict(tidy((100 * (end + d)) / price - 100 - f - p * grab(q, /beta is (\d\.\d)/)));
  },
});

const alphaFromStates = computedTextTemplate({
  id: 'V32.alpha-from-two-states-of-the-market',
  conceptId: 'c3',
  difficulty: 'complex',
  build(rng) {
    const f = rng.pick([5, 6, 7]);
    const [up, down] = [rng.step(22, 34, 2), rng.step(-8, 4, 2)];
    const b = rng.pick([0.5, 0.75, 1.25, 1.5, 1.75]);
    const market = (up + down) / 2;
    const a = rng.pick([-3, -2.5, -2, -1.5, -1, 1, 1.5, 2, 2.5, 3]);
    const [need, mean] = [tidy(f + b * (market - f)), tidy(f + b * (market - f) + a)];
    const half = (b * (up - down)) / 2;
    const [hi, lo] = [tidy(mean + half), tidy(mean - half)];
    if (market <= f + 3 || !neat(hi, lo) || lo < -20) return null;
    const errors = wrongVerdicts(a, rng.shuffle<Slip>([
      [tidy(mean - market), 'Compared the share with the market.', `The share has a beta of ${b}, so its yardstick is ${rate(need)} and not ${rate(market)}.`],
      [tidy(mean - (f + (hi / up) * (market - f))), 'Took the ratio of the two returns in the good year for beta.', 'Beta is the change of the share for a change of the market, so both states are needed.'],
      [tidy(mean - b * market), 'Multiplied the whole market return by beta.', 'Beta belongs to the premium over the risk-free rate.'],
      [tidy(hi - (f + b * (up - f))), 'Looked at the good year only.', 'Alpha compares expected returns, that is averages over both years.'],
    ]));
    if (errors === null) return null;
    return {
      text: `Next year the market will be strong or weak, and both are equally likely. The table shows the returns to expect in each case. The risk-free rate is ${f}%. What is the alpha of the share, and what does it say?`,
      tables: [table(['Next year', 'Market', `Share of ${pickListed(rng)}`], [['Strong', rate(up), rate(hi)], ['Weak', rate(down), rate(lo)]])],
      conventions: ['Beta is the change in the return of the share for one point of change in the return of the market.'],
      hints: ['Beta first: how far does the share move between the two states, and how far the market?', 'Then the average returns of share and market.'],
      working: [
        { title: 'Beta', text: `(${rate(hi)} − ${lo < 0 ? `(${rate(lo)})` : rate(lo)}) ÷ (${rate(up)} − ${down < 0 ? `(${rate(down)})` : rate(down)}) = ${bare(hi - lo)} ÷ ${up - down} = ${b}` },
        { title: 'Expected returns', text: `Market ${rate(market)}, share ${rate(mean)}` },
        { title: 'Required return', text: `${f}% + ${b} × (${rate(market)} − ${f}%) = ${rate(need)}` },
        { title: 'Alpha', text: gap(a) },
      ],
      explanation: `${verdict(a)}. The share offers ${rate(mean)}, and its beta of ${b} calls for ${rate(need)}.`,
      correct: verdict(a),
      errors,
    };
  },
  check(q) {
    const r = (q.prompt.tables?.[0]?.rows ?? []).map((x) => [readRate(x[1]), readRate(x[2])] as const) as [readonly [number, number], readonly [number, number]];
    const b = (r[0][1] - r[1][1]) / (r[0][0] - r[1][0]);
    return verdict(alpha((r[0][1] + r[1][1]) / 2, percents(q)[0] as number, b, (r[0][0] + r[1][0]) / 2));
  },
});

const moves = (x: number): string => `It ${x > 0 ? 'rises' : 'falls'} by ${toDecimals(Math.abs(x), 1)}%`;
const repriced = computedTextTemplate({
  id: 'V32.price-after-the-risk-changes',
  conceptId: 'c3',
  difficulty: 'complex',
  build(rng) {
    const [f, p, g] = [rng.pick([5, 6, 7]), rng.int(5, 8), rng.int(3, 8)];
    const [b1, b2] = rng.shuffle([0.7, 0.8, 0.9, 1, 1.1, 1.2, 1.3, 1.4, 1.5, 1.6]).slice(0, 2) as [number, number];
    const premium = rng.bool();
    const p2 = premium ? p + rng.pick([-2, -1, 1, 2]) : p;
    const beta2 = premium ? b1 : b2;
    const [k1, k2] = [tidy(f + b1 * p), tidy(f + beta2 * p2)];
    if (Math.min(k1, k2) - g < 3) return null;
    const x = ((k1 - g) / (k2 - g) - 1) * 100;
    const slips: Slip[] = [
      [(k1 / k2 - 1) * 100, 'Compared the two required returns and left out growth.', 'The price is next year’s dividend ÷ (required return − growth), so growth belongs in both brackets.'],
      [k1 - k2, 'Took the change in the required return for the change in price.', 'A small change in the rate moves the price far more, as the divisor is small.'],
    ];
    const wrongWay = ((k2 - g) / (k1 - g) - 1) * 100;
    const values = [x, ...slips.map(([v]) => v), wrongWay];
    if (Math.abs(x) < 6 || Math.abs(x) > 70 || values.some((v) => halfWay(v, 1)) || new Set(values.map(moves)).size < 4 || slips.some(([v]) => Math.abs(v - x) < 1) || Math.abs(k1 - k2) < 0.6) return null;
    const firm = pickListed(rng);
    const news = premium
      ? `Investors become ${p2 > p ? 'more' : 'less'} afraid of risk, and the market premium goes from ${p}% to ${p2}%. The beta of ${b1} stays.`
      : `The firm ${beta2 < b1 ? 'sells its riskiest branch' : 'moves into a riskier trade'}, and its beta goes from ${b1} to ${beta2}. The market premium of ${p}% stays.`;
    return {
      text: `Shares of ${firm} are fairly priced under the capital asset pricing model. Their dividends grow by ${g}% a year for ever. The risk-free rate is ${f}%. ${news} Next year’s dividend and the growth rate stay the same. How does the fair price change?`,
      conventions: ['Fair price = next year’s dividend ÷ (required return − growth rate). Changes are rounded to one decimal place.'],
      hints: ['Find the required return before and after the news.', 'The dividend cancels out, so compare the two divisors.'],
      working: [
        { title: 'Required return before', text: `${f}% + ${b1} × ${p}% = ${rate(k1)}` },
        { title: 'Required return after', text: `${f}% + ${beta2} × ${p2}% = ${rate(k2)}` },
        { title: 'Divisors', text: `${rate(k1)} − ${g}% = ${rate(k1 - g)} and ${rate(k2)} − ${g}% = ${rate(k2 - g)}` },
        { title: 'New price ÷ old price', text: `${bare(k1 - g)} ÷ ${bare(k2 - g)} = ${toDecimals((k1 - g) / (k2 - g), 3)}` },
      ],
      explanation: `${moves(x)}. The dividend is the same, but it is discounted at ${rate(k2)} and no longer at ${rate(k1)}. For holders of today the change comes at once, as a ${x > 0 ? 'gain' : 'loss'}.`,
      correct: moves(x),
      errors: [
        err(moves(wrongWay), 'Turned the two divisors round.', 'A higher required return means a lower price, and a lower one a higher price.', true),
        ...slips.map(([v, mistake, why]) => err(moves(v), mistake, why)),
      ],
    };
  },
  check(q) {
    const t = q.prompt.text;
    const [g, f] = [grab(q, /grow by (\d+)%/), grab(q, /risk-free rate is (\d+)%/)];
    const pr = /premium goes from (\d+)% to (\d+)%\. The beta of ([\d.]+\d|\d) stays/.exec(t);
    const be = /beta goes from (\d(?:\.\d)?) to (\d(?:\.\d)?)\. The market premium of (\d+)%/.exec(t);
    const [k1, k2] = pr ? [f + Number(pr[3]) * Number(pr[1]), f + Number(pr[3]) * Number(pr[2])] : [f + Number(be?.[1]) * Number(be?.[3]), f + Number(be?.[2]) * Number(be?.[3])];
    return moves(roundTo(((k1 - k2) / (k2 - g)) * 100, 6));
  },
});

export const lineTemplates: Template[] = [alongLine, betweenLines, behindReturn, thirdShare, offLine, alphaFromPrice, alphaFromStates, repriced].map((t) => twoMarks(t));
