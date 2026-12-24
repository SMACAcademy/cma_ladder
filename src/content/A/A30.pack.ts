/**
 * A30 Accounting cycle, codes of accounts, journal, ledger and trial balance: the topic pack. The way from a source
 * document to closed books, codes and what a wrong code does, kinds of entries, and the scrutiny of a trial balance.
 */
import { formatRupees as r } from '@/engine/math/money';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';

const T = 'A30';

const concepts: Concept[] = [
  { id: 'c1', title: 'The cycle and its papers', oneLiner: 'Paper, journal, ledger, trial balance, adjustments, final accounts, closing: each step feeds the next.', links: ['c3', 'c4'] },
  { id: 'c2', title: 'Codes of accounts', oneLiner: 'A code says what kind of account it is. A wrong code moves an amount into the wrong statement.', links: ['c4', 'c6'] },
  { id: 'c3', title: 'Kinds of journal entries', oneLiner: 'Opening, adjusting, closing, transfer and rectifying entries go through the General Journal.', links: ['c1', 'c5'] },
  { id: 'c4', title: 'Ledgers and their accounts', oneLiner: 'Customers and suppliers have ledgers of their own. The rest is in the general ledger.', links: ['c2', 'c5'] },
  { id: 'c5', title: 'Stock and adjustments in the trial balance', oneLiner: 'With adjusted purchases the closing stock appears. Some adjustments lengthen the columns, others only move amounts.', links: ['c3', 'c6'] },
  { id: 'c6', title: 'Scrutiny of a trial balance', oneLiner: 'Equal columns are a beginning. Ask of each balance whether it makes sense.', links: ['c5'] },
];

// ---------------------------------------------------------------- the worked example

/** A draft of a trainee: the debit column as drafted, and the lines that are wrong. */
export const EX = { cost: 4_00_000, opening: 70_000, closing: 40_000, debtors: 85_000, equipment: 1_20_000, expenses: 55_000, rentPayable: 5000, sales: 5_30_000, creditors: 60_000, capital: 1_05_000 } as const;
export const draftDebit = EX.cost + EX.opening + EX.debtors + EX.equipment + EX.expenses + EX.rentPayable;
export const draftCredit = EX.closing + EX.sales + EX.creditors + EX.capital;
export const rightTotal = EX.cost + EX.closing + EX.debtors + EX.equipment + EX.expenses;

const n = (x: number) => r(x).replace('₹ ', '');
const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c2',
    difficulty: 'medium',
    text: 'In a chart, 1500 to 1999 are long-lived assets and 6000 to 6999 are expenses. A bill of ₹ 9,000 for repairs was coded 1540. What is wrong in the reports?',
    hints: ['Which statement reads code 1540?'],
    working: 'The expense is missing in the Profit and Loss Account and stands in the Balance Sheet.',
    explanation: 'Profit and assets are both ₹ 9,000 too high. The trial balance still agrees.',
    choices: [
      ['The trial balance has a difference of ₹ 9,000', 'Expected unequal columns.', 'The debit was made, only in another account.', 'key'],
      ['Profit and assets are ₹ 9,000 too low', 'Confused the direction.', 'An expense is missing, so the profit is too high.'],
      'Profit and assets are ₹ 9,000 too high',
      ['Only the assets are wrong', 'Looked at one statement.', 'The expense is missing in the other.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'medium',
    text: 'The trial balance shows Adjusted Purchases of ₹ 3,20,000 and Closing Stock of ₹ 25,000. Sales are ₹ 4,00,000. There are no other costs of goods. What is the gross profit?',
    hints: ['Has the closing stock been taken into account already?'],
    working: '₹ 4,00,000 − ₹ 3,20,000 = ₹ 80,000.',
    explanation: 'Adjusted purchases are the cost of the goods sold. The closing stock goes to the Balance Sheet only.',
    choices: [
      ['₹ 1,05,000', 'Added the closing stock once more.', 'It has already been taken out of the purchases.', 'key'],
      ['₹ 55,000', 'Deducted the closing stock.', 'It is an asset and not a cost.'],
      '₹ 80,000',
      ['It cannot be found without the opening stock', 'Overlooked the word “adjusted”.', 'The opening stock is in the adjusted figure.'],
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**The cycle in one line**',
      'Source document → journal or day book → ledger → trial balance → adjusting entries → adjusted trial balance → final accounts → closing entries. The balances that remain open the next year.',
      '',
      '**What is entered?** An event that changes the financial position and can be measured in money. A second person is usual, but not needed: depreciation and a loss by fire are entered too. A contract alone, on which nobody has acted, is not entered.',
      '',
      '**Papers prove, entries record.** Goods sold on credit are entered from the copy of the invoice, goods taken back from the copy of the credit note, and depreciation from a journal voucher that the accountant has signed.',
    ].join('\n'),
  },
  {
    type: 'example',
    title: 'A chart of accounts',
    md: 'A chart lists all accounts with their codes. It leaves gaps, so that a new account finds its place beside similar ones. Codes can carry more digits for the branch or the department: 02-6110 may be salaries of branch 02. The blocks differ from firm to firm. This is a common pattern.',
    table: {
      caption: 'Blocks of codes',
      head: ['Codes', 'Kind of account', 'Read by'],
      rows: [
        ['1000 to 1999', 'Assets, and accounts that reduce them', 'Balance Sheet'],
        ['2000 to 2999', 'Liabilities', 'Balance Sheet'],
        ['3000 to 3999', 'Capital and drawings', 'Balance Sheet'],
        ['4000 to 4999', 'Sales', 'Profit and Loss'],
        ['5000 to 5999', 'Cost of goods sold', 'Profit and Loss'],
        ['6000 to 6999', 'Expenses', 'Profit and Loss'],
        ['7000 to 7999', 'Other income', 'Profit and Loss'],
        ['8000 to 8999', 'Other expenses', 'Profit and Loss'],
      ],
    },
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'text',
    md: [
      '**Entries in the General Journal**',
      '- **Opening:** brings the last balances into the new books. Capital is the balancing line.',
      '- **Transfer:** moves an amount from one account to another.',
      '- **Adjusting:** enters what belongs to the year and is not yet in the accounts.',
      '- **Closing:** empties income and expense accounts into the Trading and the Profit and Loss Account.',
      '- **Rectifying:** repairs an entry that was wrong.',
      'Adjusting comes before closing. After closing, it is too late to correct an expense in its own account.',
      '',
      '**Several ledgers.** The **sales ledger** holds customers, the **purchases ledger** suppliers, and the **general ledger** everything else. The total of the sales book goes to Sales once. Its lines go to the customers one by one. A customer who paid in advance has a **credit** balance. Do not set it off against the debts of others: debtors stand in the debit column, and the advances in the credit column.',
    ].join('\n'),
  },
  {
    type: 'text',
    md: [
      '**Stock in the trial balance**',
      '- With a normal Purchases Account: **opening** stock appears, closing stock does not. It is counted at the year end and entered later.',
      '- With **Adjusted Purchases** or **Cost of Goods Sold**: **closing** stock appears, opening stock does not. Adjusted purchases = opening stock + net purchases − closing stock.',
      '',
      '**Adjustments and the total**',
      '- Wages not yet paid and depreciation create a new debit **and** a new credit. Both columns grow.',
      '- Insurance paid in advance and goods taken by the owner only **move** an amount inside a column. The total stays.',
    ].join('\n'),
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'example',
    title: 'Worked example: a trial balance that agrees and is wrong',
    md: [
      `A trainee lists these balances. Both columns add up to ${r(draftDebit)}. The firm keeps a Cost of Goods Sold Account.`,
      '',
      `**Go line by line.** Opening Stock is a part of Cost of Goods Sold, so it has no place here. Closing Stock is an asset and belongs in the debit column. Rent Payable is a debt and belongs in the credit column.`,
      `**Correct total:** ${n(draftDebit)} − ${n(EX.opening)} − ${n(EX.rentPayable)} + ${n(EX.closing)} = **${r(rightTotal)}**.`,
      `**Why did it agree?** The opening stock of ${n(EX.opening)} made the debit column too long. The two misplaced lines made it 2 × (${n(EX.closing)} − ${n(EX.rentPayable)}) = ${n(2 * (EX.closing - EX.rentPayable))} shorter than the credit column. The errors hide each other.`,
    ].join('\n'),
    table: {
      caption: 'The draft of the trainee (₹)',
      head: ['Account', 'Debit', 'Credit'],
      rows: [
        ['Cost of Goods Sold', n(EX.cost), '—'],
        ['Opening Stock', n(EX.opening), '—'],
        ['Closing Stock', '—', n(EX.closing)],
        ['Debtors', n(EX.debtors), '—'],
        ['Equipment', n(EX.equipment), '—'],
        ['Expenses', n(EX.expenses), '—'],
        ['Rent Payable', n(EX.rentPayable), '—'],
        ['Sales', '—', n(EX.sales)],
        ['Creditors', '—', n(EX.creditors)],
        ['Capital', '—', n(EX.capital)],
        ['**Total**', `**${n(draftDebit)}**`, `**${n(draftCredit)}**`],
      ],
    },
  },
  {
    type: 'steps',
    title: 'Scrutiny in four questions',
    steps: [
      { title: 'Is each balance on its usual side?', md: 'Cash with a credit balance, or sales with a debit balance, points to an error.' },
      { title: 'Does each line belong here?', md: 'Opening and closing stock depend on the kind of purchases account.' },
      { title: 'Is there a second proof?', md: 'Customers’ list against debtors, reconciliation against bank, count against stock.' },
      { title: 'Is anything unusual?', md: 'Suspense, round amounts, and small odd amounts in asset accounts deserve a look at the voucher.' },
    ],
  },
  {
    type: 'why',
    md: [
      '**Why does a trial balance not prove more?**',
      'It compares two sums. Each transaction adds the same amount to both, whatever the names of the accounts are. So the sums test only whether every debit had a credit of the same size. They cannot see a wrong account, a missing transaction, or two errors that offset each other. A computer that refuses unequal entries makes the columns agree at all times. The questions above are then the only check that is left.',
    ].join('\n'),
  },
];

// ---------------------------------------------------------------- cards

const card = cardMaker(T);

const cards = [
  card('c1', 'Order of the last steps of the cycle', 'Trial balance, adjusting entries, adjusted trial balance, final accounts, closing entries.', 'Adjust wages first, and then close them.', 'Closing before adjusting.'),
  card('c1', 'Does a transaction need a second person?', 'No. It needs a change in the financial position that can be measured in money.', 'Depreciation, loss by fire.', 'Leaving such losses out of the books.'),
  card('c1', 'Source document of a sales return', 'The copy of the credit note sent to the customer.', 'Goods back from Usha: credit note, sales returns book.', 'Mixing it up with the debit note for goods sent to a supplier.'),
  card('c2', 'Chart of accounts', 'A list of all accounts of the ledger with their codes.', '1110 Debtors, 6110 Salaries.', 'Mixing it up with the trial balance, which lists balances.'),
  card('c2', 'Why leave gaps between codes?', 'A new account can be placed beside similar ones.', '6110, 6120, 6130: the next is 6140.', 'Using each number, so that later accounts end up anywhere.'),
  card('c2', 'Provision for doubtful debts: which block?', 'The block of assets, beside debtors, with a credit balance.', '1190 Cr. reduces 1110 Dr.', 'Adding it to the assets.'),
  card('c2', 'Effect of a wrong code', 'The trial balance agrees. Profit or the Balance Sheet is wrong.', 'Repairs coded as machinery: profit too high.', 'Looking for unequal columns.'),
  card('c3', 'Capital in an opening entry', 'All debit balances less all other credit balances.', 'Accumulated depreciation is one of the credits.', 'Forgetting accounts that reduce assets.'),
  card('c3', 'Amount of a closing entry', 'The income or expense of the year, after adjustments.', 'Rent paid ₹ 26,000, ₹ 2,000 prepaid before, ₹ 4,500 owing now: ₹ 32,500.', 'Closing the payments of the year.'),
  card('c3', 'Goods given as free samples', 'Advertisement Dr. To Purchases, at cost.', 'Goods for the owner: Drawings Dr.', 'Entering a sale.'),
  card('c4', 'Sales ledger', 'The ledger with the accounts of customers.', 'The Sales Account itself is in the general ledger.', 'Looking for Sales in the sales ledger.'),
  card('c4', 'Customer with a credit balance', 'Paid in advance, or returned goods after payment. Shown in the credit column.', 'Dr. ₹ 64,800 and Cr. ₹ 7,900: two lines.', 'Showing the net amount.'),
  card('c5', 'Adjusted purchases', 'Opening stock + net purchases − closing stock.', '₹ 59,000 + ₹ 3,99,000 − ₹ 52,000 = ₹ 4,06,000.', 'Using the closing stock again in the Trading Account.'),
  card('c5', 'Which stock is in the trial balance?', 'Purchases: opening stock. Adjusted purchases or cost of goods sold: closing stock.', 'Two stocks in one list are a warning.', 'Listing both.'),
  card('c5', 'Adjustments that lengthen both columns', 'Those with a new debit and a new credit: outstanding wages, depreciation, accrued interest.', 'Prepaid insurance only moves an amount.', 'Adding every adjustment to the total.'),
  card('c6', 'Line in the wrong column', 'It changes the difference by twice its amount.', 'Drawings of ₹ 5,000 as a credit: difference ₹ 10,000.', 'Looking for the full difference.'),
  card('c6', 'Credit balance of cash', 'Impossible in fact. A receipt is missing, or a payment is entered twice or too high.', 'Cash Cr. ₹ 3,000: check the vouchers.', 'Taking it for an overdraft.'),
];

// ---------------------------------------------------------------- hand-written questions

const written: WrittenQuestion[] = [
  {
    conceptId: 'c5',
    difficulty: 'complex',
    text: 'Both columns of a trial balance add up to ₹ 5,00,000. Three adjustments follow: wages not yet paid ₹ 6,000, insurance paid in advance ₹ 2,000, and depreciation of ₹ 9,000 credited directly to Machinery. What is the new total?',
    hints: ['What does a credit to Machinery do to the debit column?'],
    working: 'Wages: both columns + ₹ 6,000. Insurance: a move. Depreciation: Machinery falls and Depreciation rises, a move inside the debit column.',
    explanation: 'Only the wages lengthen the columns: ₹ 5,06,000.',
    choices: [
      ['₹ 5,15,000', 'Added the depreciation.', 'It would lengthen the columns only with a credit to a separate account.', 'key'],
      ['₹ 5,17,000', 'Added all three.', 'Two of them only move an amount.'],
      '₹ 5,06,000',
      ['₹ 5,00,000', 'Expected no change.', 'The wages create a new expense and a new debt.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'complex',
    text: 'A trial balance shows a debit column of ₹ 4,86,000 and a credit column of ₹ 4,70,000. A clerk finds that one balance stands in the wrong column. Which balance explains the difference alone?',
    hints: ['How does moving a line change the difference?'],
    working: 'Debit column ₹ 16,000 too long. Moving a credit balance of ₹ 8,000 out of it changes the difference by ₹ 16,000.',
    explanation: 'Commission received of ₹ 8,000 was listed as a debit.',
    choices: [
      ['Commission received of ₹ 16,000, listed as a debit', 'Looked for the full difference.', 'Moving it would change the difference by ₹ 32,000.', 'key'],
      'Commission received of ₹ 8,000, listed as a debit',
      ['Drawings of ₹ 8,000, listed as a credit', 'Chose the wrong direction.', 'This would make the credit column too long.'],
      ['Returns outward of ₹ 16,000, left out of the list', 'Explained it by a missing line.', 'The clerk found a balance in the wrong column, not a missing one.'],
    ],
  },
  {
    conceptId: 'c3',
    difficulty: 'medium',
    text: 'On the first day of the year a firm reverses last year’s entry for outstanding wages of ₹ 4,000: Wages Payable Dr. To Wages. Later it pays ₹ 60,000 for wages, including the old debt. All of it is debited to Wages. What does the Wages Account show?',
    hints: ['Write the account with its two entries.'],
    working: 'Credit ₹ 4,000, debit ₹ 60,000: balance ₹ 56,000.',
    explanation: 'The credit takes the wages of last year out, so the balance is the cost of this year so far.',
    choices: [
      ['₹ 60,000, all of it cost of this year', 'Overlooked the credit of the first day.', '₹ 4,000 of the payment settled a debt of last year.', 'key'],
      ['₹ 64,000', 'Took the credit for a debit.', 'The reversing entry credits Wages.'],
      '₹ 56,000, the cost of this year so far',
      ['₹ 4,000 credit', 'Forgot the payment.', 'The payment is debited to the same account.'],
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'easy',
    text: 'Where is the total of the purchases book for March posted?',
    hints: ['The suppliers get the single invoices.'],
    working: 'Purchases Dr. with the total; each supplier Cr. with the invoices of that supplier.',
    explanation: 'The total goes to the debit of Purchases in the general ledger.',
    choices: [
      ['To the credit of Purchases in the purchases ledger', 'Mixed up the ledger and the side.', 'The purchases ledger holds suppliers, and purchases are a debit.', 'key'],
      ['To the credit of each supplier', 'Posted the total to single persons.', 'Each supplier is credited with single invoices.'],
      ['To the debit of Creditors', 'Turned a debt round.', 'New debts are credited.'],
      'To the debit of Purchases in the general ledger',
    ],
  },
  {
    conceptId: 'c1',
    difficulty: 'easy',
    text: 'A customer sends back goods sold on credit. Which paper does your firm write, and in which book is it entered?',
    hints: ['The customer owes less now.'],
    working: 'Credit note to the customer, entered in the sales returns book.',
    explanation: 'The note tells the customer that the account has been credited.',
    choices: [
      ['A debit note, in the purchases returns book', 'Thought of goods sent to a supplier.', 'Here the goods come back from a customer.', 'key'],
      'A credit note, in the sales returns book',
      ['An invoice, in the sales book', 'Entered one more sale.', 'The goods come back.'],
      ['A receipt, in the cash book', 'Entered money.', 'No money is paid.'],
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

// ---------------------------------------------------------------- ladder

const ladder = [
  lessonLevel(T, 1, 'Lesson: from the paper to a list that makes sense'),
  cardsLevel(T, 2, 'Cards: codes, entries and columns'),
  questionLevel(T, 3, 'recognition', 'Papers, codes and entries', 10, 0.8, {
    templateIds: ['A30.match-source-documents', 'A30.true-chart-of-accounts', 'A30.kind-of-journal-entry', 'A30.true-ledgers', 'A30.tf-trial-balance'],
    handwrittenIds: hwIds(T, 4, 5),
  }),
  questionLevel(T, 4, 'practice', 'Ledgers and their balances', 10, 0.7, { kinds: ['mcq'], difficulty: ['easy'] }),
  questionLevel(T, 5, 'guided', 'Accounts, step by step', 8, 0.7, {
    templateIds: ['A30.supplier-account-from-the-books', 'A30.capital-in-the-opening-entry', 'A30.closing-entry-for-an-expense', 'A30.adjusted-purchases'],
  }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Codes, stock and year end', 10, 0.7, {
    templateIds: ['A30.code-for-a-new-account', 'A30.adjusted-purchases', 'A30.purchases-behind-the-cost-of-goods-sold', 'A30.closing-entry-for-an-expense'],
    handwrittenIds: hwIds(T, 3),
  }),
  questionLevel(T, 7, 'medium', 'Judgement in the books', 10, 0.7, {
    templateIds: ['A30.working-through-the-cycle', 'A30.match-adjusting-entries', 'A30.reading-a-trial-balance', 'A30.capital-in-the-opening-entry'],
  }),
  questionLevel(T, 8, 'complex', 'Harder questions', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 1, 2) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 180 }),
];

const glossary = [
  { term: 'Accounting cycle', definition: 'The steps that repeat in every accounting period, from the first record to the closed books.' },
  { term: 'Source document', definition: 'The paper or file that proves a transaction and from which it is entered.' },
  { term: 'Chart of accounts', definition: 'The list of all accounts of a firm with their codes.' },
  { term: 'General Journal', definition: 'The day book for entries that have no special book, also called Journal Proper.' },
  { term: 'Opening entry', definition: 'The entry that brings the balances of the last Balance Sheet into new books.' },
  { term: 'Adjusting entry', definition: 'An entry at the period end that brings incomes, expenses, assets and debts to the correct amounts.' },
  { term: 'Closing entry', definition: 'An entry that transfers the balance of an income or expense account to the final accounts.' },
  { term: 'General ledger', definition: 'The ledger with all accounts except those of trade customers and suppliers.' },
  { term: 'Adjusted purchases', definition: 'Net purchases after opening stock has been added and closing stock taken out: the cost of goods sold.' },
  { term: 'Adjusted trial balance', definition: 'A trial balance drawn up after the adjusting entries.' },
  { term: 'Scrutiny', definition: 'A critical look at each balance: its side, its size and its reason.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P06',
    unitId: 'P06-M1',
    unitTitle: 'Accounting fundamentals',
    title: 'Accounting cycle, codes of accounts, journal, ledger and trial balance',
    summary:
      'The steps of the cycle and the papers behind the entries; a chart of accounts and what a wrong code does; opening, adjusting, closing and rectifying entries; ledgers for customers, suppliers and all other accounts; adjusted purchases and the adjusted trial balance; the scrutiny of a trial balance that agrees.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
