/**
 * E17 numeric templates: the equation of exchange (c3) and the Cambridge equation (c4). Every wrong option is
 * the exact result of a named slip. Each verify puts the answer back into the identity and tests the balance,
 * rather than repeating the generator's division.
 */
import { toDecimals } from '@/engine/math/round';
import type { McqQuestion } from '@/content/types';
import { rich, table } from '@/content/rich';
import type { Template } from '../api';
import { cambridgePrice, cashBalanceDemand, transactionsVelocity } from './E17.math';
import {
  CAMBRIDGE_RULE,
  CRORE,
  FIGURE,
  FISHER_RULE,
  ILLUSTRATIVE,
  PRICE,
  answerText,
  count,
  crore,
  economy,
  err,
  given,
  mcqMeta,
  numericMcq,
  person,
  readNumber,
  withRetries,
  type McqBody,
} from './E17.shared';

const HEAD = ['Item', 'Value'];
const near = (a: number, b: number, tol: number) => Math.abs(a - b) <= tol;
const whole = (n: number) => Math.abs(n - Math.round(n)) < 1e-6;
const two = (x: number) => toDecimals(x, 2);

// ---------------------------------------------------------------- c3: Fisher

const F = {
  M: 'Money in circulation (M)',
  V: 'Velocity of money in circulation (V)',
  P: 'Average price level (P)',
  T: 'Number of transactions in the year (T)',
  up: 'Rise in M',
  upT: 'Rise in T',
} as const;

export const fisherVelocityTemplate: Template<McqQuestion> = {
  ...mcqMeta('fisher-velocity', 'c3', 'easy'),
  generate: withRetries((rng): McqBody | null => {
    const M = rng.step(2000, 12000, 500);
    const V = rng.int(3, 9);
    const P = rng.pick([2, 3, 4, 5, 8]);
    const T = (M * V) / P;
    if (!Number.isInteger(T)) return null;
    const answer = transactionsVelocity(M, P, T);
    return numericMcq(rng, {
      prompt: rich(`${person(rng)} has these yearly figures for the imaginary economy of ${economy(rng)}. What is the transactions velocity of money?`, [
        table(HEAD, [
          [F.M, crore(M)],
          [F.P, `₹ ${P}`],
          [F.T, `${count(T)} crore`],
        ]),
      ]),
      conventions: [FISHER_RULE, ILLUSTRATIVE],
      hints: ['Rearrange MV = PT so that V stands alone.'],
      working: [{ title: 'Velocity', text: `V = PT ÷ M = ₹ ${P} × ${count(T)} crore ÷ ${crore(M)} = ${answer}` }],
      explanation: `The value of transactions is ₹ ${P} × ${count(T)} crore = ${crore(P * T)}. Money of ${crore(M)} must change hands ${answer} times in the year to carry it.`,
      answer,
      errors: [
        err(T / M, 'Left the price level out and worked T ÷ M.', 'Money pays for the value of transactions, PT, not their number alone.', true),
        err((P * M) / T, 'Swapped M and T and worked PM ÷ T.', 'M belongs under PT: V = PT ÷ M.'),
        err(M / T, 'Left P out and turned the fraction over.', 'V is the value of transactions divided by the money stock.'),
        err(P + T / M, 'Added P to T ÷ M instead of multiplying.', 'P and T are multiplied to give the value of transactions.'),
      ],
      format: FIGURE,
    });
  }),
  verify(q) {
    const V = readNumber(answerText(q));
    return near(given(q, F.M) * V, given(q, F.P) * given(q, F.T), 1e-6);
  },
};

export const fisherNewPriceTemplate: Template<McqQuestion> = {
  ...mcqMeta('fisher-new-price', 'c3', 'complex'),
  generate: withRetries((rng): McqBody | null => {
    const M = rng.step(2000, 12000, 500);
    const V = rng.int(3, 8);
    const P0 = rng.pick([10, 12, 15, 16, 20, 24, 25, 30, 40]);
    const T = (M * V) / P0;
    const a = rng.pick([10, 12, 15, 20, 25, 30]);
    const b = rng.pick([2, 4, 5, 6, 8, 10]);
    if (!Number.isInteger(T) || a <= b) return null;
    const up = (100 + a) / 100;
    const upT = (100 + b) / 100;
    const answer = (P0 * up) / upT;
    return numericMcq(rng, {
      prompt: rich(`${person(rng)} studies the imaginary economy of ${economy(rng)}, where the money stock and the number of transactions both rise over a year and velocity does not change. What is the new average price level?`, [
        table(HEAD, [
          [F.M, crore(M)],
          [F.V, String(V)],
          [F.T, `${count(T)} crore`],
          [F.up, `${a}%`],
          [F.upT, `${b}%`],
        ]),
      ]),
      conventions: [FISHER_RULE, 'V stays constant.', 'Give the price correct to two decimal places.', ILLUSTRATIVE],
      hints: ['Find the old P first; M pushes it up and T pulls it down.'],
      working: [
        { title: 'Old price level', text: `P = MV ÷ T = ${crore(M)} × ${V} ÷ ${count(T)} crore = ₹ ${P0}` },
        { title: 'New price level', text: `₹ ${P0} × ${up} ÷ ${upT} = ${PRICE.text(answer)}` },
      ],
      explanation: `More money raises P in proportion, and more transactions lower it in proportion, so the new P is ₹ ${P0} × ${up} ÷ ${upT} = ${PRICE.text(answer)}.`,
      answer,
      errors: [
        err(P0 * up, 'Ignored the rise in transactions.', 'With more transactions, the same money flow is spread over more of them.', true),
        err(P0 * up * upT, 'Multiplied by the rise in T instead of dividing.', 'T is below the line: P = MV ÷ T.'),
        err(P0 / upT, 'Ignored the rise in money.', 'The rise in M is the main push on prices here.'),
        err((P0 * (100 + a + b)) / 100, 'Added the two percentages.', 'A rise in T works against a rise in M.'),
        err(P0 * up * up, 'Applied the rise in M twice.', 'The rise in M enters once; the second step should deal with T.'),
      ],
      format: PRICE,
      minGap: 0.015 * answer,
    });
  }),
  verify(q) {
    const newM = given(q, F.M) * (1 + given(q, F.up) / 100);
    const newT = given(q, F.T) * (1 + given(q, F.upT) / 100);
    return near(readNumber(answerText(q)) * newT, newM * given(q, F.V), 0.0051 * newT);
  },
};

// ---------------------------------------------------------------- c4: Cambridge

const C = {
  k: 'Share of nominal income held as money (k)',
  k1: 'k before the change',
  k2: 'k after the change',
  P: 'Price level (P, base year = 1.00)',
  Y: 'Real national income (Y)',
  Md: 'Money balances demanded (Md)',
  M: 'Money stock (M)',
} as const;

export const cambridgeDemandTemplate: Template<McqQuestion> = {
  ...mcqMeta('cambridge-demand', 'c4', 'easy'),
  generate: withRetries((rng): McqBody | null => {
    const k = rng.pick([0.15, 0.2, 0.25, 0.3, 0.35, 0.4]);
    const P = rng.pick([1.1, 1.2, 1.25, 1.4, 1.5, 1.6, 1.8, 2]);
    const Y = rng.step(8000, 60000, 1000);
    const answer = cashBalanceDemand(k, P, Y);
    if (!whole(answer)) return null;
    const PY = P * Y;
    return numericMcq(rng, {
      prompt: rich(`${person(rng)} has the figures below for the imaginary economy of ${economy(rng)}. Under the Cambridge approach, what is the demand for money balances?`, [
        table(HEAD, [
          [C.k, two(k)],
          [C.P, two(P)],
          [C.Y, crore(Y)],
        ]),
      ]),
      conventions: [CAMBRIDGE_RULE, ILLUSTRATIVE],
      hints: ['First turn real income into nominal income, PY.'],
      working: [
        { title: 'Nominal income', text: `PY = ${two(P)} × ${crore(Y)} = ${crore(PY)}` },
        { title: 'Demand for money', text: `Md = ${two(k)} × ${crore(PY)} = ${crore(answer)}` },
      ],
      explanation: `People hold ${two(k)} of nominal income of ${crore(PY)} as cash balances, which is ${crore(answer)}.`,
      answer,
      errors: [
        err(k * Y, 'Left the price level out and took k of real income.', 'k is a share of nominal income, PY.', true),
        err(PY, 'Stopped at nominal income.', 'Only the share k of nominal income is held as money.'),
        err((1 - k) * PY, 'Took the share not held as money.', 'k is the share held as cash balances; 1 − k is the rest.'),
        err((k * Y) / P, 'Divided by the price level.', 'Higher prices need more money, so P multiplies.'),
      ],
      format: CRORE,
    });
  }),
  verify(q) {
    const Md = readNumber(answerText(q));
    return near(Md / given(q, C.k), given(q, C.P) * given(q, C.Y), 1e-6);
  },
};

export const cambridgeKTemplate: Template<McqQuestion> = {
  ...mcqMeta('cambridge-k', 'c4', 'medium'),
  generate: withRetries((rng): McqBody | null => {
    const k = rng.pick([0.15, 0.2, 0.25, 0.3, 0.35, 0.4, 0.45]);
    const P = rng.pick([1.2, 1.25, 1.4, 1.5, 1.6, 1.8, 2]);
    const Y = rng.step(8000, 60000, 1000);
    const Md = k * P * Y;
    if (!whole(Md)) return null;
    const PY = P * Y;
    const shown = Math.round(Md);
    return numericMcq(rng, {
      prompt: rich(`${person(rng)} has these figures for the imaginary economy of ${economy(rng)}. What is the Cambridge k?`, [
        table(HEAD, [
          [C.Md, crore(shown)],
          [C.P, two(P)],
          [C.Y, crore(Y)],
        ]),
      ]),
      conventions: [CAMBRIDGE_RULE, 'Give k correct to two decimal places.', ILLUSTRATIVE],
      hints: ['k compares money balances with nominal income, not real income.'],
      working: [
        { title: 'Nominal income', text: `PY = ${two(P)} × ${crore(Y)} = ${crore(PY)}` },
        { title: 'Cambridge k', text: `k = ${crore(shown)} ÷ ${crore(PY)} = ${two(k)}` },
      ],
      explanation: `People hold ${crore(shown)} out of a nominal income of ${crore(PY)}, a share of ${two(k)}.`,
      answer: k,
      errors: [
        err(Md / Y, 'Divided by real income Y, not nominal income PY.', 'k is the share of nominal income held as money.', true),
        err(1 - k, 'Gave the share not held as money.', 'That is 1 − k, the part of income not held as cash balances.'),
        err(k / P, 'Divided by P once more after finding k.', 'P is used only to reach nominal income.'),
        err(PY / Md, 'Turned the fraction over.', 'k is money balances over nominal income.'),
      ],
      format: FIGURE,
    });
  }),
  verify(q) {
    const k = readNumber(answerText(q));
    return near(k * given(q, C.P) * given(q, C.Y), given(q, C.Md), 1e-6);
  },
};

export const cambridgePriceTemplate: Template<McqQuestion> = {
  ...mcqMeta('cambridge-price', 'c4', 'complex'),
  generate: withRetries((rng): McqBody | null => {
    const [k1, k2] = rng.shuffle([0.2, 0.25, 0.3, 0.4, 0.5]) as [number, number];
    const P2 = rng.pick([1.2, 1.5, 1.6, 1.8, 2, 2.4, 3]);
    const Y = rng.step(8000, 60000, 2000);
    const M = k2 * P2 * Y;
    if (!whole(M)) return null;
    const shown = Math.round(M);
    const P1 = cambridgePrice(shown, k1, Y);
    const answer = cambridgePrice(shown, k2, Y);
    const direction = k2 > k1 ? 'rise' : 'fall';
    return numericMcq(rng, {
      prompt: rich(`${person(rng)} studies the imaginary economy of ${economy(rng)}, where money demanded always equals the money stock. People’s habits change, so k moves as shown, while M and Y stay fixed. What is the price level after the ${direction} in k?`, [
        table(HEAD, [
          [C.M, crore(shown)],
          [C.Y, crore(Y)],
          [C.k1, two(k1)],
          [C.k2, two(k2)],
        ]),
      ]),
      conventions: [CAMBRIDGE_RULE, 'Md = M, so P = M ÷ kY.', 'Give P correct to two decimal places.', ILLUSTRATIVE],
      hints: ['Use the value of k that holds after the change.'],
      working: [{ title: 'New price level', text: `P = ${crore(shown)} ÷ (${two(k2)} × ${crore(Y)}) = ${two(answer)}` }],
      explanation: `With M and Y fixed, P moves against k: at k = ${two(k1)} P is ${two(P1)}, and at k = ${two(k2)} P is ${two(answer)}.`,
      answer,
      errors: [
        err(P1, 'Used k from before the change.', 'The question asks for P after the change in k.', true),
        err(shown / Y, 'Left k out and worked M ÷ Y.', 'Only the share k of nominal income is held as money.'),
        err((P1 * k2) / k1, 'Moved P the same way as k.', 'A higher k means less spending from the same M, so P moves the other way.'),
        err((shown * k2) / Y, 'Multiplied by k instead of dividing.', 'From M = kPY, k goes under M: P = M ÷ kY.'),
      ],
      format: FIGURE,
    });
  }),
  verify(q) {
    const P = readNumber(answerText(q));
    const kY = given(q, C.k2) * given(q, C.Y);
    return near(kY * P, given(q, C.M), 0.0051 * kY);
  },
};
