/**
 * Q11 templates on how sets are written and what kinds there are (c9), the number of elements a rule
 * gives (c9), the size of a combined region (c1) and numbers divisible by one of two figures (c2).
 * Each verify reads the rule or the sizes back from the prompt and lists or counts afresh.
 */
import type { McqQuestion } from '@/content/types';
import { rich } from '@/content/rich';
import type { Template } from '../api';
import {
  COMPLEMENT,
  COUNT,
  DIFFERENCE,
  SYM_DIFF,
  answerText,
  count,
  err,
  mcqMeta,
  numericMcq,
  parseSet,
  person,
  readNumber,
  sameSet,
  sample,
  setText,
  textMcq,
  withRetries,
  type McqBody,
} from './Q11.shared';

const range = (a: number, b: number) => Array.from({ length: Math.max(0, b - a + 1) }, (_, i) => a + i);

const BAR = '{x : rule} is read “the set of all x that fit the rule”.';
const LIST_ONCE = 'An element written more than once in a list still counts once.';

// ---------------------------------------------------------------- c9: from a rule to a list

interface Family {
  words: string;
  step: number;
  /** Remainder on division by the step. */
  rest: number;
}

const FAMILIES: Family[] = [
  { words: 'an even number', step: 2, rest: 0 },
  { words: 'an odd number', step: 2, rest: 1 },
  { words: 'a multiple of 3', step: 3, rest: 0 },
  { words: 'a multiple of 4', step: 4, rest: 0 },
  { words: 'a multiple of 5', step: 5, rest: 0 },
  { words: 'a multiple of 6', step: 6, rest: 0 },
  { words: 'a multiple of 7', step: 7, rest: 0 },
];

/** The rule printed in a prompt, read back as a test on a whole number. */
function ruleIn(text: string): { fits: (x: number) => boolean; low: number; high: number } | null {
  const m = /\{x : x is (an? [^{}]+?) and (\d+) (<|≤) x (<|≤) (\d+)\}/.exec(text);
  const family = FAMILIES.find((f) => f.words === m?.[1]);
  if (!m || !family) return null;
  const low = Number(m[2]);
  const high = Number(m[5]);
  return {
    low,
    high,
    fits: (x) => x % family.step === family.rest && (m[3] === '≤' ? x >= low : x > low) && (m[4] === '≤' ? x <= high : x < high),
  };
}

export const rosterFromRuleTemplate: Template<McqQuestion> = {
  ...mcqMeta('list-from-rule', 'c9', 'easy'),
  generate: withRetries((rng): McqBody | null => {
    const who = person(rng);
    const f = rng.pick(FAMILIES);
    const first = f.rest + f.step * rng.int(1, 5);
    const n = rng.int(5, 6);
    const all = Array.from({ length: n }, (_, i) => first + i * f.step);
    const last = all[n - 1] ?? 0;
    const lowIn = rng.bool();
    const highIn = rng.bool();
    const from = (a: boolean, b: boolean) => all.slice(a ? 0 : 1, b ? n : n - 1);
    const sign = (inside: boolean) => (inside ? '≤' : '<');
    const says = (inside: boolean, end: number) => (inside ? `≤ lets ${end} in` : `< keeps ${end} out`);
    const right = from(lowIn, highIn);
    return textMcq(rng, {
      prompt: rich(
        rng.pick([
          `${who} writes A = {x : x is ${f.words} and ${first} ${sign(lowIn)} x ${sign(highIn)} ${last}}. Which list is A?`,
          `Which list gives the same set as A = {x : x is ${f.words} and ${first} ${sign(lowIn)} x ${sign(highIn)} ${last}}, noted down by ${who}?`,
        ]),
      ),
      conventions: [BAR],
      hints: ['Test the two end numbers separately: ≤ lets the end number in, < keeps it out.'],
      working: [
        { title: 'Lower end', text: says(lowIn, first) },
        { title: 'Upper end', text: says(highIn, last) },
        { title: 'List', text: setText(right) },
      ],
      explanation: `At the lower end ${says(lowIn, first)}; at the upper end ${says(highIn, last)}. So A = ${setText(right)}.`,
      correct: setText(right),
      errors: [
        err(setText(from(!lowIn, highIn)), `Read the sign at ${first} the wrong way.`, `Here ${says(lowIn, first)}.`, true),
        err(setText(from(lowIn, !highIn)), `Read the sign at ${last} the wrong way.`, `Here ${says(highIn, last)}.`),
        err(setText(from(!lowIn, !highIn)), 'Read both signs the wrong way.', `Here ${says(lowIn, first)} and ${says(highIn, last)}.`),
      ],
    });
  }),
  verify(q) {
    const rule = ruleIn(q.prompt.text);
    if (!rule) return false;
    const want = range(0, rule.high + 1).filter(rule.fits).map(String);
    return sameSet(parseSet(answerText(q)) ?? [], want);
  },
};

// ---------------------------------------------------------------- c9: which kind of set

const KINDS = {
  empty: 'Empty set',
  single: 'Singleton set',
  finite: 'Finite set with more than one element',
  infinite: 'Infinite set',
} as const;
type KindOfSet = keyof typeof KINDS;
const A_KIND: Record<KindOfSet, string> = {
  empty: 'the empty set',
  single: 'a singleton set',
  finite: 'a finite set with more than one element',
  infinite: 'an infinite set',
};

/** Each set, its kind, why, and the kind it is most often taken for. */
export const KIND_BANK: [string, KindOfSet, string, KindOfSet][] = [
  ['{x : x is a whole number and 5 < x < 6}', 'empty', 'No whole number lies between 5 and 6.', 'single'],
  ['{x : x is an even prime number and x > 2}', 'empty', 'Every even number above 2 is divisible by 2, so it is not prime.', 'infinite'],
  ['the months of the year that have 32 days', 'empty', 'No month has more than 31 days.', 'finite'],
  ['{x : x is a real number and x² = −4}', 'empty', 'The square of a real number is never negative.', 'finite'],
  ['{x : x is an even prime number}', 'single', '2 is the only even prime number.', 'infinite'],
  ['{x : x + 7 = 7}', 'single', 'Only x = 0 fits, and {0} has one element, the number 0.', 'empty'],
  ['the months of the year that have fewer than 30 days', 'single', 'February is the only one.', 'finite'],
  ['{x : x is a whole number and 11 < x < 13}', 'single', 'Only 12 lies between 11 and 13.', 'empty'],
  ['the vowels in the English alphabet', 'finite', 'They are a, e, i, o and u, five in all.', 'infinite'],
  ['{x : x is a factor of 36}', 'finite', 'The factors run from 1 to 36 and there are nine of them.', 'infinite'],
  ['{x : x² = 49}', 'finite', 'Both 7 and −7 fit, so there are two elements.', 'single'],
  ['the registered voters of one village today', 'finite', 'The list may be long, but counting it comes to an end.', 'infinite'],
  ['the multiples of 5', 'infinite', 'After any multiple of 5 there is always a larger one.', 'finite'],
  ['{x : x is a whole number and x > 1,000}', 'infinite', 'There is no last whole number.', 'finite'],
  ['the fractions between 0 and 1', 'infinite', 'Between any two fractions there is another one, so counting never ends.', 'empty'],
  ['{x : x is an odd number and x > 0}', 'infinite', 'Adding 2 to any odd number gives another one.', 'finite'],
];

export const kindOfSetTemplate: Template<McqQuestion> = {
  ...mcqMeta('kind-of-set', 'c9', 'easy', 2),
  generate: withRetries((rng): McqBody | null => {
    const who = person(rng);
    const [set, kind, why, confused] = rng.pick(KIND_BANK);
    const others = (Object.keys(KINDS) as KindOfSet[]).filter((k) => k !== kind);
    return textMcq(rng, {
      prompt: rich(
        rng.pick([
          `${who} is asked to name the kind of this set: ${set}. Which kind is it?`,
          `Which kind of set is this one, taken from ${who}’s notebook: ${set}?`,
          `${who} sorts sets by the number of elements they have. Where does this one go: ${set}?`,
        ]),
      ),
      conventions: set.includes('{x') ? [BAR] : [],
      hints: ['Try to list the elements and see whether the list has none, one, several, or no end.'],
      working: [{ title: 'Elements', text: why }],
      explanation: `${why} So it is ${A_KIND[kind]}.`,
      correct: KINDS[kind],
      errors: others.map((k) =>
        err(KINDS[k], k === confused ? `Took it for ${A_KIND[k]}.` : `Picked “${KINDS[k]}” without listing the elements.`, why, k === confused ? true : undefined),
      ),
    });
  }),
  verify(q) {
    const hits = KIND_BANK.filter(([set]) => q.prompt.text.includes(`: ${set}.`) || q.prompt.text.endsWith(`: ${set}?`));
    return hits.length === 1 && KINDS[hits[0]![1]] === answerText(q);
  },
};

// ---------------------------------------------------------------- c9: equal or only equivalent

const WORDS = ['BALLOON', 'COFFEE', 'LEDGER', 'BANANA', 'PEPPER', 'RABBIT', 'KOLLAM', 'NAGPUR', 'SALARY', 'TARIFF', 'COTTON', 'INDORE'];
const lettersOf = (w: string) => [...new Set(w.split(''))];
const factorsOf = (n: number) => range(1, n).filter((x) => n % x === 0);
/** A list as written, in the order given. */
const written = (xs: readonly (string | number)[]) => `{${xs.join(', ')}}`;

/** The elements of the set A described in a prompt. */
function describedSet(text: string): string[] | null {
  const word = /letters of the word ([A-Z]+)/.exec(text)?.[1];
  if (word !== undefined) return lettersOf(word);
  const n = /factors of (\d+)/.exec(text)?.[1];
  return n === undefined ? null : factorsOf(Number(n)).map(String);
}

export const equalOrEquivalentTemplate: Template<McqQuestion> = {
  ...mcqMeta('equal-or-equivalent', 'c9', 'medium'),
  generate: withRetries((rng): McqBody | null => {
    const who = person(rng);
    const byWord = rng.bool();
    const word = rng.pick(WORDS);
    const n = rng.pick([6, 8, 10, 14, 15, 16, 18, 20, 21, 28]);
    const A: string[] = byWord ? lettersOf(word) : factorsOf(n).map(String);
    const pool = (byWord ? 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('') : range(1, 30).map(String)).filter((x) => !A.includes(x));
    const extra = sample(rng, pool, 2);
    const drop = rng.int(0, A.length - 1);
    const kept = A.filter((_, i) => i !== drop);
    const equal = written(rng.shuffle(A));
    const equivalent = written(rng.shuffle([...kept, extra[0] ?? '']));
    const fewer = written(rng.shuffle(kept));
    const more = written(rng.shuffle([...A, extra[1] ?? '']));
    const wantEqual = rng.bool();
    const listed = `A = ${setText(byWord ? A : A.map(Number))}, with ${A.length} different elements`;
    const wrongSize = [
      err(fewer, 'Left out one element of A.', `${A[drop]} is in A too, so A has ${A.length} elements, not ${A.length - 1}.`),
      err(more, 'Let in an element that A does not have.', `${extra[1]} is not in A, and with it the set has ${A.length + 1} elements.`),
    ];
    return textMcq(rng, {
      prompt: rich(
        `${who} takes A as ${byWord ? `the set of the letters of the word ${word}` : `the set of the factors of ${n}`}. ${
          wantEqual ? 'Which of these sets is equal to A?' : 'Which of these sets is equivalent to A but not equal to it?'
        }`,
      ),
      conventions: ['Two finite sets are equivalent when they have the same number of elements.', LIST_ONCE],
      hints: ['List A first, writing each element once.', 'Equal asks for the same elements; the order does not matter.'],
      working: [
        { title: 'List A', text: listed },
        { title: 'Compare', text: `${equal} has the same elements; ${equivalent} has the same number, but ${extra[0]} is not in A` },
      ],
      explanation: `${listed}. ${equal} is equal to A, and ${equivalent} is only equivalent to it.`,
      correct: wantEqual ? equal : equivalent,
      errors: [
        wantEqual
          ? err(equivalent, 'Matched the number of elements but not the elements.', `${extra[0]} is not in A, so this set is equivalent to A but not equal to it.`, true)
          : err(equal, 'Chose the set that is equal to A.', 'It has exactly the elements of A in another order, so it is equal to A, which the question rules out.', true),
        ...wrongSize,
      ],
    });
  }),
  verify(q) {
    const A = describedSet(q.prompt.text);
    if (!A) return false;
    const wantEqual = /is equal to A\?/.test(q.prompt.text);
    const hits = q.options.filter((o) => {
      const s = parseSet(o.text);
      if (!s) return false;
      return wantEqual ? sameSet(s, A) : new Set(s).size === A.length && !sameSet(s, A);
    });
    return hits.length === 1 && hits[0]?.id === q.answer;
  },
};

// ---------------------------------------------------------------- c9: how many elements a rule gives

export const elementsFromRuleTemplate: Template<McqQuestion> = {
  ...mcqMeta('elements-from-rule', 'c9', 'medium'),
  generate: withRetries((rng): McqBody | null => {
    const who = person(rng);
    const f = rng.pick(FAMILIES.filter((x) => x.step >= 3));
    const a = f.step * rng.int(2, 9);
    const n = rng.int(9, 24);
    const b = a + n * f.step;
    const lowIn = rng.bool();
    const highIn = rng.bool();
    const answer = n - 1 + (lowIn ? 1 : 0) + (highIn ? 1 : 0);
    const both = n + 1;
    const ends = lowIn && highIn ? 'both ends are in' : lowIn ? `${a} is in and ${b} is out` : highIn ? `${a} is out and ${b} is in` : 'both ends are out';
    return textMcq(rng, {
      prompt: rich(`${who} defines A = {x : x is ${f.words} and ${a} ${lowIn ? '≤' : '<'} x ${highIn ? '≤' : '<'} ${b}}. How many elements does A have?`),
      conventions: [BAR],
      hints: [`Write the ends as ${f.step} × ${a / f.step} and ${f.step} × ${b / f.step}, and count the multipliers.`, 'Check each end: is it in or out?'],
      working: [
        { title: 'With both ends', text: `(${b} − ${a}) ÷ ${f.step} + 1 = ${both}` },
        { title: 'The ends', text: `${ends}: n(A) = ${answer}` },
      ],
      explanation: `Counting both ends there are ${both} multiples of ${f.step}. Here ${ends}, so n(A) = ${answer}.`,
      correct: count(answer),
      errors: [
        answer === n
          ? err(count(both), 'Counted both ends.', `Only one of the ends is in A: ${ends}.`, true)
          : err(count(n), `Divided the gap by ${f.step} and stopped there.`, `That counts the steps from ${a} to ${b}. Here ${ends}, so there are ${answer} elements.`, true),
        err(count(n - 1), 'Left out both ends.', `Here ${ends}.`),
        err(count(both), 'Counted both ends.', `Here ${ends}.`),
        err(count(b / f.step), `Counted the multiples of ${f.step} from ${f.step} up to ${b}.`, `The set starts at ${a}, so the smaller multiples are not in it.`),
        err(count(b - a), 'Counted every whole number in the gap.', `Only one number in ${f.step} is a multiple of ${f.step}.`),
      ],
    });
  }),
  verify(q) {
    const rule = ruleIn(q.prompt.text);
    if (!rule) return false;
    return range(0, rule.high + 1).filter(rule.fits).length === readNumber(answerText(q));
  },
};

// ---------------------------------------------------------------- c1: the size of a combined region

type Region = 'A′ ∪ B′' | 'A′ ∩ B′' | 'A Δ B' | 'A ∪ B′' | 'A′ ∪ B';

export const regionSizeTemplate: Template<McqQuestion> = {
  ...mcqMeta('region-size', 'c1', 'complex'),
  generate: withRetries((rng): McqBody | null => {
    const who = person(rng);
    const both = rng.int(6, 20);
    const onlyA = rng.int(8, 35);
    const onlyB = rng.int(8, 35);
    const neither = rng.int(5, 30);
    const u = both + onlyA + onlyB + neither;
    const a = onlyA + both;
    const b = onlyB + both;
    const region = rng.pick<Region>(['A′ ∪ B′', 'A′ ∩ B′', 'A Δ B', 'A ∪ B′', 'A′ ∪ B']);
    const PLANS: Record<Region, { v: number; how: string; errors: ReturnType<typeof err<number>>[] }> = {
      'A′ ∪ B′': {
        v: u - both,
        how: `A′ ∪ B′ = (A ∩ B)′, so its size is ${u} − ${both}`,
        errors: [
          err(neither, 'Took it as the elements outside both sets.', 'That is A′ ∩ B′. The union also takes elements outside just one of the sets.', true),
          err(onlyA + onlyB, 'Left out the elements in neither set.', 'They are outside A, so they belong to A′ ∪ B′.'),
          err(u - a + (u - b), 'Added n(A′) and n(B′).', 'The elements outside both sets are counted twice in that sum.'),
          err(a + b - both, 'Gave n(A ∪ B).', 'The complements must be used: A′ ∪ B′ is the complement of A ∩ B.'),
        ],
      },
      'A′ ∩ B′': {
        v: neither,
        how: `A′ ∩ B′ = (A ∪ B)′, so its size is ${u} − (${a} + ${b} − ${both})`,
        errors: [
          err(u - both, 'Turned it into the complement of A ∩ B.', 'De Morgan’s law turns ∩ into ∪: A′ ∩ B′ is the complement of A ∪ B.', true),
          err(neither + both, 'Subtracted the overlap from the total as well.', `n(A ∪ B) = ${a} + ${b} − ${both} = ${a + b - both}, and only that is taken from ${u}.`),
          err(a + b - both, 'Stopped at n(A ∪ B).', 'The question asks for the elements outside that union.'),
          err(onlyA + onlyB, 'Counted the elements in exactly one set.', 'An element of A′ ∩ B′ is in neither set.'),
        ],
      },
      'A Δ B': {
        v: onlyA + onlyB,
        how: `A Δ B leaves the overlap out of both sets: (${a} − ${both}) + (${b} − ${both})`,
        errors: [
          err(a + b - both, 'Gave n(A ∪ B).', 'The union keeps the common elements; A Δ B does not.', true),
          err(a + b, 'Added n(A) and n(B).', 'That counts the common elements twice; A Δ B leaves them out altogether.'),
          err(onlyA, 'Counted only A − B.', 'A Δ B also holds the elements of B − A.'),
          err(u - both, 'Took everything outside the overlap.', 'The elements in neither set are not in A Δ B.'),
        ],
      },
      'A ∪ B′': {
        v: u - onlyB,
        how: `A ∪ B′ leaves out only the elements of B that are not in A: ${u} − (${b} − ${both})`,
        errors: [
          err(a + u - b, 'Added n(A) and n(B′).', 'The elements of A outside B are in both of these, so they are counted twice.', true),
          err(u - b, 'Gave n(B′).', 'The union also takes the elements of A that are in B.'),
          err(onlyA, 'Counted A ∩ B′.', 'The sign is ∪, so an element needs to be in A or in B′, not in both.'),
          err(u - onlyA, 'Swapped A and B.', `That is the size of A′ ∪ B.`),
        ],
      },
      'A′ ∪ B': {
        v: u - onlyA,
        how: `A′ ∪ B leaves out only the elements of A that are not in B: ${u} − (${a} − ${both})`,
        errors: [
          err(u - a + b, 'Added n(A′) and n(B).', 'The elements of B outside A are in both of these, so they are counted twice.', true),
          err(u - a, 'Gave n(A′).', 'The union also takes the elements of B that are in A.'),
          err(onlyB, 'Counted A′ ∩ B.', 'The sign is ∪, so an element needs to be in A′ or in B, not in both.'),
          err(u - onlyB, 'Swapped A and B.', `That is the size of A ∪ B′.`),
        ],
      },
    };
    const plan = PLANS[region];
    return numericMcq(rng, {
      prompt: rich(`${who} is told that n(U) = ${u}, n(A) = ${a}, n(B) = ${b} and n(A ∩ B) = ${both}, where A and B are subsets of U. What is n(${region})?`),
      conventions: [COMPLEMENT, ...(region === 'A Δ B' ? [SYM_DIFF, DIFFERENCE] : [])],
      hints: [`Split U into four parts: A only, both, B only, neither.`, 'Decide which of the four parts the set asked for contains.'],
      working: [
        { title: 'Four parts', text: `A only ${onlyA}, both ${both}, B only ${onlyB}, neither ${neither}` },
        { title: 'Asked for', text: `${plan.how} = ${plan.v}` },
      ],
      explanation: `${plan.how} = ${plan.v}.`,
      answer: plan.v,
      errors: plan.errors,
      format: COUNT,
    });
  }),
  verify(q) {
    const m = /n\(U\) = (\d+), n\(A\) = (\d+), n\(B\) = (\d+) and n\(A ∩ B\) = (\d+)/.exec(q.prompt.text);
    const region = /What is n\((.+)\)\?/.exec(q.prompt.text)?.[1];
    if (!m || region === undefined) return false;
    const [u = 0, a = 0, b = 0, x = 0] = m.slice(1).map(Number);
    const parts: [boolean, boolean, number][] = [
      [true, true, x],
      [true, false, a - x],
      [false, true, b - x],
      [false, false, u - a - b + x],
    ];
    const TEST: Record<string, (p: boolean, r: boolean) => boolean> = {
      'A′ ∪ B′': (p, r) => !p || !r,
      'A′ ∩ B′': (p, r) => !p && !r,
      'A Δ B': (p, r) => p !== r,
      'A ∪ B′': (p, r) => p || !r,
      'A′ ∪ B': (p, r) => !p || r,
    };
    const keep = TEST[region];
    return keep !== undefined && parts.filter(([p, r]) => keep(p, r)).reduce((s, [, , n]) => s + n, 0) === readNumber(answerText(q));
  },
};

// ---------------------------------------------------------------- c2: divisible by one of two numbers

const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));

export const divisibleByEitherTemplate: Template<McqQuestion> = {
  ...mcqMeta('divisible-by-either', 'c2', 'complex'),
  generate: withRetries((rng): McqBody | null => {
    const who = person(rng);
    const [p, r] = rng.pick([[4, 6], [6, 8], [6, 9], [4, 10], [6, 10], [10, 15], [9, 12], [8, 12], [6, 15], [2, 5], [3, 5], [3, 4], [2, 7], [5, 6]] as [number, number][]);
    const lcm = (p * r) / gcd(p, r);
    const top = lcm * rng.int(Math.ceil(60 / lcm), Math.floor(240 / lcm));
    const [np, nr, nb] = [top / p, top / r, top / lcm];
    const either = np + nr - nb;
    const wantNeither = rng.bool();
    const answer = wantNeither ? top - either : either;
    const what = wantNeither ? `divisible by neither ${p} nor ${r}` : `divisible by ${p} or ${r} or both`;
    const twice = `The multiples of ${lcm} are divisible by both ${p} and ${r}, so they are counted twice.`;
    return numericMcq(rng, {
      prompt: rich(rng.pick([`${who} writes the whole numbers from 1 to ${top}. How many of them are ${what}?`, `Of the tokens numbered 1 to ${top} in ${who}’s box, how many carry a number ${what}?`])),
      conventions: [],
      hints: [`A number divisible by both ${p} and ${r} is a multiple of their least common multiple, ${lcm}.`, 'Use n(A ∪ B) = n(A) + n(B) − n(A ∩ B).'],
      working: [
        { title: 'Each set', text: `${top} ÷ ${p} = ${np}; ${top} ÷ ${r} = ${nr}` },
        { title: 'Both', text: `${top} ÷ ${lcm} = ${nb}` },
        { title: 'Either', text: `${np} + ${nr} − ${nb} = ${either}` },
        ...(wantNeither ? [{ title: 'Neither', text: `${top} − ${either} = ${answer}` }] : []),
      ],
      explanation: `${np} + ${nr} − ${nb} = ${either} numbers are divisible by ${p} or ${r}${wantNeither ? `, and ${top} − ${either} = ${answer} by neither` : ''}.`,
      answer,
      errors: [
        err(wantNeither ? top - np - nr : np + nr, 'Forgot the numbers divisible by both.', twice, true),
        err(wantNeither ? either : top - either, wantNeither ? 'Counted the numbers divisible by at least one of them.' : 'Counted the numbers divisible by neither.', `The question asks for the numbers ${what}.`),
        err(wantNeither ? top - np - nr + 2 * nb : np + nr - 2 * nb, 'Left out the numbers divisible by both.', `A multiple of ${lcm} is divisible by ${p} and by ${r}, so it belongs with the numbers divisible by at least one.`),
        ...(lcm !== p * r
          ? [err(wantNeither ? top - np - nr + Math.floor(top / (p * r)) : np + nr - Math.floor(top / (p * r)), `Used ${p} × ${r} = ${p * r} for the numbers divisible by both.`, `The least common multiple of ${p} and ${r} is ${lcm}, not ${p * r}.`)]
          : [err(nb, 'Counted only the numbers divisible by both.', `The question asks for the numbers ${what}.`)]),
      ],
      format: COUNT,
    });
  }),
  verify(q) {
    const top = Number(/1 to (\d+)/.exec(q.prompt.text)?.[1]);
    const m = /divisible by (?:neither )?(\d+) n?or (\d+)/.exec(q.prompt.text);
    if (!m) return false;
    const neither = /neither/.test(q.prompt.text);
    const n = range(1, top).filter((x) => (x % Number(m[1]) === 0 || x % Number(m[2]) === 0) !== neither).length;
    return count(n) === answerText(q);
  },
};
