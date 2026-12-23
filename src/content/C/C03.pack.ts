/**
 * C03 Classification of costs: the topic pack. The same cost seen from several sides: its nature,
 * whether it can be traced, its function, its behaviour, whether it was expected, who can control
 * it and whether it matters to a decision. Unit cost as output changes and the high-low split.
 */
import { formatRupees as r } from '@/engine/math/money';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';
import { cardMaker, handWritten, hwIds, lessonChecks } from './costing.helpers';

const T = 'C03';

const concepts: Concept[] = [
  { id: 'c1', title: 'By nature: material, employee cost, expenses', oneLiner: 'Goods used are material cost, what is given to employees is employee cost, and everything else is expenses.', links: ['c2'] },
  { id: 'c2', title: 'Direct and indirect', oneLiner: 'A direct cost can be traced to the cost object without undue effort; an indirect cost, or overhead, cannot.', links: ['c1', 'c3'] },
  { id: 'c3', title: 'By function', oneLiner: 'Production, administration, selling, distribution, and research and development: the work for which the cost is incurred.', links: ['c2'] },
  { id: 'c4', title: 'By behaviour', oneLiner: 'In total, fixed cost stays the same, variable cost follows output, and semi-variable cost does some of both.', links: ['c5'] },
  { id: 'c5', title: 'Unit cost and the high-low method', oneLiner: 'Fixed cost per unit falls as output rises. The change in cost divided by the change in output gives the variable part.', links: ['c4'] },
  { id: 'c6', title: 'Normal, abnormal and controllable', oneLiner: 'Expected costs belong to the product; unexpected ones are kept out. Control depends on the person and on the time allowed.', links: ['c7'] },
  { id: 'c7', title: 'Costs for decisions', oneLiner: 'Only what will differ between the choices matters: sunk costs do not count, and income given up does.', links: ['c6', 'c4'] },
];

/** The candle maker of the lesson; its figures are checked in the pack test. */
export const CANDLES = { fixed: 60000, variable: 25, low: 3000, high: 5000 } as const;
const unit = (q: number) => CANDLES.fixed / q + CANDLES.variable;
/** The power bill split in the lesson by the high-low method. */
export const POWER = { low: { units: 3000, cost: 21000 }, high: { units: 5000, cost: 29000 } } as const;
const rate = (POWER.high.cost - POWER.low.cost) / (POWER.high.units - POWER.low.units);
export const CANDLE_RESULT = {
  unitAtLow: unit(CANDLES.low),
  unitAtHigh: unit(CANDLES.high),
  powerRate: rate,
  powerFixed: POWER.high.cost - rate * POWER.high.units,
};

const checks = lessonChecks(T, [
  {
    conceptId: 'c2',
    difficulty: 'easy',
    text: 'The candle maker of the lesson pays a supervisor who looks after all the kinds of candle it makes. For one kind of candle, what is this salary?',
    hints: ['Can the salary be traced to one kind of candle?'],
    working: 'By nature it is employee cost. It serves all the products, so it is indirect.',
    explanation: 'It is an indirect employee cost, and so a part of overheads.',
    choices: [
      ['A direct employee cost', 'Took every salary in the factory as direct.', 'It would be direct only if the supervisor worked on that kind of candle alone.', 'key'],
      'An indirect employee cost',
      ['A direct expense', 'Classed a salary as an expense.', 'What is paid to employees is employee cost by nature.'],
      ['An indirect material cost', 'Took pay for the cost of goods.', 'Material cost is the cost of goods used.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'medium',
    text: 'Using the split found in the lesson, what will the power bill be in a month in which 4,000 candles are made?',
    hints: ['Fixed part plus ₹ 4 for each candle.'],
    working: '₹ 9,000 + ₹ 4 × 4,000 = ₹ 9,000 + ₹ 16,000 = ₹ 25,000.',
    explanation: 'The fixed ₹ 9,000 is payable at any output; the rest is ₹ 4 a candle. The bill will be ₹ 25,000.',
    choices: [
      ['₹ 16,000', 'Left out the fixed part.', 'The fixed ₹ 9,000 is payable whatever the output.', 'key'],
      ['₹ 28,000', 'Raised the April bill in proportion to output.', 'Only the variable part grows with output.'],
      ['₹ 23,200', 'Reduced the May bill in proportion to output.', 'The fixed part does not fall with output.'],
      '₹ 25,000',
    ],
  },
]);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**One cost, many labels**',
      'A candle maker spends money on wax, wages, rent, power and advertisements. The same rupee can be described in several ways, because different people ask different questions about it.',
      'Take the wax. It is a **material cost** (what was bought?), a **direct cost** (can it be traced to the candles?), a **production cost** (what work was it for?) and a **variable cost** (does it rise with output?).',
      'So a question on classification always needs a **basis**. First ask which question is being answered.',
    ].join('\n'),
  },
  {
    type: 'table',
    table: {
      caption: 'The main ways to classify a cost',
      head: ['Basis', 'The question', 'The classes'],
      rows: [
        ['Nature of expense', 'What was it spent on?', 'Material cost, employee cost, expenses'],
        ['Traceability', 'Can it be traced to the cost object?', 'Direct, indirect'],
        ['Function', 'For what work?', 'Production, administration, selling, distribution, research and development'],
        ['Behaviour', 'What happens when output changes?', 'Fixed, variable, semi-variable'],
        ['Production process', 'How are the goods made?', 'Job, batch, contract, process, joint'],
        ['Link with stock', 'Does it wait in stock until the goods are sold?', 'Product, period'],
        ['Normality', 'Was it expected?', 'Normal, abnormal'],
        ['Controllability', 'Can this manager influence it?', 'Controllable, uncontrollable'],
        ['Relevance', 'Will the decision change it?', 'Relevant, not relevant'],
      ],
    },
  },
  { type: 'check', question: checks[0] as Question },
  {
    type: 'example',
    title: 'Worked example: unit cost when output changes',
    md: [
      `The candle maker has fixed costs of ${r(CANDLES.fixed)} a month and a variable cost of ${r(CANDLES.variable)} a candle.`,
      `At 3,000 candles: fixed cost per candle is ${r(CANDLES.fixed)} ÷ 3,000 = ${r(20)}. Add ${r(25)}, and each candle costs **${r(CANDLE_RESULT.unitAtLow)}**.`,
      `At 5,000 candles: fixed cost per candle is ${r(CANDLES.fixed)} ÷ 5,000 = ${r(12)}. Add ${r(25)}, and each candle costs **${r(CANDLE_RESULT.unitAtHigh)}**.`,
      'The names describe the **total**. Per unit they seem to change places: the fixed cost per candle moves, and the variable cost per candle stays where it is.',
    ].join('\n'),
  },
  {
    type: 'steps',
    title: 'Splitting a semi-variable cost: the high-low method',
    steps: [
      { title: 'Pick the two ends', md: `April: 3,000 candles, power ${r(POWER.low.cost)}. May: 5,000 candles, power ${r(POWER.high.cost)}. Choose the months of lowest and highest **output**.` },
      { title: 'Find the variable part', md: `Change in cost ÷ change in output = ${r(8000)} ÷ 2,000 = ${r(CANDLE_RESULT.powerRate)} a candle.` },
      { title: 'Find the fixed part', md: `${r(POWER.high.cost)} − ${r(CANDLE_RESULT.powerRate)} × 5,000 = ${r(CANDLE_RESULT.powerFixed)}.` },
      { title: 'Check with the other month', md: `${r(CANDLE_RESULT.powerFixed)} + ${r(CANDLE_RESULT.powerRate)} × 3,000 = ${r(POWER.low.cost)}. It agrees.` },
    ],
  },
  { type: 'check', question: checks[1] as Question },
  {
    type: 'why',
    md: [
      '**Why does money already spent not count in a decision?**',
      `Suppose dye bought last year for ${r(9000)} has no other use, but it could be sold today for ${r(2000)}. A customer asks for coloured candles.`,
      `Whether the order is taken or refused, the ${r(9000)} is gone. It is the same on both sides, so it cannot help anyone choose. It is a **sunk cost**.`,
      `What does change is the ${r(2000)}: if the dye is used, it cannot be sold. That is the **opportunity cost** of using it, and it counts even though no bill will ever arrive for it.`,
    ].join('\n'),
  },
  {
    type: 'text',
    md: [
      '**Normal, abnormal and controllable**',
      'Some wax is always lost in pouring. This **normal** loss is part of making candles, so the good candles bear it.',
      'Wax lost in a fire is **abnormal**. Adding it to the cost of the candles would mislead, so it is kept out and charged to the costing profit and loss account.',
      'A cost is **controllable** by a particular person within a particular time. The foreman can control wasted wax but not the rent; the owners can change the rent when the lease ends.',
    ].join('\n'),
  },
  {
    type: 'text',
    md: [
      '**Joint costs and period costs**',
      'A dairy buys milk and separates it into cream and skimmed milk. The milk and the work up to that point are a **joint cost**: they are spent once, for both products together. Bottling the cream is not joint, because it is for the cream alone.',
      'A **product cost** goes with the goods. The wax in unsold candles is part of the stock, and reaches the profit figure only when the candles are sold. A **period cost**, such as the month’s advertising, is charged against the profit of that month, whether or not the candles are sold.',
    ].join('\n'),
  },
];

const card = cardMaker(T);
const cards = [
  card('c1', 'Classification by nature', 'Material cost, employee cost and expenses. The question is: what was the money spent on?', 'Wax is material, a pourer’s wage is employee cost, rent is an expense.', 'Leaving bonus or provident fund contributions out of employee cost.'),
  card('c1', 'Expenses (as a nature of cost)', 'Costs other than material cost and employee cost.', 'Rent, hire of equipment, royalty, and work done by outside firms.', 'Calling every cost an expense when the basis is nature.'),
  card('c2', 'Direct cost', 'A cost that can be traced to a cost object without undue effort. It may be material, employee cost or expenses.', 'Timber, a carpenter’s wages and a design fee, all for one order.', 'Forgetting direct expenses and stopping at material and wages.'),
  card('c2', 'Indirect cost (overhead)', 'A cost that is shared by several cost objects, or is too small to be worth tracing.', 'Lubricating oil, the supervisor’s salary and factory rent.', 'Thinking that overheads contain no material or wages.'),
  card('c2', 'Direct for one thing, indirect for another', 'Whether a cost is direct depends on what is being costed.', 'A foreman’s pay is direct for the department, and indirect for one of its many products.', 'Learning a fixed list of “direct costs”.'),
  card('c3', 'Production cost', 'From the supply of material to the primary packing of the product.', 'Machine power, a foreman’s wages, and the tube that holds the toothpaste.', 'Putting primary packing under distribution.'),
  card('c3', 'Selling cost and distribution cost', 'Selling costs create demand and win orders. Distribution costs store the finished goods and carry them to customers.', 'Commission and showroom rent are selling; delivery vans and the finished goods godown are distribution.', 'Mixing the two because both come after production.'),
  card('c4', 'Fixed cost', 'Its total stays the same within the usual range of output. Per unit it falls as output rises.', `Rent of ${r(60000)}: ${r(20)} each for 3,000 units, ${r(12)} each for 5,000.`, 'Saying that fixed cost per unit is fixed.'),
  card('c4', 'Variable cost', 'Its total moves in proportion to output. Per unit it stays the same.', `Wax at ${r(25)} a candle: ${r(25000)} for 1,000 candles, ${r(50000)} for 2,000.`, 'Saying that variable cost per unit changes with output.'),
  card('c4', 'Semi-variable cost', 'Has a fixed part and a variable part. It rises with output, but in a smaller proportion.', 'A phone bill with a rental and a charge for each call.', 'Expecting it to double when output doubles.'),
  card('c5', 'High-low method', 'Variable part per unit = change in cost ÷ change in output, between the months of highest and lowest output.', `Cost rises from ${r(21000)} to ${r(29000)} as output goes from 3,000 to 5,000: ${r(8000)} ÷ 2,000 = ${r(4)}.`, 'Dividing the highest cost by the highest output.'),
  card('c5', 'Finding the fixed part', 'Total cost of one month less its own variable cost.', `${r(29000)} − ${r(4)} × 5,000 = ${r(9000)}.`, 'Mixing the cost of one month with the output of the other.'),
  card('c6', 'Normal and abnormal cost', 'A normal cost is expected in usual conditions and is borne by the product. An abnormal cost is not expected and is kept out.', 'Wax lost in pouring is normal; wax lost in a fire is abnormal.', 'Loading the loss from a fire on the good units.'),
  card('c6', 'Controllable cost', 'A cost that a given manager can influence within a given time.', 'A foreman controls wasted material but not factory rent.', 'Calling a cost controllable or not without saying by whom.'),
  card('c7', 'Sunk cost', 'A cost already incurred that no decision can change. It is not relevant.', `A machine bought for ${r(90000)} that now has no use and no resale value.`, 'Going on with a poor plan because much has been spent on it.'),
  card('c7', 'Opportunity cost', 'The benefit of the best alternative given up. It is relevant although it is not in the books.', `A hall could be let for ${r(20000)} or ${r(26000)}. Using it yourself costs ${r(26000)}.`, 'Adding all the alternatives together.'),
  card('c7', 'Out-of-pocket and notional costs', 'An out-of-pocket cost needs a cash payment. A notional cost does not.', 'Hired labour is out-of-pocket; interest on the owner’s own capital is notional.', 'Counting depreciation as out-of-pocket.'),
  card('c2', 'Joint cost', 'A cost incurred for two or more products together, before they separate.', 'The milk from which a dairy gets both cream and skimmed milk.', 'Calling the cost of finishing one of the products joint.'),
  card('c3', 'Product cost and period cost', 'A product cost stays with the goods, in stock, until they are sold. A period cost is charged to the profit of the period in which it is incurred.', 'Wax is a product cost of candles; the month’s advertising is a period cost.', 'Carrying advertising or office rent in the value of unsold stock.'),
];

const handwritten: Question[] = handWritten(T, [
  {
    conceptId: 'c3',
    difficulty: 'easy',
    text: 'A sauce maker buys glass bottles for the sauce, and large wooden boxes used only to send the bottles to distant towns. How are the two costs classified by function?',
    hints: ['Can the sauce be sold without the bottle? Can it be sold without the box?'],
    working: 'The bottle is primary packing, the last step of production. The box is needed only for transport.',
    explanation: 'Bottles are a production cost and boxes a distribution cost.',
    choices: [
      ['Both are distribution costs', 'Treated all packing as distribution.', 'Without the bottle the sauce is not ready for sale, so the bottle belongs to production.', 'key'],
      ['Both are production costs', 'Treated all packing as production.', 'The box is used only for transport, after production is over.'],
      'Bottles production, boxes distribution',
      ['Bottles selling, boxes production', 'Mixed up the purposes of the two.', 'The bottle holds the product and the box carries it to buyers.'],
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'medium',
    text: 'At 1,000 units a cost is ₹ 12 a unit. At 2,000 units the same cost is ₹ 6 a unit. How does this cost behave?',
    hints: ['Work out the total at both levels.'],
    working: '1,000 × ₹ 12 = ₹ 12,000 and 2,000 × ₹ 6 = ₹ 12,000. The total has not changed.',
    explanation: 'The total is ₹ 12,000 at both levels, so the cost is fixed.',
    choices: [
      ['It is variable', 'Judged by the cost per unit, which changes.', 'The names describe the total. The total here does not move.', 'key'],
      ['It is semi-variable', 'Took the falling unit cost as a sign of a mixed cost.', 'A semi-variable cost would rise in total; this one stays at ₹ 12,000.'],
      ['It cannot be known from these figures', 'Did not work out the totals.', 'Units and cost per unit are enough to find both totals.'],
      'It is fixed',
    ],
  },
  {
    conceptId: 'c2',
    difficulty: 'medium',
    text: 'A hospital finds the cost of its eye department, and also the cost of each eye operation. The head nurse works only in the eye department and helps with all its patients. How is the head nurse’s salary classified?',
    hints: ['Take the two cost objects one at a time.'],
    working: 'The whole salary belongs to the department. It cannot be traced to any one operation.',
    explanation: 'It is direct for the department and indirect for one operation.',
    choices: [
      'Direct for the department, indirect for an operation',
      ['Direct for both', 'Assumed that a direct cost is direct for everything.', 'The salary covers all patients and cannot be traced to one operation.', 'key'],
      ['Indirect for both', 'Assumed that a salary is always indirect.', 'The head nurse works only in this department, so the whole salary can be traced to it.'],
      ['Indirect for the department, direct for an operation', 'Reversed the two cost objects.', 'The wider the cost object, the more costs can be traced to it.'],
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'complex',
    text: 'A firm has spent ₹ 3,00,000 on a new product. Finishing it will cost a further ₹ 1,20,000 and the product will then bring in ₹ 1,80,000. If the work stops now, nothing more is spent or earned. What should the firm do on these figures?',
    hints: ['Which of the amounts will be the same whatever is decided?'],
    working: 'The ₹ 3,00,000 is sunk. From today, finishing brings ₹ 1,80,000 − ₹ 1,20,000 = ₹ 60,000 more than stopping.',
    explanation: 'Finish the product: it leaves the firm ₹ 60,000 better off than stopping.',
    choices: [
      ['Stop, because the total loss will be ₹ 2,40,000', 'Included the sunk cost.', 'If the work stops the loss is ₹ 3,00,000, which is ₹ 60,000 worse.', 'key'],
      'Finish, because it is ₹ 60,000 better than stopping',
      ['Stop, because ₹ 1,20,000 will be saved', 'Counted the cost saved but not the income lost.', 'Stopping also gives up ₹ 1,80,000 of income.'],
      ['Finish, because ₹ 3,00,000 has already been spent', 'Let the sunk cost decide.', 'The choice is right but the reason is not: past spending is the same either way.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'complex',
    text: 'A cost was ₹ 40,000 when 2,000 units were made and ₹ 52,000 when 3,000 units were made. How much of it is fixed?',
    conventions: ['The cost has one fixed part and a variable part that is the same for every unit.'],
    hints: ['Find the variable part per unit from the change.'],
    working: '₹ 12,000 ÷ 1,000 = ₹ 12 a unit. ₹ 40,000 − ₹ 12 × 2,000 = ₹ 16,000.',
    explanation: 'The variable part is ₹ 12 a unit, so ₹ 24,000 of the first cost is variable and ₹ 16,000 is fixed.',
    choices: [
      ['₹ 12,000', 'Gave the change in cost.', 'The change is the variable cost of the extra 1,000 units.', 'key'],
      ['₹ 24,000', 'Gave the variable cost of 2,000 units.', 'The fixed part is what remains of the ₹ 40,000.'],
      '₹ 16,000',
      ['₹ 28,000', 'Took the variable cost of 2,000 units away from the cost of 3,000 units.', 'Cost and output must belong to the same level.'],
    ],
  },
]);

const ladder = [
  lessonLevel(T, 1, 'Lesson: one cost, many labels'),
  cardsLevel(T, 2, 'Cards: the classes of cost'),
  questionLevel(T, 3, 'recognition', 'Spot the class', 10, 0.8, {
    templateIds: ['C03.nature-of-expense', 'C03.basis-of-classification', 'C03.direct-or-indirect', 'C03.function-of-cost', 'C03.behaviour-of-cost', 'C03.normal-or-abnormal'],
    handwrittenIds: hwIds(T, 1),
  }),
  questionLevel(T, 4, 'practice', 'First practice', 10, 0.7, { kinds: ['mcq'], difficulty: ['easy'] }),
  questionLevel(T, 5, 'guided', 'Guided practice', 8, 0.7, { kinds: ['mcq'], difficulty: ['medium'], handwrittenIds: hwIds(T, 2) }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Functions, control and decisions', 10, 0.7, {
    templateIds: ['C03.example-of-a-function', 'C03.true-normal-and-controllable', 'C03.costs-for-decisions', 'C03.tf-costs-for-decisions', 'C03.true-about-behaviour'],
    handwrittenIds: hwIds(T, 3),
  }),
  questionLevel(T, 7, 'medium', 'Working with the figures', 10, 0.7, {
    templateIds: ['C03.total-direct-cost', 'C03.selling-or-distribution-total', 'C03.behaviour-from-a-table', 'C03.unit-cost-when-output-changes', 'C03.high-low-variable-rate', 'C03.cost-of-abnormal-idle-time', 'C03.opportunity-cost-of-a-choice'],
  }),
  questionLevel(T, 8, 'complex', 'Harder questions', 8, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 4, 5) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: exam pace', 20, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 72 }),
];

const glossary = [
  { term: 'Material cost', definition: 'The cost of goods used, whether they go into the product or not.' },
  { term: 'Employee cost', definition: 'Wages, salaries and benefits given to employees for their work.' },
  { term: 'Expenses', definition: 'Costs other than material cost and employee cost.' },
  { term: 'Direct cost', definition: 'A cost that can be traced to a cost object without undue effort.' },
  { term: 'Overhead', definition: 'The total of indirect material, indirect employee cost and indirect expenses.' },
  { term: 'Primary packing', definition: 'Packing without which the product cannot be sold or handled, such as a bottle.' },
  { term: 'Joint cost', definition: 'A cost incurred for two or more products together, before they separate.' },
  { term: 'Product cost', definition: 'A cost of making the goods, which stays in the value of stock until they are sold.' },
  { term: 'Period cost', definition: 'A cost charged to the profit of the period and never carried in stock.' },
  { term: 'Fixed cost', definition: 'A cost whose total does not change with output within the usual range.' },
  { term: 'Variable cost', definition: 'A cost whose total changes in proportion to output.' },
  { term: 'Semi-variable cost', definition: 'A cost with a fixed part and a variable part.' },
  { term: 'High-low method', definition: 'Splitting a semi-variable cost by comparing the periods of highest and lowest output.' },
  { term: 'Abnormal cost', definition: 'An unexpected, irregular cost that is kept out of the cost of the product.' },
  { term: 'Controllable cost', definition: 'A cost that a given manager can influence within a given time.' },
  { term: 'Relevant cost', definition: 'A future cost that differs between the choices.' },
  { term: 'Sunk cost', definition: 'A cost already incurred that no decision can change.' },
  { term: 'Differential cost', definition: 'The change in total cost between two choices or two levels of output.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P02',
    unitId: 'P02-M4',
    unitTitle: 'Fundamentals of cost accounting',
    title: 'Classification of costs',
    summary:
      'Costs grouped by nature, traceability, function, behaviour, normality, controllability and relevance to a decision: material, employee cost and expenses, direct cost and overheads, fixed, variable and semi-variable costs, unit cost as output changes, the high-low method, and sunk and opportunity costs.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
