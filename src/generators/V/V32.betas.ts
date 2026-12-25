/** V32 figure templates on beta: from states and from past returns, the characteristic line, and a portfolio moved to a wanted beta. */
import type { Template } from '../api';
import { table } from '@/content/rich';
import { requiredReturn } from '@/engine/finance/riskReturn';
import { alphaFromIntercept, movedForBeta, soldForBeta } from '@/engine/investment/capm';
import { toDecimals } from '@/engine/math/round';
import {
  PERCENT, RATIO, RUPEES, add, at, bare, beside, computedTextTemplate, err, figureTemplate, gap, grab, keyed, neat, percents, pickListed, rate,
  rupees, tidy, twoMarks,
} from './V32.shared';

// ---------------------------------------------------------------- c5: beta from returns

const fromStates = figureTemplate({
  id: 'V32.beta-from-two-market-states',
  conceptId: 'c5',
  difficulty: 'easy',
  format: RATIO,
  build(rng) {
    const [x1, x2] = [rng.int(16, 28), rng.int(3, 9)];
    const b = rng.pick([0.4, 0.5, 0.6, 0.75, 0.8, 1.25, 1.4, 1.5, 1.6, 1.75, 2]);
    const base = rng.int(-6, 6);
    const [y1, y2] = [tidy(base + b * x1), tidy(base + b * x2)];
    if (!neat(y1, y2) || y2 <= 0 || base === 0) return null;
    return {
      text: `If the market returns ${x1}% next year, a share of ${pickListed(rng)} should return ${rate(y1)}. If the market returns only ${x2}%, the share should return ${rate(y2)}. What beta do these forecasts imply?`,
      conventions: ['Beta is the change in the return of the share for one point of change in the return of the market.'],
      hints: ['Compare the two states: by how much does each return change?'],
      working: [{ title: 'Beta', text: `(${rate(y1)} − ${rate(y2)}) ÷ (${x1}% − ${x2}%) = ${bare(y1 - y2)} ÷ ${x1 - x2} = ${toDecimals(b, 2)}` }],
      explanation: `The share moves by ${toDecimals(b, 2)} points for each point of the market. ${b > 1 ? 'It is an aggressive share.' : 'It is a defensive share.'}`,
      answer: b,
      errors: keyed(rng, [
        err(y1 / x1, 'Divided the two returns of the good state.', 'Beta is about changes. One state alone shows no change.'),
        err(y2 / x2, 'Divided the two returns of the weak state.', 'Beta is about changes. One state alone shows no change.'),
        err((y1 + y2) / (x1 + x2), 'Divided the average returns.', 'Averages show the level, not how strongly the share follows the market.'),
        err((x1 - x2) / (y1 - y2), 'Turned the ratio round.', 'The change of the share stands on top.'),
        err((y1 - y2) / 10, 'Left out the change of the market.', 'The change of the share has to be set against that of the market.'),
      ]),
    };
  },
  check(q) {
    const [x1, y1, x2, y2] = percents(q) as [number, number, number, number];
    return (y2 - y1) / (x2 - x1);
  },
});

const YEARS = 5;
/** Five yearly returns of the market and of a share that follows it with some movement of its own. */
function past(rng: Parameters<Parameters<typeof figureTemplate>[0]['build']>[0], betas: readonly number[]) {
  const market = Array.from({ length: YEARS }, () => rng.int(-6, 26));
  const b = rng.pick(betas);
  const share = market.map((x) => Math.round(2 + b * x + rng.int(-6, 6)));
  return { market, share };
}
const products = (xs: readonly number[], ys: readonly number[]) => add(xs.map((x, i) => x * at(ys, i)));

const fromSums = figureTemplate({
  id: 'V32.beta-from-the-sums-of-five-years',
  conceptId: 'c5',
  difficulty: 'medium',
  format: RATIO,
  build(rng) {
    const { market, share } = past(rng, [0.5, 0.7, 1.3, 1.5, 1.7]);
    const [sm, ss, sms, smm, sss] = [add(market), add(share), products(market, share), products(market, market), products(share, share)];
    const [cross, square, own] = [YEARS * sms - sm * ss, YEARS * smm - sm * sm, YEARS * sss - ss * ss];
    const answer = cross / square;
    if (sm < 25 || ss < 20 || sms <= 0 || square < 800 || answer < 0.35 || answer > 2.2) return null;
    const n = (x: number) => x.toLocaleString('en-IN');
    return {
      text: 'An analyst has added up the yearly returns, in percent, of a share and of the market. What is the beta of the share by the method of least squares?',
      tables: [table(['Sum', 'Figure'], [['Number of years', String(YEARS)], ['Returns of the market (M)', n(sm)], ['Returns of the share (S)', n(ss)], ['M × S for each year', n(sms)], ['M² for each year', n(smm)], ['S² for each year', n(sss)]])],
      conventions: ['Beta = (n × ΣMS − ΣM × ΣS) ÷ (n × ΣM² − (ΣM)²), where n is the number of years.'],
      hints: ['Work out the top and the bottom one after the other.'],
      working: [
        { title: 'Top', text: `${YEARS} × ${n(sms)} − ${n(sm)} × ${n(ss)} = ${n(cross)}` },
        { title: 'Bottom', text: `${YEARS} × ${n(smm)} − ${n(sm)}² = ${n(square)}` },
        { title: 'Beta', text: `${n(cross)} ÷ ${n(square)} = ${toDecimals(answer, 2)}` },
      ],
      explanation: `The line of best fit through the five points has a slope of ${toDecimals(answer, 2)}. It is the same figure as covariance ÷ variance of the market.`,
      answer,
      errors: keyed(rng, [
        err(sms / smm, 'Divided the two sums of products as they stand.', 'The averages have to be taken out first. That is what the second terms do.'),
        err(cross / own, 'Put the sums of the share at the bottom.', 'The market is the yardstick, so its squares form the divisor.'),
        err(ss / sm, 'Divided the returns of the share by those of the market.', 'That compares levels. Beta measures movement.'),
        err(cross / Math.sqrt(square * own), 'Worked out the correlation.', 'Beta divides by the figure of the market alone.'),
        err((sms - sm * ss / YEARS) / smm, 'Took the averages out of the top only.', 'The bottom needs its second term as well.'),
      ]),
    };
  },
  check(q) {
    const g = (l: string) => beside({ prompt: { text: '', tables: (q.prompt.tables ?? []).map((t) => ({ ...t, rows: t.rows.map((r) => r.map((c) => c.replace(/,/g, ''))) })) } }, l);
    const [n, m, s, ms, mm] = [g('Number of years'), g('Returns of the market (M)'), g('Returns of the share (S)'), g('M × S for each year'), g('M² for each year')] as [number, number, number, number, number];
    return (ms - (m * s) / n) / (mm - (m * m) / n);
  },
});

const hiddenAlpha = computedTextTemplate({
  id: 'V32.alpha-hidden-in-the-intercept',
  conceptId: 'c5',
  difficulty: 'complex',
  build(rng) {
    const [f, b] = [rng.pick([5, 6, 7, 8]), rng.pick([0.5, 0.6, 0.7, 0.8, 1.2, 1.3, 1.4, 1.5, 1.6])];
    const a = rng.pick([-3.5, -3, -2.5, -2, -1.5, -1, 1, 1.5, 2, 2.5, 3, 3.5]);
    const c = tidy(a + f * (1 - b));
    const slips = [a, c, c - f, c - f * b, c + f * (1 - b)].map((x) => tidy(x));
    if (Math.abs(c) < 0.4 || new Set(slips.map((x) => gap(x))).size < 5) return null;
    return {
      text: `Over the past years, the returns of a fund (S) and of the market (M) follow this line of best fit, in percent: S = ${c < 0 ? '−' : ''}${bare(Math.abs(c))} + ${b} × M. The line was drawn with **whole** returns, not with returns above the risk-free rate. The risk-free rate was ${f}% in every year. What was the alpha of the fund against the capital asset pricing model?`,
      conventions: ['Alpha is the average return less the return that the model called for, with the beta of this line.'],
      hints: ['What does the model give if the market returns nil? Write it as a line in M too.', 'Model: S = risk-free rate × (1 − beta) + beta × M.'],
      working: [
        { title: 'The model as a line in M', text: `S = ${f} × (1 − ${b}) + ${b} × M, so its intercept is ${bare(f * (1 - b))}` },
        { title: 'Alpha', text: `${bare(c)} − ${bare(f * (1 - b))} = ${gap(a)}` },
      ],
      explanation: `${gap(a)}. The intercept of a line through whole returns holds a part of the risk-free rate, ${f}% × (1 − beta). Only what is left over is the work of the fund, or luck.`,
      correct: gap(a),
      errors: [
        err(gap(at(slips, 1)), 'Took the intercept for alpha.', 'That is right only if both returns are measured above the risk-free rate.', true),
        err(gap(at(slips, 2)), 'Took the whole risk-free rate off.', 'With the market at nil, the model gives risk-free rate × (1 − beta), and not the full rate.'),
        err(gap(at(slips, 3)), 'Took off risk-free rate × beta.', 'Beta × market return already stands in the line. The risk-free rate counts with 1 − beta.'),
        err(gap(at(slips, 4)), 'Added the part of the risk-free rate.', 'It is in the intercept already and has to come off.'),
      ],
    };
  },
  check(q) {
    const m = /S = (−?)([\d.]+) \+ ([\d.]+) × M/.exec(q.prompt.text);
    const f = percents(q)[0] as number;
    return gap(alphaFromIntercept((m?.[1] ? -1 : 1) * Number(m?.[2]), f, Number(m?.[3])));
  },
});

// ---------------------------------------------------------------- c6: a portfolio moved to a wanted beta

const sellDown = figureTemplate({
  id: 'V32.shares-to-sell-for-a-lower-beta',
  conceptId: 'c6',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const value = rng.step(10, 90, 5) * 100_000;
    const b = rng.pick([1.2, 1.25, 1.3, 1.4, 1.5, 1.6, 1.75, 1.8]);
    const cut = rng.pick([0.1, 0.15, 0.2, 0.25, 0.3, 0.35, 0.4]);
    const target = tidy(b * (1 - cut));
    const answer = soldForBeta(value, b, target);
    if (Math.abs(target * 100 - Math.round(target * 100)) > 1e-9 || target < 0.8) return null;
    return {
      text: `${pickListed(rng)} holds shares worth ${rupees(value)}. The portfolio has a beta of ${b}. The board wants a beta of ${target}. It will sell the same part of every share and put the money into treasury bills. What value of shares has to be sold?`,
      conventions: ['Treasury bills have a beta of nil. Ignore dealing costs and tax.'],
      hints: ['What part of the money may stay in the shares?'],
      working: [
        { title: 'Part that stays in shares', text: `${target} ÷ ${b} = ${bare(target / b)}` },
        { title: 'Shares to sell', text: `${rupees(value)} × (1 − ${bare(target / b)}) = ${rupees(answer)}` },
      ],
      explanation: `The shares that are kept still have a beta of ${b}. With ${rupees(value - answer)} of them, the whole reaches ${bare(target / b)} × ${b} = ${target}.`,
      answer,
      // Three slips only, so that the rule that is often met is always on offer.
      errors: keyed(rng, [
        err(value * (b - target), 'Multiplied the value by the fall in beta.', `Each rupee sold takes away a beta of ${b} and not of 1. The product fits a hedge with index futures, where the shares stay.`),
        ...rng.shuffle([
          err(answer / b, 'Divided by the old beta twice.', 'The fall is divided by the old beta once. That gives the part to be sold.'),
          err(value - answer, 'Gave the shares that stay.', 'The question asks for what is sold.'),
          err(value * (b / target - 1), 'Divided the fall by the new beta.', 'The shares that are sold carry the old beta.'),
          err((value * (b - 1)) / b, 'Worked towards the beta of the market.', `The board wants ${target}, not 1.`),
          err(value * target * (1 - target / b), 'Multiplied by the new beta as well.', 'The two betas give the part that stays. No further factor is needed.'),
        ]).slice(0, 2),
      ]),
    };
  },
  check: (q) => {
    const [v, b, t] = [grab(q, /worth ₹ ([\d,]+)/), grab(q, /has a beta of (\d\.\d+)/), grab(q, /wants a beta of (\d(?:\.\d+)?)/)] as [number, number, number];
    return Math.round((v * b - v * t) / b);
  },
});

const swap = figureTemplate({
  id: 'V32.money-to-move-between-two-shares',
  conceptId: 'c6',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const value = rng.step(20, 90, 5) * 100_000;
    const [hot, cool] = [rng.pick([1.5, 1.6, 1.7, 1.8, 2]), rng.pick([0.4, 0.5, 0.6, 0.7, 0.8])];
    const b = rng.pick([1.1, 1.15, 1.2, 1.25, 1.3]);
    const target = tidy(b - rng.pick([0.05, 0.1, 0.15, 0.2, 0.25]));
    const answer = movedForBeta(value, b, target, hot, cool);
    if (Math.abs(answer / 1000 - Math.round(answer / 1000)) > 1e-9 || answer < 0.05 * value || answer > 0.35 * value || target === 1) return null;
    return {
      text: `A trust holds shares of many companies worth ${rupees(value)}. Their beta is ${b}. It wants to come down to ${target} and still stay fully in shares. It will sell some shares of Company P (beta ${toDecimals(hot, 1)}) and buy shares of Company Q (beta ${cool}) with the money. How much has to be moved from P to Q?`,
      conventions: ['The trust holds enough shares of P. Ignore dealing costs and tax.'],
      hints: ['By how much does each rupee that is moved lower “value × beta”?'],
      working: [
        { title: 'Fall in value × beta', text: `${rupees(value)} × (${b} − ${target}) = ${rupees(value * (b - target))}` },
        { title: 'Fall for each rupee moved', text: `${toDecimals(hot, 1)} − ${cool} = ${bare(hot - cool)}` },
        { title: 'To be moved', text: `${rupees(value * (b - target))} ÷ ${bare(hot - cool)} = ${rupees(answer)}` },
      ],
      explanation: `A rupee moved takes ${toDecimals(hot, 1)} out and brings ${cool} in. ${rupees(answer)} are enough.`,
      answer,
      errors: keyed(rng, [
        err(tidy((value * (b - target)) / hot), 'Forgot that Q has a beta too.', 'That would be right for a move into treasury bills.'),
        err(value * (b - target), 'Took the fall in value × beta for the sum to be moved.', 'Each rupee moved lowers it by the difference of the two betas.'),
        err(tidy(value * (1 - target / b)), 'Used the rule for selling a part of every share.', 'Here only P is sold, and the money goes into Q.'),
        err(tidy((value * (b - target)) / cool), 'Divided by the beta of Q.', 'What counts is the difference between P and Q.'),
        err(tidy((value * (b - target)) / (b - cool)), 'Used the beta of the portfolio for the shares sold.', 'The money comes out of P alone.'),
      ]),
    };
  },
  check: (q) => {
    const t = q.prompt.text;
    const v = grab(q, /worth ₹ ([\d,]+)/);
    const [b, target, hot, cool] = [/Their beta is ([\d.]+\d)/, /down to ([\d.]+\d) and/, /P \(beta ([\d.]+)\)/, /Q \(beta ([\d.]+)\)/].map((x) => Number(x.exec(t)?.[1])) as [number, number, number, number];
    return Math.round((v * b - v * target) / (hot - cool));
  },
});

const borrowed = figureTemplate({
  id: 'V32.borrowed-money-when-the-market-falls',
  conceptId: 'c6',
  difficulty: 'complex',
  format: PERCENT,
  build(rng) {
    const [f, own] = [rng.pick([5, 6, 7, 8]), rng.step(10, 40, 5)];
    const part = rng.pick([0.2, 0.25, 0.4, 0.5, 0.6]);
    const loan = tidy(own * part);
    const [b, fall] = [rng.pick([0.8, 0.9, 1.1, 1.2, 1.3, 1.4]), rng.int(6, 16)];
    const share = requiredReturn(f, b, -fall);
    const answer = tidy(-(share * (1 + part) - f * part));
    if (!Number.isInteger(loan) || share >= 0) return null;
    const who = rng.pick(['Meera', 'Farhan', 'Joseph', 'Lalita', 'Gurpreet', 'Nandini']);
    return {
      text: `${who} has ₹ ${own} lakh and borrows ₹ ${loan} lakh at the risk-free rate of ${f}% and puts all the money into a well-spread fund of shares with a beta of ${b}. In that year the market **falls** by ${fall}%, and the fund does just what its beta says. What does ${who} lose on the ₹ ${own} lakh, in percent?`,
      conventions: ['The return of the fund for the year is: risk-free rate + beta × (market return − risk-free rate). The interest is paid at the end of the year.'],
      hints: ['First the return of the fund in this year. The market return is below nil.', 'Then loss on all shares + interest, set against the own money.'],
      working: [
        { title: 'Return of the fund', text: `${f}% + ${b} × (−${fall}% − ${f}%) = ${rate(share)}` },
        { title: 'Loss on all the shares', text: `₹ ${own + loan} lakh × ${rate(-share)} = ₹ ${bare(-share * (own + loan) / 100)} lakh` },
        { title: 'Interest', text: `₹ ${loan} lakh × ${f}% = ₹ ${bare((loan * f) / 100)} lakh` },
        { title: 'On the own money', text: `₹ ${bare((answer * own) / 100)} lakh ÷ ₹ ${own} lakh = ${rate(answer)}` },
      ],
      explanation: `With the loan, the beta of the own money is ${bare(b * (1 + part))}. The same loan that adds to a gain adds to a loss, and the interest is due in any case.`,
      answer,
      errors: keyed(rng, [
        err(-share * (1 + part), 'Left out the interest on the loan.', 'It has to be paid in a bad year too.'),
        err(b * (fall + f) * (1 + part) + f * part, 'Left out the risk-free rate at the start of the rule.', 'The return is the risk-free rate + beta × the gap to it. The first part lowers the loss a little.'),
        err((-share + f) * (1 + part), 'Charged interest on all the money in the fund.', `Only ₹ ${loan} lakh are borrowed.`),
        err(-share, 'Gave the loss of the fund.', 'The loan makes the loss on the own money larger.'),
        err(b * fall, 'Multiplied the fall of the market by beta.', 'Beta applies to the gap between the market return and the risk-free rate, and here the loan counts too.'),
      ]),
    };
  },
  check: (q) => {
    const [own, loan, b] = [grab(q, /has ₹ (\d+) lakh/), grab(q, /borrows ₹ (\d+) lakh/), grab(q, /beta of (\d\.\d)/)] as [number, number, number];
    const [f, fall] = percents(q) as [number, number];
    return -(f + (b * (own + loan) * (-fall - f)) / own);
  },
});

export const betaTemplates: Template[] = [fromStates, fromSums, hiddenAlpha, sellDown, swap, borrowed].map((t) => twoMarks(t));
