/**
 * A03 Accounting cycle and journal entries: the topic pack (concepts, lesson, cards, hand-written questions, ladder and
 * glossary). A new learner may meet this topic early, so the lesson starts from a shop opening its doors and the first
 * levels stay easy.
 */
import { formatRupees as r } from '@/engine/math/money';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Card, Concept, LessonBlock, Question } from '../types';

const T = 'A03';
const TF_ASK = 'State whether the statement is true or false, and give a reason.';
const WHOLE = 'Amounts are in whole rupees.';
const WHOLE_ANSWER = 'Give the answer in whole rupees.';
const GOODS = 'Goods bought for resale are debited to Purchases A/c and goods sold are credited to Sales A/c.';

// ---------------------------------------------------------------- concepts

const concepts: Concept[] = [
  { id: 'c1', title: 'Double entry, accounts, debit and credit', oneLiner: 'Every transaction has two sides, so at least two accounts move; debit is the left side and credit the right.', links: ['c2', 'c4'] },
  { id: 'c2', title: 'The accounting equation', oneLiner: 'Assets always equal liabilities plus capital, and every transaction keeps it that way.', links: ['c1', 'c3'] },
  { id: 'c3', title: 'Classifying accounts', oneLiner: 'Accounts are personal, real or nominal in the traditional view, and assets, liabilities, capital, revenue or expenses in the modern one.', links: ['c2', 'c4'] },
  { id: 'c4', title: 'The rules of debit and credit', oneLiner: 'The golden rules and the increase and decrease rules are two routes to the same entry.', links: ['c3', 'c5'] },
  { id: 'c5', title: 'The journal and simple entries', oneLiner: 'The journal is the first record, in date order, showing the account debited, the account credited and a narration.', links: ['c4', 'c6'] },
  { id: 'c6', title: 'Compound entries, discounts, drawings and bad debts', oneLiner: 'One entry can hold several lines, trade discount stays out of the books, and goods not sold leave at cost.', links: ['c5'] },
  { id: 'c10', title: 'The accounting cycle', oneLiner: 'Only events that change the financial position are recorded, and the record then passes through the same steps every year.', links: ['c1', 'c5'] },
  { id: 'c11', title: 'Chart of accounts and codes', oneLiner: 'A chart of accounts lists every ledger account with a number, and the number shows what kind of account it is.', links: ['c3', 'c10'] },
];

// ---------------------------------------------------------------- lesson

const lessonBase = (n: number, conceptId: string) => ({ id: `lesson:${T}:${String(n).padStart(2, '0')}`, templateId: 'lesson', topicId: T, conceptId });

const lessonChecks: Question[] = [
  {
    id: 'lesson:A03:01',
    templateId: 'lesson',
    topicId: T,
    conceptId: 'c2',
    kind: 'numeric',
    difficulty: 'easy',
    marks: 2,
    prompt: { text: `Sneha’s stationery shop owns assets of ${r(340000)} and owes its suppliers ${r(90000)}. Find the capital of the shop.` },
    conventions: [WHOLE_ANSWER],
    hints: ['Assets = Liabilities + Capital.'],
    working: [{ title: 'Use the equation', text: `${r(340000)} − ${r(90000)} = ${r(250000)}` }],
    explanation: `Capital is what is left of the assets after outsiders are paid: ${r(250000)}.`,
    unit: 'rupees',
    answer: 250000,
    tolerance: 0,
    display: r(250000),
    errors: [
      { value: 430000, mistake: 'Added the two figures.', why: 'Assets are already the total of both claims, so the liabilities are taken away.', key: true },
      { value: 90000, mistake: 'Gave the liabilities.', why: 'That is what is owed to outsiders; capital is what is left for the owner.' },
      { value: 340000, mistake: 'Gave the assets.', why: 'The assets are funded partly by suppliers, so they are not all capital.' },
    ],
  },
  {
    ...lessonBase(3, 'c10'),
    kind: 'mcq',
    difficulty: 'easy',
    marks: 1,
    prompt: { text: 'Which of these is recorded in the books of Sneha’s shop today?' },
    conventions: [],
    hints: ['What the shop owns or owes must change today.'],
    working: [{ title: 'Test each event', text: 'Only the credit purchase changes what the shop owns and what it owes.' }],
    explanation: 'The goods are in the shop and their price is owed, so two accounts change. The other three may lead to transactions later.',
    options: [
      { id: 'a', text: 'A new assistant is told to start work next Monday' },
      { id: 'b', text: 'Notebooks arrive from a supplier, to be paid for next month' },
      { id: 'c', text: 'A supplier sends the price list for the new season' },
      { id: 'd', text: 'Sneha decides to look for a larger shop' },
    ],
    answer: 'b',
    errors: [
      { value: 'a', mistake: 'Recorded an appointment.', why: 'Nothing is owed until some work has been done.', key: true },
      { value: 'c', mistake: 'Recorded a price list.', why: 'It changes nothing the shop owns or owes.' },
      { value: 'd', mistake: 'Recorded a plan.', why: 'A decision alone moves no money and creates no debt.' },
    ],
  },
];

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: `Sneha opens a small stationery shop. The first step is to put money into the shop’s bank account. Two things have happened at once: the shop has money, and the shop owes that money to Sneha. Accounting treats the shop and its owner as separate, and it writes down both sides of every event. This is the **double entry system**, and it is the base of everything else in this paper.\n\nThe record of one item is called an **account**. It has two sides: the left is the **debit** side, the right is the **credit** side. These words mean nothing more than left and right. Each entry rests on a document such as an invoice, a cash memo, a pay slip or a bank pass book.`,
  },
  {
    type: 'example',
    title: 'The accounting equation at work',
    md: `What the shop owns is always equal to what it owes to outsiders and to its owner: **Assets = Liabilities + Capital**. Each line below keeps the two sides equal. An expense lowers capital, because it lowers what is left for the owner. Goods are counted here as an asset until they are sold. Spread out by term, the same equation reads: capital + long-term liabilities = fixed assets + current assets − current liabilities.`,
    table: {
      head: ['Event', 'Assets', 'Liabilities', 'Capital'],
      rows: [
        ['Sneha pays in the opening capital', r(300000), '—', r(300000)],
        [`Goods bought on credit for ${r(80000)}`, r(380000), r(80000), r(300000)],
        [`Rent of ${r(6000)} paid`, r(374000), r(80000), r(294000)],
        [`Supplier paid ${r(30000)}`, r(344000), r(50000), r(294000)],
      ],
    },
  },
  {
    type: 'table',
    table: {
      caption: 'The traditional view: the golden rules',
      head: ['Class of account', 'What it covers', 'Debit', 'Credit'],
      rows: [
        ['Personal', 'Natural persons (people), artificial persons (firms, companies, clubs) and representative items (amounts outstanding or prepaid)', 'The receiver', 'The giver'],
        ['Real', 'Things the business owns, other than debts', 'What comes in', 'What goes out'],
        ['Nominal', 'Expenses, losses, incomes and gains', 'Expenses and losses', 'Incomes and gains'],
      ],
    },
  },
  {
    type: 'table',
    table: {
      caption: 'The modern view: increase and decrease',
      head: ['Class of account', 'Normal balance', 'An increase is a', 'A decrease is a'],
      rows: [
        ['Asset', 'Debit', 'Debit', 'Credit'],
        ['Liability', 'Credit', 'Credit', 'Debit'],
        ['Capital', 'Credit', 'Credit', 'Debit'],
        ['Revenue', 'Credit', 'Credit', 'Debit'],
        ['Expense', 'Debit', 'Debit', 'Credit'],
        ['Drawings (withdrawals)', 'Debit', 'Debit', 'Credit'],
      ],
    },
  },
  { type: 'check', question: lessonChecks[0] as Question },
  {
    type: 'steps',
    title: 'Passing a journal entry',
    steps: [
      { title: 'Name the accounts', md: 'Ask which two or more things changed. Sneha buys a shelf for the shop by cheque: furniture came in, and the bank balance fell.' },
      { title: 'Choose the sides', md: `Debit Furniture A/c and credit Bank A/c. Goods for resale would go to Purchases A/c instead, because the purpose decides the account.` },
      { title: 'Write it up', md: 'The journal is a book of original entry, kept in date order, with columns for the date, the particulars, the ledger folio, and the debit and credit amounts. A short narration below says why the entry was made. If it runs over several pages, the totals are carried forward.' },
      { title: 'Check the totals', md: `A compound entry can have several lines, but the two sides must agree. If a customer owing ${r(10000)} pays ${r(9800)} in full settlement, debit Bank A/c ${r(9800)} and Discount Allowed A/c ${r(200)}, and credit the customer ${r(10000)}.` },
      { title: 'Watch the discounts and goods', md: `Trade discount is taken off before the entry, so it never appears. Goods the owner takes, or gives away as free samples, leave at cost by a credit to Purchases A/c; the debit goes to Drawings A/c or Advertisement A/c. A debt lost is debited to Bad Debts A/c, and a later recovery is credited to Bad Debts Recovered A/c, because the customer’s account is closed.` },
    ],
  },
  {
    type: 'why',
    md: 'Why bother with the two views of accounts? They are two ways of asking one question, and they always agree. The rules of increase and decrease tie every entry to the equation; the golden rules are a quick habit for the same result. Use whichever makes you surer, and check with the other.',
  },
  {
    type: 'steps',
    title: 'The accounting cycle: from an event to the accounts of the year',
    steps: [
      { title: 'Identify', md: 'Ask whether an event changes what the business owns or owes. Buying goods on credit does. Placing an order, or appointing a manager, does not, so it is an event but not a transaction.' },
      { title: 'Journal, then ledger', md: 'Each transaction is written in the journal and then posted to the accounts it touches in the ledger.' },
      { title: 'Trial balance', md: 'The ledger balances are listed to see whether debits equal credits. This is the unadjusted trial balance.' },
      { title: 'Adjust', md: 'Entries are passed for items such as unpaid rent or depreciation, and a second, adjusted trial balance is drawn up.' },
      { title: 'Close and report', md: 'Income and expense accounts are closed at the year end. The profit and the Balance Sheet are prepared, and the cycle starts again.' },
    ],
  },
  {
    type: 'why',
    md: `Why give every account a number? A large business has hundreds of accounts, and a number is quicker to find and harder to mistake than a name. The list of all accounts with their numbers is the **chart of accounts**. The first digit usually shows the kind of account. One common plan is 1000s for assets, 2000s for liabilities, 3000s for the owner’s equity, 4000s for sales, 5000s for the cost of goods sold, 6000s for overhead expenses, 7000s for other income and 8000s for other losses. Gaps are left between numbers so that new accounts can be fitted in. A firm with branches may put a division and a department in front: 02-15-610 could be rent (610) of the stores (15) at the second branch (02).`,
  },
  { type: 'check', question: lessonChecks[1] as Question },
];

// ---------------------------------------------------------------- cards

const card = (id: string, conceptId: string, front: string, back: string, example: string, usualMistake: string): Card => ({ id, conceptId, front, back, example, usualMistake });

const cards: Card[] = [
  card('A03.card.01', 'c1', 'Double entry system', 'Every transaction has two aspects, and both are recorded, so at least two accounts move and debits equal credits.', `Buying furniture for ${r(40000)} by cheque: Furniture A/c up, Bank A/c down.`, 'Recording only the side that seems to matter, such as the cash paid.'),
  card('A03.card.02', 'c1', 'Advantages of double entry', 'Accuracy can be tested by a trial balance; profit or loss and the financial position can be found; detail can be kept as needed; years can be compared.', `A shop with sales of ${r(900000)} can see which costs ate its profit.`, 'Thinking a trial balance that agrees proves there is no error at all.'),
  card('A03.card.03', 'c1', 'Debit and credit', 'Debit is the left side of an account and credit is the right side. The words do not mean bad or good.', `A debit of ${r(5000)} to Cash A/c is money coming in.`, 'Reading debit as a loss and credit as a gain.'),
  card('A03.card.04', 'c2', 'Accounting equation', 'Assets = Liabilities + Capital, at every moment and after every transaction.', `Assets ${r(500000)} with liabilities ${r(120000)} leave capital of ${r(380000)}.`, 'Adding liabilities to assets to find capital.'),
  card('A03.card.05', 'c2', 'Profit from the equation', 'Profit is closing capital less opening capital, plus drawings, less fresh capital brought in.', `Capital rose from ${r(400000)} to ${r(460000)}, with drawings of ${r(30000)} and no fresh capital: profit ${r(90000)}.`, 'Treating the rise in capital as the profit without adjusting for drawings.'),
  card('A03.card.06', 'c3', 'Personal accounts', 'Accounts of natural persons, artificial persons such as companies and clubs, and representative items such as amounts outstanding or prepaid.', `Outstanding Rent A/c of ${r(8000)} stands for the landlord who is owed.`, 'Calling Outstanding Rent A/c nominal because of the word rent.'),
  card('A03.card.07', 'c3', 'Real and nominal accounts', 'Real accounts are things owned, other than debts. Nominal accounts are expenses, losses, incomes and gains, and they close to profit or loss.', `Land A/c of ${r(900000)} is real; Rent A/c of ${r(60000)} is nominal.`, 'Treating Rent A/c as real because it relates to land or a building.'),
  card('A03.card.08', 'c3', 'Modern classification', 'Assets and expenses rise by a debit. Liabilities, capital and revenue rise by a credit. Drawings rise by a debit and reduce capital.', `Commission of ${r(4000)} earned is revenue, so it is a credit.`, 'Giving capital a debit balance like an asset.'),
  card('A03.card.09', 'c4', 'Golden rules', 'Personal: debit the receiver, credit the giver. Real: debit what comes in, credit what goes out. Nominal: debit expenses and losses, credit incomes and gains.', `Sale of ${r(7000)} on credit to Ravi: Ravi receives, so debit Ravi.`, 'Applying a real-account rule to a person.'),
  card('A03.card.10', 'c5', 'The journal', 'A book of original entry, in date order, with date, particulars, ledger folio, debit and credit columns and a narration under each entry. It is the base for posting to the ledger. Journals are general, or specialised for transactions that repeat often.', `Bank A/c Dr. ${r(50000)}, To Capital A/c ${r(50000)}, being capital introduced.`, 'Leaving out the narration, which explains why the entry exists.'),
  card('A03.card.11', 'c5', 'Purpose decides the account', 'Goods for resale go to Purchases A/c; things kept for use go to their asset account; costs of bringing an asset into use go to that asset.', `Wages of ${r(6000)} to install a machine are debited to Machinery A/c.`, 'Debiting Wages A/c because the payment is called wages.'),
  card('A03.card.12', 'c6', 'Compound and combined entries', 'One entry may have several debits or credits. Similar transactions on one date may be combined, as long as the totals agree.', `Rent ${r(5000)} and salaries ${r(9000)} paid together: Bank A/c credited ${r(14000)}.`, 'Letting the two sides differ in a long entry.'),
  card('A03.card.13', 'c6', 'Trade and cash discount', 'Trade discount is off the list price and never recorded. Cash discount is for prompt payment and goes to Discount Allowed or Discount Received.', `List ${r(10000)} less 10% trade discount is recorded at ${r(9000)}.`, 'Recording the trade discount in a discount account.'),
  card('A03.card.14', 'c6', 'Goods that are not sold', 'Goods the owner takes go to Drawings A/c and free samples to Advertisement A/c, in each case by a credit to Purchases A/c at cost.', `Goods costing ${r(3000)} taken home: Drawings A/c debited, Purchases A/c credited.`, 'Crediting Sales A/c when nothing was sold.'),
  card('A03.card.15', 'c6', 'Bad debts and recovery', 'A debt lost is debited to Bad Debts A/c. Money later received on it is credited to Bad Debts Recovered A/c, not to the customer.', `${r(2000)} recovered: Bank A/c debited, Bad Debts Recovered A/c credited.`, 'Crediting the customer, whose account was closed when the debt was written off.'),
  card('A03.card.20', 'c10', 'Event or transaction?', 'Every transaction is an event, but an event is a transaction only if it changes the financial position and can be measured in money.', `Ordering goods worth ${r(50000)} is an event. Receiving them on credit is a transaction.`, 'Recording an order or an appointment as soon as it is made.'),
  card('A03.card.21', 'c10', 'Steps of the accounting cycle', 'Identify, journalise, post to the ledger, trial balance, adjusting entries, adjusted trial balance, close the books, prepare the financial statements.', `Rent of ${r(9000)} still unpaid enters at the adjusting stage, after the first trial balance.`, 'Placing the ledger before the journal.'),
  card('A03.card.22', 'c11', 'Chart of accounts', 'The full list of ledger accounts, each with its number. Balance Sheet accounts come first, then income and expenses.', `1010 Cash ${r(20000)} and 6120 Rent ${r(8000)} sit in different ranges.`, 'Mixing it up with a trial balance, which lists balances and not just accounts.'),
  card('A03.card.23', 'c11', 'Reading a code', 'The first digit gives the kind of account. With branches, the division comes first, then the department, then the account.', `03-14-620 with ${r(5000)}: division 03, department 14, account 620.`, 'Reading the parts in the wrong order.'),
  card('A03.card.24', 'c2', 'The equation before the books are closed', 'Assets + Expenses + Drawings = Liabilities + Capital + Revenue. The left side holds debit balances and the right side credit balances.', `${r(500000)} + ${r(90000)} + ${r(10000)} = ${r(150000)} + ${r(300000)} + ${r(150000)}.`, 'Putting drawings on the side of the liabilities.'),
];

// ---------------------------------------------------------------- hand-written questions

const base = (n: number, conceptId: string, difficulty: Question['difficulty'], marks: number) => ({
  id: `hw:${T}:${String(n).padStart(2, '0')}`,
  templateId: 'handwritten',
  topicId: T,
  conceptId,
  difficulty,
  marks,
});

const handwritten: Question[] = [
  {
    ...base(1, 'c1', 'easy', 2),
    kind: 'tf',
    prompt: { text: `${TF_ASK}\n\nIf a shop pays ${r(2000)} in cash for rent, only Cash A/c changes.` },
    conventions: [],
    hints: ['What did the shop get for the money?'],
    working: [{ title: 'Two sides', text: 'Cash falls, and the expense in Rent A/c rises.' }],
    explanation: 'False. Every transaction touches at least two accounts.',
    answer: false,
    reason: 'Double entry records both aspects, so Rent A/c is debited and Cash A/c is credited.',
    errors: [{ value: true, mistake: 'Looked only at the cash.', why: 'The money went somewhere, and that is the other side of the entry.', key: true }],
  },
  {
    ...base(2, 'c3', 'easy', 1),
    kind: 'mcq',
    prompt: { text: 'Which of these is a nominal account under the traditional approach?' },
    conventions: [],
    hints: ['Nominal accounts hold expenses, losses, incomes and gains.'],
    working: [{ title: 'Classify', text: 'Wages are an expense, so Wages A/c is nominal.' }],
    explanation: 'Wages A/c is nominal. Land is real, a customer is personal, and an amount prepaid stands for a person.',
    options: [
      { id: 'a', text: 'Land A/c' },
      { id: 'b', text: 'Wages A/c' },
      { id: 'c', text: 'Deepa Nair A/c' },
      { id: 'd', text: 'Prepaid Insurance A/c' },
    ],
    answer: 'b',
    errors: [
      { value: 'a', mistake: 'Chose a real account.', why: 'Land is a thing the business owns.' },
      { value: 'c', mistake: 'Chose a personal account.', why: 'This is the account of a person.' },
      { value: 'd', mistake: 'Went by the word insurance.', why: 'A prepaid amount is an asset that stands for a person, so it is personal.', key: true },
    ],
  },
  {
    ...base(3, 'c2', 'easy', 2),
    kind: 'numeric',
    prompt: { text: `A business has capital of ${r(620000)} and liabilities of ${r(185000)}. Find its total assets.` },
    conventions: [WHOLE_ANSWER],
    hints: ['Assets = Liabilities + Capital.'],
    working: [{ title: 'Add the claims', text: `${r(620000)} + ${r(185000)} = ${r(805000)}` }],
    explanation: `Assets equal the two claims on them: ${r(805000)}.`,
    unit: 'rupees',
    answer: 805000,
    tolerance: 0,
    display: r(805000),
    errors: [
      { value: 435000, mistake: 'Took the liabilities from the capital.', why: 'Assets are funded by both, so the two are added.', key: true },
      { value: 620000, mistake: 'Gave the capital.', why: 'Liabilities fund assets too.' },
    ],
  },
  {
    ...base(4, 'c5', 'easy', 2),
    kind: 'entry',
    prompt: { text: `Sold goods on credit to Ravi Menon for ${r(18000)}. Pass the journal entry.` },
    conventions: [GOODS, WHOLE],
    hints: ['Who received? Who owes the money now?'],
    working: [{ title: 'Entry', text: `Debit Ravi Menon A/c and credit Sales A/c with ${r(18000)}.` }],
    explanation: 'The customer now owes the business, and the sale is income.',
    accounts: ['Ravi Menon A/c', 'Sales A/c', 'Cash A/c', 'Purchases A/c'],
    answer: [
      { account: 'Ravi Menon A/c', side: 'dr', amount: 18000 },
      { account: 'Sales A/c', side: 'cr', amount: 18000 },
    ],
    narration: 'Being goods sold on credit to Ravi Menon.',
    errors: [
      { value: [{ account: 'Cash A/c', side: 'dr', amount: 18000 }, { account: 'Sales A/c', side: 'cr', amount: 18000 }], mistake: 'Treated it as a cash sale.', why: 'No money came in; the customer owes it.', key: true },
    ],
  },
  {
    ...base(5, 'c4', 'medium', 1),
    kind: 'mcq',
    prompt: { text: `An electricity bill of ${r(12000)} is paid by cheque. Which account is credited?` },
    conventions: [],
    hints: ['What left the business?'],
    working: [{ title: 'Apply the rule', text: 'Money left the bank, and the bank balance is what falls.' }],
    explanation: 'Bank A/c is credited, and Electricity Charges A/c is debited as an expense. The supplier’s account does not come in, because nothing was owed.',
    options: [
      { id: 'a', text: 'Power Company’s A/c' },
      { id: 'b', text: 'Electricity Charges A/c' },
      { id: 'c', text: 'Bank A/c' },
      { id: 'd', text: 'Capital A/c' },
    ],
    answer: 'c',
    errors: [
      { value: 'a', mistake: 'Credited the power company.', why: 'The company was paid, and nothing is owed.' },
      { value: 'b', mistake: 'Credited the expense.', why: 'Expenses are debited.', key: true },
      { value: 'd', mistake: 'Credited capital.', why: 'The owner brought in nothing.' },
    ],
  },
  {
    ...base(6, 'c2', 'medium', 3),
    kind: 'numeric',
    prompt: { text: `Capital was ${r(700000)} at the start of the year and ${r(810000)} at the end. During the year the owner brought in ${r(50000)} and drew ${r(36000)}. Find the profit for the year.` },
    conventions: [WHOLE_ANSWER],
    hints: ['Start with the rise in capital.', 'Add back the drawings and take off the fresh capital.'],
    working: [{ title: 'Profit', text: `${r(810000)} − ${r(700000)} + ${r(36000)} − ${r(50000)} = ${r(96000)}` }],
    explanation: `Drawings hid some of the profit and fresh capital looked like profit, so the true figure is ${r(96000)}.`,
    unit: 'rupees',
    answer: 96000,
    tolerance: 0,
    display: r(96000),
    errors: [
      { value: 110000, mistake: 'Took the whole rise in capital as profit.', why: 'The rise is affected by fresh capital and drawings.', key: true },
      { value: 146000, mistake: 'Did not take off the fresh capital.', why: 'Money brought in by the owner is not profit.' },
      { value: 60000, mistake: 'Did not add back the drawings.', why: 'Drawings reduced capital but are not a loss.' },
    ],
  },
  {
    ...base(7, 'c6', 'medium', 2),
    kind: 'entry',
    prompt: { text: `Paid ${r(39200)} by cheque to Gill Wholesalers in full settlement of ${r(40000)} owed. Pass the journal entry.` },
    conventions: ['Pass one combined journal entry.', WHOLE],
    hints: ['The whole debt goes.', 'What is the gain to the business?'],
    working: [{ title: 'Entry', text: `Debit Gill Wholesalers A/c ${r(40000)}; credit Bank A/c ${r(39200)} and Discount Received A/c ${r(800)}.` }],
    explanation: `The debt of ${r(40000)} is cleared for less, and the ${r(800)} saved is a gain.`,
    accounts: ['Gill Wholesalers A/c', 'Bank A/c', 'Discount Received A/c', 'Discount Allowed A/c'],
    answer: [
      { account: 'Gill Wholesalers A/c', side: 'dr', amount: 40000 },
      { account: 'Bank A/c', side: 'cr', amount: 39200 },
      { account: 'Discount Received A/c', side: 'cr', amount: 800 },
    ],
    narration: 'Being a cheque paid to Gill Wholesalers in full settlement and discount received.',
    errors: [
      { value: [{ account: 'Gill Wholesalers A/c', side: 'dr', amount: 39200 }, { account: 'Bank A/c', side: 'cr', amount: 39200 }], mistake: 'Debited the supplier with the cheque only.', why: 'That would leave a balance, but the debt is settled in full.', key: true },
    ],
  },
  {
    ...base(11, 'c10', 'medium', 1),
    kind: 'mcq',
    prompt: { text: 'The accountant of Devika Stores has just passed an entry for insurance that covers part of next year. Which step comes next in the accounting cycle?' },
    conventions: [],
    hints: ['This was an adjusting entry. What checks the ledger after the adjustments?'],
    working: [{ title: 'Place the entry in the cycle', text: 'Prepaid insurance is an adjustment, and adjustments are followed by the adjusted trial balance.' }],
    explanation: 'The adjusted trial balance shows whether debits still equal credits. The financial statements are prepared from it.',
    options: [
      { id: 'a', text: 'Draw up the unadjusted trial balance' },
      { id: 'b', text: 'Identify the transactions of the year' },
      { id: 'c', text: 'Draw up the adjusted trial balance' },
      { id: 'd', text: 'Record the sales of the year in the journal' },
    ],
    answer: 'c',
    errors: [
      { value: 'a', mistake: 'Mixed up the two trial balances.', why: 'The unadjusted one is drawn up before any adjusting entry.', key: true },
      { value: 'b', mistake: 'Went back to the first step.', why: 'The transactions were identified as they happened.' },
      { value: 'd', mistake: 'Went back to the daily record.', why: 'Sales were journalised long before the adjustments began.' },
    ],
  },
  {
    ...base(12, 'c11', 'medium', 1),
    kind: 'mcq',
    prompt: { text: 'A shop uses the 1000s for assets, the 2000s for liabilities, the 4000s for sales, the 6000s for expenses and the 7000s for other income. It receives rent for a room it does not need. Which code suits the account?' },
    conventions: [],
    hints: ['Is this rent paid or rent received?'],
    working: [{ title: 'Classify first', text: 'Rent received is income, but not from selling goods, so it belongs in the 7000s.' }],
    explanation: 'The word rent does not decide the code. Here the shop earns the rent, and letting rooms is not its trade.',
    options: [
      { id: 'a', text: '6240' },
      { id: 'b', text: '4110' },
      { id: 'c', text: '2130' },
      { id: 'd', text: '7120' },
    ],
    answer: 'd',
    errors: [
      { value: 'a', mistake: 'Treated rent received as rent paid.', why: 'The 6000s are for costs of the business.', key: true },
      { value: 'b', mistake: 'Treated it as sales.', why: 'The 4000s are for what the shop sells.' },
      { value: 'c', mistake: 'Treated income as a debt.', why: 'Nothing is owed to anyone for rent already earned.' },
    ],
  },
  {
    ...base(13, 'c2', 'complex', 1),
    kind: 'mcq',
    prompt: { text: `Prakash Hardware has assets of ${r(640000)} and liabilities of ${r(150000)}. During the year it earned revenue of ${r(320000)}, had expenses of ${r(230000)}, and the owner drew ${r(40000)}. What was the capital at the start of the year, if no fresh capital came in?` },
    conventions: [],
    hints: ['Assets + Expenses + Drawings = Liabilities + Capital + Revenue.'],
    working: [{ title: 'Fill in the equation', text: `${r(640000)} + ${r(230000)} + ${r(40000)} − ${r(150000)} − ${r(320000)} = ${r(440000)}` }],
    explanation: `The profit of ${r(90000)} less drawings of ${r(40000)} raised the capital from ${r(440000)} to ${r(490000)}.`,
    options: [
      { id: 'a', text: r(490000) },
      { id: 'b', text: r(400000) },
      { id: 'c', text: r(440000) },
      { id: 'd', text: r(540000) },
    ],
    answer: 'c',
    errors: [
      { value: 'a', mistake: 'Gave the capital at the end of the year.', why: 'Assets less liabilities is the capital now, after profit and drawings.', key: true },
      { value: 'b', mistake: 'Took off the profit but did not add back the drawings.', why: 'Drawings lowered the capital during the year, so they are added back.' },
      { value: 'd', mistake: 'Went forward from the closing capital.', why: 'The question asks for the start of the year, so profit is taken off and drawings are added back.' },
    ],
  },
  {
    ...base(14, 'c6', 'complex', 1),
    kind: 'mcq',
    prompt: { text: `Lata Footwear buys goods with a list price of ${r(50000)} less 10% trade discount, and pays at once by cheque after a further cash discount of 2%. Which accounts are credited?` },
    conventions: [],
    hints: ['Work out the price after trade discount first. Only one of the two discounts has an account.'],
    working: [{ title: 'Two discounts', text: `Price ${r(45000)}; cash discount ${r(900)}; cheque ${r(44100)}.` }],
    explanation: `Purchases A/c is debited with ${r(45000)}. The credits must add up to the same amount: the cheque and the cash discount.`,
    options: [
      { id: 'a', text: `Bank A/c ${r(44100)}; Discount Received A/c ${r(5900)}` },
      { id: 'b', text: `Bank A/c ${r(44100)}; Discount Received A/c ${r(900)}` },
      { id: 'c', text: `Bank A/c ${r(45000)}; Discount Received A/c ${r(900)}` },
      { id: 'd', text: `Bank A/c ${r(44000)}; Discount Received A/c ${r(1000)}` },
    ],
    answer: 'b',
    errors: [
      { value: 'a', mistake: 'Recorded the trade discount as well.', why: `The trade discount of ${r(5000)} never enters the books.`, key: true },
      { value: 'c', mistake: 'Did not take the cash discount off the cheque.', why: 'The cheque is what is left after both discounts.' },
      { value: 'd', mistake: 'Took the cash discount on the list price.', why: 'Cash discount is worked out on the price after trade discount.' },
    ],
  },
];

// ---------------------------------------------------------------- ladder

const hw = (...ns: number[]) => ns.map((n) => `hw:${T}:${String(n).padStart(2, '0')}`);

const ladder = [
  lessonLevel(T, 1, 'Lesson: from a transaction to a journal entry'),
  cardsLevel(T, 2, 'Cards: accounts, rules, entries and codes'),
  questionLevel(T, 3, 'recognition', 'Sides, classes and the equation', 10, 0.8, {
    kinds: ['mcq', 'tf'],
    difficulty: ['easy'],
    conceptIds: ['c1', 'c2', 'c3', 'c4', 'c10', 'c11'],
    handwrittenIds: hw(1, 2),
  }),
  questionLevel(T, 4, 'practice', 'Your first journal entries', 8, 0.7, {
    kinds: ['entry', 'mcq'],
    difficulty: ['easy'],
    conceptIds: ['c4', 'c5'],
    handwrittenIds: hw(4),
  }),
  questionLevel(T, 5, 'guided', 'The equation in numbers', 6, 0.7, {
    kinds: ['numeric', 'mcq'],
    difficulty: ['easy', 'medium'],
    conceptIds: ['c1', 'c2'],
    handwrittenIds: hw(3, 6),
  }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Compound entries, discounts and bad debts', 8, 0.7, {
    kinds: ['entry', 'mcq'],
    difficulty: ['medium'],
    conceptIds: ['c4', 'c5', 'c6'],
    handwrittenIds: hw(5, 7),
  }),
  questionLevel(T, 7, 'medium', 'The accounting cycle and codes', 8, 0.7, {
    kinds: ['mcq', 'tf'],
    difficulty: ['easy', 'medium'],
    conceptIds: ['c1', 'c10', 'c11'],
    handwrittenIds: hw(11, 12),
  }),
  questionLevel(T, 8, 'complex', 'Harder equations, codes and journals', 6, 0.7, {
    kinds: ['mcq'],
    difficulty: ['complex'],
    handwrittenIds: hw(13, 14),
  }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 10, 0.7, {
    kinds: ['mcq', 'tf', 'numeric', 'entry'],
    difficulty: ['easy', 'medium', 'complex'],
  }),
  questionLevel(T, 10, 'challenge', 'Challenge', 10, 0.6, {
    kinds: ['mcq', 'tf', 'numeric', 'entry'],
    difficulty: ['medium', 'complex'],
  }),
];

// ---------------------------------------------------------------- glossary

const glossary = [
  { term: 'Account', definition: 'The record of one item, with a debit side on the left and a credit side on the right.' },
  { term: 'Transaction', definition: 'An event, usually with an outside party, that can be measured in money and is backed by a document.' },
  { term: 'Accounting equation', definition: 'Assets = Liabilities + Capital.' },
  { term: 'Equity', definition: 'The owner’s claim: capital brought in, plus profits, less losses and drawings.' },
  { term: 'Current liability', definition: 'A debt due within a short period, usually a year, such as trade payables.' },
  { term: 'Fixed asset', definition: 'An asset kept for use over more than a year, such as furniture.' },
  { term: 'Narration', definition: 'The short explanation written under a journal entry.' },
  { term: 'Ledger folio', definition: 'The journal column that shows the ledger page where the entry is posted.' },
  { term: 'Compound entry', definition: 'A journal entry with more than one debit or more than one credit.' },
  { term: 'Drawings', definition: 'Money or goods taken from the business by its owner for personal use.' },
  { term: 'Accounting cycle', definition: 'The steps repeated each year, from identifying a transaction to preparing the financial statements.' },
  { term: 'Chart of accounts', definition: 'The list of all ledger accounts of a business, each with its code number.' },
  { term: 'Adjusting entry', definition: 'An entry at the end of the period for an item not yet recorded in full, such as unpaid rent.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P02',
    unitId: 'P02-M1',
    unitTitle: 'Accounting fundamentals',
    title: 'Accounting cycle and journal entries',
    summary:
      'The steps of the accounting cycle, events and transactions, the chart of accounts and its codes, the accounting equation, classifying accounts in the traditional and the modern way, and passing simple and compound journal entries with discounts, drawings and bad debts.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
