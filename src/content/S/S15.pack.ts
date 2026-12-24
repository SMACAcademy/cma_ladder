/**
 * S15 Digital transformation for advantage: the topic pack. Data, process and whole firm; strategy and transformation;
 * strategic questions; seven layers; elements of a digital strategy; sources of advantage; the journey of the firm.
 */
import { definePack } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';
import { cardMaker, checksOf, theoryLadder, writtenOf, type WrittenQuestion } from './S01.kit';
import { STAGES_ALT, stagesPicture } from './S15.drawing';

const T = 'S15';

const concepts: Concept[] = [
  { id: 'c1', title: 'Data, process, whole firm', oneLiner: 'Digitisation changes the data, digitalisation one process, transformation the whole firm.', links: ['c2', 'c4'] },
  { id: 'c2', title: 'Strategy and transformation', oneLiner: 'The strategy plans the use of technology; the transformation changes model, work, people and culture.', links: ['c1', 'c3', 'c5'] },
  { id: 'c3', title: 'Strategic questions', oneLiner: 'Does technology change our business, our customers, our offer or the strengths that set us apart?', links: ['c2', 'c6'] },
  { id: 'c4', title: 'Seven layers', oneLiner: 'From gathering data by way of joined systems to the screen of the user.', links: ['c1', 'c7'] },
  { id: 'c5', title: 'Elements of a digital strategy', oneLiner: 'A strong leader, attack or defence, a measured approach, and readiness for the future.', links: ['c2', 'c7'] },
  { id: 'c6', title: 'Where the advantage comes from', oneLiner: 'Scope, scale, speed and new sources of value; each needs enough volume or a special strength.', links: ['c3'] },
  { id: 'c7', title: 'The journey', oneLiner: 'People, processes and tools change together; trials are allowed, data are safe, funds are firm.', links: ['c4', 'c5'] },
];

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c1',
    difficulty: 'easy',
    text: 'In the example, Chitra Clinic scanned its 60,000 cards in the first year. The queue at eight o’clock stayed as long as before. Why?',
    hints: ['What did the clinic change, and what not?'],
    working: 'The data became digital. The way to a date with the doctor stayed the same.',
    explanation: 'This was digitisation only. The queue vanished when the booking itself was changed.',
    choices: [
      ['The scans were not sharp enough', 'Looked for a fault in the technology.', 'Even perfect scans do not change how dates are given.', 'key'],
      ['There were still too few cards', 'Looked at the amount.', 'All cards were scanned.'],
      'Only the data were digital, not the booking',
      ['Patients like to stand in a queue', 'Blamed the patients.', 'They booked by app as soon as they could.'],
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'medium',
    text: 'The clinic’s app works. But each booking has to be typed again into the old program for doctors’ hours, and mistakes creep in. Which layer is missing?',
    hints: ['Two systems do not talk to each other.'],
    working: 'App = front end. Old program = core system. The link between them is missing.',
    explanation: 'Platform interface integration joins a new digital system with the core systems.',
    choices: [
      ['Front-end software', 'Named what is there already.', 'The app is the front end, and it works.', 'key'],
      'Platform interface integration',
      ['Data aggregation', 'Went back to the first layer.', 'The bookings are digital already.'],
      ['None, as typing is a normal part of the work', 'Accepted the break.', 'Typing again costs time and causes mistakes.'],
    ],
  },
];
const lessonQs = checksOf(T, checks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**Three words that are often mixed up**',
      '- **Digitisation**: data on paper or dials become digital. The work stays as it is.',
      '- **Digitalisation**: digital tools change how a piece of the business is done.',
      '- **Digital transformation**: the whole firm changes. It serves customers in another way, works in another way and perhaps earns in another way. Its people think and act in another way too.',
      '',
      'And the **digital strategy**? It is the plan for the use of data and technology: what, what for, in which order. It is a part of the transformation. The transformation is wider, as it includes people and culture.',
    ].join('\n'),
  },
  { type: 'diagram', svg: stagesPicture(), alt: STAGES_ALT },
  {
    type: 'example',
    title: 'Worked example: Chitra Clinic',
    md: [
      '**Year 1.** 60,000 patient cards are scanned. Nurses find them faster. The queue stays. **Digitisation.**',
      '',
      '**Year 2.** Patients book by app. The queue at eight o’clock is gone. **Digitalisation** of one process.',
      '',
      '**What does a booking cost?** The system costs ₹ 3,00,000 a year, and each booking ₹ 2 on top.',
      '- With 30,000 bookings: 3,00,000 ÷ 30,000 + 2 = 10 + 2 = **₹ 12**',
      '- With 1,20,000 bookings: 3,00,000 ÷ 1,20,000 + 2 = 2.50 + 2 = **₹ 4.50**',
      '',
      'The more bookings, the cheaper each one: this is the advantage of **scale**.',
      '',
      '**Year 5.** Home sensors report blood pressure. The clinic calls before someone falls ill. Patients pay a yearly fee for staying healthy. Nurses have become advisers, and teams try out new ideas every month. **Transformation**: model, work, people and culture are new.',
    ].join('\n'),
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'table',
    table: {
      caption: 'Questions before any technology is bought',
      head: ['Question', 'Example of an answer'],
      rows: [
        ['Which business should we be in?', 'Phones replace cheap cameras, so we give up cameras and sell spectacles.'],
        ['How can we add more value in it?', 'Sensors warn us before a pump breaks.'],
        ['Who is our target customer?', 'Small loans are now cheap to handle, so street sellers can borrow.'],
        ['What do we promise?', 'Not a map, but a carefree arrival.'],
        ['Which strengths set us apart?', 'Twenty years of crop data that nobody else has.'],
      ],
    },
  },
  {
    type: 'steps',
    title: 'Elements of a digital strategy',
    steps: [
      { title: 'Choose a leader', md: 'Someone must answer for it, with as much influence as the task demands. This may be the managing director or a chief digital officer.' },
      { title: 'Attack or defend?', md: 'Weigh threats and chances, field by field. Move first where you are strong. Protect where others are stronger.' },
      { title: 'Take a measured approach', md: 'Ask what a technology does for the business before you buy. Try it on a small scale. “Everyone has it” is not a reason.' },
      { title: 'Be ready for the future', md: 'Plan in short steps with clear aims. Build a firm that can go on changing, as technology will not stand still.' },
    ],
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'text',
    md: [
      '**Where does the advantage come from?**',
      'Not from the tool, since rivals can buy it as well. Four sources count: **scope** (more offers, markets, partners), **scale** (more volume at little extra cost), **speed** or agility (launch and decide more quickly) and **new sources of value** (earn from data or a platform).',
      '',
      'Data can start a loop, the **PDP loop** (physical, digital, physical): the **market** gives data, the **digital world** finds patterns in them, and a new offer goes back to the **market**. Example: 9,000 shops pay in cash at the same hour, so the bank offers to pick it up.',
      '',
      '**What the journey needs**',
      '- **People**: training, new tasks, and the permission to make mistakes in trials.',
      '- **Processes**: old rules are questioned and not simply copied into software.',
      '- **Tools**: joined with the core systems, with data protection from the first day.',
      '- **Staying power**: firm funds and the support of all departments. The journey has no fixed end.',
      '',
      'The same is sometimes put in letters: **four Ds** (discover, design, deliver, de-risk), **two Ps** (people and process) and **one T** (tools).',
    ].join('\n'),
  },
  {
    type: 'why',
    md: [
      '**Why do so many digital plans begin with a purchase and end in a drawer?**',
      'Because a purchase is easy, and change is hard. A new system can be ordered in an afternoon. That a clerk becomes an adviser, that a head allows mistakes, that two departments share their data: this takes months and courage.',
      '',
      'But just this is what a rival cannot buy. The software is on offer to everyone. A firm that has learnt to change itself is not on offer anywhere.',
    ].join('\n'),
  },
];

const card = cardMaker(T);
const cards = [
  card('c1', 'Digitisation', 'Data on paper or dials are turned into digital form.', 'A card index is scanned.', 'Thinking that the work is changed by it.'),
  card('c1', 'Digitalisation', 'Digital data and tools change how a piece of the business is done.', 'Dates are booked by app.', 'Mixing it up with the mere scanning of paper.'),
  card('c1', 'Digital transformation', 'The whole firm changes: customer experience, processes, business model and culture.', 'From treating illness to a yearly fee for staying healthy.', 'Calling one new app a transformation.'),
  card('c2', 'Digital strategy', 'The plan for using data and technology for the aims of the business.', 'Half of all orders are to arrive by app this year.', 'Taking it for the transformation itself. It is a part of it.'),
  card('c2', 'Three areas of transformation', 'Customer experience, operational processes, business model; culture changes along with them.', 'Tractor by the acre instead of tractor for sale.', 'Leaving out the people.'),
  card('c3', 'Strategic questions of digital change', 'Which business? How to add value? Which customers? Which promise? Which strengths?', 'With an app, small farmers come within reach.', 'Starting with the question of which device to buy.'),
  card('c4', 'Seven layers', 'Gather data, order them, automate the workflow, add process components, join with core systems, run end to end, reach the user.', 'From the meter reading to the app.', 'Starting with the app while the data are still on paper.'),
  card('c4', 'Data aggregation and management', 'Aggregation gathers data; management sorts them and makes them ready for use.', 'Tills of 60 shops; then one number for each part.', 'Using data that have been gathered but not put in order.'),
  card('c4', 'Platform interface integration', 'Joining the new system with the core systems.', 'The app writes directly into the stock program.', 'Typing data again from one system into the other.'),
  card('c5', 'Four elements of a digital strategy', 'Leader, attack or defence, measured approach, readiness for the future.', 'Hold the bookshops, attack in school supplies.', 'Buying a tool because rivals have it.'),
  card('c5', 'Measured approach', 'Check whether a technology fits the business before money is spent.', 'Trial in two branches for three months.', 'Rushing from fear of being late.'),
  card('c6', 'Four sources of digital advantage', 'Scope, scale, speed (agility), new sources of value.', 'One lesson for 10 lakh pupils: scale.', 'Taking the tool itself for the advantage.'),
  card('c6', 'Unit cost of a digital service', 'System cost ÷ number + further cost of each', '3,00,000 ÷ 1,20,000 + 2 = ₹ 4.50', 'Dividing the further cost by the number too.'),
  card('c6', 'From when does the digital way pay?', 'Additional fixed cost ÷ saving each time', '(5,00,000 − 50,000) ÷ (50 − 5) = 10,000', 'Forgetting that the old fixed cost falls away.'),
  card('c6', 'Loop of data (PDP loop)', 'Market gives data, digital tools find patterns, a new offer returns to the market.', 'Shops pay in at eight: pick up the cash.', 'Gathering data without using them.'),
  card('c7', 'People, process, tools', 'All three have to change together.', 'Tablets with the old worksheets change no lesson.', 'Expecting everything from the tool.'),
  card('c7', 'Four Ds, two Ps, one T', 'Discover, design, deliver, de-risk; people and process; tools.', 'Find the need, draw the offer, bring it out, guard against dangers.', 'Beginning with the T.'),
  card('c7', 'What the journey needs', 'Training, room for mistakes, data protection from the start, firm funds, support of all departments.', 'A failed trial is rewarded as well.', 'Thinking that it is finished when the software runs.'),
];

const written: WrittenQuestion[] = [
  {
    conceptId: 'c1',
    difficulty: 'easy',
    text: 'A works fits sensors to its boilers. The temperatures used to be written into a book by hand, and now they are stored as numbers. Nobody uses them for anything new yet. What is this called?',
    hints: ['What has changed: the data, a process or the firm?'],
    working: 'Only the form of the data has changed.',
    explanation: 'It is digitisation, the first step.',
    choices: [
      ['Digital transformation', 'Took the first step for the whole way.', 'Model, work, people and culture are as before.', 'key'],
      ['Digitalisation', 'Went one step too far.', 'It would be so if the works used the readings to plan repairs.'],
      ['A digital strategy', 'Took an action for a plan.', 'Nothing is said of a plan with aims.'],
      'Digitisation',
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'medium',
    text: 'A payment service costs ₹ 6,00,000 a year for its system and ₹ 3 for each payment. This year there are 50,000 payments, and next year there will be 2,00,000. What will a payment cost next year?',
    hints: ['Which cost is spread, and which arises each time?'],
    working: '6,00,000 ÷ 2,00,000 + 3 = 3 + 3 = ₹ 6',
    explanation: 'This year it is 12 + 3 = ₹ 15. With four times the volume, only the system cost for each payment shrinks.',
    choices: [
      ['₹ 3.75', 'Divided the whole unit cost by four.', '15 ÷ 4. The ₹ 3 arise with each payment and do not shrink.', 'key'],
      '₹ 6.00',
      ['₹ 3.00', 'Left out one of the two costs.', 'Both the system cost of ₹ 3 and the further cost of ₹ 3 count.'],
      ['₹ 15.00', 'Gave the cost of this year.', 'The volume will be four times as large.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'medium',
    text: 'A furniture maker wants to buy a robot “because the neighbour has one”. The works manager points out that 80% of the delays come from missing wood. What would a measured approach be?',
    hints: ['Which problem would the robot solve?'],
    working: 'The delays come from supply. A robot would wait for wood too. A digital stock and order system meets the cause.',
    explanation: 'Technology is chosen by the problem it solves. Here that is the supply of wood.',
    choices: [
      ['Buy two robots to overtake the neighbour', 'Turned it into a race.', 'Both robots would wait for wood.', 'key'],
      ['Buy the robot, but only after the neighbour has sold theirs', 'Took the neighbour as measure.', 'The own problem is the measure.'],
      'First look at a digital system for stock and orders of wood',
      ['Avoid every digital tool for good', 'Went to the other extreme.', 'A tool that meets the cause would help.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'complex',
    text: 'Tickets sold at the window: fixed cost ₹ 80,000 a year, ₹ 40 for each ticket. Tickets sold online: fixed cost ₹ 4,30,000 a year, ₹ 5 for each ticket. The firm uses one way or the other. From how many tickets a year is the online way at least as cheap?',
    hints: ['Divide the additional fixed cost by the saving on each ticket.'],
    working: '(4,30,000 − 80,000) ÷ (40 − 5) = 3,50,000 ÷ 35 = 10,000 tickets',
    explanation: 'Check: window 80,000 + 4,00,000 = ₹ 4,80,000; online 4,30,000 + 50,000 = ₹ 4,80,000.',
    choices: [
      ['12,286', 'Left out the fixed cost of the window.', '4,30,000 ÷ 35. The ₹ 80,000 fall away when the window closes.', 'key'],
      ['8,750', 'Took the whole ₹ 40 as saved.', '3,50,000 ÷ 40. Each online ticket still costs ₹ 5.'],
      ['14,571', 'Added the fixed costs.', '5,10,000 ÷ 35. Only one of the two ways is used.'],
      '10,000',
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'complex',
    text: 'After two years of “digital transformation”, a wholesaler has a new app, a new system and the old quarrels: sales keeps its customer data to itself, heads want every decision on paper, and nobody dares to propose a change. Which statement judges this best?',
    hints: ['Which of the three has changed: people, processes or tools?'],
    working: 'Tools: new. Processes: decisions on paper as before. People: data hoarded, fear.',
    explanation: 'Only the tools have changed. Without a change in processes and culture it is not a transformation.',
    choices: [
      ['The transformation is complete, as system and app are running', 'Took tools for transformation.', 'Decisions and cooperation are the same as before.', 'key'],
      ['The app should be replaced by a better one', 'Looked for the fault in the tool.', 'The next app would meet the same quarrels.'],
      'Tools are new, but work and culture are still the old ones',
      ['A wholesaler cannot be transformed', 'Gave up.', 'What is missing are open data, quick decisions and courage, and these can be learnt.'],
    ],
  },
];
const handwritten = writtenOf(T, written);

const ladder = theoryLadder(T, {
  lesson: 'data, process, whole firm',
  cards: 'terms, layers and elements',
  know: { title: 'Know the terms', from: ['which-of-the-three', 'true-of-digital-change', 'pick-strategy-or-transformation', 'which-area-of-change', 'match-digital-words'] },
  easy: [1],
  guided: { title: 'Questions and layers, step by step', from: ['which-strategic-question', 'which-layer', 'true-of-the-journey', 'cost-of-one-digital-deed'], hw: [2] },
  first: { title: 'A digital strategy at work', from: ['which-element-of-the-strategy', 'which-strategic-question', 'true-of-digital-strategy', 'choose-the-digital-plan', 'tf-digital-strategy'] },
  second: { title: 'Advantage and journey', from: ['which-source-of-advantage', 'cost-of-one-digital-deed', 'what-comes-next', 'from-when-the-digital-way-pays', 'order-of-the-layers'], hw: [3] },
  hard: [4, 5],
});

const glossary = [
  { term: 'Digitisation', definition: 'Turning data from paper or dials into digital form.' },
  { term: 'Digitalisation', definition: 'Using digital data and tools to change how a piece of business is done.' },
  { term: 'Digital transformation', definition: 'The change of the whole firm, with its customer experience, processes, business model and culture, by means of digital technology.' },
  { term: 'Digital strategy', definition: 'The plan for using data and technology for the aims of a business.' },
  { term: 'Data aggregation', definition: 'Gathering relevant data from reliable sources in digital form.' },
  { term: 'Core system', definition: 'A main program on which the daily business of a firm runs.' },
  { term: 'Front end', definition: 'The part of a system that users see and touch.' },
  { term: 'Chief digital officer', definition: 'The head who leads the digital change of a firm.' },
  { term: 'Agility', definition: 'The ability to react quickly to change.' },
  { term: 'Business model', definition: 'What a firm offers, to whom, and how it earns its money.' },
  { term: 'Scale', definition: 'Growth in volume that lowers the cost of each unit.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P09',
    unitId: 'P09-M11',
    unitTitle: 'Digital strategy',
    title: 'Digital transformation for advantage',
    summary:
      'Digitisation, digitalisation and digital transformation kept apart; digital strategy as a part of it; questions to ask before buying technology; seven layers from raw data to the user; leader, stance, measured approach and readiness; scope, scale, speed and value; and what people and processes need on the way.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
