/** M04 figure templates: fair pay by the ratio test of equity theory, and motivational force in expectancy theory. */
import { toDecimals } from '@/engine/math/round';
import { rich, table } from '@/content/rich';
import type { McqQuestion } from '@/content/types';
import { formatRupees } from '@/engine/math/money';
import type { Template } from '../api';
import { cellsOf, numericMcq, readNumber, RUPEES, shows, type OptionFormat } from '../shared/objective';
import { COMPANIES, err, numericMeta, PEOPLE, withRetries, type McqBody } from './M01.shared';

export const equityPayTemplate: Template<McqQuestion> = {
  ...numericMeta('M04', 'equity-pay', 'c7', 'medium'),
  generate: withRetries((rng): McqBody | null => {
    const [p, q] = rng.shuffle(PEOPLE) as [string, string];
    const rate = rng.step(100, 400, 25);
    const mine = rng.step(80, 200, 10);
    const other = rng.step(80, 200, 10);
    if (Math.abs(mine - other) < 20) return null;
    const otherPay = rate * other;
    const answer = rate * mine;
    // the present pay is unfair: a different rate for each hour
    const present = (rate + rng.pick([-50, -25, 25, 50])) * mine;
    if (present === otherPay) return null;
    return numericMcq(rng, {
      prompt: rich(`${p} compares pay and effort with a colleague, ${q}, at ${rng.pick(COMPANIES)}. In equity theory, what monthly pay would make ${p} feel fairly treated?`, [
        table(['Person', 'Monthly pay', 'Hours worked'], [[p, formatRupees(present), `${mine}`], [q, formatRupees(otherPay), `${other}`]]),
      ]),
      conventions: ['Pay is the only reward and hours are the only effort. The pay of the colleague does not change.'],
      hints: ['The ratio of reward to effort should be equal for both.'],
      working: [
        { title: 'Ratio of the colleague', text: `${formatRupees(otherPay)} ÷ ${other} hours = ${formatRupees(rate)} an hour` },
        { title: 'Fair pay', text: `${formatRupees(rate)} × ${mine} hours = ${formatRupees(answer)}` },
      ],
      explanation: `The colleague earns ${formatRupees(rate)} an hour. At the same ratio, ${mine} hours call for ${formatRupees(answer)}.`,
      answer,
      errors: [
        err(otherPay, 'Asked for equal pay and ignored the hours.', 'Equity compares ratios of reward to effort, not the rewards alone.', true),
        err(present, 'Kept the present pay.', 'At present the two ratios are not equal.'),
        err((otherPay + present) / 2, 'Took the average of the two pays.', 'An average does not make the ratios equal.'),
        err(Math.round((otherPay * other) / mine), 'Turned the ratio of hours upside down.', 'More hours call for more pay, not less.'),
        err(answer + otherPay, 'Added the pay of the colleague.', 'The two pays are compared, not added.'),
      ],
      format: RUPEES,
    });
  }),
  verify(q) {
    const mine = cellsOf(q, 0);
    const other = cellsOf(q, 1);
    return shows(q, (readNumber(other[1]) / readNumber(other[2])) * readNumber(mine[2]));
  },
};

const SCORE: OptionFormat = {
  dp: 3,
  text: (n) => toDecimals(n, 3),
  roundingNote: 'Scores in the options are shown to three decimal places.',
};

export const expectancyTemplate: Template<McqQuestion> = {
  ...numericMeta('M04', 'expectancy-force', 'c7', 'complex'),
  generate: withRetries((rng): McqBody | null => {
    const tenths = () => rng.int(3, 9);
    const [v, e, i] = [tenths(), tenths(), tenths()];
    const force = (v * e * i) / 1000;
    const person = rng.pick(PEOPLE);
    return numericMcq(rng, {
      prompt: rich(`${rng.pick(COMPANIES)} offers a bonus for a high target. ${person} feels about it as shown. What is the force of motivation in Vroom’s theory?`, [
        table(['Belief', 'Score out of 1'], [
          ['The bonus is worth having', `${v / 10}`],
          ['My effort will reach the target', `${e / 10}`],
          ['Reaching the target will bring the bonus', `${i / 10}`],
        ]),
      ]),
      conventions: [],
      hints: ['Name the three beliefs first: valence, expectancy and instrumentality. If any one is zero, there is no motivation at all.'],
      working: [
        { title: 'Beliefs', text: `Valence ${v / 10}, expectancy ${e / 10}, instrumentality ${i / 10}` },
        { title: 'Force', text: `${v / 10} × ${e / 10} × ${i / 10} = ${toDecimals(force, 3)}` },
      ],
      explanation: `Vroom multiplies the three beliefs, which gives ${toDecimals(force, 3)}. A low score on any one of them pulls the whole force down.`,
      answer: force,
      errors: [
        err((v + e + i) / 30, 'Took the average of the three.', 'The theory multiplies; with an average, one zero would still leave some motivation.', true),
        err((v * e) / 100, 'Left out the belief that performance brings the reward.', 'Instrumentality is the third factor.'),
        err((e * i) / 100, 'Left out the value of the reward.', 'Valence is also a factor.'),
        err((v * i) / 100, 'Left out the belief that effort brings performance.', 'Expectancy is also a factor.'),
        err((v + e + i) / 10, 'Added the three.', 'The theory multiplies the factors.'),
      ],
      format: SCORE,
    });
  }),
  verify(q) {
    return shows(q, [0, 1, 2].reduce((t, r) => t * readNumber(cellsOf(q, r)[1]), 1));
  },
};
