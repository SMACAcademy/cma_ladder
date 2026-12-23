/**
 * M05 Communication, coordination and collaboration: question templates. All are one-mark,
 * four-option MCQs drawn from the banks in M05.banks.ts with the builders in M01.shared.ts.
 */
import type { Template } from '../api';
import {
  AXIS_CASES, BARRIER_SCENES, BARRIERS, CHANNEL_CASES, CHANNEL_ROWS, COOP_ROWS, COORDINATION_CASES, COORDINATION_CLAIMS, DIRECTION_SCENES,
  DIRECTIONS, ELEMENT_SCENES, ELEMENTS, FACTOR_CLAIMS, FACTOR_SCENES, FACTORS, MODE_CASES, MODE_SCENES, MODES, PRINCIPLE_SCENES, PRINCIPLES,
  REMEDIES, REMEDY_SCENES, SERVES, SERVES_SCENES,
} from './M05.banks';
import { caseTemplate, claimTemplate, contrastTemplate, pairTemplate, sceneTemplate, whichTemplate } from './M01.shared';

const topic = 'M05';

export const templates: Template[] = [
  // easy
  sceneTemplate({ topic, name: 'communication-element', concept: 'c1', level: 'easy', ask: 'Which element of the communication process does this show?', hint: 'Is it about wording, carrying, understanding, replying or disturbance?', ideas: ELEMENTS, scenes: ELEMENT_SCENES }),
  sceneTemplate({ topic, name: 'direction-of-flow', concept: 'c2', level: 'easy', ask: 'Which kind of communication is this?', hint: 'Compare the ranks of the sender and the receiver, and ask whether the message is official.', ideas: DIRECTIONS, scenes: DIRECTION_SCENES }),
  sceneTemplate({ topic, name: 'barrier', concept: 'c3', level: 'easy', ask: 'Which barrier to communication does this show?', hint: 'Does the fault lie in the sender, the receiver, the words, feelings, amount, body language or time?', ideas: BARRIERS, scenes: BARRIER_SCENES }),
  contrastTemplate({ topic, name: 'coordination-or-cooperation', concept: 'c4', level: 'easy', left: 'First', right: 'Second', hint: 'Is it goodwill, or planned joining up of work?', rows: COOP_ROWS }),
  sceneTemplate({ topic, name: 'coordination-principle', concept: 'c5', level: 'easy', ask: 'Which principle of coordination does this follow?', hint: 'Find the point stressed: timing, duration, meeting in person, effect on others, information or goals.', ideas: PRINCIPLES, scenes: PRINCIPLE_SCENES }),
  sceneTemplate({ topic, name: 'collaboration-mode', concept: 'c7', level: 'easy', ask: 'Which mode of collaboration is this?', hint: 'Who may join, and who decides?', ideas: MODES, scenes: MODE_SCENES }),
  // medium
  sceneTemplate({ topic, name: 'function-served', concept: 'c1', level: 'medium', ask: 'Which function of management does this communication serve most directly?', hint: 'Is the message about goals, posts, people to be hired or trained, spirit or results?', ideas: SERVES, scenes: SERVES_SCENES }),
  contrastTemplate({ topic, name: 'formal-or-informal-channel', concept: 'c2', level: 'medium', left: 'First', right: 'Second', hint: 'Does the message follow the official lines?', rows: CHANNEL_ROWS }),
  sceneTemplate({ topic, name: 'barrier-remedy', concept: 'c3', level: 'medium', ask: 'Which remedy deals with this problem most directly?', hint: 'Name the barrier first and then its cure.', ideas: REMEDIES, scenes: REMEDY_SCENES }),
  claimTemplate({ topic, name: 'coordination-claims', concept: 'c4', level: 'medium', about: 'coordination', find: 'true', hint: 'Coordination is conscious, continuous and part of every function.', claims: COORDINATION_CLAIMS }),
  sceneTemplate({ topic, name: 'success-factor', concept: 'c6', level: 'medium', ask: 'Which factor behind successful collaboration does this show?', hint: 'What exactly is bringing people together here?', ideas: FACTORS, scenes: FACTOR_SCENES }),
  caseTemplate({ topic, name: 'openness-and-governance', concept: 'c7', level: 'medium', hint: 'Open or closed: who may join? Hierarchical or flat: who decides?', cases: AXIS_CASES }),
  whichTemplate({ topic, name: 'which-mode', concept: 'c7', level: 'medium', ask: (x) => `Which of these is an example of this mode of collaboration: ${x.toLowerCase()}?`, hint: 'For each option, ask who may join and who decides.', ideas: MODES, scenes: MODE_SCENES }),
  // complex
  caseTemplate({ topic, name: 'channel-case', concept: 'c2', level: 'complex', hint: 'What must the message achieve, and for whom?', cases: CHANNEL_CASES }),
  pairTemplate({ topic, name: 'barrier-pair', concept: 'c3', level: 'complex', lead: 'Two failures of communication are described. Name the barrier in each.', hint: 'Name each one on its own first.', ideas: BARRIERS, scenes: BARRIER_SCENES }),
  caseTemplate({ topic, name: 'coordination-case', concept: 'c4', level: 'complex', hint: 'Ask what failed to fit together, and when.', cases: COORDINATION_CASES }),
  whichTemplate({ topic, name: 'which-coordination-principle', concept: 'c5', level: 'complex', ask: (x) => `Which of these follows this principle of coordination: ${x.toLowerCase()}?`, hint: 'Name the principle in each option.', ideas: PRINCIPLES, scenes: PRINCIPLE_SCENES }),
  claimTemplate({ topic, name: 'collaboration-claims', concept: 'c6', level: 'complex', about: 'collaboration in teams', find: 'false', hint: 'Think of what builds trust and what wears it down.', claims: FACTOR_CLAIMS }),
  pairTemplate({ topic, name: 'factor-pair', concept: 'c6', level: 'complex', lead: 'Two teams work well for two different reasons. Name the factor in each.', hint: 'Find what brings people together in each case.', ideas: FACTORS, scenes: FACTOR_SCENES }),
  caseTemplate({ topic, name: 'mode-case', concept: 'c7', level: 'complex', hint: 'Settle two points: who should join and who should decide.', cases: MODE_CASES }),
] as Template[];
