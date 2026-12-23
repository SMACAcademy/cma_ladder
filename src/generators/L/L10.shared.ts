/**
 * Shared pieces for the L10 agency templates: conventions, names, token filling, and the bank-driven
 * multiple-choice, true/false and law-case builders.
 *
 * A bank entry is written with tokens: `{p}` the principal, `{a}` the agent, `{t}` the third person and
 * `{s}` the person the agent brings in. Each seed fills them with names. The verdict is kept in a
 * separate key table, so `verify` reads the text back, finds the one entry it matches and checks the
 * shown answer against that key rather than against the generator.
 */
import type { CommonError, Difficulty, McqQuestion, QuestionKind, TfQuestion } from '@/content/types';
import { formatRupees } from '@/engine/math/money';
import type { Template } from '../api';
import { mcqFromErrors } from '../errors';
import type { Rng } from '../rng';
import { err, sumOf, TF_ASK, type Body } from './law.shared';

export const TOPIC = 'L10';

export { err, sumOf, TF_ASK, type Body };

export function meta<K extends QuestionKind>(id: string, conceptId: string, kind: K, difficulty: Difficulty, marks: number, version = 1) {
  return { id, topicId: TOPIC, conceptId, kind, difficulty, version, marks } as const;
}

// ---------------------------------------------------------------- conventions

/** Every L10 question carries this convention. */
export const ACT = 'Answer under the Indian Contract Act, 1872.';
export const WHOLE = 'Amounts are in whole rupees.';
// ---------------------------------------------------------------- names

export const PEOPLE = [
  'Aditi Rana',
  'Bikram Sethi',
  'Charu Nambiar',
  'Dinesh Gowda',
  'Esha Bakshi',
  'Faisal Ansari',
  'Geeta Bhandari',
  'Hemant Dubey',
  'Indu Pillai',
  'Jignesh Shah',
  'Kamala Hegde',
  'Lalit Tiwari',
  'Mohini Sarkar',
  'Nikhil Oberoi',
  'Pallavi Joshi',
  'Rakesh Thakur',
  'Shreya Kamath',
  'Tenzin Lama',
  'Usha Varma',
  'Yusuf Sheikh',
] as const;

/** Four different people: principal, agent, third person and the person the agent brings in. */
export function pickVars(rng: Rng): { p: string; a: string; t: string; s: string } {
  const [p, a, t, s] = rng.shuffle(PEOPLE);
  if (p === undefined || a === undefined || t === undefined || s === undefined) throw new Error('need four names');
  return { p, a, t, s };
}

// ---------------------------------------------------------------- numbers

export const rupees = (n: number) => formatRupees(n);

/** Read an amount back: '₹ 45,000' gives 45000 and 'Nil' gives 0; NaN otherwise. */
export function amountOf(text: string): number {
  if (text.startsWith('Nil')) return 0;
  const m = /^₹ ([\d,]+)/.exec(text);
  return m ? Number((m[1] ?? '').replace(/,/g, '')) : NaN;
}

export const NIL = 'Nil';

// ---------------------------------------------------------------- filling and reading back

/** Fill `{token}` placeholders. */
export function fill(text: string, vars: Record<string, string>): string {
  return text.replace(/\{(\w+)\}/g, (_, k: string) => {
    const v = vars[k];
    if (v === undefined) throw new Error(`no value for token ${k}`);
    return v;
  });
}

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * Read a filled text back against its pattern: the token values when it matches, otherwise null.
 * A token repeated in the pattern must carry the same value each time.
 */
export function readBack(pattern: string, text: string): Record<string, string> | null {
  const seen = new Set<string>();
  let source = '';
  let last = 0;
  for (const m of pattern.matchAll(/\{(\w+)\}/g)) {
    source += escape(pattern.slice(last, m.index));
    const name = m[1] ?? '';
    source += seen.has(name) ? `\\k<${name}>` : `(?<${name}>.+?)`;
    seen.add(name);
    last = (m.index ?? 0) + m[0].length;
  }
  source += escape(pattern.slice(last));
  const found = new RegExp(`^${source}$`).exec(text);
  return found === null ? null : { ...(found.groups ?? {}) };
}

// ---------------------------------------------------------------- multiple choice

export function mcqBody(
  rng: Rng,
  p: Omit<Body<McqQuestion>, 'options' | 'answer' | 'errors'> & { correct: string; errors: CommonError<string>[] },
): Body<McqQuestion> | null {
  try {
    const { options, answer, errors } = mcqFromErrors(rng, p.correct, p.errors);
    return { prompt: p.prompt, conventions: p.conventions, hints: p.hints, working: p.working, explanation: p.explanation, options, answer, errors };
  } catch {
    return null;
  }
}

export const optionText = (q: Pick<McqQuestion, 'options'>, id: string) => q.options.find((o) => o.id === id)?.text ?? '';

/** Four distinct options, one key mistake, every wrong option named and none of them the answer. */
export function mcqShapeOk(q: Pick<McqQuestion, 'options' | 'answer' | 'errors'>): boolean {
  const ids = new Set(q.options.map((o) => o.id));
  return (
    q.options.length === 4 &&
    new Set(q.options.map((o) => o.text)).size === 4 &&
    q.errors.length === 3 &&
    q.errors.filter((e) => e.key === true).length === 1 &&
    q.errors.every((e) => e.value !== q.answer && ids.has(e.value)) &&
    new Set(q.errors.map((e) => e.value)).size === 3
  );
}

/** A scenario of a bank-driven multiple-choice template. Wrong options are named slips. */
export interface McqScenario {
  id: string;
  /** The facts, with tokens. */
  text: string;
  /** The correct option, with tokens. */
  answer: string;
  /** Exactly three wrong options, with tokens; one is the key mistake. */
  wrong: CommonError<string>[];
  /** Why the answer is right: the explanation and the working. */
  rule: string;
}

/**
 * A multiple-choice template drawn from a bank of scenarios. The prompt is the filled facts, a blank
 * line and the fixed question `ask`. `key` maps each scenario id to the conclusion that opens the right
 * option; verify requires the marked option, and no other option, to open with it. The key is written
 * apart from the bank so verify does not simply echo the generator.
 */
export function bankMcq(p: {
  id: string;
  conceptId: string;
  difficulty: Difficulty;
  ask: string;
  scenarios: McqScenario[];
  key: Record<string, string>;
  hints: string[];
  version?: number;
}): Template<McqQuestion> {
  return {
    ...meta(p.id, p.conceptId, 'mcq', p.difficulty, 1, p.version ?? 1),
    generate(rng): Body<McqQuestion> | null {
      const s = rng.pick(p.scenarios);
      const v = pickVars(rng);
      const rule = fill(s.rule, v);
      return mcqBody(rng, {
        prompt: { text: `${fill(s.text, v)}\n\n${p.ask}` },
        conventions: [ACT],
        hints: p.hints,
        working: [{ title: 'Apply the provision', text: rule }],
        explanation: `${fill(s.answer, v)}. ${rule}`,
        correct: fill(s.answer, v),
        errors: s.wrong.map((e) => ({ ...e, value: fill(e.value, v), mistake: fill(e.mistake, v), why: fill(e.why, v) })),
      });
    },
    verify(q) {
      const suffix = `\n\n${p.ask}`;
      if (!q.prompt.text.endsWith(suffix) || q.conventions[0] !== ACT) return false;
      const facts = q.prompt.text.slice(0, -suffix.length);
      const hits = p.scenarios.flatMap((s) => {
        const v = readBack(s.text, facts);
        return v === null ? [] : [{ s, v }];
      });
      const hit = hits[0];
      const conclusion = hit === undefined ? undefined : p.key[hit.s.id];
      if (hits.length !== 1 || hit === undefined || conclusion === undefined) return false;
      const opening = fill(conclusion, hit.v);
      return mcqShapeOk(q) && optionText(q, q.answer).startsWith(opening) && q.options.filter((o) => o.text.startsWith(opening)).length === 1;
    },
  };
}

// ---------------------------------------------------------------- true/false

export interface TfEntry {
  id: string;
  /** The statement, with tokens. */
  text: string;
  answer: boolean;
  /** One precise sentence a learner can compare a reason against. */
  reason: string;
  /** The misconception behind the wrong verdict. */
  mistake: string;
  why: string;
}

/**
 * A true/false template drawn from a bank of statements. Each seed first draws the verdict, so both
 * verdicts are about equally common, then a statement with that verdict. `key` lists the ids of the
 * true statements apart from the bank; verify reads the statement back and checks the shown verdict.
 */
export function bankTf(p: { id: string; conceptId: string; difficulty: Difficulty; entries: TfEntry[]; trueIds: string[]; hints: string[]; version?: number }): Template<TfQuestion> {
  return {
    ...meta(p.id, p.conceptId, 'tf', p.difficulty, 2, p.version ?? 1),
    generate(rng): Body<TfQuestion> | null {
      const truth = rng.bool();
      const e = rng.pick(p.entries.filter((x) => x.answer === truth));
      const v = pickVars(rng);
      const reason = fill(e.reason, v);
      return {
        prompt: { text: `${TF_ASK}\n\n${fill(e.text, v)}` },
        conventions: [ACT],
        hints: p.hints,
        working: [{ title: 'Check the statement', text: reason }],
        explanation: `${e.answer ? 'True' : 'False'}. ${reason}`,
        answer: e.answer,
        reason,
        errors: [err(!e.answer, fill(e.mistake, v), fill(e.why, v), true)],
      };
    },
    verify(q) {
      const head = `${TF_ASK}\n\n`;
      if (!q.prompt.text.startsWith(head) || q.conventions[0] !== ACT) return false;
      const statement = q.prompt.text.slice(head.length);
      const hits = p.entries.filter((e) => readBack(e.text, statement) !== null);
      const hit = hits[0];
      return hits.length === 1 && hit !== undefined && p.trueIds.includes(hit.id) === q.answer && q.errors.length === 1 && q.errors.every((e) => e.value !== q.answer && e.key === true);
    },
  };
}

/** Shorthand for bank entries. */
export const yes = (id: string, text: string, reason: string, mistake: string, why: string): TfEntry => ({ id, text, answer: true, reason, mistake, why });
export const no = (id: string, text: string, reason: string, mistake: string, why: string): TfEntry => ({ id, text, answer: false, reason, mistake, why });
