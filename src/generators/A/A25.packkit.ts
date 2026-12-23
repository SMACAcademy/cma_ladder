/** Short builders for the packs of A25 to A28: cards, and hand-written and lesson questions. */
import type { Card, Difficulty, McqQuestion, NumericQuestion, OptionId, RichText } from '@/content/types';
import { formatRupees } from '@/engine/math/money';

/** A wrong option or figure: what it shows, the mistake behind it and why it is wrong. The first one is the key mistake. */
type Wrong<V> = [value: V, mistake: string, why: string];

interface Ask {
  concept: string;
  difficulty: Difficulty;
  prompt: string | RichText;
  conventions?: string[];
  hints: string[];
  working: [title: string, text: string][];
  explanation: string;
}

const IDS: readonly OptionId[] = ['a', 'b', 'c', 'd'];

export function packKit(topic: string) {
  const two = (n: number) => String(n).padStart(2, '0');
  const base = (where: 'hw' | 'lesson', n: number, p: Ask) => ({
    id: `${where}:${topic}:${two(n)}`,
    templateId: where === 'hw' ? 'handwritten' : 'lesson',
    topicId: topic,
    conceptId: p.concept,
    difficulty: p.difficulty,
    prompt: typeof p.prompt === 'string' ? { text: p.prompt } : p.prompt,
    conventions: p.conventions ?? [],
    hints: p.hints,
    working: p.working.map(([title, text]) => ({ title, text })),
    explanation: p.explanation,
  });

  return {
    card: (n: number, conceptId: string, front: string, back: string, example: string, usualMistake: string): Card => ({
      id: `${topic}.card.${two(n)}`, conceptId, front, back, example, usualMistake,
    }),

    /** A four-option question; `at` is the place (0 to 3) of the right option. */
    mcq(where: 'hw' | 'lesson', n: number, p: Ask & { right: string; at: 0 | 1 | 2 | 3; wrong: [Wrong<string>, Wrong<string>, Wrong<string>] }): McqQuestion {
      const texts = p.wrong.map((w) => w[0]);
      texts.splice(p.at, 0, p.right);
      const places = IDS.filter((_, i) => i !== p.at);
      return {
        ...base(where, n, p),
        kind: 'mcq',
        marks: 1,
        options: texts.map((text, i) => ({ id: IDS[i] as OptionId, text })),
        answer: IDS[p.at] as OptionId,
        errors: p.wrong.map(([, mistake, why], i) => ({ value: places[i] as OptionId, mistake, why, ...(i === 0 ? { key: true as const } : {}) })),
      };
    },

    /** A typed answer in whole rupees. */
    rupees(where: 'hw' | 'lesson', n: number, p: Ask & { answer: number; wrong: Wrong<number>[] }): NumericQuestion {
      return {
        ...base(where, n, p),
        conventions: [...(p.conventions ?? []), 'Give the answer in whole rupees.'],
        kind: 'numeric',
        marks: 2,
        unit: 'rupees',
        answer: p.answer,
        tolerance: 0,
        display: formatRupees(p.answer),
        errors: p.wrong.map(([value, mistake, why], i) => ({ value, mistake, why, ...(i === 0 ? { key: true as const } : {}) })),
      };
    },
  };
}
