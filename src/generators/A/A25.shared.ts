/**
 * Template builders for the topics A25 to A28: banks of points, classifications, matched pairs and scenes for theory,
 * and printed-figure questions for calculations. Every builder's `verify` works from the printed question: a theory
 * question is looked up again in its bank, a calculation is solved again by the topic's own reader (`<id>.check.ts`).
 */
import type { CommonError, Difficulty, EntryLine, EntryQuestion, FormatQuestion, FormatRow, McqQuestion, NumericQuestion, QuestionKind, RichText, WorkingStep } from '@/content/types';
import { rich, table } from '@/content/rich';
import type { Template } from '../api';
import type { Rng } from '../rng';
import { entryBody, entryOk, formatBody, formatOk, numericBody } from '../shared/accountsBody';
import { answerText, err, numericMcq, RUPEES, textMcq, withRetries, type McqBody, type OptionFormat } from '../shared/objective';

export { rich, table };

// ---------------------------------------------------------------- names

const PEOPLE = [
  'Meera', 'Arjun', 'Farhan', 'Gurpreet', 'Lakshmi', 'Joseph', 'Nandini', 'Tenzin', 'Imran', 'Kavya', 'Suresh', 'Ananya',
  'Rahul', 'Fatima', 'Venkat', 'Pooja', 'Harish', 'Sneha', 'Deepak', 'Zoya', 'Bhaskar', 'Ritika', 'Manoj', 'Leela',
] as const;

const FIRMS = [
  'Kaveri Traders', 'Sahyadri Stores', 'Narmada Agencies', 'Lotus Garments', 'Deccan Tools', 'Malabar Spices', 'Konark Furniture',
  'Brahmaputra Tea House', 'Vindhya Tiles', 'Aravalli Motors', 'Godavari Paper Mart', 'Nilgiri Foods', 'Chambal Ceramics', 'Satpura Electricals',
] as const;

/** The people and firms that fill a scene: {A}, {B} and {C} are people, {F} and {G} are firms. */
export type Cast = Record<'A' | 'B' | 'C' | 'F' | 'G', string>;

export function pickCast(rng: Rng): Cast {
  const [A, B, C] = rng.shuffle(PEOPLE) as [string, string, string];
  const [F, G] = rng.shuffle(FIRMS) as [string, string];
  return { A, B, C, F, G };
}

const HOLDER = /\{([ABCFG])\}/g;
export const fill = (text: string, cast: Cast): string => text.replace(HOLDER, (_, k: keyof Cast) => cast[k]);

/** The cast printed in `shown`, when it is `text` with its holders filled; null when it is another text. */
export function readCast(text: string, shown: string): Partial<Cast> | null {
  const seen: string[] = [];
  const source = text
    .split(/(\{[ABCFG]\})/)
    .map((part) => {
      const k = /^\{([ABCFG])\}$/.exec(part)?.[1];
      if (k === undefined) return part.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      if (seen.includes(k)) return `\\k<${k}>`;
      seen.push(k);
      return `(?<${k}>[A-Z][A-Za-z ]+?)`;
    })
    .join('');
  const m = new RegExp(`^${source}$`).exec(shown);
  return m ? { ...m.groups } : null;
}

// ---------------------------------------------------------------- bank shapes

/** One point of theory, with a right and a wrong wording. `why` holds for both. */
export interface Point {
  right: string;
  wrong: string;
  /** The misunderstanding behind the wrong wording. */
  slip: string;
  why: string;
}

export interface Category {
  label: string;
  /** What belongs here, to follow 'Read it as ...': 'a rule made by Parliament'. */
  is: string;
}

export interface Item<K extends string> {
  text: string;
  cat: K;
  /** The category it is most often confused with. */
  near: K;
  because: string;
}

export interface Scene {
  text: string;
  correct: string;
  /** At least three; exactly one has `key`. */
  wrong: { text: string; slip: string; why: string; key?: true }[];
  because: string;
}

export const no = (text: string, slip: string, why: string, key?: true): Scene['wrong'][number] => (key ? { text, slip, why, key } : { text, slip, why });

interface Common {
  name: string;
  concept: string;
  difficulty: Difficulty;
  hint: string;
}

const NUMERALS = ['1', '2'] as const;
const VERDICTS = ['Only statement 1 is correct', 'Only statement 2 is correct', 'Both statements are correct', 'Neither statement is correct'] as const;
const verdict = (a: boolean, b: boolean) => (a && b ? VERDICTS[2] : a ? VERDICTS[0] : b ? VERDICTS[1] : VERDICTS[3]);

/** What a calculation prints and offers; `answer` comes from the engine. */
export interface Posed {
  text: string;
  /** Label and figure rows shown under the text. */
  rows?: [string, string][];
  head?: [string, string];
  conventions: string[];
  hints: string[];
  working: [string, string][];
  explanation: string;
  answer: number;
  errors: CommonError<number>[];
}

export type Solvers = Record<string, (q: { prompt: RichText }) => number>;

const promptOf = (p: Posed): RichText => rich(p.text, p.rows ? [table(p.head ?? ['Particulars', 'Amount'], p.rows)] : undefined);
const steps = (w: [string, string][]): WorkingStep[] => w.map(([title, text]) => ({ title, text }));

/** The builders bound to one topic. */
export function topicKit(topic: string, solvers: Solvers = {}) {
  const meta = <K extends QuestionKind>(name: string, conceptId: string, kind: K, difficulty: Difficulty, marks: number, version = 1) =>
    ({ id: `${topic}.${name}`, topicId: topic, conceptId, kind, difficulty, version, marks }) as const;

  const theoryBody = (p: { text: string; hint: string; because: string }) => ({
    prompt: rich(p.text),
    conventions: [],
    hints: [p.hint],
    working: [{ title: 'Reasoning', text: p.because }],
    explanation: p.because,
  });

  /** 'Which statement about X is correct?' (or not correct), from a bank of points. `ask` replaces the usual question. */
  function points(p: Common & { about: string; bank: Point[]; find: 'right' | 'wrong'; ask?: string }): Template<McqQuestion> {
    const ask = p.ask !== undefined ? p.ask : p.find === 'right' ? `Which statement about ${p.about} is correct?` : `Which statement about ${p.about} is **not** correct?`;
    return {
      ...meta(p.name, p.concept, 'mcq', p.difficulty, 1),
      generate(rng) {
        const [first, ...rest] = rng.shuffle(p.bank).slice(0, 4) as [Point, ...Point[]];
        const right = p.find === 'right';
        return textMcq(rng, {
          ...theoryBody({ text: ask, hint: p.hint, because: first.why }),
          correct: right ? first.right : first.wrong,
          errors: rest.map((x, i) =>
            err(right ? x.wrong : x.right, right ? x.slip : 'Doubted a statement that is correct.', x.why, i === 0 ? true : undefined)),
        });
      },
      verify(q) {
        const good = (s: string) => p.bank.some((x) => x.right === s);
        const bad = (s: string) => p.bank.some((x) => x.wrong === s);
        return q.prompt.text === ask && q.options.every((o) => ((o.id === q.answer) === (p.find === 'right') ? good(o.text) : bad(o.text)));
      },
    };
  }

  /** Two statements on X: which of them hold? */
  function pairs(p: Common & { about: string; bank: Point[] }): Template<McqQuestion> {
    return {
      ...meta(p.name, p.concept, 'mcq', p.difficulty, 1),
      generate(rng) {
        const two = rng.shuffle(p.bank).slice(0, 2) as [Point, Point];
        const holds = [rng.bool(), rng.bool()] as [boolean, boolean];
        const text = [`Consider these statements about ${p.about}.`, ...two.map((x, i) => `**Statement ${NUMERALS[i]}:** ${holds[i] ? x.right : x.wrong}`)].join('\n');
        const why = (i: 0 | 1) => `Statement ${NUMERALS[i]} is ${holds[i] ? 'correct' : 'not correct'}. ${two[i].why}`;
        const slip = (i: 0 | 1) => (holds[i] ? `Rejected statement ${NUMERALS[i]}, which is correct.` : two[i].slip);
        const [a, b] = holds;
        return textMcq(rng, {
          ...theoryBody({ text, hint: p.hint, because: `${why(0)} ${why(1)}` }),
          correct: verdict(a, b),
          errors: [
            err<string>(verdict(a, !b), slip(1), why(1), true),
            err<string>(verdict(!a, b), slip(0), why(0)),
            err<string>(verdict(!a, !b), 'Misjudged both statements.', `${why(0)} ${why(1)}`),
          ],
        });
      },
      verify(q) {
        const shown = [...q.prompt.text.matchAll(/\*\*Statement \d:\*\* (.+)/g)].map((m) => m[1] ?? '');
        const truth = shown.map((s) => (p.bank.some((x) => x.right === s) ? true : p.bank.some((x) => x.wrong === s) ? false : null));
        const [a, b] = truth;
        return truth.length === 2 && typeof a === 'boolean' && typeof b === 'boolean' && answerText(q) === verdict(a, b);
      },
    };
  }

  /** One item, and the category it belongs to. */
  function classify<K extends string>(p: Common & { ask: string; cats: Record<K, Category>; items: Item<K>[]; conventions?: string[] }): Template<McqQuestion> {
    const keys = Object.keys(p.cats) as K[];
    return {
      ...meta(p.name, p.concept, 'mcq', p.difficulty, 1),
      generate(rng) {
        const cast = pickCast(rng);
        const it = rng.pick(p.items);
        const errors = keys
          .filter((k) => k !== it.cat)
          .map((k) => err(p.cats[k].label, `Read it as ${p.cats[k].is}.`, fill(it.because, cast), k === it.near ? true : undefined));
        return {
          ...(textMcq(rng, {
            ...theoryBody({ text: `${fill(it.text, cast)}\n${p.ask}`, hint: p.hint, because: fill(it.because, cast) }),
            correct: p.cats[it.cat].label,
            errors,
          }) as McqBody),
          conventions: p.conventions ?? [],
        };
      },
      verify(q) {
        const shown = q.prompt.text.slice(0, -(p.ask.length + 1));
        const hits = p.items.filter((it) => readCast(it.text, shown) !== null);
        return hits.length === 1 && hits.every((it) => answerText(q) === p.cats[it.cat].label);
      },
    };
  }

  /** 'Which of these is matched correctly?': one item with its own category, three with a wrong one. */
  function matched<K extends string>(p: Common & { ask: string; cats: Record<K, Category>; items: Item<K>[] }): Template<McqQuestion> {
    const show = (it: Item<K>, k: K) => `${it.text}: ${p.cats[k].label}`;
    const keys = Object.keys(p.cats) as K[];
    return {
      ...meta(p.name, p.concept, 'mcq', p.difficulty, 1),
      generate(rng) {
        const [good, ...bad] = rng.shuffle(p.items).slice(0, 4) as [Item<K>, ...Item<K>[]];
        return textMcq(rng, {
          ...theoryBody({ text: p.ask, hint: p.hint, because: good.because }),
          correct: show(good, good.cat),
          errors: bad.map((it, i) => {
            const k = i === 0 ? it.near : rng.pick(keys.filter((x) => x !== it.cat));
            return err(show(it, k), `Read it as ${p.cats[k].is}.`, it.because, i === 0 ? true : undefined);
          }),
        });
      },
      verify(q) {
        const truths = new Set(p.items.map((it) => show(it, it.cat)));
        const all = new Set(p.items.flatMap((it) => keys.map((k) => show(it, k))));
        return q.options.every((o) => all.has(o.text) && truths.has(o.text) === (o.id === q.answer));
      },
    };
  }

  /** A short scene with its own four options. */
  function scenes(p: Common & { bank: Scene[]; conventions?: string[] }): Template<McqQuestion> {
    for (const s of p.bank) if (s.wrong.length < 3 || s.wrong.filter((w) => w.key).length !== 1) throw new Error(`${topic}.${p.name}: check the options of: ${s.text}`);
    return {
      ...meta(p.name, p.concept, 'mcq', p.difficulty, 1),
      generate(rng) {
        const cast = pickCast(rng);
        const s = rng.pick(p.bank);
        return {
          ...(textMcq(rng, {
            ...theoryBody({ text: fill(s.text, cast), hint: p.hint, because: fill(s.because, cast) }),
            correct: fill(s.correct, cast),
            errors: s.wrong.map((w) => err(fill(w.text, cast), fill(w.slip, cast), fill(w.why, cast), w.key)),
          }) as McqBody),
          conventions: p.conventions ?? [],
        };
      },
      verify(q) {
        const hits = p.bank.flatMap((s) => {
          const cast = readCast(s.text, q.prompt.text);
          return cast === null ? [] : [{ s, cast: cast as Cast }];
        });
        const [hit] = hits;
        if (hits.length !== 1 || hit === undefined) return false;
        const wrong = hit.s.wrong.map((w) => fill(w.text, hit.cast));
        return q.options.every((o) => (o.id === q.answer ? o.text === fill(hit.s.correct, hit.cast) : wrong.includes(o.text)));
      },
    };
  }

  const solve = (id: string, q: { prompt: RichText }): number => {
    const s = solvers[id];
    if (s === undefined) throw new Error(`no solver for ${id}`);
    return s(q);
  };

  /** A calculation as a multiple-choice question whose wrong options are the results of named slips. */
  function calc(name: string, concept: string, difficulty: Difficulty, pose: (rng: Rng) => Posed | null, format: OptionFormat = RUPEES): Template<McqQuestion> {
    return {
      ...meta(name, concept, 'mcq', difficulty, 1),
      generate: withRetries((rng): McqBody | null => {
        const p = pose(rng);
        if (p === null) return null;
        return numericMcq(rng, { ...p, prompt: promptOf(p), working: steps(p.working), format });
      }, 25),
      verify: (q) => answerText(q) === format.text(solve(`${topic}.${name}`, q)),
    };
  }

  /** The same kind of calculation with a typed answer in whole rupees. */
  function typed(name: string, concept: string, difficulty: Difficulty, marks: number, pose: (rng: Rng) => Posed | null): Template<NumericQuestion> {
    return {
      ...meta(name, concept, 'numeric', difficulty, marks),
      generate: withRetries((rng) => {
        const p = pose(rng);
        return p === null ? null : numericBody({ ...p, prompt: promptOf(p), working: steps(p.working) });
      }, 25),
      verify: (q) => Math.abs(q.answer - solve(`${topic}.${name}`, q)) < 1e-6,
    };
  }

  interface EntryPose {
    text: string;
    rows?: [string, string][];
    conventions: string[];
    hints: string[];
    working: [string, string][];
    explanation: string;
    answer: EntryLine[];
    narration: string;
    distractors: string[];
    errors: CommonError<EntryLine[]>[];
  }

  function entry(name: string, concept: string, difficulty: Difficulty, marks: number, pose: (rng: Rng) => EntryPose | null, expected: (q: EntryQuestion) => EntryLine[]): Template<EntryQuestion> {
    return {
      ...meta(name, concept, 'entry', difficulty, marks),
      generate: withRetries((rng) => {
        const p = pose(rng);
        if (p === null) return null;
        const { text, rows, working, ...rest } = p;
        return entryBody(rng, { ...rest, prompt: rich(text, rows ? [table(['Particulars', 'Amount'], rows)] : undefined), working: steps(working) });
      }),
      verify: (q) => entryOk(q, expected(q)),
    };
  }

  interface FormatPose {
    text: string;
    rows?: [string, string][];
    conventions: string[];
    hints: string[];
    working: [string, string][];
    explanation: string;
    title: string;
    answer: FormatRow[];
    distractors: string[];
    errors: CommonError<string>[];
  }

  function format(name: string, concept: string, difficulty: Difficulty, marks: number, pose: (rng: Rng) => FormatPose | null, expected: (q: FormatQuestion) => FormatRow[], version = 1): Template<FormatQuestion> {
    return {
      ...meta(name, concept, 'format', difficulty, marks, version),
      generate: withRetries((rng) => {
        const p = pose(rng);
        if (p === null) return null;
        const { text, rows, working, ...rest } = p;
        return formatBody(rng, { ...rest, columns: ['Dr ₹', 'Cr ₹'], prompt: rich(text, rows ? [table(['Particulars', 'Amount'], rows)] : undefined), working: steps(working) });
      }),
      verify: (q) => formatOk(q, expected(q)),
    };
  }

  return { points, pairs, classify, matched, scenes, calc, typed, entry, format };
}

// ---------------------------------------------------------------- reading a printed question

/** Every plain or rupee figure in a text, in order: '₹ 1,20,000' is 120000, '5%' is 5. */
export const figures = (s: string): number[] => [...s.matchAll(/\d[\d,]*(?:\.\d+)?/g)].map((m) => Number(m[0].replace(/,/g, '')));

/** The first figure in the row whose label is `label`; NaN when there is no such row. */
export function rowOf(q: { prompt: RichText }, label: string): number {
  for (const t of q.prompt.tables ?? []) {
    const row = t.rows.find((r) => r[0] === label);
    if (row) return figures(row[1] ?? '')[0] ?? NaN;
  }
  return NaN;
}

/** The first figure caught by the first group of `re` in the question's text. */
export function inText(q: { prompt: RichText }, re: RegExp): number {
  return figures(re.exec(q.prompt.text)?.[1] ?? '')[0] ?? NaN;
}

// ---------------------------------------------------------------- account rows

export const drRow = (label: string, n: number): FormatRow => ({ label, cells: [n, null] });
export const crRow = (label: string, n: number): FormatRow => ({ label, cells: [null, n] });
export const total = (n: number): FormatRow => ({ label: 'Total', cells: [n, n], subtotal: true });

/** A journal entry in one line, for options in words. */
export const je = (debit: string, credit: string): string => `Dr ${debit}; Cr ${credit}`;
