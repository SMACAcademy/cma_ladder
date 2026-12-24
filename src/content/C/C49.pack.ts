/**
 * C49 Responsibility centres and reports: the topic pack. What responsibility accounting is, kinds of
 * centre, controllable cost, the flexed report of a cost centre, reports for each level, segment
 * statements, and how managers respond. Return on investment and residual income belong to C46.
 */
import { formatRupees as r } from '@/engine/math/money';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from './costing.helpers';

const T = 'C49';

const concepts: Concept[] = [
  { id: 'c1', title: 'Accounting by the person in charge', oneLiner: 'Plans and results are reported for each centre to the manager who has authority over it.', links: ['c2', 'c3'] },
  { id: 'c2', title: 'Four kinds of centre', oneLiner: 'Cost or revenue, then both, then capital as well: the manager decides on more at each step.', links: ['c1', 'c6'] },
  { id: 'c3', title: 'Controllable and uncontrollable cost', oneLiner: 'Ask: by whom, and within what time? A cost goes to the person whose decision caused it.', links: ['c1', 'c4'] },
  { id: 'c4', title: 'The report of a cost centre', oneLiner: 'Allowance for the actual output less actual cost, line by line, for controllable costs.', links: ['c3', 'c5'] },
  { id: 'c5', title: 'Reports that climb the levels', oneLiner: 'The total of one report is a line in the next. Detail falls and the period grows on the way up.', links: ['c4', 'c1'] },
  { id: 'c6', title: 'Judging the manager and the segment', oneLiner: 'Controllable contribution judges the manager. Segment margin judges the segment.', links: ['c2', 'c3'] },
  { id: 'c7', title: 'How managers respond', oneLiner: 'People do what the report rewards. Charge cost to its cause, and watch more than one figure.', links: ['c5', 'c6'] },
];

// ---------------------------------------------------------------- the worked example

/** Sona Lamps: the assembly foreman’s report for June, 10,000 lamps planned and 11,000 made. */
export const SONA = {
  plan: 10_000,
  made: 11_000,
  lines: [
    { name: 'Material', budget: 500_000, variable: true, actual: 538_000 },
    { name: 'Wages', budget: 200_000, variable: true, actual: 231_000 },
    { name: 'Stores and power', budget: 50_000, variable: true, actual: 57_000 },
    { name: 'Repairs (fixed)', budget: 30_000, variable: false, actual: 26_000 },
  ],
  others: [
    { name: 'Paint shop', flexed: 420_000, actual: 438_000 },
    { name: 'Testing shop', flexed: 160_000, actual: 158_000 },
    { name: 'Works office', flexed: 90_000, actual: 94_000 },
  ],
};
const add = (xs: readonly number[]) => xs.reduce((a, b) => a + b, 0);
export const flexed = SONA.lines.map((l) => (l.variable ? (l.budget * SONA.made) / SONA.plan : l.budget));
export const SHOP = { budget: add(SONA.lines.map((l) => l.budget)), flexed: add(flexed), actual: add(SONA.lines.map((l) => l.actual)) };
export const WORKS = { flexed: SHOP.flexed + add(SONA.others.map((o) => o.flexed)), actual: SHOP.actual + add(SONA.others.map((o) => o.actual)) };
const n = (x: number) => r(x).replace('₹ ', '');
/** A variance: '12,000 F' or '11,000 A'. */
const v = (x: number) => `${n(Math.abs(x))} ${x > 0 ? 'F' : 'A'}`;

const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c4',
    difficulty: 'medium',
    text: 'A trainee compares the assembly shop’s actual cost of ₹ 8,52,000 with the original budget of ₹ 7,80,000, and reports ₹ 72,000 adverse. Why is this unfair to the foreman?',
    hints: ['How many lamps was the ₹ 7,80,000 meant for?'],
    working: 'The original budget is for 10,000 lamps. For the 11,000 made, the allowance is ₹ 8,55,000, and ₹ 8,55,000 − ₹ 8,52,000 = ₹ 3,000 favourable.',
    explanation: 'It blames the foreman for making 1,000 lamps more. Those lamps needed material, wages and power.',
    choices: [
      ['It leaves out the profit on the 1,000 extra lamps', 'Looked for revenue in a cost centre.', 'The foreman does not sell lamps. The point is the cost allowed for them.', 'key'],
      ['It includes the cost of repairs, which is fixed', 'Took fixed cost as uncontrollable.', 'The foreman orders the repairs, so they belong in the report.'],
      'It allows nothing for the 1,000 extra lamps',
      ['It should have used the actual cost for 10,000 lamps', 'Wanted to change the actual cost.', 'The money was spent. It is the allowance that has to follow output.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'medium',
    text: 'Head office thinks of closing the Nagpur branch because of its loss of ₹ 20,000. The branch’s own costs would all end, and head office cost would not change. What would happen to the profit of the firm?',
    hints: ['What does the branch bring in before the share of head office cost?'],
    working: 'The branch adds its segment margin of ₹ 1,80,000. The ₹ 2,00,000 of head office cost would go on without it.',
    explanation: 'It would fall by ₹ 1,80,000, the segment margin that the firm would lose.',
    choices: [
      ['It would rise by ₹ 20,000', 'Took the loss shown as the saving.', 'The loss is there only because of the share of head office cost, which would not end.', 'key'],
      ['It would rise by ₹ 2,00,000', 'Counted the head office share as saved.', 'Other branches would have to bear it.'],
      ['It would fall by ₹ 2,80,000', 'Took the controllable contribution.', 'The cost of the branch building would end too.'],
      'It would fall by ₹ 1,80,000',
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**Whose cost is it?**',
      'Sona Lamps spent ₹ 40,000 more than planned in June. Knowing which **lamp** cost more does not help much. To put things right, the firm must know which **person** can act.',
      '',
      '**Responsibility accounting** reports plans and results by the person in charge. It is also called activity accounting or profitability accounting. It rests on a few conditions:',
      '- The firm is split into **responsibility centres** that follow the organisation chart.',
      '- Each manager has **authority** over what the report covers. Nobody answers for the decisions of others.',
      '- Managers help to set the budgets that they must meet.',
      '- Reports come in time, and compare plan with result.',
      '',
      'Authority passes **down** from the top. Reports pass **up**.',
    ].join('\n'),
  },
  {
    type: 'table',
    table: {
      caption: 'Four kinds of responsibility centre (the investment centre has the widest powers)',
      head: ['Centre', 'The manager decides on', 'Judged by', 'Example'],
      rows: [
        ['Cost', 'Costs', 'Controllable cost against a flexed budget', 'Paint shop, payroll office'],
        ['Revenue', 'Sales and selling expenses', 'Revenue and selling expenses against budget', 'Sales region'],
        ['Profit', 'Sales and costs', 'Revenue less controllable cost', 'Branch shop'],
        ['Investment', 'Sales, costs and capital', 'Profit set against capital employed', 'Company in a group'],
      ],
    },
  },
  {
    type: 'example',
    title: 'Worked example: the report of the assembly foreman',
    md: [
      `Sona Lamps planned ${SONA.plan.toLocaleString('en-IN')} lamps for June and made ${SONA.made.toLocaleString('en-IN')}. The foreman controls the four costs in the table. Variable costs are allowed for the lamps **made**: material ₹ 5,00,000 × 11,000 ÷ 10,000 = ₹ 5,50,000. Repairs are fixed, so their allowance stays at ₹ 30,000.`,
      '',
      `The shop spent ${r(SHOP.actual)} against an allowance of ${r(SHOP.flexed)}: ${r(SHOP.flexed - SHOP.actual)} favourable. That is not the whole story. Wages were ₹ 11,000 over. Repairs were ₹ 4,000 under, and the foreman should be asked whether some were put off.`,
      '',
      'The depreciation of the machines and the salary of the foreman are not in the total. Others decide on them. They may be shown below the line, for information.',
    ].join('\n'),
    table: {
      caption: 'Assembly shop, June: controllable costs (F = favourable, A = adverse)',
      head: ['Cost', 'Budget, 10,000 lamps (₹)', 'Allowance, 11,000 lamps (₹)', 'Actual (₹)', 'Variance (₹)'],
      rows: [
        ...SONA.lines.map((l, i) => [l.name, n(l.budget), n(flexed[i] as number), n(l.actual), v((flexed[i] as number) - l.actual)]),
        ['Total', n(SHOP.budget), n(SHOP.flexed), n(SHOP.actual), v(SHOP.flexed - SHOP.actual)],
      ],
    },
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'table',
    table: {
      caption: 'The next level: report to the works manager, June',
      head: ['Controllable cost', 'Allowance (₹)', 'Actual (₹)', 'Variance (₹)'],
      rows: [
        ['Assembly shop', n(SHOP.flexed), n(SHOP.actual), v(SHOP.flexed - SHOP.actual)],
        ...SONA.others.map((o) => [o.name, n(o.flexed), n(o.actual), v(o.flexed - o.actual)]),
        ['Total', n(WORKS.flexed), n(WORKS.actual), v(WORKS.flexed - WORKS.actual)],
      ],
    },
  },
  {
    type: 'text',
    md: [
      '**How reports climb**',
      `The foreman’s total has become **one line** in the report to the works manager. The works manager adds the costs of the works office, and sees at once that the paint shop needs a visit. In the report to the managing director, the whole works is a single line: ${r(WORKS.actual - WORKS.flexed)} adverse.`,
      '',
      'On the way up, detail falls and the period grows. A foreman may need hours and kilograms every day. The board needs a page a month, with the exceptions.',
      '',
      '**The manager and the segment**',
      'A branch in Nagpur has sales of ₹ 10,00,000 and variable cost of ₹ 6,00,000, so its **contribution** is ₹ 4,00,000. Then come three steps:',
      '- Less local staff and advertising, ₹ 1,20,000: **controllable contribution** ₹ 2,80,000. This judges the **manager**.',
      '- Less the building, which head office chose, ₹ 1,00,000: **segment margin** ₹ 1,80,000. This judges the **branch**.',
      '- Less a share of head office cost, ₹ 2,00,000: a loss of ₹ 20,000. This judges nobody. It changes with the basis of sharing.',
    ].join('\n'),
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'why',
    md: [
      '**Why can a good report lead to bad decisions?**',
      'Because people do what the report rewards. A cutting shop that works faster looks good, even if its rough edges cost the sewing shop three times as much. A manager judged on this year’s profit alone may stop training and put off repairs.',
      '',
      'Three rules help. **Charge extra cost to the centre that caused it**: overtime for a rush order goes to sales, not to the shop that worked late. **Charge services at a rate set beforehand**, so that a service department keeps its own overspending. And **watch quality, delivery and safety** beside cost and profit.',
      '',
      'When the act that is best for the centre is also best for the firm, we speak of **goal congruence**.',
    ].join('\n'),
  },
];

// ---------------------------------------------------------------- cards

const card = cardMaker(T);

const cards = [
  card('c1', 'Responsibility accounting', 'A system that plans, measures and reports cost and revenue by the manager who has authority over them.', 'The paint shop’s costs go to the head of the paint shop.', 'Mixing it up with product costing, which asks what was made.'),
  card('c1', 'Conditions for responsibility accounting', 'Clear centres that follow the organisation chart, authority to match, agreed budgets and timely reports.', 'A branch manager who may not hire staff cannot answer for staff cost.', 'Giving responsibility without authority.'),
  card('c2', 'Cost centre and revenue centre', 'One answers for cost only. The other answers for sales, with little cost beside selling expenses.', 'Payroll office; a sales region that gets goods at a fixed price.', 'Calling every sales team a profit centre.'),
  card('c2', 'Profit centre and investment centre', 'Both answer for revenue and cost. Only the second also decides on the capital used.', 'A shop in a building chosen by head office; a company in a group.', 'Judging a profit centre by a return on assets that its manager did not choose.'),
  card('c3', 'Controllable cost', 'A cost that a given manager can influence strongly within a given time.', 'Rent: not by a foreman this month, but by the board over some years.', 'Treating controllable as another word for variable.'),
  card('c3', 'A cost of the department that its head cannot control', 'It belongs to the department alone, but somebody higher decides on it.', 'The salary of the foreman; depreciation of the shop’s machines.', 'Adding it to the total by which the head is judged.'),
  card('c3', 'Material cost with two managers', 'Price and quality belong to the buyer, and quantity used to the foreman.', 'Waste due to poor cloth goes to the purchase office.', 'Charging a price rise to the shop that used the material.'),
  card('c4', 'Flexed budget in a responsibility report', 'The allowance for the actual output: variable cost × actual ÷ planned output, plus fixed cost as it was.', '₹ 5,00,000 for 10,000 lamps is ₹ 5,50,000 for 11,000.', 'Comparing actual cost with the budget for another output.'),
  card('c4', 'What makes a responsibility report useful?', 'It is addressed to the person who can act, comes in time, is easy to read and compares plan with result.', 'Hours and kilograms beside rupees for a foreman.', 'Correct figures that come two months late.'),
  card('c5', 'How reports fit together', 'The total of each foreman’s report is one line in the report to the works manager, and so on upwards.', 'Assembly, paint, testing and the works office make up the works.', 'Leaving out the higher manager’s own costs.'),
  card('c5', 'Management by exception', 'Showing mainly the results that are far from plan, so that attention goes where it is needed.', 'Three of forty shops are named on one page.', 'Sending every line of every shop to the board.'),
  card('c6', 'Controllable contribution', 'Contribution less the fixed cost that the manager of the segment controls.', '₹ 4,00,000 − ₹ 1,20,000 = ₹ 2,80,000.', 'Judging the manager on net profit after a share of head office cost.'),
  card('c6', 'Segment margin', 'Controllable contribution less fixed cost that belongs to the segment but is decided by others.', '₹ 2,80,000 − ₹ 1,00,000 = ₹ 1,80,000.', 'Taking off a share of common cost as well.'),
  card('c7', 'Goal congruence', 'What is best for the manager’s own result is also best for the firm.', 'A price for repairs that stops needless calls but not useful ones.', 'Thinking that each centre at its best always gives the firm its best.'),
  card('c7', 'Charge for a service department', 'Fixed cost by capacity asked for, variable cost by use, both at budgeted rates.', '500 of 1,130 hours kept ready, and ₹ 170 for each hour used.', 'Passing on the actual cost, with any waste in it.'),
];

// ---------------------------------------------------------------- hand-written questions

const written: WrittenQuestion[] = [
  {
    conceptId: 'c2',
    difficulty: 'medium',
    text: 'The head of a printing division has cut costs and raised profit for three years. In the same time the division has sold machines that stood idle, on the head’s own decision, and needs less capital. Which kind of centre is it, and why?',
    hints: ['Who decided to sell the machines?'],
    working: 'The head decides on prices and costs, and also on machines. Selling idle machines is a decision on investment.',
    explanation: 'An investment centre, since the head decides on the machines as well as on profit.',
    choices: [
      ['A profit centre, since profit has risen for three years', 'Looked at the result and not at the power to decide.', 'The head of a profit centre could not have sold the machines.', 'key'],
      ['A cost centre, since costs have been cut', 'Took one act for the whole task.', 'The head also answers for sales and capital.'],
      ['A revenue centre, since machines have been sold', 'Took the sale of machines for sales of the business.', 'Revenue here means the sale of printing.'],
      'An investment centre, since the head decides on machines too',
    ],
  },
  {
    conceptId: 'c3',
    difficulty: 'complex',
    text: 'The head of a hostel kitchen decides on menus, portions and helpers. Food used in the year cost ₹ 12,00,000. Of this, ₹ 1,50,000 arose because the central purchase office paid more than the standard prices. Wages of helpers were ₹ 5,00,000, the pay of the head was ₹ 4,00,000 and the rent ₹ 3,00,000. What cost should the head answer for?',
    hints: ['Who sets the prices, the pay and the rent?'],
    working: 'Food at standard prices: ₹ 12,00,000 − ₹ 1,50,000 = ₹ 10,50,000. With helpers: ₹ 10,50,000 + ₹ 5,00,000 = ₹ 15,50,000.',
    explanation: '₹ 15,50,000: food at standard prices, and the helpers. Prices, the head’s own pay and the rent are decided elsewhere.',
    choices: [
      ['₹ 19,50,000', 'Included the pay of the head.', 'It belongs to the kitchen, but somebody higher decides on it.', 'key'],
      '₹ 15,50,000',
      ['₹ 17,00,000', 'Charged the kitchen with the prices paid.', 'The head controls how much food is used, not what a kilogram costs.'],
      ['₹ 10,50,000', 'Left out the helpers.', 'The head decides how many helpers work in the kitchen.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'medium',
    text: 'A works manager wants to receive every line of each foreman’s weekly report, “to be on the safe side”. There are 14 foremen. What is the best advice?',
    hints: ['What will the works manager do with 14 long reports a week?'],
    working: 'The works manager acts through the foremen. One total for each shop and notes on large differences show where to ask. The detail is there if it is needed.',
    explanation: 'One line for each shop, with the detail on request for the shops that are far from budget.',
    choices: [
      'Take one line for each shop, and ask for detail where the difference is large',
      ['Take every line, since more facts always lead to better decisions', 'Confused facts with useful information.', 'What matters would be lost among hundreds of lines.', 'key'],
      ['Take only the total for the whole works', 'Went too far the other way.', 'A single total hides a bad shop behind good ones.'],
      ['Take no reports, since the foremen see their own', 'Forgot the works manager’s own responsibility.', 'The works manager answers for all fourteen shops.'],
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'complex',
    text: 'A canteen serves three departments. Its actual cost is shared by the number of meals each took. Department P took the same number of meals in May as in April, but its charge rose by 30%. What is the most likely cause, and the best cure?',
    hints: ['What else can change a share of actual cost?'],
    working: 'With actual cost shared by actual use, P’s charge rises if the canteen spends more or if the others eat less. P controls neither.',
    explanation: 'The canteen spent more, or the others took fewer meals. A price for each meal, set beforehand, would stop this.',
    choices: [
      ['P wasted meals; it should be warned', 'Blamed the user for a cost that others caused.', 'P took the same number of meals as before.', 'key'],
      ['Food prices rose by 30%; nothing can be done', 'Named one cause out of several and gave up.', 'Even if prices rose, a set price would leave the difference with the canteen, which buys the food.'],
      'Others’ meals or the canteen’s cost changed; charge a set price for a meal',
      ['The basis is wrong; share the cost equally', 'Dropped the link with use.', 'An equal share would ignore how many meals each took.'],
    ],
  },
  {
    conceptId: 'c1',
    difficulty: 'easy',
    text: 'A firm tells the head of its stores to answer for the value of stock. But the purchase office decides when and how much to buy, and never asks the stores. Which condition of responsibility accounting is missing?',
    hints: ['Can the head of the stores change the figure?'],
    working: 'The value of stock depends on buying. The head of the stores has no say in it.',
    explanation: 'Authority to match the responsibility.',
    choices: [
      ['A budget for the value of stock', 'Looked for a figure and not for the power to act.', 'A budget would not help a person who cannot influence the stock.', 'key'],
      ['A report on the stock every week', 'Asked for more reports.', 'The head of the stores could read them but not act on them.'],
      ['A separate centre for each kind of goods', 'Asked for more centres.', 'The trouble is that the wrong person answers, not that there are too few centres.'],
      'Authority over the matter for which one has to answer',
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

// ---------------------------------------------------------------- ladder

const ladder = [
  lessonLevel(T, 1, 'Lesson: whose cost is it?'),
  cardsLevel(T, 2, 'Cards: centres, control and reports'),
  questionLevel(T, 3, 'recognition', 'Know the ideas', 10, 0.8, {
    templateIds: ['C49.true-of-responsibility-accounting', 'C49.tf-responsibility-accounting', 'C49.who-answers-for-the-cost', 'C49.pick-the-manager'],
    handwrittenIds: hwIds(T, 5),
  }),
  questionLevel(T, 4, 'practice', 'First figures', 10, 0.7, {
    templateIds: ['C49.controllable-cost-in-total', 'C49.cost-against-the-allowance', 'C49.controllable-contribution-of-a-branch'],
  }),
  questionLevel(T, 5, 'guided', 'Reports with a flexed budget', 8, 0.7, {
    templateIds: ['C49.controllable-variance-of-a-foreman', 'C49.variance-missing-from-a-report', 'C49.manager-who-did-best', 'C49.effect-of-a-local-campaign'],
  }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Managers and their measures', 10, 0.7, {
    templateIds: ['C49.pick-the-manager', 'C49.how-to-judge-a-manager', 'C49.true-of-controllable-cost', 'C49.which-level-gets-the-report', 'C49.how-managers-respond'],
    handwrittenIds: hwIds(T, 1, 3),
  }),
  questionLevel(T, 7, 'medium', 'Figures for centres and segments', 10, 0.7, {
    templateIds: ['C49.controllable-variance-of-a-foreman', 'C49.variance-missing-from-a-report', 'C49.manager-who-did-best', 'C49.effect-of-a-local-campaign'],
  }),
  questionLevel(T, 8, 'complex', 'Harder questions', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 2, 4) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 180 }),
];

const glossary = [
  { term: 'Responsibility centre', definition: 'A part of an organisation with one manager who answers for its results.' },
  { term: 'Cost centre', definition: 'A centre whose manager answers for cost only.' },
  { term: 'Revenue centre', definition: 'A centre whose manager answers for sales, but not for the cost of the goods sold.' },
  { term: 'Profit centre', definition: 'A centre whose manager answers for both revenue and cost.' },
  { term: 'Investment centre', definition: 'A centre whose manager answers for profit and for the capital used to earn it.' },
  { term: 'Controllable cost', definition: 'A cost that a given manager can influence strongly within a given time.' },
  { term: 'Responsibility report', definition: 'A report that compares plan and result for the items under one manager’s control.' },
  { term: 'Flexed budget', definition: 'A budget worked out again for the output that was in fact reached.' },
  { term: 'Controllable contribution', definition: 'Contribution less the fixed cost controlled by the manager of the segment.' },
  { term: 'Segment margin', definition: 'Contribution less all fixed cost that belongs to the segment, before any share of common cost.' },
  { term: 'Goal congruence', definition: 'A state in which the aims of managers and the aims of the firm point the same way.' },
  { term: 'Management by exception', definition: 'Giving attention mainly to results that are far from plan.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P12',
    unitId: 'P12-M9',
    unitTitle: 'Responsibility accounting',
    title: 'Responsibility centres and reports',
    summary:
      'Responsibility accounting and its conditions, cost, revenue, profit and investment centres, controllable cost, the report of a cost centre against a flexed budget, reports for each level of management, controllable contribution and segment margin, and how managers respond.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
