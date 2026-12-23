/**
 * B03 Writing and drafting for business. Every template is a four-option MCQ. The builders are in
 * B01.kit.ts and the banks in B03.bank.ts; only this file is read by the catalogue.
 */
import type { Difficulty } from '@/content/types';
import type { Template } from '../api';
import * as K from './B01.kit';
import * as b from './B03.bank';

const at = (name: string, concept: string, difficulty: Difficulty): K.Head => ({ topic: 'B03', name, concept, difficulty });

const LETTER_HINT = 'Who is writing, the buyer or the seller, and what do they want?';

export const templates: Template[] = [
  // easy
  K.nextTemplate(at('letter-next', 'c1', 'easy'), b.LETTER),
  K.sceneTemplate(at('letter-kind', 'c2', 'easy'), { ask: 'What kind of letter is this?', hint: LETTER_HINT, cats: b.LETTERS, scenes: b.LETTER_SCENES }),
  K.sceneTemplate(at('paper-kind', 'c4', 'easy'), { ask: 'Which document is this?', hint: 'Inside or outside the organisation? Before or after a meeting? To one or to many?', cats: b.PAPERS, scenes: b.PAPER_SCENES }),
  K.itemTemplate(at('email-basics', 'c5', 'easy'), b.EMAIL_ITEMS),
  K.sceneTemplate(at('report-kind', 'c6', 'easy'), { ask: 'What kind of report is this?', hint: 'Look for the word that decides it: facts only, reasons, a study, the law, a regular date or one occasion.', cats: b.REPORTS, scenes: b.REPORT_SCENES }),
  K.sceneTemplate(at('audience-kind', 'c7', 'easy'), { ask: 'What kind of audience is this?', hint: 'Do they agree, lack the facts, lack interest or object?', cats: b.AUDIENCE, scenes: b.AUDIENCE_SCENES }),
  // medium
  K.reverseTemplate(at('letter-part', 'c1', 'medium'), { ask: (l) => `Which of these is ${l} of a business letter?`, slip: (l) => `Picked ${l}.`, hint: 'Sender, receiver, greeting, topic, ending or papers sent along?', cats: b.PARTS, ex: b.PART_EX }),
  K.sceneTemplate(at('letter-layout', 'c3', 'medium'), { ask: 'Which layout is this?', hint: 'Check the date and the close first, then the paragraphs.', cats: b.LAYOUTS, scenes: b.LAYOUT_SCENES }),
  K.itemTemplate(at('letter-conventions', 'c3', 'medium'), b.CLOSE_ITEMS),
  K.statementTemplate(at('memo-meeting-facts', 'c4', 'medium'), 'not correct', [b.MEMO, b.MEETING]),
  K.statementTemplate(at('email-facts', 'c5', 'medium'), 'correct', [b.EMAIL]),
  K.statementTemplate(at('report-facts', 'c6', 'medium'), 'correct', [b.FORMAL_REPORT, b.INFORMAL_REPORT]),
  K.itemTemplate(at('writing-choices', 'c7', 'medium'), b.PROPOSAL_ITEMS),
  // complex
  K.orderTemplate(at('letter-order', 'c1', 'complex'), b.LETTER),
  K.matchTemplate(at('letter-match', 'c2', 'complex'), { lead: 'Match each kind of letter with a line from it.', heads: ['Kind of letter', 'Line'], hint: LETTER_HINT, cats: b.LETTERS, ex: b.LETTER_EX }),
  K.pairTemplate(at('layout-pair', 'c3', 'complex'), [b.LAYOUT]),
  K.trioTemplate(at('meeting-trio', 'c4', 'complex'), [b.MEETING, b.MEMO]),
  K.assertionTemplate(at('email-reason', 'c5', 'complex'), 'First judge each statement alone. Then ask whether one is the cause of the other.', b.EMAIL_CLAIMS),
  K.orderTemplate(at('report-order', 'c6', 'complex'), b.REPORT_ORDER),
  K.orderTemplate(at('writing-order', 'c7', 'complex'), b.WRITING),
];
