/**
 * C17 Integrated accounts: the topic pack. One set of books for the accountant and the cost office:
 * what must be settled first, entries with real accounts, the analysis of costs, the trial balance
 * and balance sheet, and the comparison with separate cost books.
 */
import { balanceOf, postLedger, trialBalance, type Posting } from '@/engine/costing/costLedger';
import { formatRupees as r } from '@/engine/math/money';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from './costing.helpers';

const T = 'C17';

const concepts: Concept[] = [
  { id: 'c1', title: 'One set of books', oneLiner: 'Integrated accounts serve the accountant and the cost office, and show one profit.', links: ['c2', 'c3', 'c6'] },
  { id: 'c2', title: 'What must be settled first', oneLiner: 'How far to join the books, one coding system, a routine for accruals, and staff who work together.', links: ['c1', 'c4'] },
  { id: 'c3', title: 'Entries with real accounts', oneLiner: 'Bank, creditors, debtors and provisions take the place of the General Ledger Adjustment Account.', links: ['c1', 'c4'] },
  { id: 'c4', title: 'Control accounts and cost analysis', oneLiner: 'Costs are first collected in control accounts, then analysed, then charged to jobs, overheads or assets.', links: ['c2', 'c3', 'c5'] },
  { id: 'c5', title: 'Profit, trial balance, balance sheet', oneLiner: 'The same ledger gives the cost of a job and the final accounts of the firm.', links: ['c3', 'c4'] },
  { id: 'c6', title: 'Compared with separate books', oneLiner: 'Entries inside the factory are the same; entries that touch the outside world differ.', links: ['c1', 'c3'] },
];

// ---------------------------------------------------------------- the worked example

export const A = {
  machines: 'Machinery', stores: 'Stores Ledger Control', wip: 'Work-in-Progress Control', finished: 'Finished Goods Control', debtors: 'Debtors', bank: 'Bank',
  provision: 'Provision for Depreciation', creditors: 'Creditors', capital: 'Capital',
  wages: 'Wages Control', overhead: 'Production Overhead Control', selling: 'Selling Overhead Control', cost: 'Cost of Sales', sales: 'Sales', profit: 'Profit and Loss',
} as const;

const OPENING = {
  [A.machines]: 2_00_000, [A.stores]: 25_000, [A.wip]: 15_000, [A.finished]: 30_000, [A.debtors]: 40_000, [A.bank]: 50_000,
  [A.provision]: -30_000, [A.creditors]: -35_000, [A.capital]: -2_95_000,
};
const EVENTS: [string, Posting][] = [
  ['Material bought on credit', { dr: A.stores, cr: A.creditors, amount: 90_000 }],
  ['Material issued to jobs', { dr: A.wip, cr: A.stores, amount: 75_000 }],
  ['Indirect material issued', { dr: A.overhead, cr: A.stores, amount: 5000 }],
  ['Wages paid', { dr: A.wages, cr: A.bank, amount: 60_000 }],
  ['Direct wages charged to jobs', { dr: A.wip, cr: A.wages, amount: 45_000 }],
  ['Indirect wages of the factory', { dr: A.overhead, cr: A.wages, amount: 15_000 }],
  ['Factory expenses paid', { dr: A.overhead, cr: A.bank, amount: 14_000 }],
  ['Depreciation of machinery', { dr: A.overhead, cr: A.provision, amount: 4000 }],
  ['Overheads absorbed, 80% of direct wages', { dr: A.wip, cr: A.overhead, amount: 36_000 }],
  ['Jobs completed', { dr: A.finished, cr: A.wip, amount: 1_52_000 }],
  ['Goods sold, at cost', { dr: A.cost, cr: A.finished, amount: 1_48_000 }],
  ['Selling expenses paid', { dr: A.selling, cr: A.bank, amount: 12_000 }],
  ['Selling overheads charged to goods sold', { dr: A.cost, cr: A.selling, amount: 12_000 }],
  ['Goods sold on credit', { dr: A.debtors, cr: A.sales, amount: 1_90_000 }],
  ['Received from debtors', { dr: A.bank, cr: A.debtors, amount: 1_70_000 }],
  ['Paid to creditors', { dr: A.creditors, cr: A.bank, amount: 85_000 }],
  ['Bank charges', { dr: A.profit, cr: A.bank, amount: 1000 }],
];
const CLOSING: Posting[] = [
  { dr: A.sales, cr: A.profit, amount: 1_90_000 },
  { dr: A.profit, cr: A.cost, amount: 1_60_000 },
  { dr: A.profit, cr: A.overhead, amount: 2000 },
];
export const LEDGER = postLedger(OPENING, [...EVENTS.map((e) => e[1]), ...CLOSING]);
export const TRIAL = trialBalance(LEDGER);

const n = (x: number) => r(x).replace('₹ ', '');
const bal = (name: string) => Math.abs(balanceOf(LEDGER, name));
export const PROFIT = bal(A.profit);
export const ASSETS = bal(A.machines) - bal(A.provision) + bal(A.stores) + bal(A.wip) + bal(A.finished) + bal(A.debtors) + bal(A.bank);
const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c3',
    difficulty: 'easy',
    text: 'A firm with integrated accounts buys copper wire on credit for its store. How does its entry differ from the entry in separate cost books?',
    hints: ['Who is the other party, and in which books does that party have an account?'],
    working: 'Integrated: Stores Ledger Control Dr. To Creditors. Separate cost books: Stores Ledger Control Dr. To General Ledger Adjustment.',
    explanation: 'The debit is the same. The credit goes to Creditors, a real account, in place of General Ledger Adjustment.',
    choices: [
      ['Both the debit and the credit differ', 'Thought that the store has another account in integrated books.', 'Stores Ledger Control is debited in both.', 'key'],
      ['Only the debit differs', 'Looked at the wrong side of the entry.', 'The store receives the wire in both systems.'],
      'Only the credit differs: it goes to Creditors',
      ['There is no difference', 'Overlooked that the supplier has an account in integrated books.', 'Separate cost books credit General Ledger Adjustment.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'medium',
    text: `In the worked example ${r(5000)} of the factory expenses paid turns out to be for July. What if this is put right before the accounts are closed?`,
    hints: ['Overheads absorbed do not change. What happens to the under-absorption?'],
    working: `Overheads incurred fall from ${r(38_000)} to ${r(33_000)}, against ${r(36_000)} absorbed: over-absorbed ${r(3000)} in place of under-absorbed ${r(2000)}. Profit: ${r(27_000)} + ${r(5000)} = ${r(32_000)}. Prepaid expenses of ${r(5000)} are an asset.`,
    explanation: 'Profit and assets both rise by ₹ 5,000, so the balance sheet still agrees.',
    choices: [
      ['Profit rises by ₹ 5,000, and assets do not change', 'Forgot the prepaid expense.', 'What is paid for July is an asset at the end of June.', 'key'],
      'Profit rises by ₹ 5,000, and so do the assets',
      ['Nothing changes, as the money has been paid', 'Took the payment for the cost of the month.', 'A cost belongs to the month in which it is used.'],
      ['The bank balance rises by ₹ 5,000', 'Corrected the payment in place of the cost.', 'The money has left the bank all the same.'],
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**Why write the same invoice twice?**',
      'With separate books, the accountant and the cost office both enter the invoice for copper wire. At the end of the year they get two profits and have to explain the gap. **Integrated accounts** avoid this. There is one set of books, one entry for each transaction, and one Profit and Loss Account.',
      '',
      'The ledger holds the control accounts of the cost office **and** the accounts of the accountant: bank, debtors, creditors, machinery, capital. So there is no General Ledger Adjustment Account, and no reconciliation.',
      '',
      'The Companies Act, 2013 asks certain companies for cost records. Integrated accounts can serve, as long as the cost details can be drawn from them.',
    ].join('\n'),
  },
  {
    type: 'table',
    table: {
      caption: 'Outside the factory the entries differ, inside they are the same',
      head: ['Event', 'Integrated accounts', 'Separate cost books'],
      rows: [
        ['Material bought on credit', 'Stores Ledger Control Dr. To Creditors', 'Stores Ledger Control Dr. To General Ledger Adjustment'],
        ['Creditors paid', 'Creditors Dr. To Bank', 'No entry'],
        ['Wages paid', 'Wages Control Dr. To Bank', 'Wages Control Dr. To General Ledger Adjustment'],
        ['Depreciation of machinery', 'Production Overhead Control Dr. To Provision for Depreciation', 'Production Overhead Control Dr. To General Ledger Adjustment'],
        ['Goods sold on credit', 'Debtors Dr. To Sales', 'General Ledger Adjustment Dr. To Costing Profit and Loss'],
        ['Material issued to a job', 'Work-in-Progress Control Dr. To Stores Ledger Control', 'The same'],
        ['Overheads absorbed', 'Work-in-Progress Control Dr. To Production Overhead Control', 'The same'],
      ],
    },
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'text',
    md: [
      '**What must be settled first**',
      '- **How far?** Some firms join the books completely. Others join them up to prime cost or factory cost only, and may still have something to reconcile beyond that point.',
      '- **One code.** The code on a voucher must lead to the right account for the accountant and to the right job or department for the cost office.',
      '- **Accruals.** Jobs are costed every month, so there must be a routine for outstanding and prepaid expenses every month.',
      '- **People.** The two offices use the same papers and must work together.',
      '',
      '**Three steps for a cost**',
      'First the voucher is entered: a control account is debited, and bank or creditors are credited. Next, the cost is analysed day by day on sheets: which job, which department? Last, at the end of the period, the totals of the analysis are posted from the control accounts to work in progress, overheads or, for a machine that the firm builds itself, to the asset. Because the analysis follows the usual debit and credit, it is known as the **third entry**. By the **double entry method** there are no such sheets: the ledger itself carries each step of the analysis as a posting.',
      '',
      '**Outstanding and prepaid.** Wages earned but unpaid are added to Wages Control and shown as a liability. Rent paid for later months is taken out of overheads and shown as an asset.',
    ].join('\n'),
  },
  {
    type: 'example',
    title: 'Worked example: the entries for June',
    md: [
      'On 1 June 2026 the ledger of Narmada Fans shows these debit balances: machinery ₹ 2,00,000, stores ₹ 25,000, work in progress ₹ 15,000, finished goods ₹ 30,000, debtors ₹ 40,000 and bank ₹ 50,000. The credit balances are: provision for depreciation ₹ 30,000, creditors ₹ 35,000 and capital ₹ 2,95,000. Both sides are ₹ 3,60,000.',
      '',
      `Overheads incurred: ${n(5000)} + ${n(15_000)} + ${n(14_000)} + ${n(4000)} = ${r(38_000)}. Absorbed: ${r(36_000)}. The difference of ${r(2000)} is written off this month.`,
      '',
      `Profit: ${n(1_90_000)} − ${n(1_48_000)} − ${n(12_000)} − ${n(2000)} − ${n(1000)} = **${r(PROFIT)}**. Bank charges count here, as there is only one profit.`,
    ].join('\n'),
    table: { caption: 'Entries in the integrated ledger, June 2026 (₹)', head: ['Event', 'Debit', 'Credit', 'Amount'], rows: EVENTS.map(([what, p]) => [what, p.dr, p.cr, n(p.amount)]) },
  },
  {
    type: 'example',
    title: 'Worked example: trial balance and balance sheet',
    md: [
      `Bank: ${n(50_000)} + ${n(1_70_000)} − ${n(60_000)} − ${n(14_000)} − ${n(12_000)} − ${n(85_000)} − ${n(1000)} = **${r(bal(A.bank))}**.`,
      `Work in progress: ${n(15_000)} + ${n(75_000)} + ${n(45_000)} + ${n(36_000)} − ${n(1_52_000)} = **${r(bal(A.wip))}**.`,
      '',
      `**Assets:** machinery ${n(2_00_000)} − ${n(34_000)} = ${n(1_66_000)}, stocks ${n(35_000)} + ${n(19_000)} + ${n(34_000)} = ${n(88_000)}, debtors ${n(60_000)}, bank ${n(48_000)}. Total **${r(ASSETS)}**.`,
      `**Capital and liabilities:** capital ${n(2_95_000)}, profit ${n(PROFIT)}, creditors ${n(40_000)}. Total **${r(bal(A.capital) + PROFIT + bal(A.creditors))}**.`,
      '',
      'Separate cost books with the same figures would show only the three stocks, and General Ledger Adjustment with a credit of ₹ 88,000.',
    ].join('\n'),
    table: {
      caption: 'Trial balance, 30 June 2026 (₹)',
      head: ['Account', 'Debit', 'Credit'],
      rows: [...TRIAL.rows.map((x) => [x.name, x.debit ? n(x.debit) : '—', x.credit ? n(x.credit) : '—']), ['Total', n(TRIAL.debit), n(TRIAL.credit)]],
    },
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'steps',
    title: 'Working a full problem',
    steps: [
      { title: 'Open all the accounts', md: 'Assets on the debit side; provisions, creditors and capital on the credit side. If capital is not given, it is the missing balance.' },
      { title: 'Do the factory first', md: 'Stores, wages, overheads, work in progress, finished goods, cost of sales: as in separate cost books.' },
      { title: 'Then the outside world', md: 'Creditors, debtors and bank. Go through the list once more and ask for each item: has money moved?' },
      { title: 'Adjust', md: 'Outstanding and prepaid amounts, depreciation, and the treatment of under- or over-absorbed overheads.' },
      { title: 'Close', md: 'One Profit and Loss Account, then the trial balance. If the two sides agree, the balance sheet will too.' },
    ],
  },
  {
    type: 'why',
    md: [
      '**If one set of books is better, why do some firms still keep two?**',
      'One set saves writing, avoids the reconciliation, and gives figures sooner. It also makes both offices check each other’s work every day.',
      '',
      'But it asks for more at the start: a good code, trained staff, and agreement on how to value stock and charge depreciation. Notional charges have no place in it. A firm that wants to compare an owned factory with a rented one has to do that on a separate sheet. For a small firm that needs a cost only now and then, two simple records may be enough.',
    ].join('\n'),
  },
];

// ---------------------------------------------------------------- cards

const card = cardMaker(T);

const cards = [
  card('c1', 'Integrated accounts', 'One set of books that serves both cost accounting and financial accounting.', 'The invoice for copper wire is entered once.', 'Thinking that the cost of jobs is lost.'),
  card('c1', 'How many profits do integrated accounts show?', 'One. So there is nothing to reconcile.', 'Bank charges and cost of sales are in the same Profit and Loss Account.', 'Preparing a reconciliation statement for such a firm.'),
  card('c1', 'Which account is missing in integrated accounts?', 'General Ledger Adjustment. The real accounts of bank, suppliers, customers and owners take its place.', 'Wages paid: Wages Control Dr. To Bank.', 'Crediting General Ledger Adjustment by habit.'),
  card('c2', 'Four things to settle before integration', 'How far to join the books, a coding system for both uses, a routine for accruals, and close work between the two offices.', 'Code 412-07: indirect wages, department 7.', 'Starting without a routine for outstanding expenses.'),
  card('c2', 'Partial integration', 'The books are joined up to a chosen point, such as prime cost or factory cost, and are separate beyond it.', 'Selling costs are analysed outside the joint ledger.', 'Expecting that nothing has to be reconciled.'),
  card('c3', 'Material bought on credit', 'Stores Ledger Control Dr. To Creditors. When it is paid: Creditors Dr. To Bank.', 'Wire ₹ 90,000 bought, ₹ 85,000 paid to suppliers.', 'Debiting stores again when the supplier is paid.'),
  card('c3', 'Sales in integrated accounts', 'Debtors or Bank Dr. To Sales. The cost: Cost of Sales Dr. To Finished Goods Control.', 'Sales ₹ 1,90,000 of goods that cost ₹ 1,48,000.', 'Crediting Finished Goods Control with the sales.'),
  card('c3', 'Depreciation in integrated accounts', 'Production Overhead Control Dr. To Provision for Depreciation, or To the asset.', 'Machinery loses ₹ 4,000 in June.', 'Crediting Bank, though no money is paid.'),
  card('c4', 'Third entry', 'The analysis of costs over jobs and departments, kept outside the main ledger and posted in total at the end of the period.', 'Wages ₹ 60,000 analysed: jobs ₹ 45,000, overheads ₹ 15,000.', 'Taking it for a third account in every entry.'),
  card('c4', 'Outstanding wages', 'Wages Control Dr. To Outstanding Wages. They are a cost of the month in which they were earned.', '₹ 10,000 earned in June and paid in July: a cost of June.', 'Charging them to July.'),
  card('c4', 'Prepaid expenses', 'Prepaid Expenses Dr. To the overhead account. They are an asset until they are used.', 'Rent ₹ 16,000 paid, ₹ 6,000 of it for later months.', 'Charging the whole payment to the month.'),
  card('c4', 'Machine built by the firm', 'Machinery Dr. with material, wages and a share of overheads. The control accounts are credited.', '₹ 16,500 + ₹ 14,250 + ₹ 17,100 = ₹ 47,850.', 'Leaving the cost in work in progress.'),
  card('c5', 'Trial balance of an integrated ledger', 'It holds stocks, machinery, debtors and bank on one side, and provisions, creditors, capital and profit on the other.', 'Both sides are ₹ 3,96,000 in the worked example.', 'Taking the provision for depreciation as a debit.'),
  card('c5', 'Stocks in the balance sheet', 'The balances of the stores, work-in-progress and finished goods control accounts are the stocks of the firm.', '₹ 35,000 + ₹ 19,000 + ₹ 34,000 = ₹ 88,000.', 'Leaving out work in progress.'),
  card('c6', 'Which entries are the same in both systems?', 'Those inside the factory: issues, analysis of wages, absorption of overheads, completed jobs, cost of goods sold.', 'Work-in-Progress Control Dr. To Stores Ledger Control.', 'Thinking that every entry changes.'),
  card('c6', 'Payment to a supplier', 'Integrated: Creditors Dr. To Bank. Separate cost books: no entry, as no cost changes.', '₹ 85,000 paid for material bought earlier.', 'Debiting General Ledger Adjustment in the cost books.'),
  card('c6', 'Integrated accounts: advantages', 'No reconciliation, no double work, quicker figures, and one record that both offices trust.', 'The June profit is known when the June entries are posted.', 'Forgetting that a good code and trained staff are needed.'),
];

// ---------------------------------------------------------------- hand-written questions

const written: WrittenQuestion[] = [
  {
    conceptId: 'c2',
    difficulty: 'easy',
    text: 'In its first month with integrated accounts, a firm finds that the overheads of its jobs jump in the months in which quarterly rent is paid. Which condition was not met?',
    hints: ['To which month does the rent belong?'],
    working: 'The rent belongs to three months. Without a routine for prepaid expenses, all of it falls on the month of payment.',
    explanation: 'There is no routine for prepaid and outstanding expenses.',
    choices: [
      ['The coding system does not name the landlord', 'Looked for the fault in the code.', 'The rent reached the right account, but in the wrong month.', 'key'],
      ['The books are joined completely', 'Took full integration for a fault.', 'Full integration works if expenses are placed in the right month.'],
      'A routine for prepaid and outstanding expenses',
      ['Notional rent has not been charged', 'Mixed up notional and real rent.', 'The rent is really paid.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'medium',
    text: 'How many of these events have the same entry in integrated accounts and in separate cost books: (1) material issued to a job, (2) creditors paid, (3) overheads absorbed, (4) wages paid, (5) jobs completed?',
    hints: ['Mark each one that touches the outside world.'],
    working: 'Creditors and wages paid touch the outside world. The first has no entry in separate cost books; the second credits Bank or General Ledger Adjustment. The other three stay inside the factory.',
    explanation: 'Three: (1), (3) and (5).',
    choices: [
      ['Two', 'Left out one of the moves inside the factory.', 'Issue, absorption and completion are all the same in both.', 'key'],
      'Three',
      ['Four', 'Counted wages paid.', 'The debit is the same, but the credit is not.'],
      ['Five', 'Thought that the two systems differ only in name.', 'The bank and the creditors have no account in separate cost books.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'medium',
    text: 'A trial balance of an integrated ledger does not agree: the debit side is ₹ 24,000 larger. Provision for depreciation is ₹ 12,000. What is the most likely cause?',
    hints: ['What happens to the two sides when a balance is put on the wrong one?'],
    working: 'A credit balance of ₹ 12,000 placed on the debit side makes the debit side ₹ 12,000 too large and the credit side ₹ 12,000 too small: a gap of ₹ 24,000.',
    explanation: 'The provision was entered on the debit side.',
    choices: [
      'The provision was entered on the debit side',
      ['The provision was left out', 'Took the gap to equal the balance.', 'Leaving it out would make a gap of ₹ 12,000.', 'key'],
      ['The provision was entered twice on the credit side', 'Looked for the fault on the other side.', 'That would make the credit side larger.'],
      ['Depreciation was not charged in the year', 'Looked for a missing entry with both sides.', 'An entry left out on both sides does not disturb the trial balance.'],
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'complex',
    text: 'A firm repaired its own roof with wages of ₹ 8,000 and material of ₹ 5,000, and extended its shop with wages of ₹ 20,000 and material of ₹ 30,000. A clerk charged all of it to production overheads. Overheads are absorbed at a fixed rate, and differences go to Profit and Loss. What is the effect on the profit?',
    conventions: ['No overheads are charged to the two pieces of work. Depreciation of the extension is left out.'],
    hints: ['Which of the two pieces of work makes an asset?'],
    working: 'The repair is an overhead. The extension is an asset: ₹ 20,000 + ₹ 30,000 = ₹ 50,000 should be debited to Buildings. Overheads incurred are ₹ 50,000 too high, and so is the under-absorption charged to Profit and Loss.',
    explanation: 'The profit is ₹ 50,000 too low.',
    choices: [
      ['The profit is ₹ 63,000 too low', 'Treated the repair as an asset as well.', 'A repair keeps the roof as it was, so it is a cost of the year.', 'key'],
      ['The profit is not affected', 'Thought that jobs had borne the amount.', 'The rate is fixed, so the excess is left in the overhead account and then written off.'],
      ['The profit is ₹ 13,000 too low', 'Took the repair for the mistake.', 'The repair is rightly an overhead.'],
      'The profit is ₹ 50,000 too low',
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'complex',
    text: 'A firm changes from separate cost books to integrated accounts on 1 April 2026. Its General Ledger Adjustment Account has a credit balance of ₹ 1,40,000, and the financial books value the same stocks at ₹ 1,32,000. What happens to the account?',
    conventions: ['The cost ledger holds only stocks and this account. The firm adopts the values of the financial books.'],
    hints: ['What do the other accounts of the cost ledger add up to?'],
    working: 'The stocks in the cost ledger are ₹ 1,40,000. They are brought down to ₹ 1,32,000, and the account falls with them. It is then closed, as the stocks stand against the capital and the debts of the firm.',
    explanation: 'It is closed. The stock accounts open in the new ledger at ₹ 1,32,000.',
    choices: [
      ['It is carried to the new ledger as a liability of ₹ 1,40,000', 'Took it for a debt.', 'It stood for the financial books, and nobody is owed the amount.', 'key'],
      'It is closed, and stocks open at ₹ 1,32,000',
      ['It is added to the capital of the firm', 'Counted the stocks twice.', 'The capital in the financial books covers these stocks already.'],
      ['It is kept with a balance of ₹ 8,000', 'Kept the difference in value in the account.', 'With one value for the stocks no difference is left.'],
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

// ---------------------------------------------------------------- ladder

const ladder = [
  lessonLevel(T, 1, 'Lesson: one set of books'),
  cardsLevel(T, 2, 'Cards: entries and terms'),
  questionLevel(T, 3, 'recognition', 'Know the system', 10, 0.8, {
    templateIds: ['C17.true-integrated-accounts', 'C17.true-conditions', 'C17.account-debited', 'C17.which-system', 'C17.tf-one-set-of-books'],
    handwrittenIds: hwIds(T, 1),
  }),
  questionLevel(T, 4, 'practice', 'First figures', 10, 0.7, { kinds: ['mcq'], difficulty: ['easy'] }),
  questionLevel(T, 5, 'guided', 'Entries, step by step', 8, 0.7, {
    templateIds: ['C17.account-credited', 'C17.match-event-and-entry', 'C17.true-analysis-of-costs', 'C17.place-in-the-final-accounts', 'C17.true-comparison'],
    handwrittenIds: hwIds(T, 2),
  }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Bank, customers and wages', 10, 0.7, {
    templateIds: ['C17.closing-balance-of-creditors', 'C17.total-sales-from-debtors', 'C17.closing-balance-of-bank', 'C17.wages-charged-to-the-month', 'C17.account-credited'],
  }),
  questionLevel(T, 7, 'medium', 'From cost to final accounts', 10, 0.7, {
    templateIds: ['C17.machine-built-by-the-firm', 'C17.profit-of-the-firm', 'C17.place-in-the-final-accounts', 'C17.true-analysis-of-costs'],
    handwrittenIds: hwIds(T, 3),
  }),
  questionLevel(T, 8, 'complex', 'Harder questions', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 4, 5) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 150 }),
];

const glossary = [
  { term: 'Integrated accounts', definition: 'One set of books that serves both cost and financial accounting.' },
  { term: 'Partial integration', definition: 'Books joined up to a chosen point, such as factory cost, and kept apart beyond it.' },
  { term: 'Third entry', definition: 'The analysis of costs kept outside the main ledger and posted to it in total.' },
  { term: 'Coding system', definition: 'Numbers or letters on vouchers that lead each entry to its account, job and department.' },
  { term: 'Outstanding expense', definition: 'An expense of the period that has not been paid yet: a liability.' },
  { term: 'Prepaid expense', definition: 'An amount paid for a later period: an asset.' },
  { term: 'Provision for Depreciation', definition: 'An account that collects the depreciation of an asset, shown as a deduction from its cost.' },
  { term: 'Cost of Sales Account', definition: 'The account that collects the cost of the goods sold, before it is closed to Profit and Loss.' },
  { term: 'Trial balance', definition: 'A list of all balances of a ledger, whose debit and credit sides must agree.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P08',
    unitId: 'P08-M4',
    unitTitle: 'Cost book keeping',
    title: 'Integrated accounts',
    summary:
      'One set of books for cost and financial accounting; what has to be settled before the books are joined; entries with bank, creditors, debtors and provisions; control accounts and the analysis of costs; outstanding and prepaid amounts; the trial balance and balance sheet; and the comparison with separate cost books.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
