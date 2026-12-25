/** V29.d4: a case of words. Two board members dispute over simple rules and the Markowitz model; four arguments to weigh, and a way for this trust. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { pickTrust, step, unitsFor } from './V28.kit';

interface Argument {
  side: 'rule' | 'model';
  tell: string;
  verdict: 'Sound' | 'Sound in part' | 'Not sound';
  why: string;
  /** For the guide. */
  point: string;
}
const ARGUMENTS: Argument[] = [
  { side: 'rule', tell: '“With 40 equal holdings from many trades, we have removed most of the own risk without a single estimate.”', verdict: 'Sound', why: 'The own part of the variance is divided by the number of holdings, so a fortieth of it is left. No forecast is needed for this.', point: 'own variance is divided by the number of holdings' },
  { side: 'rule', tell: '“If we go from 40 to 400 equal holdings, risk will practically vanish.”', verdict: 'Not sound', why: 'The average covariance stays, however many shares are held. After 40 holdings there is little left to gain, but each new one costs work.', point: 'the average covariance stays, whatever the number' },
  { side: 'rule', tell: '“Equal weights treat all shares alike, so they are fair and need no trading.”', verdict: 'Not sound', why: 'Prices move, and the weights drift apart. To stay equal, the fund has to sell what has risen and buy what has fallen, again and again.', point: 'prices move, so equal weights need regular trades' },
  { side: 'rule', tell: '“Our forty shares have forty different names. That is all the spreading that counts.”', verdict: 'Not sound', why: 'What counts is whether they fall together. Forty banks are close to one holding.', point: 'names do not count, but common dangers do' },
  { side: 'model', tell: '“The model finds the lowest risk for each expected return. No rule of thumb can do better.”', verdict: 'Sound in part', why: 'This holds for the figures that are put in. They are estimates. If they are wrong, a simple rule may well do better.', point: 'true only if the estimates are true' },
  { side: 'model', tell: '“For our list of 200 shares we need 200 returns, 200 variances and 19,900 covariances. Five years of monthly figures are plenty for that.”', verdict: 'Not sound', why: 'The number of estimates is right: 200 × 199 ÷ 2 = 19,900. But 60 months for each share are far too few to find so many figures well.', point: 'far too few figures for 19,900 covariances' },
  { side: 'model', tell: '“The model shows that a risky share can make a careful portfolio safer.”', verdict: 'Sound', why: 'A small holding lowers the risk if its correlation is below lower risk ÷ higher risk. Looking at each share alone would miss this.', point: 'a loose tie can outweigh a high risk of its own' },
  { side: 'model', tell: '“The model tells us which of the efficient portfolios is right for the trust.”', verdict: 'Not sound', why: 'It gives the whole set of efficient portfolios. How much risk the trust can bear is a question for the board.', point: 'the choice among efficient portfolios stays with the board' },
];
const NEEDS = [
  { tell: 'The trust is small. It has one part-time officer and no program for estimates.', way: 'Start with a simple rule: equal parts of a few very different kinds of holdings, such as a wide share fund, bonds and deposits, reviewed once a year. The trust could not check the figures that the model needs.', idea: 'simple rule over very different holdings, as nobody could check many estimates' },
  { tell: 'The trust is large and has a staff of analysts. A few holdings already make up most of its risk.', way: 'Use the model with care: for a few classes of holdings and not for hundreds of shares, with a highest weight for each, and with a test of how the weights react to other estimates. Equal weights serve as the yardstick.', idea: 'model for a few classes, with limits on weights and a test of the estimates' },
  { tell: 'The trust needs a fixed sum for scholarships each year and cannot bear a heavy loss.', way: 'First set aside what the next years need in safe bonds and deposits. Spread the rest widely. Variance hides rare heavy losses, so the board should also ask what a crisis would cost, with all correlations higher.', idea: 'payments of the next years kept safe first, then a wide spread and a test for a crisis' },
] as const;

function build(rng: Rng): DeskSheet {
  const pick = (side: Argument['side']) => rng.shuffle(ARGUMENTS.filter((a) => a.side === side)).slice(0, 2);
  let [rule, model] = [pick('rule'), pick('model')];
  // At least one argument has something in it.
  while ([...rule, ...model].every((x) => x.verdict === 'Not sound')) [rule, model] = [pick('rule'), pick('model')];
  const four = [...rule, ...model];
  const need = rng.pick(NEEDS);
  const letter = (i: number) => 'abcd'.charAt(i);
  return {
    prompt: {
      text: `The ${pickTrust(rng)} has to decide how to spread its money. ${need.tell} Two members of the board disagree. The first one wants equal sums in many shares:\n${rule.map((x, i) => `(${letter(i)}) ${x.tell}`).join('\n')}\n\nThe second one wants weights from the Markowitz model:\n${model.map((x, i) => `(${letter(i + 2)}) ${x.tell}`).join('\n')}\n\nJudge each of the four arguments: is it sound, sound in part, or not sound? Give the reason.\n\nThen recommend a way that fits this trust.`,
    },
    conventions: ['No figures have to be worked out beyond those in the arguments.'],
    checkpoints: [],
    answer: [
      ...four.map((x, i) => ({ text: `**(${letter(i)}) ${x.verdict}.** ${x.why}` })),
      { text: `**A way for this trust**\n${need.way}\nBoth members want the same thing: holdings that do not fall together. The rule needs no estimates and is easily explained. The model shows what to look for, but its weights are no better than its figures.` },
    ],
    guide: [
      ...four.flatMap((x, i) => [step(0.5, `Argument (${letter(i)}): ${x.verdict.charAt(0).toLowerCase()}${x.verdict.slice(1)}`), step(0.5, `Argument (${letter(i)}): ${x.point}`)]),
      step(1, `Way for the trust: ${need.idea}`),
      step(1, 'Reasons drawn from the needs and means of this trust'),
      step(1, 'Fair comparison: no estimates needed on one side, and what to look for on the other'),
    ],
    watch: [
      'Give your verdict in the first words of each part.',
      'An argument can be right in its figures and still lead to a wrong end.',
      'The advice has to fit this trust: its size, its staff and its duties.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const used = ARGUMENTS.filter((c) => s.prompt.text.includes(c.tell));
  const need = NEEDS.find((n) => s.prompt.text.includes(n.tell));
  return used.length === 4 && need !== undefined && s.checkpoints.length === 0 && s.answer.length === 5 && s.guide.length === 11
    && (s.answer[4]?.text.includes(need.way) ?? false)
    && used.every((c) => s.answer.some((a) => a.text.includes(`${c.verdict}.** ${c.why}`)) && s.guide.some((x) => x.text.endsWith(c.point)));
}

export const officersUnit = unitsFor('V29')(4, 'A simple rule or a clever model', 'Four arguments for equal weights and for the Markowitz model weighed, and a way that fits the trust', { build, verify });
