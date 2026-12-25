/** V30.d1: a full question on the best risky mixture of two shares, two clients on one line, a bad year with a loan, and an adviser's idea. */
import { table } from '@/content/rich';
import { bestRiskyWeights, covarianceMatrix, geared, portfolioReturn, portfolioVariance, slope } from '@/engine/investment/portfolio';
import type { Rng } from '@/generators/rng';
import { wholeQuestion } from '../desk';
import type { DeskSheet } from '../types';
import { agrees, amount, at, bare, cells, grab, inr, near, patient, pickPerson, pickShares, plain, plainCheck, rate, rootOf, sq, squareCheck, step, unitsFor, whole } from './V28.kit';

const LAKH = 1_00_000;
/** Risk-free rate, return and risk of two shares, and a correlation for which weights, variance and return of the best mixture are round. */
const CASES = [
  [5, 8, 10, 12, 14, -0.2], [6, 9, 10, 13, 14, -0.2], [5, 9, 10, 12, 14, 0.2], [6, 10, 10, 13, 14, 0.2], [5, 9, 10, 11, 15, 0.5], [5, 11, 10, 14, 15, 0.5], [5, 8, 10, 17, 16, -0.3], [5, 7, 10, 14, 18, -0.2], [6, 8, 10, 15, 18, -0.2],
  [5, 12, 10, 14, 18, 0.2], [6, 8, 10, 18, 20, -0.2], [5, 7, 10, 12, 20, 0.1], [5, 7, 10, 15, 20, 0.25], [6, 9, 10, 14, 20, 0.4], [5, 9, 10, 15, 20, 0.5], [6, 9, 10, 17, 22, 0.2], [6, 8, 10, 17, 25, -0.2], [6, 11, 10, 13, 25, -0.1],
  [5, 11, 10, 16, 25, 0.2], [6, 8, 10, 15, 30, 0.25], [5, 9, 12, 13, 16, 0.5], [5, 12, 12, 17, 18, 0.5], [5, 7, 12, 11, 20, 0.4], [5, 8, 12, 14, 20, 0.4], [5, 7, 12, 15, 24, 0.25], [5, 7, 12, 13, 30, 0.3], [5, 8, 12, 17, 30, 0.3],
  [5, 7, 14, 15, 28, 0.25], [5, 9, 16, 11, 20, 0.1], [5, 11, 16, 14, 20, 0.1], [5, 13, 16, 16, 20, 0.4], [5, 9, 20, 11, 24, -0.1], [5, 11, 20, 14, 24, -0.1], [5, 7, 20, 14, 25, -0.3], [6, 8, 20, 15, 25, -0.3], [5, 13, 20, 18, 25, 0.4], [5, 8, 20, 17, 32, -0.3],
] as const;

function build(rng: Rng): DeskSheet | null {
  const [rf, e1, s1, e2, s2, r] = rng.pick(CASES);
  const m = covarianceMatrix([s1, s2], [[1, r], [r, 1]]);
  const w = Math.round(at(bestRiskyWeights([e1, e2], rf, m), 0) * 100) / 100;
  // Half and half would hide a mix-up of the two weights, so it is kept rare.
  if (w === 0.5 && rng.int(1, 5) > 1) return null;
  const e = portfolioReturn([w, 1 - w], [e1, e2]);
  const v = portfolioVariance([w, 1 - w], m);
  const [y1, y2] = [rng.pick([0.4, 0.5, 0.6, 0.75, 0.8]), rng.pick([1.2, 1.25, 1.4, 1.5, 1.6])];
  const [g1, g2] = [geared(y1, e, rf), geared(y2, e, rf)];
  const alone = (g1 - rf) / (e1 - rf);
  const [own1, own2] = [rng.int(5, 40) * LAKH, rng.int(5, 40) * LAKH];
  const fall = rng.int(10, 25);
  const loan = near(own2 * (y2 - 1));
  const loss = near((own2 + loan) * (fall / 100) + loan * (rf / 100));
  if (!whole(g1 * 100, g2 * 100, own1 * y1 * w, own2 * y2 * w) || alone > 1 || own1 === own2) return null;
  const [p, q] = pickShares(rng, 2) as [string, string];
  const [one, two] = [pickPerson(rng), pickPerson(rng)];
  if (one === two) return null;
  const c = r * s1 * s2;
  const [x1, x2] = [e1 - rf, e2 - rf];
  const [f1, f2] = [x1 * s2 * s2 - x2 * c, x2 * s1 * s1 - x1 * c];
  const sd = Math.sqrt(v);
  const fund = near(own1 * y1);
  const inP = near(fund * w);
  return {
    prompt: {
      text: `A bank takes deposits and gives loans at ${rf}% a year. ${one} and ${two} can also buy shares of ${p} and ${q}, whose returns have a correlation of ${plain(r)}. ${one} has ${inr(own1)} and wants an expected return of ${rate(g1)}. ${two} has ${inr(own2)} and wants ${rate(g2)}.\n\n(a) Which mixture of the two shares has the highest extra return over the bank for each point of standard deviation? Find its weights, its expected return and its variance.\n(b) How much more does this mixture pay for a point of risk than each share alone?\n(c) How should ${one} divide the money between the bank and the two shares? What is the standard deviation of the whole?\n(d) What must ${two} do to reach the wanted return? What is lost in a year in which the mixture falls by ${fall}%?\n(e) An adviser tells ${one}: “You are careful, so take only the calmer share, ${p}, beside the bank.” Which risk would this have for the same expected return?\n(f) Advise both, and name two things that this method takes for granted.`,
      tables: [table(['Share', 'Expected return', 'Standard deviation'], [[p, `${e1}%`, `${s1}%`], [q, `${e2}%`, `${s2}%`]])],
    },
    conventions: ['Take returns in percent, so that variances are in percent squared.', 'Interest is paid at the end of the year. Ignore tax and dealing costs.'],
    checkpoints: [
      plainCheck('weight', `Weight of ${p} in the best mixture, in %`, near(w * 100), 'Take the rate of the bank off both returns first. Then use variances and the covariance.'),
      squareCheck('variance', 'Variance of the best mixture', v, 'Two squares and one joint term.'),
      amount('bank', `Deposit of ${one}`, own1 - fund, 'Part in the mixture = (goal − rate of the bank) ÷ (return of the mixture − rate of the bank).'),
      amount('inP', `Money of ${one} in ${p}`, inP, 'Divide the money in the mixture by its weights.', (o) => near(((own1 - (o.bank ?? 0)) * (o.weight ?? 0)) / 100)),
      amount('loan', `Loan of ${two}`, loan, 'The part in the mixture is above 1.'),
      amount('loss', `Loss of ${two} in the bad year`, loss, 'The fall hits own and borrowed money. The interest comes on top.', (o) => near((own2 + (o.loan ?? 0)) * (fall / 100) + (o.loan ?? 0) * (rf / 100))),
    ],
    answer: [
      { text: `**(a) The best risky mixture**\nExtra returns: ${x1}% and ${x2}%. Covariance: ${bare(r)} × ${s1} × ${s2} = ${plain(c)}.\n- ${p}: ${x1} × ${sq(s2 * s2)} − ${x2} × ${bare(c)} = ${sq(f1)}\n- ${q}: ${x2} × ${sq(s1 * s1)} − ${x1} × ${bare(c)} = ${sq(f2)}\n- Weights: ${sq(f1)} ÷ ${sq(f1 + f2)} = **${plain(w * 100)}%** in ${p} and **${plain((1 - w) * 100)}%** in ${q}\n- Expected return: ${plain(w)} × ${e1} + ${plain(1 - w)} × ${e2} = **${rate(e)}**\n- Variance: ${plain(w)}² × ${sq(s1 * s1)} + ${plain(1 - w)}² × ${sq(s2 * s2)} + 2 × ${plain(w)} × ${plain(1 - w)} × ${bare(c)} = **${sq(v)}**, or ${rootOf(v)}` },
      {
        text: `**(b) Extra return for each point of risk**\nThe mixture gives ${plain(slope(e, rf, sd) - slope(e1, rf, s1), 2)} more than ${p} and ${plain(slope(e, rf, sd) - slope(e2, rf, s2), 2)} more than ${q}.`,
        tables: [table(['Holding', 'Extra return', 'Standard deviation', 'For each point'], [[p, `${x1}%`, `${s1}%`, plain(slope(e1, rf, s1), 3)], [q, `${x2}%`, `${s2}%`, plain(slope(e2, rf, s2), 3)], ['**Mixture**', rate(e - rf), rootOf(v), `**${plain(slope(e, rf, sd), 3)}**`]])],
      },
      { text: `**(c) ${one}**\nPart in the mixture: (${plain(g1)} − ${rf}) ÷ (${plain(e)} − ${rf}) = ${plain(y1)}.\n- Bank: **${inr(own1 - fund)}**\n- ${p}: ${plain(w)} × ${inr(fund)} = **${inr(inP)}**\n- ${q}: **${inr(fund - inP)}**\n- Standard deviation of the whole: ${plain(y1)} × ${rootOf(v)} = **${rate(y1 * sd)}**` },
      { text: `**(d) ${two}**\nPart in the mixture: (${plain(g2)} − ${rf}) ÷ (${plain(e)} − ${rf}) = ${plain(y2)}. So **${inr(loan)}** are borrowed, and ${inr(own2 + loan)} go into the mixture, with the same weights. The standard deviation is ${rate(y2 * sd)}.\nBad year: ${fall}% of ${inr(own2 + loan)} + ${rf}% of ${inr(loan)} = **${inr(loss)}**, which is ${rate((loss / own2) * 100)} of the own money.` },
      { text: `**(e) The calmer share alone**\nPart in ${p}: (${plain(g1)} − ${rf}) ÷ (${e1} − ${rf}) = ${plain(alone)}. Risk: ${plain(alone)} × ${s1}% = **${rate(alone * s1)}**, against ${rate(y1 * sd)} with the mixture. The advice makes the whole riskier: a larger part has to leave the bank to reach the same return.` },
      {
        text: [
          '**(f) Advice**',
          `- **${one}** should hold the best mixture and a deposit of ${inr(own1 - fund)}. Being careful means a larger deposit, and not other shares.`,
          `- **${two}** should hold the same mixture with a loan only if a loss of ${inr(loss)} in one year can be borne. If not, the goal of ${rate(g2)} is too high.`,
          '- **Taken for granted:** loans cost no more than deposits pay, and the estimates of returns, risks and correlation are right. In life a loan is dearer, and the lender may ask for more security after a fall.',
        ].join('\n'),
      },
    ],
    guide: [
      step(1, `Best mixture with ${plain(w * 100)}% in ${p}, from extra returns, variances and covariance`),
      step(1, `Expected return of ${rate(e)} and variance of ${sq(v)}`),
      step(1, 'Extra return for each point of risk, for both shares and the mixture'),
      step(1, `Deposit of ${inr(own1 - fund)} and split of the rest by the weights`),
      step(1, `Loan of ${inr(loan)} for the higher goal`),
      step(0.5, `Loss of ${inr(loss)} with the interest`),
      step(0.5, `Risk of ${rate(alone * s1)} with the calmer share alone`),
      step(1, 'Advice for both: one mixture, different amounts, with two assumptions'),
    ],
    watch: [
      'Take the rate of the bank off the returns before you work out the weights.',
      'Both persons hold the same mixture. Only the part in it differs.',
      'In a bad year the interest is added to the loss.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const [e, d] = [cells(s, 1), cells(s, 2)] as [number[], number[]];
  const r = Number((/correlation of (−?[\d.]*\d)/.exec(s.prompt.text)?.[1] ?? 'x').replace('−', '-'));
  const [rf, own1, g1, own2, g2, fall] = [/loans at (\d+)%/, /has ₹ ([\d,]+) and wants an/, /expected return of ([\d.]+)%/, /has ₹ ([\d,]+) and wants [\d.]+%/, /and wants ([\d.]+)%/, /falls by (\d+)%/].map((x) => grab(s, x)) as [number, number, number, number, number, number];
  const back = (x: number) => x * at(e, 0) + (1 - x) * at(e, 1);
  const variance = (x: number) => (x * at(d, 0)) ** 2 + ((1 - x) * at(d, 1)) ** 2 + 2 * x * (1 - x) * r * at(d, 0) * at(d, 1);
  // Try every whole percentage for the steepest line.
  let best = 1;
  for (let i = 1; i < 100; i++) if ((back(i / 100) - rf) / Math.sqrt(variance(i / 100)) > (back(best / 100) - rf) / Math.sqrt(variance(best / 100)) + 1e-12) best = i;
  const x = best / 100;
  const lent = near((own1 * (back(x) - g1)) / (back(x) - rf));
  const loan = near((own2 * (g2 - back(x))) / (back(x) - rf));
  return agrees(s, { weight: best, variance: variance(x), bank: lent, inP: near((own1 - lent) * x), loan, loss: near(((own2 + loan) * fall + loan * rf) / 100) });
}

export const touchUnit = wholeQuestion(unitsFor('V30')(1, 'One mixture for two clients', 'Best risky mixture of two shares, its price of risk, a deposit, a loan and a bad year, an adviser put right, and advice', { build: patient(build, 4000), verify }));
