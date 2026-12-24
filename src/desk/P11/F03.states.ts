/** F03.d1: two shares over three states of the economy: expected return, spread, covariance, and half of the money in each. */
import { toDecimals } from '@/engine/math/round';
import { covarianceOf, expected, varianceOf } from '@/engine/finance/riskReturn';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { at, bare, column, percentCheck, rate, squareCheck, tidy } from './F03.kit';
import { agrees, step, unitsFor } from './kit';

const unitOf = unitsFor('F03');

/** Probabilities, and distances from the expected return, that give whole variances, spreads and covariances. */
const CASES = [
  [[0.2, 0.5, 0.3], [22, -13, 7], [4, 2, -6]],
  [[0.3, 0.5, 0.2], [3, -11, 23], [7, 1, -13]],
  [[0.3, 0.5, 0.2], [7, -13, 22], [-15, 5, 10]],
  [[0.3, 0.5, 0.2], [7, -13, 22], [9, -3, -6]],
  [[0.2, 0.6, 0.2], [6, -9, 21], [-14, 1, 11]],
  [[0.2, 0.6, 0.2], [17, -13, 22], [11, 1, -14]],
  [[0.2, 0.6, 0.2], [4, -6, 14], [-7, 3, -2]],
  [[0.4, 0.4, 0.2], [6, -14, 16], [7, -3, -8]],
  [[0.4, 0.4, 0.2], [13, -17, 8], [-7, 3, 8]],
  [[0.5, 0.3, 0.2], [11, -19, 1], [-1, 9, -11]],
  [[0.5, 0.3, 0.2], [13, -7, -22], [-2, 6, -4]],
  [[0.2, 0.3, 0.5], [1, -19, 11], [-13, 7, 1]],
  [[0.2, 0.4, 0.4], [16, -14, 6], [-8, -3, 7]],
  [[0.2, 0.4, 0.4], [8, -17, 13], [8, 3, -7]],
] as const;
const PAIRS = [['a hotel chain', 'a maker of medicines'], ['a cement company', 'a power supplier'], ['an airline', 'a seller of groceries'], ['a maker of tractors', 'a telephone company'], ['a builder of flats', 'a soap company']] as const;

function build(rng: Rng): DeskSheet | null {
  const [p, da, db] = rng.pick(CASES);
  const [x, y] = rng.pick(PAIRS);
  const [ma, mb] = [rng.int(11, 20), rng.int(7, 13)];
  if (ma - mb < 3) return null;
  const order = rng.shuffle([0, 1, 2]);
  const [prob, a, b] = [order.map((i) => at(p, i)), order.map((i) => at(da, i) + ma), order.map((i) => at(db, i) + mb)];
  const [va, vb, cov] = [varianceOf(a, prob), varianceOf(b, prob), covarianceOf(a, b, prob)].map(Math.round) as [number, number, number];
  const [sa, sb] = [Math.sqrt(va), Math.sqrt(vb)];
  const mix = (va + vb + 2 * cov) / 4;
  const [ca, cb] = [sa / ma, sb / mb];
  if (Math.abs(ca - cb) < 0.03) return null;
  const r = cov / (sa * sb);
  const half = Math.sqrt(mix);
  const work = (xs: readonly number[], m: number) => xs.map((v, i) => `${at(prob, i)} × ${bare(v - m)}²`).join(' + ');
  return {
    prompt: {
      text: `Share A belongs to ${x}, and Share B to ${y}. An analyst expects one of three states for the next year.\n\n(a) Find the expected return and the standard deviation of each share.\n(b) Which share has less risk for each point of expected return?\n(c) Find the covariance of the two returns and their correlation.\n(d) Half of the money goes into each share. Find the expected return and the standard deviation of this portfolio, and explain why its risk is not the average of the two risks.`,
      tables: [{ head: ['State', 'Probability', 'Return on Share A', 'Return on Share B'], rows: prob.map((q, i) => [`State ${i + 1}`, String(q), rate(at(a, i)), rate(at(b, i))]) }],
    },
    conventions: ['Take returns in percent, as 12 and not 0.12.', 'The three states cover all that can happen, so nothing is divided by a number less one.'],
    checkpoints: [
      percentCheck('ea', 'Expected return on Share A', ma, 'Weigh each return by its probability, with its sign.'),
      squareCheck('va', 'Variance of Share A', va, 'Square the distances, weigh each square by its probability, and add.'),
      percentCheck('sa', 'Standard deviation of Share A', sa, 'The variance is in squared percent, so one step is left.', (o) => Math.sqrt(o.va ?? 0)),
      percentCheck('sb', 'Standard deviation of Share B', sb, 'Square the distances, weigh them, add, and take the root.'),
      squareCheck('cov', `Covariance, ${cov < 0 ? 'without its minus sign' : 'which is above nil'}`, Math.abs(cov), 'For each state multiply the two distances with their signs.'),
      percentCheck('mix', 'Standard deviation of the portfolio', half, 'The two squares and the joint term, with half of the money in each.', (o) => tidy(Math.sqrt(Math.max(0, ((o.sa ?? 0) ** 2 + (o.sb ?? 0) ** 2 + 2 * Math.sign(cov) * (o.cov ?? 0)) / 4)))),
    ],
    answer: [
      {
        text: `**(a) Each share alone**\nShare A: expected return ${prob.map((q, i) => `${q} × ${bare(at(a, i))}`).join(' + ')} = **${ma}%**.\nVariance ${work(a, ma)} = ${bare(va)}, so the standard deviation is **${bare(sa)}%**.\nShare B: expected return ${prob.map((q, i) => `${q} × ${bare(at(b, i))}`).join(' + ')} = **${mb}%**.\nVariance ${work(b, mb)} = ${bare(vb)}, so the standard deviation is **${bare(sb)}%**.`,
      },
      { text: `**(b) Risk for each point of return**\nCoefficient of variation: A ${bare(sa)} ÷ ${ma} = ${toDecimals(ca, 2)}; B ${bare(sb)} ÷ ${mb} = ${toDecimals(cb, 2)}.\nShare ${ca < cb ? 'A' : 'B'} has less risk for each point of expected return.` },
      {
        text: `**(c) How the two move together**\nCovariance = the weighted sum of the last column below = **${rate(cov).replace('%', '')}**.\nCorrelation = ${bare(cov)} ÷ (${bare(sa)} × ${bare(sb)}) = **${bare(r, 2).replace(/[()]/g, '')}**.`,
        tables: [{ caption: 'Distances from the expected return', head: ['State', 'Probability', 'Share A', 'Share B', 'Probability × both distances'], rows: prob.map((q, i) => [`State ${i + 1}`, String(q), rate(at(a, i) - ma).replace('%', ''), rate(at(b, i) - mb).replace('%', ''), rate(q * (at(a, i) - ma) * (at(b, i) - mb)).replace('%', '')]) }],
      },
      {
        text: `**(d) Half in each**\nExpected return = (${ma} + ${mb}) ÷ 2 = **${bare((ma + mb) / 2)}%**.\nVariance = 0.25 × ${bare(va)} + 0.25 × ${bare(vb)} + 2 × 0.25 × ${bare(cov)} = ${bare(mix)}. Standard deviation = **${bare(half)}%**.\nThe average of the two risks would be ${bare((sa + sb) / 2)}%. This would be right only if the shares moved in perfect step. Their correlation is ${bare(r, 2).replace(/[()]/g, '')}, so ${r < 0 ? 'one often does well when the other does badly, and much of the movement cancels out' : 'they are only loosely related, and a part of the movement cancels out'}.`,
      },
    ],
    guide: [
      step(1, `Both expected returns: ${ma}% and ${mb}%`),
      step(1, `Variance and standard deviation of Share A: ${bare(va)} and ${bare(sa)}%`),
      step(1, `Variance and standard deviation of Share B: ${bare(vb)} and ${bare(sb)}%`),
      step(1, 'Coefficients of variation compared, with the right share named'),
      step(1, `Covariance with its sign, and the correlation of ${bare(r, 2).replace(/[()]/g, '')}`),
      step(1, `Expected return and standard deviation of the portfolio: ${bare((ma + mb) / 2)}% and ${bare(half)}%`),
      step(1, 'Reason given: movements cancel out because the correlation is below +1'),
    ],
    watch: [
      'Keep the **sign** of each distance when you multiply two of them. In a square the sign goes away.',
      'The covariance is in percent squared. Do not take its root.',
      'With half in each share, each square is weighted by a quarter, and the joint term by a half.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const [p, a, b] = [column(s, 1), column(s, 2), column(s, 3)];
  const mean = (f: (i: number) => number) => p.reduce((t, x, i) => t + x * f(i), 0);
  const ea = mean((i) => at(a, i));
  const eb = expected(b, p);
  // Variances as the mean of the squares less the square of the mean; the portfolio straight from its own returns.
  const mix = a.map((x, i) => (x + at(b, i)) / 2);
  const spread = (xs: number[]) => Math.round(Math.sqrt(mean((i) => at(xs, i) ** 2) - mean((i) => at(xs, i)) ** 2));
  return agrees(s, { ea: Math.round(ea), va: spread(a) ** 2, sa: spread(a), sb: spread(b), cov: Math.abs(Math.round(mean((i) => at(a, i) * at(b, i)) - ea * eb)), mix: spread(mix) });
}

export const statesUnit = unitOf(1, 'Two shares, alone and together', 'Expected return, standard deviation, covariance and correlation over three states, and half of the money in each share', { build, verify });
