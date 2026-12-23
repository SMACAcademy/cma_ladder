/**
 * C16 Reconciling costing and financial profit: the topic pack. Why two honest sets of books show
 * different profits, which way each difference works, the statement from either profit, the
 * memorandum account, and results that are losses.
 */
import { formatRupees as r } from '@/engine/math/money';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from './costing.helpers';

const T = 'C16';

const concepts: Concept[] = [
  { id: 'c1', title: 'Why the two profits differ', oneLiner: 'Two correct sets of books can show two profits, because they hold different items and different values.', links: ['c2', 'c3', 'c4', 'c5'] },
  { id: 'c2', title: 'Items in the financial books only', oneLiner: 'Finance costs, investment income, gains and losses on assets, and income tax never reach the cost books.', links: ['c1', 'c6'] },
  { id: 'c3', title: 'Items in the cost books only', oneLiner: 'Notional rent and interest lower the costing profit, though nothing is paid.', links: ['c1', 'c6'] },
  { id: 'c4', title: 'Overheads absorbed and incurred', oneLiner: 'Cost books charge a rate, financial books the money spent; the gap goes straight to the profit.', links: ['c1', 'c6'] },
  { id: 'c5', title: 'Stock values and depreciation', oneLiner: 'A higher closing stock raises a profit; a higher opening stock or depreciation lowers it.', links: ['c1', 'c6'] },
  { id: 'c6', title: 'The statement, from either profit', oneLiner: 'Add what made the starting profit lower, deduct what made it higher, and arrive at the other profit.', links: ['c2', 'c3', 'c4', 'c5', 'c7'] },
  { id: 'c7', title: 'Memorandum account, and losses', oneLiner: 'The same statement in the form of an account; a loss is a start below zero.', links: ['c6'] },
];

// ---------------------------------------------------------------- the worked example

type Line = [what: string, amount: number, why: string];
export const START = 96_000;
export const ADD: Line[] = [
  ['Office overheads over-absorbed', 3500, 'The cost books charged more than was spent'],
  ['Notional rent', 12_000, 'Only the cost books charged it'],
  ['Interest received', 4500, 'Only the financial books show it'],
  ['Closing stock, higher in the financial books', 2000, 'It raises the financial profit'],
];
export const LESS: Line[] = [
  ['Production overheads under-absorbed', 8000, 'The cost books charged less than was spent'],
  ['Interest on debentures', 9000, 'Only the financial books charge it'],
  ['Loss on the sale of a van', 3000, 'Only the financial books show it'],
  ['Income tax', 24_000, 'Only the financial books charge it'],
];
const sum = (xs: Line[]) => xs.reduce((s, x) => s + x[1], 0);
export const END = START + sum(ADD) - sum(LESS);
export const n = (x: number) => r(x).replace('₹ ', '');

const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c4',
    difficulty: 'easy',
    text: 'The cost books absorbed production overheads of ₹ 52,000. The financial books show ₹ 60,000 spent. A statement starts from the costing profit. What is done with the ₹ 8,000?',
    hints: ['Which profit has borne less?'],
    working: 'The cost books charged ₹ 8,000 less, so the costing profit is ₹ 8,000 higher than the financial profit. Moving to the financial profit, the amount is deducted.',
    explanation: 'It is deducted: the costing profit has not borne it yet.',
    choices: [
      ['It is added', 'Took the under-absorption for a gain.', 'More was spent than the cost books charged, so the financial profit is the lower one.', 'key'],
      ['It is left out', 'Thought that both profits had borne the same overheads.', 'One has borne ₹ 52,000 and the other ₹ 60,000.'],
      'It is deducted',
      ['The whole ₹ 60,000 is deducted', 'Forgot that the costing profit has borne ₹ 52,000 already.', 'Only the difference has to be adjusted.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'medium',
    text: `In the worked example the statement goes from ${r(START)} to ${r(END)}. What if it started from the financial profit of ${r(END)}?`,
    hints: ['Walk the same road the other way.'],
    working: `${r(END)} + ${r(sum(LESS))} − ${r(sum(ADD))} = ${r(START)}.`,
    explanation: 'Every item keeps its amount and changes its sign, and the statement ends with the costing profit.',
    choices: [
      ['The same items are added and deducted as before', 'Kept the signs of the first statement.', `That would give ${r(END + sum(ADD) - sum(LESS))}, which is neither profit.`, 'key'],
      'Every addition becomes a deduction, and the other way round',
      ['Only the items of the financial books change their sign', 'Reversed a part of the items.', 'Overheads, notional rent and stock change their sign as well.'],
      ['The statement cannot start from the financial profit', 'Thought there is only one way to begin.', 'Either profit can be the start.'],
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**Two profits for one year**',
      `Girnar Lamps keeps separate cost books. For the year ended 31 March 2026 the cost office reports a profit of ${r(START)}. The accountant reports ${r(END)}. Has one of them made a mistake?`,
      '',
      'Not necessarily. The two sets of books are kept for different purposes, so they usually differ. A **reconciliation** lists the causes and shows that nothing else is wrong. If a gap is left after all the known causes, there is an error to find.',
      '',
      'Where only one integrated set of books is kept, there is one profit and nothing to reconcile.',
    ].join('\n'),
  },
  {
    type: 'table',
    table: {
      caption: 'Four causes of difference',
      head: ['Cause', 'Examples', 'What happens'],
      rows: [
        ['In the financial books only', 'Interest, dividends received, gains and losses on assets, fines, income tax', 'Charges lower the financial profit; incomes raise it'],
        ['In the cost books only', 'Notional rent, notional interest on own capital', 'They lower the costing profit'],
        ['Overheads', 'A rate in the cost books, the money spent in the financial books', 'Under-absorbed: costing profit too high. Over-absorbed: too low'],
        ['Different values', 'Stocks, depreciation', 'The books with the larger charge show the lower profit'],
      ],
    },
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'text',
    md: [
      '**One question settles every sign**',
      'Do not learn a list of what to add. Ask: **because of this item, is the starting profit lower or higher than the other one?** Lower: add. Higher: deduct.',
      '',
      'Take stocks. The financial books take cost or net realisable value, whichever is less. A firm’s own cost books often keep them at cost, and that cost holds overheads at a rate. (Cost statements under CAS 25 also take the smaller figure.) If closing stock is higher in the financial books, their profit is higher. If **opening** stock is higher there, their profit is lower, because opening stock is a cost of the year.',
      '',
      '**Only the difference counts.** If depreciation is ₹ 20,000 in one set of books and ₹ 17,000 in the other, the line in the statement is ₹ 3,000.',
      '',
      '**Overheads need care.** If the cost office has already transferred the under- or over-absorption to its Costing Profit and Loss Account, the costing profit has borne it, and no line is needed.',
    ].join('\n'),
  },
  {
    type: 'example',
    title: 'Worked example: from the costing to the financial profit',
    md: [
      `Additions: ${ADD.map((x) => n(x[1])).join(' + ')} = **${r(sum(ADD))}**.`,
      `Deductions: ${LESS.map((x) => n(x[1])).join(' + ')} = **${r(sum(LESS))}**.`,
      `Financial profit: ${n(START)} + ${n(sum(ADD))} − ${n(sum(LESS))} = **${r(END)}**, as the accountant reported.`,
    ].join('\n'),
    table: {
      caption: 'Reconciliation statement for the year ended 31 March 2026 (₹)',
      head: ['Particulars', 'Amount', 'Reason'],
      rows: [
        ['Profit in the cost books', n(START), 'The start'],
        ...ADD.map(([what, x, why]) => [`Add: ${what}`, n(x), why]),
        ...LESS.map(([what, x, why]) => [`Less: ${what}`, n(x), why]),
        ['Profit in the financial books', n(END), 'The end'],
      ],
    },
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'example',
    title: 'The same as a memorandum account',
    md: [
      'The **Memorandum Reconciliation Account** has the form of a profit and loss account, but it is not part of the double entry. Costing profit and additions are credits; deductions are debits; the financial profit makes the sides agree.',
      '',
      `Both sides add up to ${n(START)} + ${n(sum(ADD))} = **${r(START + sum(ADD))}**.`,
      '',
      '**With a loss** the start is below zero, and it stands on the debit side. Nothing else changes: a costing loss of ₹ 10,000 with ₹ 14,000 to add and ₹ 1,000 to deduct is a financial **profit** of ₹ 3,000.',
    ].join('\n'),
    table: {
      caption: 'Memorandum Reconciliation Account (₹)',
      head: ['Debit', 'Amount', 'Credit', 'Amount'],
      rows: [
        [LESS[0]![0], n(LESS[0]![1]), 'Profit in the cost books', n(START)],
        ...[1, 2, 3].map((i) => [LESS[i]![0], n(LESS[i]![1]), ADD[i - 1]![0], n(ADD[i - 1]![1])]),
        ['Profit in the financial books', n(END), ADD[3]![0], n(ADD[3]![1])],
        ['Total', n(START + sum(ADD)), 'Total', n(START + sum(ADD))],
      ],
    },
  },
  {
    type: 'steps',
    title: 'Working a full problem',
    steps: [
      { title: 'Find both profits', md: 'Sometimes one is given and sometimes neither. You may have to draw up a cost sheet and a profit and loss account first.' },
      { title: 'Compare line by line', md: 'Material, wages, each overhead, stocks, depreciation. Items with equal amounts drop out.' },
      { title: 'Pick out the one-sided items', md: 'Tax, interest, dividends, gains and losses on assets, notional charges. Check whether the profit you are given is before or after tax.' },
      { title: 'Give each item its sign', md: 'Name the starting profit at the top, then ask the one question for each item.' },
      { title: 'Prove it', md: 'The last line must be the other profit. If the gap equals twice an item, that item is on the wrong side.' },
    ],
  },
  {
    type: 'why',
    md: [
      '**Why not make the two profits equal in the first place?**',
      'Because each answers its own question. The financial profit tells the owners what the whole firm earned, with its loans, investments and taxes. The costing profit tells the manager what making and selling the goods earned. Mixing them would blur both answers.',
      '',
      'The statement also teaches something. A large under-absorption in it means that the overhead rate, or the output on which it was based, needs a second look.',
      '',
      '**A note on standards.** Cost statements prepared under the Cost Accounting Standards leave out imputed costs such as notional rent. They appear in this topic because a firm’s own cost books, and exam questions, may include them.',
    ].join('\n'),
  },
];

// ---------------------------------------------------------------- cards

const card = cardMaker(T);

const cards = [
  card('c1', 'What is reconciled here?', 'The profit shown by the cost books with the profit shown by the financial books, for the same period.', 'Costing profit ₹ 96,000, financial profit ₹ 74,000: the statement explains ₹ 22,000.', 'Thinking that one of the two must be wrong.'),
  card('c1', 'Four causes of difference', 'Items in the financial books only, items in the cost books only, overheads absorbed at rates, and different values of stock and depreciation.', 'Income tax, notional rent, under-absorption, stock at a lower value.', 'Listing items that are the same in both sets of books.'),
  card('c1', 'When is no reconciliation needed?', 'When the firm keeps one integrated set of books. Then there is only one profit.', 'A firm with integrated accounts prepares no such statement.', 'Reconciling accounts that cannot differ.'),
  card('c2', 'Charges in the financial books only', 'Interest on loans, losses on assets and investments, fines, goodwill written off and income tax.', 'Starting from costing profit, interest of ₹ 9,000 is deducted.', 'Adding them because they are “extra” items.'),
  card('c2', 'Incomes in the financial books only', 'Dividends, interest and rent received, and profits on the sale of assets or investments.', 'Starting from costing profit, interest received of ₹ 4,500 is added.', 'Deducting them.'),
  card('c2', 'Uses of profit', 'Dividends paid, transfers to reserve and the like divide a profit already earned. The cost books never show them.', 'If the financial figure is after a transfer of ₹ 20,000, deduct it on the way from costing profit.', 'Treating a transfer to reserve as a cost.'),
  card('c3', 'Notional rent in the statement', 'From costing profit: add. From financial profit: deduct. Only the costing profit has borne it.', 'Costing profit ₹ 96,000 + notional rent ₹ 12,000.', 'Deducting it a second time.'),
  card('c4', 'Under-absorbed overheads in the statement', 'The costing profit is too high. From costing profit: deduct. From financial profit: add.', 'Spent ₹ 60,000, absorbed ₹ 52,000: deduct ₹ 8,000.', 'Reading “under” as a sign to add.'),
  card('c4', 'Over-absorbed overheads in the statement', 'The costing profit is too low. From costing profit: add. From financial profit: deduct.', 'Spent ₹ 21,500, absorbed ₹ 25,000: add ₹ 3,500.', 'Adjusting the whole overhead in place of the difference.'),
  card('c4', 'Overheads already closed to Costing Profit and Loss', 'No line is needed. The costing profit already stands on the overheads incurred.', 'Under-absorption ₹ 8,000 debited there: nothing to adjust.', 'Deducting the same ₹ 8,000 again.'),
  card('c5', 'Closing stock with two values', 'The books with the higher closing stock show the higher profit.', 'Financial books ₹ 32,000, cost books ₹ 30,000: add ₹ 2,000 to costing profit.', 'Using the same rule for opening stock.'),
  card('c5', 'Opening stock with two values', 'The books with the higher opening stock show the lower profit.', 'Financial books ₹ 21,000, cost books ₹ 20,000: deduct ₹ 1,000 from costing profit.', 'Adding it like closing stock.'),
  card('c5', 'Depreciation with two amounts', 'Adjust the difference only. The books that charge more show the lower profit.', 'Cost books ₹ 20,000, financial books ₹ 17,000: add ₹ 3,000 to costing profit.', 'Adjusting the full ₹ 17,000.'),
  card('c6', 'Rule for the sign', 'If the item made the starting profit lower than the other one, add it. If it made it higher, deduct it.', 'Notional rent made the costing profit lower: add.', 'Learning signs by heart for one start only.'),
  card('c6', 'Starting from the financial profit', 'The amounts stay, and every sign is reversed. The last line is the costing profit.', '₹ 74,000 + ₹ 44,000 − ₹ 22,000 = ₹ 96,000.', 'Keeping the signs of the other statement.'),
  card('c7', 'Memorandum Reconciliation Account', 'The statement in the form of an account, outside the double entry. Costing profit and additions are credited, deductions debited.', 'Both sides add up to ₹ 1,18,000 in the worked example.', 'Posting it to a ledger.'),
  card('c7', 'Starting from a loss', 'Write the loss below zero, or on the debit side. Additions reduce it, deductions increase it.', '−₹ 10,000 + ₹ 14,000 − ₹ 1,000 = profit of ₹ 3,000.', 'Reversing the items because the start is a loss.'),
];

// ---------------------------------------------------------------- hand-written questions

const written: WrittenQuestion[] = [
  {
    conceptId: 'c1',
    difficulty: 'easy',
    text: 'Costing profit is ₹ 80,000 and financial profit ₹ 71,000. The causes that a trainee has found explain ₹ 6,500 of the difference. What does the other ₹ 2,500 mean?',
    hints: ['What is a reconciliation for?'],
    working: 'The whole difference is ₹ 9,000. As long as ₹ 2,500 is unexplained, a cause is missing or one set of books holds an error.',
    explanation: 'There is a cause, or an error, that has not been found yet.',
    choices: [
      ['It is a normal gap and can be ignored', 'Expected some difference to remain.', 'A complete statement ends exactly at the other profit.', 'key'],
      'A cause or an error is still to be found',
      ['The costing profit has to be cut by ₹ 2,500', 'Changed a figure to make the two agree.', 'The books are not altered to fit the statement.'],
      ['It is the income tax of the year', 'Guessed a cause without looking.', 'The amount of tax is known and would be in the financial books.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'medium',
    text: 'Closing stock on 31 March 2026 was ₹ 40,000 in the cost books and ₹ 36,000 in the financial books. The same values were brought forward on 1 April. If nothing else differs, which profit is higher in the year that begins on 1 April?',
    conventions: ['At the end of that year both sets of books value stock at the same amount.'],
    hints: ['The closing stock of one year is the opening stock of the next.'],
    working: 'In the new year the opening stock is ₹ 4,000 higher in the cost books. They charge ₹ 4,000 more, so the financial profit is ₹ 4,000 higher.',
    explanation: 'The financial profit, by ₹ 4,000. The difference of the old year turns round in the new one.',
    choices: [
      ['The costing profit, by ₹ 4,000', 'Used the effect of a closing stock.', 'That was the effect in the year that ended on 31 March.', 'key'],
      ['Both are equal', 'Forgot that opening stock is a cost of the year.', 'The two sets of books open with different values.'],
      'The financial profit, by ₹ 4,000',
      ['The financial profit, by ₹ 8,000', 'Counted both years.', 'Only the opening stock of the new year matters here.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'medium',
    text: 'A statement that starts from the costing profit misses the financial profit by ₹ 7,000: it is too high. One of the items is interest on a loan of ₹ 3,500. What is the most likely mistake?',
    hints: ['What happens when an item to be deducted is added?'],
    working: 'Adding ₹ 3,500 in place of deducting it makes the result 2 × ₹ 3,500 = ₹ 7,000 too high.',
    explanation: 'The interest was added in place of being deducted.',
    choices: [
      ['The interest was left out', 'Took the gap to equal the item.', 'Leaving it out would make the result ₹ 3,500 too high.', 'key'],
      ['The interest was deducted twice', 'Looked for the mistake in the wrong direction.', 'That would make the result too low.'],
      ['The interest is not part of such a statement', 'Thought that both profits had borne it.', 'Only the financial profit has.'],
      'The interest was added in place of deducted',
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'complex',
    text: 'Production overheads of ₹ 90,000 were incurred and ₹ 84,000 absorbed. The cost office debited ₹ 4,000 of the difference to its Costing Profit and Loss Account and carried ₹ 2,000 forward. Starting from the costing profit, what is done for production overheads?',
    hints: ['How much of the overheads has the costing profit borne so far?'],
    working: 'Borne by the costing profit: ₹ 84,000 + ₹ 4,000 = ₹ 88,000. Borne by the financial profit: ₹ 90,000. Deduct ₹ 2,000.',
    explanation: 'Deduct ₹ 2,000, the part that the costing profit has not borne.',
    conventions: ['All the goods were sold.'],
    choices: [
      ['Deduct ₹ 6,000', 'Used the whole under-absorption.', '₹ 4,000 of it has already lowered the costing profit.', 'key'],
      'Deduct ₹ 2,000',
      ['Deduct ₹ 4,000', 'Deducted the part that was already closed.', 'That part needs no line.'],
      ['Add ₹ 2,000', 'Took the amount in the wrong direction.', 'The financial profit has borne ₹ 2,000 more.'],
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'complex',
    text: 'The financial books show a **loss** of ₹ 6,000. They include income tax of nil, interest paid of ₹ 9,000 and dividends received of ₹ 2,000. The cost books charged a notional rent of ₹ 5,000. What do the cost books show?',
    conventions: ['Everything else is the same in both sets of books.'],
    hints: ['Start at −₹ 6,000 and take away the items that only the financial books hold.'],
    working: '−₹ 6,000 + ₹ 9,000 − ₹ 2,000 = ₹ 1,000. The cost books have also borne the notional rent: ₹ 1,000 − ₹ 5,000 = −₹ 4,000.',
    explanation: 'A loss of ₹ 4,000.',
    choices: [
      ['A profit of ₹ 6,000', 'Added the notional rent.', 'The cost books charge it, so it lowers their profit.', 'key'],
      ['A loss of ₹ 8,000', 'Used the signs of a statement that starts from the costing profit.', '−₹ 6,000 − ₹ 9,000 + ₹ 2,000 + ₹ 5,000 goes the wrong way.'],
      ['A profit of ₹ 1,000', 'Left out the notional rent.', 'It is a charge in the cost books only.'],
      'A loss of ₹ 4,000',
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

// ---------------------------------------------------------------- ladder

const ladder = [
  lessonLevel(T, 1, 'Lesson: two profits for one year'),
  cardsLevel(T, 2, 'Cards: causes and signs'),
  questionLevel(T, 3, 'recognition', 'Know the causes', 10, 0.8, {
    templateIds: ['C16.where-the-item-is-found', 'C16.true-why-profits-differ', 'C16.true-notional-charges', 'C16.tf-reconciliation'],
    handwrittenIds: hwIds(T, 1),
  }),
  questionLevel(T, 4, 'practice', 'First figures', 10, 0.7, { kinds: ['mcq'], difficulty: ['easy'] }),
  questionLevel(T, 5, 'guided', 'Add or deduct?', 8, 0.7, {
    templateIds: ['C16.from-costing-profit', 'C16.from-financial-profit', 'C16.effect-of-stock-and-depreciation', 'C16.side-of-the-memorandum-account', 'C16.true-financial-items'],
    handwrittenIds: hwIds(T, 2),
  }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Overheads, stock and depreciation', 10, 0.7, {
    templateIds: ['C16.profit-after-overhead-differences', 'C16.profit-with-two-stock-values', 'C16.notional-rent-and-depreciation', 'C16.effect-of-stock-and-depreciation'],
  }),
  questionLevel(T, 7, 'medium', 'From either profit', 10, 0.7, {
    templateIds: ['C16.financial-profit-from-costing-profit', 'C16.costing-profit-from-financial-profit', 'C16.from-financial-profit', 'C16.effect-of-financial-items'],
    handwrittenIds: hwIds(T, 3),
  }),
  questionLevel(T, 8, 'complex', 'Harder questions', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 4, 5) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 150 }),
];

const glossary = [
  { term: 'Reconciliation statement', definition: 'A statement that goes from the profit of one set of books to the profit of the other, one cause at a time.' },
  { term: 'Costing profit', definition: 'The profit shown by the cost books.' },
  { term: 'Financial profit', definition: 'The profit shown by the financial books.' },
  { term: 'Memorandum Reconciliation Account', definition: 'The reconciliation in the form of an account, outside the double entry.' },
  { term: 'Purely financial item', definition: 'A charge or an income that only the financial books hold, such as interest or income tax.' },
  { term: 'Notional charge', definition: 'A cost assumed in the cost books, for which nothing is paid.' },
  { term: 'Use of profit', definition: 'A division of profit already earned, such as a transfer to reserve.' },
  { term: 'Under-absorption', definition: 'Overheads charged at the rate are less than the overheads incurred.' },
  { term: 'Over-absorption', definition: 'Overheads charged at the rate are more than the overheads incurred.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P08',
    unitId: 'P08-M4',
    unitTitle: 'Cost book keeping',
    title: 'Reconciling costing and financial profit',
    summary:
      'Why the profits of separate cost and financial books differ; items found in one set of books only; overheads under- and over-absorbed; stock values and depreciation; the reconciliation statement from either profit; the Memorandum Reconciliation Account; and results that are losses.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
