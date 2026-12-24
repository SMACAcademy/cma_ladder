/**
 * A74 Balance Sheet under Schedule III, with its notes: the topic pack. The form of Division I, current and non-current, what each head
 * holds, the notes on capital, borrowings and assets, ageing and ratios, and contingent liabilities, commitments and proposed dividends.
 */
import { balanceSheet, loanSplit } from '@/engine/accounting/scheduleThree';
import { formatRupees } from '@/engine/math/money';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';

const T = 'A74';
const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });
const n = (x: number) => formatRupees(x).replace('₹ ', '');

const concepts: Concept[] = [
  { id: 'c1', title: 'The form of the Balance Sheet', oneLiner: 'Equity and liabilities first, then assets, each split into non-current and current.', links: ['c2', 'c3'] },
  { id: 'c2', title: 'Current or non-current', oneLiner: 'The operating cycle or twelve months: either test makes an item current.', links: ['c1', 'c4'] },
  { id: 'c3', title: 'Share capital, reserves and surplus', oneLiner: 'Calls unpaid come off capital. A loss is a minus figure in reserves, never an asset.', links: ['c1', 'c4'] },
  { id: 'c4', title: 'Borrowings and other liabilities', oneLiner: 'Loans are cut at twelve months. The part due sooner is a short-term borrowing.', links: ['c2', 'c3'] },
  { id: 'c5', title: 'The heads of assets', oneLiner: 'An advance follows what it buys: a machine is non-current, and materials are current.', links: ['c2', 'c6'] },
  { id: 'c6', title: 'Ageing, ratios and other information', oneLiner: 'Notes show how late the dues are, and explain ratios that moved by more than 25%.', links: ['c5', 'c4'] },
  { id: 'c7', title: 'Contingencies, commitments, dividends', oneLiner: 'What may have to be paid, or is promised, is told in notes and not added up.', links: ['c4', 'c6'] },
];

// ---------------------------------------------------------------- the worked example, in lakhs of rupees

export const CABLE = {
  shares: 300, general: 80, surplus: 60, debentures: 100, loan: 120, due: 30, credit: 40, small: 12, others: 43, unclaimed: 2, interest: 5, gst: 3, tax: 35, advance: 28,
  plant: 600, dep: 190, shed: 45, software: 12, subsidiary: 60, boiler: 25, deposit: 8, stock: 95, debtors: 78, doubtful: 3, bank: 31, divBank: 2, prepaid: 4, accrued: 5,
};
const X = CABLE;
export const split = loanSplit(X.loan, X.due);
export const sheet = balanceSheet({
  equity: [X.shares, X.general + X.surplus],
  nonCurrentLiabilities: [X.debentures + split.nonCurrent],
  currentLiabilities: [X.credit + split.current, X.small, X.others, X.unclaimed + X.interest + X.gst, X.tax - X.advance],
  nonCurrentAssets: [X.plant - X.dep, X.shed, X.software, X.subsidiary, X.boiler, X.deposit],
  currentAssets: [X.stock, X.debtors - X.doubtful, X.bank + X.divBank, X.prepaid, X.accrued],
});

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c2',
    difficulty: 'easy',
    text: 'A company’s operating cycle is nine months. A customer’s dues will be received in eleven months. A loan to another company will be repaid in eighteen months. Which of the two is a current asset?',
    hints: ['For each one, is at least one of the tests met?'],
    working: 'The customer’s dues come in within twelve months, so they are current. The loan is outside both the cycle and twelve months.',
    explanation: 'Meeting any one test is enough. Dues that come in after the cycle but within twelve months are current.',
    choices: [
      ['Neither, as both come in after the operating cycle', 'Used the operating cycle as the only test.', 'Twelve months is a separate test, and the customer’s dues meet it.', 'key'],
      'The customer’s dues only',
      ['Both, as both will turn into cash', 'Took every sum receivable as current.', 'The time matters, and the loan runs for eighteen months.'],
      ['The loan only', 'Turned the two round.', 'The loan is repaid after more than twelve months.'],
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'medium',
    text: `In the example, suppose that ₹ 45 lakh of the term loan were due within twelve months, and not ₹ ${X.due} lakh. All else is the same. What would change?`,
    hints: ['Does the total owed change, or only its place?'],
    working: 'Short-term borrowings: 40 + 45 = 85. Long-term borrowings: 100 + 75 = 175. The total of the Balance Sheet stays the same.',
    explanation: 'Fifteen lakh move from long-term to short-term borrowings. Current liabilities rise by that sum, and non-current liabilities fall by it.',
    choices: [
      ['Current liabilities and the total both rise by ₹ 15 lakh', 'Added a new liability.', 'The loan is the same. Only the part due soon is larger.', 'key'],
      ['Other current liabilities rise by ₹ 15 lakh', 'Put current maturities under another head.', 'Current maturities of long-term borrowings are shown under short-term borrowings.'],
      ['Nothing, as a term loan is always long-term', 'Classified by the original term.', 'What counts is the time left on the reporting date.'],
      'Current liabilities rise by ₹ 15 lakh and non-current liabilities fall by it',
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**The order of the form**',
      'Part I of Division I gives the Balance Sheet in one column, with the year before beside it. It runs in this order:',
      '- **Shareholders’ funds:** share capital, reserves and surplus, money received against share warrants',
      '- **Share application money pending allotment**, on a line of its own',
      '- **Non-current liabilities:** long-term borrowings, deferred tax liabilities, other long-term liabilities, long-term provisions',
      '- **Current liabilities:** short-term borrowings, trade payables, other current liabilities, short-term provisions',
      '- **Non-current assets:** property, plant and equipment and intangible assets, non-current investments, deferred tax assets, long-term loans and advances, other non-current assets',
      '- **Current assets:** current investments, inventories, trade receivables, cash and cash equivalents, short-term loans and advances, other current assets',
      '',
      '**Current or non-current?**',
      'The **operating cycle** is the time from acquiring materials to collecting cash. If it cannot be identified, it is taken as twelve months. An asset is current if **any one** of these is true:',
      '- it will be realised, sold or used up in the operating cycle,',
      '- it is held for trading,',
      '- it will be realised within twelve months of the reporting date,',
      '- it is cash that the company is free to use.',
      '',
      'A liability is current by the same kinds of test, and also when the company has **no right to put off payment** for twelve months. An overdraft is current for that reason, however long it has been used.',
    ].join('\n'),
  },
  {
    type: 'table',
    table: {
      caption: 'Items that are often put in the wrong place',
      head: ['Item', 'Where it goes in Division I'],
      rows: [
        ['Instalments of a term loan due within twelve months', 'Short-term borrowings, as current maturities'],
        ['Interest accrued on borrowings', 'Other current liabilities'],
        ['Calls received in advance; unclaimed dividend', 'Other current liabilities'],
        ['Calls unpaid', 'Deducted in the note on share capital'],
        ['Forfeited shares: the sum originally paid up', 'Added in the note on share capital'],
        ['Provision for tax', 'Short-term provisions, less advance tax of the same year'],
        ['Advance for a machine or a building', 'Long-term loans and advances, however soon it arrives'],
        ['Security deposit with a landlord or an electricity board', 'Other non-current assets'],
        ['Prepaid expenses; advance to a supplier of materials', 'Short-term loans and advances'],
        ['Interest accrued on investments', 'Other current assets'],
      ],
    },
  },
  {
    type: 'example',
    title: 'Worked example: the Balance Sheet of Devika Cables Ltd',
    md: [
      'These are the balances on 31 March 2027, in lakhs of rupees:',
      `- Equity share capital ${X.shares}, General Reserve ${X.general}, Surplus ${X.surplus}`,
      `- 10% debentures, to be redeemed in 2031: ${X.debentures}. Term loan ${X.loan}, of which ${X.due} is due in 2027-28. Cash credit ${X.credit}`,
      `- Trade payables: ${X.small} to micro and small enterprises, ${X.others} to others`,
      `- Unclaimed dividend ${X.unclaimed}, interest accrued on debentures ${X.interest}, GST payable ${X.gst}`,
      `- Provision for tax ${X.tax}, advance tax ${X.advance}`,
      `- Plant at cost ${X.plant}, accumulated depreciation ${X.dep}, shed under construction ${X.shed}, software ${X.software}`,
      `- Shares of a subsidiary ${X.subsidiary}, advance for a boiler ${X.boiler}, deposit with the electricity board ${X.deposit}`,
      `- Inventories ${X.stock}, trade receivables ${X.debtors}, provision for doubtful debts ${X.doubtful}, bank balance ${X.bank}, bank account for unclaimed dividend ${X.divBank}`,
      `- Prepaid insurance ${X.prepaid}, interest accrued on deposits ${X.accrued}`,
      '',
      `**Workings.** Long-term borrowings: ${X.debentures} + (${X.loan} − ${X.due}) = ${X.debentures + split.nonCurrent}. Short-term borrowings: ${X.credit} + ${X.due} = ${X.credit + split.current}. Tax: ${X.tax} − ${X.advance} = ${X.tax - X.advance}.`,
    ].join('\n'),
    table: {
      caption: 'Balance Sheet of Devika Cables Ltd as at 31 March 2027 (₹ in lakhs)',
      head: ['Particulars', 'Note', '₹'],
      rows: [
        ['**Shareholders’ funds**', '–', '–'],
        ['Share capital', '1', n(X.shares)],
        ['Reserves and surplus', '2', n(X.general + X.surplus)],
        ['**Non-current liabilities**', '–', '–'],
        ['Long-term borrowings', '3', n(X.debentures + split.nonCurrent)],
        ['**Current liabilities**', '–', '–'],
        ['Short-term borrowings', '4', n(X.credit + split.current)],
        ['Trade payables: micro and small enterprises', '5', n(X.small)],
        ['Trade payables: others', '5', n(X.others)],
        ['Other current liabilities', '6', n(X.unclaimed + X.interest + X.gst)],
        ['Short-term provisions', '7', n(X.tax - X.advance)],
        ['**Total equity and liabilities**', '–', `**${n(sheet.liabilities)}**`],
        ['**Non-current assets**', '–', '–'],
        ['Property, plant and equipment', '8', n(X.plant - X.dep)],
        ['Capital work-in-progress', '8', n(X.shed)],
        ['Intangible assets', '8', n(X.software)],
        ['Non-current investments', '9', n(X.subsidiary)],
        ['Long-term loans and advances', '10', n(X.boiler)],
        ['Other non-current assets', '11', n(X.deposit)],
        ['**Current assets**', '–', '–'],
        ['Inventories', '12', n(X.stock)],
        ['Trade receivables', '13', n(X.debtors - X.doubtful)],
        ['Cash and cash equivalents', '14', n(X.bank + X.divBank)],
        ['Short-term loans and advances', '15', n(X.prepaid)],
        ['Other current assets', '16', n(X.accrued)],
        ['**Total assets**', '–', `**${n(sheet.assets)}**`],
      ],
    },
  },
  {
    type: 'why',
    md: 'Why show the current part of a loan among short-term borrowings? A lender or a supplier wants to know how much cash has to go out in the next twelve months. Under a head of its own among other liabilities, debt that is about to fall due would be easy to miss.',
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'text',
    md: [
      '**What the notes must show**',
      '**Share capital:** authorised, issued, subscribed and paid-up shares of each class; a reconciliation of the number of shares; holders of more than 5%; shares held by promoters and the change in the year; calls unpaid; forfeited shares; bonus shares, shares bought back and shares issued for a consideration other than cash in the last five years.',
      '',
      '**Reserves and surplus:** each reserve with its additions and deductions. Under Surplus come the profit, dividends and transfers. An accumulated loss is a **minus figure** here.',
      '',
      '**Borrowings:** secured and unsecured, the security, the terms of repayment and any default.',
      '',
      '**Property, plant and equipment:** gross block, accumulated depreciation and net amount of each class, from opening to closing.',
      '',
      '**Added from April 2021:**',
      '- ageing of trade receivables from the due date: less than 6 months, 6 months to 1 year, 1 to 2 years, 2 to 3 years, and more than 3 years, with disputed and doubtful sums on separate lines,',
      '- ageing of trade payables: less than 1 year, 1 to 2, 2 to 3, and more than 3 years, with micro and small enterprises shown apart,',
      '- ageing of capital work-in-progress,',
      '- eleven ratios, with an explanation of any change of more than 25%,',
      '- how borrowed money was used, title deeds not in the company’s name, dealings with struck-off companies, and more.',
    ].join('\n'),
  },
  {
    type: 'steps',
    title: 'From a list of balances to a Balance Sheet',
    steps: [
      { title: 'Finish the profit', md: 'Make all adjustments, and carry the profit to Surplus. Every adjustment touches a second head: unpaid wages, prepaid insurance, interest accrued.' },
      { title: 'Cut the loans', md: 'Split each long-term loan into what is due within twelve months and the rest.' },
      { title: 'Set off', md: 'Advance tax against the provision of the same year. Accumulated depreciation and doubtful debts against their assets.' },
      { title: 'Sort', md: 'Mark each balance with its head. Look twice at advances, deposits and accrued items.' },
      { title: 'Number the notes', md: 'Follow the order of the statement, put the number beside each head, and carry each note’s total to the face.' },
      { title: 'Agree the totals', md: 'If they differ, look for an adjustment that was made only once.' },
      { title: 'Add what is not in the total', md: 'Below the Balance Sheet give contingent liabilities, commitments and the dividend proposed.' },
    ],
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'text',
    md: [
      '**Not in the total, but in the notes**',
      '- **Contingent liabilities:** claims not acknowledged as debt, guarantees, and other sums such as bills discounted. Payment depends on an uncertain event. Once payment becomes probable and can be estimated, a provision is made.',
      '- **Commitments:** contracts on capital account still to be carried out, uncalled money on partly paid shares held, and other firm promises.',
      '- **Proposed dividend:** given separately, in total and per share. Under AS 4 a dividend declared after the reporting date is not a liability on that date. It is not a contingent liability either.',
      '- **Arrears** of dividend on cumulative preference shares.',
    ].join('\n'),
  },
];

// ---------------------------------------------------------------- cards

const card = cardMaker(T);
const cards = [
  card('c1', 'Order of the Balance Sheet in Division I', 'Shareholders’ funds, share application money, non-current liabilities, current liabilities; then non-current assets and current assets.', 'Share capital is the first line, and other current assets the last.', 'Starting with assets.'),
  card('c1', 'Share application money pending allotment', 'A line of its own, below shareholders’ funds. The part that has to be refunded is another current liability.', '₹ 5 lakh pending, ₹ 1 lakh to be refunded: two places.', 'Adding all of it to share capital.'),
  card('c2', 'When is an asset current?', 'Realised or used in the operating cycle, held for trading, realised within twelve months, or free cash. One test is enough.', 'Dues in 11 months, cycle of 6 months: current.', 'Requiring all the tests together.'),
  card('c2', 'Operating cycle', 'Time from acquiring assets for processing to realising them in cash. Twelve months if it cannot be identified.', 'Buying to finishing 14 months, collecting 2: 16 months.', 'Stopping when the goods are finished.'),
  card('c2', 'Loan repayable on demand', 'Current, as the company has no right to put off payment for twelve months.', 'An overdraft renewed for eight years is still current.', 'Judging by how long it has been used.'),
  card('c3', 'Share capital on the face', 'Called-up capital on subscribed shares − calls unpaid + forfeited shares.', '4,80,000 − 4,800 + 8,000 = 4,83,200.', 'Showing calls unpaid as an asset.'),
  card('c3', 'Accumulated loss', 'A negative figure under Surplus. Reserves and Surplus as a whole may be negative.', 'Reserve 4 lakh, loss 6 lakh: minus 2 lakh.', 'Showing the loss as an asset.'),
  card('c4', 'Current maturities of long-term borrowings', 'Shown separately under short-term borrowings.', 'Loan 120, due within a year 30: short-term 30, long-term 90.', 'Placing them under other current liabilities, as before April 2021.'),
  card('c4', 'Other current liabilities', 'Interest accrued, unclaimed dividends, calls in advance, income received in advance, statutory dues, dues for fixed assets.', 'GST payable ₹ 3 lakh.', 'Adding trade payables or provisions.'),
  card('c4', 'Trade payables on the face', 'Two lines: dues to micro and small enterprises, and dues to all others.', '12 and 43 lakh.', 'Showing one total.'),
  card('c5', 'Capital advance', 'Advance for a fixed asset. Long-term loans and advances, whatever the date of delivery.', 'Boiler due next month: still non-current.', 'Calling it current because the asset comes soon.'),
  card('c5', 'Security deposits given', 'Other non-current assets, when they come back after more than a year.', 'Deposit with an electricity board.', 'Placing them under loans and advances, as before April 2021.'),
  card('c5', 'Sale in the note on plant', 'Cost leaves the gross block, and accumulated depreciation leaves the depreciation column.', 'Cost 14, depreciation 9.8: both go.', 'Entering the sale price in the note.'),
  card('c6', 'Ageing of trade receivables', 'From the due date: less than 6 months, 6 months to 1 year, 1 to 2, 2 to 3, and more than 3 years. Sums not yet due are shown apart.', 'Due 15 June 2026, on 31 March 2027: 6 months to 1 year.', 'Counting from the date of the bill.'),
  card('c6', 'Ratios in the notes', 'Eleven ratios. A change of more than 25% over the year before is explained.', 'Debt-equity 0.40 to 0.28: a fall of 30%.', 'Judging by points and not by percentage.'),
  card('c7', 'Contingent liability or commitment?', 'Contingent: payment depends on an uncertain event. Commitment: a contract that is still to be carried out, or money still to be called.', 'Guarantee: contingent. Building contract: commitment.', 'Listing a building contract as contingent.'),
  card('c7', 'Proposed final dividend', 'Disclosed separately in the notes, in total and per share. No provision on the reporting date.', '₹ 2 a share on 3 lakh shares: ₹ 6 lakh.', 'Adding it to provisions or to contingent liabilities.'),
];

// ---------------------------------------------------------------- hand-written questions

const written: WrittenQuestion[] = [
  {
    conceptId: 'c5',
    difficulty: 'easy',
    text: 'A company paid ₹ 8 lakh in advance for a lathe that will arrive in three weeks, and ₹ 3 lakh in advance for steel that will arrive in three weeks. How are the two advances classified?',
    hints: ['What will each advance turn into?'],
    working: 'The lathe is a fixed asset: long-term loans and advances. Steel is inventory: short-term loans and advances.',
    explanation: 'The date is the same, but one advance becomes a machine that is used for years, and the other becomes materials.',
    choices: [
      ['Both current, as both arrive within twelve months', 'Judged by the date of delivery.', 'A capital advance is not realised in cash within a year. It becomes a machine.', 'key'],
      'Non-current for the lathe and current for the steel',
      ['Both non-current, as both are advances', 'Took every advance as long-term.', 'The steel is used up in the operating cycle.'],
      ['Capital work-in-progress for the lathe and inventory for the steel', 'Treated the goods as received.', 'Until delivery the company holds only a claim on the suppliers.'],
    ],
  },
  {
    conceptId: 'c3',
    difficulty: 'medium',
    text: 'Surplus stood at ₹ 14 lakh on 1 April 2026. In 2026-27 the company earned ₹ 9 lakh, moved ₹ 2 lakh to General Reserve and paid an interim dividend of ₹ 3 lakh. In May 2027 the board proposed a final dividend of ₹ 4 lakh. What is Surplus on 31 March 2027?',
    hints: ['Which of these had happened by 31 March 2027?'],
    working: '14 + 9 − 2 − 3 = ₹ 18 lakh.',
    explanation: 'The transfer and the interim dividend are deductions of the year. The proposed dividend is only given in the notes.',
    choices: [
      ['₹ 14 lakh', 'Deducted the proposed dividend as well.', 'It was not declared by 31 March 2027, so it is not deducted.', 'key'],
      ['₹ 20 lakh', 'Left out the transfer.', 'The sum has left Surplus and stands in General Reserve.'],
      ['₹ 23 lakh', 'Took only the profit into account.', 'The transfer and the interim dividend are deducted from Surplus.'],
      '₹ 18 lakh',
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'medium',
    text: 'A company owes ₹ 40 lakh on debentures that mature in December 2027, and interest of ₹ 1 lakh has accrued on them. How are these shown in its Balance Sheet on 31 March 2027?',
    hints: ['How many months are left? And is interest a borrowing?'],
    working: 'The debentures mature in nine months: a current maturity under short-term borrowings. Interest accrued: other current liabilities.',
    explanation: 'The time left decides, and not the original term.',
    choices: [
      ['Debentures under long-term borrowings, interest under other current liabilities', 'Went by the original term of the debentures.', 'Only nine months are left, so they are current.', 'key'],
      'Debentures under short-term borrowings, interest under other current liabilities',
      ['₹ 41 lakh under short-term borrowings', 'Added the interest to the debt.', 'Interest accrued on borrowings is listed under other current liabilities.'],
      ['₹ 41 lakh under other current liabilities', 'Used the old place of current maturities.', 'Since April 2021 they are shown under short-term borrowings.'],
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'complex',
    text: 'On 31 March 2027 a company has guaranteed a dealer’s loan of ₹ 10 lakh. In April, before the accounts are approved, the dealer, a firm, is declared insolvent. Its business had been failing since January. The company expects to pay ₹ 6 lakh. What does the Balance Sheet of 31 March 2027 show?',
    hints: ['Does the news of April tell something about the position on 31 March?'],
    working: 'The insolvency confirms a condition that existed on 31 March. Payment is probable and can be estimated: a provision of ₹ 6 lakh. The remaining ₹ 4 lakh of the guarantee stays a contingent liability unless its payment is remote.',
    explanation: 'Under AS 4, events that give more evidence of conditions on the reporting date are adjusted. Under AS 29, a probable payment that can be estimated is provided for.',
    choices: [
      ['Nothing but a contingent liability of ₹ 10 lakh', 'Looked only at what was known on 31 March.', 'The insolvency in April throws light on a position that existed on 31 March.', 'key'],
      ['A provision of ₹ 10 lakh', 'Provided for the whole guarantee.', 'The best estimate of the payment is ₹ 6 lakh.'],
      'A provision of ₹ 6 lakh, with the rest of the guarantee in the notes',
      ['A commitment of ₹ 6 lakh', 'Took the guarantee for a contract to be carried out.', 'A commitment is for goods, services or calls still to come. This is a loss that is probable.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'complex',
    text: 'Trade receivables include ₹ 6 lakh billed on 1 August 2026 with four months’ credit. The customer has disputed the quality of the goods since January. Where does this sum go in the ageing schedule on 31 March 2027?',
    hints: ['Find the due date first. Then choose the line.'],
    working: 'Due on 1 December 2026, so four months overdue: less than 6 months. The sum is disputed, so it goes on the line for disputed receivables.',
    explanation: 'The column depends on the due date, and the line on whether the sum is disputed and doubtful.',
    choices: [
      ['Undisputed, 6 months to 1 year', 'Counted from the bill, and missed the dispute.', 'The credit period ended on 1 December 2026, and the customer disputes the sum.'],
      ['Disputed, 6 months to 1 year', 'Counted from the date of the bill.', 'Ageing runs from the due date, 1 December 2026.', 'key'],
      ['Left out until the dispute is settled', 'Thought that a disputed sum has no place in the schedule.', 'Disputed receivables have lines of their own.'],
      'Disputed, less than 6 months',
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

// ---------------------------------------------------------------- ladder

const ladder = [
  lessonLevel(T, 1, 'Lesson: every balance in its place'),
  cardsLevel(T, 2, 'Cards: heads, cut-offs and notes'),
  questionLevel(T, 3, 'recognition', 'Know the form', 10, 0.8, { templateIds: ['A74.true-the-form-of-the-balance-sheet', 'A74.match-head-and-item', 'A74.current-or-non-current', 'A74.tf-notes-to-the-balance-sheet'], handwrittenIds: hwIds(T, 1) }),
  questionLevel(T, 4, 'practice', 'First figures', 10, 0.7, { templateIds: ['A74.total-of-current-assets', 'A74.reserves-with-a-loss', 'A74.term-loan-in-two-parts', 'A74.short-term-borrowings', 'A74.amount-of-commitments'] }),
  questionLevel(T, 5, 'guided', 'Capital, reserves and liabilities, step by step', 8, 0.7, { templateIds: ['A74.share-capital-in-the-balance-sheet', 'A74.reserves-and-surplus', 'A74.other-current-liabilities', 'A74.term-loan-in-two-parts'] }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'The right head', 10, 0.7, { templateIds: ['A74.head-of-a-liability', 'A74.head-of-an-asset', 'A74.other-current-liabilities', 'A74.contingent-commitment-or-liability'], handwrittenIds: hwIds(T, 3) }),
  questionLevel(T, 7, 'medium', 'Notes, ageing and ratios', 10, 0.7, { templateIds: ['A74.receivables-in-an-age-group', 'A74.ratio-that-needs-an-explanation', 'A74.statements-on-share-capital', 'A74.contingent-liabilities', 'A74.reserves-and-surplus'], handwrittenIds: hwIds(T, 2) }),
  questionLevel(T, 8, 'complex', 'Harder questions', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 4, 5) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 180 }),
];

const glossary = [
  { term: 'Operating cycle', definition: 'The time from acquiring assets for processing to realising them in cash.' },
  { term: 'Current maturities', definition: 'The part of a long-term borrowing that falls due within twelve months of the reporting date.' },
  { term: 'Shareholders’ funds', definition: 'Share capital, reserves and surplus, and money received against share warrants.' },
  { term: 'Surplus', definition: 'The balance of profit that has not been distributed or moved to other reserves.' },
  { term: 'Capital advance', definition: 'Money paid ahead for a fixed asset. It is a non-current asset.' },
  { term: 'Capital work-in-progress', definition: 'Fixed assets under construction and not yet ready for use.' },
  { term: 'Trade receivable', definition: 'What customers owe for goods and services that the company sold in its usual trade.' },
  { term: 'Trade payable', definition: 'What the company owes for goods and services that it bought in its usual trade.' },
  { term: 'Ageing schedule', definition: 'A table that sorts unpaid sums by the time since they fell due.' },
  { term: 'Contingent liability', definition: 'A possible payment that depends on an uncertain event, or a present duty that will probably not need payment.' },
  { term: 'Commitment', definition: 'A payment that the company has bound itself to make under a contract that is still to be carried out.' },
  { term: 'Promoter', definition: 'A person named as such by the company, or in control of its affairs, or whose advice the board usually follows.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P10',
    unitId: 'P10-M2',
    unitTitle: 'Statement of profit and loss and balance sheet (Schedule III)',
    title: 'Balance Sheet under Schedule III, with its notes',
    summary:
      'The prescribed Balance Sheet for companies that follow the Accounting Standards: the order of heads, the operating cycle test, where loans, advances, deposits and accrued items go, what the notes on capital, reserves and assets show, the ageing and ratio disclosures, and what is told only in the notes.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
