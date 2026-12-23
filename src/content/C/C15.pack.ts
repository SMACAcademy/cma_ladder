/**
 * C15 Cost ledgers and control accounts: the topic pack. Separate cost books (non-integrated system),
 * their ledgers and control accounts, the general ledger adjustment account, the entries from the
 * purchase of material to the costing profit, and the trial balance.
 */
import { balanceOf, postLedger, trialBalance, type Posting } from '@/engine/costing/costLedger';
import { formatRupees as r } from '@/engine/math/money';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from './costing.helpers';

const T = 'C15';

const concepts: Concept[] = [
  { id: 'c1', title: 'Two sets of books', oneLiner: 'Separate cost books record only what matters for cost, by double entry, from the same vouchers.', links: ['c2', 'c3'] },
  { id: 'c2', title: 'Cost ledger and subsidiary ledgers', oneLiner: 'The cost ledger holds totals; stores, work-in-progress and finished goods ledgers hold the details.', links: ['c1', 'c7'] },
  { id: 'c3', title: 'General Ledger Adjustment Account', oneLiner: 'One account stands in for cash, suppliers, customers and owners, so that every entry has two sides.', links: ['c1', 'c7'] },
  { id: 'c4', title: 'Entries for material', oneLiner: 'Material enters the store from outside, and leaves it for jobs, for overheads or for the supplier.', links: ['c3', 'c5'] },
  { id: 'c5', title: 'Entries for wages and overheads', oneLiner: 'Wages split into jobs and overheads; overheads incurred are debited and overheads absorbed credited.', links: ['c4', 'c6'] },
  { id: 'c6', title: 'From completed jobs to costing profit', oneLiner: 'Jobs become finished goods, then cost of sales, and cost of sales meets sales in the profit account.', links: ['c5', 'c7'] },
  { id: 'c7', title: 'Closing balances and trial balance', oneLiner: 'Stocks are debit balances, and the General Ledger Adjustment Account balances them.', links: ['c2', 'c3', 'c6'] },
];

// ---------------------------------------------------------------- the worked example

export const A = {
  gla: 'General Ledger Adjustment', stores: 'Stores Ledger Control', wip: 'Work-in-Progress Control', finished: 'Finished Goods Control',
  wages: 'Wages Control', overhead: 'Production Overhead Control', selling: 'Selling Overhead Control', sales: 'Cost of Sales', profit: 'Costing Profit and Loss',
} as const;

const OPENING = { [A.stores]: 30_000, [A.wip]: 24_000, [A.finished]: 36_000, [A.gla]: -90_000 };
const EVENTS: [string, Posting][] = [
  ['Material bought', { dr: A.stores, cr: A.gla, amount: 1_20_000 }],
  ['Material issued to jobs', { dr: A.wip, cr: A.stores, amount: 98_000 }],
  ['Indirect material issued', { dr: A.overhead, cr: A.stores, amount: 7000 }],
  ['Wages paid', { dr: A.wages, cr: A.gla, amount: 80_000 }],
  ['Direct wages charged to jobs', { dr: A.wip, cr: A.wages, amount: 60_000 }],
  ['Indirect wages of the factory', { dr: A.overhead, cr: A.wages, amount: 20_000 }],
  ['Factory expenses', { dr: A.overhead, cr: A.gla, amount: 43_000 }],
  ['Overheads absorbed, 120% of direct wages', { dr: A.wip, cr: A.overhead, amount: 72_000 }],
  ['Jobs completed', { dr: A.finished, cr: A.wip, amount: 2_26_000 }],
  ['Goods sold, at cost', { dr: A.sales, cr: A.finished, amount: 2_30_000 }],
  ['Selling expenses', { dr: A.selling, cr: A.gla, amount: 15_000 }],
  ['Selling overheads charged to goods sold', { dr: A.sales, cr: A.selling, amount: 15_000 }],
  ['Goods sold, at selling value', { dr: A.gla, cr: A.profit, amount: 2_80_000 }],
  ['Cost of sales closed', { dr: A.profit, cr: A.sales, amount: 2_45_000 }],
  ['Over-absorbed overheads transferred', { dr: A.overhead, cr: A.profit, amount: 2000 }],
];
export const PROFIT = balanceOf(postLedger(OPENING, EVENTS.map((e) => e[1])), A.profit) * -1;
export const LEDGER = postLedger(OPENING, [...EVENTS.map((e) => e[1]), { dr: A.profit, cr: A.gla, amount: PROFIT }]);
export const TRIAL = trialBalance(LEDGER);

const n = (x: number) => r(x).replace('₹ ', '');
const bal = (name: string) => Math.abs(balanceOf(LEDGER, name));
const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c3',
    difficulty: 'easy',
    text: 'A firm with separate cost books buys steel on credit from a mill. Which entry is made in the cost books?',
    hints: ['Do the cost books have an account for the mill?'],
    working: 'The store receives material, so Stores Ledger Control is debited. The mill has no account in the cost books; General Ledger Adjustment takes its place.',
    explanation: 'Stores Ledger Control Dr. To General Ledger Adjustment. The mill is credited only in the financial books.',
    choices: [
      ['Purchases Dr. To the mill', 'Gave the entry of the financial books.', 'The cost books have neither a purchases account nor accounts of suppliers.', 'key'],
      ['General Ledger Adjustment Dr. To Stores Ledger Control', 'Reversed the entry.', 'That is the entry for material sent back to the supplier.'],
      'Stores Ledger Control Dr. To General Ledger Adjustment',
      ['Work-in-Progress Control Dr. To Stores Ledger Control', 'Gave the entry for an issue to a job.', 'The steel has only reached the store.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'medium',
    text: `In the worked example overheads incurred were ${r(70_000)} and overheads absorbed ${r(72_000)}. What if they had been left in the overhead account at the end of May?`,
    hints: ['Which side of the account is the larger one?'],
    working: 'Credit side ₹ 72,000, debit side ₹ 70,000: a credit balance of ₹ 2,000. The profit would be ₹ 2,000 lower, and so would the balance of General Ledger Adjustment.',
    explanation: 'The trial balance would show a credit balance of ₹ 2,000, carried to June, and the costing profit would be ₹ 35,000.',
    choices: [
      ['The trial balance would no longer agree', 'Thought that every account has to be closed.', 'A balance carried forward is one more line of the trial balance.', 'key'],
      ['There would be a debit balance of ₹ 2,000', 'Took the balance the wrong way round.', 'More was absorbed, on the credit side, than was incurred.'],
      ['The profit would still be ₹ 37,000', 'Forgot that the transfer raised the profit.', 'The ₹ 2,000 was credited to the Costing Profit and Loss Account.'],
      'A credit balance of ₹ 2,000 would be carried to June',
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**One factory, two sets of books**',
      'Alaknanda Works buys steel on credit. For the accountant, a supplier has to be paid. For the cost office, the store has more steel. Under the **non-integrated system** each keeps its own books, written from the same invoice.',
      '',
      'The cost books follow cost through the factory. They leave out cash, debtors, creditors, capital, machines, income tax, dividends and interest. They may add **notional** items, such as rent for a building the firm owns, so that factories can be compared. The only assets in them are **stocks**.',
      '',
      'The cost office has a main ledger, the **cost ledger**, and three subsidiary ledgers. For each of these the cost ledger has a **control account**, which holds in total what the subsidiary ledger holds item by item.',
      '',
      'The Companies Act, 2013 requires certain companies to keep cost records. It does not say that the books must be separate. Some companies keep one set for both purposes, which is the topic of integrated accounts.',
    ].join('\n'),
  },
  {
    type: 'table',
    table: {
      caption: 'Ledgers of the cost office',
      head: ['Subsidiary ledger', 'One account for each', 'Control account in the cost ledger'],
      rows: [
        ['Stores ledger', 'Kind of material', 'Stores Ledger Control'],
        ['Work-in-progress ledger', 'Job in hand', 'Work-in-Progress Control'],
        ['Finished goods ledger', 'Finished product', 'Finished Goods Control'],
      ],
    },
  },
  {
    type: 'text',
    md: [
      '**The account that stands for the outside world**',
      'Double entry needs two sides. When wages are paid, Wages Control is debited, but there is no cash account to credit. So one account takes the place of everything that is not in the cost books: the **General Ledger Adjustment Account**. Exam papers also call it the **Cost Ledger Control Account**.',
      '',
      'Value that comes **in** from outside is credited to it: purchases, wages, expenses, depreciation, and at the end the costing profit. Value that goes **out** is debited: sales, and material returned to suppliers. A move inside the factory, such as an issue to a job, does not touch it.',
    ].join('\n'),
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'example',
    title: 'Worked example: the entries for May',
    md: [
      `On 1 May 2026 Alaknanda Works had stores of ${r(30_000)}, work in progress of ${r(24_000)} and finished goods of ${r(36_000)}. General Ledger Adjustment had a credit balance of the same total, ${r(90_000)}. The table follows the month from the purchase of material to the profit.`,
      '',
      `Profit: ${n(2_80_000)} + ${n(2000)} − ${n(2_45_000)} = **${r(PROFIT)}**. It is debited to Costing Profit and Loss and credited to General Ledger Adjustment.`,
    ].join('\n'),
    table: {
      caption: 'Entries in the cost books, May 2026 (₹)',
      head: ['Event', 'Debit', 'Credit', 'Amount'],
      rows: [...EVENTS, ['Profit transferred', { dr: A.profit, cr: A.gla, amount: PROFIT }] as [string, Posting]].map(([what, p]) => [what, p.dr, p.cr, n(p.amount)]),
    },
  },
  {
    type: 'example',
    title: 'Worked example: closing the accounts',
    md: [
      `Work in progress: debits ${n(24_000)} + ${n(98_000)} + ${n(60_000)} + ${n(72_000)} = ${n(2_54_000)}. Credit for completed jobs ${n(2_26_000)}. Balance **${r(bal(A.wip))}**.`,
      `Stores: ${n(30_000)} + ${n(1_20_000)} − ${n(98_000)} − ${n(7000)} = **${r(bal(A.stores))}**.`,
      `Finished goods: ${n(36_000)} + ${n(2_26_000)} − ${n(2_30_000)} = **${r(bal(A.finished))}**.`,
      `General Ledger Adjustment: ${n(90_000)} + ${n(1_20_000)} + ${n(80_000)} + ${n(43_000)} + ${n(15_000)} + ${n(PROFIT)} − ${n(2_80_000)} = **${r(bal(A.gla))}**, on the credit side.`,
      '',
      'Wages, overheads, cost of sales and profit are closed. Only the stocks and the adjustment account are left, and they agree.',
      '',
      'If overheads are carried forward in place of being transferred, that balance stays in the trial balance too.',
    ].join('\n'),
    table: {
      caption: 'Trial balance of the cost ledger, 31 May 2026 (₹)',
      head: ['Account', 'Debit', 'Credit'],
      rows: [...TRIAL.rows.map((x) => [x.name, x.debit ? n(x.debit) : '—', x.credit ? n(x.credit) : '—']), ['Total', n(TRIAL.debit), n(TRIAL.credit)]],
    },
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'steps',
    title: 'Working a full problem',
    steps: [
      { title: 'Open the accounts', md: 'Enter the opening balances: stocks on the debit side, General Ledger Adjustment on the credit side.' },
      { title: 'Follow the cost', md: 'Stores and wages first, then overheads, work in progress, finished goods and cost of sales. Each account hands a figure to the next.' },
      { title: 'Deal with overheads', md: 'Compare incurred with absorbed. Read whether the difference is carried forward or transferred to Costing Profit and Loss.' },
      { title: 'Losses and shortages', md: 'A normal shortage of stores goes to Production Overhead Control. An abnormal loss goes to Costing Profit and Loss.' },
      { title: 'Office overheads', md: 'They are debited to Administrative Overhead Control when incurred. The cost standard on inventory, CAS 25, keeps general office costs out of the value of stock, so they are charged to the month: to Cost of Sales, or straight to Costing Profit and Loss. Many exam questions direct otherwise and charge them to finished goods: Finished Goods Control Dr. To Administrative Overhead Control. Follow the question, and say in a note what you did.' },
      { title: 'Goods returned by a customer', md: 'At selling value: Costing Profit and Loss Dr. To General Ledger Adjustment. At cost: Finished Goods Control Dr. To Cost of Sales.' },
      { title: 'Work for the factory itself', md: 'The cost of a machine built for the firm’s own use is collected in a Capital Order Account. When the machine is ready, its cost leaves the cost books: General Ledger Adjustment Dr. To Capital Order.' },
      { title: 'Prove it', md: 'Transfer the profit, draw up the trial balance, and check that both sides agree.' },
    ],
  },
  {
    type: 'why',
    md: [
      '**Why keep an account for the outside world at all?**',
      'Without it the cost office could write only one side of many entries, and a slip would go unnoticed. With it, every entry has two sides, and a trial balance can be drawn at any time without asking the accountant for a figure.',
      '',
      'It also says something. Its credit balance is the value that the outside world, owners included, has put into the factory and that is still there as stock. If the balance does not match the stocks, an entry is missing.',
    ].join('\n'),
  },
];

// ---------------------------------------------------------------- cards

const card = cardMaker(T);

const cards = [
  card('c1', 'Non-integrated accounting', 'Cost books and financial books are kept separately, each complete by double entry, and the two profits are reconciled.', 'A works office keeps the cost ledger; the head office keeps the general ledger.', 'Thinking that separate cost books are only loose notes.'),
  card('c1', 'What do separate cost books leave out?', 'Cash, debtors, creditors, capital, fixed assets, income tax, dividends, and interest and other finance items.', 'Interest on debentures is only in the financial books.', 'Opening an account for a supplier in the cost ledger.'),
  card('c1', 'Notional items in cost books', 'Costs assumed for comparison though nothing is paid, such as rent for an owned building or interest on own capital.', 'Assumed rent ₹ 12,000 a year on the firm’s own shed.', 'Expecting them in the financial books too.'),
  card('c2', 'Cost ledger', 'The main ledger of the cost office. It holds the control accounts, the overhead accounts, cost of sales and Costing Profit and Loss.', 'Stores Ledger Control is an account in it.', 'Mixing it up with the work-in-progress ledger.'),
  card('c2', 'Control account', 'A total account in the main ledger that agrees with the sum of the accounts in a subsidiary ledger.', 'Balances of 40 materials add up to the balance of Stores Ledger Control.', 'Posting a transfer between two jobs to the control account.'),
  card('c3', 'General Ledger Adjustment Account', 'Stands in the cost ledger for all accounts that are only in the financial books. Also called Cost Ledger Control Account.', 'Wages paid: Wages Control Dr. To General Ledger Adjustment.', 'Using it for moves inside the factory.'),
  card('c3', 'What is debited to General Ledger Adjustment?', 'Value that leaves the cost books: sales, material returned to suppliers, and a costing loss.', 'Sales ₹ 2,80,000: General Ledger Adjustment Dr. To Costing Profit and Loss.', 'Crediting sales to it.'),
  card('c4', 'Material bought for the store', 'Stores Ledger Control Dr. To General Ledger Adjustment. If it goes straight to a job, debit Work-in-Progress Control.', 'Steel ₹ 1,20,000 taken into the store.', 'Debiting a purchases account, which cost books do not have.'),
  card('c4', 'Material issued from the store', 'Direct: Work-in-Progress Control Dr. Indirect: Production Overhead Control Dr. Both are credited to Stores Ledger Control.', '₹ 98,000 to jobs and ₹ 7,000 for upkeep.', 'Charging indirect material to jobs.'),
  card('c4', 'Shortage of stores', 'Normal: Production Overhead Control Dr. Abnormal: Costing Profit and Loss Dr. Both are credited to Stores Ledger Control.', 'Shortage ₹ 3,750, normal ₹ 1,750: ₹ 2,000 is a loss.', 'Charging a loss by theft to the jobs.'),
  card('c5', 'Wages in the cost books', 'Paid: Wages Control Dr. To General Ledger Adjustment. Analysed: Work-in-Progress Control Dr. and overhead accounts Dr. To Wages Control.', '₹ 80,000 = ₹ 60,000 direct + ₹ 20,000 indirect.', 'Leaving a balance in Wages Control after the analysis.'),
  card('c5', 'Production Overhead Control Account', 'Debit: overheads incurred. Credit: overheads absorbed by jobs. The balance is under-absorbed if debit, over-absorbed if credit.', 'Incurred ₹ 70,000, absorbed ₹ 72,000: over-absorbed ₹ 2,000.', 'Charging jobs with the overheads incurred.'),
  card('c5', 'Under-absorbed overheads: entry', 'Costing Profit and Loss Dr. To Production Overhead Control, or carry the balance forward in Overheads Suspense.', '₹ 2,750 under-absorbed is debited to Costing Profit and Loss.', 'Crediting Costing Profit and Loss with an under-absorption.'),
  card('c6', 'Jobs completed', 'Finished Goods Control Dr. To Work-in-Progress Control, at cost.', 'Jobs costing ₹ 2,26,000 move to the finished goods store.', 'Using the selling value.'),
  card('c6', 'Goods sold: two entries', 'Cost: Cost of Sales Dr. To Finished Goods Control. Selling value: General Ledger Adjustment Dr. To Costing Profit and Loss.', 'Cost ₹ 2,30,000, sales ₹ 2,80,000.', 'Crediting Finished Goods Control with the sales.'),
  card('c6', 'Costing Profit and Loss Account', 'Debit: cost of sales, abnormal losses, under-absorbed overheads. Credit: sales, abnormal gains, over-absorbed overheads. The profit goes to General Ledger Adjustment.', '₹ 2,80,000 + ₹ 2,000 − ₹ 2,45,000 = ₹ 37,000.', 'Entering interest or income tax.'),
  card('c6', 'Office overheads in the cost ledger', 'As a cost of the month: Cost of Sales Dr. To Administrative Overhead Control. If the question charges them to finished goods: Finished Goods Control Dr.', 'Absorbed ₹ 18,000 on goods completed: the question’s direction decides the account.', 'Charging finished goods with the office overheads incurred in place of those absorbed.'),
  card('c6', 'Goods returned by a customer: two entries', 'Selling value: Costing Profit and Loss Dr. To General Ledger Adjustment. Cost: Finished Goods Control Dr. To Cost of Sales.', 'Sold for ₹ 5,000, cost ₹ 4,000: both entries are needed.', 'Reversing the sale but leaving the goods out of the store.'),
  card('c7', 'Trial balance of the cost ledger', 'Debit: stores, work in progress, finished goods, and overheads under-absorbed and carried forward. Credit: General Ledger Adjustment.', '₹ 45,000 + ₹ 28,000 + ₹ 32,000 = ₹ 1,05,000.', 'Leaving out overheads carried forward.'),
];

// ---------------------------------------------------------------- hand-written questions

const written: WrittenQuestion[] = [
  {
    conceptId: 'c1',
    difficulty: 'easy',
    text: 'A firm owns its factory. The cost office charges an assumed rent of ₹ 60,000 a year to production. A new clerk calls this an error, as no rent is paid. What is the best reply?',
    hints: ['Why would the cost office want such a figure?'],
    working: 'A notional charge lets this factory be compared with one that pays rent. It stays out of the financial books and is adjusted when the two profits are reconciled.',
    explanation: 'It is a notional cost, allowed in separate cost books for comparison.',
    choices: [
      ['The clerk is right, and the entry is removed', 'Thought that cost books record only payments.', 'Separate cost books may hold notional costs.', 'key'],
      ['The rent must be paid to the owners in cash', 'Took a notional charge for a debt.', 'Nobody is owed anything.'],
      ['The same rent must enter the financial books', 'Thought that both sets hold the same items.', 'The financial books record only real transactions.'],
      'It is a notional cost, used to compare factories',
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'medium',
    text: 'Steel worth ₹ 8,000 is moved straight from Job 21 to Job 34. What is done in the books of the cost office?',
    hints: ['Which ledger holds the two jobs?'],
    working: 'Both jobs are part of Work-in-Progress Control, so its total does not change. In the work-in-progress ledger Job 34 is debited and Job 21 credited.',
    explanation: 'Only the accounts of the two jobs in the work-in-progress ledger change.',
    choices: [
      ['Work-in-Progress Control is debited, Stores Ledger Control credited', 'Treated the move as an issue from the store.', 'The steel did not pass through the store.', 'key'],
      'Job 34 is debited and Job 21 credited; no control account changes',
      ['Nothing at all, as the steel stays in the shop', 'Forgot that each job must carry its own cost.', 'The cost of Job 21 would be ₹ 8,000 too high.'],
      ['General Ledger Adjustment is debited and credited', 'Used the account for the outside world.', 'Nothing came from or went to the outside.'],
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'medium',
    text: 'The balances of a cost ledger are: stores ₹ 40,000, work in progress ₹ 25,000, finished goods ₹ 30,000, all debit, and General Ledger Adjustment ₹ 91,000 credit. One balance is missing. Which could it be?',
    hints: ['How much is missing, and on which side?'],
    working: 'Debits: ₹ 95,000. Credits: ₹ 91,000. A credit of ₹ 4,000 is missing. Over-absorbed overheads carried forward are a credit balance.',
    explanation: 'Over-absorbed overheads of ₹ 4,000 carried forward.',
    choices: [
      ['Under-absorbed overheads of ₹ 4,000', 'Took under-absorption as a credit balance.', 'More incurred than absorbed leaves a debit balance.', 'key'],
      ['Cash of ₹ 4,000', 'Looked for an account that cost books do not have.', 'Cash is only in the financial books, and it would be a debit.'],
      'Over-absorbed overheads of ₹ 4,000',
      ['Stores of a further ₹ 4,000', 'Added to the debit side.', 'The credit side is the smaller one.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'complex',
    text: 'A clerk debited Work-in-Progress Control with factory overheads incurred, ₹ 52,000, in place of overheads absorbed, ₹ 48,000. All the jobs were completed, and all were sold. The clerk found no under-absorption. What happens to the costing profit?',
    hints: ['Follow the ₹ 4,000 in both cases.'],
    working: 'As done: the ₹ 4,000 is in the cost of sales. Done rightly: cost of sales is ₹ 4,000 lower, and an under-absorption of ₹ 4,000 is debited to Costing Profit and Loss.',
    explanation: 'It stays the same, as all the goods were sold. But the cost of the jobs is wrong, and the under-absorption is hidden.',
    choices: [
      ['It is ₹ 4,000 too low', 'Counted the higher cost of the jobs only.', 'The under-absorption of ₹ 4,000 is missing from the account as well.', 'key'],
      ['It is ₹ 4,000 too high', 'Counted the missing under-absorption only.', 'Cost of sales is ₹ 4,000 too high as well.'],
      'It stays the same, but job costs are wrong',
      ['It is ₹ 8,000 too low', 'Added the two effects.', 'They work against each other.'],
    ],
  },
  {
    conceptId: 'c3',
    difficulty: 'complex',
    text: 'During a year General Ledger Adjustment was credited with ₹ 9,40,000 for purchases, wages and expenses, and debited with sales of ₹ 10,00,000. The three stocks rose by ₹ 30,000 in total, and no other balance was carried forward. What was the costing profit?',
    conventions: ['Nothing was returned to suppliers.'],
    hints: ['The balance of the account rises by as much as the stocks do.'],
    working: 'Rise in the balance = credits − debits: ₹ 30,000 = ₹ 9,40,000 + profit − ₹ 10,00,000. Profit = ₹ 90,000.',
    explanation: '₹ 90,000. Sales less costs are ₹ 60,000, and ₹ 30,000 of the costs is still there as stock.',
    choices: [
      ['₹ 60,000', 'Left out the change in stocks.', 'Costs of ₹ 30,000 are in stock and are not a cost of the goods sold.', 'key'],
      '₹ 90,000',
      ['₹ 30,000', 'Deducted the rise in stocks.', 'A rise in stocks lowers the cost of the goods sold.'],
      ['₹ 1,20,000', 'Added the rise in stocks twice.', 'It is counted once.'],
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

// ---------------------------------------------------------------- ladder

const ladder = [
  lessonLevel(T, 1, 'Lesson: the books of the cost office'),
  cardsLevel(T, 2, 'Cards: accounts and entries'),
  questionLevel(T, 3, 'recognition', 'Know the books', 10, 0.8, {
    templateIds: ['C15.which-set-of-books', 'C15.true-separate-cost-books', 'C15.which-ledger', 'C15.account-debited-for-material', 'C15.tf-closing-the-books'],
    handwrittenIds: hwIds(T, 1),
  }),
  questionLevel(T, 4, 'practice', 'First figures', 10, 0.7, { kinds: ['mcq'], difficulty: ['easy'] }),
  questionLevel(T, 5, 'guided', 'Entries, step by step', 8, 0.7, {
    templateIds: ['C15.account-credited-for-wages-and-overheads', 'C15.match-event-and-entry', 'C15.true-flow-of-cost', 'C15.true-general-ledger-adjustment', 'C15.match-account-and-balance'],
    handwrittenIds: hwIds(T, 2),
  }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Stores, wages and overheads', 10, 0.7, {
    templateIds: ['C15.abnormal-shortage-of-stores', 'C15.balance-of-overhead-account', 'C15.cost-of-jobs-completed', 'C15.finished-goods-with-office-overheads', 'C15.account-credited-for-wages-and-overheads'],
  }),
  questionLevel(T, 7, 'medium', 'The outside world, and the trial balance', 10, 0.7, {
    templateIds: ['C15.credits-to-adjustment-account', 'C15.balance-of-adjustment-account', 'C15.true-general-ledger-adjustment'],
    handwrittenIds: hwIds(T, 3),
  }),
  questionLevel(T, 8, 'complex', 'Harder questions', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 4, 5) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 150 }),
];

const glossary = [
  { term: 'Non-integrated system', definition: 'Accounting in which cost books and financial books are kept apart.' },
  { term: 'Cost ledger', definition: 'The main ledger of the cost office, with the control accounts in it.' },
  { term: 'Subsidiary ledger', definition: 'A ledger with the details behind one control account.' },
  { term: 'Control account', definition: 'An account that holds in total what a subsidiary ledger holds item by item.' },
  { term: 'General Ledger Adjustment Account', definition: 'The account that stands in the cost ledger for all accounts kept only in the financial books.' },
  { term: 'Cost Ledger Control Account', definition: 'Another name for the General Ledger Adjustment Account.' },
  { term: 'Work-in-Progress Control Account', definition: 'The total account for the cost of all jobs in hand.' },
  { term: 'Capital Order Account', definition: 'An account that collects the cost of an asset that the factory makes for its own use.' },
  { term: 'Overheads Suspense Account', definition: 'An account in which under- or over-absorbed overheads are carried to later months.' },
  { term: 'Costing Profit and Loss Account', definition: 'The account of the cost ledger in which sales meet cost of sales, abnormal items and overhead differences.' },
  { term: 'Notional cost', definition: 'A cost assumed for comparison, for which nothing is paid.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P08',
    unitId: 'P08-M4',
    unitTitle: 'Cost book keeping',
    title: 'Cost ledgers and control accounts',
    summary:
      'Separate cost books and what they leave out; the cost ledger, subsidiary ledgers and control accounts; the General Ledger Adjustment Account; entries for material, wages, overheads, completed jobs and sales; the Costing Profit and Loss Account; and the trial balance of the cost ledger.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
