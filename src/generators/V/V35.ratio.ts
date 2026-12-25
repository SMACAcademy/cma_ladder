/** V35 templates: Sharpe ratio (c1), Treynor ratio and alpha (c2), M squared (c3), falls and the Sortino ratio (c4). */
import { downside, jensen, mSquared, sharpe, sortino, spread, treynor } from '@/engine/investment/performance';
import { roundTo } from '@/engine/math/round';
import type { Template } from '../api';
import type { Rng } from '../rng';
import { PERCENT, RUPEES, SIGNED_PERCENT, amounts, at, dec, err, figures, grab, keyed, p2, paise, percents, pickFund, readSigned, rupees, signedFigures, signedPct, sumOf, twoMarks, unitsText, type OptionFormat } from './V25.shared';

export const RATIO: OptionFormat = { dp: 3, text: (n) => dec(n, 3), roundingNote: 'Ratios are rounded to three decimal places.' };
const CRORE2: OptionFormat = { dp: 2, text: (n) => `₹ ${unitsText(n, 2)} crore`, roundingNote: 'Amounts are rounded to two decimal places.' };
const BETA: OptionFormat = { dp: 2, text: (n) => dec(n), roundingNote: 'Betas are rounded to two decimal places.' };
const POINTS: OptionFormat = { dp: 2, text: (n) => `${dec(n)} points`, roundingNote: 'Points are rounded to two decimal places.' };
export const SAMPLE = 'Treat the years as a sample: divide the squares by the number of years less one.';
export const meanOf = (xs: readonly number[]): number => sumOf(xs) / xs.length;
export const column = (q: { prompt: { tables?: { rows: string[][] }[] } }, i: number): number[] => (q.prompt.tables?.[0]?.rows ?? []).map((r) => readSigned(r[i]));
/** Risk-free rate, and return and risk of the market. */
export const markets = (rng: Rng) => ({ free: rng.int(10, 15) / 2, market: rng.int(20, 32) / 2, sdMarket: rng.int(14, 21) });

// ---------------------------------------------------------------- c1

const oneYear = figures({
  id: 'V35.sharpe-ratio-of-a-year-from-the-nav',
  conceptId: 'c1',
  difficulty: 'easy',
  format: RATIO,
  build(rng) {
    const first = rng.int(200, 900) / 10;
    const r = rng.int(115, 210) / 10;
    const paid = roundTo(first * rng.int(2, 6) / 100, 1);
    const last = roundTo(first * (1 + r / 100) - paid, 1);
    const free = rng.int(10, 15) / 2;
    const sd = rng.int(12, 26);
    const got = ((last + paid) / first - 1) * 100;
    const answer = sharpe(got, free, sd);
    return {
      text: `A unit of ${pickFund(rng)} was worth ${paise(first)} at the start of a year and ${paise(last)} at its end. Just before the end the fund paid ${paise(paid)} a unit. Treasury bills brought ${dec(free, 1)}%, and the standard deviation of the fund’s returns is ${sd}% a year. What is the Sharpe ratio for this year?`,
      hints: ['Return first, with the payment. Then only the part above the risk-free rate counts.'],
      working: [
        { title: 'Return', text: `(${dec(last)} + ${dec(paid)}) ÷ ${dec(first)} − 1 = ${p2(got)}` },
        { title: 'Sharpe ratio', text: `(${dec(got)} − ${dec(free, 1)}) ÷ ${sd} = ${dec(answer, 3)}` },
      ],
      explanation: 'The ratio tells how many points above the risk-free rate each point of total risk has brought.',
      answer,
      errors: keyed(rng, [
        err(got / sd, 'Left the risk-free rate in.', 'Bills bring it without any risk. Only the return above it is pay for risk.'),
        err(((last / first - 1) * 100 - free) / sd, 'Left the payment out.', 'The holder has received it as well.'),
        err((got - free) / (sd - free), 'Took the risk-free rate off the risk too.', 'Bills have no standard deviation that could be taken off.'),
        err(sd / (got - free), 'Turned the ratio round.', 'Return stands above and risk below.'),
        err((got - free) / got, 'Divided by the return.', 'The extra return is set against the risk.'),
      ], 2),
    };
  },
  check(q) {
    const [a, b, d] = amounts(q) as [number, number, number];
    const [free, sd] = percents(q) as [number, number];
    return ((b + d - a) * 100 - free * a) / (a * sd);
  },
});

const fromYears = figures({
  id: 'V35.sharpe-ratio-from-five-years',
  conceptId: 'c1',
  difficulty: 'medium',
  format: RATIO,
  build(rng) {
    const base = rng.int(10, 17);
    const xs = Array.from({ length: 5 }, () => base + rng.int(-17, 17));
    const free = rng.int(10, 14) / 2;
    const m = meanOf(xs);
    const sd = spread(xs);
    if (m < free + 3 || m > 21 || sd < 6 || new Set(xs).size < 5) return null;
    const answer = sharpe(m, free, sd);
    return {
      text: `The table shows five yearly returns of ${pickFund(rng)}. Treasury bills brought ${dec(free, 1)}% in each of these years. What is the Sharpe ratio?`,
      tables: [{ head: ['Year', 'Return of the fund'], rows: xs.map((x, i) => [String(i + 1), signedPct(x, 1)]) }],
      conventions: ['Use the plain average of the yearly returns.', SAMPLE],
      hints: ['Average, deviations, squares, root. Then the ratio.', `The average is ${dec(m)}%.`],
      working: [
        { title: 'Average', text: `${xs.map((x) => signedPct(x, 0).replace('%', '')).join(' + ').replace(/\+ −/g, '− ')} = ${sumOf(xs)}; ÷ 5 = ${p2(m)}` },
        { title: 'Standard deviation', text: `√(${dec(sumOf(xs.map((x) => (x - m) ** 2)))} ÷ 4) = ${p2(sd)}` },
        { title: 'Sharpe ratio', text: `(${dec(m)} − ${dec(free, 1)}) ÷ ${dec(sd)} = ${dec(answer, 3)}` },
      ],
      explanation: 'The ratio means little by itself. Set it beside that of an index over the same years.',
      answer,
      errors: keyed(rng, [
        err(sharpe(m, free, spread(xs, false)), 'Divided the squares by five.', 'The years are to be taken as a sample, so divide by four.'),
        err(m / sd, 'Left the risk-free rate in.', 'Only the return above it is pay for risk.'),
        err(sharpe(m, free, meanOf(xs.map((x) => Math.abs(x - m)))), 'Took the average deviation for the standard deviation.', 'Square the deviations first, and take the root at the end.'),
        err(sharpe(m, free, (Math.max(...xs) - Math.min(...xs)) / 2), 'Took half of the range for the risk.', 'All five years have to count, not only the two extremes.'),
        err(sharpe(m, free, Math.max(...xs) - Math.min(...xs)), 'Took the range for the risk.', 'All five years have to count, not only the two extremes.'),
      ], 2),
    };
  },
  check(q) {
    const xs = column(q, 1);
    const free = at(percents(q), 0);
    // By sums of squares instead of deviations.
    const v = (sumOf(xs.map((x) => x * x)) - sumOf(xs) ** 2 / xs.length) / (xs.length - 1);
    return (sumOf(xs) / xs.length - free) / Math.sqrt(v);
  },
});

const fromParts = figures({
  id: 'V35.sharpe-ratio-from-beta-and-own-variance',
  conceptId: 'c1',
  difficulty: 'complex',
  format: RATIO,
  build(rng) {
    const { free, market, sdMarket } = markets(rng);
    const beta = rng.pick([0.7, 0.75, 0.8, 0.9, 1.1, 1.2, 1.25, 1.3]);
    const a = roundTo(rng.pick([-1, 1, 1]) * rng.int(4, 35) / 10, 1);
    const own = rng.int(20, 160);
    const extra = a + beta * (market - free);
    const varMarket = beta * beta * sdMarket * sdMarket;
    const sd = Math.sqrt(varMarket + own);
    const answer = extra / sd;
    if (extra < 2) return null;
    return {
      text: `${pickFund(rng)} has a beta of ${dec(beta)} and a Jensen’s alpha of ${signedPct(a, 1)}. The part of its variance that the market does not explain is ${own}, in squared per cent. The market made ${dec(market, 1)}% with a standard deviation of ${sdMarket}%, and the risk-free rate is ${dec(free, 1)}%. What is the Sharpe ratio of the fund?`,
      conventions: ['Do not round before the last step.'],
      hints: ['Extra return = alpha + beta × extra return of the market.', 'Total variance = beta² × variance of the market + own variance.'],
      working: [
        { title: 'Extra return', text: `${signedPct(a, 1).replace('%', '')} + ${dec(beta)} × (${dec(market, 1)} − ${dec(free, 1)}) = ${dec(extra)} points` },
        { title: 'Standard deviation', text: `√(${dec(beta)}² × ${sdMarket}² + ${own}) = √${dec(varMarket + own)} = ${p2(sd)}` },
        { title: 'Sharpe ratio', text: `${dec(extra)} ÷ ${dec(sd)} = ${dec(answer, 3)}` },
      ],
      explanation: `The Sharpe ratio of the market is ${dec((market - free) / sdMarket, 3)}. A fund with a positive alpha can still stand below it, as the own part of the variance is counted here.`,
      answer,
      errors: keyed(rng, [
        err(extra / (beta * sdMarket), 'Counted the market part of the risk only.', 'The Sharpe ratio is set against total risk, so the own variance belongs to it.'),
        err(extra / (beta * sdMarket + Math.sqrt(own)), 'Added two standard deviations.', 'The two parts add up as variances. The root is taken at the end.'),
        err((extra + free) / sd, 'Left the risk-free rate in.', 'Only the return above it is pay for risk.'),
        err((beta * (market - free)) / sd, 'Left alpha out.', 'It is a part of the return as well.'),
        err(extra / Math.sqrt(beta * sdMarket * sdMarket + own), 'Did not square beta.', 'A standard deviation of beta × market gives a variance with beta².'),
      ], 2),
    };
  },
  check(q) {
    const beta = grab(q, /beta of ([\d.]+\d)/);
    const a = readSigned(/alpha of ([−\d.]+)%/.exec(q.prompt.text)?.[1]);
    const own = grab(q, /explain is (\d+),/);
    const [market, sdMarket, free] = percents(q).slice(-3) as [number, number, number];
    return (free * (1 - beta) + beta * market + a - free) / Math.hypot(beta * sdMarket, Math.sqrt(own));
  },
});

// ---------------------------------------------------------------- c2

const alpha = signedFigures({
  id: 'V35.alpha-of-a-fund-over-a-year',
  conceptId: 'c2',
  difficulty: 'easy',
  format: SIGNED_PERCENT,
  build(rng) {
    const { free, market } = markets(rng);
    const beta = rng.pick([0.7, 0.75, 0.8, 0.85, 1.15, 1.2, 1.25, 1.3, 1.4]);
    const fair = free + beta * (market - free);
    const answer = rng.pick([-1, 1]) * rng.int(40, 320) / 100;
    const r = roundTo(fair + answer, 2);
    const a = jensen(r, free, beta, market);
    return {
      text: `${pickFund(rng)} earned ${dec(r)}% in a year. Its beta is ${dec(beta)}. The market index with dividends made ${dec(market, 1)}% and Treasury bills ${dec(free, 1)}%. What is Jensen’s alpha of the fund?`,
      hints: ['What should a portfolio with this beta have earned?'],
      working: [
        { title: 'Return to be expected', text: `${dec(free, 1)} + ${dec(beta)} × (${dec(market, 1)} − ${dec(free, 1)}) = ${p2(fair)}` },
        { title: 'Alpha', text: `${dec(r)} − ${dec(fair)} = ${signedPct(a)}` },
      ],
      explanation: a > 0 ? 'The fund earned more than its market risk explains.' : 'The fund earned less than any mix of index and bills with the same beta.',
      answer: a,
      errors: keyed(rng, [
        err(r - market, 'Compared with the index as it stands.', `The fund has a beta of ${dec(beta)}, so it should not earn the same as the index.`),
        err(r - free - beta * market, 'Multiplied beta by the whole return of the index.', 'Beta counts for the return above the risk-free rate only.'),
        err(r - beta * (market - free), 'Left the risk-free rate out of the return to be expected.', 'It is earned even with a beta of nil.'),
        err(-a, 'Subtracted the wrong way round.', 'Alpha is what the fund earned less what it should have earned.'),
        err(r - beta * market, 'Took beta × index for the return to be expected.', 'A part of the return of the index is the risk-free rate, which has no beta.'),
      ], 2),
    };
  },
  check(q) {
    const [r, market, free] = percents(q) as [number, number, number];
    const beta = grab(q, /beta is ([\d.]+\d)/);
    return r - beta * market - (1 - beta) * free;
  },
});

const treynorOf = figures({
  id: 'V35.treynor-ratio-with-beta-from-a-correlation',
  conceptId: 'c2',
  difficulty: 'medium',
  format: POINTS,
  build(rng) {
    const { free, market, sdMarket } = markets(rng);
    const sd = rng.int(15, 28);
    const cor = rng.int(60, 95) / 100;
    const beta = (cor * sd) / sdMarket;
    const r = roundTo(free + beta * (market - free) + rng.int(-25, 40) / 10, 1);
    if (Math.abs(sd - sdMarket) < 2 || r < free + 3) return null;
    const answer = treynor(r, free, beta);
    return {
      text: `${pickFund(rng)} earned ${dec(r, 1)}% a year with a standard deviation of ${sd}%. The market has a standard deviation of ${sdMarket}%, and the correlation of the two returns is ${dec(cor)}. The risk-free rate is ${dec(free, 1)}%. What is the Treynor ratio, in points for one unit of beta?`,
      conventions: ['Do not round beta before the last step.'],
      hints: ['Beta = correlation × risk of the fund ÷ risk of the market.'],
      working: [
        { title: 'Beta', text: `${dec(cor)} × ${sd} ÷ ${sdMarket} = ${dec(beta, 4)}` },
        { title: 'Treynor ratio', text: `(${dec(r, 1)} − ${dec(free, 1)}) ÷ ${dec(beta, 4)} = ${dec(answer)} points` },
      ],
      explanation: 'It is compared with the extra return of the market, since the market has a beta of 1.',
      answer,
      errors: keyed(rng, [
        err(((r - free) * sdMarket) / sd, 'Left the correlation out of beta.', 'Only the part of the risk that moves with the market counts.'),
        err((r - free) / ((cor * sdMarket) / sd), 'Turned the two standard deviations round.', 'The risk of the fund stands above, that of the market below.'),
        err(r / beta, 'Left the risk-free rate in.', 'Only the return above it is pay for risk.'),
        err((r - free) * beta, 'Multiplied by beta.', 'The ratio asks for the return of each single unit of beta.'),
        err((r - free) / cor, 'Took the correlation for beta.', 'The correlation says how closely the two move together, not by how much.'),
      ], 2),
    };
  },
  check(q) {
    const [r, sd, sdMarket, free] = percents(q) as [number, number, number, number];
    const cov = grab(q, /two returns is ([\d.]+\d)/) * sd * sdMarket;
    return ((r - free) * sdMarket ** 2) / cov;
  },
});

const added = figures({
  id: 'V35.rupees-that-skill-has-added',
  conceptId: 'c2',
  difficulty: 'medium',
  format: CRORE2,
  build(rng) {
    const { free, market } = markets(rng);
    const beta = rng.pick([0.8, 0.85, 0.9, 1.1, 1.15, 1.2, 1.25]);
    const fee = rng.int(8, 20) / 10;
    const extra = fee + rng.int(6, 28) / 10;
    const gross = roundTo(free + beta * (market - free) + extra, 1);
    const assets = rng.int(8, 60) * 50;
    const a = jensen(gross, free, beta, market);
    const answer = ((a - fee) / 100) * assets;
    if (answer <= 1) return null;
    return {
      text: `Before costs, ${pickFund(rng)} earned ${dec(gross, 1)}% in a year on average net assets of ₹ ${unitsText(assets, 0)} crore. Its beta is ${dec(beta)}, and its expense ratio ${dec(fee, 1)}%. The index made ${dec(market, 1)}%, Treasury bills ${dec(free, 1)}%. How much did the skill of the manager leave to the holders after costs?`,
      conventions: ['Measure skill by Jensen’s alpha, and reckon all rates on average net assets.'],
      hints: ['Alpha before costs, less costs, times the money at work.'],
      working: [
        { title: 'Alpha before costs', text: `${dec(gross, 1)} − [${dec(free, 1)} + ${dec(beta)} × ${dec(market - free, 1)}] = ${p2(a)}` },
        { title: 'After costs', text: `${dec(a)} − ${dec(fee, 1)} = ${p2(a - fee)}` },
        { title: 'In rupees', text: `${p2(a - fee)} × ${unitsText(assets, 0)} = ₹ ${unitsText(answer, 2)} crore` },
      ],
      explanation: `Of the alpha, the company kept ₹ ${unitsText((fee / 100) * assets, 2)} crore as costs. A manager can be skilled and still leave little to the holders.`,
      answer,
      errors: keyed(rng, [
        err((a / 100) * assets, 'Forgot the costs.', 'The holders get what is left after the expense ratio.'),
        err(((gross - market - fee) / 100) * assets, 'Compared with the index as it stands.', `With a beta of ${dec(beta)} the fund has another yardstick than the index.`),
        err(((gross - free - fee) / 100) * assets, 'Took the whole extra return for skill.', 'Most of it is pay for market risk, which an index fund brings as well.'),
        err((fee / 100) * assets, 'Gave the costs.', 'This sum goes to the company and its helpers.'),
        err(((gross - fee - beta * market) / 100) * assets, 'Took beta × index for the return to be expected.', 'Beta counts only for the return above the risk-free rate.'),
      ].filter((e) => e.value > 0), 2),
    };
  },
  check(q) {
    const [gross, fee, market, free] = percents(q) as [number, number, number, number];
    const beta = grab(q, /beta is ([\d.]+\d)/);
    const assets = at(amounts(q), 0);
    return (assets * (gross - fee) - assets * (free + beta * market - beta * free)) / 100;
  },
});

const hiddenBeta = figures({
  id: 'V35.beta-behind-alpha-and-treynor-ratio',
  conceptId: 'c2',
  difficulty: 'complex',
  format: BETA,
  build(rng) {
    const { free, market } = markets(rng);
    const beta = rng.int(60, 150) / 100;
    const t = roundTo(market - free + rng.int(12, 45) / 10, 1);
    const a = roundTo(beta * (t - (market - free)), 2);
    const answer = a / (t - (market - free));
    if (Math.abs(answer - 1) < 0.06) return null;
    return {
      text: `A report on ${pickFund(rng)} gives a Treynor ratio of ${dec(t, 1)} points and a Jensen’s alpha of ${dec(a)}%. The market made ${dec(market, 1)}%, and the risk-free rate is ${dec(free, 1)}%. The beta is missing. Which beta belongs to these figures?`,
      hints: ['Write both measures with the extra return of the fund. Which quantity do they share?', 'Alpha = beta × (Treynor ratio of the fund − that of the market).'],
      working: [
        { title: 'Extra return of the market', text: `${dec(market, 1)} − ${dec(free, 1)} = ${dec(market - free, 1)} points for a beta of 1` },
        { title: 'Lead for each unit of beta', text: `${dec(t, 1)} − ${dec(market - free, 1)} = ${dec(t - market + free, 1)} points` },
        { title: 'Beta', text: `${dec(a)} ÷ ${dec(t - market + free, 1)} = ${dec(answer)}` },
      ],
      explanation: 'So the Treynor ratio and alpha always agree whether a fund has beaten the market. Their ranking of several funds can differ, as alpha also grows with beta.',
      answer,
      errors: keyed(rng, [
        err(a / (market - free), 'Set alpha against the extra return of the market.', 'Alpha comes from the lead over it, not from the whole of it.'),
        err(t / (market - free), 'Set one Treynor ratio against the other.', 'This compares two rewards. It does not measure market risk.'),
        err((market - free) / t, 'Set the market against the fund.', 'This compares two rewards. It does not measure market risk.'),
        err(a / (t - free), 'Took the risk-free rate off the Treynor ratio.', 'The ratio is reckoned from the extra return, so the rate is out of it already.'),
        err((t - free) / (market - free), 'Read the Treynor ratio as a return.', 'It is the extra return for one unit of beta.'),
      ].filter((e) => e.value > 0), 2),
    };
  },
  check(q) {
    const t = grab(q, /ratio of ([\d.]+) points/);
    const [a, market, free] = percents(q) as [number, number, number];
    // Extra return x = beta × t, and x − beta × (market − free) = a.
    const x = a / (1 - (market - free) / t);
    return x / t;
  },
});

// ---------------------------------------------------------------- c3

const mSq = figures({
  id: 'V35.return-at-the-risk-of-the-market',
  conceptId: 'c3',
  difficulty: 'easy',
  format: PERCENT,
  build(rng) {
    const { free, market, sdMarket } = markets(rng);
    const sd = rng.int(12, 30);
    const r = roundTo(free + ((market - free) * sd) / sdMarket + rng.int(-25, 35) / 10, 1);
    if (Math.abs(sd - sdMarket) < 3 || r < free + 3) return null;
    const answer = mSquared(r, free, sd, sdMarket);
    return {
      text: `${pickFund(rng)} earned ${dec(r, 1)}% with a standard deviation of ${sd}%. The market has a standard deviation of ${sdMarket}%, and the risk-free rate is ${dec(free, 1)}%. What would a holder have earned who ${sd > sdMarket ? 'mixed the fund with Treasury bills down' : 'bought more of the fund with a loan at this rate, up'} to the risk of the market (M squared)?`,
      hints: ['Every point of risk keeps its reward. Only the number of points changes.'],
      working: [
        { title: 'Reward for a point of risk', text: `(${dec(r, 1)} − ${dec(free, 1)}) ÷ ${sd} = ${dec(sharpe(r, free, sd), 4)}` },
        { title: 'M squared', text: `${dec(free, 1)} + ${dec(sharpe(r, free, sd), 4)} × ${sdMarket} = ${p2(answer)}` },
      ],
      explanation: `The market made ${dec(market, 1)}% in this time. The two figures can now be set side by side, as both carry the same risk.`,
      answer,
      errors: keyed(rng, [
        err((r * sdMarket) / sd, 'Scaled the whole return.', 'The risk-free rate is not pay for risk, so it does not shrink or grow with it.'),
        err(((r - free) * sdMarket) / sd, 'Forgot to add the risk-free rate again.', 'The money still earns it.'),
        err(free + ((r - free) * sd) / sdMarket, 'Scaled the wrong way round.', `The risk moves from ${sd}% to ${sdMarket}%.`),
        err(r - (sd - sdMarket) * 0.5, 'Moved the return by half of the gap in risk.', 'The reward for a point of risk has to be worked out from the figures of the fund.'),
      ], 2),
    };
  },
  check(q) {
    const [r, sd, sdMarket, free] = percents(q) as [number, number, number, number];
    const part = sdMarket / sd;
    return part * r + (1 - part) * free;
  },
});

const mLead = signedFigures({
  id: 'V35.lead-over-the-market-at-equal-risk',
  conceptId: 'c3',
  difficulty: 'medium',
  format: SIGNED_PERCENT,
  build(rng) {
    const { free, market, sdMarket } = markets(rng);
    const sd = rng.int(11, 30);
    const r = roundTo(free + ((market - free) * sd) / sdMarket + rng.int(-40, 40) / 10, 1);
    const answer = mSquared(r, free, sd, sdMarket) - market;
    if (Math.abs(sd - sdMarket) < 3 || r < free + 2 || Math.abs(answer) < 0.4 || Math.abs(r - market) < 0.4) return null;
    return {
      text: `${pickFund(rng)} earned ${dec(r, 1)}% with a standard deviation of ${sd}%. The market made ${dec(market, 1)}% with ${sdMarket}%. The risk-free rate is ${dec(free, 1)}%, for deposits and for loans. How far was the fund ahead of the market (+) or behind it (−) once both carry the same total risk?`,
      conventions: ['Bring the fund to the risk of the market, and compare the two returns.'],
      hints: ['Compare the two Sharpe ratios first. The sign of the answer is then clear.'],
      working: [
        { title: 'Fund at the risk of the market', text: `${dec(free, 1)} + ${dec(r - free, 1)} × ${sdMarket} ÷ ${sd} = ${p2(answer + market)}` },
        { title: 'Lead', text: `${dec(answer + market)} − ${dec(market, 1)} = ${signedPct(answer)}` },
      ],
      explanation: `The plain comparison gives ${signedPct(r - market, 1)}. ${Math.sign(r - market) === Math.sign(answer) ? 'Its size changes once the risk is equal.' : 'Once the risk is equal, even the sign turns round.'}`,
      answer,
      errors: keyed(rng, [
        err(r - market, 'Compared the two returns as they are.', 'They were earned with different risks.'),
        err(r - (free + ((market - free) * sd) / sdMarket), 'Brought the market to the risk of the fund.', 'The lead is asked at the risk of the market. At the risk of the fund it has another size.'),
        err(-answer, 'Subtracted the wrong way round.', 'A plus means that the fund was ahead.'),
        err((r * sdMarket) / sd - market, 'Scaled the whole return.', 'The risk-free rate does not shrink or grow with the risk.'),
        err(free + ((r - free) * sd) / sdMarket - market, 'Scaled the wrong way round.', `The risk of the fund has to move from ${sd}% to ${sdMarket}%.`),
      ], 2),
    };
  },
  check(q) {
    const [r, sd, market, sdMarket, free] = percents(q) as [number, number, number, number, number];
    return ((r - free) / sd - (market - free) / sdMarket) * sdMarket;
  },
});

const mRupees = figures({
  id: 'V35.rupees-more-than-the-index-at-its-risk',
  conceptId: 'c3',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const { free, market, sdMarket } = markets(rng);
    const sd = sdMarket + rng.int(4, 12);
    const lead = rng.int(8, 32) / 10;
    const r = roundTo(free + ((market - free + lead) * sd) / sdMarket, 1);
    const sum = rng.int(4, 40) * 50_000;
    const part = sdMarket / sd;
    const mix = part * r + (1 - part) * free;
    const answer = (sum * (mix - market)) / 100;
    if (answer <= 0 || Math.abs((answer % 1) - 0.5) < 0.05) return null;
    return {
      text: `A trust had ${rupees(sum)} in an index fund for a year. The index made ${dec(market, 1)}% with a standard deviation of ${sdMarket}%. ${pickFund(rng)} made ${dec(r, 1)}% with ${sd}%, and Treasury bills made ${dec(free, 1)}%. How many rupees more would the trust have earned with a mix of this fund and bills that carries exactly the risk of the index?`,
      conventions: ['Bills have no risk. Do not round the parts of the mix.'],
      hints: [`Part in the fund = ${sdMarket} ÷ ${sd}.`],
      working: [
        { title: 'Part in the fund', text: `${sdMarket} ÷ ${sd} = ${p2(part * 100)}, the rest in bills` },
        { title: 'Return of the mix', text: `${dec(part * 100)}% × ${dec(r, 1)}% + ${dec((1 - part) * 100)}% × ${dec(free, 1)}% = ${p2(mix)}` },
        { title: 'More than the index', text: `${rupees(sum)} × (${dec(mix)}% − ${dec(market, 1)}%) = ${rupees(answer)}` },
      ],
      explanation: 'This is the lead by M squared, in rupees. The mix shows that nobody has to accept the high risk of the fund in order to use it.',
      answer: roundTo(answer, 0),
      errors: keyed(rng, [
        err((sum * (r - market)) / 100, 'Put all the money into the fund.', `The risk would then be ${sd}% and not ${sdMarket}%.`),
        err(answer / (1 + market / 100), 'Discounted the gain to the start of the year.', 'What the year has brought is asked for, as it stands at its end.'),
        err(part * answer, 'Counted the lead only on the part in the fund.', 'The lead of the mix is earned on the whole sum.'),
        err((sum * part * (r - market)) / 100, 'Counted the lead of the fund only.', 'The part in bills earns less than the index would have earned.'),
        err((sum * ((r * sdMarket) / sd - free)) / 100, 'Compared with the bills.', 'The question asks for the lead over the index.'),
        err((sum * (r - free - ((market - free) * sd) / sdMarket)) / 100, 'Measured the lead at the risk of the fund.', 'The mix has to carry the risk of the index, so the lead is smaller.'),
      ].filter((e) => e.value > 0), 2),
    };
  },
  check(q) {
    const sum = at(amounts(q), 0);
    const [market, sdMarket, r, sd, free] = percents(q) as [number, number, number, number, number];
    const inFund = (sum * sdMarket) / sd;
    return Math.round((inFund * r + (sum - inFund) * free - sum * market) / 100);
  },
});

// ---------------------------------------------------------------- c4

const mixedYears = (rng: Rng) => Array.from({ length: 5 }, () => rng.int(-14, 32));

const fallBelow = figures({
  id: 'V35.scatter-below-a-target',
  conceptId: 'c4',
  difficulty: 'medium',
  format: PERCENT,
  build(rng) {
    const xs = mixedYears(rng);
    const target = rng.int(5, 9);
    const short = xs.filter((x) => x < target);
    if (short.length < 2 || short.length > 3 || new Set(xs).size < 5 || short.some((x) => target - x < 2)) return null;
    const answer = downside(xs, target);
    const gaps = xs.map((x) => Math.max(0, target - x));
    return {
      text: `A trust needs ${target}% a year from ${pickFund(rng)}. Its returns in the last five years are in the table. What is the downside deviation against this target?`,
      tables: [{ head: ['Year', 'Return of the fund'], rows: xs.map((x, i) => [String(i + 1), signedPct(x, 0)]) }],
      conventions: ['Square the shortfalls below the target, and divide by the number of all years.'],
      hints: ['Years above the target count as nil. They still count as years.'],
      working: [
        { title: 'Shortfalls', text: `${gaps.join(', ')} points` },
        { title: 'Squares', text: `${gaps.filter((g) => g > 0).map((g) => `${g}²`).join(' + ')} = ${sumOf(gaps.map((g) => g * g))}` },
        { title: 'Downside deviation', text: `√(${sumOf(gaps.map((g) => g * g))} ÷ 5) = ${p2(answer)}` },
      ],
      explanation: 'A very good year adds to the standard deviation, but it harms nobody. Here only the years that missed the target count.',
      answer,
      errors: keyed(rng, [
        err(Math.sqrt(sumOf(gaps.map((g) => g * g)) / short.length), 'Divided by the years with a shortfall only.', 'All five years count. A fund that seldom falls short should look better.'),
        err(spread(xs), 'Took the standard deviation of all returns.', 'It also counts the good years as risk.'),
        err(sumOf(gaps) / 5, 'Took the average shortfall.', 'The shortfalls have to be squared first, so that deep ones weigh more.'),
        err(Math.sqrt(sumOf(xs.map((x) => Math.min(0, x) ** 2)) / 5), 'Counted only the years with a loss.', `The trust needs ${target}%. A small gain is a shortfall as well.`),
        err(Math.sqrt(sumOf(gaps.map((g) => g * g)) / 4), 'Divided by four.', 'The target is given and not worked out from the years, so all five count.'),
      ].filter((e) => e.value > 0), 2),
    };
  },
  check(q) {
    const target = at(percents(q), 0);
    let s = 0;
    for (const x of column(q, 1)) if (x < target) s += (target - x) * (target - x);
    return Math.sqrt(s / column(q, 1).length);
  },
});

const sortinoOf = figures({
  id: 'V35.sortino-ratio-from-five-years',
  conceptId: 'c4',
  difficulty: 'complex',
  format: RATIO,
  build(rng) {
    const xs = mixedYears(rng);
    const target = rng.int(5, 8);
    const free = target - rng.pick([1, 1.5, 2]);
    const short = xs.filter((x) => x < target);
    const m = meanOf(xs);
    if (short.length < 1 || short.length > 3 || new Set(xs).size < 5 || m < target + 2 || short.some((x) => target - x < 2)) return null;
    const answer = sortino(xs, target);
    const dd = downside(xs, target);
    return {
      text: `A family trust wants at least ${target}% a year. ${pickFund(rng)} had the returns in the table, and Treasury bills brought ${dec(free, 1)}%. What is the Sortino ratio of the fund for this trust?`,
      tables: [{ head: ['Year', 'Return of the fund'], rows: xs.map((x, i) => [String(i + 1), signedPct(x, 0)]) }],
      conventions: ['The minimum that the trust wants is the target, above and below the line. Divide the squared shortfalls by the number of all years.'],
      hints: ['Average less target stands above. What stands below?'],
      working: [
        { title: 'Average return', text: `${sumOf(xs)} ÷ 5 = ${p2(m)}` },
        { title: 'Downside deviation', text: `√(${sumOf(xs.map((x) => Math.min(0, x - target) ** 2))} ÷ 5) = ${p2(dd)}` },
        { title: 'Sortino ratio', text: `(${dec(m)} − ${target}) ÷ ${dec(dd)} = ${dec(answer, 3)}` },
      ],
      explanation: 'It is of use where returns are lopsided, as with options or after a jump upwards. Compare it only with other ratios that have the same target.',
      answer,
      errors: keyed(rng, [
        err((m - target) / spread(xs), 'Divided by the standard deviation.', 'That gives a kind of Sharpe ratio. The Sortino ratio counts the shortfalls only.'),
        err((m - free) / dd, 'Took off the rate on bills.', `The trust measures the fund against its own minimum of ${target}%.`),
        err((m - target) / Math.sqrt(sumOf(short.map((x) => (target - x) ** 2)) / short.length), 'Divided the squares by the weak years only.', 'All five years count.'),
        err(m / dd, 'Did not take the target off.', 'Only what lies above the minimum is a reward.'),
      ], 2),
    };
  },
  check(q) {
    const xs = column(q, 1);
    const target = at(percents(q), 0);
    const squares = xs.filter((x) => x < target).reduce((s, x) => s + (x - target) ** 2, 0);
    return (sumOf(xs) - target * xs.length) / Math.sqrt(squares * xs.length);
  },
});

export const ratioTemplates: Template[] = [oneYear, fromYears, fromParts, alpha, treynorOf, added, hiddenBeta, mSq, mLead, mRupees, fallBelow, sortinoOf].map((t) => twoMarks(t as Template));
