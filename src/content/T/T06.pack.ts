/**
 * T06 Material requirements and manufacturing resource planning: the topic pack. Dependent demand, the three inputs,
 * the product tree, gross to net at each level, orders set back in time, the planning table, and the step to MRP II.
 */
import { planItem, requirements, totalLead, type Tree } from '@/engine/operations/mrp';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';
import { productTree } from './T06.drawing';

const T = 'T06';

const concepts: Concept[] = [
  { id: 'c1', title: 'Dependent and independent demand', oneLiner: 'Customers decide on products. The plan for products decides on parts.', links: ['c2', 'c3'] },
  { id: 'c2', title: 'Three inputs of MRP', oneLiner: 'Master schedule, bill of materials and inventory records.', links: ['c3', 'c4'] },
  { id: 'c3', title: 'The product tree', oneLiner: 'Multiply down a branch, and add where branches meet.', links: ['c2', 'c4'] },
  { id: 'c4', title: 'Gross and net requirement', oneLiner: 'Take off stock and orders at each level before going down.', links: ['c3', 'c6'] },
  { id: 'c5', title: 'Lead times', oneLiner: 'Count back from the week of need to the week of the order.', links: ['c4', 'c6'] },
  { id: 'c6', title: 'The planning table', oneLiner: 'Need, receipts, stock and orders, week by week.', links: ['c4', 'c5'] },
  { id: 'c7', title: 'From MRP to MRP II', oneLiner: 'Capacity, feedback and money join the plan for parts.', links: ['c2', 'c6'] },
];

// ---------------------------------------------------------------- worked figures: a maker of office chairs

const n = (x: number) => x.toLocaleString('en-IN');

export const TREE: Tree = {
  chair: [{ part: 'base', per: 1 }, { part: 'armrest', per: 2 }],
  base: [{ part: 'castor', per: 5 }, { part: 'spring', per: 1 }],
};
export const STOCK = { chair: 20, base: 40, castor: 150 };
export const NEEDS = requirements(TREE, 'chair', 200, STOCK);
export const LEAD = { chair: 1, base: 2, armrest: 3, castor: 1, spring: 4 };
export const WAY = totalLead(TREE, LEAD, 'chair');

const WEEKS = [1, 2, 3, 4, 5, 6, 7, 8];
/** Chairs still to be made: 60 for week 4, 80 for week 6 and 40 for week 8. */
export const CHAIRS = [0, 0, 0, 60, 0, 80, 0, 40];
export const FINAL = planItem({ gross: CHAIRS, onHand: 0, lead: LEAD.chair });
export const BASES = planItem({ gross: FINAL.releases, onHand: STOCK.base, lead: LEAD.base });
export const CASTOR_NEED = BASES.releases.map((x) => x * 5);
export const CASTORS = planItem({ gross: CASTOR_NEED, onHand: STOCK.castor, lead: LEAD.castor, lot: 200 });

/** One row for each week, so that the table fits a phone. The first row holds the stock at hand. */
const planTable = (gross: readonly number[], p: ReturnType<typeof planItem>, onHand: number, caption: string) => {
  const cell = (x: number | undefined) => (x ? n(x) : '–');
  return {
    caption,
    head: ['Week', 'Gross need', 'Net need', 'Planned receipt', 'Stock at end', 'Planned order'],
    rows: [
      ['Start', '–', '–', '–', n(onHand), '–'],
      ...WEEKS.map((w, i) => [String(w), cell(gross[i]), cell(p.net[i]), cell(p.receipts[i]), cell(p.stock[i]), p.releases[i] ? `**${n(p.releases[i])}**` : '–']),
    ],
  };
};

const drawing = productTree([
  { x: 150, level: 0, name: 'Chair' },
  { x: 90, level: 1, name: 'Base', note: '× 1', under: 0 },
  { x: 250, level: 1, name: 'Armrest', note: '× 2', under: 0 },
  { x: 48, level: 2, name: 'Castor', note: '× 5', under: 1 },
  { x: 150, level: 2, name: 'Gas spring', note: '× 1', under: 1 },
]);

const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c4',
    difficulty: 'medium',
    text: 'The chair maker of the lesson finds 10 more finished chairs in a corner of the store, 30 in all instead of 20. How many castors fewer have to be ordered?',
    hints: ['What does one finished chair hold?'],
    working: 'One chair saves one base, and one base saves 5 castors: 10 × 1 × 5 = 50.',
    explanation: '50 castors. The net requirement falls from 550 to 500. Stock at the top of the tree saves work and parts at all levels below.',
    choices: [
      ['10 castors', 'Counted a chair as one part.', 'Each chair already rolls on 5 castors.', 'key'],
      '50 castors',
      ['None, as chairs are not castors', 'Overlooked what is inside a chair.', '10 chairs fewer have to be made, with all their parts.'],
      ['100 castors', 'Multiplied by 2 as well.', 'Two armrests go into a chair, but only one base.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'medium',
    text: 'In the lesson, bases take two weeks to make. A new machine cuts this to one week. When does the lot for week 5 have to be started, and when must its castors be there?',
    hints: ['The castors are needed when the work on the bases starts.'],
    working: '5 − 1 = 4.',
    explanation: 'Both in week 4 instead of week 3. A shorter lead time lets all orders below move closer to the day of use, and the stock waits for less time.',
    choices: [
      ['Start in week 4, castors in week 5', 'Took the end of the work for its start.', 'Without castors, nobody can start on the bases.', 'key'],
      ['Start in week 3, castors in week 3', 'Went on with the old lead time.', 'One week is enough now.'],
      ['Start in week 6, castors in week 5', 'Counted forward.', 'The lot has to be ready in week 5.'],
      'Start in week 4, castors in week 4',
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**Two kinds of demand**',
      'How many cups of tea will your guests drink? You can only guess. How much milk do you need for 20 cups? That you can work out. The cups are **independent demand**: people outside decide. The milk is **dependent demand**: it follows from the plan for the cups.',
      '',
      'For parts and materials, there is no need to guess from past sales. **Material requirements planning (MRP)** works out for each part **what** is needed, **how much** and **when**.',
      '',
      '**It needs three inputs**',
      '- **Master production schedule:** which finished products, how many, in which week.',
      '- **Bill of materials:** what goes into one unit of a product, level by level.',
      '- **Inventory records:** stock, units on order, and the lead time of each item.',
      '',
      '**It gives** planned orders to suppliers and to the own shops, with dates, and hints to hurry an order, to put it off or to cancel it.',
    ].join('\n'),
  },
  {
    type: 'diagram',
    svg: drawing,
    alt: 'Product tree of an office chair in three levels. Level 0: chair. Level 1: one base and two armrests. Level 2, under the base: five castors and one gas spring.',
  },
  {
    type: 'steps',
    title: 'How many castors for 200 chairs?',
    steps: [
      { title: 'Start at the top', md: `200 chairs are wanted, and ${STOCK.chair} stand in the store. So **${n(NEEDS.chair?.net as number)}** have to be made.` },
      { title: 'One level down', md: `${n(NEEDS.chair?.net as number)} chairs need ${n(NEEDS.base?.gross as number)} bases. This is the **gross requirement**. ${STOCK.base} are in stock. **Net requirement: ${n(NEEDS.base?.net as number)}.**` },
      { title: 'Down again', md: `${n(NEEDS.base?.net as number)} bases need ${n(NEEDS.base?.net as number)} × 5 = ${n(NEEDS.castor?.gross as number)} castors. ${STOCK.castor} are in stock. **Net requirement: ${n(NEEDS.castor?.net as number)}.**` },
      { title: 'What if stock is taken off only at the end?', md: `200 × 5 − 150 = 850 castors would be ordered, or 300 too many. They are inside the 20 chairs and the 40 bases already: (20 + 40) × 5 = 300.` },
      { title: 'A part in several places', md: 'If the same screw is used at two levels or in two products, all its needs are added up first. Then its stock is taken off **once**.' },
    ],
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'example',
    title: 'Worked example: the planning table for bases',
    md: [
      'The 180 chairs are due in three lots: 60 in week 4, 80 in week 6 and 40 in week 8. Assembly takes one week, so it starts in weeks 3, 5 and 7. **The bases must be there at that time.** This gives the gross requirement, in the first column of figures. Making bases takes two weeks.',
      '',
      '**Read a row from left to right.** Week 3: 60 bases are needed, 40 are left from week 2, so 20 are missing. They must come in week 3.',
      '**Then step back by the lead time.** For a receipt in week 3, the order goes out in week 3 − 2 = 1. It stands in the last column of row 1.',
      'In books and in the exam, the weeks mostly run across the top, with one line for each kind of figure. The figures are the same.',
      '',
      `Together, ${BASES.releases.filter((x) => x > 0).join(' + ')} = ${n(BASES.releases.reduce((a, b) => a + b, 0))} bases are ordered. This is the net requirement found before, now with its dates. All figures are for the start of the week, and orders are made **lot for lot**: just what is missing.`,
    ].join('\n'),
    table: planTable(FINAL.releases, BASES, STOCK.base, 'Bases: 40 in stock, lead time two weeks, lot for lot'),
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'example',
    title: 'One level down, with lots of a fixed size',
    md: [
      'The planned orders of the bases are the need for castors: 20 bases in week 1 need 100 castors in week 1, and so on. The supplier sends castors in packs of 200 and takes one week.',
      '',
      'Week 3 needs 400, and 50 are left. **350 are missing, so two packs come: 400.** The 50 left over wait for the next lot. Whole packs keep some stock in the store, but they save orders.',
      '',
      '**How to choose the lot?** Lot for lot holds no stock, but has many set-ups. Large lots save set-ups, but units wait. Compare the two costs, as for any batch.',
    ].join('\n'),
    table: planTable(CASTOR_NEED, CASTORS, STOCK.castor, 'Castors: 150 in stock, lead time one week, packs of 200'),
  },
  {
    type: 'text',
    md: [
      '**From MRP to MRP II**',
      '- **MRP** plans parts and dates. It takes for granted that the works has the hours to make them.',
      '- **Closed-loop MRP** checks the hours of each machine against the planned orders, and lets actual results flow back. If a press is overloaded, the plan is changed.',
      '- **MRP II, manufacturing resource planning,** adds sales, purchasing, costs and cash. The plan in units also becomes a plan in rupees, and all departments work with the same figures. It can answer: “What if we take this order?”',
      '- **ERP** carries the idea on to the whole firm, with staff, customers and several works.',
      '',
      '**What it brings:** less stock, fewer missing parts, dates that can be kept, early warning.',
      '**What it asks for:** correct bills and stock records, true lead times, a master schedule that can be met, training, and people who keep to the plan.',
    ].join('\n'),
  },
  {
    type: 'why',
    md: [
      '**Why not simply reorder when the bin runs low?**',
      'You eat rice every day. When the tin is nearly empty, you buy more. That works, as the need is even. But suppose you bake one large cake every second month. A tin of raisins kept full all the time makes little sense. You look at the date of the cake and buy the raisins just before it. Parts are like the raisins: nil for weeks, and then a whole lot at once.',
    ].join('\n'),
  },
];

// ---------------------------------------------------------------- cards

const card = cardMaker(T);
const cards = [
  card('c1', 'Independent demand', 'Demand that comes from customers. It has to be forecast.', 'Office chairs, spare castors for the shop.', 'Thinking that spare parts always have dependent demand.'),
  card('c1', 'Dependent demand', 'Demand for an item that follows from the plan for another item. It is worked out.', '180 chairs need 360 armrests.', 'Forecasting parts from last year’s use.'),
  card('c1', 'Three questions that MRP answers', 'What is needed, how much, and when.', '550 castors: 350 for week 3, 200 for week 5.', 'Forgetting the “when”.'),
  card('c2', 'Master production schedule', 'The finished products that are to be ready, with their numbers and weeks.', '60 chairs in week 4, 80 in week 6.', 'Filling it with more than the works can make.'),
  card('c2', 'Bill of materials', 'What goes into one unit of a product, with quantities, level by level.', 'Chair: 1 base, 2 armrests. Base: 5 castors, 1 gas spring.', 'Failing to put in a change of design.'),
  card('c2', 'Inventory records in MRP', 'Stock, units on order and lead time of each item.', 'Castors: 150 in stock, one week.', 'Trusting records that nobody has counted for a year.'),
  card('c2', 'Results of MRP', 'Planned orders to buy or make, with dates, and hints to hurry, put off or cancel orders.', '“Order 400 castors in week 2.”', 'Taking the bill of materials for a result.'),
  card('c3', 'Quantity through several levels', 'Multiply down each branch. Add the branches in which the part is found.', '1 base × 5 castors = 5 in a chair.', 'Adding along a branch.'),
  card('c3', 'Level 0', 'The finished product. The parts that go straight into it are at level 1.', 'Chair at 0, base at 1, castor at 2.', 'Counting from the raw material upward.'),
  card('c4', 'Net requirement', 'Gross requirement − usable stock − units on order that come in time. Safety stock is not usable.', '60 − 40 = 20 bases.', 'Leaving out units that are on their way.'),
  card('c4', 'Why is stock taken off at each level?', 'A finished unit in stock already holds all its parts. So it saves them all.', '20 chairs hold 100 castors.', 'Taking off all stocks at the end, piece by piece.'),
  card('c5', 'Week of the planned order', 'Week of need − lead time.', 'Need in week 3, two weeks of work: order in week 1.', 'Counting forward.'),
  card('c5', 'Time from the first order to the finished product', 'The longest way through the tree, with the times along it added up.', `Chair 1 + base 2 + gas spring 4 = ${WAY} weeks.`, 'Adding the times of all parts.'),
  card('c6', 'Lines of a planning table', 'Gross requirement, receipts on order, stock, net requirement, planned receipts, planned orders.', 'On paper, weeks run across the top. On a phone, each week is a row.', 'Entering the order in the week of its receipt.'),
  card('c6', 'Lot for lot', 'Each order is for just what is missing. No stock is left, but each lot needs a set-up.', '20, 80 and 40 bases.', 'Using it when a set-up costs far more than some weeks of stock.'),
  card('c6', 'What do the planned orders of a parent do?', 'Multiplied by the number for one unit, they are the gross requirement of the part in the same week.', '20 bases started in week 1 need 100 castors in week 1.', 'Taking the week in which the parent is finished.'),
  card('c7', 'Closed-loop MRP', 'MRP with a check of capacity and with feedback from the shop floor.', 'The press is short of 25 hours, so a lot moves to week 11.', 'Thinking that MRP checks hours by itself.'),
  card('c7', 'MRP II', 'Manufacturing resource planning: one plan for production, sales, purchasing, capacity and finance.', 'Cash for material in May, taken from the planned orders.', 'Taking it for a second run of MRP.'),
];

// ---------------------------------------------------------------- hand-written questions

const written: WrittenQuestion[] = [
  {
    conceptId: 'c1',
    difficulty: 'easy',
    text: 'A works makes scooters and also sells spare mirrors to garages. Two mirrors go on each new scooter. How should the need for mirrors be found?',
    hints: ['Two groups of people need mirrors. Which of them can be reckoned with exactly?'],
    working: 'New scooters: planned number × 2. Garages: forecast.',
    explanation: 'Both parts are added. The mirrors for new scooters are dependent demand and are worked out. The spare ones are independent demand and have to be forecast.',
    choices: [
      ['By a forecast from the mirrors used in the last years', 'Guessed what can be worked out.', 'The plan for scooters tells the larger part exactly.', 'key'],
      'By the plan for scooters × 2, plus a forecast for garages',
      ['By the plan for scooters × 2 alone', 'Left out the garages.', 'Their demand comes on top.'],
      ['By the plan for scooters × 2, plus 2 for each garage', 'Made up a rule for the garages.', 'How many a garage buys depends on its customers.'],
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'medium',
    text: 'Week 5 needs 300 units of a part. 120 are in stock, and 100 on order will come in week 6. What is the net requirement of week 5?',
    hints: ['Which of the units are there in week 5?'],
    working: '300 − 120 = 180. The 100 units come a week too late.',
    explanation: '180 units. Units on order count only if they come in time. The planner could ask the supplier to send the 100 units a week earlier. Then only 80 would be missing.',
    choices: [
      ['80 units', 'Counted units that come after the need.', 'In week 5, the 100 units are still on their way.', 'key'],
      ['300 units', 'Took the gross requirement.', '120 units are in stock.'],
      '180 units',
      ['200 units', 'Took off the units on order, and not the stock.', 'It is the other way round: the stock is there, the order is not.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'complex',
    text: 'A lot of 200 drawers is planned to be ready in week 8. Making them takes two weeks. Each drawer needs 2 runners. In which week do the 400 runners appear as gross requirement?',
    hints: ['When does somebody need the runners in hand?'],
    working: '8 − 2 = 6.',
    explanation: 'In week 6, when the work on the drawers starts. The lead time of the runners themselves is taken off later, in their own table.',
    choices: [
      ['In week 8, when the drawers are ready', 'Took the end of the work for its start.', 'By then, the runners must have been fitted.', 'key'],
      ['In week 10, two weeks after the drawers', 'Counted forward.', 'Parts are needed before the product is made.'],
      ['In week 5, one week before the work starts', 'Took off a lead time for the runners as well.', 'This gives the week of their order, and not of their need.'],
      'In week 6, when the drawers are started',
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'complex',
    text: 'Needs of the next three weeks: 100, 20 and 150 units. A set-up costs ₹ 600, and each unit carried over to the next week costs ₹ 4. The planner makes 120 units for weeks 1 and 2 together, and 150 in week 3. Is this better than lot for lot?',
    hints: ['What does one set-up less save, and what does the stock cost?'],
    working: 'One set-up less: ₹ 600. Stock: 20 units for one week = ₹ 80.',
    explanation: 'Yes, by ₹ 520. It pays to join a small need to the lot before it. To put week 3 into the same lot would cost 150 × 2 weeks × ₹ 4 = ₹ 1,200 and save only ₹ 600.',
    choices: [
      'Yes, as it saves ₹ 600 and costs ₹ 80',
      ['No, as lot for lot holds no stock', 'Looked at one of the two costs.', 'The set-up saved is worth far more than the stock costs.', 'key'],
      ['No, as 120 units for a week cost ₹ 480', 'Charged the units of week 1 as well.', 'They are used at once. Only 20 units wait.'],
      ['Yes, but one lot for all three weeks would be better still', 'Joined too much.', 'The 150 units would wait for two weeks, at ₹ 1,200.'],
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'medium',
    text: 'What does MRP II have that simple MRP does not?',
    hints: ['Think of hours, of rupees and of the other departments.'],
    working: 'MRP: parts and dates. MRP II: also capacity, feedback, sales and finance.',
    explanation: 'It ties the plan for parts to capacity, sales and finance. Bills of materials, lead times and net requirements are found in both.',
    choices: [
      ['A bill of materials for each product', 'Named an input of simple MRP.', 'Without it, no part could be planned at all.', 'key'],
      ['Orders that are set back by the lead time', 'Named a step of simple MRP.', 'Finding the dates is a part of it from the beginning.'],
      ['A larger computer, with the same functions', 'Took it for a question of size.', 'It covers more tasks, and not only more parts.'],
      'Capacity, sales and finance in the same plan',
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

// ---------------------------------------------------------------- ladder

const ladder = [
  lessonLevel(T, 1, 'Lesson: every part in its week'),
  cardsLevel(T, 2, 'Cards: inputs, levels and the table'),
  questionLevel(T, 3, 'recognition', 'Demand, inputs and results', 10, 0.8, {
    templateIds: ['T06.which-demand', 'T06.which-record', 'T06.products-from-the-stock'],
    handwrittenIds: hwIds(T, 1),
  }),
  questionLevel(T, 4, 'practice', 'Trees, net needs and weeks', 10, 0.7, {
    templateIds: ['T06.parts-for-an-order', 'T06.net-requirement', 'T06.week-of-the-order', 'T06.products-from-the-stock'],
  }),
  questionLevel(T, 5, 'guided', 'Down the levels and along the weeks', 8, 0.7, {
    templateIds: ['T06.dependent-and-independent-need', 'T06.net-through-the-levels', 'T06.gross-from-the-level-above', 'T06.first-order', 'T06.first-week-without-cover'],
  }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Orders, dates and capacity', 10, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['medium'], handwrittenIds: hwIds(T, 2, 5) }),
  questionLevel(T, 7, 'complex', 'Shared parts, long ways and lots', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 3, 4) }),
  questionLevel(T, 8, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 9, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 180 }),
];

const glossary = [
  { term: 'Material requirements planning (MRP)', definition: 'Working out from the plan for finished products which parts are needed, how many and when.' },
  { term: 'Dependent demand', definition: 'Demand for an item that follows from the plan for another item.' },
  { term: 'Independent demand', definition: 'Demand that comes from customers and has to be forecast.' },
  { term: 'Master production schedule', definition: 'The list of finished products that are to be ready, with numbers and weeks.' },
  { term: 'Bill of materials', definition: 'The list of all that goes into one unit of a product, level by level; drawn, it is a product tree.' },
  { term: 'Gross requirement', definition: 'The number of units needed in a week, before stock and orders are taken off.' },
  { term: 'Net requirement', definition: 'The units still missing after usable stock and receipts on order have been taken off.' },
  { term: 'Lead time', definition: 'The time from the order of an item until it can be used.' },
  { term: 'Lot for lot', definition: 'A rule by which each order is for just the units that are missing.' },
  { term: 'Closed-loop MRP', definition: 'Material planning with a check of capacity and with feedback from the shop floor.' },
  { term: 'Manufacturing resource planning (MRP II)', definition: 'One plan that joins production with sales, purchasing, capacity and finance.' },
  { term: 'Enterprise resource planning (ERP)', definition: 'One system with one database for all functions of a firm.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P09',
    unitId: 'P09-M2',
    unitTitle: 'Operations planning',
    title: 'Material requirements and manufacturing resource planning',
    summary:
      'Which parts are needed, how many and when: dependent demand, the product tree, net requirement at each level, lead times, planning tables over weeks with lot sizes, and the step to a plan for the whole firm.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
