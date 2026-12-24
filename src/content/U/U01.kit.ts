/** Small builders shared by the packs of the auditing topics (U01 onwards): questions of 2 marks and the ten steps of the ladder. */
import { cardsLevel, lessonLevel, questionLevel } from '../pack';
import type { LevelSpec, Question } from '../types';
import { handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';

export { cardMaker, type WrittenQuestion } from '../C/costing.helpers';

const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });
export const checksOf = (topicId: string, qs: readonly WrittenQuestion[]): Question[] => lessonChecks(topicId, qs).map(twoMarks);
export const writtenOf = (topicId: string, qs: readonly WrittenQuestion[]): Question[] => handWritten(topicId, qs).map(twoMarks);

/** A step of the ladder: its title, the short names of its templates, and the numbers of its hand-written questions. */
export type Step = readonly [title: string, templates: readonly string[], written?: readonly number[]];

/** Lesson, cards, five steps on chosen templates, then the harder, the mixed and the timed steps. */
export function theoryLadder(
  T: string,
  p: { lesson: string; cards: string; know: Step; practise: Step; guided: Step; medium: Step; more: Step; complexWritten: readonly number[] },
): LevelSpec[] {
  const source = ([, names, written]: Step) => ({ templateIds: names.map((n) => `${T}.${n}`), ...(written ? { handwrittenIds: hwIds(T, ...written) } : {}) });
  return [
    lessonLevel(T, 1, p.lesson),
    cardsLevel(T, 2, p.cards),
    questionLevel(T, 3, 'recognition', p.know[0], 10, 0.8, source(p.know)),
    questionLevel(T, 4, 'practice', p.practise[0], 10, 0.7, source(p.practise)),
    questionLevel(T, 5, 'guided', p.guided[0], 8, 0.7, source(p.guided), { hintsOpen: true }),
    questionLevel(T, 6, 'medium', p.medium[0], 10, 0.7, source(p.medium)),
    questionLevel(T, 7, 'medium', p.more[0], 10, 0.7, source(p.more)),
    questionLevel(T, 8, 'complex', 'Harder questions', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, ...p.complexWritten) }),
    questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
    questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 180 }),
  ];
}
