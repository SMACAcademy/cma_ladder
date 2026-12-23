/**
 * Q11 product-set templates: ordered pairs and the size of A × B (c5). Each verify lists the pairs of
 * the printed sets and reads the answer off the list.
 */
import type { CommonError, McqQuestion } from '@/content/types';
import { rich } from '@/content/rich';
import type { Template } from '../api';
import {
  PAIRS_ORDERED,
  answerText,
  count,
  err,
  mcqMeta,
  pairText,
  pairsIn,
  person,
  readNumber,
  sample,
  setText,
  setsIn,
  textMcq,
  withRetries,
  type Elem,
  type McqBody,
} from './Q11.shared';

const LETTERS: readonly string[] = ['a', 'b', 'c', 'd', 'p', 'q', 'r', 's', 'x', 'y', 'z'];

/** Every ordered pair of two printed sets, by listing. */
function product(A: readonly string[], B: readonly string[]): string[] {
  return A.flatMap((a) => B.map((b) => `${a},${b}`));
}

// ---------------------------------------------------------------- c5: which pair is in A × B

export const orderedPairTemplate: Template<McqQuestion> = {
  ...mcqMeta('ordered-pair', 'c5', 'easy'),
  generate: withRetries((rng): McqBody | null => {
    const who = person(rng);
    const A = sample(rng, [1, 2, 3, 4, 5, 6, 7, 8, 9], rng.int(2, 4));
    const B = sample(rng, LETTERS, rng.int(2, 3));
    const flip = rng.bool();
    // The product asked for, and its first and second sets.
    const [first, second, name] = flip ? [B, A, 'B × A'] : [A, B, 'A × B'];
    const [x1, x2] = sample(rng, first as Elem[], 2) as [Elem, Elem];
    const [y1, y2] = (second.length >= 2 ? sample(rng, second as Elem[], 2) : [second[0], second[0]]) as [Elem, Elem];
    const errors: CommonError<string>[] = [
      err(pairText(y1, x1), 'Wrote the pair the wrong way round.', `In ${name} the first entry comes from ${name[0]} and the second from ${name[4]}.`, true),
      err(pairText(x1, x2), `Took both entries from ${name[0]}.`, `The second entry of a pair in ${name} must come from ${name[4]}.`),
      err(pairText(y1, y2), `Took both entries from ${name[4]}.`, `The first entry of a pair in ${name} must come from ${name[0]}.`),
    ];
    return textMcq(rng, {
      prompt: rich(`${rng.pick([`${who} is given`, `In a class test, ${who} sees`, `A worksheet for ${who} lists`])} A = ${setText(A)} and B = ${setText(B)}. Which ordered pair is an element of ${name}?`),
      conventions: [PAIRS_ORDERED],
      hints: [`${name} holds every pair whose first entry is from ${name[0]} and whose second entry is from ${name[4]}.`],
      working: [{ title: 'Check each entry', text: `${pairText(x1, y1)}: ${x1} is in ${name[0]} and ${y1} is in ${name[4]}.` }],
      explanation: `${pairText(x1, y1)} has its first entry from ${name[0]} and its second from ${name[4]}, so it is in ${name}.`,
      correct: pairText(x1, y1),
      errors,
    });
  }),
  verify(q) {
    const sets = setsIn(q.prompt.text);
    const A = sets.get('A');
    const B = sets.get('B');
    const name = /element of ([AB]) × ([AB])\?/.exec(q.prompt.text);
    if (!A || !B || !name) return false;
    const pick = (l: string | undefined) => (l === 'A' ? A : B);
    const all = new Set(product(pick(name[1]), pick(name[2])));
    const hits = q.options.filter((o) => {
      const p = pairsIn(o.text)[0];
      return p !== undefined && all.has(`${p[0]},${p[1]}`);
    });
    return hits.length === 1 && hits[0]?.id === q.answer;
  },
};

// ---------------------------------------------------------------- c5: products of overlapping sets

export const productIntersectionTemplate: Template<McqQuestion> = {
  ...mcqMeta('product-of-overlaps', 'c5', 'medium', 2),
  generate: withRetries((rng): McqBody | null => {
    const who = person(rng);
    const pool = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
    const cap = rng.bool();
    let text: string;
    let correct: number;
    let steps: string;
    let errors: CommonError<string>[];
    let sets: string;
    if (cap) {
      const k = rng.int(2, 4);
      const common = sample(rng, pool, k);
      const rest = rng.shuffle(pool.filter((x) => !common.includes(x)));
      const A = [...common, ...rest.slice(0, rng.int(1, 3))];
      const B = [...common, ...rest.slice(3, 3 + rng.int(1, 3))];
      sets = `A = ${setText(A)} and B = ${setText(B)}`;
      text = 'How many elements does (A × B) ∩ (B × A) have?';
      correct = k * k;
      steps = `A pair is in both products when each entry is in A and in B, that is in A ∩ B = ${setText(common)}; so n = ${k} × ${k} = ${correct}`;
      errors = [
        err(count(k), 'Counted only the pairs with equal entries.', `Any pair of elements of A ∩ B works, such as (${common[0]}, ${common[1]}).`, true),
        err(count(A.length * B.length), 'Counted all of A × B.', 'A pair must lie in both products, so both entries must be in A ∩ B.'),
        err(count(k * (k - 1)), 'Left out the pairs with equal entries.', `Pairs such as (${common[0]}, ${common[0]}) are in both products too.`),
        err(count(2 * k), 'Doubled the size of A ∩ B.', `The pairs number n(A ∩ B) × n(A ∩ B) = ${k}².`),
      ];
    } else {
      const shared = rng.int(1, 3);
      const all = rng.shuffle(pool);
      const A = sample(rng, LETTERS, rng.int(2, 4));
      const common = all.slice(0, shared);
      const B = [...common, ...all.slice(shared, shared + rng.int(1, 3))];
      const C = [...common, ...all.slice(6, 6 + rng.int(1, 3))];
      const union = [...new Set([...B, ...C])];
      sets = `A = ${setText(A)}, B = ${setText(B)} and C = ${setText(C)}`;
      text = 'How many elements does A × (B ∪ C) have?';
      correct = A.length * union.length;
      steps = `B ∪ C = ${setText(union)} has ${union.length} elements; n = ${A.length} × ${union.length} = ${correct}`;
      errors = [
        err(count(A.length * (B.length + C.length)), 'Did not take out the elements common to B and C.', `${common.length === 1 ? `${common[0]} is` : `Each of ${[...common].sort((x, y) => x - y).join(', ')} is`} in both B and C but is counted once in B ∪ C.`, true),
        err(count(A.length + union.length), 'Added the sizes instead of multiplying.', 'Every element of A pairs with every element of B ∪ C.'),
        err(count(A.length * shared), 'Used B ∩ C in place of B ∪ C.', 'The union takes every element of B or of C.'),
        err(count(A.length * B.length * C.length), 'Multiplied all three sizes.', 'The product has two sets: A and the single set B ∪ C.'),
      ];
    }
    return textMcq(rng, {
      prompt: rich(`${rng.pick([`${who} is given`, `A test question gives ${who}`, `${who} is given`])} ${sets}. ${text}`),
      conventions: [PAIRS_ORDERED],
      hints: ['n(X × Y) = n(X) × n(Y).', cap ? '(A × B) ∩ (B × A) = (A ∩ B) × (A ∩ B).' : 'Find B ∪ C first, counting a common element once.'],
      working: [{ title: 'Count', text: steps }],
      explanation: `${steps}.`,
      correct: count(correct),
      errors,
    });
  }),
  verify(q) {
    const s = setsIn(q.prompt.text);
    const A = s.get('A');
    const B = s.get('B');
    if (!A || !B) return false;
    let expected: number;
    if (/\(A × B\) ∩ \(B × A\)/.test(q.prompt.text)) {
      const ba = new Set(product(B, A));
      expected = product(A, B).filter((p) => ba.has(p)).length;
    } else {
      const C = s.get('C');
      if (!C) return false;
      expected = new Set([...product(A, B), ...product(A, C)]).size;
    }
    return readNumber(answerText(q)) === expected && q.options.filter((o) => readNumber(o.text) === expected).length === 1;
  },
};
