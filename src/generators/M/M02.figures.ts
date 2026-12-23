/** M02 figure template: the expected profit of a course of action under risk, when the chances of the results are known. */
import { rich, table } from '@/content/rich';
import type { McqQuestion } from '@/content/types';
import { formatRupees } from '@/engine/math/money';
import type { Template } from '../api';
import { cellsOf, numericMcq, readNumber, RUPEES, shows } from '../shared/objective';
import { COMPANIES, err, numericMeta, withRetries, type McqBody } from './M01.shared';

const RULE = 'Expected profit = the sum of each possible profit × its chance.';
const STATES = [['Demand is high', 'Demand is low'], ['The season is dry', 'The season is wet'], ['Selling prices rise', 'Selling prices fall']] as const;

export const expectedProfitTemplate: Template<McqQuestion> = {
  ...numericMeta('M02', 'expected-profit', 'c7', 'complex'),
  generate: withRetries((rng): McqBody | null => {
    const p = rng.pick([20, 30, 40, 60, 70, 80]);
    const a = rng.step(200000, 900000, 50000);
    const b = rng.step(50000, 400000, 10000);
    if (a <= b + 50000) return null;
    const [s1, s2] = rng.pick(STATES);
    const answer = (a * p + b * (100 - p)) / 100;
    return numericMcq(rng, {
      prompt: rich(`${rng.pick(COMPANIES)} is deciding whether to launch a product. Past records give the chance of each condition. What is the expected profit of the launch?`, [
        table(['Condition', 'Chance', 'Profit'], [[s1, `${p}%`, formatRupees(a)], [s2, `${100 - p}%`, formatRupees(b)]]),
      ]),
      conventions: [RULE],
      hints: ['Give each profit the weight of its own chance.'],
      working: [
        { title: 'Weighted profits', text: `${formatRupees(a)} × ${p}% = ${formatRupees((a * p) / 100)}; ${formatRupees(b)} × ${100 - p}% = ${formatRupees((b * (100 - p)) / 100)}` },
        { title: 'Expected profit', text: formatRupees(answer) },
      ],
      explanation: `The chances are known, so this is a decision under risk. The weighted profits add up to ${formatRupees(answer)}.`,
      answer,
      errors: [
        err((a + b) / 2, 'Took a simple average and ignored the chances.', 'The two conditions are not equally likely, so each profit needs its own weight.', true),
        err((a * (100 - p) + b * p) / 100, 'Swapped the two chances.', 'Each profit goes with the chance printed beside it.'),
        err((a * p) / 100, 'Counted only the first condition.', 'The other condition also brings a profit, with its own chance.'),
        err(a, 'Took the best result as certain.', 'The best result has only a chance of happening.'),
        err(a + b, 'Added the two profits.', 'Only one of the two conditions will happen.'),
      ],
      format: RUPEES,
    });
  }),
  verify(q) {
    const sum = [0, 1].reduce((t, r) => t + readNumber(cellsOf(q, r)[1]) * readNumber(cellsOf(q, r)[2]), 0);
    return shows(q, sum / 100);
  },
};
