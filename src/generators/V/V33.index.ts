/** V33 figure templates on the single index model: estimates, total risk in two parts, covariance from betas, and the best portfolio by a cut-off rate. */
import type { Template } from '../api';
import { bestByCutOff, estimatesByPairs, estimatesWithIndex, indexCovariance, portfolioInIndexModel, totalVariance, type Candidate } from '@/engine/investment/factorModels';
import { toDecimals } from '@/engine/math/round';
import {
  APART, COUNT, LETTERS, OWN_NOTE, PERCENT, RATIO, SQUARED, add, at, bare, columnOf, computedTextTemplate, err, figureTemplate, grab, keyed, linesTable,
  neat, percents, pickListed, rate, tidy, twoMarks,
} from './V33.shared';

const WHOLE = 'Take returns in percent, as 12 and not 0.12.';
const long = (x: number) => bare(x, 5);
const n0 = (x: number) => x.toLocaleString('en-IN');

const estimates = figureTemplate({
  id: 'V33.how-many-estimates',
  conceptId: 'c1',
  difficulty: 'easy',
  format: COUNT,
  build(rng) {
    const n = rng.pick([20, 25, 30, 40, 50, 60, 75, 80, 100, 120]);
    const index = rng.bool();
    const answer = index ? estimatesWithIndex(n) : estimatesByPairs(n);
    const pairs = (n * (n - 1)) / 2;
    return {
      text: index
        ? `An analyst wants to build portfolios from ${n} shares with the **single index model**. How many figures have to be estimated?`
        : `An analyst wants to build portfolios from ${n} shares **without** an index, with a covariance for each pair of shares. How many figures have to be estimated?`,
      conventions: [index ? 'For each share: alpha, beta and own variance. For the index: expected return and variance.' : 'For each share: expected return and variance. A covariance is the same in both directions and counts once.'],
      hints: [index ? 'Three figures for each share. And the index itself?' : 'How many pairs can be formed from the shares?'],
      working: index
        ? [{ title: 'Shares', text: `3 × ${n} = ${n0(3 * n)}` }, { title: 'With the two figures of the index', text: `${n0(3 * n)} + 2 = ${n0(answer)}` }]
        : [{ title: 'Pairs', text: `${n} × ${n - 1} ÷ 2 = ${n0(pairs)}` }, { title: 'With returns and variances', text: `${n0(pairs)} + 2 × ${n} = ${n0(answer)}` }],
      explanation: `${index ? `Without the index it would be ${n0(estimatesByPairs(n))}` : `With the single index model it would be only ${n0(estimatesWithIndex(n))}`}. This saving is the main reason for the model.`,
      answer,
      errors: keyed(rng, index
        ? [
          err(3 * n, 'Left out the index.', 'The model also needs the expected return and the variance of the index.'),
          err(answer + n, 'Counted the total variance of each share as well.', 'It follows from beta, own variance and the variance of the index.'),
          err(2 * n + 2, 'Counted alpha and beta only.', 'Each share also has an own variance.'),
          err(estimatesByPairs(n), 'Counted a covariance for each pair.', 'With the model, covariances follow from the betas.'),
        ]
        : [
          err(pairs, 'Counted the covariances only.', 'Each share also needs an expected return and a variance.'),
          err(n * n + n, 'Counted each covariance twice.', 'The covariance of A with B is that of B with A.'),
          err(answer + n, 'Counted the variance of each share twice.', 'The covariance of a share with itself is its variance, and it counts once.'),
          err(pairs + n, 'Left out one figure for each share.', 'Each share needs both an expected return and a variance.'),
          err(estimatesWithIndex(n), 'Used the count of the single index model.', 'Here no index is used.'),
        ]),
    };
  },
  check(q) {
    const n = grab(q, /from (\d+) shares/);
    return /without/.test(q.prompt.text) ? 2 * n + (n * (n - 1)) / 2 : 3 * n + 2;
  },
});

const totalRisk = figureTemplate({
  id: 'V33.total-risk-from-its-two-parts',
  conceptId: 'c2',
  difficulty: 'easy',
  format: PERCENT,
  build(rng) {
    const [b, sm] = [rng.pick([0.6, 0.7, 0.8, 0.9, 1.1, 1.2, 1.3, 1.4, 1.5]), rng.pick([12, 14, 15, 16, 18, 20])];
    const own = rng.int(8, 24);
    const answer = Math.sqrt(totalVariance(b, sm * sm, own * own));
    const market = tidy(b * sm);
    return {
      text: `In the single index model, a share of ${pickListed(rng)} has a beta of ${b}. The standard deviation of the index is ${sm}%, and that of the share’s own part (the residual) ${own}%. What is the standard deviation of the share?`,
      conventions: ['The own part is not related to the index.'],
      hints: ['Variances can be added here, standard deviations cannot.'],
      working: [
        { title: 'Market part of the variance', text: `${b}² × ${sm}² = ${bare(market * market)}` },
        { title: 'Own part', text: `${own}² = ${own * own}` },
        { title: 'Total', text: `√(${bare(market * market)} + ${own * own}) = √${bare(market * market + own * own)} = ${rate(answer)}` },
      ],
      explanation: `The two parts are ${rate(market)} and ${own}%. As they are not related, they add up as squares, to ${rate(answer)} and not to ${rate(market + own)}.`,
      answer,
      errors: keyed(rng, [
        err(market + own, 'Added the two standard deviations.', 'That would be right only if both parts always moved together.'),
        err(market, 'Took the market part alone.', 'The own part is a risk of the share too.'),
        err(Math.sqrt(b * sm * sm + own * own), 'Did not square beta.', 'In the variance, beta counts squared.'),
        err(Math.sqrt(sm * sm + own * own), 'Left out beta.', 'The index moves the share only with the strength of beta.'),
        err(Math.sqrt(Math.abs(market * market - own * own)), 'Took one part off the other.', 'Both parts add to the risk.'),
      ]),
    };
  },
  check(q) {
    const [sm, own] = percents(q) as [number, number];
    return Math.hypot(grab(q, /beta of (\d\.\d)/) * sm, own);
  },
});

const explained = figureTemplate({
  id: 'V33.part-that-the-index-explains',
  conceptId: 'c2',
  difficulty: 'medium',
  format: PERCENT,
  build(rng) {
    const [b, sm] = [rng.pick([0.5, 0.6, 0.8, 0.9, 1.1, 1.2, 1.4, 1.5]), rng.pick([10, 12, 15, 18, 20])];
    const own = rng.step(40, 400, 10);
    const market = tidy(b * b * sm * sm);
    const answer = (market / (market + own)) * 100;
    if (answer < 25 || answer > 85 || Math.abs(answer - 50) < 3) return null;
    return {
      text: `A share of ${pickListed(rng)} has a beta of ${b}. Its own variance is ${own} (in percent squared). The index has a standard deviation of ${sm}%. Which part of the variance of the share does the index explain?`,
      conventions: [OWN_NOTE],
      hints: ['Find the market part of the variance first.', 'Set it against the whole variance.'],
      working: [
        { title: 'Market part', text: `${b}² × ${sm}² = ${bare(market)}` },
        { title: 'Whole variance', text: `${bare(market)} + ${own} = ${bare(market + own)}` },
        { title: 'Part explained', text: `${bare(market)} ÷ ${bare(market + own)} = ${rate(answer)}` },
      ],
      explanation: `The index explains ${rate(answer)}. This part is the square of the correlation between share and index, also called the coefficient of determination.`,
      answer,
      errors: keyed(rng, [
        err(100 - answer, 'Gave the own part.', 'The question asks for the part that comes from the index.'),
        err(Math.sqrt(answer / 100) * 100, 'Gave the correlation.', 'The part explained is its square.'),
        err((b * sm * sm * 100) / (b * sm * sm + own), 'Did not square beta.', 'In the variance, beta counts squared.'),
        err((sm * sm * 100) / (sm * sm + own), 'Left out beta.', 'The market part is beta squared × variance of the index.'),
      ]),
    };
  },
  check(q) {
    const m = (grab(q, /beta of (\d\.\d)/) * (percents(q)[0] as number)) ** 2;
    return 100 - (100 * grab(q, /own variance is (\d+)/)) / (m + grab(q, /own variance is (\d+)/));
  },
});

const covariance = figureTemplate({
  id: 'V33.covariance-from-two-betas',
  conceptId: 'c3',
  difficulty: 'easy',
  format: { ...SQUARED, roundingNote: 'Figures in the options are rounded to one decimal place.' },
  build(rng) {
    const [b1, b2] = rng.shuffle([0.5, 0.6, 0.7, 0.8, 0.9, 1.1, 1.2, 1.3, 1.4, 1.5]).slice(0, 2) as [number, number];
    const sm = rng.pick([12, 14, 15, 16, 18, 20]);
    const answer = indexCovariance(b1, b2, sm * sm);
    return {
      text: `Share A has a beta of ${b1} and Share B a beta of ${b2}. The standard deviation of the index is ${sm}%. What is the covariance of the two shares in the single index model?`,
      conventions: [WHOLE, APART],
      hints: ['The only link between the two shares is the index.'],
      working: [{ title: 'Covariance', text: `${b1} × ${b2} × ${sm}² = ${bare(b1 * b2)} × ${sm * sm} = ${bare(answer)}` }],
      explanation: 'Both shares follow the index, each with the strength of its beta. Their own parts are not related, so they add nothing.',
      answer,
      errors: keyed(rng, [
        err(b1 * b2 * sm, 'Did not square the standard deviation.', 'A covariance needs the variance of the index.'),
        err((b1 + b2) * sm * sm, 'Added the betas.', 'The two strengths are multiplied.'),
        err(((b1 + b2) / 2) * sm * sm, 'Took the average of the betas.', 'The two strengths are multiplied.'),
        err((b1 * b2 * sm) ** 2, 'Squared the betas as well.', 'Squared betas belong to the variance of a single share.'),
        err(sm * sm, 'Took the variance of the index.', 'That is the covariance only if both betas are 1.'),
      ]),
    };
  },
  check: (q) => grab(q, /A has a beta of (\d\.\d)/) * grab(q, /B a beta of (\d\.\d)/) * (percents(q)[0] as number) ** 2,
});

const spreadOut = figureTemplate({
  id: 'V33.risk-after-spreading-over-many-shares',
  conceptId: 'c3',
  difficulty: 'medium',
  format: PERCENT,
  build(rng) {
    const [n, b] = [rng.pick([10, 16, 20, 25, 40, 50]), rng.pick([0.8, 0.9, 1, 1.1, 1.2])];
    const [sm, own] = [rng.pick([12, 14, 15, 16, 18]), rng.int(25, 45)];
    const market = tidy(b * b * sm * sm);
    const answer = Math.sqrt(market + (own * own) / n);
    return {
      text: `A portfolio holds equal amounts of ${n} shares. Each share has a beta of ${bare(b)} and an own part (residual) with a standard deviation of ${own}%. The standard deviation of the index is ${sm}%. What is the standard deviation of the portfolio in the single index model?`,
      conventions: [APART],
      hints: ['Which of the two parts of the variance becomes smaller?', `The own variance is divided by ${n}.`],
      working: [
        { title: 'Market part', text: `${bare(b)}² × ${sm}² = ${bare(market)}` },
        { title: 'Own part', text: `${own}² ÷ ${n} = ${bare((own * own) / n)}` },
        { title: 'Portfolio', text: `√(${bare(market)} + ${bare((own * own) / n)}) = ${rate(answer)}` },
      ],
      explanation: `The risk of one share is ${rate(Math.sqrt(market + own * own))}. Spreading shrinks the own part, but the market part of ${rate(b * sm)} is the floor.`,
      answer,
      errors: keyed(rng, [
        err(b * sm, 'Took the own part to be gone.', `With ${n} shares it is small, but not yet nil.`),
        err(Math.sqrt((market + own * own) / n), 'Divided the whole variance by the number of shares.', 'All shares follow the same index, so the market part does not shrink.'),
        err(Math.sqrt(market + own * own), 'Gave the risk of one share.', 'In the portfolio, the own parts cancel out in part.'),
        err(b * sm + own / n, 'Divided the standard deviation and added.', 'Work with variances: the own variance is divided by the number of shares.'),
        err(Math.sqrt(market + (own * own) / Math.sqrt(n)), 'Divided by the root of the number.', 'That belongs to a standard deviation. The variance is divided by the number itself.'),
      ]),
    };
  },
  check(q) {
    const [own, sm] = percents(q) as [number, number];
    const n = grab(q, /amounts of (\d+) shares/);
    return Math.hypot(grab(q, /a beta of (\d(?:\.\d)?) and/) * sm, own / Math.sqrt(n));
  },
});

const linked = figureTemplate({
  id: 'V33.correlation-of-two-shares-through-the-index',
  conceptId: 'c3',
  difficulty: 'complex',
  format: RATIO,
  build(rng) {
    const [r1, r2] = rng.shuffle([0.4, 0.5, 0.6, 0.7, 0.8, 0.9]).slice(0, 2) as [number, number];
    const sm = rng.pick([10, 12, 15, 16, 20]);
    const [b1, b2] = rng.shuffle([0.6, 0.8, 0.9, 1.2, 1.5, 1.8]).slice(0, 2) as [number, number];
    const [s1, s2] = [tidy((b1 * sm) / r1), tidy((b2 * sm) / r2)];
    if (!neat(s1, s2) || Math.max(s1, s2) > 45) return null;
    const answer = r1 * r2;
    return {
      text: `Share A has a beta of ${b1} and a standard deviation of ${rate(s1)}. Share B has a beta of ${b2} and a standard deviation of ${rate(s2)}. The standard deviation of the index is ${sm}%. What is the correlation between A and B in the single index model?`,
      conventions: [WHOLE, APART],
      hints: ['Covariance of the two shares: beta × beta × variance of the index.', 'Correlation = covariance ÷ (product of the two standard deviations).'],
      working: [
        { title: 'Covariance', text: `${b1} × ${b2} × ${sm}² = ${bare(b1 * b2 * sm * sm)}` },
        { title: 'Correlation', text: `${bare(b1 * b2 * sm * sm)} ÷ (${bare(s1)} × ${bare(s2)}) = ${toDecimals(answer, 2)}` },
      ],
      explanation: `The correlations with the index are ${b1} × ${sm} ÷ ${bare(s1)} = ${r1} and ${b2} × ${sm} ÷ ${bare(s2)} = ${r2}. In this model their product is the correlation of the two shares.`,
      answer,
      errors: keyed(rng, [
        err(r1, 'Gave the correlation of A with the index.', 'Both shares have a link with the index. The two links are multiplied.'),
        err((answer * Math.min(s1, s2)) / Math.max(s1, s2), 'Divided by the variance of the riskier share.', 'The covariance is divided by both standard deviations, one of each share.'),
        err(r1 * r1 * r2 * r2, 'Multiplied the parts explained by the index.', 'These are the squares of the two correlations.'),
        err((r1 + r2) / 2, 'Took the average of the two links.', 'The two links are multiplied.'),
        err(r2, 'Gave the correlation of B with the index.', 'Both shares have a link with the index. The two links are multiplied.'),
        err(Math.sqrt(r1 * r2), 'Took a root.', 'No root is needed: covariance ÷ product of the standard deviations.'),
      ]),
    };
  },
  check(q) {
    const [s1, s2, sm] = percents(q) as [number, number, number];
    return (grab(q, /A has a beta of (\d\.\d)/) * grab(q, /B has a beta of (\d\.\d)/) * sm * sm) / (s1 * s2);
  },
});

const three = figureTemplate({
  id: 'V33.risk-of-a-portfolio-of-three',
  conceptId: 'c3',
  difficulty: 'complex',
  format: PERCENT,
  build(rng) {
    const w = rng.shuffle(rng.pick([[0.5, 0.3, 0.2], [0.4, 0.4, 0.2], [0.6, 0.2, 0.2], [0.5, 0.25, 0.25], [0.4, 0.3, 0.3]]));
    const betas = rng.shuffle([0.6, 0.8, 0.9, 1, 1.2, 1.4, 1.5]).slice(0, 3);
    const owns = Array.from({ length: 3 }, () => rng.step(100, 600, 50));
    const sm = rng.pick([12, 14, 15, 16, 18]);
    const members = w.map((x, i) => ({ weight: x, beta: at(betas, i), own: at(owns, i) }));
    const r = portfolioInIndexModel(members, sm * sm);
    const answer = Math.sqrt(r.total);
    const mean = add(w.map((x, i) => x * at(owns, i)));
    return {
      text: `A portfolio holds ${w.map((x, i) => `${x * 100}% of Share ${LETTERS[i as 0]}`).join(', ').replace(/, ([^,]*)$/, ' and $1')}. The standard deviation of the index is ${sm}%. What is the standard deviation of the portfolio in the single index model?`,
      tables: [linesTable(members.map((m) => ({ beta: m.beta, own: m.own })))],
      conventions: [WHOLE, OWN_NOTE, APART],
      hints: ['The beta of the portfolio gives the market part.', 'In the own part, each weight counts squared.'],
      working: [
        { title: 'Beta', text: `${members.map((m) => `${m.weight} × ${m.beta}`).join(' + ')} = ${bare(r.beta)}` },
        { title: 'Market part', text: `${bare(r.beta)}² × ${sm}² = ${bare(r.market)}` },
        { title: 'Own part', text: `${members.map((m) => `${m.weight}² × ${m.own}`).join(' + ')} = ${bare(r.own)}` },
        { title: 'Standard deviation', text: `√(${bare(r.market)} + ${bare(r.own)}) = ${rate(answer)}` },
      ],
      explanation: `${rate(answer)}. The market part cannot be spread away. The own part is only ${bare(r.own, 1)}, against an average own variance of ${bare(mean, 1)}.`,
      answer,
      errors: keyed(rng, [
        err(Math.sqrt(r.market + mean), 'Weighed the own variances without squaring the weights.', 'In a variance, each weight counts squared.'),
        err(Math.sqrt(r.market), 'Left out the own part.', 'Three shares are too few to spread it away.'),
        err(Math.sqrt(add(members.map((m) => m.weight ** 2 * (m.beta ** 2 * sm * sm + m.own)))), 'Left out the covariances.', 'The shares are linked through the index. The beta of the portfolio takes care of this.'),
        err(Math.sqrt(r.beta * sm * sm + r.own), 'Did not square the beta of the portfolio.', 'In the variance, beta counts squared.'),
        err(add(members.map((m) => m.weight * Math.sqrt(m.beta ** 2 * sm * sm + m.own))), 'Took the average of the three standard deviations.', 'The own parts cancel out in part, so the risk is lower than this average.'),
      ]),
    };
  },
  check(q) {
    const p = percents(q);
    const [w, sm, b, o] = [p.slice(0, 3).map((x) => x / 100), p[3] as number, columnOf(q, 'Beta'), columnOf(q, 'Own variance')];
    let v = 0;
    w.forEach((x, i) => w.forEach((y, j) => { v += x * y * (at(b, i) * at(b, j) * sm * sm + (i === j ? at(o, i) : 0)); }));
    return Math.sqrt(v);
  },
});

// ---------------------------------------------------------------- c4: the best portfolio by a cut-off rate

const firstInRank = computedTextTemplate({
  id: 'V33.first-in-the-ranking',
  conceptId: 'c4',
  difficulty: 'medium',
  build(rng) {
    const f = rng.pick([5, 6, 7]);
    const xs = Array.from({ length: 4 }, () => ({ beta: rng.pick([0.5, 0.6, 0.8, 1, 1.2, 1.4, 1.5, 1.6, 1.8, 2]), ret: rng.int(f + 3, f + 14), own: rng.step(80, 600, 20) }));
    const best = (k: (x: (typeof xs)[0]) => number) => {
      const s = xs.map(k);
      const top = Math.max(...s);
      return s.filter((v) => v > top - Math.abs(top) * 0.02).length === 1 ? s.indexOf(top) : -1;
    };
    const right = best((x) => (x.ret - f) / x.beta);
    const [high, plain, own, low] = [best((x) => x.ret), best((x) => x.ret / x.beta), best((x) => (x.ret - f) / x.own), best((x) => -x.beta)];
    if ([right, high, own].some((i) => i < 0) || new Set(xs.map((x) => x.beta)).size < 4 || right === high) return null;
    const why = (i: number): [string, string] => {
      const ratio = `Its excess return for one point of beta is only ${toDecimals((at(xs.map((x) => x.ret), i) - f) / at(xs.map((x) => x.beta), i), 2)}.`;
      if (i === high) return ['Took the share with the highest return.', ratio];
      if (i === plain) return ['Divided the whole return by beta.', `The risk-free rate comes off first. ${ratio}`];
      if (i === own) return ['Set the excess return against the own variance.', `The own variance decides later, on the weight. ${ratio}`];
      return i === low ? ['Took the share with the lowest beta.', ratio] : ['Did not compare all four ratios.', ratio];
    };
    return {
      text: `Shares are to be ranked for the best portfolio in the single index model, before the cut-off rate is worked out. The risk-free rate is ${f}%. Which share comes first?`,
      tables: [linesTable(xs)],
      conventions: [OWN_NOTE, 'Shares are not sold short.'],
      hints: ['What is a share paid for each point of the risk that cannot be spread away?'],
      working: xs.map((x, i) => ({ title: `Share ${LETTERS[i as 0]}`, text: `(${x.ret} − ${f}) ÷ ${x.beta} = ${toDecimals((x.ret - f) / x.beta, 2)}` })),
      explanation: `Share ${LETTERS[right as 0]} earns the most above the risk-free rate for each point of beta. The own variance plays no part in the ranking. It decides how much of a share is bought.`,
      correct: `Share ${LETTERS[right as 0]}`,
      errors: [0, 1, 2, 3].filter((i) => i !== right).map((i) => err(`Share ${LETTERS[i as 0]}`, ...why(i), i === high || undefined)),
    };
  },
  check(q) {
    const [r, b, f] = [columnOf(q, 'Expected return'), columnOf(q, 'Beta'), percents(q)[0] as number];
    const s = r.map((x, i) => (x - f) / at(b, i));
    return `Share ${LETTERS[s.indexOf(Math.max(...s)) as 0]}`;
  },
});

/** Three shares of which the third does not enter, all in simple figures. */
type Trio = { f: number; vm: number; xs: Candidate[]; best: ReturnType<typeof bestByCutOff> };
function trio(rng: Parameters<Parameters<typeof figureTemplate>[0]['build']>[0], tries = 6): Trio | null {
  if (tries === 0) return null;
  const [f, vm] = [rng.pick([5, 6, 7]), rng.pick([100, 150, 200, 225])];
  const xs = Array.from({ length: 3 }, () => {
    const beta = rng.pick([0.5, 0.8, 1, 1.2, 1.5, 2]);
    return { beta, excess: tidy(beta * rng.pick([3, 4, 5, 6, 7, 8, 9, 10, 11, 12])), own: rng.pick([20, 25, 40, 50, 80, 100, 125, 160, 200]) };
  });
  const ratios = xs.map((x) => x.excess / x.beta).sort((a, b) => b - a) as [number, number, number];
  if (xs.some((x) => x.excess > 16 || x.excess < 3) || ratios[0] - ratios[1] < 0.9 || ratios[1] - ratios[2] < 0.9) return trio(rng, tries - 1);
  const best = bestByCutOff(xs, vm);
  return best.taken === 2 ? { f, vm, xs, best } : trio(rng, tries - 1);
}

const cutOff = figureTemplate({
  id: 'V33.cut-off-rate',
  conceptId: 'c4',
  difficulty: 'complex',
  format: RATIO,
  build(rng) {
    const t = trio(rng);
    if (!t) return null;
    const { f, vm, xs, best } = t;
    const [one, two, last] = best.ranked as [(typeof best.ranked)[0], (typeof best.ranked)[0], (typeof best.ranked)[0]];
    const name = (r: typeof one) => LETTERS[r.index as 0];
    const rewards = one.reward + two.reward;
    const loads = one.load + two.load;
    if (two.ratio - best.cutOff < 0.2 || best.cutOff - last.ratio < 0.2) return null;
    return {
      text: `Find the best portfolio from three shares in the single index model. The risk-free rate is ${f}%, and the variance of the index is ${vm} (in percent squared). What is the cut-off rate?`,
      tables: [linesTable(xs.map((x) => ({ ret: tidy(f + x.excess), beta: x.beta, own: x.own })))],
      conventions: [
        OWN_NOTE,
        'Rank by excess return ÷ beta. After each share: C = variance of index × sum of (excess return × beta ÷ own variance) ÷ [1 + variance of index × sum of (beta² ÷ own variance)].',
        'Shares are not sold short.',
      ],
      hints: ['A share stays in while its ratio is above the C that includes it.', 'The cut-off rate is the C of the last share that stays in.'],
      working: [
        ...best.ranked.map((r) => ({ title: `Share ${name(r)}`, text: `Ratio ${bare(r.ratio)}; excess return × beta ÷ own variance = ${long(r.reward)}; beta² ÷ own variance = ${long(r.load)}; C = ${toDecimals(r.cut, 2)}, so it ${r.ratio > r.cut ? 'stays in' : 'stays out'}` })),
        { title: 'Cut-off rate', text: `C after Share ${name(two)}: ${vm} × ${long(rewards)} ÷ (1 + ${vm} × ${long(loads)}) = ${toDecimals(best.cutOff, 2)}` },
      ],
      explanation: `Shares ${name(one)} and ${name(two)} enter, as their ratios lie above ${toDecimals(best.cutOff, 2)}. Share ${name(last)} has a ratio of only ${bare(last.ratio)} and stays out.`,
      answer: best.cutOff,
      errors: keyed(rng, [
        err(last.cut, 'Went through the whole list.', `Share ${name(last)} earns less than the rate it would bring about, so it does not enter.`),
        err(rewards / loads, 'Left out the 1 below the line.', 'Without it the rate comes out too high.'),
        err(one.cut, 'Stopped after the first share.', `Share ${name(two)} still has a ratio above the rate that includes it.`),
        err((one.ratio + two.ratio) / 2, 'Took the average of the ratios.', 'Shares with a small own variance count more, and the 1 below the line lowers the rate.'),
        err(last.ratio, 'Took the ratio of the first share that stays out.', 'The cut-off rate comes from the shares that enter.'),
      ]),
    };
  },
  check(q) {
    const [f, vm] = [percents(q)[0] as number, grab(q, /index is (\d+) \(/)];
    const [r, b, o] = [columnOf(q, 'Expected return'), columnOf(q, 'Beta'), columnOf(q, 'Own variance')];
    // The rate is the highest C along the ranking.
    const order = r.map((x, i) => ({ q: (x - f) / at(b, i), i })).sort((x, y) => y.q - x.q);
    let [a, l, top] = [0, 0, 0];
    for (const { i } of order) {
      a += ((at(r, i) - f) * at(b, i)) / at(o, i);
      l += at(b, i) ** 2 / at(o, i);
      top = Math.max(top, (vm * a) / (1 + vm * l));
    }
    return top;
  },
});

const bestWeights = figureTemplate({
  id: 'V33.share-of-money-in-the-best-portfolio',
  conceptId: 'c4',
  difficulty: 'complex',
  format: PERCENT,
  build(rng) {
    const t = trio(rng);
    if (!t) return null;
    const { f, xs, best } = t;
    const c = Number(toDecimals(best.cutOff, 2));
    const z = xs.map((x) => (x.beta / x.own) * (x.excess / x.beta - c));
    const inside = [0, 1, 2].filter((i) => at(z, i) > 0);
    const ask = rng.pick(inside);
    const mate = inside.find((i) => i !== ask) as number;
    const out = [0, 1, 2].find((i) => !inside.includes(i)) as number;
    const part = (v: readonly number[]) => (at(v, ask) / (at(v, ask) + at(v, mate))) * 100;
    const answer = part(z);
    if (inside.length !== 2 || Math.min(at(z, ask), at(z, mate)) < 0.01 || answer < 12 || answer > 88) return null;
    const L = (i: number) => LETTERS[i as 0];
    return {
      text: `In the single index model, the cut-off rate for these three shares is ${toDecimals(c, 2)} points. The risk-free rate is ${f}%. What part of the money goes into Share ${L(ask)} in the best portfolio?`,
      tables: [linesTable(xs.map((x) => ({ ret: tidy(f + x.excess), beta: x.beta, own: x.own })))],
      conventions: [OWN_NOTE, 'For a share that enters: Z = beta ÷ own variance × (excess return ÷ beta − cut-off rate). Its part of the money is Z ÷ sum of all Z.', 'Shares are not sold short.'],
      hints: ['Which shares have a ratio above the cut-off rate?', 'Find Z for these shares only.'],
      working: [
        { title: 'Ratios', text: xs.map((x, i) => `${L(i)}: ${bare(x.excess)} ÷ ${x.beta} = ${bare(x.excess / x.beta)}`).join('; ') },
        ...[ask, mate].sort((x, y) => x - y).map((i) => ({ title: `Z of Share ${L(i)}`, text: `${at(xs.map((x) => x.beta), i)} ÷ ${at(xs.map((x) => x.own), i)} × (${bare(at(xs.map((x) => x.excess / x.beta), i))} − ${toDecimals(c, 2)}) = ${toDecimals(at(z, i), 4)}` })),
        { title: `Part of Share ${L(ask)}`, text: `${toDecimals(at(z, ask), 4)} ÷ ${toDecimals(at(z, ask) + at(z, mate), 4)} = ${rate(answer)}` },
      ],
      explanation: `Share ${L(out)} has a ratio below the cut-off rate and gets nothing. Between the other two, a high ratio and a small own variance bring a larger part.`,
      answer,
      errors: keyed(rng, [
        err(part(xs.map((x) => x.excess / x.beta - c)), 'Left out beta ÷ own variance.', 'A share with little own risk gets more money.'),
        err(100 - answer, `Gave the part of Share ${L(mate)}.`, `The question asks for Share ${L(ask)}.`),
        err(part(xs.map((x) => x.excess / x.beta)), 'Divided the money by the ratios.', 'Only what lies above the cut-off rate counts, times beta ÷ own variance.'),
        err(part(xs.map((x) => x.beta / x.own)), 'Used beta ÷ own variance alone.', 'It is multiplied by the ratio less the cut-off rate.'),
        err(50, 'Gave both shares the same money.', 'The rule weighs the shares by Z.'),
      ]),
    };
  },
  check(q) {
    const [f, c] = [percents(q)[0] as number, grab(q, /shares is ([\d.]+) points/)];
    const [r, b, o] = [columnOf(q, 'Expected return'), columnOf(q, 'Beta'), columnOf(q, 'Own variance')];
    const z = r.map((x, i) => Math.max(0, (x - f - c * at(b, i)) / at(o, i)));
    const ask = LETTERS.indexOf(/into Share ([A-C])/.exec(q.prompt.text)?.[1] as 'A');
    return (100 * at(z, ask)) / add(z);
  },
});

export const indexTemplates: Template[] = [estimates, totalRisk, explained, covariance, spreadOut, linked, three, firstInRank, cutOff, bestWeights].map((t) => twoMarks(t));
