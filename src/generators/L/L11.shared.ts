/**
 * Shared pieces for the L11 formation of the contract of sale templates: conventions, names, goods,
 * dates, token filling, the bank-driven multiple-choice and true/false builders, and the numeric body.
 *
 * A bank entry is written with tokens such as `{s}` or `{amt}`; each seed fills them. The answer or
 * verdict is kept in a separate key table, so `verify` reads the printed text back, finds the one entry
 * it matches and checks the shown answer against that key rather than against the generator.
 */
import type { CommonError, Difficulty, NumericQuestion, QuestionKind } from '@/content/types';
import { formatRupees, roundTo } from '@/engine/math/money';
import type { Rng } from '../rng';
import { err, TF_ASK, type Body, sumOf, bankBuilders } from './law.shared';

export const TOPIC = 'L11';

export { err, TF_ASK, type Body, sumOf };
export { fill, readBack, mcqBody, optionText, mcqOk, type TfEntry } from './law.shared';

export function meta<K extends QuestionKind>(id: string, conceptId: string, kind: K, difficulty: Difficulty, marks: number, version = 1) {
  return { id, topicId: TOPIC, conceptId, kind, difficulty, version, marks } as const;
}

export const rupees = (n: number) => formatRupees(n);
/** A whole quantity with Indian digit grouping: 6000 becomes '6,000'. */
export const qtyText = (n: number) => formatRupees(n).slice(2);

/** Every rupee amount in a text, in order. */
export function rupeesIn(s: string): number[] {
  return [...s.matchAll(/₹ ([\d,]+)/g)].map((m) => Number((m[1] ?? '').replace(/,/g, '')));
}

// ---------------------------------------------------------------- conventions

export const SGA = 'Answer under the Sale of Goods Act, 1930.';
export const WHOLE_ANSWER = 'Give the answer in whole rupees.';
export const RISK_SILENT = 'The contract says nothing separate about risk, so the risk goes with the ownership.';

// ---------------------------------------------------------------- names and goods

export const FIRMS = [
  'Tapti Traders',
  'Bharat Machinery Mart',
  'Coromandel Agencies',
  'Lakshmi Grain Stores',
  'Dhanraj and Sons',
  'Nandi Motors',
  'Saraswati Furnishers',
  'Rewa Commercial Company',
  'Kothari Brothers',
  'Pallavi Enterprises',
] as const;

export const PEOPLE = [
  'Rohini Deshpande',
  'Imran Shaikh',
  'Tara Menon',
  'Gopal Rathore',
  'Sunita Bhatt',
  'Naveen Kamath',
  'Pooja Saxena',
  'Yusuf Merchant',
  'Lalita Murthy',
  'Tenzin Dorjee',
] as const;

/** A particular article with a believable price band (multiples of `step`). */
export const ARTICLES = [
  { item: 'used tractor', low: 300000, high: 600000, step: 10000 },
  { item: 'second-hand milling machine', low: 150000, high: 400000, step: 5000 },
  { item: 'used delivery truck', low: 500000, high: 900000, step: 10000 },
  { item: 'rosewood wardrobe', low: 60000, high: 180000, step: 5000 },
  { item: 'diesel water pump', low: 40000, high: 120000, step: 5000 },
] as const;

/** Goods sold by quantity, with a believable rate per unit (multiples of 100). */
export const BULK = [
  { name: 'wheat', unit: 'quintal', units: 'quintals', low: 2300, high: 2900, qty: [100, 500, 20] },
  { name: 'raw cotton', unit: 'bale', units: 'bales', low: 11000, high: 16000, qty: [40, 200, 10] },
  { name: 'soyabean', unit: 'quintal', units: 'quintals', low: 4100, high: 5200, qty: [100, 400, 20] },
  { name: 'sugar', unit: 'quintal', units: 'quintals', low: 3600, high: 4400, qty: [100, 600, 20] },
  { name: 'black pepper', unit: 'quintal', units: 'quintals', low: 45000, high: 62000, qty: [20, 100, 5] },
] as const;

/** `n` distinct names from a list. */
export function pickNames(rng: Rng, list: readonly string[], n: number): string[] {
  return rng.shuffle(list).slice(0, n);
}

/** Default token values: a seller and buyer firm, two people, and a particular article with its price. */
export function pickVars(rng: Rng): Record<string, string> {
  const [s = '', b = ''] = pickNames(rng, FIRMS, 2);
  const [p = '', q = ''] = pickNames(rng, PEOPLE, 2);
  const art = rng.pick(ARTICLES);
  const g = rng.pick(BULK);
  return { s, b, p, q, art: art.item, amt: rupees(rng.step(art.low, art.high, art.step)), g: g.name, units: g.units, n: qtyText(rng.step(g.qty[0], g.qty[1], g.qty[2])) };
}

// ---------------------------------------------------------------- multiple choice

/** A scenario of a bank-driven multiple-choice template. Wrong options are named slips. */
export interface McqScenario {
  id: string;
  /** The facts, with tokens. */
  text: string;
  /** The correct option, with tokens; must equal the key table entry for `id`. */
  answer: string;
  /** Exactly three wrong options, with tokens; one is the key mistake. */
  wrong: CommonError<string>[];
  /** Why the answer is right: the explanation and the working. */
  rule: string;
}

/** Bank-driven templates from law.shared's `bankBuilders`, with this topic's frame and names. */
export const { bankMcq, bankTf } = bankBuilders({ topic: TOPIC, frame: SGA, pickVars });

// ---------------------------------------------------------------- numeric

/** Drop errors equal to the answer or not positive, keep the first of equal values; null when the key is lost or fewer than 2 remain. */
export function tidyErrors(answer: number, errors: CommonError<number>[]): CommonError<number>[] | null {
  const out: CommonError<number>[] = [];
  for (const e of errors) {
    const value = roundTo(e.value, 0);
    if (value === answer || value <= 0 || out.some((x) => x.value === value)) continue;
    out.push({ ...e, value });
  }
  return out.some((e) => e.key === true) && out.length >= 2 ? out : null;
}

/** A numeric body in whole rupees with zero tolerance; null when the errors cannot be tidied. */
export function numericBody(p: Omit<Body<NumericQuestion>, 'unit' | 'tolerance' | 'display' | 'errors'> & { errors: CommonError<number>[] }): Body<NumericQuestion> | null {
  const errors = tidyErrors(p.answer, p.errors);
  if (errors === null || p.answer <= 0) return null;
  return { ...p, unit: 'rupees', tolerance: 0, display: rupees(p.answer), errors };
}
