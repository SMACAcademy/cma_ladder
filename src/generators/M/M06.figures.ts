/** M06 figure templates: the size of a deviation, reporting by exception, and the volume for a target profit. */
import { toDecimals } from '@/engine/math/round';
import { rich, table } from '@/content/rich';
import type { McqQuestion } from '@/content/types';
import { formatRupees } from '@/engine/math/money';
import type { Template } from '../api';
import { answerText, cellsOf, COUNT, count, numericMcq, PERCENT, readNumber, shows, textMcq } from '../shared/objective';
import { COMPANIES, err, numericMeta, PEOPLE, withRetries, type McqBody } from './M01.shared';

export const deviationTemplate: Template<McqQuestion> = {
  ...numericMeta('M06', 'deviation-percent', 'c3', 'medium'),
  generate: withRetries((rng): McqBody | null => {
    const standard = rng.step(200, 800, 20);
    const pct = rng.pick([5, 10, 15, 20, 25, 30]);
    const over = rng.pick([true, false]);
    const gap = (standard * pct) / 100;
    if (!Number.isInteger(gap)) return null;
    const actual = over ? standard + gap : standard - gap;
    return numericMcq(rng, {
      prompt: rich(`${rng.pick(PEOPLE)} compares the daily output of ${rng.pick(COMPANIES)} with its standard. By what percentage is actual output ${over ? 'above' : 'below'} the standard?`, [
        table(['Item', 'Units'], [['Standard output', count(standard)], ['Actual output', count(actual)]]),
      ]),
      conventions: ['The deviation is measured as a percentage of the standard.'],
      hints: ['Find the gap first and then divide it by the yardstick.'],
      working: [
        { title: 'Gap', text: `${count(Math.max(standard, actual))} − ${count(Math.min(standard, actual))} = ${count(gap)} units` },
        { title: 'Percentage', text: `${count(gap)} ÷ ${count(standard)} × 100 = ${pct}%` },
      ],
      explanation: `The gap of ${count(gap)} units is ${pct}% of the standard of ${count(standard)}.`,
      answer: pct,
      errors: [
        err((gap / actual) * 100, 'Divided by the actual output.', 'The standard is the yardstick, so it is the base.', true),
        err((actual / standard) * 100, 'Gave actual output as a percentage of the standard.', 'Only the gap is asked for.'),
        err((gap / (standard + actual)) * 100, 'Divided by the sum of the two outputs.', 'The base is the standard alone.'),
        err((standard / actual) * 100, 'Gave the standard as a percentage of actual output.', 'Only the gap is asked for, and the base is the standard.'),
      ],
      format: PERCENT,
    });
  }),
  verify(q) {
    const s = readNumber(cellsOf(q, 0)[1]);
    const a = readNumber(cellsOf(q, 1)[1]);
    return q.prompt.text.includes(a > s ? 'above the standard' : 'below the standard') && shows(q, (Math.abs(a - s) / s) * 100);
  },
};

const HEADS = ['Wages', 'Power', 'Rent of tools', 'Packing', 'Transport', 'Repairs', 'Training', 'Printing'] as const;

/** Rows of [budget, actual] whose gap is over the limit. */
const beyond = (rows: readonly (readonly [number, number])[], limit: number) => rows.flatMap(([b, a], i) => (Math.abs(a - b) * 100 > limit * b ? [i] : []));

export const exceptionTemplate: Template<McqQuestion> = {
  ...numericMeta('M06', 'exception-report', 'c5', 'complex'),
  generate: withRetries((rng): McqBody | null => {
    const limit = rng.pick([5, 8, 10]);
    const heads = rng.shuffle(HEADS).slice(0, 4);
    const side = () => rng.pick([1, -1]);
    // 0: beyond the limit on a small budget; 1: the largest gap in rupees, but within the limit; 2 and 3: small gaps
    const flip = rng.pick([true, false]); // so that the answer is not always the smallest budget
    const small = flip ? rng.step(70000, 120000, 10000) : rng.step(20000, 60000, 10000);
    const large = rng.step(500000, 900000, 100000);
    const mids = [flip ? rng.step(20000, 60000, 10000) : rng.step(100000, 200000, 20000), rng.step(210000, 300000, 10000)] as const;
    const over = small + side() * small * ((limit + rng.int(3, 8)) / 100);
    const big = large + side() * large * ((limit - rng.int(1, 2)) / 100);
    const m0 = mids[0] + side() * mids[0] * (rng.int(1, 3) / 100);
    const m1 = mids[1] + side() * mids[1] * (rng.int(1, 3) / 100);
    const rows: [number, number][] = [[small, over], [large, big], [mids[0], m0], [mids[1], m1]].map(([b, a]) => [b ?? 0, Math.round(a ?? 0)]);
    const gaps = rows.map(([b, a]) => Math.abs(a - b));
    if ((gaps[1] ?? 0) < 1.5 * Math.max(gaps[0] ?? 0, gaps[2] ?? 0, gaps[3] ?? 0)) return null;
    if (beyond(rows, limit).join() !== '0') return null;
    const pct = (i: number) => Number(toDecimals(((gaps[i] ?? 0) * 100) / (rows[i]?.[0] ?? 1), 2));
    const name = (i: number) => heads[i] ?? '';
    const order = rng.shuffle([0, 1, 2, 3]);
    return textMcq(rng, {
      prompt: rich(`At ${rng.pick(COMPANIES)}, a cost is reported to the manager only if it differs from the budget by more than ${limit}% of the budget, either way. Which cost should be reported?`, [
        table(['Cost', 'Budget', 'Actual'], order.map((i) => [name(i), formatRupees(rows[i]?.[0] ?? 0), formatRupees(rows[i]?.[1] ?? 0)])),
      ]),
      conventions: [],
      hints: [`Work out ${limit}% of each budget and compare it with the gap.`],
      working: order.map((i) => ({ title: name(i), text: `Gap ${formatRupees(gaps[i] ?? 0)} = ${pct(i)}% of the budget` })),
      explanation: `${name(0)} differs by ${pct(0)}%, which is beyond the limit of ${limit}%. The others are within it, however large they look in rupees.`,
      correct: name(0),
      errors: [
        err(name(1), 'Chose the largest gap in rupees.', `Its gap is only ${pct(1)}% of its budget, which is within the limit.`, true),
        err(name(2), 'Reported a small gap.', `Its gap is ${pct(2)}% of its budget, which is within the limit.`),
        err(name(3), 'Reported a small gap.', `Its gap is ${pct(3)}% of its budget, which is within the limit.`),
      ],
    });
  }),
  verify(q) {
    const limit = Number(/more than (\d+)% of the budget/.exec(q.prompt.text)?.[1]);
    const rows = [0, 1, 2, 3].map((r) => [readNumber(cellsOf(q, r)[1]), readNumber(cellsOf(q, r)[2])] as const);
    const out = beyond(rows, limit);
    return out.length === 1 && answerText(q) === cellsOf(q, out[0] ?? 0)[0];
  },
};

export const targetVolumeTemplate: Template<McqQuestion> = {
  ...numericMeta('M06', 'target-volume', 'c7', 'complex'),
  generate: withRetries((rng): McqBody | null => {
    const variable = rng.step(40, 200, 10);
    const margin = rng.step(20, 100, 10);
    const price = variable + margin;
    const evenUnits = rng.step(1000, 5000, 100);
    const extra = rng.step(200, 2000, 100);
    const fixed = evenUnits * margin;
    const profit = extra * margin;
    return numericMcq(rng, {
      prompt: rich(`${rng.pick(COMPANIES)} uses break-even analysis to set its sales target. How many units must it sell to earn the target profit?`, [
        table(['Item', 'Amount'], [
          ['Selling price per unit', formatRupees(price)],
          ['Variable cost per unit', formatRupees(variable)],
          ['Fixed cost', formatRupees(fixed)],
          ['Target profit', formatRupees(profit)],
        ]),
      ]),
      conventions: [],
      hints: ['Each unit sold first helps to cover fixed cost and then adds to profit.'],
      working: [
        { title: 'Contribution per unit', text: `${formatRupees(price)} − ${formatRupees(variable)} = ${formatRupees(margin)}` },
        { title: 'Units', text: `(${formatRupees(fixed)} + ${formatRupees(profit)}) ÷ ${formatRupees(margin)} = ${count(evenUnits + extra)}` },
      ],
      explanation: `Each unit leaves ${formatRupees(margin)} after its variable cost. Covering the fixed cost takes ${count(evenUnits)} units, and the profit takes ${count(extra)} more.`,
      answer: evenUnits + extra,
      errors: [
        err(evenUnits, 'Stopped at the break-even point.', 'At that volume there is no profit; the target profit needs more units.', true),
        err((fixed + profit) / price, 'Divided by the selling price.', 'Part of the price goes to pay the variable cost.'),
        err((fixed + profit) / variable, 'Divided by the variable cost.', 'Contribution, not cost, covers fixed cost and profit.'),
        err(extra, 'Left out the fixed cost.', 'Fixed cost must be covered before any profit is earned.'),
        err(Math.abs(evenUnits - extra), 'Took away the profit.', 'Profit is added to the fixed cost to be covered.'),
      ],
      format: COUNT,
    });
  }),
  verify(q) {
    const [p, v, f, t] = [0, 1, 2, 3].map((r) => readNumber(cellsOf(q, r)[1])) as [number, number, number, number];
    return shows(q, (f + t) / (p - v));
  },
};
