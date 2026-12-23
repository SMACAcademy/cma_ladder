/**
 * Shared pieces for the L08 indemnity and guarantee templates: parties, conventions, rupee formatting,
 * multiple-choice and true/false bodies, scenario matching and the law-case long answer.
 */
import type { CommonError, Difficulty, McqQuestion, QuestionKind, TfQuestion } from '@/content/types';
import { formatRupees } from '@/engine/math/money';
import type { Template } from '../api';
import { mcqFromErrors } from '../errors';
import type { Rng } from '../rng';
import { err, TF_ASK, type Body } from './law.shared';

export const TOPIC = 'L08';

export { err, TF_ASK, type Body };

export function meta<K extends QuestionKind>(id: string, conceptId: string, kind: K, difficulty: Difficulty, marks: number, version = 1) {
  return { id, topicId: TOPIC, conceptId, kind, difficulty, version, marks } as const;
}

// ---------------------------------------------------------------- conventions

/** Every L08 question carries this convention. */
export const ACT = 'Answer under the Indian Contract Act, 1872.';
export const WHOLE = 'Amounts are in whole rupees.';
// ---------------------------------------------------------------- parties

/** People who appear as debtors, sureties, indemnifiers or indemnity holders. */
const PEOPLE = [
  'Aarav Mehta',
  'Bhavana Rao',
  'Chetan Kulkarni',
  'Divya Menon',
  'Farhan Qureshi',
  'Gauri Deshpande',
  'Harpreet Sandhu',
  'Ishita Banerjee',
  'Jatin Malhotra',
  'Kavya Reddy',
  'Lokesh Yadav',
  'Mitali Ghosh',
  'Naveen Pillai',
  'Ojas Kapoor',
  'Priyanka Saini',
  'Rohit Bhatt',
  'Sana Shaikh',
  'Tarun Chawla',
  'Uma Krishnan',
  'Varun Agarwal',
] as const;

/** Lenders who appear as creditors. */
const LENDERS = [
  'Sahyadri Co-operative Bank',
  'Ganga Finance Company',
  'Indus Credit Society',
  'Konkan Urban Bank',
  'Aravali Finance Company',
  'Tapti Co-operative Bank',
] as const;

/** Sellers who appear as creditors for goods sold on credit. */
const SUPPLIERS = [
  'Narmada Steel Traders',
  'Coromandel Paper Mills',
  'Malabar Spice Exporters',
  'Vindhya Cement Agency',
  'Kaveri Textile Mills',
  'Deccan Agro Supplies',
] as const;

export interface Parties {
  /** A lender. */
  creditor: string;
  /** A seller of goods on credit. */
  supplier: string;
  debtor: string;
  surety: string;
  /** Two further people, distinct from the three above: co-sureties, a third person or a claimant. */
  other: string;
  fourth: string;
}

export function pickParties(rng: Rng): Parties {
  const [debtor, surety, other, fourth] = rng.shuffle(PEOPLE) as unknown as [string, string, string, string];
  return { creditor: rng.pick(LENDERS), supplier: rng.pick(SUPPLIERS), debtor, surety, other, fourth };
}

// ---------------------------------------------------------------- numbers

export const rupees = (n: number) => formatRupees(n);

/** Every amount written as '₹ 1,20,000' in a string, in order. */
export function rupeesIn(s: string): number[] {
  return [...s.matchAll(/₹ ([\d,]+)/g)].map((m) => Number((m[1] ?? '').replace(/,/g, '')));
}

/** Read an amount option back: '₹ 45,000' gives 45000 and 'Nil' gives 0; NaN otherwise. */
export function amountOf(text: string): number {
  if (text.startsWith('Nil')) return 0;
  const m = /^₹ ([\d,]+)/.exec(text);
  return m ? Number((m[1] ?? '').replace(/,/g, '')) : NaN;
}

export const NIL = 'Nil';

// ---------------------------------------------------------------- errors and multiple choice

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

export const optionText =(q: McqQuestion, id: string) => q.options.find((o) => o.id === id)?.text ?? '';

/** The answer text is `expected`, the four options are distinct, a key mistake is shown and no error marks the answer. */
export function mcqOk(q: McqQuestion, expected: string): boolean {
  return (
    q.options.length === 4 &&
    optionText(q, q.answer) === expected &&
    new Set(q.options.map((o) => o.text)).size === q.options.length &&
    q.errors.length === 3 &&
    q.errors.some((e) => e.key === true) &&
    q.errors.every((e) => e.value !== q.answer)
  );
}

// ---------------------------------------------------------------- scenario matching

const MARKS = ['\u0001', '\u0002', '\u0003', '\u0004', '\u0005', '\u0006'] as const;
const SENTINEL: Parties = { creditor: MARKS[0], supplier: MARKS[5], debtor: MARKS[1], surety: MARKS[2], other: MARKS[3], fourth: MARKS[4] };

/**
 * Does `text` read as `render` with some choice of parties? The scenario is rendered with sentinel
 * names, which then become wildcards; every other word must match exactly.
 */
export function readsAs(render: (p: Parties) => string, text: string): boolean {
  const pattern = render(SENTINEL)
    .replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    .replace(/[\u0001-\u0006]/g, '[A-Z][\\w.&\' -]+?');
  return new RegExp(`^${pattern}$`).test(text);
}

/** Index of the one scenario in `bank` that `text` reads as, or -1 when none or more than one does. */
export function scenarioIndex<S>(bank: readonly S[], render: (s: S) => (p: Parties) => string, text: string): number {
  const hits = bank.flatMap((s, i) => (readsAs(render(s), text) ? [i] : []));
  return hits.length === 1 ? (hits[0] ?? -1) : -1;
}

// ---------------------------------------------------------------- true/false from a statement bank

export interface TfStatement {
  statement: string;
  answer: boolean;
  /** One precise sentence, citing the section where that helps. */
  reason: string;
  /** The misconception behind the wrong verdict. */
  mistake: string;
  why: string;
}

/**
 * A true/false template over a bank of statements. Each seed first draws the verdict (so both verdicts
 * are about equally common), then a statement with that verdict. Verify finds the statement in the bank
 * and checks the verdict, reason and explanation all agree with it.
 */
export function tfBankTemplate(p: { id: string; conceptId: string; difficulty: Difficulty; bank: TfStatement[]; hints: string[]; version?: number }): Template<TfQuestion> {
  return {
    ...meta(p.id, p.conceptId, 'tf', p.difficulty, 2, p.version ?? 1),
    generate(rng): Body<TfQuestion> | null {
      const truth = rng.bool();
      const pool = p.bank.filter((s) => s.answer === truth);
      if (pool.length === 0) return null;
      const s = rng.pick(pool);
      return {
        prompt: { text: `${TF_ASK}\n\n${s.statement}` },
        conventions: [ACT],
        hints: p.hints,
        working: [{ title: 'Check the statement', text: s.reason }],
        explanation: `${s.answer ? 'True' : 'False'}. ${s.reason}`,
        answer: s.answer,
        reason: s.reason,
        errors: [err(!s.answer, s.mistake, s.why, true)],
      };
    },
    verify(q) {
      const statement = q.prompt.text.startsWith(`${TF_ASK}\n\n`) ? q.prompt.text.slice(TF_ASK.length + 2) : '';
      const found = p.bank.filter((s) => s.statement === statement);
      const s = found[0];
      return (
        found.length === 1 &&
        s !== undefined &&
        s.answer === q.answer &&
        q.reason === s.reason &&
        q.explanation.startsWith(q.answer ? 'True.' : 'False.') &&
        q.conventions.includes(ACT) &&
        q.errors.length > 0 &&
        q.errors.every((e) => e.value !== q.answer)
      );
    },
  };
}

// ---------------------------------------------------------------- multiple choice over a scenario bank

export interface McqScenario {
  facts: (p: Parties) => string;
  correct: string;
  /** Exactly the wrong options to show: three named slips, one marked key. */
  wrong: CommonError<string>[];
  working: string;
  explanation: string;
}

/** A multiple-choice template that draws one scenario and asks `question` about it. */
export function scenarioMcqTemplate(p: {
  id: string;
  conceptId: string;
  difficulty: Difficulty;
  bank: McqScenario[];
  question: string;
  hints: string[];
  version?: number;
}): Template<McqQuestion> {
  return {
    ...meta(p.id, p.conceptId, 'mcq', p.difficulty, 1, p.version ?? 1),
    generate(rng): Body<McqQuestion> | null {
      const s = rng.pick(p.bank);
      const parties = pickParties(rng);
      return mcqBody(rng, {
        prompt: { text: `${s.facts(parties)}\n\n${p.question}` },
        conventions: [ACT],
        hints: p.hints,
        working: [{ title: 'Apply the provision', text: s.working }],
        explanation: s.explanation,
        correct: s.correct,
        errors: s.wrong,
      });
    },
    verify(q) {
      const suffix = `\n\n${p.question}`;
      if (!q.prompt.text.endsWith(suffix)) return false;
      const facts = q.prompt.text.slice(0, -suffix.length);
      const i = scenarioIndex(p.bank, (s) => s.facts, facts);
      const s = p.bank[i];
      return s !== undefined && mcqOk(q, s.correct) && q.conventions.includes(ACT);
    },
  };
}
