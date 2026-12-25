/**
 * K25 Backflush accounting: the topic pack. Entries made late and worked back from the output: four choices of trigger points, conversion
 * cost under- or over-allocated, stock in the books under each choice, material by the bill of materials, and when the method misleads.
 */
import { backflush, fullCostStock, type TriggerPoints } from '@/engine/strategic/backflush';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';

const T = 'K25';

const concepts: Concept[] = [
  { id: 'c1', title: 'Where the method fits', oneLiner: 'Quick flow, little stock, like units and a standard that can be trusted.', links: ['c2', 'c7'] },
  { id: 'c2', title: 'Trigger points', oneLiner: 'The events at which the books make an entry: purchase, completion or sale.', links: ['c3', 'c5'] },
  { id: 'c3', title: 'The entries', oneLiner: 'Units at the trigger point × standard cost, credited to material and conversion.', links: ['c2', 'c4'] },
  { id: 'c4', title: 'Conversion cost left over', oneLiner: 'Spent less charged to goods is under-allocated. It goes to cost of goods sold.', links: ['c3', 'c5'] },
  { id: 'c5', title: 'Stock in the books', oneLiner: 'Each choice of points keeps another part of the stock in the books.', links: ['c2', 'c7'] },
  { id: 'c6', title: 'Material worked back', oneLiner: 'Output × bill of materials, with the normal loss. A count shows the rest.', links: ['c3', 'c7'] },
  { id: 'c7', title: 'When the books mislead', oneLiner: 'If stock is not small, cost is charged too early and stock is missing.', links: ['c5', 'c1'] },
];

// ---------------------------------------------------------------- the worked example

/** Revati Scales in its first month. */
export const MONTH = { bought: 660_000, made: 2000, sold: 1900, material: 300, conversion: 200, spent: 415_000 } as const;
/** At the end: material for 100 scales in the store, 100 scales in process, half done, and 100 finished ones. */
export const LEFT = { rawMaterial: 30_000, inProcess: 100, donePercent: 50, finished: 100 } as const;
export const CHOICES: readonly (readonly [string, TriggerPoints])[] = [['A', 'purchase and completion'], ['B', 'purchase and sale'], ['C', 'completion'], ['D', 'sale']];
export const BOOKS = CHOICES.map(([name, points]) => ({ name, ...backflush(points, MONTH) }));
export const FULL = fullCostStock({ ...LEFT, material: MONTH.material, conversion: MONTH.conversion });
export const FULL_COGS = MONTH.bought + MONTH.spent - FULL.total;

const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });
const inr = (n: number) => n.toLocaleString('en-IN');

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c4',
    difficulty: 'medium',
    text: 'In the worked example, Revati Scales moves from choice A to choice B. Conversion cost charged to goods falls from ₹ 4,00,000 to ₹ 3,80,000. What does this do to the profit of June?',
    hints: ['₹ 4,15,000 was spent in both cases. Which part of it stays in stock?'],
    working: 'Under-allocated: ₹ 15,000 in choice A, ₹ 35,000 in choice B. In B the 100 unsold scales carry no conversion cost: 100 × ₹ 200 = ₹ 20,000.',
    explanation: 'It falls by ₹ 20,000. What is not charged to goods is not lost from the books. It goes to cost of goods sold at the end of the month, and no longer waits in the stock of finished scales.',
    choices: [
      ['It rises by ₹ 20,000, as less cost is charged to goods', 'Forgot the cost that is left over.', 'The under-allocated cost goes to cost of goods sold too, and it rises by more.', 'key'],
      ['It stays the same, as the same sum was spent', 'Looked at the spending only.', 'What matters is how much of it waits in the stock.'],
      'It falls by ₹ 20,000, as unsold scales carry no conversion cost',
      ['It falls by ₹ 35,000, the whole under-allocated cost', 'Took the level for the change.', '₹ 15,000 were under-allocated before as well.'],
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'medium',
    text: 'Revati Scales now thinks of choice D, the sale as the only trigger point. When is this safe?',
    hints: ['What do the books of choice D show at the end of a month?'],
    working: 'Choice D has no stock account. In June it would leave out stock of ₹ 1,20,000, among it material worth ₹ 90,000.',
    explanation: 'It is safe when hardly anything is left at the end of the month. If parts come each morning and scales leave each evening, all choices show nearly the same figures, and D needs the fewest entries.',
    choices: [
      ['When the actual conversion cost agrees with the standard', 'Looked at the wrong gap.', 'Even then the stock on hand would be missing from the books.', 'key'],
      'When almost no stock of any kind is on hand at the month’s end',
      ['When the firm sells more than it did in June', 'Took high sales for low stock.', 'A firm that sells much may still hold much.'],
      ['When suppliers give longer credit', 'Mixed up debts and stock.', 'The debts too would be missing from these books.'],
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

/** Rows: ways of booking. Columns: events. A dot is an entry that brings cost into the books or charges it to goods. */
const COLUMNS = [['Purchase', 136], ['Start', 198], ['Completion', 262], ['Sale', 326]] as const;
export const DOTS = [['Step by step', [0, 1, 2, 3]], ['Choice A', [0, 2]], ['Choice B', [0, 3]], ['Choice C', [2]], ['Choice D', [3]]] as const;
const dotSvg =
  '<svg viewBox="0 0 360 200" role="img" xmlns="http://www.w3.org/2000/svg"><g fill="none" stroke="currentColor" stroke-width="1">' +
  DOTS.map((_, r) => `<path d="M118 ${54 + r * 32}H344" stroke-opacity="0.35"/>`).join('') +
  '</g><g fill="currentColor" stroke="none">' +
  DOTS.map(([, on], r) => on.map((c) => `<circle cx="${COLUMNS[c][1]}" cy="${54 + r * 32}" r="6"/>`).join('')).join('') +
  '</g><g font-family="sans-serif" font-size="12" fill="currentColor">' +
  COLUMNS.map(([name, x]) => `<text x="${x}" y="24" text-anchor="middle">${name}</text>`).join('') +
  DOTS.map(([name], r) => `<text x="8" y="${58 + r * 32}">${name}</text>`).join('') +
  '</g></svg>';

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**Books that wait for the end of the line**',
      'In usual cost books an entry follows the goods at each step: purchase, issue to production, completion, sale. Where goods pass the works within hours (Just in time and its measures), most of these entries say nothing new. **Backflush accounting** waits. When good units are finished or sold, it takes their number, multiplies it by the **standard cost** and works back to the material and the conversion cost. There is **no work in progress account**.',
      '',
      'An event at which an entry is made is a **trigger point**. Each firm chooses its own. A dot in the drawing stands for such an entry.',
      '',
      'Conversion cost means **labour and overhead together**. What is really spent is debited to one conversion cost account through the month, whatever the choice. Only the charge to the goods waits for the trigger point.',
    ].join('\n'),
  },
  {
    type: 'diagram',
    svg: dotSvg,
    alt: 'Five ways of booking and four events. Step by step has entries at purchase, start, completion and sale. Choice A has them at purchase and completion, choice B at purchase and sale, choice C at completion only, choice D at the sale only.',
  },
  {
    type: 'table',
    table: {
      caption: 'The entry that charges cost to goods',
      head: ['Choice', 'When', 'Debit', 'Credit'],
      rows: [
        ['A', 'Completion', 'Finished goods', 'Raw and in process; conversion cost'],
        ['B', 'Sale', 'Cost of goods sold', 'Material stock; conversion cost'],
        ['C', 'Completion', 'Finished goods', 'Suppliers; conversion cost'],
        ['D', 'Sale', 'Cost of goods sold', 'Suppliers; conversion cost'],
      ],
    },
  },
  {
    type: 'example',
    title: 'Worked example: one month, four sets of books',
    md: [
      'Revati Scales began in June. A scale has a standard cost of ₹ 300 for material and ₹ 200 for conversion. Material for ₹ 6,60,000 was bought at standard price. ₹ 4,15,000 was spent on conversion. 2,000 scales were finished and 1,900 sold. At the end 100 scales are finished, 100 are in process, half done, and material for 100 is in the store.',
      '',
      '**Choice A, purchase and completion:**',
      '- Purchase: debit raw and in process ₹ 6,60,000, credit suppliers.',
      '- Spending: debit conversion cost ₹ 4,15,000, credit wages, bank and others.',
      '- Completion: debit finished goods 2,000 × ₹ 500 = ₹ 10,00,000, credit raw and in process ₹ 6,00,000 and conversion cost ₹ 4,00,000.',
      '- Sale: debit cost of goods sold 1,900 × ₹ 500 = ₹ 9,50,000, credit finished goods.',
      '- Month’s end: ₹ 4,15,000 − ₹ 4,00,000 = **₹ 15,000 under-allocated**. Debit cost of goods sold, credit conversion cost.',
      '',
      'Exam papers often call choice A **variant 1** and choice C **variant 2**. Some writers count the sale in choice A as a third trigger point. So always say which events you mean.',
    ].join('\n'),
    table: {
      caption: 'The same month in all books (₹)',
      head: ['Books', 'Material account', 'Finished goods', 'All stock', 'Cost of goods sold'],
      rows: [
        ...BOOKS.map((b) => [b.name, b.materialStock === null ? 'none' : inr(b.materialStock), b.finished === null ? 'none' : inr(b.finished), inr(b.stock), inr(b.cogs)]),
        ['Full costing', '30,000 and in process 40,000', inr(FULL.finished), inr(FULL.total), inr(FULL_COGS)],
      ],
    },
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'text',
    md: [
      '**What is missing in the books?**',
      'Compare the stock with ₹ 1,20,000 in full costing:',
      '- **A** leaves out the conversion cost of units in process: 100 × 50% × ₹ 200 = ₹ 10,000.',
      '- **B** leaves out that of finished units too: ₹ 30,000 in all.',
      '- **C** leaves out all that is not finished, and the debt to suppliers for it.',
      '- **D** leaves out everything.',
      '',
      'With hardly any stock, all these gaps shrink to nothing. That is the condition of the method, not its result.',
      '',
      '**Material worked back.** Material used = good units × quantity in the **bill of materials**. The books see nothing else. If 10% of the units started fail, the bill must hold quantity ÷ 0.9. Scrap that nobody reports, theft and an old parts list all leave a wrong stock. Only a **count** shows it. A steady gap belongs in the bill. A sudden one has a cause that must be found.',
      '',
      '**What else is lost?** At which stage a unit is, what each step cost, and many traces that an auditor would follow.',
    ].join('\n'),
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'why',
    md: [
      '**Why would a firm choose B or D and wait for the sale?**',
      'Because of what the profit then rewards. In choice A each unsold unit takes overhead with it into the stock, so a manager can raise the profit by filling the warehouse. If conversion cost waits for the sale, only a sale helps. For this effect a firm accepts that its stock stands at material cost, or not at all.',
      '',
      '**Is it allowed in the published accounts?**',
      'Backflush figures as they stand do not meet the accounting standards, and this is the usual answer in an exam. In published accounts stock carries its material and a fair share of conversion cost, at normal output. So the stock is counted at the year’s end, and what the books leave out is added if the sum matters: conversion cost, and in choices C and D also material and the debts for it. If hardly any stock is there, there is nothing to add. Figures for tax need the same care.',
      '',
      '**When should a firm stay away?**',
      'When units are in process for weeks or months, when each order is different, when yield jumps up and down, or when parts lists are never up to date. The books should follow the flow. They cannot create it.',
    ].join('\n'),
  },
];

// ---------------------------------------------------------------- cards

const card = cardMaker(T);

const cards = [
  card('c1', 'Backflush accounting', 'Cost is booked late: number of good units × standard cost, worked back to material and conversion.', '2,000 scales × ₹ 500 in one entry.', 'Thinking that it finds the actual cost of a unit.'),
  card('c1', 'Where backflush accounting fits', 'Short time in the works, little stock, like units, a standard that is kept.', 'Bread that is baked and sold on one day.', 'Using it for ships, or for cheese that ripens for months.'),
  card('c1', 'Units in process at any time', 'Daily output × days that a unit stays in the works.', '120 a day × 16 days = 1,920 units.', 'Judging by the output alone.'),
  card('c2', 'Trigger point', 'An event at which the books make an entry: purchase, completion or sale.', 'Purchase and completion.', 'Speaking of “two trigger points” without naming them.'),
  card('c2', 'Backflush with the sale as the only trigger point', 'No stock account at all. One entry debits cost of goods sold and credits suppliers and conversion cost.', 'Nothing in the warehouse is in the books.', 'Using it while goods wait for buyers.'),
  card('c3', 'Backflush entry at completion, purchases booked', 'Debit finished goods. Credit raw and in process with material, and conversion cost with labour and overhead, all at standard.', '₹ 10,00,000 = ₹ 6,00,000 + ₹ 4,00,000.', 'Crediting suppliers a second time.'),
  card('c3', 'Backflush entry at completion, purchases not booked', 'Debit finished goods. Credit suppliers with standard material, and conversion cost.', 'A bolt enters the books inside a finished machine.', 'Crediting an account for raw material that does not exist.'),
  card('c3', 'Backflush entry at the sale', 'Debit cost of goods sold. Credit material stock (or suppliers) and conversion cost, for the units sold.', '1,900 × ₹ 500.', 'Using the units finished.'),
  card('c3', 'Entries that backflush accounting saves', 'Material issued to work in progress, wages and overhead charged to work in progress, and work in progress moved to finished goods.', 'Three entries for each lot become one at completion.', 'Thinking that wages and overhead themselves are not booked.'),
  card('c4', 'Under-allocated conversion cost', 'Spent − charged to goods, if above zero. It is added to cost of goods sold.', '4,15,000 − 4,00,000 = ₹ 15,000.', 'Taking it off the cost.'),
  card('c4', 'Conversion cost with the sale as trigger point', 'All that was spent in the month ends in cost of goods sold, in one entry or the other.', '3,80,000 + 35,000 = 4,15,000.', 'Reading the under-allocated sum as waste.'),
  card('c4', 'Sharing out conversion cost that is left over', 'In proportion to the conversion cost charged to stock and to goods sold.', '₹ 60,000 with 1 part in 10 in stock: ₹ 6,000 to stock.', 'Sharing the material as well.'),
  card('c5', 'Raw and in process account', 'Material bought − standard material of finished units. It does not tell how much is on the line.', '6,60,000 − 6,00,000 = ₹ 60,000.', 'Taking out the units sold.'),
  card('c5', 'Finished goods when conversion waits for the sale', 'They stand in the material account, at material cost only.', '100 scales at ₹ 300, not at ₹ 500.', 'Valuing them at full standard cost.'),
  card('c6', 'Bill of materials with a normal loss', 'Quantity in a good unit ÷ (1 − loss as a part of units started).', '1.8 kg ÷ 0.9 = 2 kg.', 'Adding 10% of the quantity.'),
  card('c6', 'Gap between backflush books and a count', 'Opening stock + purchases − (units × bill) − reported scrap − count.', '850 by the books, 700 counted: 150 missing.', 'Counting reported scrap as missing.'),
  card('c6', 'Steady gap or sudden gap in the count?', 'A steady one belongs in the bill of materials. A sudden one has a cause to be found.', '3% each month, or 900 pieces once.', 'Changing the bill after a theft.'),
  card('c7', 'Profit in backflush books against full costing', 'Lower by the conversion cost of the rise in stock that the books leave out.', '+100 units × ₹ 200: ₹ 20,000 lower.', 'Looking at the stock at the end and not at its change.'),
  card('c7', 'What backflush books no longer show', 'The stage of each unit, the cost of each step, the day of a loss, and many traces for the audit.', 'A theft in May is found at the count in June.', 'Giving up the counts together with the entries.'),
];

// ---------------------------------------------------------------- hand-written questions

const written: WrittenQuestion[] = [
  {
    conceptId: 'c2',
    difficulty: 'easy',
    text: 'In the books of a maker of plugs, finished plugs stand at full standard cost. Copper that arrives is not booked. When is the first entry for a kilogram of copper made?',
    hints: ['Which trigger point leaves an account for finished goods but none for material?'],
    working: 'Finished goods at full cost: completion is a trigger point. No entry on arrival: the purchase is none.',
    explanation: 'When the plugs that hold it are finished. Then finished goods are debited, and the supplier of the copper is credited.',
    choices: [
      ['When the copper leaves the store for the line', 'Thought of step by step books.', 'Backflush accounting makes no entry when work starts.', 'key'],
      ['When the plugs that hold it are sold', 'Went one event too far.', 'Then unsold plugs could not stand in the books.'],
      'When the plugs that hold it are finished',
      ['When the supplier sends the bill', 'Took the bill for a trigger point.', 'The bill comes with the purchase, which is not booked here.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'easy',
    text: 'A firm books at purchase and completion. In its first month it bought material for ₹ 5,00,000, finished 900 units and sold 800. Standard material is ₹ 500 a unit and conversion cost ₹ 300. What does the raw and in process account show at the end?',
    hints: ['How many units have taken their material out of the account?'],
    working: '5,00,000 − 900 × 500 = ₹ 50,000.',
    explanation: '₹ 50,000. The 100 unsold units are in finished goods, with ₹ 80,000.',
    choices: [
      ['₹ 1,00,000', 'Took out the material of the units sold.', 'Material leaves the account at completion.', 'key'],
      ['₹ 80,000', 'Gave the balance of finished goods.', 'That is the other account.'],
      ['₹ 1,30,000', 'Added both balances.', 'Only material that is not in a finished unit belongs here.'],
      '₹ 50,000',
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'medium',
    text: 'A firm keeps no raw material account and charges all cost at the sale. In June it made and sold 8,000 units. Standard cost is ₹ 90 for material and ₹ 60 for conversion. ₹ 5,10,000 was really spent on conversion. What is the cost of goods sold after the month’s last entry?',
    hints: ['What is charged at standard, and what is left over?'],
    working: '8,000 × ₹ 150 = ₹ 12,00,000. Under-allocated: 5,10,000 − 4,80,000 = ₹ 30,000. Together ₹ 12,30,000.',
    explanation: '₹ 12,30,000. It is the standard material of ₹ 7,20,000 and the conversion cost really spent, ₹ 5,10,000.',
    choices: [
      '₹ 12,30,000',
      ['₹ 12,00,000', 'Stopped at standard cost.', 'The under-allocated ₹ 30,000 are added at the month’s end.', 'key'],
      ['₹ 11,70,000', 'Took off what was left over.', 'More was spent than charged, so the cost rises.'],
      ['₹ 17,10,000', 'Added the whole spending to the standard cost.', '₹ 4,80,000 of it are in the standard cost already.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'medium',
    text: 'Backflush books show 2,400 bearings, and the count finds 2,100. The cause is found: since the last count, 150 motors were finished with a new design that needs 4 bearings. The bill of materials still said 2. What should be done?',
    hints: ['How many bearings did the 150 motors use, and how many were taken out?'],
    working: '150 × 4 = 600 used, 150 × 2 = 300 taken out. The gap of 300 is explained in full.',
    explanation: 'Correct the bill to 4, and take the 300 bearings out of the stock as material of these motors. Nothing was lost.',
    choices: [
      ['Write off 300 bearings as lost, and leave the bill', 'Took used parts for lost ones.', 'They are in the motors. The gap would come back with each new motor.', 'key'],
      'Correct the bill, and charge 300 bearings to the 150 motors',
      ['Correct the bill, and leave the stock, as it will be right from now on', 'Repaired the future only.', 'The books would go on showing 300 bearings that are not there.'],
      ['Correct the bill to 6, so that the gap closes with the next motors', 'Hid one mistake behind another.', 'Then motors would be charged with bearings that they do not hold.'],
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'complex',
    text: 'A firm books at purchase and sale. Standard cost is ₹ 200 for material and ₹ 150 for conversion. On 1 April 400 finished units were in stock, and on 30 April 1,000. There was no work in process. Its books show a profit of ₹ 3,20,000 for April. What would full costing at standard cost show?',
    conventions: ['Conversion cost that is under- or over-allocated goes to cost of goods sold in both ways.'],
    hints: ['Which cost of an unsold unit is missing in the stock?', 'What counts is the change in the stock.'],
    working: 'Rise in stock: 600 units. Conversion cost kept in stock by full costing: 600 × ₹ 150 = ₹ 90,000. Profit: ₹ 4,10,000.',
    explanation: '₹ 4,10,000. In full costing ₹ 90,000 of April’s conversion cost would wait in the stock. The higher figure is not a better month. It comes from 600 units that nobody has bought yet.',
    choices: [
      ['₹ 2,30,000', 'Took the difference the wrong way round.', 'Full costing keeps more cost in stock, so less is charged now.', 'key'],
      ['₹ 4,70,000', 'Took the whole stock at the end.', '400 units were there at the start as well.'],
      '₹ 4,10,000',
      ['₹ 5,30,000', 'Counted the material too.', 'The material of unsold units stands in the stock in both ways.'],
    ],
  },
  {
    conceptId: 'c1',
    difficulty: 'medium',
    text: 'Four works belong to one group. Which of them is the best place to begin with backflush accounting?',
    hints: ['Time in the works, stock, like units, a list that is kept: which works has all four?'],
    working: 'Tins: twenty minutes, taken away daily, one size, waste known. Each of the others fails one test.',
    explanation: 'The tin works. Its goods hardly stay at all, and output tells what was used. In the others the books would miss much stock, or the standard would tell little.',
    choices: [
      ['Leather that is tanned for six weeks by a fixed recipe', 'Looked at the recipe only.', 'Six weeks of output would be missing from the books.', 'key'],
      ['Machines built in two days, each to the plan of its buyer', 'Looked at the time only.', 'There is no standard cost for a machine that is built once.'],
      ['Glasses of one shape, of which 5% to 30% break in the oven', 'Looked at the like units only.', 'Good output does not show how much glass was melted.'],
      'Tins of one size, made in twenty minutes and taken away daily',
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

// ---------------------------------------------------------------- ladder

const ladder = [
  lessonLevel(T, 1, 'Lesson: four sets of books for one month'),
  cardsLevel(T, 2, 'Cards: trigger points, entries and gaps'),
  questionLevel(T, 3, 'recognition', 'Know the choices', 10, 0.8, {
    templateIds: ['K25.which-trigger-points', 'K25.does-it-fit-this-firm', 'K25.match-the-term'],
    handwrittenIds: hwIds(T, 1, 6),
  }),
  questionLevel(T, 4, 'practice', 'First balances', 10, 0.7, {
    templateIds: ['K25.balance-of-raw-and-in-process', 'K25.balance-of-finished-goods', 'K25.debts-the-books-do-not-show'],
    handwrittenIds: hwIds(T, 2),
  }),
  questionLevel(T, 5, 'guided', 'Entries and what is left over', 8, 0.7, {
    templateIds: ['K25.entry-for-the-event', 'K25.conversion-cost-left-over', 'K25.cost-of-goods-sold-of-the-month', 'K25.one-stock-account-at-material-cost'],
  }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Material worked back', 10, 0.7, {
    templateIds: ['K25.material-behind-good-units', 'K25.shortage-that-a-count-shows', 'K25.old-bill-after-a-design-change', 'K25.true-what-the-books-hide', 'K25.tf-trigger-points'],
    handwrittenIds: hwIds(T, 4),
  }),
  questionLevel(T, 7, 'medium', 'Stock, profit and advice', 10, 0.7, {
    templateIds: ['K25.cost-of-goods-sold-of-the-month', 'K25.profit-against-full-costing', 'K25.longest-time-in-the-works', 'K25.advice-on-the-books'],
    handwrittenIds: hwIds(T, 3),
  }),
  questionLevel(T, 8, 'complex', 'Harder questions', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 5) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 180 }),
];

const glossary = [
  { term: 'Backflush accounting', definition: 'Booking cost late and working it back from finished or sold units at standard cost. Also called backflush costing.' },
  { term: 'Trigger point', definition: 'An event, such as purchase, completion or sale, at which the books make an entry.' },
  { term: 'Variant 1 and variant 2', definition: 'Names used in exam papers. Variant 1 has the trigger points purchase and completion, variant 2 completion only.' },
  { term: 'Sequential tracking', definition: 'Usual cost books, in which entries follow the goods at each step.' },
  { term: 'Raw and in process account', definition: 'A stock account for material that is not yet in a finished unit. Also written RIP account.' },
  { term: 'Conversion cost', definition: 'Labour and overhead together: the cost of turning material into goods.' },
  { term: 'Conversion cost account', definition: 'Debited with labour and overhead really spent, and credited with what is charged to goods at standard. Some firms credit a second account, conversion cost allocated.' },
  { term: 'Under-allocated conversion cost', definition: 'The part of conversion cost spent that was not charged to goods.' },
  { term: 'Over-allocated conversion cost', definition: 'The part charged to goods beyond what was spent.' },
  { term: 'Bill of materials', definition: 'The list of parts and quantities that a unit needs.' },
  { term: 'Yield', definition: 'Good output as a share of what was started.' },
  { term: 'Unreported scrap', definition: 'Material spoilt that nobody took out of the books. Only a count shows it.' },
  { term: 'Lead time in the works', definition: 'The time from the start of a unit until it is finished.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P16',
    unitId: 'P16-M4',
    unitTitle: 'Activity based management and just in time (JIT)',
    title: 'Backflush accounting',
    summary:
      'Entries made late and worked back from the output: the choices of trigger points and their entries, conversion cost under- or over-allocated, the stock that each choice keeps in the books, material by the bill of materials against a count, the profit beside full costing, and when the method misleads because stock is not small.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
