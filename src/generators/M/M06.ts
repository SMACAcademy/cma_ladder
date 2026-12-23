/**
 * M06 Monitoring and control: question templates. All are one-mark, four-option MCQs drawn from the
 * banks in M06.banks.ts with the builders in M01.shared.ts; only this file is picked up by the
 * catalogue.
 */
import type { Template } from '../api';
import {
  CONTROL_CASES, CONTROL_CLAIMS, FOCUS_ROWS, MONITOR_CASES, MONITOR_CLAIMS, MONITOR_ROWS, MONITOR_STEPS, RULE_SCENES, RULES, STEP_SCENES,
  STEPS, TECHNIQUE_SCENES, TECHNIQUES, TIMING, TIMING_SCENES, TYPE_SCENES, TYPES,
} from './M06.banks';
import { deviationTemplate, exceptionTemplate, targetVolumeTemplate } from './M06.figures';
import { caseTemplate, claimTemplate, contrastTemplate, orderTemplate, pairTemplate, sceneTemplate, whichTemplate } from './M01.shared';

const topic = 'M06';

export const templates: Template[] = [
  // easy
  contrastTemplate({ topic, name: 'monitoring-or-evaluation', concept: 'c1', level: 'easy', left: 'First', right: 'Second', hint: 'Is it ongoing tracking, or a judgment at one point in time?', rows: MONITOR_ROWS }),
  sceneTemplate({ topic, name: 'monitoring-type', concept: 'c2', level: 'easy', ask: 'Which type of monitoring is this?', hint: 'What is being tracked: activities, changes, opinions, outside events, money, support services or rules?', ideas: TYPES, scenes: TYPE_SCENES }),
  sceneTemplate({ topic, name: 'control-step', concept: 'c3', level: 'easy', ask: 'Which step of the control process is this?', hint: 'Yardstick, count, gap or cure?', ideas: STEPS, scenes: STEP_SCENES }),
  sceneTemplate({ topic, name: 'control-timing', concept: 'c4', level: 'easy', ask: 'How is this classed?', hint: 'Does the check come before, during or after the work, or is there no check at all?', ideas: TIMING, scenes: TIMING_SCENES }),
  contrastTemplate({ topic, name: 'critical-or-exception', concept: 'c5', level: 'easy', left: 'First', right: 'Second', hint: 'Is it about where to look, or about how large a gap must be?', rows: FOCUS_ROWS }),
  sceneTemplate({ topic, name: 'control-technique', concept: 'c7', level: 'easy', ask: 'Which technique of control is this?', hint: 'Look at the tool: planned figures, accounts, a cost and volume study, a data system or an outside review.', ideas: TECHNIQUES, scenes: TECHNIQUE_SCENES }),
  // medium
  claimTemplate({ topic, name: 'monitoring-claims', concept: 'c1', level: 'medium', about: 'monitoring', find: 'true', hint: 'Monitoring runs along with the work and leads to action.', claims: MONITOR_CLAIMS }),
  orderTemplate({ topic, name: 'monitoring-order', concept: 'c2', level: 'medium', process: 'the usual process of monitoring', hint: 'Facts are gathered, kept, studied, passed on and then acted upon.', steps: MONITOR_STEPS }),
  deviationTemplate,
  whichTemplate({ topic, name: 'which-timing', concept: 'c4', level: 'medium', ask: (x) => (x === 'Planning, not control' ? 'Which of these is planning and not control?' : `Which of these is an example of ${x.charAt(0).toLowerCase()}${x.slice(1)}?`), hint: 'For each option, ask when the check is made.', ideas: TIMING, scenes: TIMING_SCENES }),
  sceneTemplate({ topic, name: 'control-principle', concept: 'c6', level: 'medium', ask: 'Which principle of good control does this follow?', hint: 'What makes the control good here: cost, foresight, change, clarity, fairness, responsibility or correction?', ideas: RULES, scenes: RULE_SCENES }),
  // complex
  caseTemplate({ topic, name: 'monitoring-case', concept: 'c2', level: 'complex', hint: 'List what is already being done and look for the gap.', cases: MONITOR_CASES }),
  caseTemplate({ topic, name: 'control-case', concept: 'c3', level: 'complex', hint: 'Go through the four steps: standard, measure, compare, correct.', cases: CONTROL_CASES }),
  pairTemplate({ topic, name: 'timing-pair', concept: 'c4', level: 'complex', lead: 'Two actions of managers are described. Class each one.', hint: 'Place each action before, during or after the work, or outside control.', ideas: TIMING, scenes: TIMING_SCENES }),
  exceptionTemplate,
  claimTemplate({ topic, name: 'control-claims', concept: 'c6', level: 'complex', about: 'control', find: 'false', hint: 'Remember why control exists: to help reach goals.', claims: CONTROL_CLAIMS }),
  pairTemplate({ topic, name: 'principle-pair', concept: 'c6', level: 'complex', lead: 'Two controls follow two different principles. Name them.', hint: 'Find what makes each control good.', ideas: RULES, scenes: RULE_SCENES }),
  pairTemplate({ topic, name: 'technique-pair', concept: 'c7', level: 'complex', lead: 'Two managers use two different techniques of control. Name them.', hint: 'Look at the tool each one uses.', ideas: TECHNIQUES, scenes: TECHNIQUE_SCENES }),
  targetVolumeTemplate,
] as Template[];
