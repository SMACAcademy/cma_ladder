/**
 * Shared pieces for the L20 Negotiable Instruments Act, 1881 templates: the governing-Act convention, the
 * dated figures, names, date arithmetic by two routes, and the bank-driven template builders.
 *
 * A bank entry is written with tokens such as `{co}` or `{p}`; each seed fills them. The answer or verdict
 * is kept in a separate key table, so `verify` reads the text back, finds the one entry it matches and
 * checks the shown answer against that key rather than against the generator.
 */
import type { Difficulty, QuestionKind } from '@/content/types';
import { formatRupees } from '@/engine/math/money';
import type { Rng } from '../rng';
import { err, TF_ASK, type Body, sumOf, bankBuilders, readBack as readBackFlags } from './law.shared';

export const TOPIC = 'L20';

export { err, TF_ASK, type Body, sumOf };
export { fill, mcqBody, optionText, mcqOk, type McqScenario, type TfEntry } from './law.shared';

export function meta<K extends QuestionKind>(id: string, conceptId: string, kind: K, difficulty: Difficulty, marks: number, version = 1) {
  return { id, topicId: TOPIC, conceptId, kind, difficulty, version, marks } as const;
}

// ---------------------------------------------------------------- conventions and dated figures

/** Every L20 question names the governing Act. */
export const ACT = 'Answer under the Negotiable Instruments Act, 1881.';

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

/** A period in words: `1 month`, `3 months`. */
export const monthsText = (n: number) => `${n} ${n === 1 ? 'month' : 'months'}`;

// ---------------------------------------------------------------- names

export const PEOPLE = [
  'Ritu Sharma',
  'Anil Mehta',
  'Farhan Qureshi',
  'Lakshmi Iyer',
  'Gurpreet Singh',
  'Meenakshi Rao',
  'Arjun Nair',
  'Sneha Kulkarni',
  'Vikram Joshi',
  'Zoya Khan',
  'Harish Patel',
  'Deepa Menon',
  'Kunal Bose',
  'Nirmala Das',
] as const;

export const FIRMS = ['Nilgiri', 'Kaveri', 'Sahyadri', 'Ganga', 'Deccan', 'Malabar', 'Thar', 'Konkan', 'Vindhya', 'Aravalli', 'Narmada', 'Godavari', 'Chilika', 'Shivalik'] as const;

export const INDIAN_CITIES = ['Mumbai', 'Kochi', 'Jaipur', 'Nagpur', 'Lucknow', 'Surat', 'Guwahati', 'Mysuru'] as const;
export const FOREIGN_CITIES = ['London', 'Dubai', 'Singapore', 'New York', 'Tokyo', 'Toronto'] as const;

/** Default token values: firm stems (`co`, `co2`), three people, an amount and a larger amount. */
export function pickVars(rng: Rng): Record<string, string> {
  const [p, q, r] = rng.shuffle(PEOPLE) as [string, string, string];
  const [co, co2] = rng.shuffle(FIRMS) as [string, string];
  const [in1, in2] = rng.shuffle(INDIAN_CITIES) as [string, string];
  const [ab1, ab2] = rng.shuffle(FOREIGN_CITIES) as [string, string];
  const base = rng.step(20000, 300000, 5000);
  return { p, q, r, co, co2, in1, in2, ab1, ab2, amt: formatRupees(base), amt2: formatRupees(base * 2) };
}

export const rupees = (n: number) => formatRupees(n);
// ---------------------------------------------------------------- dates: two routes

export interface Ymd {
  y: number;
  m: number;
  d: number;
}

const toUtc = (x: Ymd) => new Date(Date.UTC(x.y, x.m - 1, x.d));
const ofUtc = (t: Date): Ymd => ({ y: t.getUTCFullYear(), m: t.getUTCMonth() + 1, d: t.getUTCDate() });

export const addDays = (x: Ymd, n: number): Ymd => ofUtc(new Date(toUtc(x).getTime() + n * 86400000));

export const monthLength = (y: number, m: number) => new Date(Date.UTC(y, m, 0)).getUTCDate();

/** Calendar months later; a date the final month lacks becomes its last day (Section 23). */
export function addMonths(x: Ymd, n: number): Ymd {
  const index = x.y * 12 + (x.m - 1) + n;
  const y = Math.floor(index / 12);
  const m = (index % 12) + 1;
  return { y, m, d: Math.min(x.d, monthLength(y, m)) };
}

export const weekday = (x: Ymd) => toUtc(x).getUTCDay();
export const fmt = (x: Ymd) => `${x.d} ${MONTHS[x.m - 1]} ${x.y}`;
/** Read a date in words at the start of a cell or from a sentence. */
export function parseDay(s: string | undefined): Ymd | undefined {
  const m = /(\d{1,2}) (January|February|March|April|May|June|July|August|September|October|November|December) (\d{4})/.exec(s ?? '');
  if (m === null) return undefined;
  return { y: Number(m[3]), m: MONTHS.indexOf(m[2] ?? '') + 1, d: Number(m[1]) };
}

const LENGTHS = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
const leap = (y: number) => (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;
const lengthB = (y: number, m: number) => (m === 2 && leap(y) ? 29 : (LENGTHS[m - 1] ?? NaN));

/** Route B: days since 31 December 1999, counted by walking the calendar. */
export function ordinalB(x: Ymd): number {
  let n = x.d;
  for (let y = 2000; y < x.y; y++) n += leap(y) ? 366 : 365;
  for (let m = 1; m < x.m; m++) n += lengthB(x.y, m);
  return n;
}

export function fromOrdinalB(n: number): Ymd {
  let left = n;
  let y = 2000;
  while (left > (leap(y) ? 366 : 365)) {
    left -= leap(y) ? 366 : 365;
    y++;
  }
  let m = 1;
  while (left > lengthB(y, m)) {
    left -= lengthB(y, m);
    m++;
  }
  return { y, m, d: left };
}

export const plusDaysB = (x: Ymd, n: number) => fromOrdinalB(ordinalB(x) + n);

/** Route B: calendar months later, by counting whole years and months with a last-day cap. */
export function plusMonthsB(x: Ymd, n: number): Ymd {
  let y = x.y;
  let m = x.m;
  for (let i = 0; i < n; i++) {
    m++;
    if (m === 13) {
      m = 1;
      y++;
    }
  }
  return { y, m, d: Math.min(x.d, lengthB(y, m)) };
}

/** Route B: Sunday is 0. 1 January 2000 was a Saturday. */
export const weekdayB = (x: Ymd) => (ordinalB(x) + 5) % 7;

// ---------------------------------------------------------------- reading back

/** `readBack` with tokens that may run across lines. */
export const readBack = (pattern: string, text: string) => readBackFlags(pattern, text, 's');

// ---------------------------------------------------------------- bank-driven multiple choice and true/false

/** Bank-driven templates from law.shared's `bankBuilders`, with this topic's frame and names. */
export const { bankMcq, bankTf } = bankBuilders({ topic: TOPIC, frame: ACT, pickVars, readBack });
