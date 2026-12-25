/** V28.d1: a full question on three shares: the matrix, what each adds, an exchange that looks safe but is not, market risk and own risk, and advice. */
import { table } from '@/content/rich';
import { correlationMatrix, covarianceMatrix, partsOfVariance, portfolioReturn, portfolioVariance, possible } from '@/engine/investment/portfolio';
import type { Rng } from '@/generators/rng';
import { wholeQuestion } from '../desk';
import type { DeskSheet } from '../types';
import { agrees, answerTextOf, at, bare, cells, grab, patient, percent, pickShares, pickTrust, plain, rate, rootOf, sq, squareCheck, step, unitsFor, whole } from './V28.kit';

const WEIGHTS = [[0.4, 0.4, 0.2], [0.5, 0.3, 0.2], [0.4, 0.2, 0.4], [0.5, 0.25, 0.25], [0.3, 0.3, 0.4], [0.6, 0.2, 0.2]] as const;
const MEANS = [8, 9, 10, 11, 12, 13, 14] as const;

function build(rng: Rng): DeskSheet | null {
  const w = rng.pick(WEIGHTS);
  // The last figure of each list belongs to the share that is offered in place of the third.
  const sd = [rng.pick([10, 12, 15, 16, 20]), rng.pick([15, 20, 24, 25]), rng.pick([30, 35, 40]), rng.pick([20, 24, 25, 28])];
  const r = [rng.pick([0.4, 0.5, 0.6]), rng.pick([-0.2, -0.1, 0, 0.1, 0.2]), rng.pick([-0.3, -0.2, 0, 0.1])];
  const rNew = [rng.pick([0.6, 0.7, 0.8]), rng.pick([0.6, 0.7, 0.8])];
  // Most draws do not give whole figures, so the quick test comes first.
  const [s0, s1, s2, s3] = [w[0] * at(sd, 0), w[1] * at(sd, 1), w[2] * at(sd, 2), w[2] * at(sd, 3)];
  const pair = [s0 * s1 * at(r, 0), s0 * s2 * at(r, 1), s1 * s2 * at(r, 2), s0 * s3 * at(rNew, 0), s1 * s3 * at(rNew, 1)];
  const rough = s0 * s0 + s1 * s1 + 2 * at(pair, 0);
  if (!whole(rough + s2 * s2 + 2 * (at(pair, 1) + at(pair, 2)), rough + s3 * s3 + 2 * (at(pair, 3) + at(pair, 4))) || !whole(s0 * s0 + at(pair, 0) + at(pair, 1), s1 * s1 + at(pair, 0) + at(pair, 2))) return null;
  const trust = pickTrust(rng);
  const names = pickShares(rng, 4);
  const [a, b, c, d] = names as [string, string, string, string];
  const e = [rng.pick(MEANS), rng.pick(MEANS), rng.pick(MEANS) + 4];
  const old = covarianceMatrix(sd.slice(0, 3), correlationMatrix(3, r));
  const fresh = covarianceMatrix([at(sd, 0), at(sd, 1), at(sd, 3)], correlationMatrix(3, [at(r, 0), ...rNew]));
  const v = portfolioVariance(w, old);
  const vNew = portfolioVariance(w, fresh);
  const parts = partsOfVariance(w, old);
  const market = rng.pick([10, 12, 15, 16, 20]);
  const beta = [rng.pick([0.4, 0.5, 0.6, 0.7]), rng.pick([0.7, 0.8, 0.9, 1, 1.1]), rng.pick([0.2, 0.3, 0.4, 0.5])];
  const beta1 = portfolioReturn(w, beta);
  const pull = (beta1 * market) ** 2;
  const top = parts.indexOf(Math.max(...parts));
  if (!possible(old) || !possible(fresh) || !whole(v, vNew, pull, ...parts, ...old.flat(), ...fresh.flat()) || Math.min(...parts) < 1) return null;
  if (vNew < v + 10 || pull > 0.85 * v || pull < 0.25 * v || new Set(sd).size < 4 || new Set(parts).size < 3 || at(parts, top) / v < at(w, top) + 0.05) return null;
  if (beta.some((x, i) => (x * market) ** 2 > 0.8 * at(sd, i) ** 2)) return null;
  // The market is a fourth security: its betas have to agree with the three correlations.
  if (!possible([...old.map((row, i) => [...row, at(beta, i) * market ** 2]), [...beta.map((x) => x * market ** 2), market ** 2]])) return null;
  const joint = [2 * w[0] * w[1] * at(at(old, 0), 1), 2 * w[0] * w[2] * at(at(old, 0), 2), 2 * w[1] * w[2] * at(at(old, 1), 2)];
  const jointNew = [at(joint, 0), 2 * w[0] * w[2] * at(at(fresh, 0), 2), 2 * w[1] * w[2] * at(at(fresh, 1), 2)];
  const add = (xs: readonly number[]) => xs.map((x) => bare(x)).join(' + ');
  const square = (i: number, s: number) => (at(w, i) * s) ** 2;
  const three = [square(0, at(sd, 0)), square(1, at(sd, 1)), square(2, at(sd, 2))];
  const threeNew = [at(three, 0), at(three, 1), square(2, at(sd, 3))];
  const share = (x: number) => rate((x / v) * 100, 0);
  const own = v - pull;
  const [x, y, z] = [a, b, c];
  return {
    prompt: {
      text: `The ${trust} holds three shares. An adviser suggests selling all shares of ${c} and buying ${d} for the same money. The reason given: “${d} has a standard deviation of only ${at(sd, 3)}%, against ${at(sd, 2)}% for ${c}. So the risk must fall.” The correlation of ${d} is ${at(rNew, 0)} with ${a} and ${at(rNew, 1)} with ${b}. Both shares promise the same return. The market has a standard deviation of ${market}%.\n\n(a) Set out the variances and covariances of the present three shares. Find the expected return of the portfolio.\n(b) Find the variance and the standard deviation of the return of the portfolio.\n(c) How much of the variance does each holding bring?\n(d) What would the variance be after the exchange?\n(e) Split the variance of the present portfolio into market risk and own risk.\n(f) Advise the trust on the exchange, and on what else it could do about its risk.`,
      tables: [
        table(['Share', 'Weight', 'Expected return', 'Standard deviation', 'Beta'], [x, y, z].map((n, i) => [n, percent(at(w, i)), `${at(e, i)}%`, `${at(sd, i)}%`, plain(at(beta, i))])),
        table(['Pair', 'Correlation'], [[`${a} and ${b}`, plain(at(r, 0))], [`${a} and ${c}`, plain(at(r, 1))], [`${b} and ${c}`, plain(at(r, 2))]]),
      ],
    },
    conventions: ['Take returns in percent, as 12 and not 0.12. Variances and covariances are then in percent squared.', 'A holding brings its weight × its covariance with the portfolio.', 'Ignore tax and dealing costs.'],
    checkpoints: [
      squareCheck('v', 'Variance of the present portfolio', v, 'Three squares, and each of the three pairs twice.'),
      squareCheck('top', `Part of the variance from ${at(names, top)}`, at(parts, top), 'Go along the row of this share and multiply each cell by both weights.'),
      squareCheck('fresh', 'Variance after the exchange', vNew, 'Two pairs and one square change. The pair of the two shares that stay does not.'),
      squareCheck('rise', 'Rise of the variance through the exchange', vNew - v, 'Compare the two variances.', (o) => (o.fresh ?? 0) - (o.v ?? 0)),
      squareCheck('market', 'Market part of the variance', pull, 'Find the beta of the portfolio first. Square it.'),
      squareCheck('own', 'Own part of the variance', own, 'What the market does not explain.', (o) => (o.v ?? 0) - (o.market ?? 0)),
    ],
    answer: [
      {
        text: `**(a) Matrix and return**\nCovariance = correlation × both standard deviations. For ${b} and ${c}: ${bare(at(r, 2))} × ${at(sd, 1)} × ${at(sd, 2)} = ${sq(at(at(old, 1), 2))}.`,
        tables: [table(['Percent squared', a, b, c], old.map((m, i) => [at(names, i), ...m.map((q) => sq(q))]))],
      },
      { text: `Expected return: ${w.map((q, i) => `${q} × ${at(e, i)}`).join(' + ')} = **${rate(portfolioReturn(w, e))}**.` },
      { text: `**(b) Risk of the portfolio**\n- Squares (weight × risk)²: ${add(three)} = ${sq(at(three, 0) + at(three, 1) + at(three, 2))}\n- Pairs, each 2 × both weights × covariance: ${add(joint)} = ${sq(at(joint, 0) + at(joint, 1) + at(joint, 2))}\n- Variance: **${sq(v)}**. Standard deviation: √${sq(v)} = **${rootOf(v)}**` },
      {
        text: '**(c) Part of each holding**',
        tables: [table(['Holding', 'Weight', 'Covariance with the portfolio', 'Part of the variance', 'In %'], [
          ...[0, 1, 2].map((i) => [at(names, i), percent(at(w, i)), sq(at(parts, i) / at(w, i)), sq(at(parts, i)), share(at(parts, i))]),
          ['**Portfolio**', '100%', '—', `**${sq(v)}**`, '100%'],
        ])],
      },
      { text: `**(d) After the exchange**\n- Squares: ${add(threeNew)} = ${sq(at(threeNew, 0) + at(threeNew, 1) + at(threeNew, 2))}\n- Pairs: ${add(jointNew)} = ${sq(at(jointNew, 0) + at(jointNew, 1) + at(jointNew, 2))}\n- Variance: **${sq(vNew)}**, or ${rootOf(vNew)} as a standard deviation. It is **${sq(vNew - v)}** higher than now.` },
      { text: `**(e) Market risk and own risk**\n- Beta of the portfolio: ${w.map((q, i) => `${q} × ${at(beta, i)}`).join(' + ')} = ${plain(beta1)}\n- Market part: (${plain(beta1)} × ${market})² = **${sq(pull)}**, that is ${share(pull)}\n- Own part: ${sq(v)} − ${sq(pull)} = **${sq(own)}**, that is ${share(own)}` },
      {
        text: [
          '**(f) Advice**',
          `**Keep ${c}.** The adviser looked at the risk of each share alone. ${d} swings less, but at the same time as the other two. The gain on the smaller square is lost on the pairs, and the variance rises from ${sq(v)} to ${sq(vNew)} without any more return.`,
          `If the trust wants less risk, it should first look at the size of its holding of ${at(names, top)}, which brings ${share(at(parts, top))} of the variance with ${percent(at(w, top))} of the money. Two ways are open. The own part, ${share(own)}, can be lowered with more shares of other trades. The market part can only be lowered with a lower beta, for example through treasury bills, and this costs expected return.`,
          'All of this rests on correlations of the past. They may change, and in a crisis they tend to rise.',
        ].join('\n'),
      },
    ],
    guide: [
      step(1, 'Covariances with their signs, and the expected return by weight'),
      step(1, `Variance of ${sq(v)}, with every pair counted twice, and its root`),
      step(1, 'Three parts, each a row of the matrix with its weights, that add up to the variance'),
      step(1, `Variance of ${sq(vNew)} after the exchange`),
      step(1, `Beta squared × variance of the market: ${sq(pull)}`),
      step(0.5, `Own part of ${sq(own)}, found by subtracting variances`),
      step(1, `Clear advice to keep ${c}, with the correlations as the reason`),
      step(0.5, 'One more way to lower the risk, or a limit of the figures'),
    ],
    watch: [
      'A low risk of a share by itself says little. Its ties to the other shares decide.',
      'Each pair stands in two cells of the matrix.',
      'Own risk is found from variances. Never subtract standard deviations.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const [w, sd, b] = [cells(s, 1).map((x) => x / 100), cells(s, 3), cells(s, 4)];
  const r = cells(s, 1, 1);
  const [sNew, m] = [grab(s, /deviation of only (\d+)%/), grab(s, /market has a standard deviation of (\d+)%/)];
  const [r1, r2] = [grab(s, /is (0\.\d+) with/), grab(s, /and (0\.\d+) with/)];
  const [x, y, z] = w.map((q, i) => q * at(sd, i)) as [number, number, number];
  const n = at(w, 2) * sNew;
  // Pairs first, then the third share: another way through the matrix.
  const two = x * x + y * y + 2 * x * y * at(r, 0);
  const v = two + z * z + 2 * z * (x * at(r, 1) + y * at(r, 2));
  const fresh = two + n * n + 2 * n * (x * r1 + y * r2);
  const parts = [x * (x + y * at(r, 0) + z * at(r, 1)), y * (y + x * at(r, 0) + z * at(r, 2)), z * (z + x * at(r, 1) + y * at(r, 2))];
  const pull = (w.reduce((t, q, i) => t + q * at(b, i), 0) * m) ** 2;
  return fresh > v && answerTextOf(s).includes('**Keep ')
    && agrees(s, { v, top: Math.max(...parts), fresh, rise: fresh - v, market: pull, own: v - pull });
}

export const trioUnit = wholeQuestion(unitsFor('V28')(1, 'A calmer share that makes the whole less calm', 'Covariance matrix of three shares, risk of the portfolio, part of each holding, an exchange, market risk and own risk, and advice', { build: patient(build, 4000), verify }));
