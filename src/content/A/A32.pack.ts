/**
 * A32 Rectification of errors: the topic pack. The stage at which an error is found, compound errors, a
 * Suspense Account that does not close, the effect on gross and net profit, errors of a closed year, and
 * the effect on the balance sheet.
 */
import { formatRupees as r } from '@/engine/math/money';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';

const T = 'A32';

const concepts: Concept[] = [
  { id: 'c1', title: 'When the error is found', oneLiner: 'Before the trial balance a note may do. After it, suspense helps. After the accounts are closed, an adjustment account takes over.', links: ['c2', 'c3', 'c5'] },
  { id: 'c2', title: 'What should be, less what was', oneLiner: 'Compare the right entry with the one that was made. The difference puts any error right.', links: ['c1', 'c3', 'c4'] },
  { id: 'c3', title: 'Suspense, and what is still hidden', oneLiner: 'Suspense closes only when every one-sided error is found. The balance that remains is a clue.', links: ['c1', 'c2'] },
  { id: 'c4', title: 'Effect on gross and net profit', oneLiner: 'Only nominal accounts move profit, and some errors move it twice or bring depreciation and commission with them.', links: ['c2', 'c5', 'c6'] },
  { id: 'c5', title: 'Errors of a closed year', oneLiner: 'Closed nominal accounts give way to Profit and Loss Adjustment. A company discloses prior period items.', links: ['c1', 'c4', 'c6'] },
  { id: 'c6', title: 'Effect on the balance sheet', oneLiner: 'Every correction moves assets, liabilities and capital by amounts that agree.', links: ['c4', 'c5'] },
];

// ---------------------------------------------------------------- the worked example

/** Jamuna Stores, year ended 31 March 2026. The Suspense Account opened with a debit balance. */
export const EX = { suspense: 9900, draft: 1_84_000, back: 3200, backWrong: 2300, castShort: 1500, van: 60_000, vanMonths: 6, vanRate: 20, interest: 900 } as const;
export const vanDepreciation = (EX.van * EX.vanRate * EX.vanMonths) / 1200;
export const supplierFix = EX.back + EX.backWrong;
export const suspenseLeft = EX.suspense - supplierFix + EX.castShort - 2 * EX.interest;
export const correctProfit = EX.draft + EX.castShort + EX.van - vanDepreciation - 2 * EX.interest;

const n = (x: number) => r(x).replace('₹ ', '');
const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c2',
    difficulty: 'easy',
    text: 'A customer sent back goods of ₹ 1,400. They were entered in the purchases returns book. Which entry puts this right?',
    hints: ['What did the wrong book post to the customer, and what should the customer have got?'],
    working: 'Should be: Sales Returns Dr. ₹ 1,400, To Customer ₹ 1,400. Was: Customer Dr. ₹ 1,400, To Purchases Returns ₹ 1,400. The customer needs a credit of ₹ 2,800.',
    explanation: 'Both returns accounts are debited with ₹ 1,400, and the customer is credited with ₹ 2,800.',
    choices: [
      ['Dr. Sales Returns ₹ 1,400; Cr. Customer ₹ 1,400', 'Passed only the entry that was missing.', 'The wrong debit to the customer and the wrong credit to Purchases Returns would stay.', 'key'],
      ['Dr. Sales Returns ₹ 1,400; Cr. Purchases Returns ₹ 1,400', 'Left the customer out.', 'The customer was debited and should have been credited.'],
      'Dr. Sales Returns ₹ 1,400, Purchases Returns ₹ 1,400; Cr. Customer ₹ 2,800',
      ['Dr. Purchases Returns ₹ 1,400; Cr. Suspense ₹ 1,400', 'Used suspense for an error in several accounts.', 'The wrong entry had equal debits and credits, so suspense holds nothing of it.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'medium',
    text: 'The accounts for 2025-26 are closed. It is then found that wages of ₹ 9,000 were debited to Repairs in that year. What has to be done in 2026-27?',
    hints: ['Which accounts of 2025-26 are still open, and was the profit of that year wrong?'],
    working: 'Wages and Repairs were both closed to profit. The profit of 2025-26 is right, though gross profit was not.',
    explanation: 'No entry is needed. The effects on the two expenses cancel, and both accounts are closed.',
    choices: [
      ['Debit Wages and credit Repairs with ₹ 9,000', 'Corrected the closed year in the accounts of this year.', 'That would make the wages of this year too high and the repairs too low.', 'key'],
      ['Debit Profit and Loss Adjustment and credit Repairs with ₹ 9,000', 'Corrected one half only.', 'The Repairs Account of this year is not wrong.'],
      ['Debit Wages and credit Suspense with ₹ 9,000', 'Used suspense.', 'The debit was made for the right amount, so there was no difference.'],
      'Nothing, as the net profit of that year was right',
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**One method for every error**',
      'You know the kinds of error and the Suspense Account. The paper now gives you errors that touch three accounts, errors that hide a second mistake, and errors of last year. One method works for all of them. Write two entries on your rough sheet:',
      '- the entry that **should have been** made;',
      '- the entry that **was** made.',
      '',
      'Take the second from the first, account by account. What remains is the correction. If its debits and credits do not agree, the gap goes to **suspense**.',
      '',
      `Take a sale of ${r(4500)} to Leela that was entered in the **purchases** book as ${r(5400)}. Leela should have a debit of 4,500 and got a credit of 5,400, so Leela needs a debit of ${r(9900)}. Sales lacks a credit of 4,500. Purchases has a debit of 5,400 that must go. The entry is: Leela Dr. ${n(9900)}, To Sales ${n(4500)}, To Purchases ${n(5400)}. It balances, so suspense plays no part.`,
    ].join('\n'),
  },
  {
    type: 'table',
    table: {
      caption: 'The same error at three stages',
      head: ['Error', 'Before the trial balance', 'After it, in the same year', 'After the final accounts'],
      rows: [
        ['Sales book undercast by ₹ 500', 'Credit Sales, with a note', 'Suspense Dr. To Sales', 'Suspense Dr. To P&L Adjustment'],
        ['Desk entered in the purchases book', 'Furniture Dr. To Purchases', 'Furniture Dr. To Purchases', 'Furniture Dr. To P&L Adjustment'],
        ['₹ 800 paid to Omkar posted as ₹ 80', 'Debit Omkar with ₹ 720, with a note', 'Omkar Dr. To Suspense', 'Omkar Dr. To Suspense'],
        ['Rent debited to Repairs', 'Rent Dr. To Repairs', 'Rent Dr. To Repairs', 'No entry: both are closed'],
      ],
    },
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'example',
    title: 'Worked example: suspense that does not close',
    md: [
      `The trial balance of Jamuna Stores on 31 March 2026 did not agree. Suspense opened with a **debit** balance of ${r(EX.suspense)}, and the draft net profit is ${r(EX.draft)}. Four errors are found:`,
      `(a) Goods of ${r(EX.back)} sent back to Imran, a supplier, were posted to the **credit** of Imran as ${r(EX.backWrong)}.`,
      `(b) The sales book was undercast by ${r(EX.castShort)}.`,
      `(c) A van bought on 1 October 2025 for ${r(EX.van)} was debited to Purchases. Vans are depreciated at ${EX.vanRate}% a year on cost.`,
      `(d) Discount allowed of ${r(EX.interest)} was posted to the credit of Discount Received.`,
      '',
      `**Suspense:** ${n(EX.suspense)} − ${n(supplierFix)} + ${n(EX.castShort)} − ${n(2 * EX.interest)} = **${r(suspenseLeft)}** on the debit side. It has not closed, so an error in a single account is still hidden. As the balance is a debit, some account still lacks a **debit** of ${r(suspenseLeft)}, or has a credit too many.`,
      '',
      `**Profit:** ${n(EX.draft)} + ${n(EX.castShort)} + ${n(EX.van)} − ${n(vanDepreciation)} − ${n(2 * EX.interest)} = **${r(correctProfit)}**.`,
    ].join('\n'),
    table: {
      caption: 'Corrections (₹)',
      head: ['Error', 'Debit', 'Credit', 'Net profit'],
      rows: [
        ['(a)', `Imran ${n(supplierFix)}`, `Suspense ${n(supplierFix)}`, '—'],
        ['(b)', `Suspense ${n(EX.castShort)}`, `Sales ${n(EX.castShort)}`, `+ ${n(EX.castShort)}`],
        ['(c)', `Vans ${n(EX.van)}`, `Purchases ${n(EX.van)}`, `+ ${n(EX.van)}`],
        ['(c)', `Depreciation ${n(vanDepreciation)}`, `Vans ${n(vanDepreciation)}`, `− ${n(vanDepreciation)}`],
        ['(d)', `Discount Allowed ${n(EX.interest)}, Discount Received ${n(EX.interest)}`, `Suspense ${n(2 * EX.interest)}`, `− ${n(2 * EX.interest)}`],
      ],
    },
  },
  {
    type: 'steps',
    title: 'Finding the effect on profit',
    steps: [
      { title: 'Keep the nominal accounts only', md: 'A debit to an income or expense account lowers the profit; a credit raises it. Entries between customers, suppliers, assets and suspense change nothing.' },
      { title: 'Gross or net?', md: 'Sales, purchases, returns, wages and carriage inwards reach **gross** profit. Discounts, rent, interest and a loss on a machine reach only **net** profit.' },
      { title: 'Look for the second effect', md: 'A machine taken out of Purchases must be depreciated. Repairs taken out of Machinery have been depreciated by mistake: take that back.' },
      { title: 'Then commission', md: 'If a manager gets 10% of net profit **after** the commission, only 100/110 of a correction stays with the owner.' },
      { title: 'Mind the owner', md: 'Goods taken home raise the profit once they leave Purchases, but they are drawings. The closing capital does not change.' },
    ],
  },
  {
    type: 'text',
    md: [
      '**When the year is closed**',
      'Sales, Wages and Rent of last year no longer exist. The **Profit and Loss Adjustment Account** stands in for all of them. Its balance goes to capital, as last year’s profit did. A credit balance means that last year’s profit was too low.',
      '',
      '- Personal and real accounts are corrected by name, since they were carried forward.',
      '- Suspense was carried forward too, and takes the other half of one-sided errors.',
      '- **Closing stock** of last year is the opening stock now. If it was ₹ 6,000 too high, last year’s profit was ₹ 6,000 too high. Left alone, this year’s profit would be ₹ 6,000 too low.',
      '- Repairs put into Machinery two years ago have been charged in part, as depreciation. Only what is **still in the asset account** goes to the adjustment account.',
      '',
      '**Companies.** AS 5 calls an income or expense that arises now from an error or omission in earlier accounts a **prior period item**. It enters the current statement of profit and loss, with its nature and amount shown separately. A better estimate, such as a new life for a machine, is not an error. Under Ind AS 8 a material error is corrected by **restating** the earlier figures.',
    ].join('\n'),
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'why',
    md: [
      '**Why not simply write off a small balance in suspense?**',
      `Because a small balance can hide large errors. A gap of ₹ 100 may be the net of a missing debit of ₹ 50,000 and a missing credit of ₹ 49,900. Both customers and profit would be wrong by large sums while the difference looks harmless. That is why a balance is carried to the balance sheet and the search goes on.`,
      '',
      'The size of a difference still helps. Half of it may be a posting on the wrong side. If it can be divided by 9, two figures may have changed places, as in ₹ 540 written for ₹ 450.',
    ].join('\n'),
  },
  {
    type: 'text',
    md: [
      '**The balance sheet as a check**',
      'After each correction, assets must still equal liabilities and capital. Unpaid wages: liabilities up, capital down. Depreciation left out: assets down, capital down. A supplier’s invoice that was not entered, though the goods were counted in stock: creditors up, capital down, stock unchanged. If your table of effects does not balance line by line, one half of an entry is missing.',
    ].join('\n'),
  },
];

// ---------------------------------------------------------------- cards

const card = cardMaker(T);

const cards = [
  card('c1', 'Error in one account, found before the trial balance', 'Post the correction in that account with a note. No journal entry and no suspense.', 'Purchases book overcast by ₹ 900: credit Purchases with ₹ 900.', 'Opening a Suspense Account before a trial balance exists.'),
  card('c1', 'Error in one account, found after the trial balance', 'A journal entry between that account and the Suspense Account.', 'Sales returns of ₹ 1,200 not posted: Sales Returns Dr. To Suspense.', 'Using suspense for errors that touch two accounts.'),
  card('c1', 'Which errors leave the trial balance in agreement?', 'Omission of a whole transaction, a wrong amount in a day book, a wrong account, a wrong principle, a double entry of the same invoice, and errors that cancel.', 'A machine in the purchases book.', 'Trusting the books because the totals agree.'),
  card('c2', 'Method for any correction', 'Entry that should have been made, less the entry that was made, account by account.', 'Sale of ₹ 4,500 entered as a purchase of ₹ 5,400: customer Dr. ₹ 9,900.', 'Passing the right entry without cancelling the wrong one.'),
  card('c2', 'Posting on the wrong side', 'Correct it with both amounts together: cancel what is there and add what is missing.', 'Receipt of ₹ 700 debited as ₹ 70: credit ₹ 770.', 'Correcting with the difference of ₹ 630.'),
  card('c2', 'Old machine sold and entered in the sales book', 'Take the sale price out of Sales, the book value out of Machinery, and record the profit or loss on the sale.', 'Book value ₹ 20,000, sold for ₹ 18,000: loss ₹ 2,000.', 'Crediting Machinery with the sale price.'),
  card('c3', 'On which side does suspense open?', 'On the side of the trial balance that is short.', 'Debits ₹ 4,00,000, credits ₹ 4,03,000: suspense has a debit balance of ₹ 3,000.', 'Putting it on the higher side.'),
  card('c3', 'A debit balance remains in suspense', 'Some account still lacks a debit, or holds a credit too many.', '₹ 4,100 left: perhaps an expense of ₹ 4,100 not posted.', 'Writing the balance off to profit.'),
  card('c3', 'Clues in the size of a difference', 'Half of it: a posting on the wrong side. Divisible by 9: two figures exchanged. The amount itself: a posting or balance left out.', 'Difference ₹ 360: ₹ 180 on the wrong side, or ₹ 840 written for ₹ 480.', 'Checking every voucher again from the first day.'),
  card('c4', 'Which corrections change net profit?', 'Those that debit or credit an income or expense account. Debits lower the profit and credits raise it.', 'Furniture out of Purchases: profit rises.', 'Counting corrections between two customers.'),
  card('c4', 'Asset debited to Purchases', 'Profit rises by the cost of the asset and falls by its depreciation for the time in use.', 'Van ₹ 60,000, six months at 20%: + ₹ 60,000 and − ₹ 6,000.', 'Forgetting the depreciation.'),
  card('c4', 'Commission on net profit after commission', 'A correction before commission leaves 100/(100 + rate) of its amount in the net profit.', 'Correction ₹ 11,000 at 10%: ₹ 10,000 stays.', 'Adding the whole correction to the profit.'),
  card('c5', 'Profit and Loss Adjustment Account', 'It takes the place of every nominal account of a closed year. Its balance goes to capital.', 'Salaries of March left out: P&L Adjustment Dr. To Outstanding Salaries.', 'Debiting the Salaries Account of the new year.'),
  card('c5', 'Closing stock of last year was too high', 'Last year’s profit was too high. If it is not corrected, this year’s profit is too low by the same amount.', 'Overcast by ₹ 6,000: P&L Adjustment Dr. To Stock.', 'Thinking that both years are too high.'),
  card('c5', 'Prior period item under AS 5', 'Income or expense that arises now because of an error or omission in earlier accounts. It enters current profit and is disclosed separately.', 'Wages of last year that were not recorded.', 'Treating a new estimate as a prior period item.'),
  card('c6', 'Goods in stock, but the invoice was not entered', 'Creditors are too low, and profit and capital too high. The stock is right.', 'Goods of ₹ 8,000 received in March.', 'Reducing the stock.'),
  card('c6', 'Private expense of the owner charged to the firm', 'Profit is too low and drawings are too low by the same amount. The closing capital is right.', 'Life insurance premium of ₹ 5,000 in Insurance.', 'Raising the capital by the correction of profit.'),
];

// ---------------------------------------------------------------- hand-written questions

const written: WrittenQuestion[] = [
  {
    conceptId: 'c3',
    difficulty: 'medium',
    text: 'After the known errors are corrected, suspense has a **credit** balance of ₹ 2,700. The clerk remembers one careless moment with the total of ₹ 14,100 of the discount column on the credit side of the cash book. What did the clerk most likely do?',
    hints: ['Discount received should be a credit. Which posting leaves the credits short by ₹ 2,700?'],
    working: 'A credit balance in suspense means that the credits posted are short by ₹ 2,700. Discount Received should have ₹ 14,100. It was credited with ₹ 14,100 − ₹ 2,700 = ₹ 11,400.',
    explanation: 'Two figures changed places: ₹ 11,400 was posted for ₹ 14,100. The difference can be divided by 9.',
    choices: [
      ['Posted ₹ 16,800 to the credit of Discount Received', 'Moved the amount the wrong way.', 'The credits would then be too high, and suspense would have a debit balance.', 'key'],
      ['Posted ₹ 14,100 to the debit of Discount Received', 'Chose the wrong side for the posting.', 'The gap would then be twice the amount, ₹ 28,200.'],
      ['Did not post the total at all', 'Took the gap for a missing posting.', 'The gap would then be ₹ 14,100.'],
      'Posted ₹ 11,400 to the credit of Discount Received',
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'complex',
    text: 'Goods costing ₹ 12,000 were sent to a customer on approval in March 2026 and entered as a sale of ₹ 15,000. On 31 March the customer had not decided. What happens to the net profit when this is put right?',
    conventions: ['The goods were not counted in closing stock. Stock is valued at cost.'],
    hints: ['No sale has taken place yet. Where are the goods?'],
    working: 'Sales falls by ₹ 15,000. The goods still belong to the firm, so closing stock rises by ₹ 12,000. Net effect: −₹ 15,000 + ₹ 12,000 = −₹ 3,000.',
    explanation: 'The profit falls by ₹ 3,000, the profit element that was taken too early.',
    choices: [
      ['It falls by ₹ 15,000', 'Forgot the goods.', 'The goods with the customer are stock of the firm at cost.', 'key'],
      'It falls by ₹ 3,000',
      ['It falls by ₹ 12,000', 'Took the cost for the effect.', 'Sales goes down by ₹ 15,000 and stock goes up by ₹ 12,000.'],
      ['It does not change', 'Thought that sale and stock cancel.', 'They differ by the profit on the goods.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'medium',
    text: 'A company that follows AS 5 finds in 2026-27 that electricity of ₹ 3,00,000 for March 2026 was never recorded. It also decides, after a survey, that a machine will last 4 more years and not 6. How are the two shown?',
    hints: ['Which of the two was a mistake when the accounts of 2025-26 were prepared?'],
    working: 'The bill was left out by mistake: a prior period item. The life was a fair estimate at the time, and new information has changed it.',
    explanation: 'The electricity is disclosed separately as a prior period item. The new life changes depreciation from now on.',
    choices: [
      ['Both are prior period items', 'Took every link with the past for an error.', 'Revising an estimate does not mean that the old accounts were wrong.', 'key'],
      ['Both are changes in estimates', 'Took the omission for an estimate.', 'A bill that was left out is a plain omission.'],
      'Only the electricity is a prior period item',
      ['Only the new life is a prior period item', 'Exchanged the two.', 'The survey brought new information; the bill was simply forgotten.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'complex',
    text: 'A trial balance agreed. Later these are found: a van repair of ₹ 6,000 debited to Vans, and a loan of ₹ 10,000 from a friend of the owner credited to Sales. By how much is the capital in the balance sheet wrong?',
    conventions: ['Depreciation is left out of account.'],
    hints: ['Both mistakes move the profit in the same direction.'],
    working: 'The repair is missing among the expenses: profit too high by ₹ 6,000. The loan is no income: profit too high by ₹ 10,000. Together ₹ 16,000.',
    explanation: 'The capital is ₹ 16,000 too high. Vans are ₹ 6,000 too high and liabilities ₹ 10,000 too low.',
    choices: [
      ['It is ₹ 4,000 too high', 'Set one mistake against the other.', 'Both make the profit too high.', 'key'],
      'It is ₹ 16,000 too high',
      ['It is ₹ 10,000 too high', 'Overlooked the repair.', 'An expense placed among the assets makes the profit too high as well.'],
      ['It is right, as the trial balance agreed', 'Took agreement for proof.', 'Both mistakes have a debit and a credit of the same amount.'],
    ],
  },
  {
    conceptId: 'c2',
    difficulty: 'easy',
    text: 'Goods of ₹ 3,600 bought from Preeti were recorded with a **debit** of ₹ 6,300 in the account of Preeti. Purchases was debited correctly. What puts the account of Preeti right?',
    hints: ['A purchase on credit makes the supplier a creditor.'],
    working: 'The debit of ₹ 6,300 is cancelled with a credit, and the credit of ₹ 3,600 is made: ₹ 9,900.',
    explanation: 'Credit Preeti with ₹ 9,900. Suspense takes the debit.',
    choices: [
      ['A credit of ₹ 2,700', 'Took the difference of the two amounts.', 'The posting stands on the wrong side, so the amounts add up.', 'key'],
      ['A debit of ₹ 2,700', 'Took the difference, on the wrong side.', 'Preeti has a debit too many already.'],
      ['A credit of ₹ 6,300', 'Cancelled the wrong debit only.', 'The purchase itself still has to be credited.'],
      'A credit of ₹ 9,900',
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

// ---------------------------------------------------------------- ladder

const ladder = [
  lessonLevel(T, 1, 'Lesson: one method for every error'),
  cardsLevel(T, 2, 'Cards: stages, suspense and profit'),
  questionLevel(T, 3, 'recognition', 'Which kind of error is it?', 10, 0.8, {
    templateIds: ['A32.how-it-is-put-right', 'A32.true-what-agreement-shows', 'A32.true-suspense', 'A32.match-error-and-correction', 'A32.tf-one-account-or-two'],
    handwrittenIds: hwIds(T, 5),
  }),
  questionLevel(T, 4, 'practice', 'First corrections', 10, 0.7, { kinds: ['mcq'], difficulty: ['easy'] }),
  questionLevel(T, 5, 'guided', 'Entries step by step', 8, 0.7, {
    templateIds: ['A32.wrong-side-and-wrong-amount', 'A32.entry-for-a-compound-error', 'A32.profit-after-one-double-error', 'A32.correct-debtors'],
  }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Clues, stock and depreciation', 10, 0.7, {
    templateIds: ['A32.clue-in-the-difference', 'A32.which-profit-changes', 'A32.machine-in-the-wrong-account', 'A32.stock-wrong-in-two-years'],
    handwrittenIds: hwIds(T, 1),
  }),
  questionLevel(T, 7, 'medium', 'Closed years and the balance sheet', 10, 0.7, {
    templateIds: ['A32.true-found-next-year', 'A32.stock-wrong-in-two-years', 'A32.balance-sheet-items-that-are-wrong', 'A32.correct-debtors'],
    handwrittenIds: hwIds(T, 3),
  }),
  questionLevel(T, 8, 'complex', 'Harder questions', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 2, 4) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 180 }),
];

const glossary = [
  { term: 'Rectifying entry', definition: 'The entry that turns what was posted into what should have been posted.' },
  { term: 'One-sided error', definition: 'An error in a single account. It makes the two totals of the trial balance differ.' },
  { term: 'Two-sided error', definition: 'An error with equal debits and credits. The trial balance agrees in spite of it.' },
  { term: 'Suspense Account', definition: 'An account that holds the difference in a trial balance until its causes are found.' },
  { term: 'Profit and Loss Adjustment Account', definition: 'The account that collects corrections of the profit of a closed year and passes them to capital.' },
  { term: 'Error of principle', definition: 'An entry in the wrong class of account, such as an asset recorded as an expense.' },
  { term: 'Compensating errors', definition: 'Two or more errors whose effects on the trial balance cancel.' },
  { term: 'Transposition', definition: 'Two figures of an amount written in the wrong order, such as ₹ 540 for ₹ 450.' },
  { term: 'Prior period item', definition: 'In AS 5, income or expense that arises now from an error or omission in earlier accounts.' },
  { term: 'Restatement', definition: 'Showing earlier figures as if the error had not been made, as Ind AS 8 asks.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P06',
    unitId: 'P06-M1',
    unitTitle: 'Accounting fundamentals',
    title: 'Rectification of errors: suspense account and effect on profit',
    summary:
      'Errors found before the trial balance, after it and in a later year; compound errors in several accounts; a Suspense Account that does not close and the clue it gives; the effect on gross profit, net profit, depreciation and commission; the Profit and Loss Adjustment Account and prior period items; and the effect on the balance sheet.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
