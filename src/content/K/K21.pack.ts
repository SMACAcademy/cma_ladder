/**
 * K21 Activity based costing and management: the topic pack. From resources to activities, capacity that is paid for but not used,
 * what an order uses and what it changes, work that adds no value, the three analyses, mix and batches, and whether the method pays.
 */
import { capacityCost } from '@/engine/costing/abc';
import { formatRupees as r } from '@/engine/math/money';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';

const T = 'K21';

const concepts: Concept[] = [
  { id: 'c1', title: 'From resources to products', oneLiner: 'Resource drivers fill the pools, and activity drivers empty them.', links: ['c2', 'c7'] },
  { id: 'c2', title: 'Paid for, used and not used', oneLiner: 'Set rates on practical capacity, and show the empty part apart.', links: ['c1', 'c3'] },
  { id: 'c3', title: 'What is used and what changes', oneLiner: 'The rate shows what an order uses. A decision needs what it changes.', links: ['c2', 'c6'] },
  { id: 'c4', title: 'Work that adds no value, in rupees', oneLiner: 'Split the cost of an activity into needed, needless and idle.', links: ['c5', 'c2'] },
  { id: 'c5', title: 'Cause, activity, performance', oneLiner: 'Ask why the work arises, sort it, and measure how well it is done.', links: ['c4', 'c7'] },
  { id: 'c6', title: 'Mix, batches and the old rate', oneLiner: 'Small batches bring work that a rate on volume does not see.', links: ['c3', 'c1'] },
  { id: 'c7', title: 'Is the method worth having?', oneLiner: 'Yes, if overhead is large, used unevenly, and somebody will act.', links: ['c5', 'c6'] },
];

// ---------------------------------------------------------------- the worked example

/** Dwarka Locks, one year: the set-up section, and an order for 600 locks with special keys. */
export const SETUPS = { committed: 960_000, stuff: 400, practical: 480, done: 420, needed: 300 } as const;
export const RATE = capacityCost({ committed: SETUPS.committed, flexiblePerUnit: SETUPS.stuff, practical: SETUPS.practical, used: SETUPS.done });
export const ORDER = { units: 600, price: 640, direct: 480, run: 5, overtime: 1500 } as const;
export const RUNS = ORDER.units / ORDER.run;
export const FREE = SETUPS.practical - SETUPS.done;
const contribution = ORDER.units * (ORDER.price - ORDER.direct);
export const USES = contribution - RUNS * RATE.rate;
export const CHANGES = contribution - RUNS * SETUPS.stuff - (RUNS - FREE) * ORDER.overtime;

const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c3',
    difficulty: 'medium',
    text: 'The buyer of the 600 locks agrees to take them in runs of 10 and not of 5. How much would the order then add to the profit of Dwarka Locks?',
    hints: ['How many set-ups are needed now, and how many are free?'],
    working: '60 set-ups, and 60 are free. 600 × ₹ 160 − 60 × ₹ 400 = 96,000 − 24,000.',
    explanation: 'It would add ₹ 72,000. All set-ups fit into time that is paid for, so only their materials are left as a cost. One question to the buyer is worth ₹ 1,14,000.',
    choices: [
      ['A loss of ₹ 48,000', 'Charged the full rate of ₹ 2,400 for each set-up.', 'The pay of ₹ 2,000 in it goes on in any case.', 'key'],
      'A gain of ₹ 72,000',
      ['A gain of ₹ 96,000', 'Took the set-ups as free of cost.', 'Each uses up materials for ₹ 400.'],
      ['A gain of ₹ 48,000', 'Left the materials at 120 set-ups.', 'Only 60 set-ups are needed in runs of 10.'],
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'medium',
    text: 'New racks bring like jobs together, and the 420 set-ups of Dwarka Locks fall to the 300 that are needed. The setters stay, and nothing else changes. By how much does the cost of the year fall?',
    hints: ['Which part of the ₹ 2,400 follows the number of set-ups?'],
    working: '120 set-ups × ₹ 400 of materials = ₹ 48,000. The pay of ₹ 9,60,000 stays.',
    explanation: 'By ₹ 48,000 only. The other ₹ 2,40,000 has moved from “needless” to “idle”. It becomes a gain when the setters get other useful work.',
    choices: [
      ['By ₹ 2,88,000', 'Took the full rate for each set-up as saved.', 'The setters are paid as before.', 'key'],
      ['By ₹ 2,40,000', 'Took the pay in the rate as saved.', 'It is just the part that does not fall by itself.'],
      ['By nothing at all', 'Took the whole cost for fixed.', 'Each set-up also uses up materials.'],
      'By ₹ 48,000',
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**What you know, and what is new**',
      'Two earlier topics taught the method: pools, drivers and rates (Activity based costing: pools, drivers and product cost), and first uses of them (Activity based costing in decisions). In short: **products use activities, and activities use resources**. This topic goes on to the questions of a manager. Who pays for people who are not busy? What does an order change, and not just use? What does needless work cost? And when is the whole method not worth its price?',
      '',
      '**The eight steps in one breath.** Settle the **cost objects**. List the **activities**. Trace **direct costs**. Lead the other costs into the activities with **resource drivers**. Lead **support activities**, such as personnel, to the **primary** ones. Choose the **activity drivers**. Work out the **rates**. Add up the cost of each object.',
      '',
      '**One rate on volume** (the traditional way) does two kinds of harm. It charges large batches for the work of small ones. And it moves cost for no reason: if the material of Product B becomes cheaper, a rate based on material moves overhead to Product A, on which nothing has changed.',
    ].join('\n'),
  },
  {
    type: 'example',
    title: 'Worked example: the set-up section of Dwarka Locks',
    md: [
      `The setters cost ${r(SETUPS.committed)} a year and can do ${SETUPS.practical} set-ups. Each set-up also uses up materials for ${r(SETUPS.stuff)}. This year ${SETUPS.done} are done. If like jobs followed each other, ${SETUPS.needed} would be enough.`,
      '',
      `**Rate** on practical capacity: ${r(SETUPS.committed)} ÷ ${SETUPS.practical} + ${r(SETUPS.stuff)} = ${r(RATE.rate)}.`,
      '',
      `**An order.** A buyer wants ${ORDER.units} locks at ${r(ORDER.price)}. Material, wages and power are ${r(ORDER.direct)} each. The buyer’s own numbers have to be cut into the keys, so the locks are made in runs of ${ORDER.run}: ${RUNS} set-ups. The section has room for ${FREE}. Every further one costs ${r(ORDER.overtime)} in overtime.`,
      '',
      'Both columns are right, but they answer different questions.',
    ].join('\n'),
    table: {
      caption: 'The order for 600 locks, seen in two ways',
      head: ['Particulars', 'What it uses (₹)', 'What it changes (₹)'],
      rows: [
        ['Contribution, 600 × ₹ 160', '96,000', '96,000'],
        ['120 set-ups at ₹ 2,400', '(2,88,000)', '—'],
        ['Materials of 120 set-ups', '—', '(48,000)'],
        ['Overtime for 60 set-ups', '—', '(90,000)'],
        ['Result', '(1,92,000)', '(42,000)'],
      ],
    },
  },
  {
    type: 'text',
    md: [
      '**Reading the two columns**',
      'This year the order would cost the firm ₹ 42,000, and not ₹ 1,92,000. Refuse it all the same, or ask for longer runs. The first column is the warning for later: a buyer who comes every year with runs of 5 has to pay for setters one day.',
      '- **For a single order:** take what changes. Free time costs nothing. Beyond it, the next step (overtime, a second team, a machine) belongs to the order.',
      '- **For a price list or a product range:** take the full rate on practical capacity. Over the years, all capacity has to be paid for.',
      '- **Never** divide by the work that happened to be done. Then idle time hides in the rate, and a weak year makes every bid dearer.',
      '',
      '**Who answers for the empty part?** Whoever asked for the room. If a division ordered capacity for 1,000 tests and sends 600, the 400 belong in its report. What the board added “to be safe” belongs to the board.',
    ].join('\n'),
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'table',
    table: {
      caption: 'Where the ₹ 9,60,000 of pay goes: ₹ 2,000 for each set-up',
      head: ['Part', 'Set-ups', '₹', 'What to do about it'],
      rows: [
        ['Needed by the customer (**value-added**)', '300', '6,00,000', 'Do it well, and in less time'],
        ['Done but needless (**non-value-added**)', '420 − 300 = 120', '2,40,000', 'Find the cause and remove it'],
        ['Paid for but not used (**unused capacity**)', '480 − 420 = 60', '1,20,000', 'Fill it, move it or give it up'],
      ],
    },
  },
  {
    type: 'steps',
    title: 'Activity based management: three analyses, again and again',
    steps: [
      { title: 'Cost driver analysis: why?', md: 'Go back to the first cause. A store is full of dead stock because nobody was shown how to report it. More shelves would not help. Training does.' },
      { title: 'Activity analysis: what for?', md: 'List the steps and ask of each whether the customer would miss it. Stop it, choose a way that needs less of it, do it in less time, or share it.' },
      { title: 'Performance analysis: how well?', md: 'Give each activity measures of cost, time and quality, and follow them. A set-up that is quick because the test piece was left out is no success.' },
    ],
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'why',
    md: [
      '**Why does a good study so often change nothing?**',
      'Because it ends with a table. **Time saved is not money saved.** The setters who are no longer needed at the machine are still paid. The gain comes when they fill a vacant post, make goods that can be sold, or do work for a neighbour. So the last page of a study should say what will be done with each hour that is won, and by whom.',
      '',
      '**When is the method not worth having?** If there is one product, or little overhead, or if all products use the overhead alike, the simple rate gives the same answer. If the system has 160 pools, somebody pays for the forms. And if the study is five years old, it describes a works that no longer exists. The method pays where overhead is large and unevenly used, where rivals press on prices, and where the top managers want to act.',
      '',
      'Surveys speak of **intrinsic cost**, the normal cost of the work at normal capacity, and **legacy cost**, which comes from inherited rules and habits. The second is where to begin.',
    ].join('\n'),
  },
];

// ---------------------------------------------------------------- cards

const card = cardMaker(T);

const cards = [
  card('c1', 'Eight steps of activity based costing', 'Cost objects, activities, direct costs, indirect costs to activities, support to primary activities, drivers, rates, total cost.', 'First settle what is to be costed, last add it up.', 'Starting with the rates.'),
  card('c1', 'How several resources fill one pool', 'Each resource by its own driver: pay by time, rent by floor space, power by meter. Then add.', '30% of pay + 200 of 800 sq. m of rent + 500 of 2,000 kWh.', 'Using the share of time for rent and power too.'),
  card('c2', 'Idle cost hidden in a charge', 'Units of the activity used × (rate on work done − rate on practical capacity).', '50 × (₹ 2,400 − ₹ 2,000) = ₹ 20,000.', 'Blaming the product for it.'),
  card('c2', 'Room left at a desk, in orders', '(Time available − minutes of all planned orders) ÷ minutes of the new kind of order, rounded down.', '1,500 free minutes ÷ 45 = 33 orders.', 'Forgetting the extra minutes of a harder order.'),
  card('c2', 'Who answers for unused capacity?', 'Whoever asked for it. The spare part that the board added belongs to the board.', 'Asked for 1,000 and sent 600: 400 in the report of that division.', 'Spreading it over all by the work they send.'),
  card('c3', 'What an order uses, and what it changes', 'Uses: driver quantity × full rate. Changes: flexible cost, and the next step of capacity if there is no room.', 'Uses ₹ 2,88,000; changes ₹ 1,38,000.', 'Refusing or taking an order by the wrong one of the two.'),
  card('c3', 'What are saved hours worth?', 'The pay of whole posts that can be moved, plus what the hours left over earn, less the cost of the new method.', '1 post of ₹ 3,00,000 + 400 hours × ₹ 100 − lease.', 'Hours saved × pay an hour.'),
  card('c4', 'Three parts of the cost of an activity', 'Needed × rate; (done − needed) × rate; (practical − done) × rate. Together they are the fixed cost.', '300, 120 and 60 set-ups at ₹ 2,000.', 'Putting idle time and needless work into one figure.'),
  card('c4', 'Needless work and a saving in cash', 'If needless work stops, only its flexible cost ends at once. The rest becomes unused capacity.', '120 set-ups fewer save ₹ 48,000 of materials.', 'Booking the full rate as a saving.'),
  card('c5', 'Three analyses of activity based management', 'Cost driver analysis (why?), activity analysis (what for?), performance analysis (how well?).', 'Why so many inspections? Who would miss them? How long does one take?', 'Measuring work that should not be done at all.'),
  card('c5', 'Cost behind one root cause', 'Number of cases × all the activities that one case sets off, in every department.', 'A wrong drawing: 1 set-up, 3 inspections, 40 minutes at the desk.', 'Counting only the department where it is noticed.'),
  card('c6', 'Batch size at which old and new charge agree', 'Cost of a batch ÷ [hours a unit × (old rate − machine rate)].', '₹ 6,000 ÷ (3 × ₹ 20) = 100 units.', 'Dividing by the whole old charge.'),
  card('c6', 'A new mix with the same number of units', 'Compare contributions, then count set-ups again: units ÷ batch size, before and after, and the step if there is no room.', '3,000 units: 6 set-ups in lots of 500, 60 in lots of 50.', 'Keeping activity cost the same because units are.'),
  card('c7', 'When does activity based costing pay?', 'Large overhead, uneven use by products or customers, strong rivals, and managers who will act.', '300 kinds of valves in lots of 5 to 5,000.', 'Bringing it into a works with one product.'),
  card('c7', 'Intrinsic cost and legacy cost', 'Intrinsic: normal cost at normal capacity. Legacy: from inherited rules and habits, without value.', 'A test that a former buyer once asked for is legacy cost.', 'Taking “we always did it” for a reason.'),
];

// ---------------------------------------------------------------- hand-written questions

const written: WrittenQuestion[] = [
  {
    conceptId: 'c1',
    difficulty: 'easy',
    text: 'The personnel office of a works costs ₹ 3,00,000 a year. How should this cost reach the products under activity based costing?',
    hints: ['Who uses the personnel office?'],
    working: 'Personnel is a support activity. It serves the people in setting up, moving and inspecting, for example by their number.',
    explanation: 'It goes first to the primary activities, by a driver such as the number of people or of new hires, and then on to products with the rates of these activities.',
    choices: [
      ['Straight to the products, by units made', 'Went back to a rate on volume.', 'No unit of a product uses the personnel office.', 'key'],
      ['Straight to the products, by their direct wages', 'Looked for a base in the products.', 'The office also serves people who are not direct workers.'],
      'To the primary activities first, by the people they employ',
      ['Not at all, as support work adds no value', 'Left out a cost that the activities cause.', 'Each activity needs people, and people need the office.'],
    ],
  },
  {
    conceptId: 'c2',
    difficulty: 'medium',
    text: 'A test room for ₹ 12,00,000 a year can do 4,000 tests. It was built for two products: Alpha was to send 2,400 tests and Beta 1,600. Both sent what they planned until Beta lost a large buyer. Now Beta sends 600. The accountant sets the new rate at ₹ 12,00,000 ÷ 3,000 = ₹ 400. What does the head of Alpha rightly answer?',
    hints: ['What has changed for Alpha, and what in its charge?'],
    working: 'On practical capacity the rate is ₹ 300. The new rate would charge Alpha 2,400 × ₹ 100 = ₹ 2,40,000 more for the same tests.',
    explanation: 'Alpha uses what it used before. The ₹ 3,00,000 for 1,000 empty places belongs in a line of its own, beside Beta, for which the room was provided.',
    choices: [
      'Alpha’s tests still cost ₹ 300 each; the empty places belong beside Beta',
      ['The rate is right, as all cost of the room has to be charged', 'Made the busy product pay for the empty places.', 'The cost can be shown without charging it to Alpha.', 'key'],
      ['Alpha should pay less than ₹ 300, as it now sends most of the tests', 'Took the larger share for a reason to pay less.', 'A test needs the same work as before.'],
      ['The empty places cost nothing, as no test is done in them', 'Forgot that the room is paid for.', 'The ₹ 12,00,000 are spent in full.'],
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'medium',
    text: 'An activity costs ₹ 8,00,000 a year, all of it fixed. Its people could do 1,000 jobs. They do 900, of which 540 are needed for the customer. In a report, the manager shows “cost without value: ₹ 3,68,000”. Which slip was made?',
    hints: ['Which rate and which jobs give ₹ 3,68,000? Try the possible differences.'],
    working: 'Rate ₹ 800. Needless work: 360 × ₹ 800 = ₹ 2,88,000. Unused: 100 × ₹ 800 = ₹ 80,000. Together ₹ 3,68,000.',
    explanation: 'The two were added. They need different cures: better methods for the 360 jobs, and a new use for the 100 that nobody asked for.',
    choices: [
      ['The rate was set on the 900 jobs that were done', 'Suspected the rate.', 'On 900 jobs the rate would be ₹ 888.89, and 360 jobs would cost ₹ 3,20,000.', 'key'],
      ['The 540 useful jobs were counted as useless', 'Exchanged useful and useless work.', '540 × ₹ 800 would be ₹ 4,32,000.'],
      ['The cost was shared out by thirds', 'Looked for a pattern in the figures.', 'A third of ₹ 8,00,000 is about ₹ 2,66,667.'],
      'Unused capacity was added to the needless work',
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'complex',
    text: 'A firm sells 9,000 units of A and 1,000 of B. Its old statement shows A with a profit of ₹ 20 and B with ₹ 50 a unit. Activity costs show A with ₹ 32. Nothing is left unused, and both statements hold the same total cost. What does a unit of B really bring?',
    hints: ['The total profit is the same in both statements.'],
    working: 'Total: 9,000 × 20 + 1,000 × 50 = ₹ 2,30,000. A: 9,000 × 32 = ₹ 2,88,000. B: 2,30,000 − 2,88,000 = −₹ 58,000, or −₹ 58 a unit.',
    explanation: 'A loss of ₹ 58. A small shift of ₹ 12 on each of the many units of A becomes ₹ 108 on each of the few units of B.',
    choices: [
      ['A profit of ₹ 38', 'Moved ₹ 12 a unit from B to A.', 'There are nine units of A for each unit of B, so ₹ 12 there are ₹ 108 here.', 'key'],
      'A loss of ₹ 58',
      ['A profit of ₹ 62', 'Raised both by ₹ 12.', 'The total cost has not fallen. What A no longer bears, B has to bear.'],
      ['A loss of ₹ 108', 'Gave the change in place of the result.', 'The old profit of ₹ 50 has to be set against it.'],
    ],
  },
  {
    conceptId: 'c3',
    difficulty: 'complex',
    text: 'A firm has 10 set-ups free this month. Two single orders are on the table, and each can be taken or left. Order P needs 8 set-ups and brings ₹ 40,000 after all costs except set-ups. Order Q needs 7 and brings ₹ 33,000. Further set-ups cost ₹ 6,000 each in overtime. A set-up uses up nothing else. What is the best plan?',
    conventions: ['At most 10 set-ups can be done in overtime. Free time has no other use.'],
    hints: ['Work out all three plans: P, Q, and both.'],
    working: 'P alone: ₹ 40,000. Q alone: ₹ 33,000. Both: 15 set-ups, 5 in overtime: 73,000 − 30,000 = ₹ 43,000.',
    explanation: 'Take both, for ₹ 43,000. As the second order Q pays 5 × ₹ 6,000 in overtime and still adds ₹ 3,000.',
    choices: [
      ['Take P only, as it uses the free time best', 'Stopped when the free time was full.', 'Q brings ₹ 33,000 and causes ₹ 30,000 of overtime.', 'key'],
      ['Take Q only, as it needs fewer set-ups', 'Saved set-ups that cost nothing.', 'Free time has no other use, so P is worth ₹ 7,000 more.'],
      'Take both, as Q still adds ₹ 3,000 after its overtime',
      ['Take neither, as set-ups are worth ₹ 6,000 each', 'Charged the price of overtime for free time.', 'The first ten set-ups cost nothing extra.'],
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

// ---------------------------------------------------------------- ladder

const ladder = [
  lessonLevel(T, 1, 'Lesson: used, needed and paid for'),
  cardsLevel(T, 2, 'Cards: activities and their management'),
  questionLevel(T, 3, 'recognition', 'Know the ideas', 10, 0.8, {
    templateIds: ['K21.which-analysis-is-it', 'K21.match-the-term', 'K21.true-old-and-new-system'],
    handwrittenIds: hwIds(T, 1),
  }),
  questionLevel(T, 4, 'practice', 'First figures', 10, 0.7, {
    templateIds: ['K21.pool-fed-by-three-resources', 'K21.idle-cost-hidden-in-a-charge', 'K21.work-that-adds-no-value', 'K21.cost-behind-one-cause'],
  }),
  questionLevel(T, 5, 'guided', 'Room, minutes and fees', 8, 0.7, {
    templateIds: ['K21.orders-the-desk-can-still-take', 'K21.charge-for-capacity-asked-for', 'K21.share-that-adds-value', 'K21.fee-on-the-true-cost'],
  }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Managing activities', 10, 0.7, {
    templateIds: ['K21.true-managing-activities', 'K21.what-to-do-with-the-costing-system', 'K21.true-steps-gains-and-limits', 'K21.tf-capacity', 'K21.share-that-adds-value'],
    handwrittenIds: hwIds(T, 2, 3),
  }),
  questionLevel(T, 7, 'medium', 'Used or changed?', 10, 0.7, {
    templateIds: ['K21.charge-for-capacity-asked-for', 'K21.fee-on-the-true-cost', 'K21.orders-the-desk-can-still-take', 'K21.least-price-with-activities-partly-free', 'K21.advice-after-a-study'],
  }),
  questionLevel(T, 8, 'complex', 'Harder questions', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 4, 5) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 180 }),
];

const glossary = [
  { term: 'Cost object', definition: 'What is to be costed: a product, a service, a customer or a project.' },
  { term: 'Resource driver', definition: 'The measure by which the cost of a resource is led into the activities that use it.' },
  { term: 'Activity driver', definition: 'The measure by which the cost of an activity is led to products or customers.' },
  { term: 'Support activity', definition: 'An activity that serves other activities, such as personnel or computing.' },
  { term: 'Primary activity', definition: 'An activity that serves products or customers directly.' },
  { term: 'Traditional costing', definition: 'Charging overheads with one or a few rates on volume, such as labour or machine hours.' },
  { term: 'Activity based cost management (ABCM)', definition: 'Using activity costs both to cost products and customers and to improve the work.' },
  { term: 'Cost driver analysis', definition: 'Going back to the cause that makes an activity necessary, or necessary so often.' },
  { term: 'Activity analysis', definition: 'Listing what is done and sorting it into work that adds value and work that does not.' },
  { term: 'Performance analysis', definition: 'Setting and following measures of the cost, time and quality of an activity.' },
  { term: 'Non-value-added cost', definition: 'Cost of work that was done though the customer did not need it.' },
  { term: 'Intrinsic cost', definition: 'The normal cost of the work at normal capacity.' },
  { term: 'Legacy cost', definition: 'Cost that comes from inherited rules, habits and policies and adds nothing for the customer.' },
  { term: 'Activity dictionary', definition: 'A list of all the activities of a firm, each with a short description.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P16',
    unitId: 'P16-M4',
    unitTitle: 'Activity based management and just in time (JIT)',
    title: 'Activity based costing and management',
    summary:
      'Resources led into activities, rates on practical capacity and the cost of what is not used, what an order uses and what it changes, needless work in rupees, cost driver, activity and performance analysis, the effect of mix and batch size, and when the method pays.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
