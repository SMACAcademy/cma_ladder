/**
 * Shared pieces for the management topics (M01 to M06): the cast of a scene and builders that turn a
 * small bank into four-option questions. A bank is either a set of ideas with short meanings plus
 * scenes that each show one idea, a list of claims (the true one, the common wrong one and why), a
 * two-sided comparison, an ordered process, or worked cases. Every `verify` reads the printed
 * question back against the bank and settles the answer from there, never from what `generate` chose.
 */
import type { CommonError, Difficulty, McqQuestion } from '@/content/types';
import type { Template } from '../api';
import type { Rng } from '../rng';
import { fill, readBack } from '../L/law.shared';
import { answerText, err, textMcq, withRetries, type McqBody } from '../shared/objective';

export { answerText, err, withRetries, type McqBody } from '../shared/objective';

// ---------------------------------------------------------------- the cast of a scene

export const PEOPLE = [
  'Meera', 'Arjun', 'Farhan', 'Gurpreet', 'Lakshmi', 'Joseph', 'Nandini', 'Tenzin', 'Imran', 'Kavya',
  'Suresh', 'Ananya', 'Rahul', 'Fatima', 'Venkat', 'Pooja', 'Harish', 'Sneha', 'Deepak', 'Zoya',
] as const;

export const COMPANIES = [
  'Kaveri Foods', 'Sahyadri Tools', 'Narmada Textiles', 'Lotus Ceramics', 'Deccan Pumps', 'Malabar Snacks',
  'Konark Furniture', 'Brahmaputra Tea', 'Vindhya Tiles', 'Aravalli Cycles', 'Godavari Paper', 'Chilika Exports',
] as const;

/** Token values for one seed: {p} and {q} are people, {co} is a company. */
export function cast(rng: Rng): Record<string, string> {
  const [p, q] = rng.shuffle(PEOPLE) as [string, string];
  return { p, q, co: rng.pick(COMPANIES) };
}

// ---------------------------------------------------------------- ideas, scenes and claims

/** Label of an idea and its meaning, a phrase that reads on after 'Label: '. */
export type Ideas = Readonly<Record<string, string>>;

export interface Scene {
  /** One or two sentences with tokens. */
  text: string;
  /** The idea shown. */
  is: string;
  /** The idea it is most often taken for. */
  slip: string;
  why: string;
  /** Ideas that could also be argued for this scene, so never offered beside it. */
  not: readonly string[];
}

export const scene = (text: string, is: string, slip: string, why: string, ...not: string[]): Scene => ({ text, is, slip, why, not });

export interface Claim {
  truth: string;
  falsehood: string;
  /** The misreading behind the falsehood. */
  slip: string;
  why: string;
}

export const claim = (truth: string, falsehood: string, slip: string, why: string): Claim => ({ truth, falsehood, slip, why });

const meaning = (ideas: Ideas, label: string) => `${label}: ${ideas[label] ?? ''}.`;

/** Which scene of `scenes` a printed text is, when exactly one fits. */
export function sceneOf(scenes: readonly Scene[], text: string): Scene | undefined {
  const hits = scenes.filter((s) => readBack(s.text, text) !== null);
  return hits.length === 1 ? hits[0] : undefined;
}

export interface Meta {
  topic: string;
  name: string;
  concept: string;
  level: Difficulty;
  hint: string;
}

const statics = (m: Meta) => ({
  id: `${m.topic}.${m.name}`,
  topicId: m.topic,
  conceptId: m.concept,
  kind: 'mcq' as const,
  difficulty: m.level,
  version: 1,
  marks: 1,
});

const reasoning = (text: string) => [{ title: 'Reasoning', text }];

function checkScenes(id: string, ideas: Ideas, scenes: readonly Scene[]) {
  for (const s of scenes) {
    const bad = [s.is, s.slip, ...s.not].find((x) => ideas[x] === undefined);
    if (bad !== undefined) throw new Error(`${id}: no idea called ${bad}`);
    if (s.is === s.slip || s.not.includes(s.slip)) throw new Error(`${id}: bad slip in ${s.text}`);
  }
}

/** One scene, one question: which idea does it show? */
export function sceneTemplate(m: Meta & { ask: string; ideas: Ideas; scenes: readonly Scene[] }): Template<McqQuestion> {
  checkScenes(m.name, m.ideas, m.scenes);
  return {
    ...statics(m),
    generate(rng): McqBody | null {
      const s = rng.pick(m.scenes);
      const others = Object.keys(m.ideas).filter((x) => x !== s.is && !s.not.includes(x));
      return textMcq(rng, {
        prompt: { text: `${fill(s.text, cast(rng))}\n\n${m.ask}` },
        conventions: [],
        hints: [m.hint],
        working: reasoning(s.why),
        explanation: `${s.why} ${meaning(m.ideas, s.is)}`,
        correct: s.is,
        errors: others.map((x) => err(x, `Took it for “${x}”.`, meaning(m.ideas, x), x === s.slip ? true : undefined)),
      });
    },
    verify(q) {
      const end = `\n\n${m.ask}`;
      if (!q.prompt.text.endsWith(end)) return false;
      const s = sceneOf(m.scenes, q.prompt.text.slice(0, -end.length));
      return s !== undefined && answerText(q) === s.is && q.options.every((o) => m.ideas[o.text] !== undefined && !s.not.includes(o.text));
    },
  };
}

/** The reverse: an idea is named, and the options are scenes. */
export function whichTemplate(m: Meta & { ask: (label: string) => string; ideas: Ideas; scenes: readonly Scene[] }): Template<McqQuestion> {
  checkScenes(m.name, m.ideas, m.scenes);
  const labels = [...new Set(m.scenes.map((s) => s.is))];
  return {
    ...statics(m),
    generate: withRetries((rng): McqBody | null => {
      const s = rng.pick(m.scenes);
      const v = cast(rng);
      const others = m.scenes.filter((x) => x.is !== s.is && !x.not.includes(s.is));
      const near = others.filter((x) => x.slip === s.is || x.is === s.slip);
      const key = rng.pick(near.length > 0 ? near : others);
      return textMcq(rng, {
        prompt: { text: m.ask(s.is) },
        conventions: [],
        hints: [m.hint],
        working: reasoning(s.why),
        explanation: `${s.why} ${meaning(m.ideas, s.is)}`,
        correct: fill(s.text, v),
        errors: others.map((x) => err(fill(x.text, v), `Chose a case of “${x.is}”.`, x.why, x === key ? true : undefined)),
      });
    }),
    verify(q) {
      const label = labels.filter((x) => m.ask(x) === q.prompt.text);
      const shown = q.options.map((o) => ({ id: o.id, s: sceneOf(m.scenes, o.text) }));
      return label.length === 1 && shown.every(({ id, s }) => s !== undefined && (s.is === label[0]) === (id === q.answer) && (id === q.answer || !s.not.includes(label[0] as string)));
    },
  };
}

const PAIR_ASK = 'Which option names (1) and (2) in that order?';

/** Two scenes at once: name both, in order. */
export function pairTemplate(m: Meta & { ideas: Ideas; scenes: readonly Scene[]; lead: string }): Template<McqQuestion> {
  checkScenes(m.name, m.ideas, m.scenes);
  return {
    ...statics(m),
    generate: withRetries((rng): McqBody | null => {
      const [a, b] = rng.shuffle(m.scenes) as [Scene, Scene];
      if (a.is === b.is || a.not.includes(b.is) || b.not.includes(a.is)) return null;
      const other = (s: Scene, t: Scene) => (s.slip !== t.is ? s.slip : rng.pick(Object.keys(m.ideas).filter((x) => x !== s.is && x !== t.is && !s.not.includes(x))));
      const [sa, sb] = [other(a, b), other(b, a)];
      const v = cast(rng);
      const both = `(1) ${a.why} (2) ${b.why}`;
      return textMcq(rng, {
        prompt: { text: `${m.lead}\n(1) ${fill(a.text, v)}\n(2) ${fill(b.text, { ...v, p: v.q ?? '', q: v.p ?? '' })}\n\n${PAIR_ASK}` },
        conventions: [],
        hints: [m.hint],
        working: reasoning(both),
        explanation: `${both} So the order is ${a.is}, then ${b.is}.`,
        correct: `${a.is}; ${b.is}`,
        errors: [
          err(`${a.is}; ${sb}`, `Took (2) for “${sb}”.`, `${b.why} ${meaning(m.ideas, sb)}`, true),
          err(`${sa}; ${b.is}`, `Took (1) for “${sa}”.`, `${a.why} ${meaning(m.ideas, sa)}`),
          err(`${b.is}; ${a.is}`, 'Named the right two but in the wrong order.', both),
        ],
      });
    }),
    verify(q) {
      const found = /\n\(1\) (.+)\n\(2\) (.+)\n\n/.exec(q.prompt.text);
      const [a, b] = [sceneOf(m.scenes, found?.[1] ?? ''), sceneOf(m.scenes, found?.[2] ?? '')];
      return a !== undefined && b !== undefined && answerText(q) === `${a.is}; ${b.is}`;
    },
  };
}

/** Which term is matched with its own meaning? The wrong options carry another term's meaning. */
export function matchTemplate(m: Meta & { ask: string; ideas: Ideas }): Template<McqQuestion> {
  const labels = Object.keys(m.ideas);
  const text = (label: string, of: string) => `${label}: ${m.ideas[of] ?? ''}`;
  return {
    ...statics(m),
    generate(rng): McqBody | null {
      const [right, a, b, c, x] = rng.shuffle(labels) as [string, string, string, string, string];
      // Four different terms with four different meanings; only the first is matched with its own.
      const wrong: [string, string][] = [[a, b], [b, c], [c, x]];
      return textMcq(rng, {
        prompt: { text: m.ask },
        conventions: [],
        hints: [m.hint],
        working: reasoning(meaning(m.ideas, right)),
        explanation: `Only one option gives a term its own meaning. ${meaning(m.ideas, right)}`,
        correct: text(right, right),
        errors: wrong.map(([label, of], i) => err(text(label, of), `Gave “${label}” the meaning of “${of}”.`, meaning(m.ideas, label), i === 0 ? true : undefined)),
      });
    },
    verify(q) {
      const own = q.options.filter((o) => labels.some((l) => o.text === text(l, l)));
      return q.prompt.text === m.ask && own.length === 1 && own[0]?.id === q.answer && q.options.every((o) => labels.some((l) => labels.some((k) => o.text === text(l, k))));
    },
  };
}

/** Which statement is correct, or which one is not. */
export function claimTemplate(m: Meta & { about: string; find: 'true' | 'false'; claims: readonly Claim[] }): Template<McqQuestion> {
  const ask = m.find === 'true' ? `Which of these statements about ${m.about} is correct?` : `Which of these statements about ${m.about} is **not** correct?`;
  const good = (c: Claim) => (m.find === 'true' ? c.truth : c.falsehood);
  const bad = (c: Claim) => (m.find === 'true' ? c.falsehood : c.truth);
  return {
    ...statics(m),
    generate(rng): McqBody | null {
      const [c, ...rest] = rng.shuffle(m.claims) as [Claim, ...Claim[]];
      return textMcq(rng, {
        prompt: { text: ask },
        conventions: [],
        hints: [m.hint],
        working: reasoning(c.why),
        explanation: m.find === 'true' ? `The statement is right. ${c.why}` : `That statement is wrong. ${c.why}`,
        correct: good(c),
        errors: rest.slice(0, 3).map((x, i) => err(bad(x), m.find === 'true' ? x.slip : 'Took a true statement for the wrong one.', x.why, i === 0 ? true : undefined)),
      });
    },
    verify(q) {
      const is = (t: string, side: (c: Claim) => string) => m.claims.filter((c) => side(c) === t).length === 1;
      return q.prompt.text === ask && q.options.every((o) => (o.id === q.answer ? is(o.text, good) : is(o.text, bad)));
    },
  };
}

/** One point of difference between two things: [question about the point (tokens allowed), left side, right side, why]. */
export type Contrast = readonly [ask: string, left: string, right: string, why: string];

export function contrastTemplate(m: Meta & { left: string; right: string; rows: readonly Contrast[] }): Template<McqQuestion> {
  const text = (l: string, r: string) => `${m.left}: ${l}; ${m.right}: ${r}`;
  return {
    ...statics(m),
    generate(rng): McqBody | null {
      const [ask, l, r, why] = rng.pick(m.rows);
      return textMcq(rng, {
        prompt: { text: fill(ask, cast(rng)) },
        conventions: [],
        hints: [m.hint],
        working: reasoning(why),
        explanation: `${text(l, r)}. ${why}`,
        correct: text(l, r),
        errors: [
          err(text(r, l), 'Swapped the two sides.', why, true),
          err(text(l, l), `Gave both sides the answer for “${m.left}”.`, why),
          err(text(r, r), `Gave both sides the answer for “${m.right}”.`, why),
        ],
      });
    },
    verify(q) {
      const row = m.rows.filter((x) => readBack(x[0], q.prompt.text) !== null);
      return row.length === 1 && row[0] !== undefined && answerText(q) === text(row[0][1], row[0][2]);
    },
  };
}

/** The next or the previous step of an ordered process of five or more steps. */
export function orderTemplate(m: Meta & { process: string; steps: readonly string[] }): Template<McqQuestion> {
  const n = m.steps.length;
  const at = (i: number) => m.steps[i] ?? '';
  const ask = (dir: 1 | -1, i: number) => `In ${m.process}, which step comes just ${dir === 1 ? 'after' : 'before'} this one: ${at(i)}?`;
  const chain = m.steps.map((s, i) => `${i + 1}. ${s}`).join('; ');
  return {
    ...statics(m),
    generate(rng): McqBody | null {
      const dir = rng.pick([1, -1] as const);
      const i = dir === 1 ? rng.int(0, n - 2) : rng.int(1, n - 1);
      const far = i + 2 * dir;
      const back = i - dir;
      const inside = (k: number) => k >= 0 && k < n;
      const errors: CommonError<string>[] = m.steps.flatMap((s, k) => {
        if (k === i || k === i + dir) return [];
        const mistake = k === far ? 'Skipped a step.' : k === back ? 'Went the wrong way along the process.' : 'Lost the place in the order.';
        const isKey = inside(back) ? k === back : k === far;
        return [err(s, mistake, `The order is: ${chain}.`, isKey ? true : undefined)];
      });
      return textMcq(rng, {
        prompt: { text: ask(dir, i) },
        conventions: [],
        hints: [m.hint],
        working: [{ title: 'The order', text: chain }],
        explanation: `The order is: ${chain}.`,
        correct: at(i + dir),
        errors,
      });
    },
    verify(q) {
      for (let i = 0; i < n; i++) {
        if (q.prompt.text === ask(1, i)) return answerText(q) === at(i + 1);
        if (q.prompt.text === ask(-1, i)) return answerText(q) === at(i - 1);
      }
      return false;
    },
  };
}

/** A worked case: facts and question, the answer, three slips (the first is the key) and the reason. */
export interface Case {
  text: string;
  answer: string;
  slips: readonly (readonly [text: string, mistake: string, why: string])[];
  why: string;
}

export const kase = (text: string, answer: string, slips: Case['slips'], why: string): Case => ({ text, answer, slips, why });

export function caseTemplate(m: Meta & { cases: readonly Case[] }): Template<McqQuestion> {
  return {
    ...statics(m),
    generate(rng): McqBody | null {
      const c = rng.pick(m.cases);
      return textMcq(rng, {
        prompt: { text: fill(c.text, cast(rng)) },
        conventions: [],
        hints: [m.hint],
        working: reasoning(c.why),
        explanation: c.why,
        correct: c.answer,
        errors: c.slips.map(([text, mistake, why], i) => err(text, mistake, why, i === 0 ? true : undefined)),
      });
    },
    verify(q) {
      const hits = m.cases.filter((c) => readBack(c.text, q.prompt.text) !== null);
      const c = hits[0];
      return hits.length === 1 && c !== undefined && answerText(q) === c.answer && q.options.every((o) => o.id === q.answer || c.slips.some((s) => s[0] === o.text));
    },
  };
}

/** Static fields of a figure question in a management topic. */
export const numericMeta = (topic: string, name: string, concept: string, level: Difficulty) => statics({ topic, name, concept, level, hint: '' });
