/**
 * Shared pieces for the costing topics (C01 to C05): the cast of firms, and builders for questions
 * drawn from banks of original statements (classify, pick an example, true statement, three
 * statements, match), word scenes, figure questions, true/false questions and cost statements in
 * format form. Every `verify` finds the printed text in the bank again, or recomputes the figure from
 * the printed question.
 */
import type { CommonError, Difficulty, FormatQuestion, FormatRow, McqQuestion, QuestionKind, Table, TfQuestion } from '@/content/types';
import { rich, table } from '@/content/rich';
import { formatRupees, isWhole } from '@/engine/math/money';
import type { Template } from '../api';
import type { Rng } from '../rng';
import {
  answerText,
  err,
  numericMcq,
  readNumber,
  rupeesIn,
  shows,
  textMcq,
  withRetries,
  type McqBody,
  type OptionFormat,
} from '../shared/objective';

export { COUNT, PERCENT, RUPEES, answerText, count, err, near, readNumber, rupeesIn, shows, textMcq, withRetries } from '../shared/objective';
export type { McqBody, OptionFormat } from '../shared/objective';

export const rupees = (n: number) => formatRupees(n);
export const sum = (xs: readonly number[]) => xs.reduce((a, b) => a + b, 0);

type StaticKeys = 'id' | 'templateId' | 'topicId' | 'conceptId' | 'kind' | 'difficulty' | 'marks';
export type Body<Q> = Omit<Q, StaticKeys>;

export interface Head {
  id: string;
  conceptId: string;
  difficulty: Difficulty;
  version?: number;
}

/** The fixed part of a template; the topic is the first three characters of the id. */
export function meta<K extends QuestionKind>(h: Head, kind: K, marks: number) {
  return { id: h.id, topicId: h.id.slice(0, 3), conceptId: h.conceptId, kind, difficulty: h.difficulty, version: h.version ?? 1, marks } as const;
}

// ---------------------------------------------------------------- firms

const FIRMS = [
  'Sarayu Industries', 'Pampa Products', 'Bhavani Works', 'Tungabhadra Enterprises', 'Shivalik Makers',
  'Nilgiri Industries', 'Chambal Works', 'Godavari Products', 'Kutch Enterprises', 'Mahanadi Makers',
  'Satpura Industries', 'Periyar Products', 'Sutlej Works', 'Teesta Enterprises', 'Vaigai Makers',
] as const;

export const pickFirm = (rng: Rng): string => rng.pick(FIRMS);

export const MONTHS = ['April 2026', 'May 2026', 'June 2026', 'July 2026', 'August 2026', 'September 2026', 'October 2026', 'November 2026'] as const;
export const pickMonth = (rng: Rng): string => rng.pick(MONTHS);

export interface Product {
  /** 'steel chairs' */
  many: string;
  /** 'chair' */
  one: string;
}

const PRODUCTS: Product[] = [
  { many: 'steel chairs', one: 'chair' },
  { many: 'ceiling fans', one: 'fan' },
  { many: 'school bags', one: 'bag' },
  { many: 'pressure cookers', one: 'cooker' },
  { many: 'water bottles', one: 'bottle' },
  { many: 'table lamps', one: 'lamp' },
  { many: 'cotton shirts', one: 'shirt' },
  { many: 'cricket bats', one: 'bat' },
  { many: 'wall clocks', one: 'clock' },
  { many: 'hand tools', one: 'tool' },
];

export const pickProduct = (rng: Rng): Product => rng.pick(PRODUCTS);

// ---------------------------------------------------------------- reading a printed question

type WithPrompt = Pick<McqQuestion, 'prompt'>;

/** The cell beside a printed row label, in any table of the prompt. */
export function cell(q: WithPrompt, label: string, col = 1): string | undefined {
  for (const t of q.prompt.tables ?? []) {
    const row = t.rows.find((r) => r[0] === label);
    if (row) return row[col];
  }
  return undefined;
}

/** The figure beside a printed row label; NaN when the row is missing. */
export const val = (q: WithPrompt, label: string, col = 1): number => readNumber(cell(q, label, col));
/** The figure beside a label, or 0 when the question does not list it. */
export const valOr0 = (q: WithPrompt, label: string, col = 1): number => (cell(q, label, col) === undefined ? 0 : val(q, label, col));
/** All rupee amounts in the prompt text. */
export const amounts = (q: WithPrompt): number[] => rupeesIn(q.prompt.text);
/** All percentages in the prompt text, in order. */
export const percents = (q: WithPrompt): number[] => [...q.prompt.text.matchAll(/(\d+(?:\.\d+)?)%/g)].map((m) => Number(m[1]));
/** The first number in the prompt text that a pattern captures. */
export function grab(q: WithPrompt, re: RegExp): number {
  const m = re.exec(q.prompt.text);
  return m ? readNumber(m[1]) : NaN;
}

/** A two-column table of labels and rupee amounts. */
export const money = (rows: readonly (readonly [string, number])[], head: [string, string] = ['Particulars', 'Amount'], caption?: string): Table =>
  table([...head], rows.map(([l, n]) => [l, rupees(n)]), caption);

/** Exactly one key mistake among the wrong options, and no error on the answer. */
const sound = (q: McqQuestion) =>
  q.options.length === 4 && q.errors.length === 3 && q.errors.filter((e) => e.key === true).length === 1 && q.errors.every((e) => e.value !== q.answer);

// ---------------------------------------------------------------- figure questions

export interface FigureParts {
  text: string;
  tables?: Table[];
  conventions?: string[];
  hints: string[];
  working: { title: string; text: string }[];
  explanation: string;
  answer: number;
  errors: CommonError<number>[];
}

/** A question whose options are figures; `check` recomputes the answer from the printed question. */
export function figureTemplate(
  h: Head & { format: OptionFormat; build: (rng: Rng) => FigureParts | null; check: (q: McqQuestion) => number },
): Template<McqQuestion> {
  return {
    ...meta(h, 'mcq', 1),
    generate: withRetries((rng): McqBody | null => {
      const p = h.build(rng);
      if (p === null || !(p.answer > 0)) return null;
      if (h.format.dp === 0 && !isWhole(p.answer)) return null;
      return numericMcq(rng, {
        prompt: rich(p.text, p.tables),
        conventions: p.conventions ?? [],
        hints: p.hints,
        working: p.working,
        explanation: p.explanation,
        answer: p.answer,
        errors: p.errors,
        format: h.format,
      });
    }),
    verify: (q) => sound(q) && shows(q, h.check(q)),
  };
}

/** A question whose options are words built from figures; `check` gives the right words from the printed question. */
export function computedTextTemplate(
  h: Head & {
    build: (rng: Rng) => (Omit<FigureParts, 'answer' | 'errors'> & { correct: string; errors: CommonError<string>[] }) | null;
    check: (q: McqQuestion) => string;
  },
): Template<McqQuestion> {
  return {
    ...meta(h, 'mcq', 1),
    generate: withRetries((rng): McqBody | null => {
      const p = h.build(rng);
      if (p === null) return null;
      return textMcq(rng, {
        prompt: rich(p.text, p.tables),
        conventions: p.conventions ?? [],
        hints: p.hints,
        working: p.working,
        explanation: p.explanation,
        correct: p.correct,
        errors: p.errors,
      });
    }),
    verify: (q) => sound(q) && answerText(q) === h.check(q),
  };
}

// ---------------------------------------------------------------- word scenes

export interface Scene {
  stem: string;
  correct: string;
  wrong: CommonError<string>[];
  hints?: string[];
  why: string;
}

/** A bank of written scenes; `verify` finds the printed stem again. */
export function sceneTemplate(h: Head & { scenes: readonly Scene[]; hints: string[]; conventions?: string[] }): Template<McqQuestion> {
  return {
    ...meta(h, 'mcq', 1),
    generate: withRetries((rng): McqBody | null => {
      const s = rng.pick(h.scenes);
      return textMcq(rng, {
        prompt: rich(s.stem),
        conventions: h.conventions ?? [],
        hints: s.hints ?? h.hints,
        working: [{ title: 'Reasoning', text: s.why }],
        explanation: s.why,
        correct: s.correct,
        errors: s.wrong,
      });
    }),
    verify(q) {
      const s = h.scenes.find((x) => x.stem === q.prompt.text);
      return s !== undefined && sound(q) && answerText(q) === s.correct && q.options.every((o) => o.text === s.correct || s.wrong.some((w) => w.value === o.text));
    },
  };
}

// ---------------------------------------------------------------- classify and pick

export interface Category {
  /** The option text. */
  label: string;
  /** One sentence that says what belongs here; used as the reason when it is wrongly chosen. */
  means: string;
  /** The mistake of choosing it, when “Chose a case of …” does not read well. */
  chosen?: string;
}

export interface Item<K extends string> {
  /** The scene or description printed in a classify question. */
  text: string;
  /** Short name used as an option in a pick question. */
  short?: string;
  is: K;
  /** The category it is most often confused with. */
  near: K;
  why: string;
}

export const item = <K extends string>(text: string, is: K, near: K, why: string, short?: string): Item<K> =>
  short === undefined ? { text, is, near, why } : { text, is, near, why, short };

/** Print an item and ask which category it belongs to. */
export function classifyTemplate<K extends string>(
  h: Head & { cats: Record<K, Category>; items: readonly Item<K>[]; ask: string; hints: string[]; conventions?: string[] },
): Template<McqQuestion> {
  const keys = Object.keys(h.cats) as K[];
  const text = (i: Item<K>) => `${i.text}\n\n${h.ask}`;
  return {
    ...meta(h, 'mcq', 1),
    generate: withRetries((rng): McqBody | null => {
      const i = rng.pick(h.items);
      return textMcq(rng, {
        prompt: rich(text(i)),
        conventions: h.conventions ?? [],
        hints: h.hints,
        working: [{ title: 'Reasoning', text: i.why }],
        explanation: `${h.cats[i.is].label}. ${i.why}`,
        correct: h.cats[i.is].label,
        errors: keys
          .filter((k) => k !== i.is)
          .map((k) => err(h.cats[k].label, h.cats[k].chosen ?? `Chose “${h.cats[k].label}”.`, h.cats[k].means, k === i.near ? true : undefined)),
      });
    }),
    verify(q) {
      const i = h.items.find((x) => text(x) === q.prompt.text);
      return i !== undefined && sound(q) && answerText(q) === h.cats[i.is].label;
    },
  };
}

/** Ask for an example of a category; the wrong options are examples of the other categories. */
export function pickTemplate<K extends string>(
  h: Head & {
    cats: Record<K, Category>;
    items: readonly Item<K>[];
    /** The question for each category that may be asked. */
    asks: Partial<Record<K, string>>;
    hints: string[];
    conventions?: string[];
  },
): Template<McqQuestion> {
  const keys = Object.keys(h.asks) as K[];
  const name = (i: Item<K>) => i.short ?? i.text;
  return {
    ...meta(h, 'mcq', 1),
    generate: withRetries((rng): McqBody | null => {
      const k = rng.pick(keys);
      const right = rng.pick(h.items.filter((i) => i.is === k));
      const others = rng.shuffle(h.items.filter((i) => i.is !== k));
      const first = others.find((i) => i.near === k) ?? others[0];
      const rest = others.filter((i) => i !== first).slice(0, 2);
      if (first === undefined) return null;
      const wrong = (i: Item<K>, key?: true) => err(name(i), h.cats[i.is].chosen ?? `Chose a case of “${h.cats[i.is].label}”.`, i.why, key);
      return textMcq(rng, {
        prompt: rich(h.asks[k] as string),
        conventions: h.conventions ?? [],
        hints: h.hints,
        working: [{ title: 'Reasoning', text: right.why }],
        explanation: `${name(right)}: ${right.why}`,
        correct: name(right),
        errors: [wrong(first, true), ...rest.map((i) => wrong(i))],
      });
    }),
    verify(q) {
      const k = keys.find((x) => h.asks[x] === q.prompt.text);
      const is = (text: string) => h.items.find((i) => name(i) === text)?.is;
      return k !== undefined && sound(q) && q.options.every((o) => is(o.text) !== undefined && (is(o.text) === k) === (o.id === q.answer));
    },
  };
}

// ---------------------------------------------------------------- facts: a true and a false wording of one point

export interface Fact {
  /** The true statement. */
  t: string;
  /** A false statement on the same point: a mistake learners make. */
  f: string;
  /** Why the first is right and the second wrong. */
  why: string;
}

export const fact = (t: string, f: string, why: string): Fact => ({ t, f, why });

/** The reason a statement is wrong: the right position, then why. */
const righted = (x: Fact) => `${x.t} ${x.why}`;

/** “Which statement is correct?” or “Which is NOT correct?”, from a bank of facts. */
export function factTemplate(h: Head & { about: string; facts: readonly Fact[]; hints: string[]; ask?: 'true' | 'false' | 'either' }): Template<McqQuestion> {
  const prompts = {
    true: `Which of these statements about ${h.about} is correct?`,
    false: `Three of these statements about ${h.about} are correct. Which one is NOT correct?`,
  };
  return {
    ...meta(h, 'mcq', 1),
    generate: withRetries((rng): McqBody | null => {
      const mode = h.ask === undefined || h.ask === 'either' ? (rng.bool() ? 'true' : 'false') : h.ask;
      const [own, ...others] = rng.shuffle(h.facts).slice(0, 4) as [Fact, ...Fact[]];
      return textMcq(rng, {
        prompt: rich(prompts[mode]),
        conventions: [],
        hints: h.hints,
        working: [{ title: mode === 'true' ? 'Why it is correct' : 'What is correct', text: mode === 'true' ? own.why : righted(own) }],
        explanation: righted(own),
        correct: mode === 'true' ? own.t : own.f,
        errors: others.map((o, i) =>
          mode === 'true'
            ? err(o.f, 'Accepted a statement that is wrong.', righted(o), i === 0 ? true : undefined)
            : err(o.t, 'Rejected a statement that is correct.', o.why, i === 0 ? true : undefined),
        ),
      });
    }),
    verify(q) {
      const mode = q.prompt.text === prompts.true ? 'true' : q.prompt.text === prompts.false ? 'false' : undefined;
      if (mode === undefined || !sound(q)) return false;
      const truth = (s: string) => (h.facts.some((x) => x.t === s) ? true : h.facts.some((x) => x.f === s) ? false : undefined);
      return q.options.every((o) => truth(o.text) !== undefined && (truth(o.text) === (mode === 'true')) === (o.id === q.answer));
    },
  };
}

const ROMAN = ['I', 'II', 'III'] as const;
const SUBSETS: number[][] = [[0], [1], [2], [0, 1], [0, 2], [1, 2], [0, 1, 2]];
const subsetText = (s: readonly number[]) => (s.length === 3 ? 'I, II and III' : s.length === 2 ? `${ROMAN[s[0] as 0]} and ${ROMAN[s[1] as 0]} only` : `${ROMAN[s[0] as 0]} only`);

/** Three statements, each in its true or its false wording: which of them are correct? */
export function statementsTemplate(h: Head & { about: string; facts: readonly Fact[]; hints: string[] }): Template<McqQuestion> {
  const lines = (s: readonly string[]) => `Read these statements about ${h.about}.\n\nI. ${s[0]}\nII. ${s[1]}\nIII. ${s[2]}\n\nWhich of them are correct?`;
  return {
    ...meta(h, 'mcq', 1),
    generate: withRetries((rng): McqBody | null => {
      const chosen = rng.shuffle(h.facts).slice(0, 3);
      const right = rng.pick(SUBSETS);
      const holds = (i: number) => right.includes(i);
      // The first statement on which a wrong option differs from the truth names its mistake.
      const slip = (s: readonly number[], key?: true): CommonError<string> => {
        const i = [0, 1, 2].find((n) => s.includes(n) !== holds(n)) as 0;
        const own = chosen[i] as Fact;
        return err(subsetText(s), holds(i) ? `Rejected statement ${ROMAN[i]}, which is correct.` : `Accepted statement ${ROMAN[i]}, which is wrong.`, holds(i) ? own.why : righted(own), key);
      };
      const others = SUBSETS.filter((s) => s !== right);
      const distance = (s: readonly number[]) => [0, 1, 2].filter((n) => s.includes(n) !== holds(n)).length;
      const closest = rng.pick(others.filter((s) => distance(s) === 1));
      return textMcq(rng, {
        prompt: rich(lines(chosen.map((x, i) => (holds(i) ? x.t : x.f)))),
        conventions: [],
        hints: h.hints,
        working: chosen.map((x, i) => ({ title: `Statement ${ROMAN[i as 0]}`, text: holds(i) ? `Correct. ${x.why}` : `Wrong. ${righted(x)}` })),
        explanation: `Correct: ${subsetText(right)}.`,
        correct: subsetText(right),
        errors: [slip(closest, true), ...rng.shuffle(others.filter((s) => s !== closest)).slice(0, 2).map((s) => slip(s))],
      });
    }),
    verify(q) {
      const m = /\nI\. (.+)\nII\. (.+)\nIII\. (.+)\n/.exec(q.prompt.text);
      if (!m || !sound(q)) return false;
      const truths = [m[1], m[2], m[3]].map((s) => (h.facts.some((x) => x.t === s) ? true : h.facts.some((x) => x.f === s) ? false : undefined));
      if (truths.includes(undefined)) return false;
      const right = [0, 1, 2].filter((i) => truths[i] === true);
      return right.length > 0 && answerText(q) === subsetText(right);
    },
  };
}

// ---------------------------------------------------------------- match two lists

const LETTERS = ['P', 'Q', 'R', 'S'] as const;

/** Match four terms with four meanings; wrong options swap two or more of them. */
export function matchTemplate(
  h: Head & { intro: string; heads: [string, string]; pairs: readonly (readonly [string, string])[]; hints: string[] },
): Template<McqQuestion> {
  const text = (perm: readonly number[]) => perm.map((m, i) => `${i + 1}-${LETTERS[m as 0]}`).join(', ');
  return {
    ...meta(h, 'mcq', 1),
    generate: withRetries((rng): McqBody | null => {
      const chosen = rng.shuffle(h.pairs).slice(0, 4);
      if (new Set(chosen.map((p) => p[1])).size < 4) return null;
      const order = rng.shuffle([0, 1, 2, 3]);
      const right = [0, 1, 2, 3].map((i) => order.indexOf(i));
      const swap = (a: number, b: number, key?: true): CommonError<string> => {
        const perm = right.map((m, i) => (i === a ? (right[b] as number) : i === b ? (right[a] as number) : m));
        const [x, y] = [chosen[a], chosen[b]] as [readonly [string, string], readonly [string, string]];
        return err(text(perm), `Exchanged items ${a + 1} and ${b + 1}.`, `Item ${a + 1}, ${x[0]}, goes with: ${x[1]}. Item ${b + 1}, ${y[0]}, goes with: ${y[1]}.`, key);
      };
      const swaps = rng.shuffle([[0, 1], [0, 2], [0, 3], [1, 2], [1, 3], [2, 3]] as [number, number][]);
      const [s1, s2, s3] = swaps as [[number, number], [number, number], [number, number]];
      return textMcq(rng, {
        prompt: rich(h.intro, [table(['No.', h.heads[0], 'Letter', h.heads[1]], [0, 1, 2, 3].map((r) => [String(r + 1), (chosen[r] as readonly [string, string])[0], LETTERS[r as 0], (chosen[order[r] as number] as readonly [string, string])[1]]))]),
        conventions: [],
        hints: h.hints,
        working: chosen.map((p, i) => ({ title: `Item ${i + 1}: ${p[0]}`, text: `${LETTERS[right[i] as 0]}: ${p[1]}` })),
        explanation: `The right match is ${text(right)}.`,
        correct: text(right),
        errors: [swap(...s1, true), swap(...s2), swap(...s3)],
      });
    }),
    verify(q) {
      const rows = q.prompt.tables?.[0]?.rows ?? [];
      if (rows.length !== 4 || !sound(q)) return false;
      const want = rows.map((r) => rows.findIndex((x) => h.pairs.some((p) => p[0] === r[1] && p[1] === x[3])));
      return want.every((w) => w >= 0) && answerText(q) === text(want);
    },
  };
}

// ---------------------------------------------------------------- true or false

export const TF_ASK = 'State whether the statement is true or false, and give a reason.';

/** A true/false question from a bank of facts. */
export function tfTemplate(h: Head & { facts: readonly Fact[]; hints: string[] }): Template<TfQuestion> {
  return {
    ...meta(h, 'tf', 2),
    generate(rng): Body<TfQuestion> {
      const x = rng.pick(h.facts);
      const answer = rng.bool();
      const reason = answer ? x.why : righted(x);
      return {
        prompt: rich(`${TF_ASK}\n\n${answer ? x.t : x.f}`),
        conventions: [],
        hints: h.hints,
        working: [{ title: 'Check the statement', text: reason }],
        explanation: `${answer ? 'True' : 'False'}. ${reason}`,
        answer,
        reason,
        errors: [err(!answer, answer ? 'Rejected a statement that is correct.' : 'Accepted a statement that is wrong.', reason, true)],
      };
    },
    verify(q) {
      const s = q.prompt.text.split('\n\n')[1];
      const x = h.facts.find((v) => v.t === s || v.f === s);
      return x !== undefined && (x.t === s) === q.answer && q.errors.length === 1 && q.errors[0]?.value === !q.answer;
    },
  };
}

// ---------------------------------------------------------------- cost statements in format form

export const row = (label: string, ...cells: (number | null)[]): FormatRow => ({ label, cells });
export const total = (label: string, ...cells: (number | null)[]): FormatRow => ({ label, cells, subtotal: true });

/** Assemble a format body: whole positive figures only, every label offered once, distractors mixed in. */
export function sheetBody(
  rng: Rng,
  p: Omit<Body<FormatQuestion>, 'labels' | 'alternatives'> & { distractors: string[]; alternatives?: Record<string, string[]> },
): Body<FormatQuestion> | null {
  if (p.answer.some((r) => r.cells.some((c) => c !== null && !(isWhole(c) && c > 0)))) return null;
  const { distractors, alternatives, ...rest } = p;
  const own = new Set(p.answer.map((r) => r.label));
  const labels = rng.shuffle([...new Set([...p.answer.filter((r) => r.given !== true).map((r) => r.label), ...distractors.filter((d) => !own.has(d))])]);
  return { ...rest, labels, alternatives: alternatives ?? {} };
}

/** The sheet shows exactly the expected rows in order, offers each label, and its mistakes sit on its own rows. */
export function sheetOk(q: FormatQuestion, expected: readonly FormatRow[]): boolean {
  const key = (r: FormatRow) => `${r.label}|${r.cells.map((c) => (c === null ? '-' : String(Math.round(c)))).join(',')}`;
  return (
    q.answer.length === expected.length &&
    q.answer.every((r, i) => key(r) === key(expected[i] as FormatRow)) &&
    q.answer.every((r) => r.given === true || q.labels.includes(r.label)) &&
    q.errors.filter((e) => e.key === true).length === 1 &&
    q.errors.every((e) => q.answer.some((r) => r.label === e.value))
  );
}
