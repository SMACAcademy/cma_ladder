/**
 * M06 Monitoring and control: the topic pack. Monitoring and how it differs from evaluation, its types
 * and steps, the control process, the timing of control, critical points and exceptions, principles of
 * good control and the main techniques.
 */
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Card, Concept, Difficulty, LessonBlock, McqQuestion, OptionId } from '../types';

const T = 'M06';

const concept = (id: string, title: string, oneLiner: string, ...links: string[]): Concept => ({ id, title, oneLiner, links });

let cardNo = 0;
function card(conceptId: string, front: string, back: string, example: string, usualMistake: string): Card {
  cardNo += 1;
  return { id: `${T}.card.${String(cardNo).padStart(2, '0')}`, conceptId, front, back, example, usualMistake };
}

const IDS: readonly OptionId[] = ['a', 'b', 'c', 'd'];
type Slip = readonly [text: string, mistake: string, why: string];

/** A four-option question. `slips` are in option order with the answer put in at `answer`; the first slip is the key mistake. */
function mcq(id: string, conceptId: string, difficulty: Difficulty, text: string, answer: OptionId, correct: string, slips: readonly [Slip, Slip, Slip], hint: string, explanation: string): McqQuestion {
  const at = IDS.indexOf(answer);
  const places = IDS.filter((x) => x !== answer);
  const texts = slips.map((s) => s[0]);
  return {
    id,
    templateId: id.startsWith('lesson') ? 'lesson' : 'hw',
    topicId: T,
    conceptId,
    kind: 'mcq',
    difficulty,
    marks: 1,
    prompt: { text },
    conventions: [],
    hints: [hint],
    working: [{ title: 'Reasoning', text: explanation }],
    explanation,
    options: [...texts.slice(0, at), correct, ...texts.slice(at)].map((t, i) => ({ id: IDS[i] as OptionId, text: t })),
    answer,
    errors: slips.map(([, mistake, why], i) => ({ value: places[i] as OptionId, mistake, why, ...(i === 0 ? { key: true as const } : {}) })),
  };
}
const hw = (n: number) => `hw:${T}:${String(n).padStart(2, '0')}`;

const TITLE = 'Monitoring and control';
const SUMMARY =
  'How managers know whether plans are working and put things right: tracking progress, the four steps of control, checks before, during and after the work, attention to key points and exceptions, and the tools of control.';
const LEVEL_TITLES = ['Lesson: the bus company', 'Cards: tracking and correcting', 'Spot the idea', 'First practice', 'Steps, gaps and principles', 'Harder cases'] as const;

// ---------------------------------------------------------------- concepts

const concepts: Concept[] = [
  concept('c1', 'Monitoring and evaluation', 'Monitoring tracks work all through; evaluation judges it at certain points.', 'c2'),
  concept('c2', 'Types and steps of monitoring', 'Track activities, changes, opinions, outside events, money, support or rules; then use what you find.', 'c1', 'c3'),
  concept('c3', 'The control process', 'Set a standard, measure, compare and correct.', 'c5', 'c4'),
  concept('c4', 'Timing of control', 'Feedforward before the work, concurrent during it, feedback after it.', 'c3'),
  concept('c5', 'Critical points and exceptions', 'Watch the few vital points and act only on significant deviations.', 'c3', 'c6'),
  concept('c6', 'Principles of good control', 'Control should look ahead, be worth its cost, adjust, be clear and fair, and lead to action.', 'c3'),
  concept('c7', 'Techniques of control', 'Budgets, financial statements, break-even analysis, information systems and management audit.', 'c5'),
];

// ---------------------------------------------------------------- lesson

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**Are the buses on time?**',
      'Salma runs a bus company with 30 buses. The plan promises that a bus will not be more than five minutes late. How will Salma know whether the promise is kept?',
      '',
      'Staff note arrival times every day. This is **monitoring**: ongoing tracking, usually by the firm’s own people, of what is being done. After two years an outside expert studies whether the service has really improved life in the town. That is **evaluation**: a judgment made at a certain point.',
      '',
      'Salma can track many things: trips made (process), fewer cars on the road (results), what passengers say (beneficiary), fuel prices and road works (situation), spending (financial), depots and spare parts (administrative) and permits (compliance).',
    ].join('\n'),
  },
  {
    type: 'steps',
    title: 'Worked example: the four steps of control',
    steps: [
      { title: 'Set the standard', md: 'Diesel use should be 200 litres a day on Route 4, and up to 5% either way is acceptable.' },
      { title: 'Measure performance', md: 'The fuel log shows 230 litres a day.' },
      { title: 'Compare', md: 'The gap is 30 litres. As a percentage of the standard it is 30 ÷ 200 = 15%, which is beyond 5%.' },
      { title: 'Find the cause', md: 'Neither driving nor distance has changed. A fuel pipe is leaking.' },
      { title: 'Correct', md: 'The pipe is replaced. If the route had become longer, Salma would have revised the standard instead.' },
    ],
  },
  {
    type: 'table',
    table: {
      caption: 'Three moments of control at the bus company',
      head: ['Type', 'When', 'Example'],
      rows: [
        ['Feedforward', 'Before the work', 'Service each bus on a fixed date to prevent a breakdown'],
        ['Concurrent', 'During the work', 'The control room tells a driver to change route in a jam'],
        ['Feedback', 'After the work', 'Study last month’s delays to improve next month'],
      ],
    },
  },
  {
    type: 'why',
    md: [
      '**Why not check everything?**',
      'Thirty buses, twelve trips a day and twenty details for each trip make 7,200 facts a day. Nobody can act on so many. So Salma does two things. First, Salma picks the few points on which success depends, such as brakes and punctuality: this is **critical point control**. Second, Salma asks to be told only when a gap crosses the limit: this is **control by exception**. A gap is judged by its percentage, not by its size alone. ₹ 5,000 matters in a budget of ₹ 20,000 and hardly matters in one of ₹ 10,00,000.',
    ].join('\n'),
  },
  {
    type: 'text',
    md: [
      '**Good control and its tools**',
      'Good control looks ahead, costs less than it saves, bends when plans change, is easy to understand, uses fair standards, points to the person responsible and ends in action.',
      '',
      'Managers have several tools. **Budgetary control** compares actual figures with plans. **Financial statements** show profit and position. **Break-even analysis** shows the volume needed. A **management information system** turns data into useful facts. A **management audit** is an independent look at the managers themselves.',
      '',
      'Suppose a trip earns ₹ 3,000, costs ₹ 1,800 in fuel and wages, and the fixed cost is ₹ 6,00,000 a month. Each trip leaves ₹ 1,200, so 500 trips are needed to break even. To earn ₹ 1,20,000, Salma needs 100 trips more.',
    ].join('\n'),
  },
  {
    type: 'check',
    question: mcq('lesson:M06:01', 'c4', 'easy', 'Salma tests the brakes of every bus before it leaves the depot. Which type of control is this?', 'a', 'Feedforward control', [
      ['Concurrent control', 'Took a check before the trip for one during it.', 'The trip has not begun.'],
      ['Feedback control', 'Took a check before the trip for one after it.', 'No result is being studied.'],
      ['Control by exception', 'Mixed up timing and focus.', 'Every bus is checked, not only the unusual ones.'],
    ], 'Has the trip begun?', 'An input is checked before the work begins, so that trouble does not arise.'),
  },
];

// ---------------------------------------------------------------- cards

const cards: Card[] = [
  card('c1', 'What is monitoring?', 'Regular collection and use of information to follow the progress of work and guide decisions.', 'Logging bus arrivals every day.', 'Collecting facts that nobody uses.'),
  card('c1', 'Monitoring and evaluation', 'Monitoring: ongoing, usually internal, about activities and outputs. Evaluation: at certain points, often external, about outcomes and effects.', 'Counting saplings daily; judging farm income after three years.', 'Using the two words for the same thing.'),
  card('c1', 'Why monitor?', 'It finds problems early, saves resources, shows accountability, helps learning and improves decisions.', 'Waste seen in week one can stop in week two.', 'Waiting for the end to look at progress.'),
  card('c2', 'Process and results monitoring', 'Process: are the planned activities being done well? Results: what is changing because of them?', 'Classes held; adults who can now read.', 'Taking the number of classes held for a result.'),
  card('c2', 'Other types of monitoring', 'Beneficiary: views of those served. Situation: outside events. Financial: spending. Administrative: premises, transport, stock. Compliance: laws and contracts.', 'Following election news is situation monitoring.', 'Mixing up opinions of users and changes in their lives.'),
  card('c2', 'Steps of monitoring', 'Plan, collect, record, store, analyse, share and report, use.', 'Moving a meeting to the evening after seeing low attendance.', 'Stopping at a neat file.'),
  card('c3', 'Four steps of control', 'Set standards, measure performance, compare, correct.', 'Target 500, actual 460, gap 40, train the operators.', 'Correcting before the cause is known.'),
  card('c3', 'Corrective action', 'Remove the cause: better tools, training, clearer duties, motivation or a revised standard.', 'If machines are sold, the old target must change.', 'Always blaming the worker.'),
  card('c3', 'Positive deviation', 'A result far above the standard also calls for a look. The standard may be too low, or the method may be worth copying.', 'Everyone beats the target by 60%.', 'Studying only shortfalls.'),
  card('c4', 'Feedforward control', 'Checks inputs before the work so that trouble does not arise.', 'Servicing machines before they fail.', 'Calling every forecast a control; there must be a check.'),
  card('c4', 'Concurrent and feedback control', 'Concurrent: adjust while the work goes on. Feedback: study finished work to improve later work.', 'Turning a valve during boiling; reviewing last quarter’s complaints.', 'Thinking that feedback is useless because it comes late.'),
  card('c5', 'Critical point control', 'Choose the few key areas on which success depends and watch them closely.', 'Closest watch on the few costly items of stock.', 'Trying to control every detail.'),
  card('c5', 'Control by exception', 'Managers act only on significant deviations and leave normal results to others.', 'Report only gaps above 8%.', 'Judging a gap by its rupees and not by its percentage.'),
  card('c6', 'Economy and flexibility', 'A control should save more than it costs and should bend when plans change.', 'A check costing ₹ 5,00,000 to save ₹ 40,000 should go.', 'Keeping a check only because it is old.'),
  card('c6', 'Clear and fair control', 'Users must understand it, and standards must be open to checking.', 'Errors in every 100 bills, not “good attitude”.', 'Using standards that depend on personal feeling.'),
  card('c6', 'Control must lead to action', 'A gap must point to the post responsible and must be corrected.', 'Each deviation report ends with what was done.', 'Treating the report as the goal.'),
  card('c7', 'Budgets, accounts and break-even', 'Budgetary control compares actual with planned figures. Accounts show profit and position. Break-even analysis relates cost, volume and profit.', 'Fixed cost ₹ 6,00,000 ÷ ₹ 1,200 a trip = 500 trips.', 'Dividing fixed cost by the price and not by the contribution.'),
  card('c7', 'Information system and management audit', 'An information system turns data into facts for managers. A management audit is an independent review of the managers’ own performance.', 'An outside firm judges the policies set by the directors.', 'Taking a management audit for a check of the accounts.'),
];

// ---------------------------------------------------------------- hand-written questions

const handwritten: McqQuestion[] = [
  mcq(hw(1), 'c3', 'easy', 'A bakery wants each loaf to weigh 400 grams. A worker weighs a loaf and writes “385 grams” in a book. Which two steps of control have been done so far?', 'b', 'Setting the standard and measuring', [
    ['Measuring and correcting', 'Counted an action not taken.', 'Nothing has been put right yet.'],
    ['Comparing and correcting', 'Went ahead of the facts.', 'The figure has only been written down.'],
    ['Setting the standard and correcting', 'Left out the weighing.', 'The loaf was weighed, and nothing was corrected.'],
  ], 'Has anyone noted the gap or cured it?', 'The target of 400 grams is the standard, and weighing is measurement. Comparison and correction are still to come.'),
  mcq(hw(2), 'c5', 'medium', 'A hotel reports a cost only if it is more than 10% away from its budget. Laundry: budget ₹ 40,000, actual ₹ 46,000. Food: budget ₹ 8,00,000, actual ₹ 8,40,000. Which should be reported?', 'c', 'Laundry only', [
    ['Food only', 'Looked at the larger gap in rupees.', 'The food gap of ₹ 40,000 is only 5% of its budget.'],
    ['Both laundry and food', 'Reported every gap.', 'Food is within the limit of 10%.'],
    ['Neither laundry nor food', 'Missed the laundry gap.', 'The laundry gap of ₹ 6,000 is 15% of its budget.'],
  ], 'Turn each gap into a percentage of its own budget.', 'Laundry is 15% away and food only 5%, so laundry alone is an exception.'),
  mcq(hw(3), 'c1', 'medium', 'A charity logs meals served every day. After five years a university studies whether children in the area are healthier. Which statement is right?', 'a', 'The log is monitoring and the study is evaluation', [
    ['The log is evaluation and the study is monitoring', 'Swapped the two.', 'Daily tracking is monitoring.'],
    ['Both are monitoring', 'Missed the nature of the study.', 'The study is done once and looks at the final effect.'],
    ['Both are evaluation', 'Missed the nature of the log.', 'The log is a daily routine that follows outputs.'],
  ], 'Which one is ongoing?', 'The daily log follows outputs as they occur. The study judges the outcome at one point in time.'),
  mcq(hw(4), 'c6', 'medium', 'A store spends ₹ 90,000 a month on guards to stop thefts worth ₹ 8,000 a month. Which principle of control does this break most clearly?', 'd', 'Economy', [
    ['Flexibility', 'Looked for a change of plan.', 'Nothing is said about changed conditions.'],
    ['Easy to understand', 'Looked for confusion.', 'The purpose of the guards is plain.'],
    ['Fit with the structure', 'Looked for a gap in responsibility.', 'Nothing is said about who is responsible.'],
  ], 'Compare what the control costs with what it saves.', 'A control should be worth its cost, and this one costs far more than it saves.'),
  mcq(hw(5), 'c4', 'complex', 'A clinic (1) trains nurses before a new machine arrives, (2) watches a patient’s pulse and adjusts the drip during treatment, and (3) studies last year’s infections. How are these classed in order?', 'b', 'Feedforward, concurrent, feedback', [
    ['Feedback, concurrent, feedforward', 'Swapped the first and the last.', 'Training before the machine arrives looks forward; last year’s facts look back.'],
    ['Feedforward, feedback, concurrent', 'Swapped the last two.', 'The drip is adjusted during treatment.'],
    ['Concurrent, feedforward, feedback', 'Swapped the first two.', 'Training comes before the work, not during it.'],
  ], 'Before, during or after?', 'The first comes before the work, the second during it and the third after it.'),
  mcq(hw(6), 'c7', 'complex', 'A canteen sells a meal for ₹ 80. Its variable cost is ₹ 50 and the fixed cost is ₹ 90,000 a month. How many meals give a profit of ₹ 30,000 a month?', 'c', '4,000', [
    ['3,000', 'Stopped at the break-even point.', '3,000 meals only cover the fixed cost.'],
    ['1,500', 'Divided by the selling price.', 'Part of the price pays the variable cost.'],
    ['1,000', 'Left out the fixed cost.', '1,000 meals bring ₹ 30,000, which the fixed cost would swallow.'],
  ], 'What does each meal leave after its variable cost?', 'Each meal leaves ₹ 30. The total needed is ₹ 90,000 + ₹ 30,000 = ₹ 1,20,000, and ₹ 1,20,000 ÷ ₹ 30 = 4,000 meals.'),
];

// ---------------------------------------------------------------- glossary

const glossary = [
  { term: 'Monitoring', definition: 'Regular tracking of progress to guide decisions while work is going on.' },
  { term: 'Evaluation', definition: 'A judgment, made at a certain point, of what the work has achieved.' },
  { term: 'Standard', definition: 'The target or yardstick with which performance is compared.' },
  { term: 'Deviation', definition: 'The gap between actual performance and the standard.' },
  { term: 'Corrective action', definition: 'A step that removes the cause of a gap or revises a wrong standard.' },
  { term: 'Feedforward control', definition: 'Checking inputs before the work so that trouble does not arise.' },
  { term: 'Concurrent control', definition: 'Adjusting the work while it is going on.' },
  { term: 'Feedback control', definition: 'Studying finished work to improve later work.' },
  { term: 'Critical point', definition: 'A key area on which the success of the whole depends.' },
  { term: 'Control by exception', definition: 'Giving attention only to significant deviations from the plan.' },
  { term: 'Break-even point', definition: 'The volume at which total revenue equals total cost.' },
  { term: 'Management audit', definition: 'An independent review of how well the management performs.' },
];

// ---------------------------------------------------------------- ladder

const idsAt = (...levels: Difficulty[]) => handwritten.filter((q) => levels.includes(q.difficulty)).map((q) => q.id);

const ladder = [
  lessonLevel(T, 1, LEVEL_TITLES[0]),
  cardsLevel(T, 2, LEVEL_TITLES[1]),
  questionLevel(T, 3, 'recognition', LEVEL_TITLES[2], 10, 0.8, { kinds: ['mcq'], difficulty: ['easy'] }),
  questionLevel(T, 4, 'practice', LEVEL_TITLES[3], 8, 0.7, { kinds: ['mcq'], difficulty: ['easy', 'medium'], handwrittenIds: idsAt('easy') }),
  questionLevel(T, 5, 'guided', 'Guided practice', 6, 0.7, { kinds: ['mcq'], difficulty: ['medium'] }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', LEVEL_TITLES[4], 10, 0.7, { kinds: ['mcq'], difficulty: ['medium'], handwrittenIds: idsAt('medium') }),
  questionLevel(T, 7, 'complex', LEVEL_TITLES[5], 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: idsAt('complex') }),
  questionLevel(T, 8, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq'], difficulty: ['easy', 'medium', 'complex'] }),
  // The Foundation exam gives 50 questions an hour: 72 seconds each.
  questionLevel(T, 9, 'challenge', 'Challenge: exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 72 }),
];

export const pack = definePack({
  topic: { id: T, courseId: 'P04', unitId: 'P04-M5', unitTitle: 'Fundamentals of management', title: TITLE, summary: SUMMARY, theory: true },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
