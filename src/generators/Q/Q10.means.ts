/**
 * Q10 means templates: arithmetic and geometric means and inserting means (c5). Each verify works
 * from the printed question by a different route: stepping through the inserted terms, or testing
 * the answer against the defining property.
 */
import type { McqQuestion } from '@/content/types';
import { rich } from '@/content/rich';
import { isWhole } from '@/engine/math/money';
import type { Template } from '../api';
import {
  AP_RULE,
  COUNT,
  GP_RULE,
  answerText,
  answerValue,
  count,
  err,
  mcqMeta,
  numbersIn,
  numericMcq,
  ordinal,
  person,
  textMcq,
  wholeSlips,
  withRetries,
  type McqBody,
} from './Q10.shared';

/** Pairs p < q of the same parity, so (p² + q²) ÷ 2 is whole. */
function sameParityPair(rng: { int(a: number, b: number): number }, max: number): [number, number] | null {
  const p = rng.int(1, max - 2);
  const q = p + 2 * rng.int(1, Math.floor((max - p) / 2));
  return q <= max ? [p, q] : null;
}

// ---------------------------------------------------------------- c5: AM or GM of two numbers

export const amOrGmTemplate: Template<McqQuestion> = {
  ...mcqMeta('am-or-gm-of-two', 'c5', 'easy', 2),
  generate: withRetries((rng): McqBody | null => {
    const s = rng.pick([1, 1, 2, 3]);
    const pair = sameParityPair(rng, 9);
    if (pair === null) return null;
    const [p, q] = pair;
    const x = (s * p) ** 2;
    const y = (s * q) ** 2;
    const gm = s * s * p * q;
    const am = (x + y) / 2;
    const askGm = rng.bool();
    const name = askGm ? 'geometric mean' : 'arithmetic mean';
    const text = askGm
      ? rng.pick([
          `What is the ${name} of ${count(x)} and ${count(y)}?`,
          `The numbers ${count(x)}, G and ${count(y)} are in geometric progression, with G positive. Find G.`,
          `${person(rng)} needs the ${name} of ${count(x)} and ${count(y)}. What is it?`,
        ])
      : rng.pick([
          `What is the ${name} of ${count(x)} and ${count(y)}?`,
          `The numbers ${count(x)}, A and ${count(y)} are in arithmetic progression. Find A.`,
          `${person(rng)} needs the ${name} of ${count(x)} and ${count(y)}. What is it?`,
        ]);
    return numericMcq(rng, {
      prompt: rich(text),
      conventions: [askGm ? 'The geometric mean of two positive numbers is the positive square root of their product.' : 'The arithmetic mean of two numbers is half their sum.'],
      hints: askGm ? ['GM of a and b = √(ab).', 'Multiply the numbers first, then take the square root.'] : ['AM of a and b = (a + b) ÷ 2.'],
      working: askGm
        ? [
            { title: 'Product', text: `${count(x)} × ${count(y)} = ${count(x * y)}` },
            { title: 'Square root', text: `√${count(x * y)} = ${count(gm)}` },
          ]
        : [{ title: 'Half the sum', text: `(${count(x)} + ${count(y)}) ÷ 2 = ${count(am)}` }],
      explanation: askGm
        ? `${count(x)}, ${count(gm)}, ${count(y)} have the same ratio at each step, so the geometric mean is ${count(gm)}.`
        : `${count(x)}, ${count(am)}, ${count(y)} rise by the same amount at each step, so the arithmetic mean is ${count(am)}.`,
      answer: askGm ? gm : am,
      errors: askGm
        ? [
            err(am, 'Found the arithmetic mean instead.', 'The geometric mean is √(ab), not (a + b) ÷ 2.', true),
            err((y - x) / 2, 'Halved the difference.', 'Neither mean is half the difference of the numbers.'),
            err(s * (p + q), 'Added the square roots.', `√(ab) = √a × √b, not √a + √b.`),
          ]
        : [
            err(gm, 'Found the geometric mean instead.', 'The arithmetic mean is (a + b) ÷ 2, not √(ab).', true),
            err(x + y, 'Did not halve the sum.', 'The arithmetic mean is the sum divided by 2.'),
            err((y - x) / 2, 'Halved the difference.', 'The arithmetic mean is half the sum.'),
            ...(y % 2 === 0 ? [err(x + y / 2, `Wrote ${count(x)} + ${count(y)} ÷ 2 and halved only the second number.`, 'The whole sum is halved: (a + b) ÷ 2.')] : []),
          ],
      format: COUNT,
    });
  }),
  verify(q) {
    const [x, y] = numbersIn(q.prompt.text);
    if (x === undefined || y === undefined) return false;
    const v = answerValue(q);
    const isGm = /geometric/.test(q.prompt.text);
    // A mean is the middle term: equal ratios for the GM, equal steps for the AM.
    return isGm ? v > 0 && v * v === x * y : v - x === y - v;
  },
};

// ---------------------------------------------------------------- c5: inserting means

const root = (k: number) => (k === 2 ? 'square root' : k === 3 ? 'cube root' : `${ordinal(k)} root`);

export const insertAmsTemplate: Template<McqQuestion> = {
  ...mcqMeta('insert-arithmetic-means', 'c5', 'medium'),
  generate: withRetries((rng): McqBody | null => {
    const k = rng.int(3, 6);
    const u = rng.int(1, 5);
    const a = rng.int(2, 60);
    const b = a + k * (k + 1) * u;
    const d = k * u;
    const j = rng.int(1, k);
    const ans = a + j * d;
    const text = rng.pick([
      `${k} arithmetic means are inserted between ${a} and ${count(b)}. What is the ${ordinal(j)} of these means?`,
      `${person(rng)} inserts ${k} numbers between ${a} and ${count(b)} so that all ${k + 2} numbers form an arithmetic progression. What is the ${ordinal(j)} number inserted?`,
    ]);
    const errors = [
      err(a + (j * (b - a)) / k, `Divided the gap by ${k}, the number of means.`, `${k} means make ${k + 1} equal steps from ${a} to ${count(b)}.`, true),
      err(a + (j - 1) * d, `Counted ${a} as the first mean.`, `The means come after ${a}; the ${ordinal(j)} mean is ${j} ${j === 1 ? 'step' : 'steps'} from it.`),
      err(a + (k + 1 - j) * d, `Counted the means from ${count(b)} downwards.`, `The ${ordinal(j)} mean is counted from ${a}.`),
    ];
    if (isWhole((a + b) / 2)) errors.push(err((a + b) / 2, `Took the mean of ${a} and ${count(b)}.`, 'That is the middle of the progression, not the asked mean unless it happens to sit in the middle.'));
    return numericMcq(rng, {
      prompt: rich(text),
      conventions: [AP_RULE],
      hints: [`With the two ends, there are ${k + 2} terms, so ${k + 1} common differences.`, `d = (${count(b)} − ${a}) ÷ ${k + 1}.`],
      working: [
        { title: 'Common difference', text: `(${count(b)} − ${a}) ÷ (${k} + 1) = ${d}` },
        { title: `The ${ordinal(j)} mean`, text: `${a} + ${j} × ${d} = ${count(ans)}` },
      ],
      explanation: `The means step from ${a} to ${count(b)} in ${k + 1} equal steps of ${d}, so the ${ordinal(j)} mean is ${count(ans)}.`,
      answer: ans,
      errors: wholeSlips(errors),
      format: COUNT,
    });
  }),
  verify(q) {
    const t = q.prompt.text;
    const [k, a, b] = numbersIn(t);
    const j = Number(/(\d+)(?:st|nd|rd|th) (?:of these means|number inserted)/.exec(t)?.[1]);
    if (k === undefined || a === undefined || b === undefined) return false;
    const d = (b - a) / (k + 1);
    let term = a;
    for (let i = 0; i < j; i++) term += d;
    return answerValue(q) === term;
  },
};

export const insertGmsTemplate: Template<McqQuestion> = {
  ...mcqMeta('insert-geometric-means', 'c5', 'medium'),
  generate: withRetries((rng): McqBody | null => {
    const r = rng.pick([2, 3]);
    const k = rng.int(2, r === 2 ? 4 : 3);
    const a = rng.int(1, 9);
    const b = a * r ** (k + 1);
    const j = rng.int(1, k);
    const ans = a * r ** j;
    const text = rng.pick([
      `${k} geometric means are inserted between ${a} and ${count(b)}. What is the ${ordinal(j)} of these means?`,
      `${person(rng)} inserts ${k} positive numbers between ${a} and ${count(b)} so that all ${k + 2} numbers form a geometric progression. What is the ${ordinal(j)} number inserted?`,
    ]);
    const wrongR = (b / a) ** (1 / k);
    return numericMcq(rng, {
      prompt: rich(text),
      conventions: [GP_RULE, 'The means are positive.'],
      hints: [`With the two ends there are ${k + 2} terms, so ${count(b)} = ${a} × r^${k + 1}.`, `r^${k + 1} = ${count(b)} ÷ ${a}.`],
      working: [
        { title: 'Common ratio', text: `r^${k + 1} = ${count(b)} ÷ ${a} = ${count(b / a)}, so r = ${r}` },
        { title: `The ${ordinal(j)} mean`, text: `${a} × ${r}^${j} = ${count(ans)}` },
      ],
      explanation: `The means multiply ${a} up to ${count(b)} in ${k + 1} equal steps of × ${r}, so the ${ordinal(j)} mean is ${count(ans)}.`,
      answer: ans,
      errors: wholeSlips([
        err(a + (j * (b - a)) / (k + 1), 'Inserted arithmetic means instead.', 'Geometric means make equal ratios between the terms, not equal differences.', true),
        err(a * r ** (j - 1), `Counted ${a} as the first mean.`, `The means come after ${a}; the ${ordinal(j)} mean is ${a} × r^${j}.`),
        err(a * r ** (k + 1 - j), `Counted the means from ${count(b)} downwards.`, `The ${ordinal(j)} mean is counted from ${a}.`),
        err(a * wrongR ** j, `Took r as the ${root(k)} of ${count(b / a)}.`, `${k} means make ${k + 1} steps, so r is the ${root(k + 1)}.`),
        err(a * j * r, `Multiplied ${a} by ${j} × ${r} instead of by ${r}^${j}.`, `Each step multiplies by ${r} again, so ${j} steps multiply by ${r}^${j}.`),
      ]),
      format: COUNT,
    });
  }),
  verify(q) {
    const t = q.prompt.text;
    const [k, a, b] = numbersIn(t);
    const j = Number(/(\d+)(?:st|nd|rd|th) (?:of these means|number inserted)/.exec(t)?.[1]);
    if (k === undefined || a === undefined || b === undefined) return false;
    for (let r = 2; r <= 9; r++) {
      let end = a;
      for (let i = 0; i <= k; i++) end *= r;
      if (end !== b) continue;
      let term = a;
      for (let i = 0; i < j; i++) term *= r;
      return answerValue(q) === term;
    }
    return false;
  },
};

// ---------------------------------------------------------------- c5: the numbers from their means

export const numbersFromMeansTemplate: Template<McqQuestion> = {
  ...mcqMeta('numbers-from-am-gm', 'c5', 'complex'),
  generate: withRetries((rng): McqBody | null => {
    const m = rng.int(1, 5);
    const pair = sameParityPair(rng, 9);
    if (pair === null) return null;
    const [p, q] = pair;
    const x = m * p * p;
    const y = m * q * q;
    const am = (x + y) / 2;
    const gm = m * p * q;
    const both = (u: number, v: number) => `${count(Math.min(u, v))} and ${count(Math.max(u, v))}`;
    const text = rng.pick([
      `The arithmetic mean of two positive numbers is ${count(am)} and their geometric mean is ${count(gm)}. What are the two numbers?`,
      `Two positive numbers have arithmetic mean ${count(am)} and geometric mean ${count(gm)}. Find them.`,
    ]);
    return textMcq(rng, {
      prompt: rich(text),
      conventions: ['The geometric mean is the positive square root of the product.'],
      hints: [`Sum = 2 × AM = ${count(2 * am)}; product = GM² = ${count(gm * gm)}.`, `The numbers are the roots of t² − ${count(2 * am)}t + ${count(gm * gm)} = 0.`],
      working: [
        { title: 'Sum and product', text: `Sum ${count(2 * am)}; product ${count(gm)}² = ${count(gm * gm)}` },
        { title: 'Half the difference', text: `√(${count(am)}² − ${count(gm)}²) = √${count(am * am - gm * gm)} = ${count((y - x) / 2)}` },
        { title: 'The numbers', text: `${count(am)} − ${count((y - x) / 2)} = ${count(x)} and ${count(am)} + ${count((y - x) / 2)} = ${count(y)}` },
      ],
      explanation: `${count(x)} and ${count(y)} add up to ${count(2 * am)}, so their AM is ${count(am)}, and multiply to ${count(gm * gm)}, so their GM is ${count(gm)}.`,
      correct: both(x, y),
      errors: [
        err(both(am - gm, am + gm), 'Took the numbers as AM − GM and AM + GM.', `The numbers are AM ± √(AM² − GM²), here ${count(am)} ± ${count((y - x) / 2)}.`, true),
        err(both(gm, am), 'Gave the two means themselves.', 'The means describe the numbers; they are not the numbers.'),
        err(both(gm, 2 * am - gm), 'Took the GM as one of the numbers.', `${count(gm)} and ${count(2 * am - gm)} add up to ${count(2 * am)} but do not multiply to ${count(gm * gm)}.`),
      ],
    });
  }),
  verify(q) {
    const [am, gm] = numbersIn(q.prompt.text);
    const [u, v] = numbersIn(answerText(q));
    if (am === undefined || gm === undefined || u === undefined || v === undefined) return false;
    return u + v === 2 * am && u * v === gm * gm;
  },
};
