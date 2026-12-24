/** U14 Audit of income and expenses: the topic pack, a theory topic with small sums, built on SA 240, SA 315, SA 520, AS 9 and Schedule III. */
import { definePack } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';
import { cardMaker, checksOf, theoryLadder, writtenOf, type WrittenQuestion } from './U01.kit';

const T = 'U14';

const concepts: Concept[] = [
  { id: 'c1', title: 'Five claims, two directions', oneLiner: 'Ledger to papers finds what is false. Papers to ledger finds what is missing.', links: ['c2', 'c4'] },
  { id: 'c2', title: 'Revenue', oneLiner: 'Ask first who gains from higher or lower sales.', links: ['c1', 'c3'] },
  { id: 'c3', title: 'The right year for a sale', oneLiner: 'Risk passed or service given by 31 March? Then it is revenue of the year (AS 9).', links: ['c2', 'c7'] },
  { id: 'c4', title: 'Purchases and other expenses', oneLiner: 'Ordered, received, billed, for the business, in this year.', links: ['c1', 'c5'] },
  { id: 'c5', title: 'Payroll', oneLiner: 'Real people, approved rates, right sums, paid into the right hands.', links: ['c4', 'c6'] },
  { id: 'c6', title: 'Analytical checks (SA 520)', oneLiner: 'Expect first, compare, ask why, prove the answer.', links: ['c5', 'c2'] },
  { id: 'c7', title: 'The right amount and heading', oneLiner: 'Prepaid and owed amounts shift costs between years. Schedule III names the headings.', links: ['c3', 'c4'] },
];

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c1',
    difficulty: 'easy',
    text: 'An auditor fears that some deliveries were never invoiced. Where should the test start?',
    hints: ['Can a missing sale be picked from the sales ledger?'],
    working: 'The missing sale is not in the ledger. The delivery note exists. So the test runs from the delivery notes to the invoices.',
    explanation: 'With the delivery notes.',
    choices: [
      ['With the sales ledger', 'Searched where the sale is missing.', 'From the ledger one finds false sales, not missing ones.', 'key'],
      'With the delivery notes',
      ['With the bank statement', 'Took a roundabout way.', 'A customer who got no invoice has probably not paid.'],
      ['With the list of debtors', 'Searched where the sale is missing.', 'Without an invoice there is no debtor in the books.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'medium',
    text: 'Staff numbers did not change, and pay rose by 6%. The payroll cost rose by 20%. The finance head says: “Overtime.” What does SA 520 ask the auditor to do?',
    hints: ['Is an answer enough?'],
    working: 'The answer may be true. The auditor needs evidence for it, for instance overtime sheets and their approval, and tests names if the evidence does not cover the rise.',
    explanation: 'Look for evidence of the overtime.',
    choices: [
      ['Accept the answer, as it is plausible', 'Stopped halfway.', 'A plausible answer still needs proof.', 'key'],
      ['Reduce the cost to a rise of 6%', 'Took the estimate for the truth.', 'The recorded cost may be right.'],
      ['Report a fraud to the government', 'Went too far.', 'So far there is only a question.'],
      'Look for evidence of the overtime',
    ],
  },
];
const lessonQs = checksOf(T, checks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**What an entry claims**',
      'Each line of the statement of profit and loss makes five claims (assertions):',
      '- **Occurrence**: it really happened and concerns this company.',
      '- **Completeness**: nothing is missing.',
      '- **Accuracy**: the amount is right.',
      '- **Cut-off**: it stands in the right year.',
      '- **Classification**: it stands in the right account.',
      '',
      '**The direction of a test matters.** From the **ledger to the papers**, the auditor finds entries without proof: false sales, invented expenses. From the **papers to the ledger**, the auditor finds what was left out: deliveries without an invoice, purchases not entered.',
      '',
      '**Ask who gains.** A company that wants a loan is tempted to show too much revenue and too few expenses. An owner who wants to save tax is tempted to do the opposite. SA 240 asks the auditor to presume a risk of fraud in revenue. If this does not fit the client, the reasons go into the audit file.',
    ].join('\n'),
  },
  {
    type: 'table',
    table: {
      caption: 'Tests, item by item',
      head: ['Item', 'Main tests', 'Warning signs'],
      rows: [
        ['Sales', 'Ledger to order and signed delivery note; delivery notes to invoices; numbers without gaps; credit notes of April', 'Large sales on the last day; returns in April; letters that allow a free return'],
        ['Other income', 'Interest = loan × rate × time; dividend by the declaration; rent by the contracts', 'A let property without rent in the books'],
        ['Purchases', 'Order, goods received note and invoice agree; goods notes without an invoice', 'One person orders, receives and approves'],
        ['Payroll', 'Appointment letters, attendance, approved rates; surprise at the payment; leavers', 'Two names with one bank account'],
        ['Repairs, legal fees, travel', 'Read the large bills: what was it for, for whom, for which year?', 'Machines in repairs; private trips; bills just below a limit'],
      ],
    },
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'text',
    md: [
      '**Which year? (AS 9)**',
      'Goods are sold when the **significant risks and rewards** have passed to the buyer. A service is revenue when it is **performed**. The date of the invoice or of the payment does not decide.',
      '- Goods handed over on 30 March, invoiced in April: revenue **of March**.',
      '- Goods invoiced on 31 March, still in the seller’s store as no truck was free: **not yet** revenue.',
      '- Goods with an agent on consignment: revenue when the **agent sells** them.',
      '- Goods on approval: revenue when the customer **accepts**, or when the time to refuse has passed.',
      '- Interest: earned **with time**. Dividend: when the **right** to it arises.',
      '- An advance: a **liability** until delivery.',
      '',
      'GST is collected for the government. It is never revenue.',
    ].join('\n'),
  },
  {
    type: 'example',
    title: 'Worked example: an estimate that found missing interest',
    md: [
      'Vasudha Mills had a loan of ₹ 60,00,000 at 10% a year. On 30 September it repaid ₹ 20,00,000. The draft accounts to 31 March show interest of ₹ 4,00,000. Is this right?',
      '',
      '1. **Expect.** April to September: ₹ 60,00,000 × 10% × 6/12 = ₹ 3,00,000. October to March: ₹ 40,00,000 × 10% × 6/12 = ₹ 2,00,000. Together ₹ 5,00,000.',
      '2. **Compare.** The books show ₹ 1,00,000 less.',
      '3. **Ask.** The finance head says that the interest of January to March is paid in April.',
      '4. **Prove.** January to March: ₹ 40,00,000 × 10% × 3/12 = ₹ 1,00,000. The letter of the bank agrees.',
      '',
      'The interest was **owed** on 31 March. Expense and liability rise by **₹ 1,00,000**, and the profit falls by the same amount.',
    ].join('\n'),
  },
  {
    type: 'table',
    table: {
      caption: 'Analytical checks that work well (SA 520)',
      head: ['Figure', 'What the auditor expects'],
      rows: [
        ['Interest', 'Balance × rate × time, for each part of the year'],
        ['Wages', 'Average number of workers × approved pay, for each part of the year'],
        ['Rent received', 'Number of flats × rent × months let'],
        ['Sales of a trader', 'Cost of goods sold ÷ (100% − usual gross profit share)'],
        ['Hotel income', 'Rooms × nights × share let × average price'],
      ],
    },
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'text',
    md: [
      '**The amount and the heading**',
      'An expense belongs to the year in which the goods or services are **used**. So: paid + prepaid at the start − prepaid at the end − owed at the start + owed at the end.',
      '',
      'Schedule III has separate headings: **revenue from operations**, **other income**, **employee benefits expense**, **finance costs**, **depreciation** and **other expenses**. A gain on selling old land under “revenue from operations” leaves the profit unchanged, but it deceives the reader about the business.',
      '',
      'Section 143(1) asks the auditor whether **personal expenses** have been charged to revenue. Pay of directors is compared with the approvals and, for a public company, with the limits of section 197.',
    ].join('\n'),
  },
  {
    type: 'why',
    md: [
      '**Why is a stable ratio no proof?**',
      'Suppose that a cashier keeps one tenth of the takings every month. This month’s sales look just like last month’s, and like last year’s. A comparison of the ledger with itself finds nothing. A comparison with something from outside, such as the number of seats sold, finds it at once.',
    ].join('\n'),
  },
];

const card = cardMaker(T);
const cards = [
  card('c1', 'Occurrence', 'The recorded item really took place and concerns the client. Test: ledger to papers.', 'Sales entry, then order and signed delivery note.', 'Testing it from the delivery notes.'),
  card('c1', 'Completeness', 'Nothing that took place is missing. Test: papers to ledger.', 'Delivery notes, then invoices.', 'Picking the sample from the ledger.'),
  card('c1', 'Accuracy, cut-off, classification', 'Right amount, right year, right account.', 'Old price; April sale in March; interest in sales.', 'Calling every error “accuracy”.'),
  card('c2', 'Fraud risk in revenue (SA 240)', 'The auditor presumes it. Reasons are written down if the presumption does not fit.', 'Bonus for sales above ₹ 10 crore.', 'Assuming that revenue is right until something looks odd.'),
  card('c2', 'Who gains?', 'Loan or bonus wanted: sales too high. Tax to be saved: sales too low.', 'A cash business with a very low profit.', 'Looking only for false sales.'),
  card('c2', 'Credit notes after the year end', 'They can show that sales of March were not real, or were priced too high.', 'Most of the March goods come back in April.', 'Closing the test on 31 March.'),
  card('c3', 'Sale of goods (AS 9)', 'Revenue when the significant risks and rewards have passed to the buyer.', 'Handed over on 30 March, invoiced in April: March.', 'Going by the date of the invoice.'),
  card('c3', 'Consignment and approval', 'Revenue when the agent sells, or when the customer accepts.', 'Goods with an agent on 31 March are the sender’s stock.', 'Taking the dispatch to the agent for a sale.'),
  card('c3', 'Advance from a customer', 'A liability until the goods or services are given.', 'Subscription received on 31 March for the next year.', 'Showing it as revenue.'),
  card('c4', 'Three papers for a purchase', 'Order, goods received note, invoice. They come from three hands.', 'No goods note: did the goods come?', 'Accepting the invoice alone.'),
  card('c4', 'Bills just below a limit', 'One job may have been split to avoid an approval.', 'Ten bills of ₹ 49,500, limit ₹ 50,000.', 'Testing only bills above the limit.'),
  card('c4', 'Personal expenses', 'Section 143(1) asks whether they were charged to revenue. They may be pay, with limits and disclosures.', 'A holiday of a director’s family.', 'Trusting the name of the account.'),
  card('c5', 'Ghost worker', 'A name on the payroll without a person who works there.', 'Two names with one bank account.', 'Testing only the additions.'),
  card('c5', 'Separation in payroll', 'Personnel files, payroll and payment belong in different hands.', 'One clerk does all three: test more names.', 'Relying on trust.'),
  card('c5', 'Deductions from wages', 'Provident fund and tax deducted are owed until they are deposited. CARO asks about delays.', 'Deducted in January, unpaid in May.', 'Leaving them in income.'),
  card('c6', 'Analytical procedure (SA 520)', 'Expect, compare, enquire, and prove the answer.', 'Interest expected ₹ 5 lakh, recorded ₹ 4 lakh.', 'Accepting an explanation without evidence.'),
  card('c6', 'A good expectation', 'Rests on reliable data that do not come from the figure tested, and is split into parts.', 'Seats sold, by month.', 'Comparing with a budget written after the year end.'),
  card('c7', 'Expense of the year', 'Paid + prepaid at start − prepaid at end − owed at start + owed at end.', 'Rent paid on 1 January for a year: 3 months now, 9 later.', 'Taking the payments for the expense.'),
  card('c7', 'Headings of Schedule III', 'Revenue from operations is the ordinary business. Interest and dividend of a manufacturer are other income.', 'Sale of scrap: other operating revenue.', 'Hiding a gain on land in the sales.'),
];

const written: WrittenQuestion[] = [
  {
    conceptId: 'c3',
    difficulty: 'medium',
    text: 'On 28 March goods worth ₹ 9 lakh were sent to an agent on consignment. By 31 March the agent had sold a third of them. How much revenue belongs to March, if the sales price of all the goods is ₹ 9 lakh?',
    hints: ['Who holds the risk of the goods that the agent still has?'],
    working: 'Revenue arises when the agent sells to an outside buyer. One third of ₹ 9,00,000 is ₹ 3,00,000. The rest stays in the stock of the sender, at cost.',
    explanation: 'Only what the agent has sold: ₹ 3,00,000.',
    choices: [
      ['₹ 9,00,000', 'Took the dispatch for a sale.', 'The agent only holds the goods for the sender.', 'key'],
      ['₹ 6,00,000', 'Took the unsold part.', 'These goods are still in the stock of the sender.'],
      ['Nil', 'Waited for the last piece.', 'Each sale by the agent counts.'],
      '₹ 3,00,000',
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'easy',
    text: 'What is a “ghost worker”?',
    hints: ['Think of the payroll list and of the people at work.'],
    working: 'A name is put on the payroll without a real worker, and someone else collects the pay.',
    explanation: 'A name on the payroll without a real worker behind it.',
    choices: [
      'A name on the payroll without a real worker behind it',
      ['A worker on the night shift whose pay is not recorded', 'Turned the case round.', 'Here a worker is real, and the entry is missing.', 'key'],
      ['A worker who has left and has been taken off the payroll', 'Named the proper case.', 'Nothing is wrong if the name was taken off.'],
      ['A worker whose name is spelt in two ways in the files', 'Took a slip for a fraud.', 'The person exists.'],
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'complex',
    text: 'Insurance paid in the year: ₹ 2,40,000. Prepaid on 1 April: ₹ 30,000. Prepaid on 31 March: ₹ 50,000. Which expense belongs to the year?',
    hints: ['Which prepaid amount is used up this year?'],
    working: '₹ 2,40,000 + ₹ 30,000 − ₹ 50,000 = ₹ 2,20,000.',
    explanation: 'The expense is ₹ 2,20,000.',
    choices: [
      ['₹ 2,40,000', 'Took the payments for the expense.', 'A part belongs to the next year, and a part was paid last year.', 'key'],
      ['₹ 2,60,000', 'Exchanged the two prepaid amounts.', 'Add what was prepaid at the start, and take off what is prepaid at the end.'],
      '₹ 2,20,000',
      ['₹ 1,60,000', 'Took off both prepaid amounts.', 'What was prepaid at the start is used this year.'],
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'complex',
    text: 'A machine for ₹ 8,00,000 was bought on 1 October and entered in repairs. Its rate of depreciation is 10% a year by the straight-line method, without residual value. By how much is the profit before tax of the year to 31 March too low?',
    hints: ['Which expense should there have been in its place?'],
    working: 'Taken out of repairs: ₹ 8,00,000. Depreciation for six months: ₹ 8,00,000 × 10% × 6/12 = ₹ 40,000. The profit is too low by ₹ 8,00,000 − ₹ 40,000 = ₹ 7,60,000.',
    explanation: 'The profit is too low by ₹ 7,60,000.',
    choices: [
      ['₹ 8,00,000', 'Forgot the depreciation.', 'The machine was used for six months.', 'key'],
      '₹ 7,60,000',
      ['₹ 7,20,000', 'Took depreciation for a whole year.', 'It was bought on 1 October.'],
      ['₹ 8,40,000', 'Added the depreciation.', 'Depreciation lowers the correction.'],
    ],
  },
  {
    conceptId: 'c2',
    difficulty: 'medium',
    text: 'A company wants to sell its shares to the public next year. Which error in its revenue does the auditor fear most?',
    hints: ['What would the owners like buyers of the shares to see?'],
    working: 'Growing sales raise the price of the shares. So the danger is revenue that is false or entered too early.',
    explanation: 'Sales of April entered in March.',
    choices: [
      ['Sales of March entered in April', 'Turned the wish round.', 'This would lower the figures that buyers see.', 'key'],
      ['Sales left out of the books', 'Turned the wish round.', 'This would lower the figures that buyers see.'],
      ['Sales entered at too low a price', 'Turned the wish round.', 'This would lower the figures that buyers see.'],
      'Sales of April entered in March',
    ],
  },
];

const glossary = [
  { term: 'Assertion', definition: 'A claim that is contained in an entry of the accounts, such as that the item really happened.' },
  { term: 'Occurrence', definition: 'The claim that a recorded item took place and concerns the company.' },
  { term: 'Cut-off', definition: 'The claim that an item stands in the year to which it belongs.' },
  { term: 'Vouching', definition: 'Following an entry back to the papers that prove it.' },
  { term: 'Tracing', definition: 'Following a paper forward to its entry in the books.' },
  { term: 'Goods received note', definition: 'The paper on which the store records what came in, and when.' },
  { term: 'Ghost worker', definition: 'A name on the payroll without a real worker behind it.' },
  { term: 'Analytical procedure', definition: 'A test that compares a figure with what is to be expected from other data.' },
  { term: 'Consignment', definition: 'Goods that are sent to an agent, who sells them for the sender.' },
  { term: 'Other operating revenue', definition: 'Income that arises from the ordinary business but not from its main sales, such as the sale of scrap.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P10',
    unitId: 'P10-M7',
    unitTitle: 'Audit under the Companies Act, 2013',
    title: 'Audit of income and expenses',
    summary: 'What an entry of income or expense claims, in which direction each claim is tested, the presumed risk of fraud in revenue, the right year for a sale under AS 9, tests of purchases, payroll and other expenses, analytical checks under SA 520 with small sums, and the headings of Schedule III.',
    theory: true,
  },
  concepts,
  lesson,
  cards,
  handwritten: writtenOf(T, written),
  ladder: theoryLadder(T, {
    lesson: 'Lesson: what an entry claims',
    cards: 'Cards: tests and traps',
    know: ['Know the claims', ['match-assertions', 'true-of-revenue', 'tf-revenue', 'true-of-purchases-and-expenses', 'true-of-payroll'], [2]],
    practise: ['The right year and heading', ['sale-of-this-year-or-not', 'which-heading-in-schedule-iii', 'which-way-to-test']],
    guided: ['Which claim is tested?', ['which-assertion-is-tested', 'which-way-to-test'], [1]],
    medium: ['Revenue and expenses: cases', ['revenue-cases', 'expense-cases'], [5]],
    more: ['Payroll and comparisons', ['payroll-cases', 'analytical-cases', 'which-assertion-is-tested']],
    complexWritten: [3, 4],
  }),
  glossary,
});
