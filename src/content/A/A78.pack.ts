/**
 * A78 Final accounts of a banking company: the topic pack. The books of a bank, Forms A and B with their eighteen schedules,
 * rebate on bills discounted, provisions and appropriations, and items that stay outside the Balance Sheet.
 */
import { discountEarned, rebateOnBill } from '@/engine/accounting/bankAccounts';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';

const T = 'A78';

const concepts: Concept[] = [
  { id: 'c1', title: 'Books and forms of a bank', oneLiner: 'Ledgers posted from slips. Form A for the Balance Sheet, Form B for profit.', links: ['c2', 'c6'] },
  { id: 'c2', title: 'Interest earned and other income', oneLiner: 'Schedule 13 is the price of money. Schedule 14 is income from services and dealings.', links: ['c1', 'c3', 'c4'] },
  { id: 'c3', title: 'Rebate on bills discounted', oneLiner: 'Discount for days after the year end is carried to the next year.', links: ['c2', 'c6'] },
  { id: 'c4', title: 'Expenses, provisions and net profit', oneLiner: 'Schedules 15 and 16, then provisions for bad loans, on standard advances and for tax.', links: ['c2', 'c5'] },
  { id: 'c5', title: 'What happens to the profit', oneLiner: 'A quarter to Statutory Reserve, then other reserves and dividend. The rest is carried on.', links: ['c4', 'c6'] },
  { id: 'c6', title: 'Capital, deposits and other liabilities', oneLiner: 'Schedules 1 to 5. A matured deposit is a demand deposit.', links: ['c5', 'c7'] },
  { id: 'c7', title: 'Cash, investments and advances', oneLiner: 'Schedules 6 to 11, with cash first. Advances stand after provisions for bad loans.', links: ['c6', 'c8'] },
  { id: 'c8', title: 'Outside the Balance Sheet', oneLiner: 'Guarantees and acceptances in Schedule 12. Bills for collection stated apart.', links: ['c7'] },
];

// ---------------------------------------------------------------- the worked example

/** Meghdoot Bank, in lakhs of rupees. */
export const M = { interest: 5200, discount: 300, opening: 24, closing: 34, invest: 710, commission: 240, loss: 10, deposits: 3100, borrowings: 130, running: 1400, bad: 160, std: 40, forward: 150, dividend: 90 } as const;
export const earned = discountEarned(M.opening, M.discount, M.closing);
export const s13 = M.interest + earned + M.invest;
export const s14 = M.commission - M.loss;
export const s15 = M.deposits + M.borrowings;
export const beforeTax = s13 + s14 - s15 - M.running - M.bad - M.std;
export const tax = beforeTax / 4;
export const net = beforeTax - tax;
export const statutory = net / 4;
export const carried = net + M.forward - statutory - M.dividend;
/** A bill of ₹ 7,30,000 at 9%, due 40 days after the year end. */
export const bill = rebateOnBill(730_000, 9, 40);

const n = (x: number) => x.toLocaleString('en-IN');
const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c3',
    difficulty: 'medium',
    text: 'Suppose Meghdoot Bank had forgotten the closing rebate. By how much would its net profit after tax be too high?',
    hints: ['Tax is 25% of the profit.'],
    working: '₹ 34 lakh too much before tax, less 25% = ₹ 25.5 lakh.',
    explanation: 'Income is ₹ 34 lakh too high, tax ₹ 8.5 lakh too high.',
    choices: [
      ['₹ 34 lakh', 'Forgot the tax.', 'The higher profit would bear a higher tax.', 'key'],
      '₹ 25.5 lakh',
      ['₹ 10 lakh', 'Took the difference of the two rebates.', 'The opening rebate is entered in any case.'],
      ['₹ 7.5 lakh', 'Took the difference of the rebates after tax.', 'Only the closing rebate was forgotten.'],
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'easy',
    text: 'Which of these two sums is deducted from advances in Schedule 9: provisions of ₹ 160 lakh for bad loans, or provisions of ₹ 40 lakh on standard advances?',
    hints: ['One of them belongs to loans that are known to be weak.'],
    working: 'Provisions for non-performing advances come off. The general provision stands in Schedule 5.',
    explanation: 'The general provision is not tied to a loan, so it is shown as a liability.',
    choices: [
      ['Both of them', 'Treated both kinds alike.', 'The provision on standard advances is a liability in Schedule 5.', 'key'],
      ['Only the ₹ 40 lakh', 'Exchanged the two.', 'It is the general one that is not deducted.'],
      ['Neither of them', 'Showed gross advances.', 'Schedule 9 is after provisions for bad loans.'],
      'Only the ₹ 160 lakh',
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**A bank trades in money**',
      'A bank takes deposits and lends them on. Its largest liability is the money of its customers, and its largest asset the loans it has given. So its accounts look different from those of a factory. There are no inventories and no gross profit, and cash comes first in the list of assets.',
      '',
      '**Books**',
      'Most banks keep their books by computer. The older rules are still visible in them. Ledgers are posted from **slips**: pay-in slips, cheques and withdrawal forms. This is the slip system. Personal ledgers hold the accounts of customers, and the general ledger holds control accounts with their totals. The books are balanced every day.',
      '',
      '**Forms**',
      'Section 29 of the Banking Regulation Act, 1949 asks for a Balance Sheet in **Form A** and a Profit and Loss Account in **Form B** of its Third Schedule. The details stand in schedules. Numbers 17 and 18 hold the accounting policies and the notes.',
    ].join('\n'),
  },
  {
    type: 'table',
    table: {
      caption: 'The schedules',
      head: ['Balance Sheet: liabilities', 'Balance Sheet: assets', 'Profit and Loss Account'],
      rows: [
        ['1 Capital', '6 Cash and Balances with the Reserve Bank', '13 Interest Earned'],
        ['2 Reserves and Surplus', '7 Balances with Banks and Money at Call and Short Notice', '14 Other Income'],
        ['3 Deposits', '8 Investments', '15 Interest Expended'],
        ['4 Borrowings', '9 Advances', '16 Operating Expenses'],
        ['5 Other Liabilities and Provisions', '10 Fixed Assets', '—'],
        ['12 Contingent Liabilities (outside the total)', '11 Other Assets', '—'],
      ],
    },
  },
  {
    type: 'text',
    md: [
      '**Form B in four parts**',
      '- **Income.** Interest Earned is the price of money: interest and discount on advances, income on investments, interest on balances with other banks. Other Income is the rest: commission, locker rent, profit on sale of investments and on exchange, dividends from subsidiaries. A loss on such a sale is deducted there.',
      '- **Expenditure.** Interest Expended, Operating Expenses, and Provisions and Contingencies. The last line holds the provisions for bad loans, on standard advances and for tax. Tax has no line of its own.',
      '- **Profit.** Net profit of the year and the balance brought forward.',
      '- **Appropriations.** Reserves, dividends paid, and the balance carried to the Balance Sheet.',
      '',
      '**Statutory Reserve.** Section 17 of the Act asks for at least 20% of the profit of the year. The Reserve Bank directs commercial banks to transfer at least **25% of the net profit**. The balance brought forward does not count.',
      '',
      '**Limits on dividends and loans.** A bank may pay a dividend only after all **capitalised expenses**, such as preliminary expenses and share issue costs, have been written off (section 15). It may not lend against its **own shares**, nor lend to its **directors** or to firms and companies in which they have an interest, with a few exceptions (section 20). The Reserve Bank adds rules of its own on both.',
      '',
      '**Rebate on bills discounted**',
      'When a bank discounts a bill, it keeps the discount for the whole term at once. If the bill is still open at the year end, a part of the discount is for days in the next year. That part is the **rebate**.',
      '',
      '**Rebate = amount × rate × days after the year end ÷ 365**',
      '',
      `A bill of ₹ 7,30,000 discounted at 9% falls due 40 days after 31 March. Rebate: 7,30,000 × 9% × 40 ÷ 365 = ₹ ${n(bill)}. If a question gives the date of drawing and the term, find the due date first and add three days of grace.`,
      '',
      '**Discount earned = discount received + opening rebate − closing rebate**',
    ].join('\n'),
  },
  {
    type: 'example',
    title: 'Worked example: Form B of Meghdoot Bank',
    md: [
      `All figures are in ₹ lakh. Interest on loans was 5,200 and on investments 710. Discount received was 300, with rebates of 24 at the start and 34 at the end. Commission was 240, and a loss of 10 was made on a building. Interest paid was 3,100 on deposits and 130 on borrowings. Running costs were 1,400. Provisions needed: bad loans 160, standard advances 40, tax 25%. Profit brought forward was 150, and an interim dividend of 90 was paid.`,
      '',
      `Discount earned: 300 + 24 − 34 = ${earned}. Schedule 13: 5,200 + ${earned} + 710 = ${n(s13)}.`,
      `Profit before tax: ${n(s13 + s14)} − ${n(s15)} − 1,400 − 160 − 40 = ${n(beforeTax)}. Tax: ${n(tax)}. Provisions and Contingencies: 160 + 40 + ${n(tax)} = ${n(200 + tax)}.`,
    ].join('\n'),
    table: {
      caption: 'Profit and Loss Account, year ended 31 March 2026 (₹ lakh)',
      head: ['Particulars', 'Schedule', 'Amount'],
      rows: [
        ['Interest Earned', '13', n(s13)],
        ['Other Income: 240 − 10', '14', n(s14)],
        ['**Total income**', '—', `**${n(s13 + s14)}**`],
        ['Interest Expended', '15', n(s15)],
        ['Operating Expenses', '16', n(M.running)],
        ['Provisions and Contingencies', '—', n(200 + tax)],
        ['**Net profit for the year**', '—', `**${n(net)}**`],
        ['Profit brought forward', '—', n(M.forward)],
        ['Transfer to Statutory Reserve, 25% of the net profit', '—', `(${n(statutory)})`],
        ['Interim dividend', '—', `(${n(M.dividend)})`],
        ['**Balance carried to the Balance Sheet**', '—', `**${n(carried)}**`],
      ],
    },
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'text',
    md: [
      '**Form A: points that are often missed**',
      '- **Deposits** have three groups: demand, savings and term. A fixed deposit that has matured is payable on demand and moves to the first group.',
      '- **Schedule 5** holds bills payable, interest accrued but not due on deposits, the rebate on bills discounted, unclaimed dividends and the provisions on standard advances.',
      '- **Schedule 6** is cash and the account with the Reserve Bank. **Schedule 7** is balances with other banks and money lent to them for up to 14 days.',
      '- **Schedule 9** gives advances after provisions for bad loans. It shows the same total three times: by kind, by security and by sector.',
      '- **Schedule 11** holds property taken over for a bad debt. It is not a fixed asset, as the bank means to sell it.',
      '',
      '**Outside the total**',
      'If a bank accepts a bill or gives a guarantee, it has to pay only if its customer does not. Such promises are listed in **Schedule 12**. **Bills for collection** belong to customers, and their total is stated apart. Once the bank has to pay for a customer, the promise ends and an advance begins.',
    ].join('\n'),
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'why',
    md: [
      '**Why does a bank have forms of its own?**',
      'A depositor cannot inspect the loans of a bank. The published accounts are the only view from outside. If each bank chose its own headings, nobody could compare them. With fixed schedules a reader finds in a minute how much of the advances is unsecured, how much has been provided for, and how much the bank has promised to pay for others.',
      'It also explains the Statutory Reserve. A part of the profit has to stay in the bank in every good year, as a cushion for the depositors in a bad one.',
    ].join('\n'),
  },
];

// ---------------------------------------------------------------- cards

const card = cardMaker(T);

const cards = [
  card('c1', 'Slip system', 'Ledgers are posted straight from slips such as pay-in slips, cheques and withdrawal forms.', 'A pay-in slip is the voucher for a credit to the customer.', 'Copying the slips into a day book first.'),
  card('c1', 'Form A and Form B', 'Forms of the Third Schedule to the Banking Regulation Act for the Balance Sheet and the Profit and Loss Account.', 'Form A lists cash first.', 'Using Schedule III to the Companies Act.'),
  card('c2', 'Schedule 13', 'Interest Earned: interest and discount on advances, income on investments, interest on balances with other banks.', 'Discount on bills.', 'Adding commission.'),
  card('c2', 'Schedule 14', 'Other Income: commission, locker rent, profit less loss on investments, buildings and exchange.', 'A loss on a building is deducted here.', 'Showing the loss as an operating expense.'),
  card('c3', 'Rebate on bills discounted', 'Discount for the days after the year end on bills that are open. A liability in Schedule 5.', '₹ 7,30,000 at 9% for 40 days: ₹ 7,200.', 'Counting the days that have passed.'),
  card('c3', 'Discount earned', 'Discount received + opening rebate − closing rebate.', '300 + 24 − 34 = 290.', 'Adding the closing rebate.'),
  card('c3', 'Due date of a bill', 'Date of drawing + term in months + three days of grace.', '5 January, 5 months: 8 June.', 'Forgetting the days of grace.'),
  card('c4', 'Schedule 16', 'Operating Expenses: staff, rent, printing, fees, depreciation, insurance.', 'Premium to insure deposits.', 'Adding provisions for bad loans.'),
  card('c4', 'Provisions and Contingencies', 'Provisions for bad loans, on standard advances and for tax.', '160 + 40 + tax 400.', 'Looking for a separate line for tax.'),
  card('c5', 'Statutory Reserve', 'At least 25% of the net profit of the year for commercial banks. The Act alone says 20%.', 'Net profit 800: transfer 200.', 'Adding the profit brought forward.'),
  card('c5', 'Dividend of a bank', 'Allowed only after all capitalised expenses have been written off. Section 15 of the Banking Regulation Act.', 'Share issue costs still in the books: no dividend.', 'Looking at the profit of the year alone.'),
  card('c1', 'Loans that a bank may not give', 'Loans against its own shares, and loans to its directors or to businesses in which they have an interest. Section 20.', 'A firm in which a director is a partner.', 'Thinking that good security makes such a loan possible.'),
  card('c5', 'Appropriations in Form B', 'Reserves, dividends and the balance carried on, below the net profit.', 'Interim dividend paid.', 'Deducting tax here.'),
  card('c6', 'Three groups of deposits', 'Demand deposits, savings bank deposits and term deposits.', 'Matured fixed deposit: demand.', 'Leaving a matured deposit among term deposits.'),
  card('c6', 'Schedule 5', 'Bills payable, interest accrued, rebate, unclaimed dividends, provisions on standard advances.', 'Drafts issued and not yet presented.', 'Adding interest accrued and not due to deposits.'),
  card('c7', 'Schedules 6 and 7', '6: cash and the Reserve Bank. 7: other banks, and money lent for up to 14 days.', 'Seven days’ loan to a bank: Schedule 7.', 'Putting the Reserve Bank in Schedule 7.'),
  card('c7', 'Advances in Schedule 9', 'Bills, cash credits and term loans after provisions for bad loans.', '1,000 − 60 = 940.', 'Deducting provisions on standard advances.'),
  card('c7', 'Property taken over for a debt', 'A non-banking asset under Other Assets in Schedule 11.', 'Shop of a borrower who could not pay.', 'Adding it to premises.'),
  card('c8', 'Contingent liabilities', 'Schedule 12: disputed claims, guarantees, acceptances, uncalled money on shares held, forward contracts.', 'Guarantee for a customer.', 'Adding bills for collection.'),
  card('c8', 'Bills for collection', 'Bills of customers that the bank only collects. Their total is stated below the Balance Sheet.', 'Credited to the customer after payment.', 'Showing them as bills discounted.'),
];

// ---------------------------------------------------------------- hand-written questions

const written: WrittenQuestion[] = [
  {
    conceptId: 'c2',
    difficulty: 'easy',
    text: 'A bank sold investments at a net loss of ₹ 9 lakh. It earned commission of ₹ 65 lakh. What is its Other Income, if there is nothing else?',
    hints: ['A net loss on investments has no line among the expenses.'],
    working: '65 − 9 = ₹ 56 lakh.',
    explanation: 'Schedule 14 shows the profit on sale of investments less the loss, even if the result is negative.',
    choices: [
      ['₹ 65 lakh', 'Took the loss for an operating expense.', 'Schedule 14 has the line for it.', 'key'],
      ['₹ 74 lakh', 'Added the loss.', 'It lowers income.'],
      ['Nil, as commission is interest', 'Put commission in Schedule 13.', 'Commission is paid for a service, not for money.'],
      '₹ 56 lakh',
    ],
  },
  {
    conceptId: 'c3',
    difficulty: 'medium',
    text: 'A bill of ₹ 3,65,000 was drawn on 10 February 2026 for three months and discounted at 10%. What rebate is needed on 31 March 2026?',
    conventions: ['Allow three days of grace. Take a year of 365 days.'],
    hints: ['The due date is in May.'],
    working: 'Due on 13 May: April 30 + May 13 = 43 days. 3,65,000 × 10% × 43 ÷ 365 = ₹ 4,300.',
    explanation: 'Each day costs ₹ 100 in discount, and 43 days are still to come.',
    choices: [
      ['₹ 4,000', 'Left out the days of grace.', 'The bill falls due on 13 May, not on 10 May.', 'key'],
      '₹ 4,300',
      ['₹ 4,900', 'Counted the days from 10 February to 31 March.', 'Discount for those 49 days has been earned.'],
      ['₹ 9,200', 'Took the whole term.', 'The bank had the bill for a part of the term this year.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'medium',
    text: 'Profit after the provisions for loans is ₹ 1,600 lakh. Tax is 25% of it. A commercial bank transfers the least amount that the Reserve Bank allows to Statutory Reserve. How much is it?',
    hints: ['Tax comes first.'],
    working: 'Net profit: 1,600 − 400 = 1,200. Transfer: 25% = ₹ 300 lakh.',
    explanation: 'The transfer is worked on net profit, so after tax.',
    choices: [
      ['₹ 400 lakh', 'Worked it on the profit before tax.', 'Tax is a charge, so it is deducted first.', 'key'],
      ['₹ 240 lakh', 'Used 20%.', 'That is the least in the Act. The Reserve Bank asks for 25%.'],
      '₹ 300 lakh',
      ['₹ 320 lakh', 'Used 20% of the profit before tax.', 'Both the rate and the base are wrong.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'medium',
    text: 'On 31 March 2026 a bank has fixed deposits of ₹ 900 lakh, of which ₹ 40 lakh have matured. Interest accrued on the others and not yet due is ₹ 25 lakh. What stands under Term Deposits in Schedule 3?',
    hints: ['Two sums have to go elsewhere.'],
    working: '900 − 40 = ₹ 860 lakh. The interest of ₹ 25 lakh stands in Schedule 5.',
    explanation: 'Matured deposits are demand deposits, and interest not yet due is a liability of its own.',
    choices: [
      ['₹ 900 lakh', 'Left the matured deposits in.', 'They can be claimed any day.', 'key'],
      ['₹ 885 lakh', 'Added the interest.', 'Interest accrued and not due belongs to Schedule 5.'],
      ['₹ 925 lakh', 'Made both slips.', 'Matured deposits go out, and interest does not come in.'],
      '₹ 860 lakh',
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'complex',
    text: 'The books of a bank show provisions for bad loans of ₹ 90 lakh from last year. The bank writes off ₹ 35 lakh of loans against them and now needs ₹ 130 lakh. Profit before this provision and tax is ₹ 875 lakh, and tax is 25% of the profit after it. What is the net profit?',
    hints: ['How much is charged this year?'],
    working: 'Charge: 130 − (90 − 35) = 75. Profit before tax: 875 − 75 = 800. Net profit: 800 × 75% = ₹ 600 lakh.',
    explanation: 'Only the missing part of the provision is charged. The write-off has used up a part of the old one.',
    choices: [
      ['₹ 626.25 lakh', 'Charged 130 − 90 = 40 only.', 'The write-off took ₹ 35 lakh of the old provision.', 'key'],
      ['₹ 558.75 lakh', 'Charged the whole ₹ 130 lakh.', '₹ 55 lakh of it is there from last year.'],
      '₹ 600 lakh',
      ['₹ 581.25 lakh', 'Worked out tax on the profit before the provision.', 'The question takes tax on the profit after it.'],
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

// ---------------------------------------------------------------- ladder

const ladder = [
  lessonLevel(T, 1, 'Lesson: the accounts of a bank'),
  cardsLevel(T, 2, 'Cards: schedules and rebate'),
  questionLevel(T, 3, 'recognition', 'Find the right schedule', 10, 0.8, { templateIds: ['A78.match-schedule-numbers', 'A78.place-in-the-profit-and-loss-account', 'A78.place-among-the-liabilities', 'A78.tf-the-balance-sheet'], handwrittenIds: hwIds(T, 1) }),
  questionLevel(T, 4, 'practice', 'First figures', 10, 0.7, { templateIds: ['A78.rebate-on-one-bill', 'A78.discount-earned', 'A78.balances-with-banks', 'A78.advances-in-schedule-9', 'A78.transfer-to-statutory-reserve'] }),
  questionLevel(T, 5, 'guided', 'Schedules, step by step', 8, 0.7, { templateIds: ['A78.rebate-from-due-dates', 'A78.interest-earned', 'A78.other-income', 'A78.operating-expenses'] }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Rules and places', 10, 0.7, { templateIds: ['A78.place-among-the-assets', 'A78.true-on-bank-books', 'A78.statements-on-profit-and-reserves', 'A78.true-on-the-balance-sheet'], handwrittenIds: hwIds(T, 3) }),
  questionLevel(T, 7, 'medium', 'Deposits, promises and rebates', 10, 0.7, { templateIds: ['A78.demand-deposits', 'A78.contingent-liabilities', 'A78.acceptances-outstanding', 'A78.rebate-from-due-dates'], handwrittenIds: hwIds(T, 2, 4) }),
  questionLevel(T, 8, 'complex', 'Harder questions', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 5) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 180 }),
];

const glossary = [
  { term: 'Slip system', definition: 'Posting of ledgers straight from slips that customers and staff have filled in, without a book of first entry.' },
  { term: 'Rebate on bills discounted', definition: 'Discount received in advance for the days after the year end on bills that are still open. Also called unexpired discount.' },
  { term: 'Days of grace', definition: 'Three days that are added to the term of a bill to find its due date.' },
  { term: 'Demand deposit', definition: 'A deposit that can be claimed at any time, such as a current account or a fixed deposit that has matured.' },
  { term: 'Term deposit', definition: 'A deposit for a fixed period, also called a fixed deposit.' },
  { term: 'Money at call and short notice', definition: 'Money lent to other banks for a few days, not more than fourteen.' },
  { term: 'Non-banking asset', definition: 'Property that a bank has taken over in settlement of a debt and means to sell.' },
  { term: 'Statutory Reserve', definition: 'Reserve to which a bank has to transfer a part of each year’s net profit.' },
  { term: 'Provisions and Contingencies', definition: 'Line of a bank’s Profit and Loss Account for provisions on loans and for tax.' },
  { term: 'Acceptance for a customer', definition: 'A bill that the bank has promised to pay on behalf of a customer. It has to pay if the customer does not.' },
  { term: 'Bills for collection', definition: 'Bills that customers have left with the bank so that it collects the money for them.' },
  { term: 'Bills payable', definition: 'Demand drafts, pay orders and the like that a bank has issued and that have not yet been presented.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P10',
    unitId: 'P10-M4',
    unitTitle: 'Accounts of banking, electricity and insurance companies',
    title: 'Final accounts of a banking company',
    summary:
      'How a bank keeps its books and publishes its accounts in Forms A and B. Which schedule holds what, how much of the discount on bills is income, what goes into provisions and into Statutory Reserve, and what stays outside the Balance Sheet.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
