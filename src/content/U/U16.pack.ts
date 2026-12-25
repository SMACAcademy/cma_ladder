/** U16 Audit of other assets, liabilities and equity: the topic pack, a theory topic with small sums, built on SA 505, SA 501, AS 13, AS 29 and the Companies Act. */
import { definePack } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';
import { cardMaker, checksOf, theoryLadder, writtenOf, type WrittenQuestion } from './U01.kit';

const T = 'U16';

const concepts: Concept[] = [
  { id: 'c1', title: 'Asking the customers (SA 505)', oneLiner: 'The auditor chooses, posts and receives. The client keeps its hands off.', links: ['c2', 'c3'] },
  { id: 'c2', title: 'What a debt is worth', oneLiner: 'Age, later receipts and known losses decide the allowance.', links: ['c1', 'c6'] },
  { id: 'c3', title: 'Cash and bank', oneLiner: 'Count by surprise, ask the bank, follow each item of the reconciliation.', links: ['c1', 'c5'] },
  { id: 'c4', title: 'Investments and loans given', oneLiner: 'Is it there, is it lawful, what is it worth?', links: ['c2', 'c7'] },
  { id: 'c5', title: 'Payables and borrowings', oneLiner: 'With debts owed, the main danger is what is missing.', links: ['c6', 'c3'] },
  { id: 'c6', title: 'Provisions and open claims', oneLiner: 'Provide, disclose or neither: obligation, probability, estimate (AS 29).', links: ['c5', 'c2'] },
  { id: 'c7', title: 'Share capital, reserves and dividend', oneLiner: 'Each movement needs a power, a decision and a rule of law.', links: ['c4', 'c5'] },
];

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c1',
    difficulty: 'easy',
    text: 'A customer does not answer a positive confirmation request, even after a reminder. What does the auditor do?',
    hints: ['Does silence prove a debt in this case?'],
    working: 'A positive request needs an answer. Without one, there is no evidence yet, and other tests have to provide it, such as the receipt of the money in April.',
    explanation: 'The auditor proves the debt by other tests.',
    choices: [
      ['Takes the balance as confirmed', 'Took silence for consent.', 'That is the idea of a negative request.', 'key'],
      ['Has the debt written off in full', 'Took silence for a loss.', 'The customer may simply not have replied.'],
      'Proves the debt by other tests',
      ['Leaves this customer out of the test', 'Dropped the difficult case.', 'It may be the false balance.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'medium',
    text: 'To find liabilities that are missing in the books of 31 March, where should an auditor look first?',
    hints: ['A missing item cannot be found in the list from which it is missing.'],
    working: 'What is not in the ledger cannot be picked from it. Payments after the year end and goods received notes without an invoice lead to debts that were left out.',
    explanation: 'In payments after 31 March and in goods notes without an invoice.',
    choices: [
      'In payments after 31 March and in goods notes without an invoice',
      ['In the list of creditors that the client drew up on 31 March', 'Searched where the item is missing.', 'The list can prove existence, not completeness.', 'key'],
      ['In the register of members and the minutes of their meetings', 'Went to share capital.', 'Suppliers do not appear there.'],
      ['In the list of debtors that the client drew up on 31 March', 'Took the wrong side.', 'Debtors owe money to the client.'],
    ],
  },
];
const lessonQs = checksOf(T, checks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**Two opposite dangers**',
      'Companies like to look rich and safe. So the auditor expects **assets that are too high** and **liabilities that are too low**. For assets the first questions are: is it there, is it ours, what is it worth? For liabilities the first question is: what is **missing**?',
      '',
      '**External confirmation (SA 505).** A debtor, a bank or a lender knows the balance and is independent of the client. The auditor chooses who is asked, posts the letters and receives the replies directly.',
      '- **Positive** request: an answer is wanted in any case. For large, old or doubtful balances.',
      '- **Negative** request: an answer only if the customer disagrees. For many small balances with low risk and good controls.',
      '- **No reply** to a positive request: other tests, such as receipts in April.',
      '- **A difference**: find the reason. Goods or cheques on their way are no errors.',
      '- **The management forbids a letter**: ask why, judge the reason, make other tests. If the reason is not sound, inform those charged with governance and consider the opinion.',
      '',
      'A confirmation proves that a debt **exists**. It does not prove that it will be **paid**. For that look at its age, at receipts after the year end and at the state of the customer.',
    ].join('\n'),
  },
  {
    type: 'table',
    table: {
      caption: 'Assets: evidence and usual traps',
      head: ['Item', 'Evidence', 'Trap'],
      rows: [
        ['Trade receivables', 'Confirmations, later receipts, ageing list', 'Old invoices with new dates; sales of March taken back in April'],
        ['Cash', 'Surprise count of all boxes at once, with the cashier', 'Slips for advances counted as cash'],
        ['Bank', 'Letter from the bank to the auditor; reconciliation traced to April', 'Deposits that never arrive; cheques kept in a drawer'],
        ['Investments', 'Certificates seen together, statement of the depository participant', 'Interest bought with a bond shown as cost'],
        ['Loans given', 'Agreement, approval, sections 185 and 186, letter of the borrower', 'Loans to firms of directors; loans that nobody repays'],
      ],
    },
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'example',
    title: 'Worked example: why do the two books differ?',
    md: [
      'In the books of Anjali Traders a customer owes ₹ 5,00,000 on 31 March. The customer confirms only ₹ 3,90,000. The auditor finds:',
      '',
      '- A cheque of ₹ 40,000, posted by the customer on 31 March, came on 2 April. The client is right: a receipt of April.',
      '- Goods of ₹ 30,000 were handed to the carrier on 31 March and arrived on 4 April. By the contract they belonged to the customer from the carrier on. The client is right.',
      '- Goods of ₹ 25,000 were returned in February. The client forgot the credit note. **Error.**',
      '- An invoice of ₹ 15,000 was entered twice. **Error.**',
      '',
      'The four explain the whole difference of ₹ 1,10,000. The debt stands at ₹ 5,00,000 − ₹ 25,000 − ₹ 15,000 = **₹ 4,60,000**. Neither book was right.',
    ].join('\n'),
  },
  {
    type: 'table',
    table: {
      caption: 'Liabilities and equity: what the auditor tests',
      head: ['Item', 'Tests'],
      rows: [
        ['Trade payables', 'Payments after the year end, goods notes without invoice, statements of suppliers, dues to micro and small enterprises shown separately'],
        ['Borrowings', 'Letter from the lender, agreement, board resolution, charge on assets, interest owed, part due within twelve months'],
        ['Provisions (AS 29)', 'Present obligation from the past, probable payment, reliable estimate; reversed when no longer needed'],
        ['Contingent liabilities', 'Letter from the lawyer (SA 501), legal fees, minutes, guarantees given; disclosed, unless a payment is remote'],
        ['Share capital', 'Articles, resolutions, authorised capital, return of allotment, money traced to the bank; no discount (section 53)'],
        ['Reserves', 'Each movement with its reason; premium used only as section 52 allows; no bonus shares out of revaluation (section 63)'],
        ['Dividend', 'Profit after depreciation, separate account within five days, unpaid amounts to a special account (sections 123 and 124)'],
      ],
    },
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'text',
    md: [
      '**Provide, disclose, or neither? (AS 29)**',
      '- Obligation from the past, payment **probable**, amount can be estimated: **provision**. Example: repairs under a guarantee.',
      '- Payment **possible but not probable**, or no reliable estimate: **contingent liability**, in the notes. Example: a claim that the client will probably win.',
      '- No obligation, or payment **remote**: **nothing**. Example: a repair that is only planned.',
      '',
      'A gain that is only hoped for (**contingent asset**) is not recorded.',
      '',
      '**Events after the balance sheet date** often give the answer. A judgement in April on a case of last year, or the insolvency of a customer, shows how things stood on 31 March.',
    ].join('\n'),
  },
  {
    type: 'why',
    md: [
      '**Why may the client not post the letters?**',
      'Suppose that a cashier has kept the money that three customers paid. In the books they still owe it. A letter to these customers would bring the theft to light at once. A cashier who posts the letters drops these three into the bin, and the auditor receives only good news.',
    ].join('\n'),
  },
];

const card = cardMaker(T);
const cards = [
  card('c1', 'External confirmation (SA 505)', 'Evidence from a third party that comes straight to the auditor. The auditor keeps control over choice, posting and replies.', 'A customer confirms ₹ 6 lakh.', 'Letting the client post the letters.'),
  card('c1', 'Positive and negative request', 'Positive: answer in any case. Negative: answer only on disagreement; for many small balances of low risk.', 'Three large dealers: positive. 80,000 households: negative.', 'Taking silence on a positive request for consent.'),
  card('c1', 'Difference in a reply', 'Find the reason: items on their way are no errors, missing credit notes are.', 'A cheque posted on 31 March, received on 2 April.', 'Taking over the figure of the customer.'),
  card('c2', 'Existence or value of a debt?', 'A confirmation proves existence. Receipts after the year end and the state of the customer prove value.', 'An insolvent customer confirms the debt.', 'Taking a confirmed debt for a good one.'),
  card('c2', 'Ageing list', 'Sorts debts by the time since the invoice. The older the debt, the higher the allowance.', 'Over 180 days: 30%.', 'Trusting the dates without a test.'),
  card('c2', 'Write-off of a debt', 'Needs approval by someone who does not handle receipts.', 'The finance head approves, the cashier does not.', 'Accepting it because it lowers the profit.'),
  card('c3', 'Cash count', 'By surprise, all boxes at once, in the presence of the cashier, who signs the result.', 'Slips for advances are listed separately.', 'Counting one box each day.'),
  card('c3', 'Bank reconciliation', 'Each item is traced to the statement of the next month.', 'A deposit of 31 March appears on 2 April.', 'Accepting an item because it explains the difference.'),
  card('c3', 'Cheques kept in the drawer', 'A cheque that has not been handed over is no payment. Bank and creditors both rise.', 'Entered on 31 March, sent in May.', 'Leaving the creditors too low.'),
  card('c4', 'Cost of an investment (AS 13)', 'Price and charges. Interest or dividend from before the purchase is taken off when received. Bonus shares cost nothing.', 'Bond ₹ 10,30,000 with ₹ 30,000 accrued interest: cost ₹ 10,00,000.', 'Taking bonus shares for income.'),
  card('c4', 'Value of investments (AS 13)', 'Current: lower of cost and fair value. Long-term: cost, less a decline that is not temporary.', 'Shares in a subsidiary with lasting losses are written down.', 'Writing down long-term shares for each fall in price.'),
  card('c5', 'Unrecorded liabilities', 'Found in payments after the year end and goods notes without an invoice.', 'Paid on 6 April: power used in March.', 'Searching in the list of creditors.'),
  card('c5', 'Current part of a loan', 'Instalments due within twelve months, and interest owed, are current liabilities.', 'Four quarterly instalments of ₹ 8 lakh.', 'Showing the whole loan as non-current.'),
  card('c6', 'Provision', 'Present obligation from the past, probable payment, reliable estimate.', 'Repairs under a guarantee.', 'Providing for a plan or for future losses.'),
  card('c6', 'Contingent liability', 'Payment possible but not probable, or not measurable. Disclosed, not provided. Left out only if remote.', 'A guarantee for a loan of a subsidiary.', 'Deducting it from the profit.'),
  card('c6', 'Litigation (SA 501)', 'Ask the management, read minutes and legal fees, and write to the lawyer, who replies directly.', 'Legal fees of ₹ 6 lakh lead to an unknown case.', 'Asking the management only.'),
  card('c7', 'Audit of share capital', 'Power in the articles, resolution, authorised capital, return of allotment, money in the bank.', 'An issue of ₹ 1 crore for machines: contract and valuation.', 'Looking only at the money.'),
  card('c7', 'Securities premium', 'Not income. It may be used only as section 52 allows, for instance for bonus shares.', 'Premium of ₹ 30 lakh stays among the reserves.', 'Paying a dividend out of it.'),
  card('c7', 'Dividend: dates', 'Separate account within 5 days of declaration, payment within 30 days, unpaid amounts to a special account within the next 7 days.', 'After seven years: Investor Education and Protection Fund.', 'Putting unpaid dividend back into the profit.'),
];

const written: WrittenQuestion[] = [
  {
    conceptId: 'c3',
    difficulty: 'complex',
    text: 'The bank confirms ₹ 7,00,000 on 31 March. Cheques of ₹ 90,000, sent to suppliers on 29 March, were paid by the bank in April. Cheques of ₹ 50,000 to other suppliers were entered on 31 March and sent only in May. A customer’s cheque of ₹ 60,000, paid in on 31 March, was credited on 1 April. Which bank balance is right?',
    hints: ['Start with the bank and correct for what was on its way.', 'When did the cheques of ₹ 50,000 leave the company?'],
    working: '₹ 7,00,000 + ₹ 60,000 − ₹ 90,000 = ₹ 6,70,000. The cheques of ₹ 50,000 had not been handed over, so they are no payments of March.',
    explanation: 'The balance sheet shows ₹ 6,70,000.',
    choices: [
      ['₹ 6,20,000', 'Took off the cheques that lay in the drawer.', 'Without delivery there is no payment.', 'key'],
      ['₹ 7,00,000', 'Took over the figure of the bank.', 'Items were on their way in both directions.'],
      '₹ 6,70,000',
      ['₹ 7,30,000', 'Exchanged the two directions.', 'Cheques paid in are added, cheques sent out are taken off.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'medium',
    text: 'A former dealer sues the client for ₹ 15 lakh. The lawyer writes: “A loss is possible, but we expect to win.” The case is not in the accounts. What does the auditor ask for?',
    hints: ['Possible or probable?'],
    working: 'A payment is possible, but not probable. AS 29 then asks for a disclosure of the contingent liability, and for no provision.',
    explanation: 'For a disclosure of the claim in the notes.',
    choices: [
      ['For a provision of ₹ 15 lakh', 'Took “possible” for “probable”.', 'A provision needs a payment that is more likely than not.', 'key'],
      'For a disclosure of the claim in the notes',
      ['For nothing, as the client expects to win', 'Went by the hope of the client.', 'Only a remote possibility may be left out.'],
      ['For a provision of half the amount claimed', 'Looked for a compromise.', 'AS 29 has no middle way.'],
    ],
  },
  {
    conceptId: 'c1',
    difficulty: 'easy',
    text: 'Who should post the letters by which customers are asked to confirm their balances?',
    hints: ['Who could gain if one letter did not arrive?'],
    working: 'SA 505 asks the auditor to keep control over the requests and the replies.',
    explanation: 'The auditor.',
    choices: [
      ['The cashier of the client', 'Gave the letters to the person at risk.', 'A cashier who has kept money would hold letters back.'],
      ['The sales manager of the client', 'Gave the letters to someone inside.', 'False sales would stay hidden.', 'key'],
      ['The largest customer', 'Gave the letters to a third person.', 'It has no part in the audit.'],
      'The auditor',
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'medium',
    text: 'A company wants to issue bonus shares. Which source does section 63 NOT allow?',
    hints: ['Which of these gains exists on paper only?'],
    working: 'Section 63 allows free reserves, the securities premium account and the capital redemption reserve account. It forbids reserves created by revaluation.',
    explanation: 'The reserve from a revaluation of land.',
    choices: [
      ['The free reserves', 'Named an allowed source.', 'Profits kept in the company may become capital.'],
      ['The securities premium', 'Named an allowed source.', 'Section 52 names bonus shares among its uses.', 'key'],
      'The reserve from a revaluation of land',
      ['The capital redemption reserve', 'Named an allowed source.', 'It may be used for fully paid bonus shares.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'complex',
    text: 'A loan of ₹ 40 lakh is repaid in equal half-yearly instalments of ₹ 5 lakh, the next on 30 June 2026. Interest of 12% a year was paid up to 31 December 2025. How much belongs under current liabilities on 31 March 2026?',
    hints: ['Count the instalments up to 31 March 2027.', 'Three months of interest are still owed.'],
    working: 'Instalments on 30 June and 31 December 2026: ₹ 10,00,000. Interest: ₹ 40,00,000 × 12% × 3/12 = ₹ 1,20,000. Total: ₹ 11,20,000.',
    explanation: 'Two instalments and the interest: ₹ 11,20,000.',
    choices: [
      '₹ 11,20,000',
      ['₹ 10,00,000', 'Left out the interest.', 'Interest from January to March is owed.', 'key'],
      ['₹ 6,20,000', 'Counted one instalment only.', 'Two fall due by 31 March 2027.'],
      ['₹ 41,20,000', 'Took the whole loan for current.', 'Later instalments are non-current.'],
    ],
  },
];

const glossary = [
  { term: 'External confirmation', definition: 'A written answer of a third party that comes directly to the auditor.' },
  { term: 'Positive request', definition: 'A letter that asks for an answer whether the balance is right or not.' },
  { term: 'Negative request', definition: 'A letter that asks for an answer only if the balance is wrong.' },
  { term: 'Ageing list', definition: 'A list of debts sorted by the time that has passed since the invoice or the due date.' },
  { term: 'Bank reconciliation', definition: 'A statement that explains the difference between the cash book and the balance of the bank.' },
  { term: 'Kiting', definition: 'Counting the same money in two bank accounts by recording the two sides of a transfer on different days.' },
  { term: 'Depository participant', definition: 'The firm through which an investor holds shares in electronic form.' },
  { term: 'Unrecorded liability', definition: 'A debt that existed on the balance sheet date but is not in the books.' },
  { term: 'Provision', definition: 'A liability that can be measured only by an estimate.' },
  { term: 'Contingent liability', definition: 'A possible debt, or a debt that will probably not be paid or cannot be measured.' },
  { term: 'Return of allotment', definition: 'The form filed with the Registrar after shares are allotted, with the names of the holders.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P10',
    unitId: 'P10-M7',
    unitTitle: 'Audit under the Companies Act, 2013',
    title: 'Audit of other assets, liabilities and equity',
    summary: 'How customers, banks and lenders are asked for confirmations under SA 505, how the value of debts is tested, how cash and bank balances are proved, what matters in investments and loans, how missing liabilities are found, when to provide or to disclose, and how share capital, reserves and dividend are audited.',
    theory: true,
  },
  concepts,
  lesson,
  cards,
  handwritten: writtenOf(T, written),
  ladder: theoryLadder(T, {
    lesson: 'Lesson: two opposite dangers',
    cards: 'Cards: evidence, item by item',
    know: ['Know the evidence', ['true-of-confirmations', 'tf-confirmations', 'match-item-and-evidence', 'true-of-cash'], [3]],
    practise: ['Investments and equity', ['investment-entries', 'true-of-equity', 'which-confirmation']],
    guided: ['Provide or disclose?', ['provide-or-disclose', 'which-assertion-for-debts-owed'], [2]],
    medium: ['Debtors, cash and bank', ['confirmation-cases', 'value-of-debts', 'cash-and-bank-cases'], [4]],
    more: ['Loans, investments and capital', ['investments-and-loans-given', 'capital-and-reserves-cases', 'which-confirmation']],
    complexWritten: [1, 5],
  }),
  glossary,
});
