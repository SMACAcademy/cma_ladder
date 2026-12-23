/**
 * Shared pieces for the L09 bailment and pledge templates: conventions, names, token filling, the
 * bank-driven multiple-choice and true/false builders, and the law-case long answer.
 *
 * A bank entry is written with tokens such as `{p}` or `{co}`; each seed fills them with names. The
 * answer or verdict is kept in a separate key table, so `verify` reads the statement back, finds the
 * one entry it matches and checks the shown answer against that key rather than against the generator.
 */
import type { Difficulty, QuestionKind } from '@/content/types';
import { formatRupees } from '@/engine/math/money';
import type { Rng } from '../rng';
import { err, TF_ASK, type Body, bankBuilders } from './law.shared';

export const TOPIC = 'L09';

export { err, TF_ASK, type Body };
export { fill, readBack, mcqBody, optionText, mcqOk, type TfEntry } from './law.shared';

export function meta<K extends QuestionKind>(id: string, conceptId: string, kind: K, difficulty: Difficulty, marks: number, version = 1) {
  return { id, topicId: TOPIC, conceptId, kind, difficulty, version, marks } as const;
}

// ---------------------------------------------------------------- conventions

/** Every L09 question carries this convention. */
export const ACT = 'Answer under the Indian Contract Act, 1872.';
export const WHOLE = 'Amounts are in whole rupees.';

// ---------------------------------------------------------------- names

export const PEOPLE = [
  'Rekha Nambiar',
  'Sohan Lal',
  'Amrita Gill',
  'Basil Thomas',
  'Charu Mathur',
  'Dinesh Hegde',
  'Esha Bhandari',
  'Firoz Ansari',
  'Geeta Pandey',
  'Hemant Solanki',
  'Indu Varghese',
  'Jayesh Parmar',
  'Komal Tiwari',
  'Mohan Das',
  'Nisha Fernandes',
  'Pranav Joshi',
] as const;

/** Stems for business names: `{co} Traders`, `{co} Bank`. */
export const STEMS = ['Nilgiri', 'Kaveri', 'Sahyadri', 'Ganga', 'Deccan', 'Malabar', 'Konkan', 'Vindhya', 'Narmada', 'Godavari', 'Shivalik', 'Tapti'] as const;

/** Token values: a business stem (`co`) and three different people (`p`, `q`, `r`). */
export function pickVars(rng: Rng): Record<string, string> {
  const [p, q, r] = rng.shuffle(PEOPLE) as unknown as [string, string, string];
  return { co: rng.pick(STEMS), p, q, r };
}

// ---------------------------------------------------------------- numbers

export const rupees = (n: number) => formatRupees(n);

/** Every amount written as '₹ 1,20,000' in a string, in order. */
export function rupeesIn(s: string): number[] {
  return [...s.matchAll(/₹ ([\d,]+)/g)].map((m) => Number((m[1] ?? '').replace(/,/g, '')));
}

// ---------------------------------------------------------------- multiple choice

/** Bank-driven templates from law.shared's `bankBuilders`, with this topic's frame and names. */
export const { bankMcq, bankTf } = bankBuilders({ topic: TOPIC, frame: ACT, pickVars, mcqTitle: 'Apply the provision', tfTitle: 'Check the statement' });
