/** V29.d1: a full question on two shares: five mixtures, the safest one, the ones to drop, a client with a goal, a crisis, and advice. */
import { table } from '@/content/rich';
import { leastRiskWeight, pairVariance } from '@/engine/finance/riskReturn';
import type { Rng } from '@/generators/rng';
import { wholeQuestion } from '../desk';
import type { DeskSheet } from '../types';
import { agrees, amount, answerTextOf, at, bare, cells, grab, inr, near, patient, pickPerson, pickShares, plain, plainCheck, rate, rootOf, sq, squareCheck, step, unitsFor, whole } from './V28.kit';

const PARTS = [1, 0.75, 0.5, 0.25, 0] as const;
const LAKH = 1_00_000;
/** Two risks and a correlation for which the safest weight is a whole percentage. */
const CASES = [
  [10, 15, 0.25], [10, 16, 0.3], [10, 20, -0.25], [10, 20, 0], [10, 24, -0.05], [10, 25, -0.05], [12, 16, 0], [12, 20, -0.2], [12, 20, 0.3], [12, 30, -0.3], [12, 30, -0.05], [14, 20, -0.15],
  [15, 25, -0.2], [15, 30, -0.25], [16, 20, -0.1], [16, 20, 0.4], [16, 24, 0.25], [16, 40, -0.3], [16, 40, -0.05], [18, 20, -0.05], [18, 24, 0], [18, 30, -0.2], [18, 30, 0.3], [20, 24, 0.1],
  [20, 28, 0.2], [20, 30, 0.25], [20, 32, 0.3], [20, 40, -0.25], [20, 40, 0], [24, 30, -0.1], [24, 30, 0.4], [24, 32, 0], [24, 36, 0.25], [24, 40, -0.2], [24, 40, 0.3], [25, 35, 0.2],
] as const;

function build(rng: Rng): DeskSheet | null {
  const [s1, s2, r] = rng.pick(CASES);
  const later = rng.int(8, 16) / 20;
  const w = Math.round(leastRiskWeight(s1, s2, r) * 100);
  const v = PARTS.map((x) => pairVariance(x, s1, s2, r));
  if (later < r + 0.2 || Math.abs(later - s1 / s2) < 0.02) return null;
  const [e1, e2] = [rng.int(7, 10), rng.int(13, 18)];
  const means = PARTS.map((x) => x * e1 + (1 - x) * e2);
  // The client with a goal ends between two of the five mixtures.
  const part = rng.pick([0.2, 0.3, 0.35, 0.4, 0.45, 0.55, 0.6, 0.65, 0.7]);
  const goal = part * e1 + (1 - part) * e2;
  const vGoal = pairVariance(part, s1, s2, r);
  const vLater = pairVariance(part, s1, s2, later);
  const money = rng.int(4, 30) * LAKH;
  if (part * 100 > w - 3 || !whole(at(v, 2), vGoal, vLater, money * part)) return null;
  const vBest = pairVariance(w / 100, s1, s2, r);
  // A mixture is dropped if another one has more return and no more risk.
  const poor = PARTS.map((x, i) => (x * 100 > w ? i : -1)).filter((i) => i >= 0);
  const [p, q] = pickShares(rng, 2) as [string, string];
  const [one, two] = [pickPerson(rng), pickPerson(rng)];
  if (one === two || poor.length === 0) return null;
  const limit = s1 / s2;
  const name = (i: number) => `${plain(at(PARTS, i) * 100)}% ${p}`;
  const list = poor.map(name).join(' and ');
  const c = r * s1 * s2;
  const joint = (x: number, k: number) => `2 × ${plain(x)} × ${plain(1 - x)} × ${bare(k * s1 * s2)}`;
  return {
    prompt: {
      text: `${one} and ${two} each want to invest in shares of ${p} and ${q}. The correlation of their returns is ${plain(r)}. ${one} wants the lowest risk that can be had. ${two} has ${inr(money)} and needs an expected return of ${rate(goal)}. Short sales are not allowed.\n\n(a) Find the expected return and the variance for 100%, 75%, 50%, 25% and 0% in ${p}.\n(b) Which mixture should ${one} choose, and what is its standard deviation?\n(c) Which of the five mixtures of (a) should nobody hold who dislikes risk? Give the reason.\n(d) How should ${two} split the money, and what is the variance of this portfolio?\n(e) In a crisis the correlation rises to ${later}. What is the variance of the portfolio of ${two} then? Would ${one} still gain from mixing the two shares?\n(f) Advise both, and name two limits of these figures.`,
      tables: [table(['Share', 'Expected return', 'Standard deviation'], [[p, `${e1}%`, `${s1}%`], [q, `${e2}%`, `${s2}%`]])],
    },
    conventions: ['Take returns in percent, so that variances are in percent squared.', 'Ignore tax and dealing costs.', 'The standard deviations stay the same in the crisis.'],
    checkpoints: [
      squareCheck('half', 'Variance with half in each share', at(v, 2), 'Two squares and one joint term. Mind the sign of the correlation.'),
      plainCheck('safe', `Weight of ${p} with the least risk, in %`, Math.round(w), '(Variance of the other − covariance) ÷ (sum of both variances − 2 × covariance).'),
      amount('first', `Money of ${two} in ${p}`, near(money * part), 'Which mixture gives just the wanted return?'),
      amount('second', `Money of ${two} in ${q}`, near(money * (1 - part)), 'The rest.', (o) => money - (o.first ?? 0)),
      squareCheck('goal', `Variance of the portfolio of ${two}`, vGoal, 'Use the weights of (d).'),
      squareCheck('rise', 'Rise of this variance in the crisis', vLater - vGoal, 'Only the joint term changes.', (o) => vLater - (o.goal ?? 0)),
    ],
    answer: [
      {
        text: `**(a) Five mixtures**\nCovariance: ${bare(r)} × ${s1} × ${s2} = ${plain(c)}. For half and half: 0.5² × ${s1}² + 0.5² × ${s2}² + ${joint(0.5, r)} = ${sq(at(v, 2))}.`,
        tables: [table([`In ${p}`, `In ${q}`, 'Expected return', 'Variance', 'Standard deviation'], PARTS.map((x, i) => [`${plain(x * 100)}%`, `${plain((1 - x) * 100)}%`, rate(at(means, i)), `**${plain(at(v, i), 2)}**`, rootOf(at(v, i))]))],
      },
      { text: `**(b) The safest mixture**\nWeight of ${p} = (${sq(s2 * s2)} − ${bare(c)}) ÷ (${sq(s1 * s1)} + ${sq(s2 * s2)} − 2 × ${bare(c)}) = **${plain(w)}%**, and ${plain(100 - w)}% go into ${q}.\nVariance ${plain(vBest, 2)}, standard deviation **${rootOf(vBest)}**, expected return ${rate((w * e1 + (100 - w) * e2) / 100)}. ${p} alone has ${s1}%.` },
      { text: `**(c) Mixtures to drop**\n**${list}.** ${poor.length === 1 ? 'It has' : 'They have'} more of ${p} than the safest mixture. Moving money to ${q} would raise the return and lower the risk at the same time. The mixtures with ${plain(w)}% or less in ${p} are efficient: there, more return can only be had with more risk.` },
      { text: `**(d) The goal of ${two}**\nWeight of ${p} = (${e2} − ${plain(goal)}) ÷ (${e2} − ${e1}) = ${plain(part * 100)}%.\n- ${p}: **${inr(near(money * part))}**\n- ${q}: **${inr(near(money * (1 - part)))}**\n- Variance: ${plain(part)}² × ${s1}² + ${plain(1 - part)}² × ${s2}² + ${joint(part, r)} = **${sq(vGoal)}**, or ${rootOf(vGoal)}` },
      { text: `**(e) In the crisis**\nCovariance: ${later} × ${s1} × ${s2} = ${plain(later * s1 * s2)}. The variance of the portfolio of ${two} rises by ${joint(part, later)} − ${joint(part, r)} = **${sq(vLater - vGoal)}** to **${sq(vLater)}**, or ${rootOf(vLater)}.\nFor ${one}, mixing helps only below a correlation of ${s1} ÷ ${s2} = ${plain(limit, 2)}. At ${later} it ${later < limit ? `**still helps**, but only a little, and the weight of ${p} has to be higher` : `**no longer helps**: ${p} alone is then the safest choice`}.` },
      {
        text: [
          '**(f) Advice**',
          `- **${one}** should put ${plain(w)}% into ${p} and ${plain(100 - w)}% into ${q}. The riskier share makes the whole safer, as the two do not move in step.`,
          `- **${two}** has no choice with two shares only: the goal of ${rate(goal)} fixes the weights. The question is whether a risk of ${rootOf(vGoal)}, or ${rootOf(vLater)} in a crisis, can be borne. If not, the goal has to come down, or more securities have to be looked at.`,
          '- **Limits:** the correlation and both risks are estimates from the past. Two shares leave much own risk that further holdings could remove. Variance also counts good surprises as risk.',
        ].join('\n'),
      },
    ],
    guide: [
      step(1, 'Five returns by weight, and five variances with the joint term'),
      step(1, `Safest mixture with ${plain(w)}% in ${p}, and its standard deviation`),
      step(1, 'Dropped mixtures, as others have more return and less risk'),
      step(1, `Split of ${inr(near(money * part))} and ${inr(near(money * (1 - part)))} from the wanted return`),
      step(0.5, `Variance of ${sq(vGoal)} for this split`),
      step(1, `Variance of ${sq(vLater)} in the crisis`),
      step(0.5, `Limit of ${plain(limit, 2)} for the correlation, and what it means now`),
      step(1, 'Advice that fits each of the two, with two limits of the figures'),
    ],
    watch: [
      'The return needs no correlation. Only the variance changes with it.',
      'Nobody should hold more of the calmer share than the safest mixture does.',
      'A correlation above nil can still help. Compare it with lower risk ÷ higher risk.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const [e, d] = [cells(s, 1), cells(s, 2)] as [number[], number[]];
  const r = Number((/returns is (−?[\d.]+)\. /.exec(s.prompt.text)?.[1] ?? 'x').replace('−', '-'));
  const [money, goal, later] = [grab(s, /has ₹ ([\d,]+)/), grab(s, /return of ([\d.]+)%/), grab(s, /rises to (0\.\d+)/)];
  const [a, b] = d as [number, number];
  const variance = (x: number, k: number) => (x * a) ** 2 + ((1 - x) * b) ** 2 + 2 * x * (1 - x) * k * a * b;
  // Walk through all whole percentages to find the safest one.
  let best = 0;
  for (let i = 0; i <= 100; i++) if (variance(i / 100, r) < variance(best / 100, r) - 1e-9) best = i;
  const x = (at(e, 1) - goal) / (at(e, 1) - at(e, 0));
  return answerTextOf(s).includes(later < a / b ? '**still helps**' : '**no longer helps**')
    && agrees(s, { half: variance(0.5, r), safe: best, first: near(money * x), second: near(money * (1 - x)), goal: variance(x, r), rise: variance(x, later) - variance(x, r) });
}

export const mixesUnit = wholeQuestion(unitsFor('V29')(1, 'Two savers, two shares, and a crisis', 'Return and variance of five mixtures, the safest one, mixtures to drop, a split for a wanted return, a higher correlation, and advice', { build: patient(build, 4000), verify }));
