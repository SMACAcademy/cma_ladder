/** A31 word templates: where a difference is entered, cash book and petty cash rules, entries of the amended cash book, and what to do about a difference. */
import type { Template } from '../api';
import { classifyTemplate, err, fact, factTemplate, item, matchTemplate, sceneTemplate, statementsTemplate, tfTemplate, type Fact, type Scene } from '../C/costing.shared';
import { twoMarks } from './A29.shared';

// ---------------------------------------------------------------- c3

const where = classifyTemplate({
  id: 'A31.where-does-it-go',
  conceptId: 'c3',
  difficulty: 'easy',
  ask: 'Where does this go?',
  hints: ['Has the bank already entered it correctly? Then the cash book has to follow. Otherwise it belongs in the statement.'],
  conventions: ['The date is 31 March, and the cash book has a debit balance. It is amended first, and then the statement leads from its balance to that of the pass book.'],
  cats: {
    debit: { label: 'Debit side of the amended cash book', means: 'This side takes receipts that the firm has not entered, and payments that it entered too high.' },
    credit: { label: 'Credit side of the amended cash book', means: 'This side takes payments that the firm has not entered, and receipts that it entered too high.' },
    plus: { label: 'Added in the reconciliation statement', means: 'This holds what makes the pass book higher and is for the bank to clear.' },
    minus: { label: 'Deducted in the reconciliation statement', means: 'This holds what makes the pass book lower and is for the bank to clear.' },
  },
  items: [
    item('The bank credited interest on the balance, and the firm has not entered it.', 'debit', 'plus', 'The money is in the account, so the cash book needs a receipt.'),
    item('A tenant paid the rent straight into the bank. The firm sees it first in the pass book.', 'debit', 'plus', 'The firm records a receipt that it did not know of.'),
    item('A cheque issued for ₹ 4,500 was entered in the cash book as ₹ 5,400.', 'debit', 'credit', 'The payment was entered ₹ 900 too high, so ₹ 900 is put back.'),
    item('The bank took its charges for a locker, and the cash book does not show them.', 'credit', 'minus', 'The money has left the account. The firm must record the payment.'),
    item('The bank paid a club subscription under a standing order that the cashier overlooked.', 'credit', 'minus', 'The payment is final, and only the cash book lacks it.'),
    item('A bill discounted with the bank was not paid by the acceptor, and no entry was made.', 'credit', 'minus', 'The bank has taken the amount back, so the cash book needs a payment.'),
    item('A supplier has not yet taken a cheque of the firm to the bank.', 'plus', 'debit', 'The cash book is right. The bank will deduct the cheque when it is presented.'),
    item('The bank credited the firm with a deposit made by another customer.', 'plus', 'debit', 'The mistake is one of the bank, and the bank will reverse it.'),
    item('Cheques paid in on 31 March will be credited by the bank on 2 April.', 'minus', 'credit', 'The cash book is right. The bank is only late.'),
    item('The bank charged a cheque of another customer to the account of the firm.', 'minus', 'credit', 'The firm has paid nothing. The bank has to put this right.'),
    item('A cheque from a customer was entered in the bank column on 30 March and taken to the bank on 1 April. The firm lets the entry stand.', 'minus', 'credit', 'The bank could not know of it on 31 March. The difference clears without an entry.'),
  ],
});

const ENTRIES: [string, string][] = [
  ['Dividend collected by the bank', 'Bank Dr. To Dividend'],
  ['Premium on stock insurance paid under a standing order', 'Insurance Dr. To Bank'],
  ['Premium on the owner’s life paid under a standing order', 'Drawings Dr. To Bank'],
  ['Cheque of a customer returned unpaid', 'Customer Dr. To Bank'],
  ['Interest charged on the overdraft', 'Interest Paid Dr. To Bank'],
  ['Interest credited on the balance', 'Bank Dr. To Interest Received'],
  ['Rebate for paying a bill early, not entered', 'Bank Dr. To Rebate on Bills'],
  ['Cheque to a supplier cancelled before it was sent', 'Bank Dr. To Supplier'],
  ['Bank charges not entered', 'Bank Charges Dr. To Bank'],
  ['Payment by a customer straight into the bank', 'Bank Dr. To Customer'],
];

const entries = matchTemplate({
  id: 'A31.match-entries-of-the-amended-cash-book',
  conceptId: 'c6',
  difficulty: 'medium',
  intro: 'The facts below are missing in the cash book. Match each fact with its journal entry.',
  heads: ['Fact', 'Entry'],
  hints: ['Decide first whether money came in or went out. Then name the other account.'],
  pairs: ENTRIES,
});

// ---------------------------------------------------------------- c1

const CASH: Fact[] = [
  fact('Cash paid into the bank is entered on both sides of a cash book with two columns.', 'Cash paid into the bank is entered on the credit side only of a cash book with two columns.', 'It is a payment in the cash column and a receipt in the bank column. This is a contra entry.'),
  fact('The discount columns of the cash book are totalled but not balanced.', 'The discount columns of the cash book are balanced against each other.', 'Discount allowed is an expense and discount received is an income. Each total goes to an account of its own.'),
  fact('Trade discount does not appear in the discount column of the cash book.', 'Trade discount is entered in the discount column of the cash book.', 'It is taken off the price before the sale is recorded. The column is for cash discount.'),
  fact('A cheque received and not yet paid in can be kept in a Cheques in Hand Account.', 'A cheque received and not yet paid in is entered at once in the bank column.', 'The bank knows nothing of it until it is paid in.'),
  fact('The cash column of a cash book cannot have a credit balance.', 'The cash column of a cash book can have a credit balance.', 'Nobody can pay out more coins and notes than are in the box.'),
  fact('The bank column of a cash book can have a credit balance.', 'The bank column of a cash book cannot have a credit balance.', 'A bank may allow an overdraft. The firm then owes money to the bank.'),
  fact('A cash book serves as a book of original entry and as a ledger account.', 'A cash book is a ledger account and never a book of original entry.', 'Transactions are first recorded in it, and its balance goes straight to the trial balance.'),
  fact('When a customer’s cheque is returned unpaid, discount allowed on it is taken back too.', 'When a customer’s cheque is returned unpaid, discount allowed on it still stands.', 'The debt was not settled, so the customer owes the full amount again.'),
];

const cash = factTemplate({ id: 'A31.true-cash-book', conceptId: 'c1', difficulty: 'easy', about: 'cash books', facts: CASH, hints: ['Imagine the box with the cash, and the account at the bank.'] });

// ---------------------------------------------------------------- c2

const PETTY: Fact[] = [
  fact('On the imprest system, the chief cashier refunds the amount spent.', 'On the imprest system, the chief cashier gives an equal amount each month.', 'So the petty cashier starts every period with the same float.'),
  fact('On the imprest system, cash, vouchers and unsettled advances together equal the float.', 'On the imprest system, cash and unsettled advances together equal the float.', 'Each payment takes cash out of the box and puts a voucher or a signed slip in.'),
  fact('Payments in the petty cash book are posted to the ledger as column totals.', 'Payments in the petty cash book are posted to the ledger one by one.', 'The analysis columns collect all small payments of one kind.'),
  fact('The total column of an analytical petty cash book equals the sum of its expense columns.', 'The total column of an analytical petty cash book equals the float.', 'Every payment is entered twice across: once in the total column and once in its expense column.'),
  fact('A petty cash book has a column for postings to single ledger accounts.', 'A petty cash book has no place for a payment to a supplier.', 'Such a payment is entered in the ledger column with the name of the account.'),
  fact('The balance of petty cash at the year end is an asset.', 'The balance of petty cash at the year end is an expense.', 'It is cash in hand. Only what was spent is an expense.'),
  fact('An advance to a worker for a journey is not an expense until it is settled.', 'An advance to a worker for a journey is an expense on the day it is given.', 'The worker may bring back a part of the money.'),
  fact('A surprise count of petty cash can be made on any day.', 'A surprise count of petty cash can be made only at the month end.', 'Cash, vouchers and slips must add up to the float at every moment.'),
];

const petty = factTemplate({ id: 'A31.true-petty-cash', conceptId: 'c2', difficulty: 'easy', about: 'petty cash', facts: PETTY, hints: ['Think of the box: what goes in, what comes out, and what is left as proof?'] });

// ---------------------------------------------------------------- c4

const SIGNS: Fact[] = [
  fact('An overdraft is a credit balance in the cash book.', 'An overdraft is a debit balance in the cash book.', 'The firm owes the money to the bank, and a debt is a credit balance.'),
  fact('An overdraft is a debit balance in the pass book.', 'An overdraft is a credit balance in the pass book.', 'For the bank the firm is then a debtor.'),
  fact('Cheques not yet presented make an overdraft in the pass book smaller than in the cash book.', 'Cheques not yet presented make an overdraft in the pass book larger than in the cash book.', 'The bank has not paid them yet, so the firm owes the bank less than the cash book says.'),
  fact('Cheques not yet credited make an overdraft in the pass book larger than in the cash book.', 'Cheques not yet credited make an overdraft in the pass book smaller than in the cash book.', 'The bank has not yet added the money that would reduce the debt.'),
  fact('The amended balance of the cash book is the amount for the balance sheet.', 'The balance of the pass book is the amount for the balance sheet.', 'The pass book lacks cheques on their way and may hold mistakes of the bank.'),
  fact('A reconciliation statement is not an account.', 'A reconciliation statement is an account in the ledger.', 'It explains a difference on one day, and nothing is posted from it.'),
  fact('A cheque not presented for two months stays in each month’s reconciliation.', 'A cheque not presented for two months stays only in the reconciliation of its own month.', 'As long as the bank has not paid it, it causes a difference.'),
  fact('Interest charged on an overdraft and not entered makes the overdraft of the cash book too small.', 'Interest charged on an overdraft and not entered makes the overdraft of the cash book too large.', 'The firm owes this interest too, and its books do not show it yet.'),
];

const signs = tfTemplate({ id: 'A31.tf-overdrafts-and-signs', conceptId: 'c4', difficulty: 'easy', facts: SIGNS, hints: ['Ask who owes money to whom.'] });

// ---------------------------------------------------------------- c5

const SCENES: Scene[] = [
  {
    stem: 'The pass book shows a debit for a cheque that the firm never drew. What should the firm do in its books?',
    correct: 'Make no entry, and ask the bank to correct it',
    wrong: [
      err('Credit the bank column, as the money has left the account', 'Entered a mistake of the bank.', 'The firm has made no payment.', true),
      err('Debit Suspense and credit the bank column', 'Used suspense for a mistake of the bank.', 'The books of the firm are right.'),
      err('Debit Drawings and credit the bank column', 'Guessed that the owner had drawn it.', 'Nothing shows this. The cheque belongs to somebody else.'),
    ],
    why: 'The mistake is in the books of the bank. It is explained in the reconciliation until the bank has put it right.',
  },
  {
    stem: 'A cheque sent to a supplier long ago was never presented, and its validity has ended. The debt still exists. What should the firm do?',
    correct: 'Debit the bank column and credit the supplier',
    wrong: [
      err('Leave it among the cheques not presented', 'Waited for a cheque that can no longer be paid.', 'The bank will refuse a cheque whose validity has ended.', true),
      err('Debit the bank column and credit Other Income', 'Treated the debt as a gain.', 'The supplier can still ask for the money.'),
      err('Credit the bank column and debit the supplier', 'Repeated the payment.', 'The old payment has to be reversed first.'),
    ],
    why: 'The payment is reversed, and the supplier becomes a creditor again until a new cheque is drawn.',
  },
  {
    stem: 'Cheques entered as paid in on 28 March are credited by the bank only on 20 April. All other cheques are credited within two days. What does this suggest first?',
    correct: 'The cheques may not have been taken to the bank in March',
    wrong: [
      err('The bank is slow, so no question need be asked', 'Trusted the usual reason for a delay.', 'Eighteen days more than usual need an explanation.', true),
      err('The cash book must be reduced on 28 March', 'Changed the books before asking.', 'First the date of the deposit has to be checked on the paying-in slip.'),
      err('The customers have not paid their debts', 'Doubted the customers.', 'Their cheques have been received and were paid by their banks.'),
    ],
    why: 'A long gap can mean that receipts were held back. The date on the paying-in slip shows it.',
  },
  {
    stem: 'The amended cash book and the pass book agree after three cheques not presented are taken in. Must the three cheques be entered in the journal?',
    correct: 'No, as they were entered when they were drawn',
    wrong: [
      err('Yes, with a debit to the suppliers', 'Entered the payments a second time.', 'The suppliers were debited on the day of the cheques.', true),
      err('Yes, with a debit to Suspense', 'Took a timing difference for an error.', 'Both sides of each entry have been made.'),
      err('No, as cheques are never entered by the firm', 'Left the cheques to the bank.', 'A cheque drawn is credited in the bank column at once.'),
    ],
    why: 'The cash book is right. The difference ends when the bank pays the cheques.',
  },
  {
    stem: 'A cheque of ₹ 7,200 to a supplier was entered in the cash book as ₹ 2,700. The bank paid the right amount. Where is this corrected?',
    correct: 'In the cash book, with a further credit of ₹ 4,500',
    wrong: [
      err('In the statement, with a deduction of ₹ 4,500', 'Left a mistake of the firm to the bank.', 'The difference would come back every month.', true),
      err('In the cash book, with a further debit of ₹ 4,500', 'Chose the wrong side.', 'More was paid than the cash book shows.'),
      err('In the pass book, with a credit of ₹ 4,500', 'Looked for the mistake at the bank.', 'The bank paid what the cheque said.'),
    ],
    why: 'The mistake is one of the firm, and the bank is right. The cash book needs a further payment of ₹ 4,500.',
  },
  {
    stem: 'The bank entered a deposit of ₹ 6,000 as ₹ 600. What appears in the reconciliation that starts from the amended cash book?',
    correct: 'A deduction of ₹ 5,400',
    wrong: [
      err('A deduction of ₹ 6,000', 'Took the whole deposit.', 'The bank has entered ₹ 600 of it.', true),
      err('An addition of ₹ 5,400', 'Chose the wrong direction.', 'The pass book is lower than the cash book.'),
      err('Nothing, as the bank will find it', 'Left a difference unexplained.', 'The statement has to explain every difference on that day.'),
    ],
    why: 'The pass book is ₹ 5,400 too low until the bank corrects its entry.',
  },
  {
    stem: 'A firm has two bank accounts, with a column for each. ₹ 20,000 is moved from the first to the second by cheque, and the cheque is on its way on 31 March. What is right?',
    correct: 'Both columns show the transfer, and both statements list the cheque',
    wrong: [
      err('Only the first column shows the transfer on 31 March', 'Entered one half of the transfer.', 'The firm records both halves on the day of the transfer.', true),
      err('Neither column shows the transfer until the bank has acted', 'Waited for the bank.', 'The cash book records what the firm has done.'),
      err('Both columns show the transfer, and no statement lists the cheque', 'Overlooked the time that the cheque needs.', 'Neither bank has entered it on 31 March.'),
    ],
    why: 'For the first account the cheque is not presented, and for the second it is not credited.',
  },
  {
    stem: 'The person who keeps the cash book also prepares the bank reconciliation and signs cheques. Why is this a weak point?',
    correct: 'A wrong payment could be made and then hidden',
    wrong: [
      err('The bank would refuse the cheques', 'Looked for a rule of the bank.', 'The bank only checks the signature.', true),
      err('The cash book would not balance', 'Expected a wrong total.', 'A false payment can be entered with both halves.'),
      err('The reconciliation would become an account', 'Mixed the form with the control.', 'A statement stays a statement, whoever prepares it.'),
    ],
    why: 'The reconciliation is a check on the cash book. It should be made by somebody else.',
  },
];

const actions = sceneTemplate({ id: 'A31.what-to-do-about-it', conceptId: 'c5', difficulty: 'medium', scenes: SCENES, hints: ['First ask whose books are wrong: those of the firm, those of the bank, or neither.'] });

// ---------------------------------------------------------------- c6

const BILLS: Fact[] = [
  fact('A bank charges the full amount of a discounted bill to the account if the bill is dishonoured.', 'A bank charges the amount it once paid for a discounted bill to the account if the bill is dishonoured.', 'The discount paid for the time up to the due date, and that time has passed.'),
  fact('Noting charges on a dishonoured bill are recovered from the acceptor.', 'Noting charges on a dishonoured bill are borne by the bank.', 'The acceptor caused the cost by not paying.'),
  fact('A rebate on a bill payable paid early is an income of the firm that pays.', 'A rebate on a bill payable paid early is an expense of the firm that pays.', 'The firm pays less than it owes, because it pays before the due date.'),
  fact('After a discounted bill is dishonoured, the acceptor is a debtor of the firm again.', 'After a discounted bill is dishonoured, the acceptor is a debtor of the bank only.', 'The firm has paid the bank and can claim the amount from the acceptor.'),
  fact('A standing order is entered in the cash book when it falls due.', 'A standing order is entered in the cash book when the pass book arrives.', 'The firm knows the date and the amount beforehand, so no difference need arise.'),
  fact('A bill sent to the bank for collection is not entered in the bank column until it is collected.', 'A bill sent to the bank for collection is entered in the bank column on the day it is sent.', 'The bank acts as an agent and credits the account when the acceptor has paid.'),
  fact('Discount on a bill discounted with the bank is an expense of the firm.', 'Discount on a bill discounted with the bank is a debt of the acceptor.', 'The firm gets its money before the due date and pays for this.'),
  fact('A bill discounted and not yet due is a contingent liability of the firm.', 'A bill discounted and not yet due is no concern of the firm any more.', 'If the acceptor does not pay, the firm has to pay the bank.'),
];

const bills = statementsTemplate({ id: 'A31.statements-bills-and-the-bank', conceptId: 'c6', difficulty: 'complex', about: 'bills, standing orders and the bank account', facts: BILLS, hints: ['Follow the money: who gives it, who gets it back, and when?'] });

export const wordTemplates: Template[] = [where, cash, petty, signs, actions, entries, bills].map((t) => twoMarks(t as Template));
