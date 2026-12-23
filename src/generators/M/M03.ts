/**
 * M03 Organising: structure, authority and delegation: question templates. All are one-mark,
 * four-option MCQs drawn from the banks in M03.banks.ts with the builders in M01.shared.ts; only this
 * file is picked up by the catalogue.
 */
import type { Template } from '../api';
import {
  ARA, ARA_CLAIMS, ARA_SCENES, BARRIER_SCENES, BARRIERS, BREACH_SCENES, COMMITTEE_ROWS, DECENTRAL_CLAIMS, DELEGATION_CASES, DELEGATION_ROWS,
  DELEGATION_SCENES, DELEGATION_STEPS, FOREMAN_SCENES, FOREMEN, FORM_CLAIMS, FORM_SCENES, FORMAL_ROWS, FORMS, INFORMAL_CLAIMS, ORG_STEP_SCENES,
  ORG_STEPS, PRINCIPLE_SCENES, PRINCIPLES, SPAN_CLAIMS, SPREAD, SPREAD_SCENES, STAFF_KINDS, STAFF_SCENES,
} from './M03.banks';
import { graicunasTemplate, spanManagersTemplate } from './M03.figures';
import { caseTemplate, claimTemplate, contrastTemplate, pairTemplate, sceneTemplate, whichTemplate } from './M01.shared';

const topic = 'M03';

export const templates: Template[] = [
  // easy
  sceneTemplate({ topic, name: 'organising-step', concept: 'c1', level: 'easy', ask: 'Which step of organising is this?', hint: 'Is work being listed, grouped, linked, checked or empowered?', ideas: ORG_STEPS, scenes: ORG_STEP_SCENES }),
  sceneTemplate({ topic, name: 'principle-followed', concept: 'c1', level: 'easy', ask: 'Which principle of organising is being followed?', hint: 'Is it about one boss, the chain, the kind of work, power against duty, numbers or the goal?', ideas: PRINCIPLES, scenes: PRINCIPLE_SCENES }),
  contrastTemplate({ topic, name: 'formal-or-informal', concept: 'c2', level: 'easy', left: 'First', right: 'Second', hint: 'Did management create it on purpose?', rows: FORMAL_ROWS }),
  sceneTemplate({ topic, name: 'organisation-form', concept: 'c3', level: 'easy', ask: 'Which form of organisation is this?', hint: 'Who may give orders, and do experts only advise?', ideas: FORMS, scenes: FORM_SCENES }),
  sceneTemplate({ topic, name: 'authority-terms', concept: 'c4', level: 'easy', ask: 'Which term fits this best?', hint: 'Is it a right, a duty, answering for results, or personal sway?', ideas: ARA, scenes: ARA_SCENES }),
  sceneTemplate({ topic, name: 'delegation-step', concept: 'c5', level: 'easy', ask: 'Which step of delegation is this?', hint: 'Result, task, power or answering?', ideas: DELEGATION_STEPS, scenes: DELEGATION_SCENES }),
  // medium
  sceneTemplate({ topic, name: 'principle-broken', concept: 'c1', level: 'medium', ask: 'Which principle of organising is being broken?', hint: 'Say what has gone wrong in one short phrase.', ideas: PRINCIPLES, scenes: BREACH_SCENES }),
  claimTemplate({ topic, name: 'informal-claims', concept: 'c2', level: 'medium', about: 'formal and informal organisation', find: 'true', hint: 'Formal is planned; informal grows from personal ties.', claims: INFORMAL_CLAIMS }),
  sceneTemplate({ topic, name: 'staff-kind', concept: 'c3', level: 'medium', ask: 'Which kind of post or unit is this?', hint: 'Whom does it serve, and does it command?', ideas: STAFF_KINDS, scenes: STAFF_SCENES }),
  sceneTemplate({ topic, name: 'functional-foreman', concept: 'c3', level: 'medium', ask: 'Which of the eight specialists in Taylor’s functional plan does this work?', hint: 'Four plan the work in the planning room; four guide it on the shop floor.', ideas: FOREMEN, scenes: FOREMAN_SCENES }),
  contrastTemplate({ topic, name: 'committee-kind', concept: 'c3', level: 'medium', left: 'First', right: 'Second', hint: 'Look at how long it lasts, whether it decides, or whether it is part of the structure.', rows: COMMITTEE_ROWS }),
  sceneTemplate({ topic, name: 'delegation-barrier', concept: 'c5', level: 'medium', ask: 'What is stopping delegation here?', hint: 'First decide whether the block lies with the manager or the subordinate.', ideas: BARRIERS, scenes: BARRIER_SCENES }),
  sceneTemplate({ topic, name: 'spread-of-authority', concept: 'c6', level: 'medium', ask: 'What does this describe?', hint: 'Ask where the right to decide lies, not where the offices are.', ideas: SPREAD, scenes: SPREAD_SCENES }),
  contrastTemplate({ topic, name: 'delegation-or-decentralisation', concept: 'c6', level: 'medium', left: 'Delegation', right: 'Decentralisation', hint: 'One is between two people; the other covers the whole firm.', rows: DELEGATION_ROWS }),
  spanManagersTemplate,
  // complex
  whichTemplate({ topic, name: 'which-principle', concept: 'c1', level: 'complex', ask: (x) => `Which of these breaks the principle of ${x.charAt(0).toLowerCase()}${x.slice(1)}?`, hint: 'For each option, name the principle that is broken.', ideas: PRINCIPLES, scenes: BREACH_SCENES }),
  claimTemplate({ topic, name: 'form-claims', concept: 'c3', level: 'complex', about: 'forms of organisation', find: 'false', hint: 'Ask how many bosses a worker has in each form.', claims: FORM_CLAIMS }),
  pairTemplate({ topic, name: 'form-pair', concept: 'c3', level: 'complex', lead: 'Two structures are described. Name the form of each.', hint: 'Name each one on its own first.', ideas: FORMS, scenes: FORM_SCENES }),
  claimTemplate({ topic, name: 'authority-claims', concept: 'c4', level: 'complex', about: 'authority, responsibility and accountability', find: 'false', hint: 'Watch for two terms or two directions that have been swapped.', claims: ARA_CLAIMS }),
  caseTemplate({ topic, name: 'delegation-case', concept: 'c5', level: 'complex', hint: 'What passes to the subordinate, and what stays with the manager?', cases: DELEGATION_CASES }),
  claimTemplate({ topic, name: 'decentralisation-claims', concept: 'c6', level: 'complex', about: 'decentralisation', find: 'false', hint: 'Think of the gains and of the costs.', claims: DECENTRAL_CLAIMS }),
  claimTemplate({ topic, name: 'span-claims', concept: 'c7', level: 'complex', about: 'the span of management', find: 'false', hint: 'Picture a tall structure and a flat one.', claims: SPAN_CLAIMS }),
  graicunasTemplate,
] as Template[];
