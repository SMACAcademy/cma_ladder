/** Small builders shared by the business communication packs (B01 to B05): cards and hand-written MCQs. */
import type { Card, CommonError, Difficulty, McqQuestion, OptionId } from '../types';

const IDS: readonly OptionId[] = ['a', 'b', 'c', 'd'];
const two = (n: number) => String(n).padStart(2, '0');

export interface HandMcq {
  n: number;
  concept: string;
  difficulty: Difficulty;
  text: string;
  answer: string;
  /** Three wrong options; the first is the key slip. */
  wrong: [text: string, mistake: string, why: string][];
  /** The letter the answer sits at. */
  at: OptionId;
  hint: string;
  why: string;
}

export function packTools(topic: string) {
  const build = (prefix: 'hw' | 'lesson', h: HandMcq): McqQuestion => {
    const free = IDS.filter((id) => id !== h.at);
    const texts = new Map<OptionId, string>([[h.at, h.answer]]);
    const errors = h.wrong.map(([text, mistake, why], i): CommonError<OptionId> => {
      const value = free[i] as OptionId;
      texts.set(value, text);
      return i === 0 ? { value, mistake, why, key: true } : { value, mistake, why };
    });
    return {
      id: `${prefix}:${topic}:${two(h.n)}`,
      templateId: prefix === 'hw' ? 'handwritten' : 'lesson',
      topicId: topic,
      conceptId: h.concept,
      kind: 'mcq',
      difficulty: h.difficulty,
      marks: 1,
      prompt: { text: h.text },
      conventions: [],
      hints: [h.hint],
      working: [{ title: 'Reasoning', text: h.why }],
      explanation: h.why,
      options: IDS.map((id) => ({ id, text: texts.get(id) ?? '' })),
      answer: h.at,
      errors,
    };
  };
  return {
    hand: (h: HandMcq) => build('hw', h),
    check: (h: HandMcq) => build('lesson', h),
    card: (n: number, conceptId: string, front: string, back: string, example: string, usualMistake: string): Card => ({
      id: `${topic}.card.${two(n)}`,
      conceptId,
      front,
      back,
      example,
      usualMistake,
    }),
    hwIds: (...ns: number[]) => ns.map((n) => `hw:${topic}:${two(n)}`),
  };
}
