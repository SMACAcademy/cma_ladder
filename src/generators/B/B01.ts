/**
 * B01 Communication: features and process. Every template is a four-option MCQ, as in the
 * Paper 1 exam. The builders are in B01.kit.ts and the banks in B01.bank.ts; only this file is read by
 * the catalogue.
 */
import type { Difficulty } from '@/content/types';
import type { Template } from '../api';
import * as K from './B01.kit';
import * as b from './B01.bank';

const at = (name: string, concept: string, difficulty: Difficulty): K.Head => ({ topic: 'B01', name, concept, difficulty });

const FOLLOW = 'Ask who is acting: the one who sends or the one who receives.';
const WHICH_C = 'Ask what one change would put the message right.';
const TIME_AND_TONE = 'Past or future? Affirming or correcting?';

export const templates: Template[] = [
  // easy
  K.itemTemplate(at('meaning', 'c1', 'easy'), b.MEANING_ITEMS),
  K.sceneTemplate(at('element-scene', 'c2', 'easy'), { ask: 'Which element of communication is this?', hint: FOLLOW, cats: b.ELEMENTS, scenes: b.ELEMENT_SCENES }),
  K.nextTemplate(at('next-step', 'c3', 'easy'), b.PROCESS),
  K.sceneTemplate(at('feedback-kind', 'c4', 'easy'), { ask: 'What kind of comment is this?', hint: TIME_AND_TONE, cats: b.FEEDBACK_KINDS, scenes: b.FEEDBACK_SCENES }),
  K.sceneTemplate(at('missing-c', 'c5', 'easy'), { ask: 'Which quality of good communication is missing?', hint: WHICH_C, cats: b.CS, scenes: b.CS_SCENES }),
  K.sceneTemplate(at('marketing-mode', 'c6', 'easy'), { ask: 'Which mode of marketing communication is this?', hint: 'Is it paid space, a short-term offer, a personal contact or goodwill work?', cats: b.MARKETING, scenes: b.MARKETING_SCENES }),
  K.sceneTemplate(at('spoken-format', 'c6', 'easy'), { ask: 'Which form of oral communication is this?', hint: 'Count the speakers and see whether they take sides.', cats: b.FORMATS, scenes: b.FORMAT_SCENES }),
  // medium
  K.statementTemplate(at('nature-facts', 'c1', 'medium'), 'correct', [b.NATURE]),
  K.reverseTemplate(at('element-example', 'c2', 'medium'), { ask: (l) => `In the communication process, which of these is an example of ${l}?`, hint: FOLLOW, cats: b.ELEMENTS, ex: b.ELEMENT_EX }),
  K.statementTemplate(at('process-facts', 'c3', 'medium'), 'correct', [b.ONE_WAY, b.TWO_WAY, b.STEPS]),
  K.statementTemplate(at('feedback-facts', 'c4', 'medium'), 'not correct', [b.FEEDBACK, b.FEEDFORWARD]),
  K.reverseTemplate(at('faulty-message', 'c5', 'medium'), { ask: (l) => `Which of these messages fails on ${l}?`, slip: (l) => `Picked a message that fails on ${l}.`, hint: WHICH_C, cats: b.CS, ex: b.CS_EX }),
  K.itemTemplate(at('better-message', 'c5', 'medium'), b.CS_ITEMS),
  K.itemTemplate(at('business-use', 'c6', 'medium'), b.IMPORTANCE_ITEMS),
  // complex
  K.trioTemplate(at('nature-trio', 'c1', 'complex'), [b.NATURE]),
  K.matchTemplate(at('element-match', 'c2', 'complex'), { lead: 'Match each element of communication with its example.', heads: ['Element', 'Example'], hint: FOLLOW, cats: b.ELEMENTS, ex: b.ELEMENT_EX }),
  K.orderTemplate(at('process-order', 'c3', 'complex'), b.PROCESS),
  K.pairTemplate(at('process-pair', 'c3', 'complex'), [b.ONE_WAY, b.TWO_WAY]),
  K.pairTemplate(at('feedback-pair', 'c4', 'complex'), [b.FEEDBACK]),
  K.assertionTemplate(at('quality-reason', 'c5', 'complex'), 'First judge each statement alone. Then ask whether one is the cause of the other.', b.CS_CLAIMS),
  K.matchTemplate(at('marketing-match', 'c6', 'complex'), { lead: 'Match each mode of marketing communication with its example.', heads: ['Mode', 'Example'], hint: 'Look for paid space, a short-term offer, a personal contact or goodwill work.', cats: b.MARKETING, ex: b.MARKETING_EX }),
];
