/**
 * B02 Types of communication and barriers. Every template is a four-option MCQ. The builders are in
 * B01.kit.ts and the banks in B02.bank.ts; only this file is read by the catalogue.
 */
import type { Difficulty } from '@/content/types';
import type { Template } from '../api';
import * as K from './B01.kit';
import * as b from './B02.bank';

const at = (name: string, concept: string, difficulty: Difficulty): K.Head => ({ topic: 'B02', name, concept, difficulty });

const CODE_HINT = 'Is the meaning in the body, touch, space, time, voice or dress?';
const BARRIER_HINT = 'Where does the trouble lie: in the surroundings, the words, the mind or the rules?';

export const templates: Template[] = [
  // easy
  K.itemTemplate(at('medium-fit', 'c1', 'easy'), b.MEDIA_ITEMS),
  K.sceneTemplate(at('nonverbal-code', 'c2', 'easy'), { ask: 'Which type of non-verbal communication is this?', hint: CODE_HINT, cats: b.CODES, scenes: b.CODE_SCENES }),
  K.sceneTemplate(at('grapevine-chain', 'c3', 'easy'), { ask: 'Which grapevine chain is this?', hint: 'Look at how each teller picks the next listeners: one, all, by chance or by trust.', cats: b.CHAINS, scenes: b.CHAIN_SCENES }),
  K.sceneTemplate(at('flow-direction', 'c4', 'easy'), { ask: 'In which direction does this communication flow?', hint: 'Compare the levels first, then ask whether one reports to the other.', cats: b.FLOWS, scenes: b.FLOW_SCENES }),
  K.sceneTemplate(at('barrier-type', 'c5', 'easy'), { ask: 'What type of barrier is this?', hint: BARRIER_HINT, cats: b.BARRIERS, scenes: b.BARRIER_SCENES }),
  K.itemTemplate(at('listening-habits', 'c7', 'easy'), b.LISTENING_ITEMS),
  // medium
  K.statementTemplate(at('media-facts', 'c1', 'medium'), 'correct', [b.ORAL, b.WRITTEN, b.NONVERBAL]),
  K.reverseTemplate(at('nonverbal-example', 'c2', 'medium'), { ask: (l) => `Which of these is an example of ${l}?`, hint: CODE_HINT, cats: b.CODES, ex: b.CODE_EX }),
  K.statementTemplate(at('formal-informal', 'c3', 'medium'), 'not correct', [b.FORMAL, b.INFORMAL]),
  K.itemTemplate(at('flow-at-work', 'c4', 'medium'), b.FLOW_ITEMS),
  K.sceneTemplate(at('named-barrier', 'c5', 'medium'), { ask: 'Which barrier is at work?', hint: 'Is it a hasty judgement, too much at once, unknown terms, one trait colouring the rest, or fear?', cats: b.NAMED, scenes: b.NAMED_SCENES }),
  K.itemTemplate(at('barrier-remedy', 'c6', 'medium'), b.REMEDY_ITEMS),
  K.statementTemplate(at('listening-facts', 'c7', 'medium'), 'correct', [b.LISTENING]),
  // complex
  K.pairTemplate(at('media-pair', 'c1', 'complex'), [b.ORAL, b.WRITTEN, b.NONVERBAL]),
  K.matchTemplate(at('nonverbal-match', 'c2', 'complex'), { lead: 'Match each type of non-verbal communication with its example.', heads: ['Type', 'Example'], hint: CODE_HINT, cats: b.CODES, ex: b.CODE_EX }),
  K.pairTemplate(at('grapevine-pair', 'c3', 'complex'), [b.FORMAL, b.INFORMAL]),
  K.trioTemplate(at('flow-trio', 'c4', 'complex'), [b.FLOW_FACTS]),
  K.matchTemplate(at('barrier-match', 'c5', 'complex'), { lead: 'Match each type of barrier with its example.', heads: ['Barrier', 'Example'], hint: BARRIER_HINT, cats: b.BARRIERS, ex: b.BARRIER_EX }),
  K.trioTemplate(at('remedy-trio', 'c6', 'complex'), [b.REMEDY]),
  K.assertionTemplate(at('listening-reason', 'c7', 'complex'), 'First judge each statement alone. Then ask whether one is the cause of the other.', b.LISTENING_CLAIMS),
];
