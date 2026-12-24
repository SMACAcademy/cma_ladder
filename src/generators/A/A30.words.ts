/** A30 word templates: source documents, kinds of journal entries, codes, ledgers, adjusting entries, and the scrutiny of a trial balance. */
import type { Template } from '../api';
import { classifyTemplate, err, fact, factTemplate, item, matchTemplate, sceneTemplate, statementsTemplate, tfTemplate, type Fact, type Scene } from '../C/costing.shared';
import { twoMarks } from './A29.shared';

// ---------------------------------------------------------------- c1

const documents = matchTemplate({
  id: 'A30.match-source-documents',
  conceptId: 'c1',
  difficulty: 'easy',
  intro: 'Match each event with the paper from which it is entered in the books.',
  heads: ['Event', 'Paper'],
  hints: ['Who writes the paper, and who gets it?'],
  pairs: [
    ['Goods bought on credit', 'Invoice of the supplier'],
    ['Goods sold on credit', 'Copy of the invoice sent to the customer'],
    ['Goods taken back from a customer', 'Copy of the credit note sent to the customer'],
    ['Goods sent back to a supplier', 'Copy of the debit note sent to the supplier'],
    ['Cash paid into the bank', 'Stamped paying-in slip'],
    ['Payment by cheque', 'Counterfoil of the cheque'],
    ['Bus fare refunded to a messenger', 'Petty cash voucher'],
    ['Depreciation of the year', 'Journal voucher signed by the accountant'],
    ['Rent received in cash', 'Carbon copy of the receipt given'],
  ],
});

const CYCLE_SCENES: Scene[] = [
  {
    stem: 'On 28 March a firm signs a contract to buy a van. The van comes on 10 April, and payment is due in May. What is entered in March?',
    correct: 'Nothing, as neither side has performed yet',
    wrong: [
      err('Van Dr. To Supplier', 'Entered a promise.', 'The firm does not have the van, and does not owe its price yet.', true),
      err('Van Dr. To Bank', 'Entered a payment that is due in May.', 'No money has moved.'),
      err('Suspense Dr. To Supplier', 'Used suspense for a contract.', 'There is no amount to be entered.'),
    ],
    why: 'A contract alone does not change the financial position. A large one may be mentioned in a note.',
  },
  {
    stem: 'A fire destroys goods of ₹ 40,000. No other person is involved. Is this entered in the books?',
    correct: 'Yes, because the assets of the firm have changed',
    wrong: [
      err('No, because a transaction needs two persons', 'Looked for a second person.', 'What counts is a change that can be measured in money. Depreciation has no second person either.', true),
      err('No, because no money has moved', 'Waited for a payment.', 'Goods were lost, and they have a cost in money.'),
      err('Yes, but only if the goods were insured', 'Tied the loss to the insurance.', 'Insurance decides who bears the loss, and not whether it is entered.'),
    ],
    why: 'Goods worth ₹ 40,000 are gone. The loss is entered, and a claim on the insurer separately.',
  },
  {
    stem: 'An accountant wants to close the nominal accounts first and to pass the adjusting entries afterwards. What goes wrong?',
    correct: 'The adjustments would miss the profit of the year',
    wrong: [
      err('The opening entry could not be passed', 'Went to the wrong end of the cycle.', 'The opening entry brings in the balances of the year before.', true),
      err('The trial balance could not be drawn up at all', 'Expected unequal columns.', 'Each entry still has two halves.'),
      err('Nothing, as the order makes no difference', 'Overlooked what closing does.', 'After closing, the accounts have given their balances to the profit.'),
    ],
    why: 'Adjusting entries bring incomes and expenses to the correct amounts. Only then are they closed.',
  },
  {
    stem: 'The computer posts every voucher to the ledger at once. Which work of the cycle still needs a person?',
    correct: 'Judging what the voucher means and which accounts it touches',
    wrong: [
      err('Adding up the columns of the trial balance', 'Named work that the computer does.', 'Sums are what a computer does best.', true),
      err('Copying each entry into the ledger', 'Named work that the computer does.', 'The posting is automatic.'),
      err('Balancing each ledger account', 'Named work that the computer does.', 'The balance is known after every entry.'),
    ],
    why: 'A wrong account or a missing adjustment is posted as smoothly as a right one.',
  },
  {
    stem: 'A sales invoice of 30 March was found in a drawer on 5 April. The goods left the firm on 30 March. The accounts are not closed yet. What is done?',
    correct: 'The sale is entered in the year that ends on 31 March',
    wrong: [
      err('The sale is entered on 5 April in the new year', 'Took the date of the find.', 'The goods were sold in March.', true),
      err('The sale is entered when the customer pays', 'Waited for the money.', 'Credit sales are entered when they are made.'),
      err('The sale is credited to Capital', 'Kept it out of the profit.', 'The books are still open, so it can be entered in the normal way.'),
    ],
    why: 'The date of the transaction decides the year, and not the date of the entry.',
  },
  {
    stem: 'Which accounts still have balances after the closing entries of a sole trader have been posted?',
    correct: 'Assets, liabilities and capital',
    wrong: [
      err('Assets, liabilities and expenses', 'Left the expenses open.', 'Expenses are closed to the Trading or the Profit and Loss Account.', true),
      err('Only cash, bank and capital', 'Forgot the other assets and the debts.', 'All assets and debts are carried into the next year.'),
      err('Incomes, expenses and drawings', 'Named the accounts that are closed.', 'These accounts begin the next year empty.'),
    ],
    why: 'The balances that remain form the Balance Sheet and open the books of the next year.',
  },
  {
    stem: 'The sales book of March adds up to ₹ 2,40,000. The customers were debited with the single invoices, but the total was not posted. What is missing?',
    correct: 'A credit to Sales of ₹ 2,40,000',
    wrong: [
      err('A credit to the customers of ₹ 2,40,000', 'Looked at the half that was posted.', 'The customers owe the money and were debited.', true),
      err('A debit to Sales of ₹ 2,40,000', 'Chose the wrong side.', 'Sales are an income and are credited.'),
      err('Nothing, as the book is itself an account', 'Took the sales book for an account.', 'It is a day book. The account is in the ledger.'),
    ],
    why: 'The lines of the book go to the customers, and its total goes to Sales. Without the total the trial balance does not agree.',
  },
  {
    stem: 'On 1 April a firm starts a new ledger. The clerk brings in all assets and debts, but no capital. How does this show?',
    correct: 'The first trial balance does not agree',
    wrong: [
      err('The first Profit and Loss Account shows a loss', 'Looked for the effect in profit.', 'Capital is not an expense.', true),
      err('The bank reconciliation does not work out', 'Looked at one asset.', 'The bank balance was brought in.'),
      err('It does not show before the end of the year', 'Trusted that no check would notice it.', 'Debits and credits differ from the first day.'),
    ],
    why: 'An opening entry needs both sides. Assets less debts are the capital, and this credit is missing.',
  },
  {
    stem: 'The final accounts are ready. Which entry of 31 March can the firm reverse on 1 April, so that the payment in April needs no special care?',
    correct: 'The entry for wages not yet paid',
    wrong: [
      err('The entry for the depreciation of the year', 'Chose an entry that stays.', 'Used-up value does not come back in April.', true),
      err('The entry that closed Sales to profit', 'Wanted to open the old year again.', 'Sales of the new year begin at nil.'),
      err('The entry for a bad debt written off', 'Chose an entry that stays.', 'The debt is still lost in April.'),
    ],
    why: 'After the reversal, Wages begins with a credit. The payment in April is debited in full, and only the cost of the new year remains.',
  },
];

const cycleScenes = sceneTemplate({ id: 'A30.working-through-the-cycle', conceptId: 'c1', difficulty: 'medium', scenes: CYCLE_SCENES, hints: ['Ask what has changed in the firm, in money, and when.'] });

const CYCLE: Fact[] = [
  fact('An event without a second person can be entered in the books.', 'An event without a second person cannot be entered in the books.', 'Depreciation and a loss by fire change the financial position, although nobody else takes part.'),
  fact('Adjusting entries come before closing entries.', 'Adjusting entries come after closing entries.', 'Incomes and expenses have to be complete before they are transferred to profit.'),
  fact('The journal arranges transactions by date, and the ledger arranges them by account.', 'The journal arranges transactions by account, and the ledger arranges them by date.', 'Each book answers its own question: what happened on a day, and what happened in an account.'),
  fact('A day book for credit purchases does not take a machine bought on credit.', 'A day book for credit purchases also takes a machine bought on credit.', 'Its total is posted to Purchases, which holds only goods for resale. The machine goes through the General Journal.'),
  fact('A cash sale is entered in the cash book.', 'A cash sale is entered in the sales book.', 'The sales book is kept for sales on credit.'),
  fact('An invoice is a source document, and a journal entry is made from it.', 'A journal entry is a source document, and an invoice is made from it.', 'The document proves the transaction. The entry only records it.'),
  fact('The opening entry of a year has the same amounts as the last Balance Sheet.', 'The opening entry of a year has the same amounts as the last Profit and Loss Account.', 'Assets, debts and capital run on, while incomes and expenses begin again.'),
  fact('An adjusting entry often has no source document from outside the firm.', 'An adjusting entry always needs a source document from outside the firm.', 'Depreciation, for example, comes from a calculation of the firm itself.'),
];

const cycle = statementsTemplate({ id: 'A30.statements-on-books-and-cycle', conceptId: 'c1', difficulty: 'complex', about: 'the accounting cycle and its books', facts: CYCLE, hints: ['Follow one transaction from the paper to the Balance Sheet.'] });

// ---------------------------------------------------------------- c2

const CODES: Fact[] = [
  fact('A chart of accounts leaves free numbers between the codes in use.', 'A chart of accounts uses every number, so that no code is lost.', 'A new account can then be placed beside similar accounts.'),
  fact('The first digit of a code can show the kind of account.', 'The first digit of a code can show the balance of the account.', 'The kind of account stays the same, and the balance changes every day.'),
  fact('A provision for doubtful debts can have a code in the block of assets.', 'A provision for doubtful debts has to have a code in the block of liabilities.', 'It reduces an asset, so it is kept beside debtors, with a credit balance.'),
  fact('A wrong code can leave the trial balance equal and the profit wrong.', 'A wrong code can be seen from unequal columns of the trial balance.', 'Debit and credit stay equal, but the amount is in another account.'),
  fact('A chart of accounts differs from firm to firm.', 'A chart of accounts is the same for every firm in India.', 'Each firm needs accounts that fit its business and its reports.'),
  fact('A chart of accounts lists the accounts of the ledger with their codes.', 'A chart of accounts lists the balances of the ledger with their dates.', 'The list of balances on a date is the trial balance.'),
  fact('Extra digits in a code can show the branch or the department.', 'Extra digits in a code can show whether an entry is right.', 'One and the same expense can then be reported for each branch.'),
  fact('An account that is no longer used keeps its code for the old entries.', 'An account that is no longer used gives its code to the next new account.', 'With a new meaning for an old code, reports of two years could not be compared.'),
];

const codes = factTemplate({ id: 'A30.true-chart-of-accounts', conceptId: 'c2', difficulty: 'easy', about: 'a chart of accounts and its codes', facts: CODES, hints: ['What is a code meant to tell, and to a reader of which year?'] });

// ---------------------------------------------------------------- c3

const entryKinds = classifyTemplate({
  id: 'A30.kind-of-journal-entry',
  conceptId: 'c3',
  difficulty: 'easy',
  ask: 'Which kind of entry is this?',
  hints: ['Does the entry begin the year, end it, bring an amount up to date, or repair a mistake?'],
  cats: {
    opening: { label: 'Opening entry', means: 'This kind brings balances into new books.' },
    closing: { label: 'Closing entry', means: 'This kind empties an income or expense account at the year end.' },
    adjusting: { label: 'Adjusting entry', means: 'This kind enters what belongs to the year but is not yet in the accounts.' },
    rectifying: { label: 'Rectifying entry', means: 'This kind repairs an entry or posting that was wrong.' },
  },
  items: [
    item('Building Dr., Stock Dr., To Creditors, To Capital, on 1 April in a new ledger', 'opening', 'adjusting', 'The balances of the last Balance Sheet are brought into the new books.'),
    item('Assets and debts taken over from an older set of books on the first day of the year', 'opening', 'closing', 'New books begin with the balances of the old ones.'),
    item('Trading Dr. To Wages, with the full balance of Wages', 'closing', 'adjusting', 'The Wages Account is emptied, and the Trading Account takes the cost.'),
    item('Rent Received Dr. To Profit and Loss, with the full balance', 'closing', 'rectifying', 'The income account is emptied into profit.'),
    item('Salaries Dr. To Salaries Payable, for the last week of March', 'adjusting', 'closing', 'The cost belongs to March and has not been entered yet.'),
    item('Prepaid Insurance Dr. To Insurance, for the months after 31 March', 'adjusting', 'rectifying', 'The payment was entered correctly. At the year end a part of it belongs to the next year.'),
    item('Depreciation Dr. To Accumulated Depreciation', 'adjusting', 'closing', 'The use of the asset during the year is brought into the books.'),
    item('Machinery Dr. To Purchases, for a machine that was entered in the purchases book', 'rectifying', 'adjusting', 'The first entry charged the wrong account.'),
    item('Kabir Dr. To Imran, as the sale to Kabir was debited to Imran', 'rectifying', 'closing', 'The wrong customer was debited, and this is put right.'),
  ],
});

const adjusting = matchTemplate({
  id: 'A30.match-adjusting-entries',
  conceptId: 'c3',
  difficulty: 'medium',
  intro: 'Match each fact of 31 March with its adjusting entry.',
  heads: ['Fact', 'Entry'],
  hints: ['The goods or the amount leave one account. Where did they go?'],
  pairs: [
    ['Goods given to the public as free samples', 'Advertisement Dr. To Purchases'],
    ['Goods taken home by the owner', 'Drawings Dr. To Purchases'],
    ['Goods used to build a store room', 'Building Dr. To Purchases'],
    ['Paper from the stock for sale used in the office', 'Stationery Dr. To Purchases'],
    ['Goods bought, and still on a lorry on 31 March', 'Goods in Transit Dr. To Purchases'],
    ['Interest earned on a deposit and not yet received', 'Interest Receivable Dr. To Interest Received'],
    ['Commission received for work of the next year', 'Commission Received Dr. To Commission in Advance'],
    ['Audit fee of the year not yet paid', 'Audit Fee Dr. To Audit Fee Payable'],
    ['Goods destroyed by water, without insurance', 'Loss of Stock Dr. To Purchases'],
  ],
});

// ---------------------------------------------------------------- c4

const LEDGERS: Fact[] = [
  fact('A sales ledger holds the accounts of customers.', 'A sales ledger holds the Sales Account and the returns.', 'The Sales Account is in the general ledger. The sales ledger is named after the sales on credit.'),
  fact('The accounts of customers can be kept in a ledger of their own.', 'The accounts of customers have to stay in the same ledger as wages and rent.', 'A separate ledger lets two clerks work at the same time, and keeps the general ledger short.'),
  fact('A ledger account that adds up to the same amount on both sides has no balance.', 'A ledger account that adds up to the same amount on both sides has an error.', 'It only means that everything entered has been settled or transferred.'),
  fact('The total of the sales book is posted to one account, and its lines are posted to many.', 'The total of the sales book is posted to many accounts, and its lines are posted to one.', 'Sales gets the total, and each customer gets the invoices of that customer.'),
  fact('A balance carried down is written on the side with the smaller total.', 'A balance carried down is written on the side with the larger total.', 'It fills the gap, so that both sides add up to the same amount.'),
  fact('A supplier’s account can have a debit balance.', 'A supplier’s account cannot have a debit balance.', 'This happens after a payment in advance, or after goods were returned that had been paid for.'),
  fact('The folio columns lead a reader from the journal to the ledger and back.', 'The folio columns show the reader how much has been paid on an account.', 'They hold page numbers or codes, and no amounts.'),
  fact('Wages and rent are found in the general ledger.', 'Wages and rent are found in the purchases ledger.', 'The purchases ledger holds the accounts of suppliers.'),
];

const ledgers = factTemplate({ id: 'A30.true-ledgers', conceptId: 'c4', difficulty: 'easy', about: 'ledgers and their accounts', facts: LEDGERS, hints: ['Think of the reader who looks for one customer, or for one expense.'] });

// ---------------------------------------------------------------- c5

const TRIAL: Fact[] = [
  fact('A trial balance is a statement of balances on one date.', 'A trial balance is an account for a whole year.', 'It stands outside the double entry, and nothing is posted to it.'),
  fact('If the trial balance shows Adjusted Purchases, it also shows the closing stock.', 'If the trial balance shows Adjusted Purchases, it also shows the opening stock.', 'The opening stock is already a part of the adjusted figure.'),
  fact('An unadjusted trial balance with Purchases and opening stock leaves the closing stock out.', 'An unadjusted trial balance with Purchases and opening stock includes the closing stock.', 'The closing stock is counted at the year end and is not yet in the ledger.'),
  fact('Accumulated depreciation is a credit balance.', 'Accumulated depreciation is a debit balance.', 'It grows with every credit, while the machine stays in the books at cost.'),
  fact('A trial balance can be drawn up on any day.', 'A trial balance can be drawn up only on the last day of the year.', 'Many firms draw one up every month, so that errors are found early.'),
  fact('Returns outward stand in the credit column.', 'Returns outward stand in the debit column.', 'They reduce the purchases, which are a debit.'),
  fact('In the total method, an account with equal sides still appears in the trial balance.', 'In the total method, an account with equal sides is left out of the trial balance.', 'This method lists the totals of both sides and not the balances.'),
  fact('Carriage inwards and carriage outwards both stand in the debit column.', 'Carriage inwards stands in the debit column, and carriage outwards in the credit column.', 'Both are expenses. They differ only in the account to which they are closed.'),
];

const trial = tfTemplate({ id: 'A30.tf-trial-balance', conceptId: 'c5', difficulty: 'easy', facts: TRIAL, hints: ['Think of the ledger account behind the line, and of the side that makes it grow.'] });

// ---------------------------------------------------------------- c6

const CHECKS: Scene[] = [
  {
    stem: 'A trial balance agrees. The Purchases Account has a **credit** balance. What do you do?',
    correct: 'Search the account for a wrong posting',
    wrong: [
      err('Accept it, because the two columns are equal', 'Relied on the totals.', 'Equal columns do not show that each balance makes sense.', true),
      err('Move the balance to the debit column', 'Changed the list and not the cause.', 'The trial balance copies the ledger. The error is in the ledger.'),
      err('Show the balance as a liability', 'Took the side for the kind of account.', 'Nobody has a claim for this amount.'),
    ],
    why: 'Purchases should have a debit balance. A balance on an unusual side is a warning: a credit note or a sale may have been posted there by mistake.',
  },
  {
    stem: 'The Cash Account in a trial balance has a credit balance of ₹ 3,000. What does it tell you?',
    correct: 'A receipt is missing, or a payment is too high',
    wrong: [
      err('The firm has borrowed ₹ 3,000 from its bank', 'Took cash for the bank account.', 'An overdraft is possible at a bank, and not in a cash box.', true),
      err('The firm has made a loss of ₹ 3,000', 'Mixed cash with profit.', 'A loss does not make the cash box hold less than nothing.'),
      err('The owner has taken ₹ 3,000 for private use', 'Explained it by drawings.', 'The owner cannot take more than the box holds.'),
    ],
    why: 'Nobody can pay out more cash than there is, so an entry must be wrong or missing.',
  },
  {
    stem: 'The Machinery Account has grown by exactly ₹ 4,250 without any purchase of a machine. What is the likely cause?',
    correct: 'A repair bill was debited to Machinery',
    wrong: [
      err('Depreciation was left out', 'Looked for something missing.', 'Without depreciation the balance would stay as it was, and would not grow.', true),
      err('A machine was sold for ₹ 4,250', 'Confused the direction.', 'A sale is credited to the account or to a disposal account.'),
      err('The trial balance was added up wrongly', 'Looked at the wrong place.', 'The balance comes from the account itself.'),
    ],
    why: 'A small and odd amount in an asset account often is an expense in the wrong place.',
  },
  {
    stem: 'Two versions of the trial balance of 31 March agree, one with ₹ 8,40,000 and one with ₹ 8,65,000. Which reason is possible?',
    correct: 'The second version includes adjusting entries',
    wrong: [
      err('One of them must have an error in the addition', 'Expected one total only.', 'Both columns of each version are equal.', true),
      err('The second version includes the closing entries', 'Confused the two kinds of entries.', 'Closing entries empty the expense and income accounts, so the totals become much smaller.'),
      err('The first version leaves out all liabilities', 'Suspected a missing group.', 'Without the liabilities the columns would not agree.'),
    ],
    why: 'Expenses not yet paid and depreciation add a debit and a credit, so both columns grow.',
  },
  {
    stem: 'The ledger has a Suspense Account with a balance of ₹ 1,200, and the final accounts are due tomorrow. What is the first step?',
    correct: 'Look for the cause, and begin with the largest accounts',
    wrong: [
      err('Close the Suspense Account to the Profit and Loss Account', 'Hid the error in the profit.', 'The amount has a cause, and it may lie in a customer’s account.', true),
      err('Add ₹ 1,200 to Drawings', 'Invented an entry.', 'The owner has nothing to do with it.'),
      err('Leave the balance out of the trial balance', 'Left out an account.', 'The columns would not agree any more.'),
    ],
    why: 'A suspense balance is an open question. If it cannot be settled in time, it is shown openly.',
  },
  {
    stem: 'The debtors in the trial balance are ₹ 96,000. The list of the customers’ balances adds up to ₹ 93,500. The trial balance agrees. What follows?',
    correct: 'An entry reached the total and not a customer, or the reverse',
    wrong: [
      err('The trial balance must be wrong, and has to be drawn up again', 'Blamed the list.', 'It copies the ledger. The difference lies between two sets of accounts.', true),
      err('₹ 2,500 has to be written off as a bad debt', 'Removed the difference without a reason.', 'Nobody has failed to pay.'),
      err('Nothing, as the list of customers is only for information', 'Gave up a useful check.', 'Both show the same debts, so they have to agree.'),
    ],
    why: 'The list of single balances is a second proof for one line of the trial balance.',
  },
  {
    stem: 'A trainee lists Stock on 1 April, Purchases **and** Stock on 31 March in one trial balance, and adds a balancing amount to Capital. What is wrong?',
    correct: 'The closing stock was entered without its credit',
    wrong: [
      err('The opening stock has to be left out', 'Removed the wrong line.', 'With a normal Purchases Account the opening stock belongs in the trial balance.', true),
      err('Purchases should be in the credit column', 'Changed the side of an expense.', 'Purchases are a debit balance.'),
      err('Capital has to be left out of a trial balance', 'Removed a ledger account.', 'Capital is an account like the others.'),
    ],
    why: 'If closing stock is debited, Purchases or Trading is credited. A change in Capital hides the missing half.',
  },
  {
    stem: 'Rent is ₹ 10,000 a month and is paid on the first day of each month. The Rent Account shows ₹ 1,10,000 on 31 March. The trial balance agrees. What do you suspect?',
    correct: 'One payment of rent stands in another account',
    wrong: [
      err('One month of rent is still outstanding', 'Forgot that rent is paid on the first day.', 'All twelve payments have been made.', true),
      err('One payment has been entered twice', 'Confused the direction.', 'The balance would then be ₹ 1,30,000.'),
      err('One month was paid in advance', 'Explained it by the next year.', 'A payment in advance would make the balance larger.'),
    ],
    why: 'Twelve payments make ₹ 1,20,000. The columns agree, so the missing debit is probably in a different account.',
  },
  {
    stem: 'A supplier’s account has a debit balance of ₹ 7,000, and nobody remembers an advance. What do you look for first?',
    correct: 'A purchase invoice that was never entered',
    wrong: [
      err('A payment that was never entered', 'Confused the direction.', 'A missing payment would leave the account with a credit balance.', true),
      err('A discount that was never entered', 'Confused the direction.', 'A discount received is debited to the supplier, so entering it would raise the debit balance.'),
      err('A bad debt that was never written off', 'Took the supplier for a customer.', 'The account shows goods bought and payments made.'),
    ],
    why: 'The payment is in the books, but the purchase is not. Goods may have come without the invoice reaching the clerk.',
  },
];

const checks = sceneTemplate({ id: 'A30.reading-a-trial-balance', conceptId: 'c6', difficulty: 'medium', scenes: CHECKS, hints: ['Do not look at the totals only. What would you expect of this account?'] });

const SCRUTINY: Fact[] = [
  fact('A trial balance that agrees can contain a balance on the wrong side.', 'A trial balance that agrees cannot contain a balance on the wrong side.', 'Two or more such errors can cancel out.'),
  fact('A sale that was never entered leaves the trial balance equal.', 'A sale that was never entered makes the trial balance unequal.', 'Both halves are missing, so the columns are short by the same amount.'),
  fact('Moving a line from one column to the other changes the difference by twice its amount.', 'Moving a line from one column to the other changes the difference by its amount.', 'One column loses the amount and the other gains it.'),
  fact('Opening stock has no line of its own beside Cost of Goods Sold.', 'Opening stock needs a line of its own beside Cost of Goods Sold.', 'It was closed to that account, and would be counted twice.'),
  fact('A repair charged to Machinery leaves the trial balance equal and the profit too high.', 'A repair charged to Machinery leaves the trial balance equal and the profit too low.', 'The expense is missing in the Profit and Loss Account and stands among the assets.'),
  fact('A difference that can be divided by 9 may come from two digits in the wrong order.', 'A difference that can be divided by 9 may come from an entry that was left out completely.', 'For example, 540 in place of 450 gives 90. An entry left out completely gives no difference.'),
  fact('Two errors of the same amount on opposite sides stay hidden in a trial balance.', 'Two errors of the same amount on opposite sides double the difference in a trial balance.', 'One error offsets the other, so the columns agree.'),
  fact('A bank balance in the trial balance can be proved with a bank reconciliation.', 'A bank balance in the trial balance is proved when the columns agree.', 'Equal columns say nothing about one single balance.'),
];

const scrutiny = statementsTemplate({ id: 'A30.statements-on-scrutiny', conceptId: 'c6', difficulty: 'complex', about: 'the scrutiny of a trial balance', facts: SCRUTINY, hints: ['Write down both halves of the entry behind each statement.'] });

export const wordTemplates: Template[] = [documents, codes, entryKinds, ledgers, trial, cycleScenes, adjusting, checks, cycle, scrutiny].map((t) => twoMarks(t as Template));
