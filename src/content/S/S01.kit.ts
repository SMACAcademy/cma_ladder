/** Shared by the packs of the strategy topics (S01 onwards): hand-written questions at 2 marks, and the ladder of a theory topic. */
import { cardsLevel, lessonLevel, questionLevel } from '../pack';
import { handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';
import type { LevelSpec, Question } from '../types';

export { cardMaker, type WrittenQuestion } from '../C/costing.helpers';

const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });
export const checksOf = (topicId: string, qs: readonly WrittenQuestion[]): Question[] => lessonChecks(topicId, qs).map(twoMarks);
export const writtenOf = (topicId: string, qs: readonly WrittenQuestion[]): Question[] => handWritten(topicId, qs).map(twoMarks);

interface Stage {
  title: string;
  /** Template names without the topic id. */
  from: readonly string[];
  /** Numbers of hand-written questions. */
  hw?: readonly number[];
}

/** Lesson, cards, then eight levels of questions. `easy` and `hard` are the hand-written questions of levels 4 and 8. */
export function theoryLadder(
  topicId: string,
  p: { lesson: string; cards: string; know: Stage; guided: Stage; first: Stage; second: Stage; easy: readonly number[]; hard: readonly number[] },
): LevelSpec[] {
  const source = (s: Stage) => ({ templateIds: s.from.map((x) => `${topicId}.${x}`), ...(s.hw ? { handwrittenIds: hwIds(topicId, ...s.hw) } : {}) });
  return [
    lessonLevel(topicId, 1, `Lesson: ${p.lesson}`),
    cardsLevel(topicId, 2, `Cards: ${p.cards}`),
    questionLevel(topicId, 3, 'recognition', p.know.title, 10, 0.8, source(p.know)),
    questionLevel(topicId, 4, 'practice', 'First steps', 10, 0.7, { kinds: ['mcq'], difficulty: ['easy'], handwrittenIds: hwIds(topicId, ...p.easy) }),
    questionLevel(topicId, 5, 'guided', p.guided.title, 8, 0.7, source(p.guided), { hintsOpen: true }),
    questionLevel(topicId, 6, 'medium', p.first.title, 10, 0.7, source(p.first)),
    questionLevel(topicId, 7, 'medium', p.second.title, 10, 0.7, source(p.second)),
    questionLevel(topicId, 8, 'complex', 'Harder questions', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(topicId, ...p.hard) }),
    questionLevel(topicId, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
    questionLevel(topicId, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 180 }),
  ];
}
