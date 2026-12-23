/**
 * M01 Introduction to management; stewardship and agency theory: question templates. All are one-mark,
 * four-option MCQs. The banks are in M01.banks.ts; the builders shared by the management topics are in
 * M01.shared.ts; only this file is picked up by the catalogue.
 */
import type { Template } from '../api';
import {
  AGENCY_CLAIMS, COST_CLAIMS, COST_SCENES, COSTS, FEATURE_SCENES, FEATURES, FUNCTION_SCENES, FUNCTIONS, GOVERNANCE_CASES, LEVEL_CLAIMS,
  LEVEL_SCENES, LEVELS, NATURE_CLAIMS, PROBLEM_SCENES, PROBLEMS, PROFESSION, PROFESSION_SCENES, REMEDIES, REMEDY_SCENES, SCIENCE_ART,
  SCIENCE_ART_SCENES, SCIENCE_CLAIMS, STEWARD_CLAIMS, THEORY_ROWS,
  VIEW_SCENES, VIEWS,
} from './M01.banks';
import { agencyCostTemplate, agencyRolesTemplate } from './M01.figures';
import { caseTemplate, claimTemplate, contrastTemplate, matchTemplate, pairTemplate, sceneTemplate, whichTemplate } from './M01.shared';

const topic = 'M01';

export const templates: Template[] = [
  // easy
  sceneTemplate({ topic, name: 'management-feature', concept: 'c1', level: 'easy', ask: 'Which feature of management does this show?', hint: 'Find the one thing the scene keeps pointing at.', ideas: FEATURES, scenes: FEATURE_SCENES }),
  sceneTemplate({ topic, name: 'management-function', concept: 'c3', level: 'easy', ask: 'Which function of management is this?', hint: 'Is the work about the future, the structure, the posts, the people’s effort or the results?', ideas: FUNCTIONS, scenes: FUNCTION_SCENES }),
  sceneTemplate({ topic, name: 'management-level', concept: 'c3', level: 'easy', ask: 'Where does this person stand?', hint: 'Look at who is directed: the whole company, a department, workers or nobody.', ideas: LEVELS, scenes: LEVEL_SCENES }),
  claimTemplate({ topic, name: 'steward-claims', concept: 'c4', level: 'easy', about: 'stewardship theory', find: 'true', hint: 'A steward can be trusted to work for the owners.', claims: STEWARD_CLAIMS }),
  agencyRolesTemplate,
  sceneTemplate({ topic, name: 'agency-cost-type', concept: 'c6', level: 'easy', ask: 'How is this classed in agency theory?', hint: 'Ask who bears it, and whether a clash of interest causes it.', ideas: COSTS, scenes: COST_SCENES }),
  // medium
  claimTemplate({ topic, name: 'nature-not-correct', concept: 'c1', level: 'medium', about: 'management', find: 'false', hint: 'Three of the four are true. Test each one against a school and a company.', claims: NATURE_CLAIMS }),
  sceneTemplate({ topic, name: 'science-or-art', concept: 'c2', level: 'medium', ask: 'Which side of management, and which mark of it, does this show?', hint: 'Science is organised knowledge; art is skill in using it.', ideas: SCIENCE_ART, scenes: SCIENCE_ART_SCENES }),
  sceneTemplate({ topic, name: 'profession-test', concept: 'c2', level: 'medium', ask: 'Which mark of a profession does this show?', hint: 'Is it about knowledge, teaching, members, behaviour or service?', ideas: PROFESSION, scenes: PROFESSION_SCENES }),
  claimTemplate({ topic, name: 'level-claims', concept: 'c3', level: 'medium', about: 'the functions, levels and scope of management', find: 'true', hint: 'Policy sits at the top, daily direction at the first line.', claims: LEVEL_CLAIMS }),
  sceneTemplate({ topic, name: 'agency-problem-type', concept: 'c5', level: 'medium', ask: 'Which idea in agency theory does this show best?', hint: 'Name the two sides first, then what separates them.', ideas: PROBLEMS, scenes: PROBLEM_SCENES }),
  agencyCostTemplate,
  sceneTemplate({ topic, name: 'agency-remedy', concept: 'c6', level: 'medium', ask: 'Which way of reducing the agency problem is this?', hint: 'Does it watch, reward, inform or threaten the manager?', ideas: REMEDIES, scenes: REMEDY_SCENES }),
  contrastTemplate({ topic, name: 'theory-contrast', concept: 'c7', level: 'medium', left: 'Stewardship', right: 'Agency', hint: 'A steward is trusted; an agent is watched.', rows: THEORY_ROWS }),
  sceneTemplate({ topic, name: 'which-view', concept: 'c7', level: 'medium', ask: 'Which theory does this remark fit?', hint: 'Listen for trust or for checks.', ideas: VIEWS, scenes: VIEW_SCENES }),
  // complex
  pairTemplate({ topic, name: 'function-pair', concept: 'c3', level: 'complex', lead: 'Two things happen in one week. Each shows a function of management.', hint: 'Name each one on its own first.', ideas: FUNCTIONS, scenes: FUNCTION_SCENES }),
  matchTemplate({ topic, name: 'science-art-match', concept: 'c2', level: 'complex', ask: 'Which mark of management as a science or an art is matched with its own meaning?', hint: 'Check each meaning against its own label.', ideas: SCIENCE_ART }),
  claimTemplate({ topic, name: 'science-claims', concept: 'c2', level: 'complex', about: 'management as a science, an art and a profession', find: 'false', hint: 'Science is knowing, art is doing, and a profession needs more than both.', claims: SCIENCE_CLAIMS }),
  caseTemplate({ topic, name: 'governance-case', concept: 'c4', level: 'complex', hint: 'Decide first whether the manager is seen as a steward or as an agent.', cases: GOVERNANCE_CASES }),
  whichTemplate({ topic, name: 'which-agency-problem', concept: 'c5', level: 'complex', ask: (x) => `Which of these is the best example of this idea in agency theory: ${x}?`, hint: 'Check who loses and who gains in each option.', ideas: PROBLEMS, scenes: PROBLEM_SCENES }),
  claimTemplate({ topic, name: 'agency-claims', concept: 'c5', level: 'complex', about: 'agency theory', find: 'false', hint: 'Keep the roles of principal and agent clear.', claims: AGENCY_CLAIMS }),
  pairTemplate({ topic, name: 'agency-cost-pair', concept: 'c6', level: 'complex', lead: 'Two items are being classified under agency theory.', hint: 'Ask of each: who bears it, and why?', ideas: COSTS, scenes: COST_SCENES }),
  claimTemplate({ topic, name: 'agency-cost-claims', concept: 'c6', level: 'complex', about: 'agency costs', find: 'true', hint: 'There are three parts, and each has its own bearer.', claims: COST_CLAIMS }),
  whichTemplate({ topic, name: 'which-remedy', concept: 'c6', level: 'complex', ask: (x) => `Which of these is the best example of this remedy for the agency problem: ${x}?`, hint: 'Look at what changes for the manager.', ideas: REMEDIES, scenes: REMEDY_SCENES }),
] as Template[];
