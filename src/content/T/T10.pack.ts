/**
 * T10 Production planning and control: the topic pack. What it does, how far it looks, its functions and papers, continuous
 * and intermittent production, six kinds of control, scheduling, progress with the Z chart, and an operations research study.
 */
import { loadOf, progressOf, zChart } from '@/engine/operations/planning';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';
import { lineChart } from './T02.drawing';

const T = 'T10';

const concepts: Concept[] = [
  { id: 'c1', title: 'What planning and control does', oneLiner: 'It turns orders into routes, dates and released work, and watches them.', links: ['c2', 'c3'] },
  { id: 'c2', title: 'How far a plan looks', oneLiner: 'Plants for decades, machines for years, stock for months, jobs for days.', links: ['c1', 'c6'] },
  { id: 'c3', title: 'From route to inspection', oneLiner: 'Route, schedule, dispatch, follow up, inspect.', links: ['c1', 'c7'] },
  { id: 'c4', title: 'Continuous or intermittent', oneLiner: 'One fixed path for many like units, or many paths for few of each.', links: ['c5'] },
  { id: 'c5', title: 'Six kinds of control', oneLiner: 'Block, flow, load, order, project, batch: the work decides which.', links: ['c4', 'c6'] },
  { id: 'c6', title: 'Good schedules', oneLiner: 'Small tasks, even loads, the same sequence, and the route first.', links: ['c3', 'c2'] },
  { id: 'c7', title: 'Is the order on time?', oneLiner: 'Compare plan and output from the start, and do it early.', links: ['c3', 'c6'] },
  { id: 'c8', title: 'When planning needs a model', oneLiner: 'Operations research: formulate, model, solve, validate, control, implement.', links: ['c2', 'c6'] },
];

// ---------------------------------------------------------------- the worked example: 600 stools

/** 600 stools in 20 days; after 8 days, 180 are ready. */
export const STOOLS = progressOf(600, 20, 8, 180);
/** The paint shop in the week of the order. */
export const PAINT = { orders: [{ units: 210, minutes: 6, setup: 60 }, { units: 150, minutes: 8, setup: 40 }, { units: 60, minutes: 5, setup: 20 }], hours: 40 };
export const PAINT_MINUTES = loadOf(PAINT.orders);

export const LAST = [10, 12, 11, 9, 8, 10, 12, 14, 13, 11, 10, 12];
export const NOW = [12, 12, 13, 9, 7, 11, 13, 14, 15, 12, 10, 13];
export const Z = zChart(LAST, NOW);
const zPicture = lineChart({
  x: { from: 0, to: 12, ticks: [[1, 'Jan'], [4, 'Apr'], [7, 'Jul'], [10, 'Oct'], [12, 'Dec']], title: 'Month' },
  y: { from: 0, to: 160, ticks: [[0, '0'], [40, '40'], [80, '80'], [120, '120'], [160, '160']], title: 'Output in hundreds' },
  curves: [
    { points: Z.map((r, i) => [i + 1, r.month] as const), name: { text: 'Month', at: [6.2, 20], anchor: 'middle' } },
    { points: Z.map((r, i) => [i + 1, r.cumulative] as const), thick: true, name: { text: 'Year so far', at: [7.2, 58] } },
    { points: Z.map((r, i) => [i + 1, r.moving] as const), dashed: true, name: { text: 'Last twelve months', at: [1, 146] } },
  ],
});

const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c3',
    difficulty: 'easy',
    text: 'On Monday at 7, the foreman gets the job cards for the stools and the slip for the timber. Which function is this?',
    hints: ['Is the work being planned, or set going?'],
    working: 'The papers that allow the work to begin are given out: dispatching.',
    explanation: 'Dispatching. Route and dates have been settled before. Now the orders are given that set the work going.',
    choices: [
      ['Scheduling', 'Took the start of the work for the planning of its start.', 'Scheduling has fixed the Monday some time ago.', 'key'],
      'Dispatching',
      ['Routing', 'Went back to the path.', 'Routing says where the stools go. It gives nobody the go-ahead.'],
      ['Follow-up', 'Took the first step for a check of progress.', 'Follow-up looks at work that is under way.'],
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'medium',
    text: 'After 14 of the 20 days, 400 of the 600 stools are ready. How many a day are needed now?',
    hints: ['How many are missing for the whole order, and how many days are left?'],
    working: '600 − 400 = 200. 20 − 14 = 6 days. 200 ÷ 6 = 33.3.',
    explanation: 'About 34 a day, for 6 days. The shop is only 20 stools behind the 420 that were due, but few days are left to make them up.',
    choices: [
      ['30, as in the plan', 'Kept to the old rate.', '6 × 30 = 180 stools, and 200 are missing.', 'key'],
      ['50, so that the 20 missing stools are made up at once', 'Put the whole gap into one day.', 'It can be spread over the 6 days that are left.'],
      '34, rounded up',
      ['10, as 200 stools are spread over 20 days', 'Divided by all days.', '14 of them have passed.'],
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**The nerves of a works**',
      'A hundred orders, thirty machines, eighty people. Who does what, where and when? **Production planning and control** answers this. It carries plans to the floor, and reports back what really happens.',
      '- **Planning** settles what to make, how much, by which route and by when.',
      '- **Control** compares plan and output, and acts while there is still time.',
      'The aim is profit: customers served in time, little half-finished stock, people and machines well used.',
      '',
      '**How far does a plan look?**',
      '- **Seven years or more:** plants, their places, whole product lines.',
      '- **Two to five years:** equipment, capacity, layout.',
      '- **Some months to a year:** stock, wage budgets, shifts. This is the main field of production planning.',
      '- **This week:** which order, on which machine, at what time.',
      'Between the plan for a year and that for a day stands the **master schedule**: which product is due in which week. From it follows the need for materials, and then the plan for the shop floor.',
    ].join('\n'),
  },
  {
    type: 'steps',
    title: 'An order for 600 stools on its way through the works',
    steps: [
      { title: 'Plan', md: 'What does the order need: timber, screws, paint, tools, people? Can the date be kept?' },
      { title: 'Route', md: 'Saw → drill → assemble → paint → pack. The **route sheet** names each operation and its work centre.' },
      { title: 'Schedule', md: 'Each operation gets a start and an end. First the hours are set against the capacity of each centre (**loading**).' },
      { title: 'Dispatch', md: 'Now the work is set going: **job cards**, slips for the material, tools. This is the step from planning to control.' },
      { title: 'Follow up', md: 'How many stools are ready, and how many should be? What holds the work up? Chasing late work is called **expediting**.' },
      { title: 'Inspect', md: 'Are the stools good? Check early: paint on a cracked seat is wasted.' },
    ],
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'table',
    table: {
      caption: 'Two worlds of production',
      head: ['Point', 'Continuous (cement, soap)', 'Intermittent (job shop, repairs)'],
      rows: [
        ['Goods', 'Few kinds, large numbers', 'Many kinds, small numbers'],
        ['Made', 'Mostly for stock, by forecast', 'Mostly to order'],
        ['Machines', 'Special, in line (product layout)', 'General, grouped by kind (process layout)'],
        ['Handling', 'Fixed path: belts, pipes', 'Varied path: trolleys, forklifts'],
        ['People', 'Watch over the process', 'Skilled at setting up and running many jobs'],
        ['Routing', 'Once, when the plant is laid out', 'For each order'],
        ['Control means', 'Supply of materials and a steady rate', 'Following each order through the shop'],
      ],
    },
  },
  {
    type: 'text',
    md: [
      '**Six kinds of control**',
      '- **Flow control:** the rate in and out of a plant with one path. Chemicals, oil, glass.',
      '- **Order control:** each order with its own route and dates. Job shops.',
      '- **Batch control:** one lot after another, by recipe. Much of the food industry.',
      '- **Load control:** the hours of a bottleneck machine come first.',
      '- **Block control:** lots that must not be mixed. Textiles, books, magazines.',
      '- **Special project control:** a small team close to one large work. Bridges, hospitals.',
      '',
      '**What makes a good schedule?**',
      '- **Task size:** small tasks of about equal length. A long job blocks all others.',
      '- **Even load:** no queue at one centre while another is idle.',
      '- **Same sequence:** jobs pass the centres in the same order, and like jobs share one set-up.',
      '- **Route first.** Without operations and machines, there are no times. But times and loads also help to choose the best route, so the two depend on each other.',
      '',
      '**When planning needs a model**',
      'What mix, which road, how many counters? **Operations research** answers such questions in six steps: **formulate** the problem, build a **model**, **solve** it, **validate** the model against facts, set **controls** in case the data change, and **implement** it with the people on the spot. It solves by a formula or graph (analytical), step by step (iterative) or by playing it through (simulation). It advises. Managers decide.',
      '- **Main tools:** linear programming for the best mix under limits, the transport method for the cheapest roads, queuing theory for waiting lines, inventory models for stock.',
      '- **Limits:** what cannot be put into figures is left out. Most models follow a single aim. And managers may distrust a result that nobody has explained to them.',
    ].join('\n'),
  },
  {
    type: 'example',
    title: 'Worked example: are the stools on time?',
    md: [
      '600 stools are planned evenly over 20 working days: 30 a day. After 8 days, 180 are ready.',
      '',
      `**1. What should be ready?** 8 × 30 = ${STOOLS.due} stools.`,
      `**2. How large is the gap?** ${STOOLS.due} − 180 = ${STOOLS.behind} stools. At 30 a day, that is ${STOOLS.daysBehind} days.`,
      `**3. What is needed now?** 600 − 180 = 420 stools in the 12 days left: **${STOOLS.rate} a day**.`,
      `**4. Can the paint shop do that?** 6 days × 35 = 210 stools a week. With two other orders, it has ${PAINT_MINUTES.toLocaleString('en-IN')} minutes of work, or ${PAINT_MINUTES / 60} hours. Its week has ${PAINT.hours} hours, so the load is ${(100 * PAINT_MINUTES) / 60 / PAINT.hours}%.`,
      '',
      `So 35 a day cannot be painted. The ${PAINT_MINUTES / 60 - PAINT.hours} hours too many have to go into overtime, to another week or to another shop. A rate is only a wish until the load has been checked.`,
    ].join('\n'),
    table: {
      caption: 'The paint shop next week',
      head: ['Order', 'Units', 'Minutes a unit', 'Set-up', 'Minutes in all'],
      rows: PAINT.orders.map((o, i) => [['Stools', 'Shelves', 'Trays'][i] as string, String(o.units), String(o.minutes), String(o.setup), loadOf([o]).toLocaleString('en-IN')]),
    },
  },
  {
    type: 'diagram',
    svg: zPicture,
    alt: `A Z chart for a year, output in hundreds. The lowest line shows each month, between 7 and 15. A line of the year so far climbs from 12 in January to ${Z[11]?.cumulative} in December. A dashed line of the last twelve months runs from ${Z[0]?.moving} to ${Z[11]?.moving}, where it meets the year so far. Together the three lines look like the letter Z.`,
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'why',
    md: [
      '**Why does the dashed line show the trend, and the monthly line does not?**',
      'Months go up and down with festivals and rain. The total of the **last twelve months** always holds each season once. When a month is added, the same month of last year goes out.',
      `- Before January, the total was 132. January brings 12 instead of last year’s 10: 132 + 12 − 10 = ${Z[0]?.moving}.`,
      '- The line rises only when a month is better than **the same month a year ago**.',
      '- A plan can be drawn beside the line of the year so far. The gap between the two shows how far the works is from its plan.',
    ].join('\n'),
  },
];

// ---------------------------------------------------------------- cards

const card = cardMaker(T);

const cards = [
  card('c1', 'Production planning and control', 'Settling what is made, how, where and when, and seeing to it that this happens.', 'The nerves of a works.', 'Taking it for purchasing or for sales.'),
  card('c1', 'Planning or control?', 'Planning comes before the work. Control compares the work with the plan and acts.', '30 a day planned, 22 made: find out why.', 'Controlling without a plan.'),
  card('c2', 'Long, middle and short range', 'Plants and product lines for seven years or more. Equipment and capacity for two to five. Stock and wage budgets up to a year.', 'New works – new presses – stock for the festival.', 'Deciding on a new hall for next month’s orders.'),
  card('c2', 'Master schedule', 'The plan that says which product is due in which week.', 'Week 14: 200 fans, 80 mixers.', 'Working out parts before it is there.'),
  card('c3', 'Five functions once the plan is made', 'Routing, scheduling, dispatching, follow-up, inspection.', 'Path, time, go-ahead, progress, quality.', 'Forgetting that dispatching starts the control.'),
  card('c3', 'Dispatching', 'Giving the orders that set the work going: job cards, material slips, tools.', 'Monday, 7 a.m.: papers for order 77.', 'Mixing it up with sending goods to the customer.'),
  card('c3', 'Expediting', 'Chasing work that is late, and removing what holds it up.', 'Fetching a missing die by car.', 'Only writing down that it is late.'),
  card('c3', 'Route sheet or job card?', 'The route sheet lists all operations and work centres. The job card goes with one operation, and labour is booked on it.', 'Saw, drill, assemble… – drill 600 seats: 9 hours.', 'Looking for the hours of labour on the route sheet.'),
  card('c4', 'Continuous production', 'Large numbers of like goods on one fixed path, with special machines, mostly for stock.', 'Cement, sugar, soap.', 'Writing a route for each unit.'),
  card('c4', 'Intermittent production', 'Many kinds in small numbers, on general machines and varied paths, mostly to order.', 'A repair shop.', 'Buying a conveyor for it.'),
  card('c5', 'Flow control or order control?', 'Flow control watches the rate of a plant with one path. Order control follows each order through a job shop.', 'Refinery – sign maker.', 'Following single litres in a refinery.'),
  card('c5', 'Block, load and batch control', 'Block: lots kept apart. Load: hours of a bottleneck. Batch: one lot by recipe after another.', 'Dye lots – the only press – kettles of sauce.', 'Taking block and batch for the same.'),
  card('c5', 'Special project control', 'A few people in close contact with one large piece of work.', 'A bridge.', 'Using the forms of a job shop.'),
  card('c6', 'Three principles of scheduling', 'Small and equal tasks, an even load, the same sequence of work centres.', 'A job of 60 hours becomes five of 12.', 'Filling the cheapest machine first.'),
  card('c6', 'Load of a work centre', 'Hours of work with set-ups ÷ hours of capacity.', '48 ÷ 40 hours = 120%.', 'Leaving out the set-ups.'),
  card('c7', 'Rate to catch up', 'Units still missing ÷ days left.', '420 ÷ 12 = 35 a day.', 'Dividing by all days of the plan.'),
  card('c7', 'Three lines of a Z chart', 'The month, the year so far, and the last twelve months.', 'In December, the last two lines meet.', 'Reading a falling total as a poor month compared with the month before.'),
  card('c8', 'Six steps of operations research', 'Formulate, model, solve, validate, set controls, implement.', 'Aim and limits first, training of the people last.', 'Starting with the formulas.'),
  card('c8', 'Limits of operations research', 'It leaves out what cannot be put into figures, mostly follows one aim, and needs trust between experts and managers.', 'The cheapest route, but the drivers refuse it.', 'Taking the result for the decision.'),
  card('c8', 'Three ways to solve a model', 'Analytical: formula or graph. Iterative: better plans step by step. Simulation: playing it through.', 'Order quantity – simplex – waiting line.', 'Using simulation where a formula fits.'),
];

// ---------------------------------------------------------------- hand-written questions

const written: WrittenQuestion[] = [
  {
    conceptId: 'c1',
    difficulty: 'easy',
    text: 'A works has clear daily plans, but nobody reports what was really made. What is missing?',
    hints: ['What must a plan be compared with?'],
    working: 'Control = plan + facts + comparison + action. Here the facts are missing.',
    explanation: 'The control. Without reports from the floor, nobody sees that an order falls behind, however good the plan is.',
    choices: [
      ['Nothing, as a clear plan leads to the right output by itself', 'Took the plan for the result.', 'Machines break and parts come late. Only a report shows it.', 'key'],
      ['The routing, as plans always fail when no path is laid down', 'Named another step.', 'The case says that the plans are clear.'],
      'The control: facts from the floor, set against the plan',
      ['A longer horizon, as daily plans are too short to be reported on', 'Changed the length of the plan.', 'Daily plans can well be compared with daily output.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'medium',
    text: 'A dairy packs plain milk without a break on one line. In a side room, it makes sweets in pans of 40 kg by recipe. Which kinds of control suit the two?',
    hints: ['Look at each room by itself.'],
    working: 'Milk: one path and a steady rate, so flow control. Sweets: one lot after another by recipe, so batch control.',
    explanation: 'Flow control for the milk and batch control for the sweets. A firm may well use two kinds side by side.',
    choices: [
      ['Flow control for both, as milk is the main product', 'Let one room decide for both.', 'The pans are filled, cooked and emptied one after another. That is no flow.', 'key'],
      ['Order control for the milk, block control for the sweets', 'Mixed up the names.', 'No customer’s order can be seen in the milk line, and no lots that must be kept apart.'],
      ['Batch control for both, as food is always made in batches', 'Turned a common case into a rule.', 'Milk runs through the line without a break.'],
      'Flow control for the milk, batch control for the sweets',
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'complex',
    text: 'In a Z chart, the total of the last twelve months stood at 4,800 at the end of March. In April, 420 units were made, after 390 in March. In April of last year, it was 450. What does the chart show at the end of April?',
    hints: ['Which month leaves the total?'],
    working: '4,800 + 420 − 450 = 4,770.',
    explanation: 'The total falls to 4,770, although April was better than March. April of last year was better still.',
    choices: [
      ['It rises to 4,830, as April was 30 better than March', 'Compared with the month before.', 'Not March leaves the total, but April of last year.', 'key'],
      'It falls to 4,770, as last April was 30 better',
      ['It rises to 5,220, as 420 units are added', 'Forgot to take a month out.', 'That would be the total of thirteen months.'],
      ['It stays at 4,800, as the line only moves at the end of a year', 'Mixed it up with a yearly total.', 'The total is worked out anew each month.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'complex',
    text: 'A saw has 52 hours of work for next week, and 40 hours of capacity. Four of its eleven jobs need the same blade, and each set-up takes an hour. The planner has given each job a set-up of its own. What should be tried first?',
    hints: ['Which hours of the 52 make no product?'],
    working: 'Four jobs with one set-up instead of four save 3 hours: 49 hours. The load is still above 40, so 9 hours must go elsewhere or wait.',
    explanation: 'First put the four jobs together, which saves 3 hours. Then deal with the 9 hours that are still too many. Grouping alone does not solve it.',
    choices: [
      ['Put the four jobs together, and all orders will fit into the week', 'Stopped after the first step.', '52 − 3 = 49 hours. That is still more than 40.', 'key'],
      ['Buy a second saw at once, as the load is far above the capacity', 'Reached for the dearest means.', 'One full week is no reason to buy a machine. Other means come first.'],
      'Put the four jobs together, and then move or put off the 9 hours left over',
      ['Leave it as it is, as a load of 130% shows that the saw is well used', 'Took an overload for good use.', 'Nobody can saw for 52 hours in 40. Dates will be missed.'],
    ],
  },
  {
    conceptId: 'c8',
    difficulty: 'medium',
    text: 'A team has solved a model for the routes of a dairy’s vans. The planned day has 7 hours, but drivers need 9. What should the team do before anything else?',
    hints: ['Which step comes between solving and using?'],
    working: 'The model does not agree with reality, so it is not valid yet. Its times have to be checked.',
    explanation: 'Look for what the model leaves out, such as waiting at the shops, and put it right. A model must pass this test before its solution is used.',
    choices: [
      ['Tell the drivers to keep to the 7 hours, as they are the best solution', 'Trusted the model more than the road.', 'The best solution of a wrong model is of no use.', 'key'],
      'Validate the model: find out what it leaves out, and mend it',
      ['Solve the same model again, with a more exact method', 'Looked for the fault in the arithmetic.', 'An exact answer to a wrong model stays wrong.'],
      ['Give up, as models cannot describe the work of drivers', 'Threw away the method.', 'With better times, the model may fit well.'],
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

// ---------------------------------------------------------------- ladder

const ladder = [
  lessonLevel(T, 1, 'Lesson: from the order to the finished lot'),
  cardsLevel(T, 2, 'Cards: functions, papers and kinds'),
  questionLevel(T, 3, 'recognition', 'Whose task, and how far ahead?', 10, 0.8, {
    templateIds: ['T10.whose-task', 'T10.name-the-horizon', 'T10.true-tasks-of-planning', 'T10.terms-and-meanings'],
    handwrittenIds: hwIds(T, 1),
  }),
  questionLevel(T, 4, 'practice', 'Two worlds, loads and delays', 10, 0.7, {
    templateIds: ['T10.true-systems', 'T10.load-of-a-work-centre', 'T10.days-behind-the-plan', 'T10.true-operations-research'],
  }),
  questionLevel(T, 5, 'guided', 'Functions, papers and kinds of control', 10, 0.7, {
    templateIds: ['T10.function-of-control', 'T10.which-paper', 'T10.kind-of-control', 'T10.tf-horizons'],
    handwrittenIds: hwIds(T, 2),
  }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Scheduling, progress and models', 10, 0.7, {
    templateIds: ['T10.principle-of-scheduling', 'T10.like-jobs-together', 'T10.rate-to-catch-up', 'T10.total-of-twelve-months', 'T10.step-of-a-study', 'T10.true-scheduling'],
    handwrittenIds: hwIds(T, 5),
  }),
  questionLevel(T, 7, 'medium', 'All of it, at medium level', 10, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['medium'] }),
  questionLevel(T, 8, 'complex', 'Cases: which system, and why late?', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 3, 4) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 150 }),
];

const glossary = [
  { term: 'Production planning and control', definition: 'Planning what is made, how, where and when, and making sure that the work follows the plan.' },
  { term: 'Routing', definition: 'Laying down the operations of a product, their order and their work centres.' },
  { term: 'Scheduling', definition: 'Fixing when each operation starts and ends.' },
  { term: 'Dispatching', definition: 'Giving the orders and papers that set planned work going.' },
  { term: 'Expediting', definition: 'Following up late work and removing what holds it up.' },
  { term: 'Master schedule', definition: 'A plan that shows which products are to be finished in which week.' },
  { term: 'Route sheet', definition: 'A list of the operations of a product with the work centre for each.' },
  { term: 'Job card', definition: 'A paper for one operation of an order, on which labour is booked.' },
  { term: 'Continuous production', definition: 'Making large numbers of like goods along one fixed path.' },
  { term: 'Intermittent production', definition: 'Making many kinds of goods in small numbers, mostly to order.' },
  { term: 'Load', definition: 'The hours of work waiting for a work centre, often as a percentage of its capacity.' },
  { term: 'Z chart', definition: 'A chart with three lines: the month, the year so far, and the total of the last twelve months.' },
  { term: 'Operations research', definition: 'The use of models and figures to prepare decisions.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P09',
    unitId: 'P09-M4',
    unitTitle: 'Production planning and control',
    title: 'Production planning and control',
    theory: true,
    summary:
      'How a works turns orders into finished goods in time: horizons of planning, routing, scheduling, dispatching, follow-up and inspection, continuous and intermittent production, six kinds of control, rules of good scheduling, the Z chart, and the steps of an operations research study.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
