/**
 * Question builders for the business communication topics (B01 to B05). Every question is a four-option
 * MCQ drawn from a bank written in the topic file:
 *
 * - scene: a short scene, name the category it belongs to
 * - reverse: a category, pick the example that belongs to it
 * - items: complete questions with their own options
 * - statements: which statement is correct, or which is not
 * - pair and trio: judge two or three printed statements together
 * - assertion: an assertion and a reason
 * - next and order: the place of a step in a fixed sequence
 * - match: pair terms with descriptions
 *
 * Each `verify` finds the bank entries from the printed text alone and works the answer out again.
 */
import type { CommonError, Difficulty, McqQuestion } from '@/content/types';
import { rich, table } from '@/content/rich';
import type { Template } from '../api';
import type { Rng } from '../rng';
import { answerText, err, textMcq, type McqBody } from '../shared/objective';

export type Mcq = Template<McqQuestion>;

/** Where a template sits: topic, name, concept and difficulty. */
export interface Head {
  topic: string;
  name: string;
  concept: string;
  difficulty: Difficulty;
}

const meta = (h: Head) => ({
  id: `${h.topic}.${h.name}`,
  topicId: h.topic,
  conceptId: h.concept,
  kind: 'mcq' as const,
  difficulty: h.difficulty,
  version: 1,
  marks: 1,
});

// ---------------------------------------------------------------- names

const PEOPLE = [
  'Meera', 'Arjun', 'Farhan', 'Gurpreet', 'Lakshmi', 'Joseph', 'Nandini', 'Tenzin', 'Imran', 'Kavya',
  'Suresh', 'Ananya', 'Rahul', 'Fatima', 'Venkat', 'Pooja', 'Harish', 'Sneha', 'Deepak', 'Zoya',
] as const;

const FIRMS = [
  'Suvarna Textiles', 'Nilgiri Foods', 'Konark Tools', 'Tapti Plastics', 'Himadri Paints', 'Kaveri Pumps',
  'Malwa Ceramics', 'Chilika Exports', 'Aravali Cycles', 'Godavari Paper',
] as const;

/** Fill {p} and {q} with two different people and {f} with a firm, the same way across the texts of one question. */
function filler(rng: Rng): (s: string) => string {
  const [p, q] = rng.shuffle(PEOPLE) as [string, string];
  const f = rng.pick(FIRMS);
  return (s) => s.replaceAll('{p}', p).replaceAll('{q}', q).replaceAll('{f}', f);
}

/** True when `text` contains every fixed piece of `pattern` in order; {p}, {q} and {f} stand for any name. */
export function carries(text: string, pattern: string): boolean {
  let at = 0;
  for (const piece of pattern.split(/\{[pqf]\}/)) {
    const i = text.indexOf(piece, at);
    if (i === -1) return false;
    at = i + piece.length;
  }
  return true;
}

function onlyOne<T>(xs: readonly T[], test: (x: T) => boolean): T | undefined {
  const hits = xs.filter(test);
  return hits.length === 1 ? hits[0] : undefined;
}

function mustBeDistinct(where: string, texts: string[]): void {
  if (new Set(texts).size !== texts.length) throw new Error(`${where}: repeated text in the bank`);
}

const reasoning = (text: string) => [{ title: 'Reasoning', text }];

// ---------------------------------------------------------------- categories: scene, reverse, match

export interface Category {
  id: string;
  label: string;
  /** A full sentence saying what the category is. */
  means: string;
  /** The category it is most often confused with. */
  near: string;
  /** The label inside a sentence, when it is not just the label with a small first letter. */
  low?: string;
  /** Categories never offered against this one, because an example could fit both. */
  clash?: string[];
}

/** Scene text, category id, why it belongs there, and optionally the key slip and labels to leave out. */
export type Scene = [text: string, is: string, reason: string, opts?: { key?: string; not?: string[] }];

const low = (c: Category) => c.low ?? c.label.charAt(0).toLowerCase() + c.label.slice(1);

function catOf(cats: Category[], id: string): Category {
  const c = cats.find((x) => x.id === id);
  if (!c) throw new Error(`unknown category ${id}`);
  return c;
}

const against = (cats: Category[], c: Category, not: string[] = []) =>
  cats.filter((x) => x.id !== c.id && !(c.clash ?? []).includes(x.id) && !(x.clash ?? []).includes(c.id) && !not.includes(x.id));

export function sceneTemplate(h: Head, p: { ask: string; hint: string; cats: Category[]; scenes: Scene[] }): Mcq {
  mustBeDistinct(h.name, p.scenes.map((s) => s[0]));
  for (const [text, is, , opts] of p.scenes) {
    const c = catOf(p.cats, is);
    const pool = against(p.cats, c, opts?.not).map((x) => x.id);
    if (pool.length < 3 || !pool.includes(opts?.key ?? c.near)) throw new Error(`${h.name}: no key slip or too few options: ${text}`);
  }
  return {
    ...meta(h),
    generate(rng) {
      const [text, is, reason, opts] = rng.pick(p.scenes);
      const fill = filler(rng);
      const c = catOf(p.cats, is);
      const key = opts?.key ?? c.near;
      return textMcq(rng, {
        prompt: rich(`${fill(text)} ${p.ask}`),
        conventions: [],
        hints: [p.hint],
        working: reasoning(fill(reason)),
        explanation: `${fill(reason)} ${c.means}`,
        correct: c.label,
        errors: against(p.cats, c, opts?.not).map((x) => err(x.label, `Mixed it up with ${low(x)}.`, x.means, x.id === key ? true : undefined)),
      });
    },
    verify(q) {
      const scene = onlyOne(p.scenes, (s) => carries(q.prompt.text, `${s[0]} ${p.ask}`));
      if (!scene) return false;
      const c = catOf(p.cats, scene[1]);
      const allowed = new Set(against(p.cats, c, scene[3]?.not).map((x) => x.label));
      return answerText(q) === c.label && q.options.every((o) => o.id === q.answer || allowed.has(o.text));
    },
  };
}

/** Short examples of each category, used as options and in matching lists. */
export type Examples = Record<string, string[]>;

function catOfExample(cats: Category[], ex: Examples, text: string): Category | undefined {
  return onlyOne(cats, (c) => (ex[c.id] ?? []).includes(text));
}

/** `slip` words the mistake behind a wrong option; by default the option is an example of another category. */
export function reverseTemplate(h: Head, p: { ask: (label: string) => string; slip?: (label: string) => string; hint: string; cats: Category[]; ex: Examples }): Mcq {
  const slip = p.slip ?? ((l: string) => `Picked an example of ${l}.`);
  mustBeDistinct(h.name, Object.values(p.ex).flat());
  return {
    ...meta(h),
    generate(rng) {
      const c = rng.pick(p.cats.filter((x) => (p.ex[x.id] ?? []).length > 0));
      const correct = rng.pick(p.ex[c.id] ?? []);
      const errors = against(p.cats, c)
        .filter((x) => (p.ex[x.id] ?? []).length > 0)
        .map((x) => err(rng.pick(p.ex[x.id] ?? []), slip(low(x)), x.means, x.id === c.near ? true : undefined));
      return textMcq(rng, {
        prompt: rich(p.ask(low(c))),
        conventions: [],
        hints: [p.hint],
        working: reasoning(`${/\.”?$/.test(correct) ? correct : `${correct}.`} ${c.means}`),
        explanation: c.means,
        correct,
        errors,
      });
    },
    verify(q) {
      const c = onlyOne(p.cats, (x) => q.prompt.text === p.ask(low(x)));
      if (!c) return false;
      return q.options.every((o) => {
        const of = catOfExample(p.cats, p.ex, o.text);
        return of !== undefined && (of.id === c.id) === (o.id === q.answer);
      });
    },
  };
}

const LETTERS = ['A', 'B', 'C'] as const;

/** Match three terms with three examples. Wrong options swap two of them or shift all three. */
export function matchTemplate(h: Head, p: { lead: string; heads: [string, string]; hint: string; cats: Category[]; ex: Examples }): Mcq {
  const usable = p.cats.filter((c) => (p.ex[c.id] ?? []).length > 0);
  const code = (perm: number[]) => LETTERS.map((l, i) => `${l}-${(perm[i] ?? 0) + 1}`).join(', ');
  return {
    ...meta(h),
    generate(rng) {
      const first = rng.pick(usable);
      const second = usable.find((c) => c.id === first.near) ?? rng.pick(against(usable, first));
      const third = rng.pick(usable.filter((c) => c.id !== first.id && c.id !== second.id && [first, second].every((x) => against(usable, x).includes(c))));
      const terms = rng.shuffle([first, second, third]);
      const places = rng.shuffle([0, 1, 2]); // places[i] is the row where the example of term i is printed
      const shown: string[] = [];
      terms.forEach((c, i) => {
        shown[places[i] ?? 0] = rng.pick(p.ex[c.id] ?? []);
      });
      const swapped = (i: number, j: number) => {
        const out = [...places];
        [out[i], out[j]] = [out[j] as number, out[i] as number];
        return out;
      };
      const t = (i: number) => terms[i] as Category;
      const slips = ([[0, 1], [1, 2], [0, 2]] as const).map(([i, j]): CommonError<string> => {
        const isKey = [t(i).id, t(j).id].includes(first.id) && [t(i).id, t(j).id].includes(second.id);
        return err(code(swapped(i, j)), `Swapped ${low(t(i))} and ${low(t(j))}.`, `${t(i).means} ${t(j).means}`, isKey ? true : undefined);
      });
      const shifted = [places[1], places[2], places[0]] as number[];
      return textMcq(rng, {
        prompt: rich(p.lead, [table(p.heads, terms.map((c, i) => [`${LETTERS[i]}. ${c.label}`, `${i + 1}. ${shown[i]}`]))]),
        conventions: [],
        hints: [p.hint],
        working: terms.map((c, i) => ({ title: `${LETTERS[i]}-${(places[i] ?? 0) + 1}`, text: c.means })),
        explanation: `The right pairs are ${code(places)}.`,
        correct: code(places),
        errors: [...slips, err(code(shifted), 'Matched none of the three.', terms.map((c) => c.means).join(' '))],
      });
    },
    verify(q) {
      const rows = q.prompt.tables?.[0]?.rows ?? [];
      const of = rows.map((r) => catOfExample(p.cats, p.ex, (r[1] ?? '').slice(3))?.label);
      const perm = rows.map((r) => of.indexOf((r[0] ?? '').slice(3)));
      return rows.length === 3 && !perm.includes(-1) && answerText(q) === code(perm);
    },
  };
}

// ---------------------------------------------------------------- complete questions

/** Option text, the mistake behind it, and why it is wrong. The first of the three is the key slip. */
export type Wrong = [text: string, mistake: string, why: string];

export interface Item {
  q: string;
  a: string;
  w: Wrong[];
  /** Why the answer is right. */
  e: string;
  h: string;
}

export function itemTemplate(h: Head, bank: Item[]): Mcq {
  mustBeDistinct(h.name, bank.map((b) => b.q));
  for (const b of bank) {
    if (b.w.length < 3) throw new Error(`${h.name}: three wrong options needed: ${b.q}`);
    mustBeDistinct(`${h.name}: ${b.q}`, [b.a, ...b.w.map((w) => w[0])]);
    if (bank.some((o) => o !== b && carries(b.q, o.q))) throw new Error(`${h.name}: two items share a stem: ${b.q}`);
  }
  return {
    ...meta(h),
    generate(rng): McqBody | null {
      const b = rng.pick(bank);
      const fill = filler(rng);
      return textMcq(rng, {
        prompt: rich(fill(b.q)),
        conventions: [],
        hints: [fill(b.h)],
        working: reasoning(fill(b.e)),
        explanation: fill(b.e),
        correct: fill(b.a),
        errors: b.w.map(([t, m, y], i) => err(fill(t), fill(m), fill(y), i === 0 ? true : undefined)),
      });
    },
    verify(q) {
      const b = onlyOne(bank, (x) => carries(q.prompt.text, x.q));
      if (!b || !carries(answerText(q), b.a)) return false;
      return q.options.every((o) => o.id === q.answer || b.w.some((w) => carries(o.text, w[0])));
    },
  };
}

// ---------------------------------------------------------------- statements

/** A true statement and why it is true. */
export type True = [text: string, reason: string];
/** A false statement, the mistake behind it, and why it is false. */
export type False = [text: string, mistake: string, why: string];

export interface Facts {
  /** Completes "Which statement about ... is correct?" */
  about: string;
  hint: string;
  /** The first is the one learners most often doubt. */
  yes: True[];
  /** The first is the most common mistake. */
  no: False[];
}

/** One question on the correct statement, or on the statement that is not correct. */
export function statementTemplate(h: Head, ask: 'correct' | 'not correct', groups: Facts[]): Mcq {
  for (const g of groups) {
    if (g.yes.length < 3 || g.no.length < 3) throw new Error(`${h.name}: ${g.about} needs three of each`);
    mustBeDistinct(h.name, [...g.yes, ...g.no].map((s) => s[0]));
  }
  const stem = (g: Facts) => `Which statement about ${g.about} is ${ask === 'correct' ? 'correct' : 'NOT correct'}?`;
  return {
    ...meta(h),
    generate(rng) {
      const g = rng.pick(groups);
      const base = { prompt: rich(stem(g)), conventions: [], hints: [g.hint] };
      if (ask === 'correct') {
        const [text, reason] = rng.pick(g.yes);
        const [k, ...rest] = rng.shuffle(g.no) as [False, ...False[]];
        return textMcq(rng, {
          ...base,
          working: reasoning(reason),
          explanation: reason,
          correct: text,
          errors: [err(k[0], k[1], k[2], true), ...rest.map(([t, m, y]) => err(t, m, y))],
        });
      }
      const [text, , why] = rng.pick(g.no);
      const [k, ...rest] = rng.shuffle(g.yes) as [True, ...True[]];
      return textMcq(rng, {
        ...base,
        working: reasoning(why),
        explanation: `That statement is wrong. ${why}`,
        correct: text,
        errors: [err(k[0], 'Rejected a statement that is true.', k[1], true), ...rest.map(([t, r]) => err(t, 'Rejected a statement that is true.', r))],
      });
    },
    verify(q) {
      const g = onlyOne(groups, (x) => q.prompt.text === stem(x));
      if (!g) return false;
      const trueSet = new Set(g.yes.map((s) => s[0]));
      const falseSet = new Set(g.no.map((s) => s[0]));
      const [right, wrong] = ask === 'correct' ? [trueSet, falseSet] : [falseSet, trueSet];
      return q.options.every((o) => (o.id === q.answer ? right : wrong).has(o.text));
    },
  };
}

interface Judged {
  text: string;
  ok: boolean;
  why: string;
}

const judged = (groups: Facts[]): Judged[] =>
  groups.flatMap((g) => [...g.yes.map(([text, why]) => ({ text, ok: true, why })), ...g.no.map(([text, , why]) => ({ text, ok: false, why }))]);

/** The slip behind judging the statements as `said` when the truth is `is`. */
function misjudged(names: string[], list: Judged[], said: boolean[]): { mistake: string; why: string } {
  const at = list.map((s, i) => (s.ok === said[i] ? -1 : i)).filter((i) => i >= 0);
  const said1 = (i: number) => `${names[i]} is ${list[i]?.ok === true ? 'correct' : 'wrong'}`;
  const plural = at.length > 1;
  return {
    mistake: `Misjudged statement${plural ? 's' : ''} ${at.map((i) => names[i]).join(' and ')}.`,
    why: at.map((i) => `Statement ${said1(i)}. ${list[i]?.why ?? ''}`).join(' '),
  };
}

const PAIR: [string, boolean[]][] = [
  ['Only I', [true, false]],
  ['Only II', [false, true]],
  ['Both I and II', [true, true]],
  ['Neither I nor II', [false, false]],
];
const TRIO: [string, boolean[]][] = [
  ['1 and 2 only', [true, true, false]],
  ['2 and 3 only', [false, true, true]],
  ['1 and 3 only', [true, false, true]],
  ['1, 2 and 3', [true, true, true]],
];

function judgeTemplate(h: Head, groups: Facts[], names: string[], choices: [string, boolean[]][], lead: (about: string) => string): Mcq {
  for (const g of groups) mustBeDistinct(h.name, judged([g]).map((s) => s.text));
  const truth = (list: Judged[], want: boolean[]) => list.every((s, i) => s.ok === want[i]);
  return {
    ...meta(h),
    generate(rng) {
      const g = rng.pick(groups);
      const want = rng.pick(choices)[1];
      const yes = rng.shuffle(judged([{ ...g, no: [] }]));
      const no = rng.shuffle(judged([{ ...g, yes: [] }]));
      const list = want.map((ok) => (ok ? yes : no).pop() as Judged);
      const right = choices.find(([, w]) => truth(list, w));
      if (!right) return null;
      const wrong = choices.filter((c) => c !== right);
      // The key slip gets the fewest statements wrong; among those the last.
      const off = (said: boolean[]) => said.filter((b, i) => b !== list[i]?.ok).length;
      const least = Math.min(...wrong.map(([, w]) => off(w)));
      const key = wrong.filter(([, w]) => off(w) === least).at(-1);
      return textMcq(rng, {
        prompt: rich(lead(g.about), [table(['No.', 'Statement'], list.map((s, i) => [names[i] ?? '', s.text]))]),
        conventions: [],
        hints: [g.hint],
        working: list.map((s, i) => ({ title: `Statement ${names[i]}: ${s.ok ? 'correct' : 'wrong'}`, text: s.why })),
        explanation: list.map((s, i) => `Statement ${names[i]} is ${s.ok ? 'correct' : 'wrong'}. ${s.why}`).join(' '),
        correct: right[0],
        errors: wrong.map((c) => {
          const m = misjudged(names, list, c[1]);
          return err(c[0], m.mistake, m.why, c === key ? true : undefined);
        }),
      });
    },
    verify(q) {
      const rows = q.prompt.tables?.[0]?.rows ?? [];
      const g = onlyOne(groups, (x) => q.prompt.text === lead(x.about));
      if (!g || rows.length !== names.length) return false;
      const list = rows.map((r) => judged([g]).find((s) => s.text === r[1]));
      if (list.some((s) => s === undefined)) return false;
      return choices.find(([, w]) => truth(list as Judged[], w))?.[0] === answerText(q);
    },
  };
}

/** Two printed statements: only one, both or neither is correct. */
export const pairTemplate = (h: Head, groups: Facts[]): Mcq =>
  judgeTemplate(h, groups, ['I', 'II'], PAIR, (about) => `Read the two statements about ${about}. Which of them is correct?`);

/** Three printed statements, at least two of them correct. */
export const trioTemplate = (h: Head, groups: Facts[]): Mcq =>
  judgeTemplate(h, groups, ['1', '2', '3'], TRIO, (about) => `Read the three statements about ${about}. Which of them are correct?`);

// ---------------------------------------------------------------- assertion and reason

type Link = 'explains' | 'no link' | 'reason false' | 'assertion false';

const LINKS: Record<Link, [text: string, mistake: string, key: Link]> = {
  explains: ['Both are true, and the reason explains the assertion', 'Accepted both statements and the link between them.', 'no link'],
  'no link': ['Both are true, but the reason does not explain the assertion', 'Accepted both statements but not the link between them.', 'explains'],
  'reason false': ['The assertion is true, but the reason is false', 'Took the reason to be false and the assertion to be true.', 'explains'],
  'assertion false': ['The assertion is false, but the reason is true', 'Took the assertion to be false and the reason to be true.', 'explains'],
};

export interface Claim {
  a: string;
  r: string;
  is: Link;
  why: string;
}

export function assertionTemplate(h: Head, hint: string, bank: Claim[]): Mcq {
  mustBeDistinct(h.name, bank.flatMap((c) => [c.a, c.r]));
  return {
    ...meta(h),
    generate(rng) {
      const c = rng.pick(bank);
      const kinds = Object.keys(LINKS) as Link[];
      return textMcq(rng, {
        prompt: rich('Read the assertion and the reason, then choose the right description.', [table(['Part', 'Statement'], [['Assertion', c.a], ['Reason', c.r]])]),
        conventions: [],
        hints: [hint],
        working: reasoning(c.why),
        explanation: c.why,
        correct: LINKS[c.is][0],
        errors: kinds.filter((k) => k !== c.is).map((k) => err(LINKS[k][0], LINKS[k][1], c.why, k === LINKS[c.is][2] ? true : undefined)),
      });
    },
    verify(q) {
      const rows = q.prompt.tables?.[0]?.rows ?? [];
      const c = onlyOne(bank, (x) => x.a === rows[0]?.[1] && x.r === rows[1]?.[1]);
      return c !== undefined && answerText(q) === LINKS[c.is][0];
    },
  };
}

// ---------------------------------------------------------------- sequences

/** A step and why it cannot come any earlier. */
export type Step = [name: string, why: string];

export interface Sequence {
  /** Completes "In ..., which step comes immediately after ...?" */
  of: string;
  /** The word for one member: 'step', 'stage', 'part'. */
  unit: string;
  steps: Step[];
  hint: string;
}

const inOrder = (s: Sequence) => s.steps.map((x, i) => `${i + 1}. ${x[0]}`).join('; ');

/** Which step comes immediately before or after a named one? */
export function nextTemplate(h: Head, seqs: Sequence[]): Mcq {
  const ask = (s: Sequence, way: string, name: string) => `In ${s.of}, which ${s.unit} comes immediately ${way} “${name}”?`;
  return {
    ...meta(h),
    generate(rng) {
      const s = rng.pick(seqs);
      const after = rng.bool();
      const n = s.steps.length;
      const at = after ? rng.int(0, n - 2) : rng.int(1, n - 1);
      const to = after ? at + 1 : at - 1;
      const back = after ? at - 1 : at + 1;
      const far = after ? at + 2 : at - 2;
      const name = (i: number) => s.steps[i]?.[0] ?? '';
      const key = back >= 0 && back < n ? back : far;
      const later = s.steps[after ? to : at] as Step;
      return textMcq(rng, {
        prompt: rich(ask(s, after ? 'after' : 'before', name(at))),
        conventions: [],
        hints: [s.hint],
        working: [{ title: 'The order', text: inOrder(s) }],
        explanation: later[1],
        correct: name(to),
        errors: s.steps
          .map((x, i) => ({ x, i }))
          .filter(({ i }) => i !== at && i !== to)
          .map(({ x, i }) =>
            err(x[0], i === back ? 'Went the wrong way along the sequence.' : `Skipped a ${s.unit}.`, `“${x[0]}” is number ${i + 1} and “${name(at)}” is number ${at + 1}. The answer is number ${to + 1}.`, i === key ? true : undefined),
          ),
      });
    },
    verify(q) {
      for (const s of seqs) {
        for (const [i, [name]] of s.steps.entries()) {
          if (q.prompt.text === ask(s, 'after', name)) return answerText(q) === s.steps[i + 1]?.[0];
          if (q.prompt.text === ask(s, 'before', name)) return answerText(q) === s.steps[i - 1]?.[0];
        }
      }
      return false;
    },
  };
}

const TAGS = ['P', 'Q', 'R', 'S'] as const;

/** Put four printed members of a sequence in order. */
export function orderTemplate(h: Head, seqs: Sequence[]): Mcq {
  const lead = (s: Sequence) => `Put these four ${s.unit}s of ${s.of} in the right order, first to last.`;
  const show = (tags: string[]) => tags.join(', ');
  return {
    ...meta(h),
    generate(rng) {
      const s = rng.pick(seqs);
      const chosen = rng.shuffle(s.steps.map((_, i) => i)).slice(0, 4).sort((a, b) => a - b);
      const places = rng.shuffle([0, 1, 2, 3]); // places[k] is the printed row of the k-th chosen step
      const tag = (k: number) => TAGS[places[k] ?? 0] as string;
      const rows: string[][] = [];
      chosen.forEach((i, k) => {
        rows[places[k] ?? 0] = [tag(k), s.steps[i]?.[0] ?? ''];
      });
      const right = [0, 1, 2, 3].map(tag);
      const swap = (k: number): CommonError<string> => {
        const out = [...right];
        [out[k], out[k + 1]] = [out[k + 1] as string, out[k] as string];
        const [first, second] = [s.steps[chosen[k] ?? 0] as Step, s.steps[chosen[k + 1] ?? 0] as Step];
        return err(show(out), `Put “${second[0]}” before “${first[0]}”.`, second[1], k === 1 ? true : undefined);
      };
      return textMcq(rng, {
        prompt: rich(lead(s), [table(['Letter', s.unit.charAt(0).toUpperCase() + s.unit.slice(1)], rows)]),
        conventions: [],
        hints: [s.hint],
        working: [{ title: 'The full order', text: inOrder(s) }],
        explanation: `The right order is ${show(right)}.`,
        correct: show(right),
        errors: [swap(0), swap(1), swap(2), err(show([...right].reverse()), 'Listed them from last to first.', 'The question asks for the first one first.')],
      });
    },
    verify(q) {
      const s = onlyOne(seqs, (x) => q.prompt.text === lead(x));
      if (!s) return false;
      const rows = [...(q.prompt.tables?.[0]?.rows ?? [])];
      const place = (r: string[]) => s.steps.findIndex((x) => x[0] === r[1]);
      if (rows.length !== 4 || rows.some((r) => place(r) === -1)) return false;
      return answerText(q) === show(rows.sort((a, b) => place(a) - place(b)).map((r) => r[0] ?? ''));
    },
  };
}
