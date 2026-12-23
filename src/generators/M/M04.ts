/**
 * M04 Staffing and leading; leadership and motivation: question templates. All are one-mark,
 * four-option MCQs drawn from the banks in M04.banks.ts with the builders in M01.shared.ts; only this
 * file is picked up by the catalogue.
 */
import type { Template } from '../api';
import {
  GRID, GRID_SCENES, HERZBERG_ROWS, LEADER_CASES, LIKERT, LIKERT_SCENES, MASLOW, MASLOW_SCENES, MCCLELLAND, MCCLELLAND_SCENES, NEED_CLAIMS,
  RECRUIT_CASES, SELECTION, SELECTION_SCENES, SOURCE_ROWS, STAFFING, STAFFING_CLAIMS, STAFFING_SCENES, STYLE_SCENES, STYLES, THEORIES,
  THEORY_SCENES, TRAINING, TRAINING_ROWS, TRAINING_SCENES, VIEW_SCENES, VIEWS, XY_ROWS,
} from './M04.banks';
import { equityPayTemplate, expectancyTemplate } from './M04.figures';
import { caseTemplate, claimTemplate, contrastTemplate, pairTemplate, sceneTemplate, whichTemplate } from './M01.shared';

const topic = 'M04';

export const templates: Template[] = [
  // easy
  sceneTemplate({ topic, name: 'staffing-step', concept: 'c1', level: 'easy', ask: 'Which part of staffing is this?', hint: 'Are people being counted, drawn in, chosen, taught, welcomed or matched with a job?', ideas: STAFFING, scenes: STAFFING_SCENES }),
  contrastTemplate({ topic, name: 'recruitment-source', concept: 'c2', level: 'easy', left: 'First', right: 'Second', hint: 'Was the person already on the staff?', rows: SOURCE_ROWS }),
  sceneTemplate({ topic, name: 'training-method', concept: 'c3', level: 'easy', ask: 'Which method of training is this?', hint: 'Who teaches, where, and what does the learner do?', ideas: TRAINING, scenes: TRAINING_SCENES }),
  sceneTemplate({ topic, name: 'leadership-style', concept: 'c4', level: 'easy', ask: 'Which style of leadership is this?', hint: 'Who takes the decisions?', ideas: STYLES, scenes: STYLE_SCENES }),
  sceneTemplate({ topic, name: 'maslow-level', concept: 'c6', level: 'easy', ask: 'Which level of need in Maslow’s theory is at work here?', hint: 'Body, protection, belonging, respect or full potential?', ideas: MASLOW, scenes: MASLOW_SCENES }),
  contrastTemplate({ topic, name: 'theory-x-or-y', concept: 'c7', level: 'easy', left: 'First', right: 'Second', hint: 'Which view trusts people?', rows: XY_ROWS }),
  // medium
  sceneTemplate({ topic, name: 'selection-step', concept: 'c2', level: 'medium', ask: 'Which step of selection is this?', hint: 'What is being found out, and at what stage?', ideas: SELECTION, scenes: SELECTION_SCENES }),
  contrastTemplate({ topic, name: 'on-or-off-the-job', concept: 'c3', level: 'medium', left: 'First', right: 'Second', hint: 'Does the learning happen in real work at the usual place?', rows: TRAINING_ROWS }),
  sceneTemplate({ topic, name: 'leadership-view', concept: 'c4', level: 'medium', ask: 'Which view of leadership is this?', hint: 'Is the stress on who leaders are, what they do, the situation, a scale of styles or service?', ideas: VIEWS, scenes: VIEW_SCENES }),
  sceneTemplate({ topic, name: 'grid-style', concept: 'c5', level: 'medium', ask: 'Which style on the Managerial Grid is this?', hint: 'The first number is concern for production; the second is concern for people.', ideas: GRID, scenes: GRID_SCENES }),
  sceneTemplate({ topic, name: 'likert-system', concept: 'c5', level: 'medium', ask: 'Which of Likert’s four systems is this?', hint: 'How much say do the staff have?', ideas: LIKERT, scenes: LIKERT_SCENES }),
  contrastTemplate({ topic, name: 'hygiene-or-motivator', concept: 'c6', level: 'medium', left: 'First', right: 'Second', hint: 'Is it in the work itself or around the work?', rows: HERZBERG_ROWS }),
  sceneTemplate({ topic, name: 'acquired-need', concept: 'c6', level: 'medium', ask: 'Which need drives this person most?', hint: 'Is it doing well, directing others, being close to others or being safe?', ideas: MCCLELLAND, scenes: MCCLELLAND_SCENES }),
  sceneTemplate({ topic, name: 'motivation-theory', concept: 'c7', level: 'medium', ask: 'Which theory explains this best?', hint: 'Look for the key idea: levels, two sets of factors, beliefs, comparison, expectation or acquired needs.', ideas: THEORIES, scenes: THEORY_SCENES }),
  equityPayTemplate,
  // complex
  claimTemplate({ topic, name: 'staffing-claims', concept: 'c1', level: 'complex', about: 'staffing', find: 'false', hint: 'Keep the jobs of recruitment, selection, training and induction apart.', claims: STAFFING_CLAIMS }),
  caseTemplate({ topic, name: 'recruitment-case', concept: 'c2', level: 'complex', hint: 'Weigh what each source or step can and cannot do.', cases: RECRUIT_CASES }),
  whichTemplate({ topic, name: 'which-training', concept: 'c3', level: 'complex', ask: (x) => `Which of these is an example of this method of training: ${x.charAt(0).toLowerCase()}${x.slice(1)}?`, hint: 'Name the method in each option.', ideas: TRAINING, scenes: TRAINING_SCENES }),
  caseTemplate({ topic, name: 'leadership-case', concept: 'c4', level: 'complex', hint: 'Look at the leader, the followers and the situation.', cases: LEADER_CASES }),
  pairTemplate({ topic, name: 'grid-pair', concept: 'c5', level: 'complex', lead: 'Two managers are described. Name the style of each on the Managerial Grid.', hint: 'Rate each one for production first and then for people.', ideas: GRID, scenes: GRID_SCENES }),
  claimTemplate({ topic, name: 'needs-claims', concept: 'c6', level: 'complex', about: 'theories of needs', find: 'false', hint: 'Match each idea with its own thinker and rule.', claims: NEED_CLAIMS }),
  pairTemplate({ topic, name: 'theory-pair', concept: 'c7', level: 'complex', lead: 'Two facts at work are explained by two different theories.', hint: 'Find the key idea in each fact.', ideas: THEORIES, scenes: THEORY_SCENES }),
  expectancyTemplate,
] as Template[];
