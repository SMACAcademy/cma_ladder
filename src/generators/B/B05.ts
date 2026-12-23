/**
 * B05 Legal aspects, graphics and references. Every template is a four-option MCQ. The builders are in
 * B01.kit.ts and the banks in B05.bank.ts; only this file is read by the catalogue.
 */
import type { Difficulty } from '@/content/types';
import type { Template } from '../api';
import * as K from './B01.kit';
import * as b from './B05.bank';

const at = (name: string, concept: string, difficulty: Difficulty): K.Head => ({ topic: 'B05', name, concept, difficulty });

const CHART_HINT = 'Movement over time, comparison, shares of a whole, exact figures, steps or posts?';
const ROLE_HINT = 'Whose data is it? Who decides the purpose? Who only carries out instructions? Who inquires?';
const REASON_HINT = 'First judge each statement alone. Then ask whether one is the cause of the other.';

export const templates: Template[] = [
  // easy
  K.itemTemplate(at('defamation-basics', 'c1', 'easy'), b.DEFAMATION_ITEMS),
  K.itemTemplate(at('copyright-basics', 'c2', 'easy'), b.COPYRIGHT_ITEMS),
  K.sceneTemplate(at('data-role', 'c3', 'easy'), { ask: 'Answer by the scheme of the Digital Personal Data Protection Act, 2023.', hint: ROLE_HINT, cats: b.ROLES, scenes: b.ROLE_SCENES }),
  K.sceneTemplate(at('document-kind', 'c4', 'easy'), { ask: 'Which kind of business document is this?', hint: 'Does it warn, bind to secrecy, report money, fix terms, record decisions or persuade?', cats: b.PAPERS, scenes: b.PAPER_SCENES }),
  K.sceneTemplate(at('chart-choice', 'c5', 'easy'), { ask: 'Which graphic fits best?', hint: CHART_HINT, cats: b.CHARTS, scenes: b.CHART_SCENES }),
  K.sceneTemplate(at('source-term', 'c6', 'easy'), { ask: 'What is this called?', hint: 'In the text or at the end? Exact words or new words? Is the source named?', cats: b.SOURCES, scenes: b.SOURCE_SCENES }),
  // medium
  K.statementTemplate(at('defamation-facts', 'c1', 'medium'), 'correct', [b.DEFAMATION]),
  K.statementTemplate(at('copyright-facts', 'c2', 'medium'), 'not correct', [b.COPYRIGHT]),
  K.statementTemplate(at('privacy-facts', 'c3', 'medium'), 'correct', [b.PRIVACY, b.CONFIDENCE]),
  K.itemTemplate(at('legal-care', 'c4', 'medium'), b.CARE_ITEMS),
  K.reverseTemplate(at('chart-use', 'c5', 'medium'), { ask: (l) => `Which of these is best shown by ${l}?`, slip: (l) => `Picked what is best shown by ${l}.`, hint: CHART_HINT, cats: b.CHARTS, ex: b.CHART_EX }),
  K.statementTemplate(at('chart-facts', 'c5', 'medium'), 'not correct', [b.GRAPHICS]),
  K.statementTemplate(at('source-facts', 'c6', 'medium'), 'correct', [b.REFERENCING]),
  // complex
  K.pairTemplate(at('defamation-pair', 'c1', 'complex'), [b.DEFAMATION]),
  K.assertionTemplate(at('copyright-reason', 'c2', 'complex'), REASON_HINT, b.COPYRIGHT_CLAIMS),
  K.matchTemplate(at('data-match', 'c3', 'complex'), { lead: 'Match each role under the Digital Personal Data Protection Act, 2023 with an example.', heads: ['Role', 'Example'], hint: ROLE_HINT, cats: b.ROLES, ex: b.ROLE_EX }),
  K.trioTemplate(at('privacy-trio', 'c3', 'complex'), [b.PRIVACY, b.CONFIDENCE]),
  K.assertionTemplate(at('care-reason', 'c4', 'complex'), REASON_HINT, b.CARE_CLAIMS),
  K.matchTemplate(at('chart-match', 'c5', 'complex'), { lead: 'Match each graphic with what it shows best.', heads: ['Graphic', 'What is to be shown'], hint: CHART_HINT, cats: b.CHARTS, ex: b.CHART_EX }),
  K.pairTemplate(at('source-pair', 'c6', 'complex'), [b.REFERENCING]),
];
