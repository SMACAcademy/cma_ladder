/**
 * M02 Planning and decision-making: question templates. All are one-mark, four-option MCQs drawn from
 * the banks in M02.banks.ts with the builders in M01.shared.ts; only this file is picked up by the
 * catalogue.
 */
import type { Template } from '../api';
import {
  APPROACH_SCENES, APPROACHES, CONDITION_SCENES, CONDITIONS, CONTROL_PREMISES, CONTROL_SCENES, DECISION_CLAIMS, DECISION_ROWS,
  DECISION_STEP_IDEAS, DECISION_STEP_SCENES, DECISION_STEPS, LIMIT_SCENES, LIMITS, NATURE_PREMISES, NATURE_SCENES, PLAN_CLAIMS,
  PLAN_FEATURE_SCENES, PLAN_FEATURES, PLAN_SCENES, PLAN_STEPS, PLAN_USE_ROWS, PLANS, RATIONAL_CASES, STEP_CASES, TECHNIQUE_SCENES, TECHNIQUES,
} from './M02.banks';
import { expectedProfitTemplate } from './M02.figures';
import { caseTemplate, claimTemplate, contrastTemplate, orderTemplate, pairTemplate, sceneTemplate, whichTemplate } from './M01.shared';

const topic = 'M02';

export const templates: Template[] = [
  // easy
  sceneTemplate({ topic, name: 'planning-feature', concept: 'c1', level: 'easy', ask: 'Which feature of planning does this show?', hint: 'Find the one point the scene stresses.', ideas: PLAN_FEATURES, scenes: PLAN_FEATURE_SCENES }),
  sceneTemplate({ topic, name: 'planning-approach', concept: 'c2', level: 'easy', ask: 'Which approach to planning is this?', hint: 'Where does the plan begin?', ideas: APPROACHES, scenes: APPROACH_SCENES }),
  sceneTemplate({ topic, name: 'plan-kind', concept: 'c3', level: 'easy', ask: 'Which kind of plan is this?', hint: 'Is it a result, a guide, a series of steps, an order, a set of figures or a one-time job?', ideas: PLANS, scenes: PLAN_SCENES }),
  sceneTemplate({ topic, name: 'premise-control', concept: 'c4', level: 'easy', ask: 'How is this item of the plan classed?', hint: 'How much power does the firm have over it?', ideas: CONTROL_PREMISES, scenes: CONTROL_SCENES }),
  contrastTemplate({ topic, name: 'decision-kind', concept: 'c5', level: 'easy', left: 'First', right: 'Second', hint: 'Take one decision at a time.', rows: DECISION_ROWS }),
  sceneTemplate({ topic, name: 'decision-condition', concept: 'c7', level: 'easy', ask: 'Under which condition is this decision made?', hint: 'What is known: the result, the chances, or neither?', ideas: CONDITIONS, scenes: CONDITION_SCENES }),
  // medium
  sceneTemplate({ topic, name: 'planning-limit', concept: 'c1', level: 'medium', ask: 'Which limitation of planning does this show?', hint: 'What exactly went wrong: money, time, people, skill, the estimate or the refusal to change?', ideas: LIMITS, scenes: LIMIT_SCENES }),
  orderTemplate({ topic, name: 'planning-order', concept: 'c2', level: 'medium', process: 'the usual process of planning', hint: 'Look outside, set aims, state assumptions, then deal with the alternatives.', steps: PLAN_STEPS }),
  contrastTemplate({ topic, name: 'standing-or-single', concept: 'c3', level: 'medium', left: 'First', right: 'Second', hint: 'Will the plan be used again?', rows: PLAN_USE_ROWS }),
  sceneTemplate({ topic, name: 'premise-nature', concept: 'c4', level: 'medium', ask: 'What kind of planning premise is this?', hint: 'Ask two questions: inside or outside the firm? Can it be measured?', ideas: NATURE_PREMISES, scenes: NATURE_SCENES }),
  orderTemplate({ topic, name: 'decision-order', concept: 'c6', level: 'medium', process: 'the usual process of decision-making', hint: 'The problem comes first and the follow-up last.', steps: DECISION_STEPS }),
  sceneTemplate({ topic, name: 'decision-step', concept: 'c6', level: 'medium', ask: 'Which step of decision-making is this?', hint: 'Has the choice been made yet?', ideas: DECISION_STEP_IDEAS, scenes: DECISION_STEP_SCENES }),
  sceneTemplate({ topic, name: 'decision-technique', concept: 'c7', level: 'medium', ask: 'Which technique fits this best?', hint: 'Look for the key fact: limited resources, waiting, a rival, a model, a project, chances or free ideas.', ideas: TECHNIQUES, scenes: TECHNIQUE_SCENES }),
  // complex
  claimTemplate({ topic, name: 'planning-claims', concept: 'c1', level: 'complex', about: 'planning', find: 'false', hint: 'Three are true. Look for the one that asks too much of a plan or limits it too far.', claims: PLAN_CLAIMS }),
  caseTemplate({ topic, name: 'planning-step-case', concept: 'c2', level: 'complex', hint: 'Go through the steps in order and stop at the first gap.', cases: STEP_CASES }),
  pairTemplate({ topic, name: 'plan-pair', concept: 'c3', level: 'complex', lead: 'Two plans are described. Name the kind of each.', hint: 'Name each one on its own first.', ideas: PLANS, scenes: PLAN_SCENES }),
  whichTemplate({ topic, name: 'which-premise', concept: 'c4', level: 'complex', ask: (x) => (x === 'Not a premise' ? 'Which of these lines in a plan is not a planning premise at all?' : `Which of these is an example of this kind of planning premise: ${x.toLowerCase()}?`), hint: 'For each option, ask who decides the thing assumed.', ideas: CONTROL_PREMISES, scenes: CONTROL_SCENES }),
  claimTemplate({ topic, name: 'decision-claims', concept: 'c5', level: 'complex', about: 'decisions', find: 'false', hint: 'Watch for two kinds of decision that have been swapped.', claims: DECISION_CLAIMS }),
  caseTemplate({ topic, name: 'rational-case', concept: 'c6', level: 'complex', hint: 'Which step is being taken, and with how much knowledge?', cases: RATIONAL_CASES }),
  expectedProfitTemplate,
  pairTemplate({ topic, name: 'technique-pair', concept: 'c7', level: 'complex', lead: 'Two problems need two different techniques.', hint: 'Find the key fact in each problem.', ideas: TECHNIQUES, scenes: TECHNIQUE_SCENES }),
] as Template[];
