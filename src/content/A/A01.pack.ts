/**
 * A01 Meaning and scope of accounting; concepts, principles and conventions: the topic pack
 * (concepts, lesson, cards, hand-written questions, ladder and glossary). Inventory follows the
 * lower of cost and net realisable value.
 */
import { formatRupees as r } from '@/engine/math/money';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Card, Concept, LessonBlock, Question } from '../types';

const T = 'A01';

const TF_ASK = 'State whether the statement is true or false, and give a reason.';
const FY_END = 'The financial year runs from 1 April 2026 to 31 March 2027.';
const ACCRUAL_BASIS = 'The business keeps its accounts on the accrual basis.';
const WHOLE_RUPEES = 'Give the answer in whole rupees.';

// ---------------------------------------------------------------- concepts

const concepts: Concept[] = [
  {
    id: 'c1',
    title: 'Meaning, process and objectives of accounting',
    oneLiner: 'Accounting identifies, records, classifies, summarises, analyses, interprets and communicates financial information.',
    links: ['c2', 'c3'],
  },
  {
    id: 'c2',
    title: 'Users of accounting information',
    oneLiner: 'Management inside the business, and lenders, investors, suppliers, customers, employees and the government outside it, each read the accounts for their own decisions.',
    links: ['c1', 'c3'],
  },
  {
    id: 'c3',
    title: 'Book-keeping, accounting and accountancy',
    oneLiner: 'Book-keeping keeps the records, accounting turns them into information, and accountancy is the whole subject behind both.',
    links: ['c1', 'c2'],
  },
  {
    id: 'c4',
    title: 'Entity, money measurement, periodicity and dual aspect',
    oneLiner: 'The business is separate from its owner, records only what money can measure, reports for fixed periods, and every transaction has two equal effects.',
    links: ['c5', 'c6'],
  },
  {
    id: 'c5',
    title: 'Accrual, matching and realisation',
    oneLiner: 'Income is recorded when earned and expenses when incurred; a period’s costs are set against its revenue; a sale is revenue when the goods pass to the buyer.',
    links: ['c4', 'c7'],
  },
  {
    id: 'c6',
    title: 'Going concern and historical cost',
    oneLiner: 'The business is expected to carry on, so assets are shown at cost less depreciation, not at what they would fetch today.',
    links: ['c4', 'c7'],
  },
  {
    id: 'c7',
    title: 'Consistency, conservatism, materiality and full disclosure',
    oneLiner: 'Keep policies from year to year, provide for likely losses but not hoped-for gains, focus on what matters, and disclose all significant information.',
    links: ['c5', 'c6'],
  },
];

// ---------------------------------------------------------------- lesson

const lessonChecks: Question[] = [
  {
    id: 'lesson:A01:01',
    templateId: 'lesson',
    topicId: T,
    conceptId: 'c1',
    kind: 'mcq',
    difficulty: 'easy',
    marks: 1,
    prompt: { text: 'Lakshmi’s accountant transfers every journal entry of Godavari Stationers into separate ledger accounts for cash, sales and each customer. Which stage of the accounting process is this?' },
    conventions: [],
    hints: ['The entries are already in the journal. What is being done with them now?'],
    working: [{ title: 'Apply the idea', text: 'Posting journal entries to ledger accounts groups like items together: classifying.' }],
    explanation: 'Classifying. Recording happened in the journal; posting sorts the entries account by account.',
    options: [
      { id: 'a', text: 'Recording' },
      { id: 'b', text: 'Classifying' },
      { id: 'c', text: 'Summarising' },
      { id: 'd', text: 'Communicating' },
    ],
    answer: 'b',
    errors: [
      { value: 'a', mistake: 'Thought posting is the same as recording.', why: 'The entries were recorded in the journal; sorting them into ledger accounts is classifying.', key: true },
      { value: 'c', mistake: 'Thought working from the ledger is summarising.', why: 'Summarising brings the ledger balances together in a trial balance and statements.' },
      { value: 'd', mistake: 'Thought any movement of figures is communicating.', why: 'Communicating passes finished information to users.' },
    ],
  },
  {
    id: 'lesson:A01:02',
    templateId: 'lesson',
    topicId: T,
    conceptId: 'c7',
    kind: 'mcq',
    difficulty: 'medium',
    marks: 1,
    prompt: { text: 'Lakshmi has always valued the stock of Godavari Stationers in the same way. This year another method would show a higher profit, and Lakshmi wants to switch for that reason alone. Which convention does the switch break?' },
    conventions: [],
    hints: ['What would happen to a comparison of this year with last year?'],
    working: [{ title: 'Apply the idea', text: 'Figures of two years can be compared only if they are worked out in the same way.' }],
    explanation: 'Consistency. A method is changed for a good reason that is disclosed, not to lift one year’s profit.',
    options: [
      { id: 'a', text: 'Materiality' },
      { id: 'b', text: 'Full disclosure' },
      { id: 'c', text: 'Consistency' },
      { id: 'd', text: 'Conservatism' },
    ],
    answer: 'c',
    errors: [
      { value: 'd', mistake: 'Looked only at the higher profit.', why: 'Conservatism is about uncertain gains and losses. Here the trouble is that two years no longer compare.', key: true },
      { value: 'a', mistake: 'Thought the size of the change is the issue.', why: 'A large or a small switch made without a good reason breaks the same convention.' },
      { value: 'b', mistake: 'Thought telling readers would make the switch right.', why: 'Disclosure is needed when a method changes, but it does not turn a poor reason into a good one.' },
    ],
  },
];

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      'Lakshmi runs **Godavari Stationers**, a shop selling notebooks, pens and office supplies. Every day money comes in and goes out: cash sales, credit sales to schools, rent, salaries, purchases from suppliers. To know how the shop is doing, Lakshmi needs **accounting**.',
      'Accounting is the process of **identifying, measuring, recording, classifying, summarising, analysing, interpreting and communicating** financial information to the people who use it. Only transactions and events of a financial character, measurable in money, enter the books.',
      'Its objectives are to keep a systematic record, to work out the **profit or loss** for a period, to show the **financial position** (assets and liabilities) at the end of it, to help **protect the assets**, and to give **users** the information they need. Book-keeping is the recording part; accounting includes it and goes further.',
    ].join('\n\n'),
  },
  {
    type: 'steps',
    title: 'The accounting process',
    steps: [
      { title: 'Identify and measure', md: 'Pick out the financial transactions of the business and measure them in rupees. A gift to Lakshmi from a relative is not a business transaction.' },
      { title: 'Record', md: 'Write each transaction in the journal in date order.' },
      { title: 'Classify', md: 'Post the journal entries to ledger accounts, so that like items are grouped together.' },
      { title: 'Summarise', md: 'List the ledger balances in a trial balance and prepare the Profit and Loss Account and Balance Sheet.' },
      { title: 'Analyse and interpret', md: 'Study the figures: compare years, work out margins, explain what the results mean.' },
      { title: 'Communicate', md: 'Pass the information to its users: the owner, the bank, suppliers, the tax authorities.' },
    ],
  },
  { type: 'check', question: lessonChecks[0] as Question },
  {
    type: 'table',
    table: {
      caption: 'Concepts and conventions at a glance',
      head: ['Idea', 'What it says', 'At Godavari Stationers'],
      rows: [
        ['Business entity', 'The business is separate from its owner.', 'Lakshmi’s household bills paid by the shop are drawings.'],
        ['Money measurement', 'Only what can be measured in money is recorded.', 'The loyalty of the staff is not recorded.'],
        ['Periodicity', 'Results are reported for fixed periods.', 'Accounts are prepared for each year ending 31 March.'],
        ['Dual aspect', 'Every transaction has two equal effects.', 'Buying a computer for cash: one asset up, cash down.'],
        ['Accrual', 'Income when earned, expenses when incurred.', 'March salary unpaid on 31 March is still this year’s expense.'],
        ['Matching', 'A period’s costs are set against its revenue.', 'The cost of the notebooks sold is set against their sale.'],
        ['Realisation', 'A sale is revenue when the goods pass to the buyer.', 'An advance for May goods is not March revenue.'],
        ['Going concern', 'The business is expected to carry on.', 'Shelving is shown at cost less depreciation.'],
        ['Historical cost', 'Assets are recorded at what they cost.', 'Land stays at cost though its price has risen.'],
        ['Consistency', 'Policies are kept from year to year.', 'Inventory is valued the same way each year.'],
        ['Conservatism (prudence)', 'Provide for likely losses; do not anticipate gains.', 'Damaged diaries are written down to what they will fetch.'],
        ['Materiality', 'Small items can be treated simply.', 'A stapler is written off at once.'],
        ['Full disclosure', 'All significant information is disclosed.', 'A guarantee given for a supplier is set out in a note.'],
      ],
    },
  },
  {
    type: 'example',
    title: 'Accrual against cash: Godavari Stationers, 2026-27',
    md: [
      'In the year to 31 March 2027 the shop made cash sales of **₹ 3,40,000** and credit sales of **₹ 5,60,000**, of which ₹ 90,000 was still unpaid at the year-end. It also collected ₹ 45,000 for last year’s sales and received a ₹ 25,000 advance for goods to be delivered in May 2027.',
      '1. **Cash basis**: everything received, ₹ 3,40,000 + ₹ 5,15,000 + ₹ 25,000 = ₹ 8,80,000.',
      '2. **Accrual basis**: the sales earned in the year, ₹ 3,40,000 + ₹ 5,60,000 = **₹ 9,00,000**. Last year’s collections are left out, the unpaid sales are counted, and the advance waits until the goods are delivered.',
      'The accrual figure is the revenue of the year, because it measures what the shop earned, not when the cash happened to arrive.',
    ].join('\n'),
    table: {
      head: ['Item', 'Amount'],
      rows: [
        ['Cash sales', r(340000)],
        ['Credit sales (goods delivered)', r(560000)],
        ['Cash received from customers for credit sales', r(515000)],
        ['Of which, for last year’s sales', r(45000)],
        ['Advance for goods to be delivered in May 2027', r(25000)],
      ],
    },
  },
  {
    type: 'why',
    md: 'Why is prudence not a licence to understate? Prudence means caution when things are uncertain: a likely loss is provided for, and a hoped-for gain waits until it is realised. It does not allow a business to hide profit in secret reserves or to undervalue assets on purpose, because statements that are deliberately understated mislead users just as much as overstated ones.',
  },
  {
    type: 'text',
    md: [
      'The nine ideas from business entity to historical cost are **concepts**: assumptions on which the books rest. The last four, **consistency, conservatism, materiality and full disclosure**, are **conventions**: customs that guide how the statements are prepared.',
      'Three words are easily mixed up. **Book-keeping** records transactions and groups them in the ledger. **Accounting** includes book-keeping and goes on to statements, their meaning and their communication. **Accountancy** is the whole subject, the theory and the practice.',
      'The **users** who rely on them include management inside the business and, outside it, lenders, investors, suppliers, customers, employees, the government and the public.',
    ].join('\n\n'),
  },
  { type: 'check', question: lessonChecks[1] as Question },
  {
    type: 'why',
    md: 'Why does going concern support showing assets at cost less depreciation? A business that expects to carry on will use its shelving, computers and vans, not sell them tomorrow, so what they would fetch in a forced sale does not matter. If the business were about to close, that assumption would fail and the assets would be shown at what they are expected to realise.',
  },
];

// ---------------------------------------------------------------- cards

const card = (id: number, conceptId: string, front: string, back: string, example: string, usualMistake: string): Card => ({
  id: `${T}-k${String(id).padStart(2, '0')}`,
  conceptId,
  front,
  back,
  example,
  usualMistake,
});

const cards: Card[] = [
  card(1, 'c1', 'What is accounting?', 'The process of identifying, measuring, recording, classifying, summarising, analysing, interpreting and communicating financial information to its users.', 'A shop records its sales, posts them to ledger accounts, prepares statements and sends them to its bank.', 'Thinking accounting means only recording transactions.'),
  card(2, 'c1', 'The objectives of accounting', 'To keep a systematic record, find the profit or loss of a period, show the financial position, help protect the assets and give users the information they need.', 'The Profit and Loss Account shows the result; the Balance Sheet shows the position.', 'Treating accounting as a record of cash only.'),
  card(3, 'c1', 'Limitations of financial statements', 'They show assets mostly at cost, leave out what money cannot measure, rest on estimates, ignore changes in the value of money, and report on a past period.', 'Land bought years ago is still shown at its old cost.', 'Believing the Balance Sheet shows what the business is worth.'),
  card(4, 'c2', 'Internal and external users', 'Management is the internal user; lenders, investors, suppliers, customers, employees, the government and the public are external users.', 'A bank deciding on a loan is an external user.', 'Calling a regular supplier an internal user.'),
  card(5, 'c2', 'What the main users look for', 'Lenders: ability to pay interest and repay. Investors: risk and return. Suppliers: payment on time. Employees: job security and pay. Government: tax and policy.', 'A supplier selling on credit checks whether dues are paid on time.', 'Mixing up a lender with a supplier.'),
  card(6, 'c3', 'Book-keeping and accounting', 'Book-keeping identifies, records and posts transactions; accounting includes book-keeping and goes on to summarise, analyse, interpret and communicate.', 'Writing the journal is book-keeping; explaining a falling margin is accounting.', 'Saying accounting is a part of book-keeping.'),
  card(7, 'c3', 'Accountancy', 'The whole subject: the principles and the practice of accounting. Accounting is a part of it, and book-keeping is a part of accounting.', 'A course that teaches why and how accounts are kept is a course in accountancy.', 'Using accountancy as another word for book-keeping.'),
  card(8, 'c4', 'Business entity concept', 'The business is a separate accounting unit from its owner, so the owner’s personal transactions stay out of its books and capital is a liability of the business towards the owner.', 'The owner’s household bill paid by the shop is drawings.', 'Recording the owner’s personal expenses as business expenses.'),
  card(9, 'c4', 'Money measurement concept', 'Only transactions and events that can be expressed in money are recorded, and the rupee is treated as a stable unit.', 'The skill of the manager is not recorded.', 'Expecting the books to adjust for inflation.'),
  card(10, 'c4', 'Periodicity concept', 'The continuing life of a business is divided into fixed periods, usually a year, so that results can be measured and reported regularly.', 'Accounts are prepared for each year ending 31 March.', 'Thinking the business stops at the year-end.'),
  card(11, 'c4', 'Dual aspect concept', 'Every transaction has two equal effects, so assets always equal liabilities plus capital.', 'Assets ₹ 9,00,000 and liabilities ₹ 3,00,000 mean capital of ₹ 6,00,000.', 'Thinking every increase in an asset must increase capital.'),
  card(12, 'c5', 'Accrual concept', 'Income is recorded when earned and expenses when incurred, whether or not cash has moved.', 'March salary unpaid on 31 March is an expense of the year to 31 March.', 'Recording income only when cash is received.'),
  card(13, 'c5', 'Matching concept', 'The expenses incurred to earn a period’s revenue are set against that revenue in the same period.', 'Insurance paid for next year is carried forward as a prepaid expense.', 'Charging a cost to the year it was paid instead of the year it benefits.'),
  card(14, 'c5', 'Realisation concept', 'Revenue from a sale of goods is recognised when the goods are transferred to the buyer and the price can reasonably be collected, not when the order or the cash arrives.', 'An advance received in March for May goods is a liability on 31 March.', 'Recognising revenue on receiving the cash or the order.'),
  card(15, 'c6', 'Going concern concept', 'The business is expected to continue for the foreseeable future, so assets are shown at cost less depreciation; if it is to close, assets are shown at what they are expected to realise.', 'Machinery is not shown at its scrap value.', 'Thinking going concern means the business closes each year.'),
  card(16, 'c6', 'Historical cost concept', 'Assets are recorded at the cost of acquiring them, including the costs of bringing them into use, and are not restated to market value.', 'Land bought for ₹ 20,00,000 plus ₹ 1,20,000 stamp duty is recorded at ₹ 21,20,000.', 'Showing an asset at its current market value.'),
  card(17, 'c7', 'Consistency convention', 'The same accounting policies are used from year to year; a change is made only when a law or an accounting standard requires it or it gives a more appropriate presentation, and it is disclosed.', 'Inventory valued on the first-in, first-out basis every year.', 'Thinking a policy can never be changed.'),
  card(18, 'c7', 'Conservatism (prudence)', 'Provide for all known and likely losses, but do not recognise a gain until it is realised; never understate on purpose.', 'Inventory is shown at the lower of cost and net realisable value.', 'Using prudence to create secret reserves.'),
  card(19, 'c7', 'Materiality convention', 'An item is material if leaving it out or misstating it could influence users’ decisions; that depends on its nature as well as its amount.', 'A stapler is written off at once instead of being depreciated.', 'Judging materiality by amount alone.'),
  card(20, 'c7', 'Full disclosure convention', 'All significant information, including accounting policies and commitments such as guarantees, is disclosed in the statements or notes.', 'A guarantee for another company’s loan is set out in a note.', 'Thinking every small item must be shown separately.'),
  card(25, 'c7', 'Concepts and conventions: which is which?', 'Four ideas are conventions: conservatism, consistency, materiality and full disclosure. The others, such as entity, accrual and matching, are concepts.', 'Going concern is a concept; materiality is a convention.', 'Calling consistency a concept because it is important.'),
];

// ---------------------------------------------------------------- hand-written questions

function base(n: number, conceptId: string, kind: Question['kind'], difficulty: Question['difficulty'], marks: number) {
  return {
    id: `hw:${T}:${String(n).padStart(2, '0')}`,
    templateId: 'handwritten',
    topicId: T,
    conceptId,
    kind,
    difficulty,
    marks,
  };
}

const handwritten: Question[] = [
  {
    ...base(1, 'c3', 'tf', 'easy', 2),
    kind: 'tf',
    prompt: { text: `${TF_ASK}\n\nAnil, who has just joined Tapti Footwear, says that book-keeping and accounting mean exactly the same thing.` },
    conventions: [],
    hints: ['Where does book-keeping stop, and where does accounting stop?'],
    working: [{ title: 'Check the statement', text: 'Book-keeping records and posts; accounting goes on to summarise, analyse, interpret and communicate.' }],
    explanation: 'False. Book-keeping is only the recording part of accounting.',
    answer: false,
    reason: 'Book-keeping is the recording stage, while accounting includes it and goes on to summarise, analyse, interpret and communicate the results.',
    errors: [{ value: true, mistake: 'Thought book-keeping and accounting are the same.', why: 'Accounting is wider: it begins where book-keeping ends.', key: true }],
  },
  {
    ...base(2, 'c2', 'mcq', 'easy', 1),
    kind: 'mcq',
    prompt: { text: 'Which of the following is an internal user of the accounting information of Konkan Agro Ltd.?' },
    conventions: [],
    hints: ['Who uses the accounts from inside the company?'],
    working: [{ title: 'Apply the idea', text: 'Management runs the company and uses its accounts from inside; the others deal with it from outside.' }],
    explanation: 'Management is the internal user; lenders, suppliers and the government are external users.',
    options: [
      { id: 'a', text: 'The bank that has lent it money' },
      { id: 'b', text: 'Its management' },
      { id: 'c', text: 'A supplier of fertiliser on credit' },
      { id: 'd', text: 'The income tax department' },
    ],
    answer: 'b',
    errors: [
      { value: 'a', mistake: 'Thought a close lender is an internal user.', why: 'A bank is outside the company, however closely it follows the accounts.', key: true },
      { value: 'c', mistake: 'Thought a regular supplier is an internal user.', why: 'A supplier deals with the company from outside.' },
      { value: 'd', mistake: 'Thought a regulator with access to the accounts is internal.', why: 'The tax department is an external user.' },
    ],
  },
  {
    ...base(3, 'c4', 'mcq', 'easy', 1),
    kind: 'mcq',
    prompt: { text: 'The most experienced salesperson of Narmada Electricals resigns. The firm makes no entry in its books for this loss. Which accounting concept explains this?' },
    conventions: [],
    hints: ['Can the loss be expressed in rupees?'],
    working: [{ title: 'Apply the idea', text: 'The value of the salesperson’s experience cannot be measured in money, so nothing is recorded.' }],
    explanation: 'The money measurement concept: only what can be expressed in money is recorded.',
    options: [
      { id: 'a', text: 'Money measurement concept' },
      { id: 'b', text: 'Going concern concept' },
      { id: 'c', text: 'Business entity concept' },
      { id: 'd', text: 'Periodicity concept' },
    ],
    answer: 'a',
    errors: [
      { value: 'b', mistake: 'Thought the point is whether the business can continue.', why: 'The firm continues either way; the loss is left out because it cannot be put in rupees.', key: true },
      { value: 'c', mistake: 'Thought the salesperson is left out as a separate person.', why: 'The salesperson worked for the business; the reason is that the loss cannot be measured in money.' },
      { value: 'd', mistake: 'Thought the question is which year the loss belongs to.', why: 'No year would record it, because it cannot be measured in money.' },
    ],
  },
  {
    ...base(4, 'c5', 'numeric', 'medium', 2),
    kind: 'numeric',
    prompt: {
      text: 'Gomti Book Depot earns commission on sales it arranges for a wholesaler. From the details below, find the commission income of the firm for the year ended 31 March 2027.',
      tables: [
        {
          head: ['Item', 'Amount'],
          rows: [
            ['Commission received during the year', r(84000)],
            ['Of which, for the year ended 31 March 2026', r(9000)],
            ['Commission earned this year but not yet received', r(12000)],
          ],
        },
      ],
    },
    conventions: [FY_END, ACCRUAL_BASIS, WHOLE_RUPEES],
    hints: ['Income belongs to the year in which it is earned.', 'Take out last year’s commission and add what is earned but not received.'],
    working: [{ title: 'Commission earned in the year', text: `${r(84000)} − ${r(9000)} + ${r(12000)} = ${r(87000)}` }],
    explanation: `Under the accrual concept the income is what was earned in the year: ${r(87000)}.`,
    unit: 'rupees',
    answer: 87000,
    tolerance: 0,
    display: r(87000),
    errors: [
      { value: 84000, mistake: 'Took the commission received in the year.', why: 'That is the cash basis; the accrual basis counts what was earned in the year.', key: true },
      { value: 96000, mistake: 'Added the commission due but kept last year’s commission in.', why: 'The ₹ 9,000 was earned last year and belongs to that year.' },
      { value: 75000, mistake: 'Took out last year’s commission but forgot the commission due.', why: 'Commission earned this year is income of this year even if not yet received.' },
    ],
  },
  {
    ...base(5, 'c6', 'mcq', 'medium', 1),
    kind: 'mcq',
    prompt: { text: 'The owner of Vindhya Tiles has decided to close the business within two months and sell all its assets. On what basis should the assets now be shown?' },
    conventions: [],
    hints: ['Does the going concern assumption still hold?'],
    working: [{ title: 'Apply the idea', text: 'The business is not going to continue, so the going concern assumption fails and assets are shown at what they are expected to realise.' }],
    explanation: 'At the amounts they are expected to realise, because the going concern assumption no longer holds.',
    options: [
      { id: 'a', text: 'At cost less depreciation, as before' },
      { id: 'b', text: 'At the amounts they are expected to realise' },
      { id: 'c', text: 'At original cost, with no depreciation' },
      { id: 'd', text: 'At the cost of replacing them' },
    ],
    answer: 'b',
    errors: [
      { value: 'a', mistake: 'Kept the going concern basis for a business that is closing.', why: 'Cost less depreciation assumes the assets will go on being used; they are about to be sold.', key: true },
      { value: 'c', mistake: 'Thought closing means going back to original cost.', why: 'Original cost tells nothing about what the assets will fetch now.' },
      { value: 'd', mistake: 'Used what it would cost to buy the assets again.', why: 'A closing business will sell its assets, not replace them.' },
    ],
  },
  {
    ...base(6, 'c7', 'mcq', 'medium', 1),
    kind: 'mcq',
    prompt: { text: `The closing inventory of Malabar Spice House cost ${r(240000)}. Because part of it has lost its aroma, it can now be sold for only ${r(210000)} after selling expenses. At what amount should the inventory be shown?` },
    conventions: ['Inventory is valued at the lower of cost and net realisable value.'],
    hints: ['Take the lower of cost and net realisable value.'],
    working: [{ title: 'Apply the idea', text: `Lower of ${r(240000)} and ${r(210000)} = ${r(210000)}` }],
    explanation: `${r(210000)}. Prudence requires the expected loss of ${r(30000)} to be recognised now.`,
    options: [
      { id: 'a', text: r(240000) },
      { id: 'b', text: r(210000) },
      { id: 'c', text: r(225000) },
      { id: 'd', text: r(30000) },
    ],
    answer: 'b',
    errors: [
      { value: 'a', mistake: 'Kept the inventory at cost.', why: 'When net realisable value is below cost, prudence requires the lower figure.', key: true },
      { value: 'c', mistake: 'Took the average of cost and net realisable value.', why: 'The rule is the lower of the two, not a figure in between.' },
      { value: 'd', mistake: 'Gave the write-down instead of the value.', why: 'The ₹ 30,000 is the loss; the inventory itself is shown at ₹ 2,10,000.' },
    ],
  },
  {
    ...base(9, 'c7', 'mcq', 'complex', 1),
    kind: 'mcq',
    prompt: { text: `Shivalik Tools Ltd. faces a claim of ${r(600000)} that it will probably have to pay. It also expects to win ${r(900000)} in a case of its own that is still being heard. Which treatment follows conservatism?` },
    conventions: [],
    hints: ['Treat the likely loss and the hoped-for gain separately.', 'When is each of them brought into the accounts?'],
    working: [{ title: 'Apply the idea', text: 'A likely loss is provided for at once. A gain waits until it is realised.' }],
    explanation: `Provide for the loss of ${r(600000)} and leave the gain out. The two are never set off against each other.`,
    options: [
      { id: 'a', text: 'Provide for the claim, and leave out the expected win' },
      { id: 'b', text: 'Leave out both until the two cases are decided' },
      { id: 'c', text: 'Provide for the claim, and record the expected win' },
      { id: 'd', text: `Record only the net gain of ${r(300000)} on the two cases` },
    ],
    answer: 'a',
    errors: [
      { value: 'c', mistake: 'Treated a likely gain like a likely loss.', why: 'The win is only a hope until the case is decided, so it is not recorded.', key: true },
      { value: 'b', mistake: 'Made the loss wait as well.', why: 'A loss that is likely is provided for now; only the gain waits.' },
      { value: 'd', mistake: 'Set the loss off against the gain.', why: 'The set-off would bring in a gain that has not been realised and hide the loss.' },
    ],
  },
  {
    ...base(10, 'c4', 'mcq', 'medium', 1),
    kind: 'mcq',
    prompt: { text: `The assets of Sahyadri Hardware come to ${r(840000)} and it owes outsiders ${r(260000)}. The owner then pays a household bill of ${r(20000)} from the shop’s cash. What is the capital of the firm now?` },
    conventions: [],
    hints: ['Find the capital before the household bill was paid.', 'A household bill paid by the shop is drawings.'],
    working: [
      { title: 'Capital before', text: `${r(840000)} − ${r(260000)} = ${r(580000)}` },
      { title: 'After the drawings', text: `${r(580000)} − ${r(20000)} = ${r(560000)}` },
    ],
    explanation: `${r(560000)}. Cash falls by ${r(20000)}, and because the bill is personal, capital falls by the same amount.`,
    options: [
      { id: 'a', text: r(580000) },
      { id: 'b', text: r(560000) },
      { id: 'c', text: r(820000) },
      { id: 'd', text: r(600000) },
    ],
    answer: 'b',
    errors: [
      { value: 'a', mistake: 'Left out the household bill because it is personal.', why: 'The bill is personal, but it was paid from the shop’s cash. That is a withdrawal, which reduces capital.', key: true },
      { value: 'c', mistake: 'Deducted the bill from the assets and stopped there.', why: 'The amount owed to outsiders must also be taken away to find the capital.' },
      { value: 'd', mistake: 'Added the drawings to the capital.', why: 'Money taken out by the owner makes the owner’s claim smaller, not larger.' },
    ],
  },
];

// ---------------------------------------------------------------- ladder

const hw = (...ns: number[]) => ns.map((n) => `hw:${T}:${String(n).padStart(2, '0')}`);

const ladder = [
  lessonLevel(T, 1, 'Lesson: what accounting is and the ideas behind it'),
  cardsLevel(T, 2, 'Cards: concepts and conventions'),
  questionLevel(T, 3, 'recognition', 'What accounting is and who uses it', 10, 0.8, {
    kinds: ['mcq', 'tf'],
    difficulty: ['easy'],
    handwrittenIds: hw(1, 2, 3),
  }),
  questionLevel(T, 4, 'practice', 'The basic concepts', 8, 0.7, {
    kinds: ['mcq', 'tf', 'numeric'],
    difficulty: ['easy', 'medium'],
    conceptIds: ['c4', 'c5', 'c6'],
    handwrittenIds: hw(5),
  }),
  questionLevel(T, 5, 'guided', 'Accrual, matching and prudence in numbers', 6, 0.7, {
    kinds: ['mcq', 'tf', 'numeric'],
    difficulty: ['medium', 'complex'],
    conceptIds: ['c5', 'c7'],
    handwrittenIds: hw(4),
  }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'The conventions and the entity', 6, 0.7, {
    templateIds: ['A01.mcq-which-convention', 'A01.numeric-inventory-lower-mcq', 'A01.mcq-concept-or-convention', 'A01.mcq-entity-profit'],
    handwrittenIds: hw(6, 10),
  }),
  questionLevel(T, 7, 'medium', 'Users, records and the going concern', 6, 0.7, {
    templateIds: ['A01.tf-users-pair', 'A01.mcq-bookkeeping-or-accounting', 'A01.tf-bookkeeping', 'A01.tf-going-concern-cost-pair', 'A01.mcq-realisation-point'],
  }),
  questionLevel(T, 8, 'complex', 'Which idea is broken?', 6, 0.7, {
    kinds: ['mcq', 'tf'],
    difficulty: ['complex'],
    handwrittenIds: hw(9),
  }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 10, 0.7, {
    kinds: ['mcq', 'tf', 'numeric'],
    difficulty: ['easy', 'medium', 'complex'],
  }),
  questionLevel(T, 10, 'challenge', 'Challenge', 10, 0.6, {
    kinds: ['mcq', 'tf', 'numeric'],
    difficulty: ['medium', 'complex'],
  }),
];

// ---------------------------------------------------------------- glossary

const glossary = [
  { term: 'Accounting', definition: 'The process of identifying, measuring, recording, classifying, summarising, analysing, interpreting and communicating financial information to its users.' },
  { term: 'Book-keeping', definition: 'The recording part of accounting: identifying transactions, recording them in the journal and posting them to the ledger.' },
  { term: 'Accountancy', definition: 'The whole subject: the theory and the practice of accounting.' },
  { term: 'Internal user', definition: 'A user inside the business, such as management, who uses accounting information to plan, control and decide.' },
  { term: 'External user', definition: 'A user outside the business, such as a lender, investor, supplier, customer, employee, the government or the public.' },
  { term: 'Business entity concept', definition: 'The business is treated as separate from its owner.' },
  { term: 'Money measurement concept', definition: 'Only transactions and events that can be expressed in money are recorded.' },
  { term: 'Periodicity concept', definition: 'The life of a business is divided into fixed periods for measuring and reporting results.' },
  { term: 'Dual aspect concept', definition: 'Every transaction has two equal effects, so assets equal liabilities plus capital.' },
  { term: 'Accrual concept', definition: 'Income is recorded when earned and expenses when incurred, whether or not cash has moved.' },
  { term: 'Matching concept', definition: 'The expenses of earning a period’s revenue are set against that revenue.' },
  { term: 'Realisation concept', definition: 'Revenue from a sale of goods is recognised when the goods are transferred to the buyer.' },
  { term: 'Going concern concept', definition: 'The business is expected to continue for the foreseeable future, with no intention or need to close down.' },
  { term: 'Historical cost concept', definition: 'Assets are recorded at the cost of acquiring them and are not restated to market value.' },
  { term: 'Conservatism (prudence)', definition: 'Caution under uncertainty: likely losses are provided for, gains are not anticipated, and nothing is understated on purpose.' },
  { term: 'Materiality', definition: 'An item is material if its omission or misstatement could influence the decisions of users.' },
  { term: 'Net realisable value', definition: 'The estimated selling price of inventory less the estimated costs of completing and selling it.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P02',
    unitId: 'P02-M1',
    unitTitle: 'Accounting fundamentals',
    title: 'Meaning and scope of accounting; concepts, principles and conventions',
    summary: 'What accounting is and who uses it, how book-keeping, accounting and accountancy differ, and the concepts and conventions behind every set of accounts.',
    theory: true,
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
