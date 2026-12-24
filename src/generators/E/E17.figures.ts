/**
 * E17 figure templates on the supply and value of money (c12): adding up M1, M2 or M3, and the fall in the
 * value of money when prices rise. Every wrong option is the exact result of a named slip, and each verify
 * works the answer out again from the printed figures.
 */
import { toDecimals } from '@/engine/math/round';
import type { CommonError, McqQuestion } from '@/content/types';
import { rich, table } from '@/content/rich';
import type { Template } from '../api';
import { CRORE, ILLUSTRATIVE, answerText, count, crore, economy, err, mcqMeta, numericMcq, readNumber, withRetries, type McqBody, type OptionFormat } from './E17.shared';

/** The parts of the money supply, with the narrowest measure that contains each. */
export const PARTS = [
  ['Currency with the public', 1],
  ['Demand deposits with banks', 1],
  ['Other deposits with the Reserve Bank', 1],
  ['Savings deposits, the part counted as time deposits', 2],
  ['Certificates of deposit issued by banks', 2],
  ['Term deposits maturing within one year', 2],
  ['Term deposits of over one year', 3],
  ['Call and term borrowings of banks', 3],
] as const;

export const aggregateTemplate: Template<McqQuestion> = {
  ...mcqMeta('monetary-aggregate', 'c12', 'medium', 2),
  generate: withRetries((rng): McqBody | null => {
    const values = [rng.step(2000, 6000, 100), rng.step(1500, 5000, 100), rng.step(50, 300, 10), rng.step(1000, 4000, 100), rng.step(200, 900, 50), rng.step(1000, 4000, 100), rng.step(3000, 9000, 100), rng.step(200, 900, 50)];
    const total = (level: number) => PARTS.reduce((sum, [, l], i) => (l <= level ? sum + (values[i] as number) : sum), 0);
    const level = rng.pick([1, 2, 3]);
    const [m1, m2, m3] = [total(1), total(2), total(3)];
    const answer = total(level);
    const [currency, , other] = values as [number, number, number];
    const others: Record<number, CommonError<number>[]> = {
      1: [
        err(currency, 'Counted currency alone.', 'Demand deposits and other deposits belong to M1 as well.', true),
        err(m2, 'Went on to M2.', 'Savings, certificates and term deposits within a year are not in M1.'),
        err(currency + other, 'Left out demand deposits.', 'Demand deposits can be spent at once and are part of M1.'),
      ],
      2: [
        err(m1, 'Stopped at M1.', 'M2 adds the savings part, certificates of deposit and term deposits within one year.', true),
        err(m3, 'Went on to M3.', 'Term deposits of over one year and bank borrowings enter only in M3.'),
        err(m2 - m1, 'Gave only what M2 adds.', 'M2 contains the whole of M1.'),
      ],
      3: [
        err(m2, 'Stopped at M2.', 'M3 adds term deposits of over one year and call and term borrowings of banks.', true),
        err(m3 - m2, 'Gave only what M3 adds.', 'M3 contains the whole of M2.'),
        err(m3 - m1, 'Left out M1.', 'M3 contains M2, and M2 contains M1.'),
      ],
    };
    const parts = PARTS.flatMap(([, l], i) => (l <= level ? [count(values[i] as number)] : []));
    return numericMcq(rng, {
      prompt: rich(`The figures below are for the imaginary economy of ${economy(rng)}. What is M${level}?`, [
        table(['Item', '₹ crore'], PARTS.map(([name], i) => [name, count(values[i] as number)])),
      ]),
      conventions: ['M1, M2 and M3 here are the Reserve Bank’s newer measures of the money supply, also written NM1, NM2 and NM3, each wider than the one before. Post office savings are not part of them.', ILLUSTRATIVE],
      hints: ['M1 is ready to spend. M2 adds savings and deposits up to one year. M3 adds the longer ones.'],
      working: [{ title: `Items in M${level}`, text: `${parts.join(' + ')} = ${count(answer)}` }],
      explanation: `M${level} is ${crore(answer)}. For these figures M1 is ${crore(m1)}, M2 is ${crore(m2)} and M3 is ${crore(m3)}. Each measure contains the one before it.`,
      answer,
      errors: others[level] ?? [],
      format: CRORE,
    });
  }, 40),
  verify(q) {
    const level = Number(/What is M(\d)/.exec(q.prompt.text)?.[1]);
    const rows = q.prompt.tables?.[0]?.rows ?? [];
    let sum = 0;
    for (const [name, value] of rows) {
      const part = PARTS.find(([n]) => n === name);
      if (!part) return false;
      if (part[1] <= level) sum += readNumber(value ?? '');
    }
    return readNumber(answerText(q)) === sum;
  },
};

const PERCENT: OptionFormat = {
  dp: 1,
  text: (n) => `${toDecimals(n, 1)}%`,
  roundingNote: 'Percentages in the options are rounded to one decimal place.',
};

export const valueOfMoneyTemplate: Template<McqQuestion> = {
  ...mcqMeta('fall-in-value-of-money', 'c12', 'medium'),
  generate: withRetries((rng): McqBody | null => {
    const before = rng.pick([110, 120, 125, 140, 150, 160, 180, 200]);
    const after = before + rng.step(15, 240, 5);
    const answer = (1 - before / after) * 100;
    if (answer < 8 || Math.abs(answer * 10 - Math.round(answer * 10)) > 1e-9) return null;
    const rise = ((after - before) / before) * 100;
    return numericMcq(rng, {
      prompt: rich(`In the imaginary economy of ${economy(rng)}, the price index moves from ${before} to ${after}. By how much does the value of money fall?`),
      conventions: ['The value of money is 1 ÷ P, where P is the price level.', ILLUSTRATIVE],
      hints: ['Compare what a rupee buys after the rise with what it bought before.'],
      working: [
        { title: 'Value after ÷ value before', text: `(1 ÷ ${after}) ÷ (1 ÷ ${before}) = ${before} ÷ ${after} = ${toDecimals(100 - answer, 1)}%` },
        { title: 'Fall', text: `100% − ${toDecimals(100 - answer, 1)}% = ${toDecimals(answer, 1)}%` },
      ],
      explanation: `A rupee now buys ${toDecimals(100 - answer, 1)}% of what it bought before, so its value has fallen by ${toDecimals(answer, 1)}%.`,
      answer,
      errors: [
        err(rise, 'Gave the rise in prices.', 'The value of money is the inverse of the price level, so it falls by a smaller percentage than prices rise.', true),
        err(100 - answer, 'Gave the value that is left.', 'The question asks how much of the value has gone.'),
        err(after - before, 'Took the change in index points for a percentage.', 'A change in points must be compared with the index itself.'),
      ],
      format: PERCENT,
      minGap: 2,
    });
  }, 200),
  verify(q) {
    const m = /from (\d+) to (\d+)/.exec(q.prompt.text);
    const [before, after] = [Number(m?.[1]), Number(m?.[2])];
    return Math.abs(readNumber(answerText(q)) - (100 * (after - before)) / after) < 0.051;
  },
};
