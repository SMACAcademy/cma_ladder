/**
 * A31 Cash book, and bank reconciliation with an amended cash book: the topic pack. Cash books with several
 * columns, petty cash, the amended cash book, overdrafts, bills and the bank, and mistakes on either side.
 */
import { formatRupees as r } from '@/engine/math/money';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';

const T = 'A31';

const concepts: Concept[] = [
  { id: 'c1', title: 'Cash books with several columns', oneLiner: 'Cash and bank columns are balanced, discount columns are not. A contra entry stands on both sides.', links: ['c2', 'c3'] },
  { id: 'c2', title: 'Petty cash', oneLiner: 'Cash, vouchers and unsettled advances always make up the float.', links: ['c1'] },
  { id: 'c3', title: 'The amended cash book', oneLiner: 'Enter what the firm has left out or got wrong. Leave out what the bank has still to do.', links: ['c1', 'c4', 'c5'] },
  { id: 'c4', title: 'Reconciliation and overdrafts', oneLiner: 'From the amended balance, only the items of the bank lead to the pass book. An overdraft turns every sign round.', links: ['c3', 'c5'] },
  { id: 'c5', title: 'Whose mistake is it?', oneLiner: 'A mistake of the firm is corrected in the cash book. A mistake of the bank is only explained.', links: ['c3', 'c4'] },
  { id: 'c6', title: 'Bills, rebates and standing orders', oneLiner: 'The bank pays, collects and charges for the firm. The cash book has to follow.', links: ['c3'] },
];

// ---------------------------------------------------------------- the worked example

/** An overdraft in the cash book on 31 March 2026. */
export const EX = { overdraft: 24_000, dividend: 6500, bill: 12_000, noting: 200, rebate: 300, notPresented: 9000, notCredited: 14_000, wrongDebit: 2500 } as const;
export const amendedOverdraft = EX.overdraft + EX.bill + EX.noting - EX.dividend - EX.rebate;
export const passOverdraft = amendedOverdraft - EX.notPresented + EX.notCredited + EX.wrongDebit;

const n = (x: number) => r(x).replace('₹ ', '');
const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c5',
    difficulty: 'easy',
    text: 'The bank charged your firm with a cheque of ₹ 3,000 that another customer had drawn. How do you treat this on 31 March?',
    hints: ['Has the firm paid ₹ 3,000?'],
    working: 'The cash book is right. The pass book is ₹ 3,000 too low until the bank puts it right.',
    explanation: 'There is no entry in the cash book. The reconciliation statement explains the difference.',
    choices: [
      ['Credit the bank column with ₹ 3,000', 'Followed the pass book blindly.', 'The firm has made no such payment.', 'key'],
      ['Debit the bank column with ₹ 3,000', 'Corrected the bank in the books of the firm.', 'The cash book was right from the start.'],
      'Show it in the reconciliation statement only',
      ['Credit a Suspense Account with ₹ 3,000', 'Looked for an error in the ledger.', 'The books of the firm have no error here.'],
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'medium',
    text: 'The amended cash book shows an **overdraft** of ₹ 20,000. Cheques of ₹ 5,000 are not yet presented. There is no other difference. What does the pass book show?',
    hints: ['Has the bank already paid these cheques?'],
    working: 'The bank has not yet paid ₹ 5,000, so the firm owes it less: ₹ 20,000 − ₹ 5,000 = ₹ 15,000.',
    explanation: 'An overdraft of ₹ 15,000.',
    choices: [
      ['An overdraft of ₹ 25,000', 'Added the cheques, as with a balance in the firm’s favour.', 'With an overdraft, cheques not presented make the debt in the pass book smaller.', 'key'],
      'An overdraft of ₹ 15,000',
      ['A balance of ₹ 25,000 in the firm’s favour', 'Took the overdraft for money in the bank.', 'The firm owes the money.'],
      ['An overdraft of ₹ 20,000', 'Left out the cheques.', 'The cash book includes them, and the bank does not.'],
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**One book, several columns**',
      'A cash book is both a book of original entry and a ledger account. It can have a column for cash, one for the bank and one for discount on each side.',
      '- **Contra entry.** Cash paid into the bank is a payment in the cash column and a receipt in the bank column. Mark both with C.',
      '- **Discount columns** are totalled and posted: the debit side to Discount Allowed, the credit side to Discount Received. They are never balanced against each other.',
      '- **Cheque in hand.** A cheque enters the bank column on the day it is paid in. Until then it can stand in a Cheques in Hand Account.',
      '- **Entered too early.** A cheque may stand in the bank column although it is still in the office. In most exam answers the entry stands, and the cheque is deducted in the statement like one not yet credited. A firm can also take it back to Cheques in Hand in the amended cash book. The pass book is the same either way. Say which way you choose.',
      '- **Cheque returned unpaid.** Enter a payment in the bank column. Cancel the discount through the journal, since the debt was not settled.',
      '',
      '**Petty cash.** On the imprest system the petty cashier starts with a fixed float. At any moment, cash + vouchers + unsettled advances = float. The chief cashier refunds what was spent. An **analytical** petty cash book has one total column and a column for each kind of payment. Only the column totals are posted. Payments for a supplier or for the owner go one by one to their own accounts.',
    ].join('\n'),
  },
  {
    type: 'steps',
    title: 'Two steps to a clean reconciliation',
    steps: [
      { title: 'Ask who has to act', md: 'If the bank has entered an item correctly and the firm has not, the **cash book** has to follow. If the firm is right and the bank is late or wrong, the item waits for the **statement**.' },
      { title: 'Amend the cash book', md: 'Enter charges, interest, dividends, direct receipts, standing orders, returned cheques and dishonoured bills. Correct the firm’s own mistakes.' },
      { title: 'Prepare the statement', md: 'Start from the amended balance. Take in cheques not presented, cheques not credited and mistakes of the bank. The result must be the balance of the pass book.' },
      { title: 'If you start from the pass book', md: 'Go back the same way with every sign turned round. Remove the items of the bank first, and you reach the amended cash book. Then take back the entries that the firm had left out.' },
      { title: 'Use the right figure', md: 'The balance sheet shows the **amended** balance of the cash book.' },
    ],
  },
  {
    type: 'example',
    title: 'Worked example: an overdraft and a bill',
    md: [
      `The cash book shows an **overdraft** of ${r(EX.overdraft)} on 31 March 2026. The comparison shows: dividends collected by the bank ${r(EX.dividend)}; a discounted bill of ${r(EX.bill)} dishonoured, with noting charges of ${r(EX.noting)}; a rebate of ${r(EX.rebate)} on a bill paid early, for which the cash book shows the full amount; cheques not presented ${r(EX.notPresented)}; cheques not credited ${r(EX.notCredited)}; and a cheque of ${r(EX.wrongDebit)} of another customer charged by the bank.`,
      '',
      `**Step 1: the cash book.** ${n(EX.overdraft)} + ${n(EX.bill + EX.noting)} − ${n(EX.dividend)} − ${n(EX.rebate)} = overdraft of **${r(amendedOverdraft)}**.`,
      `**Step 2: the statement.** ${n(amendedOverdraft)} − ${n(EX.notPresented)} + ${n(EX.notCredited)} + ${n(EX.wrongDebit)} = overdraft of **${r(passOverdraft)}** in the pass book.`,
    ].join('\n'),
    table: {
      caption: 'The overdraft, step by step (₹)',
      head: ['Item', 'Makes the overdraft', 'Amount', 'Where'],
      rows: [
        ['Bill dishonoured, with noting', 'larger', n(EX.bill + EX.noting), 'Cash book, credit'],
        ['Dividends', 'smaller', n(EX.dividend), 'Cash book, debit'],
        ['Rebate', 'smaller', n(EX.rebate), 'Cash book, debit'],
        ['Cheques not presented', 'smaller at the bank', n(EX.notPresented), 'Statement'],
        ['Cheques not credited', 'larger at the bank', n(EX.notCredited), 'Statement'],
        ['Wrong debit by the bank', 'larger at the bank', n(EX.wrongDebit), 'Statement'],
      ],
    },
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'text',
    md: [
      '**Bills and the bank**',
      '- A bill **discounted** gives the firm money before the due date. If the acceptor does not pay, the bank charges the **full** bill and the noting charges. The acceptor owes both to the firm.',
      '- A bill payable **paid early** under a rebate costs less than its face. If the cash book shows the face, debit it with the rebate.',
      '- A bill sent for **collection** is entered when the bank has collected it.',
      '- A **standing order** has a known date. A careful cashier enters it on that date, and then no difference arises.',
      '',
      '**Two accounts at one bank.** A cheque on the savings account that was entered in the current column makes both columns wrong. Take it out of one and enter it in the other.',
    ].join('\n'),
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'why',
    md: [
      '**Why amend the cash book first?**',
      'You could go from the old cash book to the pass book in one long statement. The total would come out. But the charges, the dividend and the dishonoured bill would still be missing in the ledger. Profit, debtors and the bank balance would all be wrong in the final accounts. A reconciliation statement is not an account, and nothing is posted from it. So everything that the firm has to record goes through the cash book, and the statement keeps only what time or the bank will clear.',
    ].join('\n'),
  },
  {
    type: 'text',
    md: [
      '**Reading a difference like a detective**',
      '- An entry on the wrong side makes a gap of **twice** its amount.',
      '- A cheque paid in that takes weeks to appear may never have reached the bank in time. Look at the date on the paying-in slip.',
      '- An old cheque that was never presented, and can no longer be paid, is reversed. The supplier is a creditor again.',
      '- The person who writes the cash book should not be the one who reconciles it.',
    ].join('\n'),
  },
];

// ---------------------------------------------------------------- cards

const card = cardMaker(T);

const cards = [
  card('c1', 'Contra entry', 'A transfer between cash and bank. It stands on both sides of the cash book.', 'Cash of ₹ 10,000 paid in: credit cash, debit bank.', 'Posting it to the ledger a second time.'),
  card('c1', 'Discount columns of the cash book', 'Totalled, and posted to Discount Allowed (debit side) and Discount Received (credit side).', 'Totals ₹ 800 and ₹ 600: two postings.', 'Balancing them and posting ₹ 200.'),
  card('c1', 'Cheque returned unpaid', 'Credit the bank column and debit the customer. Cancel the discount in the journal.', 'Cheque ₹ 12,200 and discount ₹ 800: the customer owes ₹ 13,000.', 'Forgetting the discount.'),
  card('c2', 'Rule of the float', 'Cash + vouchers + unsettled advances = float, at any moment.', '₹ 1,150 + ₹ 3,050 + ₹ 800 = ₹ 5,000.', 'Treating an advance as an expense.'),
  card('c2', 'Cheque for petty cash when the float is raised', 'New float − cash left in the box.', '₹ 5,500 − ₹ 490 = ₹ 5,010.', 'Refunding only the payments.'),
  card('c2', 'Analytical petty cash book', 'A total column and one column for each kind of payment. The columns add up to the total.', 'Bus fare ₹ 90: once in Total and once in Travelling.', 'Posting every small payment to the ledger.'),
  card('c3', 'What belongs in the amended cash book?', 'Everything the bank has entered correctly and the firm has not, and the mistakes of the firm.', 'Charges, dividends, standing orders, returned cheques.', 'Entering cheques not presented again.'),
  card('c3', 'Which bank balance goes to the balance sheet?', 'The balance of the amended cash book. An overdraft is a current liability.', 'Pass book ₹ 54,050, amended cash book ₹ 61,350: show ₹ 61,350.', 'Taking the balance of the pass book.'),
  card('c4', 'Reconciliation from an overdraft', 'Cheques not presented make the overdraft of the pass book smaller. Cheques not credited make it larger.', 'Overdraft ₹ 20,000, not presented ₹ 5,000: pass book ₹ 15,000 overdrawn.', 'Using the signs for a balance in the firm’s favour.'),
  card('c4', 'Cheques still unpresented at the month end', 'Unpresented before + issued − cancelled − paid by the bank.', '₹ 16,500 + ₹ 2,06,000 − ₹ 8,500 − ₹ 1,84,000 = ₹ 30,000.', 'Forgetting those of the month before.'),
  card('c5', 'Mistake of the bank', 'No entry in the cash book. It stands in the statement until the bank corrects it.', 'Another customer’s cheque charged to the firm.', 'Crediting the cash book to make the balances agree.'),
  card('c5', 'Entry on the wrong side', 'It makes a gap of twice the amount.', 'Gap ₹ 5,800: look for ₹ 2,900.', 'Looking only for an entry of ₹ 5,800.'),
  card('c5', 'Old cheque that can no longer be paid', 'Debit the bank column and credit the supplier.', 'The debt exists again until a new cheque is sent.', 'Taking it to income.'),
  card('c6', 'Discounted bill dishonoured', 'Credit the bank column with the bill and the noting charges, and debit the acceptor.', '₹ 12,000 + ₹ 200 = ₹ 12,200.', 'Using the amount received from the bank.'),
  card('c6', 'Rebate on a bill payable paid early', 'If the cash book shows the full bill, debit it with the rebate.', 'Bill ₹ 60,000, 2 months at 6%: rebate ₹ 600.', 'Taking the rebate for a full year.'),
];

// ---------------------------------------------------------------- hand-written questions

const written: WrittenQuestion[] = [
  {
    conceptId: 'c5',
    difficulty: 'complex',
    text: 'The amended cash book shows ₹ 40,000, and the pass book shows ₹ 46,000. The list of cheques not presented adds up to ₹ 9,000, and no cheque is waiting to be credited. Which fact could explain the rest?',
    hints: ['What should the pass book show?'],
    working: 'Expected: ₹ 40,000 + ₹ 9,000 = ₹ 49,000. The pass book is ₹ 3,000 lower.',
    explanation: 'The bank has charged ₹ 3,000 too much, for example a cheque of another customer.',
    choices: [
      ['The bank credited ₹ 3,000 of another customer', 'Chose the wrong direction.', 'That would make the pass book higher than expected.', 'key'],
      'The bank charged ₹ 3,000 of another customer',
      ['The bank charged ₹ 6,000 of another customer', 'Compared the two balances only.', 'The cheques not presented explain ₹ 9,000 of the difference the other way.'],
      ['The bank entered a deposit of ₹ 3,000 as a payment', 'Overlooked that the wrong side counts twice.', 'That would make the pass book ₹ 6,000 too low.'],
    ],
  },
  {
    conceptId: 'c2',
    difficulty: 'medium',
    text: 'At a surprise count, a petty cash box with a float of ₹ 6,000 holds ₹ 2,150 in cash, vouchers of ₹ 3,300 and a signed slip for an advance of ₹ 400. What does the count show?',
    hints: ['Add up everything in the box.'],
    working: '₹ 2,150 + ₹ 3,300 + ₹ 400 = ₹ 5,850. Missing: ₹ 6,000 − ₹ 5,850 = ₹ 150.',
    explanation: 'There is a shortage of ₹ 150 that the petty cashier has to explain.',
    choices: [
      ['A shortage of ₹ 550', 'Left out the slip.', 'The advance explains ₹ 400.', 'key'],
      ['Everything is in order', 'Did not add up the box.', 'The three amounts come to less than ₹ 6,000.'],
      ['A surplus of ₹ 150', 'Turned the comparison round.', 'The box holds less than the float.'],
      'A shortage of ₹ 150',
    ],
  },
  {
    conceptId: 'c1',
    difficulty: 'medium',
    text: 'Usha owed ₹ 15,000 and paid ₹ 14,700 by cheque in full settlement. The cheque was returned unpaid. The clerk only credited the bank column and debited Usha with ₹ 14,700. What is still wrong?',
    hints: ['Why was the discount allowed?'],
    working: 'Usha owes ₹ 15,000 again. The account shows ₹ 14,700. The discount of ₹ 300 has to be cancelled.',
    explanation: 'Usha is debited and Discount Allowed is credited with ₹ 300.',
    choices: [
      ['Nothing, as the cheque has been taken back', 'Forgot the discount.', 'It was given for a settlement that has failed.', 'key'],
      'The discount of ₹ 300 is still given to Usha',
      ['The bank column should show ₹ 15,000', 'Moved the discount through the bank.', 'The bank had credited ₹ 14,700, and takes back the same amount.'],
      ['The cheque should be struck out on the debit side', 'Wanted to remove a true entry.', 'The cheque was paid in. The return is a second event.'],
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'complex',
    text: 'A clerk prepares a statement from an overdraft of ₹ 30,000 in the amended cash book. Cheques not credited are ₹ 8,000, and cheques not presented are ₹ 3,000. The clerk writes 30,000 + 3,000 − 8,000 = 25,000. By how much is the result wrong?',
    hints: ['Work out the pass book with the right signs.'],
    working: 'Right: 30,000 + 8,000 − 3,000 = 35,000. Written: 25,000. Difference 10,000, twice the net amount of 5,000.',
    explanation: 'The overdraft is ₹ 35,000, so the result is ₹ 10,000 too low.',
    choices: [
      ['₹ 5,000 too low', 'Took the net amount once.', 'Each item was moved the wrong way, so the error counts twice.', 'key'],
      ['₹ 10,000 too high', 'Found the size, but not the direction.', 'The pass book shows a larger overdraft than the clerk’s figure.'],
      '₹ 10,000 too low',
      ['It is right', 'Used the signs for a balance in the firm’s favour.', 'The start is an overdraft, so the signs turn round.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'easy',
    text: 'The pass book shows a payment of ₹ 5,000 for a club membership of the business under a standing order. The cash book does not show it. What is the entry?',
    hints: ['Has money left the bank account for the business?'],
    working: 'Subscriptions Dr. ₹ 5,000, To Bank ₹ 5,000.',
    explanation: 'The cash book is credited, and the expense is debited.',
    choices: [
      ['None, as it goes into the statement', 'Left a payment out of the books.', 'The bank is right, and the firm has to record the expense.', 'key'],
      'Subscriptions Dr. To Bank',
      ['Bank Dr. To Subscriptions', 'Turned the entry round.', 'Money has left the account.'],
      ['Suspense Dr. To Bank', 'Used suspense.', 'The reason for the payment is known.'],
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'complex',
    text: 'The pass book shows an **overdraft** of ₹ 40,000 on 31 March. Cheques of ₹ 6,000 have not been presented, and cheques of ₹ 9,000 paid in have not been credited. Bank charges of ₹ 500 are not in the cash book. What does the cash book show **before** any correction?',
    hints: ['Go back to the amended cash book first. Then take the charges out.'],
    working: 'Amended cash book: ₹ 40,000 + ₹ 6,000 − ₹ 9,000 = overdraft of ₹ 37,000. Without the charges: ₹ 37,000 − ₹ 500 = ₹ 36,500.',
    explanation: 'An overdraft of ₹ 36,500. The cash book does not yet know of the charges, so its overdraft is smaller by ₹ 500.',
    choices: [
      ['An overdraft of ₹ 42,500', 'Used the signs that lead from the cash book to the pass book.', 'You go the other way, so cheques not presented are added to the overdraft, and cheques not credited are deducted.', 'key'],
      ['An overdraft of ₹ 37,000', 'Stopped at the amended cash book.', 'The charges are not entered before the correction.'],
      'An overdraft of ₹ 36,500',
      ['An overdraft of ₹ 37,500', 'Added the charges.', 'They make the overdraft larger only once they are entered.'],
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

// ---------------------------------------------------------------- ladder

const ladder = [
  lessonLevel(T, 1, 'Lesson: first the cash book, then the statement'),
  cardsLevel(T, 2, 'Cards: columns, float and signs'),
  questionLevel(T, 3, 'recognition', 'Cash book or statement?', 10, 0.8, {
    templateIds: ['A31.where-does-it-go', 'A31.true-cash-book', 'A31.true-petty-cash', 'A31.tf-overdrafts-and-signs', 'A31.match-entries-of-the-amended-cash-book'],
    handwrittenIds: hwIds(T, 5),
  }),
  questionLevel(T, 4, 'practice', 'First balances', 10, 0.7, { kinds: ['mcq'], difficulty: ['easy'] }),
  questionLevel(T, 5, 'guided', 'Amend, step by step', 8, 0.7, {
    templateIds: ['A31.amended-cash-book-balance', 'A31.room-under-the-overdraft-limit', 'A31.bank-column-with-a-returned-cheque', 'A31.rebate-on-a-bill-paid-early'],
  }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Columns, float and two accounts', 10, 0.7, {
    templateIds: ['A31.bank-column-with-a-returned-cheque', 'A31.payments-behind-the-cheque', 'A31.current-and-savings-account', 'A31.unpresented-cheques-next-month'],
    handwrittenIds: hwIds(T, 2, 3),
  }),
  questionLevel(T, 7, 'medium', 'Overdrafts and decisions', 10, 0.7, {
    templateIds: ['A31.amended-overdraft', 'A31.amended-cash-book-balance', 'A31.what-to-do-about-it', 'A31.rebate-on-a-bill-paid-early'],
  }),
  questionLevel(T, 8, 'complex', 'Harder questions', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 1, 4, 6) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 180 }),
];

const glossary = [
  { term: 'Amended cash book', definition: 'The bank column of the cash book, continued with the entries and corrections that the firm still has to make.' },
  { term: 'Bank reconciliation statement', definition: 'A statement that explains, for one day, why the cash book and the pass book differ.' },
  { term: 'Pass book', definition: 'The bank’s record of the customer’s account, as given to the customer. A bank statement serves the same purpose.' },
  { term: 'Contra entry', definition: 'An entry whose debit and credit both stand in the cash book, one for cash and one for the bank.' },
  { term: 'Imprest system', definition: 'A way of keeping petty cash in which the amount spent is refunded, so that the float is restored.' },
  { term: 'Float', definition: 'The fixed amount with which a petty cashier starts each period.' },
  { term: 'Overdraft', definition: 'An amount drawn from a bank account beyond the money in it. The customer owes it to the bank.' },
  { term: 'Standing order', definition: 'An instruction to a bank to make a payment regularly on fixed dates.' },
  { term: 'Noting charges', definition: 'The cost of having the dishonour of a bill officially recorded.' },
  { term: 'Unpresented cheque', definition: 'A cheque that the firm has issued and the bank has not yet paid.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P06',
    unitId: 'P06-M1',
    unitTitle: 'Accounting fundamentals',
    title: 'Cash book, and bank reconciliation with an amended cash book',
    summary:
      'Cash books with discount, cash and bank columns; contra entries and cheques returned unpaid; analytical petty cash on the imprest system; the amended cash book; reconciliation from a balance and from an overdraft; mistakes of the firm and of the bank; dishonoured bills, rebates and standing orders.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
