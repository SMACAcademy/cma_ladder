/**
 * Q24 probable error of r (c8): its size, and the limits it sets around r. The number of pairs is a
 * perfect square, so √n is whole. Each verify works from the printed r and n with its own arithmetic.
 */
import type { McqQuestion } from '@/content/types';
import { rich } from '@/content/rich';
import type { Rng } from '../rng';
import type { Template } from '../api';
import { answerText, err, textMcq, withRetries, type McqBody } from '../shared/objective';
import { PAIR_SCENES, fixed, mcqMeta } from './Q24.shared';

const PE = 'The probable error of r is 0.6745 × (1 − r²) ÷ √n, where n is the number of pairs.';
const SIZES = [16, 25, 36, 49, 64, 81, 100];
const VALUES = [0.4, 0.5, 0.55, 0.6, 0.65, 0.7, 0.75, 0.8, 0.85, 0.9];
const probable = (r: number, n: number) => (0.6745 * (1 - r * r)) / Math.sqrt(n);

/** A sentence that states r and n, with their values. */
function facts(rng: Rng) {
  const scene = rng.pick(PAIR_SCENES);
  const n = rng.pick(SIZES);
  const r = rng.pick(VALUES) * scene.sign;
  return { n, r, text: `For ${n} pairs of values of ${scene.xn} and ${scene.yn}, the coefficient of correlation is r = ${fixed(r, 2)}.` };
}

const nOf = (q: McqQuestion) => Number(/For (\d+) pairs/.exec(q.prompt.text)?.[1]);
const rOf = (q: McqQuestion) => Number(/r = (−?\d\.\d+)/.exec(q.prompt.text)?.[1]?.replace('−', '-'));

export const probableErrorTemplate: Template<McqQuestion> = {
  ...mcqMeta('probable-error', 'c8', 'medium'),
  generate: withRetries((rng): McqBody | null => {
    const { n, r, text } = facts(rng);
    const a = Math.abs(r);
    const root = Math.sqrt(n);
    const p4 = (v: number) => fixed(v + 1e-10, 4);
    return textMcq(rng, {
      prompt: rich(`${text} Find the probable error of r.`),
      conventions: [PE, 'Give the answer correct to four decimal places.'],
      hints: ['Square r first; the sign of r does not matter.', `√${n} = ${root}.`],
      working: [
        { title: 'Unexplained share', text: `1 − r² = 1 − ${p4(r * r)} = ${p4(1 - r * r)}` },
        { title: 'Probable error', text: `0.6745 × ${p4(1 - r * r)} ÷ ${root} = ${p4(probable(r, n))}` },
      ],
      explanation: `0.6745 × ${p4(1 - r * r)} ÷ ${root} = ${p4(probable(r, n))}. The closer r is to 1 or −1, and the more pairs there are, the smaller it gets.`,
      correct: p4(probable(r, n)),
      errors: [
        err(p4((1 - r * r) / root), 'Left out 0.6745: that is the standard error of r.', 'The probable error is 0.6745 times the standard error.', true),
        err(p4((0.6745 * (1 - r * r)) / n), 'Divided by n instead of √n.', `The formula has √${n} = ${root} under the line.`),
        err(p4((0.6745 * (1 - a)) / root), 'Used r in place of r².', `1 − r² is ${p4(1 - r * r)}, not ${p4(1 - a)}.`),
        err(p4((0.6745 * r * r) / root), 'Used r² in place of 1 − r².', 'The probable error grows with the share left unexplained, 1 − r².'),
      ],
    });
  }),
  verify(q) {
    const want = 0.6745 * (1 - rOf(q) ** 2) * nOf(q) ** -0.5;
    return Math.abs(Number(answerText(q)) - want) <= 0.5e-4 + 1e-9;
  },
};

const LIMITS = 'The limits for r are r − probable error and r + probable error.';

export const probableErrorLimitsTemplate: Template<McqQuestion> = {
  ...mcqMeta('probable-error-limits', 'c8', 'complex'),
  generate: withRetries((rng): McqBody | null => {
    const { n, r, text } = facts(rng);
    const p = probable(r, n);
    const root = Math.sqrt(n);
    // Near a half at the third place the two limits could be read either way: draw again.
    if (Math.abs(((p * 1000) % 1) - 0.5) < 0.02) return null;
    const span = (e: number) => `${fixed(r - e, 3)} to ${fixed(r + e, 3)}`;
    const se = (1 - r * r) / root;
    const worst = Math.abs(r) + Math.max(se, (0.6745 * (1 - Math.abs(r))) / root);
    if (worst >= 1) return null;
    return textMcq(rng, {
      prompt: rich(`${text} Between which limits, set by the probable error, is the coefficient expected to lie?`),
      conventions: [PE, LIMITS, 'Give each limit correct to three decimal places.'],
      hints: [`Find the probable error with √${n} = ${root}, then go that far on each side of r.`],
      working: [
        { title: 'Probable error', text: `0.6745 × (1 − ${fixed(r * r, 4)}) ÷ ${root} = ${fixed(p, 4)}` },
        { title: 'Limits', text: `${fixed(r, 2)} − ${fixed(p, 4)} and ${fixed(r, 2)} + ${fixed(p, 4)}` },
      ],
      explanation: `The probable error is ${fixed(p, 4)}, so the limits are ${span(p)}.`,
      correct: span(p),
      errors: [
        err(span(se), 'Left out 0.6745 and used the standard error.', 'The probable error is 0.6745 times the standard error, so the limits are closer to r.', true),
        err(span((0.6745 * (1 - r * r)) / n), 'Divided by n instead of √n.', `The formula has √${n} = ${root} under the line.`),
        err(span((0.6745 * (1 - Math.abs(r))) / root), 'Used r in place of r².', `1 − r² is ${fixed(1 - r * r, 4)}.`),
      ],
    });
  }),
  verify(q) {
    const [r, n] = [rOf(q), nOf(q)];
    const [lo, hi] = answerText(q).split(' to ').map((s) => Number(s.replace('−', '-')));
    const p = 0.6745 * (1 - r ** 2) * n ** -0.5;
    return Math.abs((lo ?? NaN) - (r - p)) <= 0.5e-3 + 1e-9 && Math.abs((hi ?? NaN) - (r + p)) <= 0.5e-3 + 1e-9;
  },
};
