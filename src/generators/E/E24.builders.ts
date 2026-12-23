/**
 * Builders for the word questions of topics E24 to E28. Each takes a bank written by the topic and turns a seed into a
 * four-option question whose wrong options are named slips: a scene to classify, a list of scenes to pick
 * from, two scenes in one question, three items to sort, statements to judge, or a full scene with its own
 * options. Each `verify` finds the bank entries in the printed question and works the answer out again from
 * them, without looking at what the generator chose.
 */
import type { CommonError, Difficulty, McqQuestion } from '@/content/types';
import { rich } from '@/content/rich';
import type { Template } from '../api';
import type { Rng } from '../rng';
import { answerText, err, textMcq, type McqBody } from '../shared/objective';

/** A class that a scene can belong to, with the slip made when it is chosen wrongly. */
export interface Label {
  name: string;
  /** Why this class does not fit when it is chosen wrongly. */
  why: string;
}

export interface Scene<K extends string> {
  text: string;
  is: K;
  /** The class most often mistaken for the right one. */
  near: K;
  because: string;
  /** Classes that could also be argued for: never offered with this scene. */
  not?: readonly K[];
}

/** One item for a sort: does it belong to the group asked about? */
export interface SortItem {
  text: string;
  in: boolean;
  because: string;
}

/** A correct statement and what makes it so. */
export type TrueLine = readonly [text: string, because: string];
/** An incorrect statement, the slip behind it and the correction. */
export type FalseLine = readonly [text: string, mistake: string, why: string];

export interface StatementBank {
  trues: readonly TrueLine[];
  falses: readonly FalseLine[];
}

/** A scene with its own options; the first wrong option is the key mistake. */
export interface PickItem {
  ask: string;
  correct: string;
  wrong: readonly (readonly [text: string, mistake: string, why: string])[];
  hint: string;
  because: string;
}

type Map4<K extends string> = Readonly<Record<K, Label>>;

const ROMAN = ['(i)', '(ii)', '(iii)'] as const;

/** 'Only (i) and (iii)' for a list of flags. */
export function subsetText(flags: readonly boolean[]): string {
  const on = ROMAN.filter((_, i) => flags[i] === true);
  if (on.length === 0) return 'None of the three';
  if (on.length === 3) return 'All of the three';
  return `Only ${on.join(' and ')}`;
}

const JUDGED = {
  both: 'Both statements are correct',
  one: 'Only statement I is correct',
  two: 'Only statement II is correct',
  none: 'Neither statement is correct',
} as const;
const judged = (a: boolean, b: boolean) => (a ? (b ? JUDGED.both : JUDGED.one) : b ? JUDGED.two : JUDGED.none);

const uniqueIn = <T>(items: readonly T[], text: (t: T) => string, prompt: string): T[] => items.filter((i) => prompt.includes(text(i)));

function sameWrong(q: McqQuestion, allowed: (text: string) => boolean): boolean {
  return q.options.every((o) => o.id === q.answer || allowed(o.text));
}

export function builders(topicId: string) {
  const meta = (name: string, conceptId: string, difficulty: Difficulty, version = 1) => ({
    id: `${topicId}.${name}`,
    topicId,
    conceptId,
    kind: 'mcq' as const,
    difficulty,
    version,
    marks: 1,
  });

  /** One scene; the options are class names. */
  function classify<K extends string>(
    name: string,
    conceptId: string,
    difficulty: Difficulty,
    p: { ask: string; labels: Map4<K>; scenes: readonly Scene<K>[]; hint: string; conventions?: string[] },
  ): Template<McqQuestion> {
    const keys = Object.keys(p.labels) as K[];
    return {
      ...meta(name, conceptId, difficulty),
      generate(rng): McqBody | null {
        const s = rng.pick(p.scenes);
        const errors = keys
          .filter((k) => k !== s.is && !(s.not ?? []).includes(k))
          .map((k) => err(p.labels[k].name, `Took it for “${p.labels[k].name}”.`, p.labels[k].why, k === s.near ? true : undefined));
        return textMcq(rng, {
          prompt: rich(`${s.text} ${p.ask}`),
          conventions: p.conventions ?? [],
          hints: [p.hint],
          working: [{ title: 'What the facts show', text: s.because }],
          explanation: `${p.labels[s.is].name}. ${s.because}`,
          correct: p.labels[s.is].name,
          errors,
        });
      },
      verify(q) {
        const hits = uniqueIn(p.scenes, (s) => s.text, q.prompt.text);
        const s = hits[0];
        if (hits.length !== 1 || !s) return false;
        const barred = [s.is, ...(s.not ?? [])].map((k) => p.labels[k].name);
        return answerText(q) === p.labels[s.is].name && sameWrong(q, (t) => !barred.includes(t));
      },
    };
  }

  /** The class is named; the options are scenes, one of them of that class. */
  function spot<K extends string>(
    name: string,
    conceptId: string,
    difficulty: Difficulty,
    p: { targets: readonly K[]; ask: (label: string) => string; labels: Map4<K>; scenes: readonly Scene<K>[]; hint: string; conventions?: string[] },
  ): Template<McqQuestion> {
    return {
      ...meta(name, conceptId, difficulty),
      generate(rng): McqBody | null {
        const target = rng.pick(p.targets);
        const right = rng.pick(p.scenes.filter((s) => s.is === target));
        const others = rng.shuffle(p.scenes.filter((s) => s.is !== target && !(s.not ?? []).includes(target)));
        const key = others.find((s) => s.near === target) ?? others[0];
        if (!key) return null;
        const rest = others.filter((s) => s !== key);
        // Prefer classes not shown yet, so the options cover as many classes as the bank allows.
        const picked = [key];
        for (const s of [...rest.filter((x) => x.is !== key.is), ...rest]) {
          if (picked.length === 3) break;
          if (!picked.includes(s) && (picked.length < 2 || !picked.some((x) => x.is === s.is) || rest.every((x) => picked.some((y) => y.is === x.is)))) picked.push(s);
        }
        if (picked.length < 3) return null;
        return textMcq(rng, {
          prompt: rich(p.ask(p.labels[target].name)),
          conventions: p.conventions ?? [],
          hints: [p.hint],
          working: [{ title: 'Why it fits', text: right.because }],
          explanation: `${right.because} The other three show something else.`,
          correct: right.text,
          errors: picked.map((s, i) => err(s.text, `Took a case of “${p.labels[s.is].name}” for it.`, s.because, i === 0 ? true : undefined)),
        });
      },
      verify(q) {
        const target = p.targets.filter((k) => q.prompt.text === p.ask(p.labels[k].name));
        if (target.length !== 1) return false;
        const of = (t: string) => p.scenes.find((s) => s.text === t);
        return of(answerText(q))?.is === target[0] && sameWrong(q, (t) => of(t) !== undefined && of(t)?.is !== target[0]);
      },
    };
  }

  /** Two scenes of different classes; the options are ordered pairs of class names. */
  function pair<K extends string>(
    name: string,
    conceptId: string,
    difficulty: Difficulty,
    p: { ask: string; labels: Map4<K>; scenes: readonly Scene<K>[]; hint: string; conventions?: string[] },
  ): Template<McqQuestion> {
    const say = (a: K, b: K) => `(i) ${p.labels[a].name}; (ii) ${p.labels[b].name}`;
    return {
      ...meta(name, conceptId, difficulty),
      generate(rng): McqBody | null {
        const a = rng.pick(p.scenes);
        const b = rng.pick(p.scenes.filter((s) => s.is !== a.is));
        return textMcq(rng, {
          prompt: rich(`${p.ask}\n(i) ${a.text}\n(ii) ${b.text}`),
          conventions: p.conventions ?? [],
          hints: [p.hint],
          working: [
            { title: 'Case (i)', text: a.because },
            { title: 'Case (ii)', text: b.because },
          ],
          explanation: `(i) ${a.because} (ii) ${b.because}`,
          correct: say(a.is, b.is),
          errors: [
            err(say(b.is, a.is), 'Gave the two answers in the wrong order.', `Case (i) is “${p.labels[a.is].name}” and case (ii) is “${p.labels[b.is].name}”.`, true),
            err(say(a.near, b.is), 'Got case (ii) right but misread case (i).', a.because),
            err(say(a.is, b.near), 'Got case (i) right but misread case (ii).', b.because),
          ],
        });
      },
      verify(q) {
        const lines = q.prompt.text.split('\n');
        const at = (i: number) => p.scenes.find((s) => lines[i] === `${ROMAN[i - 1]} ${s.text}`);
        const [a, b] = [at(1), at(2)];
        if (!a || !b || a.is === b.is) return false;
        return answerText(q) === say(a.is, b.is) && new Set(q.options.map((o) => o.text)).size === 4;
      },
    };
  }

  /** Three items; which of them belong? Each wrong option misplaces exactly one item. */
  function sort(
    name: string,
    conceptId: string,
    difficulty: Difficulty,
    p: { ask: string; items: readonly SortItem[]; hint: string; conventions?: string[] },
  ): Template<McqQuestion> {
    return {
      ...meta(name, conceptId, difficulty),
      generate(rng): McqBody | null {
        // Usually one or two of the three belong; now and then all or none do, so those options stay live.
        const inside = rng.shuffle(p.items.filter((i) => i.in));
        const outside = rng.shuffle(p.items.filter((i) => !i.in));
        const n = rng.pick([1, 1, 1, 1, 2, 2, 2, 2, 3, 0]);
        const three = rng.shuffle([...inside.slice(0, n), ...outside.slice(0, 3 - n)]);
        const flags = three.map((i) => i.in);
        const key = rng.int(0, 2);
        return textMcq(rng, {
          prompt: rich(`${p.ask}\n${three.map((i, k) => `${ROMAN[k]} ${i.text}`).join('\n')}`),
          conventions: p.conventions ?? [],
          hints: [p.hint],
          working: three.map((i, k) => ({ title: `Item ${ROMAN[k]}`, text: i.because })),
          explanation: `${subsetText(flags)}. ${three.map((i, k) => `${ROMAN[k]} ${i.because}`).join(' ')}`,
          correct: subsetText(flags),
          errors: three.map((i, k) =>
            err(subsetText(flags.map((f, j) => (j === k ? !f : f))), i.in ? `Left out item ${ROMAN[k]}.` : `Let in item ${ROMAN[k]}.`, i.because, k === key ? true : undefined),
          ),
        });
      },
      verify(q) {
        const lines = q.prompt.text.split('\n').slice(1);
        const found = lines.map((l, k) => p.items.find((i) => l === `${ROMAN[k]} ${i.text}`));
        if (lines.length !== 3 || found.some((f) => f === undefined)) return false;
        return answerText(q) === subsetText(found.map((f) => f?.in === true));
      },
    };
  }

  /** Four statements, one of them correct (or, on some seeds, one of them incorrect). */
  function statements(name: string, conceptId: string, difficulty: Difficulty, about: string, hint: string, bank: StatementBank): Template<McqQuestion> {
    const RIGHT = `Which statement about ${about} is correct?`;
    const WRONG = `Three of these statements about ${about} are correct. Which one is **incorrect**?`;
    return {
      ...meta(name, conceptId, difficulty),
      generate(rng): McqBody | null {
        if (rng.bool(0.65)) {
          const [text, because] = rng.pick(bank.trues);
          return textMcq(rng, {
            prompt: rich(RIGHT),
            conventions: [],
            hints: [hint],
            working: [{ title: 'Reasoning', text: because }],
            explanation: because,
            correct: text,
            errors: rng.shuffle(bank.falses).slice(0, 3).map(([t, mistake, why], i) => err(t, mistake, why, i === 0 ? true : undefined)),
          });
        }
        const [text, , why] = rng.pick(bank.falses);
        return textMcq(rng, {
          prompt: rich(WRONG),
          conventions: [],
          hints: [hint],
          working: [{ title: 'Reasoning', text: why }],
          explanation: `That statement is the incorrect one. ${why}`,
          correct: text,
          errors: rng.shuffle(bank.trues).slice(0, 3).map(([t, because], i) => err(t, 'Rejected a statement that is correct.', because, i === 0 ? true : undefined)),
        });
      },
      verify(q) {
        const isTrue = (t: string) => bank.trues.some(([x]) => x === t);
        const isFalse = (t: string) => bank.falses.some(([x]) => x === t);
        const a = answerText(q);
        if (q.prompt.text === RIGHT) return isTrue(a) && sameWrong(q, isFalse);
        return q.prompt.text === WRONG && isFalse(a) && sameWrong(q, isTrue);
      },
    };
  }

  /** Statements I and II, each to be judged on its own. */
  function twoStatements(name: string, conceptId: string, difficulty: Difficulty, about: string, hint: string, bank: StatementBank): Template<McqQuestion> {
    type Line = { text: string; ok: boolean; because: string };
    const lines: Line[] = [
      ...bank.trues.map(([text, because]) => ({ text, ok: true, because })),
      ...bank.falses.map(([text, , why]) => ({ text, ok: false, because: why })),
    ];
    const draw = (rng: Rng, ok: boolean, but?: Line) => rng.pick(lines.filter((l) => l.ok === ok && l !== but));
    return {
      ...meta(name, conceptId, difficulty),
      generate(rng): McqBody | null {
        const a = draw(rng, rng.bool());
        const b = draw(rng, rng.bool(), a);
        const slips: CommonError<string>[] = [
          err(judged(!a.ok, b.ok), 'Misjudged statement I.', a.because),
          err(judged(a.ok, !b.ok), 'Misjudged statement II.', b.because),
          err(judged(!a.ok, !b.ok), 'Misjudged both statements.', `Statement I: ${a.because} Statement II: ${b.because}`),
        ];
        // The commonest slip is to accept a statement that is wrong; otherwise either single misjudgement.
        const key = !a.ok ? 0 : !b.ok ? 1 : rng.int(0, 1);
        return textMcq(rng, {
          prompt: rich(`Read the two statements about ${about}.\nI. ${a.text}.\nII. ${b.text}.`),
          conventions: [],
          hints: [hint],
          working: [
            { title: 'Statement I', text: `${a.ok ? 'Correct' : 'Incorrect'}. ${a.because}` },
            { title: 'Statement II', text: `${b.ok ? 'Correct' : 'Incorrect'}. ${b.because}` },
          ],
          explanation: `${judged(a.ok, b.ok)}. I: ${a.because} II: ${b.because}`,
          correct: judged(a.ok, b.ok),
          errors: slips.map((s, i) => (i === key ? { ...s, key: true as const } : s)),
        });
      },
      verify(q) {
        const [, one, two] = q.prompt.text.split('\n');
        const a = lines.find((l) => one === `I. ${l.text}.`);
        const b = lines.find((l) => two === `II. ${l.text}.`);
        return a !== undefined && b !== undefined && a !== b && answerText(q) === judged(a.ok, b.ok);
      },
    };
  }

  /** A full scene with its own four options. */
  function pick(name: string, conceptId: string, difficulty: Difficulty, items: readonly PickItem[]): Template<McqQuestion> {
    return {
      ...meta(name, conceptId, difficulty),
      generate(rng): McqBody | null {
        const it = rng.pick(items);
        return textMcq(rng, {
          prompt: rich(it.ask),
          conventions: [],
          hints: [it.hint],
          working: [{ title: 'Reasoning', text: it.because }],
          explanation: it.because,
          correct: it.correct,
          errors: it.wrong.map(([t, mistake, why], i) => err(t, mistake, why, i === 0 ? true : undefined)),
        });
      },
      verify(q) {
        const it = items.find((i) => i.ask === q.prompt.text);
        return it !== undefined && answerText(q) === it.correct && sameWrong(q, (t) => it.wrong.some(([x]) => x === t));
      },
    };
  }

  return { meta, classify, spot, pair, sort, statements, twoStatements, pick };
}
