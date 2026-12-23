/**
 * B04 Internet, social media and intercultural communication. Every template is a four-option MCQ. The
 * builders are in B01.kit.ts and the banks in B04.bank.ts; only this file is read by the catalogue.
 */
import type { Difficulty } from '@/content/types';
import type { Template } from '../api';
import * as K from './B01.kit';
import * as b from './B04.bank';

const at = (name: string, concept: string, difficulty: Difficulty): K.Head => ({ topic: 'B04', name, concept, difficulty });

const TOOL_HINT = 'Is it text or voice or picture? Live or read later? Storing, selling or answering?';
const STAGE_HINT = 'Does the person see the difference, reject it, play it down, respect it, adjust to it or belong to both?';

export const templates: Template[] = [
  // easy
  K.sceneTemplate(at('online-tool', 'c1', 'easy'), { ask: 'Which internet-based tool is in use?', hint: TOOL_HINT, cats: b.TOOLS, scenes: b.TOOL_SCENES }),
  K.itemTemplate(at('channel-need', 'c2', 'easy'), b.CHANNEL_ITEMS),
  K.itemTemplate(at('etiquette', 'c3', 'easy'), b.ETIQUETTE_ITEMS),
  K.itemTemplate(at('social-steps', 'c4', 'easy'), b.SOCIAL_ITEMS),
  K.sceneTemplate(at('culture-term', 'c5', 'easy'), { ask: 'Which term describes this?', hint: 'Is the meaning hidden or stated? Or is it about how a person judges a culture?', cats: b.CULTURE, scenes: b.CULTURE_SCENES }),
  K.nextTemplate(at('stage-next', 'c6', 'easy'), b.STAGE_ORDER),
  // medium
  K.reverseTemplate(at('tool-example', 'c1', 'medium'), { ask: (l) => `Which of these is an example of the use of ${l}?`, hint: TOOL_HINT, cats: b.TOOLS, ex: b.TOOL_EX }),
  K.statementTemplate(at('channel-facts', 'c2', 'medium'), 'correct', [b.CHANNEL]),
  K.statementTemplate(at('etiquette-facts', 'c3', 'medium'), 'not correct', [b.NETIQUETTE, b.MANNERS]),
  K.statementTemplate(at('social-facts', 'c4', 'medium'), 'correct', [b.SOCIAL]),
  K.statementTemplate(at('context-facts', 'c5', 'medium'), 'correct', [b.HIGH, b.LOW]),
  K.itemTemplate(at('culture-practice', 'c5', 'medium'), b.PRACTICE_ITEMS),
  K.sceneTemplate(at('stage-scene', 'c6', 'medium'), { ask: 'Which stage of intercultural sensitivity is this?', hint: STAGE_HINT, cats: b.STAGES, scenes: b.STAGE_SCENES }),
  // complex
  K.matchTemplate(at('tool-match', 'c1', 'complex'), { lead: 'Match each internet-based tool with its use.', heads: ['Tool', 'Use'], hint: TOOL_HINT, cats: b.TOOLS, ex: b.TOOL_EX }),
  K.pairTemplate(at('online-pair', 'c1', 'complex'), [b.ONLINE]),
  K.trioTemplate(at('channel-trio', 'c2', 'complex'), [b.CHANNEL]),
  K.pairTemplate(at('etiquette-pair', 'c3', 'complex'), [b.NETIQUETTE, b.MANNERS]),
  K.assertionTemplate(at('social-reason', 'c4', 'complex'), 'First judge each statement alone. Then ask whether one is the cause of the other.', b.SOCIAL_CLAIMS),
  K.pairTemplate(at('context-pair', 'c5', 'complex'), [b.HIGH, b.LOW]),
  K.orderTemplate(at('stage-order', 'c6', 'complex'), b.STAGE_ORDER),
  K.matchTemplate(at('stage-match', 'c6', 'complex'), { lead: 'Match each stage of intercultural sensitivity with what a person at that stage might say.', heads: ['Stage', 'Remark'], hint: STAGE_HINT, cats: b.STAGES, ex: b.STAGE_EX }),
];
