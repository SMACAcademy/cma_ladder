/** Small builders for the packs of the costing topics: cards and hand-written multiple-choice questions. */
import type { Card, Difficulty, McqQuestion, OptionId, Table } from '../types';

export function cardMaker(topicId: string) {
  let n = 0;
  return (conceptId: string, front: string, back: string, example: string, usualMistake: string): Card => ({
    id: `${topicId}.card.${String(++n).padStart(2, '0')}`,
    conceptId,
    front,
    back,
    example,
    usualMistake,
  });
}

/** An option: the right one is text alone; a wrong one adds its mistake, the reason and, once, `key`. */
export type Choice = string | readonly [text: string, mistake: string, why: string, key?: 'key'];

export interface WrittenQuestion {
  conceptId: string;
  difficulty: Difficulty;
  text: string;
  tables?: Table[];
  conventions?: string[];
  hints: string[];
  working: string;
  explanation: string;
  choices: readonly [Choice, Choice, Choice, Choice];
}

const IDS: OptionId[] = ['a', 'b', 'c', 'd'];

function written(topicId: string, id: string, templateId: string, q: WrittenQuestion): McqQuestion {
  const right = q.choices.findIndex((c) => typeof c === 'string');
  return {
    id,
    templateId,
    topicId,
    conceptId: q.conceptId,
    kind: 'mcq',
    difficulty: q.difficulty,
    marks: 1,
    prompt: q.tables ? { text: q.text, tables: q.tables } : { text: q.text },
    conventions: q.conventions ?? [],
    hints: q.hints,
    working: [{ title: 'Reasoning', text: q.working }],
    explanation: q.explanation,
    options: q.choices.map((c, i) => ({ id: IDS[i] as OptionId, text: typeof c === 'string' ? c : c[0] })),
    answer: IDS[right] as OptionId,
    errors: q.choices.flatMap((c, i) =>
      typeof c === 'string' ? [] : [{ value: IDS[i] as OptionId, mistake: c[1], why: c[2], ...(c[3] ? { key: true as const } : {}) }],
    ),
  };
}

/** Lesson checks (`lesson:C01:01`) and hand-written questions (`hw:C01:01`), numbered in the order given. */
export const lessonChecks = (topicId: string, qs: readonly WrittenQuestion[]) =>
  qs.map((q, i) => written(topicId, `lesson:${topicId}:${String(i + 1).padStart(2, '0')}`, 'lesson', q));
export const handWritten = (topicId: string, qs: readonly WrittenQuestion[]) =>
  qs.map((q, i) => written(topicId, `hw:${topicId}:${String(i + 1).padStart(2, '0')}`, 'hw', q));
export const hwIds = (topicId: string, ...ns: number[]) => ns.map((n) => `hw:${topicId}:${String(n).padStart(2, '0')}`);
