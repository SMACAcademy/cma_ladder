/**
 * F13 Fund flow statement: the topic pack. Funds as working capital, the schedule of changes, funds from operations,
 * the two ways to treat tax and dividend, hidden figures, the statement, and how it differs from a cash flow statement.
 */
import { formatRupees as r } from '@/engine/math/money';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';

const T = 'F13';

const concepts: Concept[] = [
  { id: 'c1', title: 'Funds: flow or no flow', oneLiner: 'Funds flow when one side of a deal is a current item and the other is not.', links: ['c2', 'c6'] },
  { id: 'c2', title: 'Schedule of working capital', oneLiner: 'List each current item in both years, and add up the effects.', links: ['c1', 'c4'] },
  { id: 'c3', title: 'Funds from operations', oneLiner: 'Profit, cleared of charges and incomes that moved no working capital in trading.', links: ['c4', 'c6'] },
  { id: 'c4', title: 'Tax and dividend: current or not', oneLiner: 'Two accepted treatments. Pick one, state it, and use it all through.', links: ['c2', 'c3'] },
  { id: 'c5', title: 'Figures hidden in accounts', oneLiner: 'Rebuild the asset account to find what was bought or charged.', links: ['c3', 'c6'] },
  { id: 'c6', title: 'The fund flow statement', oneLiner: 'Sources less applications give the change in working capital.', links: ['c1', 'c3', 'c7'] },
  { id: 'c7', title: 'Beside the cash flow statement', oneLiner: 'Funds are wider than cash, so the two can move in different directions.', links: ['c1', 'c6'] },
];

// ---------------------------------------------------------------- the worked example

/** One year of Nandini Ltd. Used by the lesson and worked again by the test. */
export const YEAR = {
  opening: { capital: 500_000, surplus: 80_000, tax: 40_000, creditors: 90_000, plant: 400_000, stock: 150_000, debtors: 110_000, bank: 50_000 },
  closing: { capital: 600_000, surplus: 140_000, tax: 45_000, creditors: 110_000, plant: 500_000, stock: 190_000, debtors: 135_000, bank: 70_000 },
  taxPaid: 38_000, dividend: 25_000, depreciation: 50_000, book: 20_000, price: 26_000,
} as const;
const [A, B] = [YEAR.opening, YEAR.closing];
const wc = (x: { stock: number; debtors: number; bank: number; creditors: number }) => x.stock + x.debtors + x.bank - x.creditors;
const charge = B.tax + YEAR.taxPaid - A.tax;
const gain = YEAR.price - YEAR.book;
const ffo = B.surplus - A.surplus + charge + YEAR.dividend + YEAR.depreciation - gain;
const bought = B.plant + YEAR.depreciation + YEAR.book - A.plant;
const sources = ffo + (B.capital - A.capital) + YEAR.price;
const uses = bought + YEAR.taxPaid + YEAR.dividend;
export const RESULT = { charge, ffo, bought, sources, uses, rise: wc(B) - wc(A) };

const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c1',
    difficulty: 'easy',
    text: 'Funds mean working capital. Which of these deals moves funds?',
    hints: ['Look for one current item and one that is not current.'],
    working: 'A sale of land on credit brings in debtors (current) for land (not current).',
    explanation: 'The other deals exchange two current items or two long-term items.',
    choices: [
      ['Debtors pay their bills by cheque', 'Took a receipt of cash for a flow of funds.', 'Cash and debtors are both current.', 'key'],
      ['Debentures are changed into shares', 'Took any change in capital for a flow.', 'Both are long-term items.'],
      'Land is sold on two months’ credit',
      ['Stock is bought on one month’s credit', 'Forgot the creditors.', 'Stock and creditors rise together.'],
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'medium',
    text: 'A company treats its provision for tax as a current liability. Which step belongs to this treatment?',
    hints: ['Where does the provision stand if it is part of working capital?'],
    working: 'The provision is in working capital, so both its balances go into the schedule.',
    explanation: 'The other steps belong to the treatment in which the provision is not current.',
    choices: [
      ['Add back the provision made to find funds from operations', 'Used a step of the other treatment.', 'Making the provision has already lowered working capital.', 'key'],
      ['Show the tax that was paid as an application of funds', 'Used a step of the other treatment.', 'The payment clears a current liability, so no funds flow.'],
      ['Leave both of its balances out of the schedule', 'Used a step of the other treatment.', 'A current liability has to be in the schedule.'],
      'Put both of its balances into the schedule',
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**What are funds?**',
      'A family buys a house partly with savings kept for the monthly bills. The house is theirs, but the next bills are harder to pay. A business can do the same, and a balance sheet does not show it at once. The **fund flow statement** does.',
      'Here **funds** mean **working capital**: current assets less current liabilities. The statement explains why working capital changed in the year.',
      '',
      '**The rule of flow.** Funds flow only if a deal touches a current item on one side and a long-term item on the other.',
      '- **Source**: shares issued for cash, a long-term loan taken, a machine sold, and profit from operations.',
      '- **Application**: plant bought, debentures redeemed, dividends paid, and a loss from operations.',
      '- **No flow**: debtors pay (current for current), or land is bought for shares (long-term for long-term).',
    ].join('\n'),
  },
  {
    type: 'steps',
    title: 'Three statements, in this order',
    steps: [
      { title: 'Schedule of changes in working capital', md: 'List each current asset and current liability in both years. More of a current asset raises working capital. More of a current liability lowers it. Fixed assets and long-term loans stay out.' },
      { title: 'Funds from operations', md: 'Net profit, or the rise in the profit and loss balance with transfers and dividends added back. **Add** depreciation, goodwill written off and losses on fixed assets. **Take off** profits on fixed assets, and dividends or interest that did not come from trading.' },
      { title: 'Hidden figures', md: 'Plant bought at book value = closing + depreciation + book value sold − opening. If the account is kept at **cost**, use the cost of the machine sold, and find the depreciation from its own account.' },
      { title: 'Fund flow statement', md: 'List sources and applications. Sources less applications must agree with the schedule. The **whole price** of an asset sold is a source.' },
    ],
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'table',
    table: {
      caption: 'Provision for tax: two accepted treatments',
      head: ['Step', 'Not a current liability', 'A current liability'],
      rows: [
        ['Schedule of working capital', 'Leave it out', 'Put both balances in'],
        ['Funds from operations', 'Add back the provision made', 'Do not add it back'],
        ['Applications', 'Show the tax paid', 'Do not show the tax paid'],
      ],
    },
  },
  {
    type: 'text',
    md: [
      '**Dividend.** A provision for dividend in an exam question follows the same table, with last year’s dividend as the payment. An **interim** dividend is simpler: add it back to the rise in the profit and loss balance, and show it as an application.',
      'Under AS 4, a dividend proposed after the balance sheet date is not a liability on that date. So a present-day balance sheet has no such provision, and the dividend appears in the year in which it is paid. If a question still prints one, use the treatment that the question states. If it states none, choose one and write it down.',
    ].join('\n'),
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'example',
    title: 'Worked example: Nandini Ltd',
    md: [
      `Balances of last year and this year: share capital ${r(A.capital)} and ${r(B.capital)}, profit and loss ${r(A.surplus)} and ${r(B.surplus)}, provision for tax ${r(A.tax)} and ${r(B.tax)}, creditors ${r(A.creditors)} and ${r(B.creditors)}, plant at book value ${r(A.plant)} and ${r(B.plant)}, stock ${r(A.stock)} and ${r(B.stock)}, debtors ${r(A.debtors)} and ${r(B.debtors)}, bank ${r(A.bank)} and ${r(B.bank)}.`,
      `Tax of ${r(YEAR.taxPaid)} and an interim dividend of ${r(YEAR.dividend)} were paid. Depreciation was ${r(YEAR.depreciation)}. Plant with a book value of ${r(YEAR.book)} was sold for ${r(YEAR.price)}. The provision for tax is **not** treated as a current liability.`,
    ].join('\n'),
    table: {
      caption: 'Working and fund flow statement of Nandini Ltd',
      head: ['Particulars', 'Working', 'Amount'],
      rows: [
        ['Rise in working capital', '2,85,000 − 2,20,000', r(RESULT.rise)],
        ['Provision for tax made', '45,000 + 38,000 − 40,000', r(charge)],
        ['Funds from operations', '60,000 + 43,000 + 25,000 + 50,000 − 6,000', r(ffo)],
        ['Plant bought', '5,00,000 + 50,000 + 20,000 − 4,00,000', r(bought)],
        ['**Sources**', '1,72,000 + 1,00,000 + 26,000', r(sources)],
        ['**Applications**', '1,70,000 + 38,000 + 25,000', r(uses)],
        ['**Sources less applications**', '2,98,000 − 2,33,000', r(sources - uses)],
      ],
    },
  },
  {
    type: 'why',
    md: [
      '**Why can funds rise while the bank balance falls?**',
      `Working capital counts goods and unpaid bills as well as money. In Nandini Ltd, working capital rose by ${r(RESULT.rise)}, but the bank balance rose by only ${r(B.bank - A.bank)}. The rest went into stock and debtors.`,
      'So a fund flow statement suits the question “were long-term needs met by long-term money?”. A cash flow statement suits the question “can we pay our bills?”. AS 3 and Ind AS 7 ask companies for the second one. The first is a tool for managers and lenders. It rests on past balance sheets, and it does not show how the mix within working capital changed.',
    ].join('\n'),
  },
];

// ---------------------------------------------------------------- cards

const card = cardMaker(T);
const cards = [
  card('c1', 'When do funds flow?', 'When one side of a deal is a current item and the other is not.', 'Shares issued for cash: a source.', 'Calling every receipt of cash a source.'),
  card('c1', 'Asset bought by issuing shares', 'No flow of funds. Both sides are long-term items.', 'Land of ₹ 5 lakh for shares of ₹ 5 lakh.', 'Showing a source and an application.'),
  card('c1', 'Machine sold on short credit', 'A source at once, as debtors are current. Cash comes later.', 'Sold for ₹ 2 lakh, payable in two months.', 'Waiting for the cash before showing the source.'),
  card('c2', 'Sign of a current liability', 'If it rises, working capital falls. If it falls, working capital rises.', 'Creditors up by ₹ 20,000: working capital down by ₹ 20,000.', 'Adding a rise in creditors.'),
  card('c2', 'What stays out of the schedule', 'Fixed assets, long-term investments, long-term loans, share capital and reserves.', 'Plant and debentures.', 'Listing every balance that changed.'),
  card('c3', 'Funds from operations', 'Net profit + depreciation + amounts written off + losses on fixed assets − profits on fixed assets − other non-trading income.', '3 + 0.8 + 0.2 − 0.1 = ₹ 3.9 lakh.', 'Adding a profit on sale.'),
  card('c3', 'Starting from the profit and loss balance', 'Take the rise in the balance. Add transfers to reserves and dividends, then adjust as usual.', 'Rise 60 + reserve 20 + dividend 25.', 'Starting from the closing balance.'),
  card('c4', 'Tax provision not current', 'Out of the schedule. Add back the provision made. Show the tax paid as an application.', 'Made 43, paid 38.', 'Adding back the tax paid.'),
  card('c4', 'Tax provision current', 'Both balances go into the schedule. No adding back, and no application.', 'Balances of 40 and 45 are in the schedule.', 'Also showing the tax paid.'),
  card('c4', 'Dividend proposed after the year end', 'Not a liability on the balance sheet date under AS 4. It takes funds in the year in which it is paid.', 'Proposed in May 2027 for 2026-27: paid in 2027-28.', 'Showing it as a current liability on 31 March.'),
  card('c5', 'Plant bought, account at book value', 'Closing + depreciation + book value sold − opening.', '500 + 50 + 20 − 400 = 170.', 'Leaving out the depreciation.'),
  card('c5', 'Plant bought, account at cost', 'Closing + cost of plant sold − opening.', '9 + 1 − 7 = ₹ 3 lakh.', 'Using the book value of the plant sold.'),
  card('c5', 'Depreciation of the year', 'Closing balance written off + the part on plant sold − opening balance.', '3.0 + 0.6 − 2.6 = ₹ 1 lakh.', 'Taking the change in the balance.'),
  card('c6', 'Fall in working capital', 'It stands beside the sources: working capital itself paid for some of the applications.', 'Applications 54, sources 48, fall 6.', 'Treating a fall as an application.'),
  card('c7', 'From funds to cash from operations', 'Funds from operations − rise in stock and debtors + rise in creditors.', '4.2 − 1.9 − 1.8 + 0.25 = ₹ 0.75 lakh.', 'Taking the two for the same figure.'),
  card('c7', 'Who asks for which statement?', 'AS 3 and Ind AS 7 deal with cash flows. No accounting standard in force asks for a fund flow statement.', 'A bank may still ask for one before it lends.', 'Saying that AS 3 asks for both.'),
];

// ---------------------------------------------------------------- hand-written questions

const written: WrittenQuestion[] = [
  {
    conceptId: 'c4',
    difficulty: 'complex',
    text: 'Provision for tax was ₹ 50,000 last year and is ₹ 70,000 now. Tax of ₹ 60,000 was paid. The trainee treats the provision as a current liability, but also shows the tax paid as an application. By how much do the trainee’s sources less applications differ from the schedule?',
    hints: ['Does the payment change working capital on this basis?'],
    working: 'On this basis the payment moves no funds. The trainee took off ₹ 60,000 too much.',
    explanation: 'The charge of ₹ 80,000 had already lowered funds from operations. Taking off the payment counts tax twice.',
    choices: [
      ['₹ 80,000', 'Took the charge of the year.', 'The charge is treated correctly. The payment is the item that should not be there.', 'key'],
      ['₹ 20,000', 'Took the change in the provision.', 'That change is rightly in the schedule.'],
      '₹ 60,000',
      ['Nothing, as both agree', 'Thought that the payment is an application on either basis.', 'It clears a current liability, so working capital stays the same.'],
    ],
  },
  {
    conceptId: 'c1',
    difficulty: 'medium',
    text: 'A company took over a small business and issued shares of ₹ 12,00,000 for it. It received plant of ₹ 9,00,000, stock of ₹ 4,00,000 and debtors of ₹ 1,50,000, and took over creditors of ₹ 2,50,000. What is the source of funds?',
    conventions: ['Funds mean working capital.'],
    hints: ['Which of the items taken over are current?'],
    working: 'Working capital taken over = 4,00,000 + 1,50,000 − 2,50,000 = ₹ 3,00,000.',
    explanation: 'Shares given for the plant move no funds. Only the shares given for net current assets do.',
    choices: [
      ['₹ 12,00,000', 'Took all the shares issued.', 'Shares of ₹ 9,00,000 were given for plant, which is not a current item.', 'key'],
      ['₹ 5,50,000', 'Left out the creditors.', 'The company also took over ₹ 2,50,000 of current debts.'],
      ['Nil, as no cash came in', 'Took funds for cash.', 'Stock and debtors are part of working capital.'],
      '₹ 3,00,000',
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'medium',
    text: 'Investments stood at ₹ 2,00,000 last year and ₹ 2,40,000 now. During the year, investments that had cost ₹ 50,000 were sold at a profit of 20% on cost. What goes into the fund flow statement?',
    conventions: ['These are long-term investments, kept at cost.'],
    hints: ['Find the price, then rebuild the account at cost.'],
    working: 'Price: 50,000 × 1.2 = ₹ 60,000. Bought: 2,40,000 + 50,000 − 2,00,000 = ₹ 90,000.',
    explanation: 'The profit of ₹ 10,000 is taken off in funds from operations, as it is inside the price.',
    choices: [
      ['Source ₹ 50,000 and application ₹ 90,000', 'Took the cost for the price.', 'They were sold at a profit of ₹ 10,000.', 'key'],
      'Source ₹ 60,000 and application ₹ 90,000',
      ['Application ₹ 40,000 only', 'Took the change in the balance.', 'A sale and a purchase are both hidden in it.'],
      ['Source ₹ 60,000 and application ₹ 1,00,000', 'Took the price out of an account kept at cost.', 'The investments left the account at ₹ 50,000.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'complex',
    text: 'In three years a company bought plant for ₹ 90 lakh. Funds from operations were ₹ 55 lakh, dividends ₹ 15 lakh, and a five-year loan brought ₹ 20 lakh. Working capital was ₹ 45 lakh at the start. Which statement is right?',
    hints: ['Set all sources against all applications.'],
    working: 'Sources 55 + 20 = 75. Applications 90 + 15 = 105. Working capital falls by ₹ 30 lakh, to ₹ 15 lakh.',
    explanation: 'A third of the cost of the plant came out of working capital. If this goes on, the company will find it hard to pay its creditors.',
    choices: [
      ['Working capital rose by ₹ 30 lakh, as plant is an asset', 'Turned the direction round.', 'Plant is not a current asset. Buying it uses funds.', 'key'],
      ['Working capital is now ₹ 30 lakh, after a fall of ₹ 15 lakh', 'Left out the dividends.', 'Dividends of ₹ 15 lakh are an application as well.'],
      ['Working capital stayed the same, as all plant was paid for', 'Did not ask who paid.', 'Sources of ₹ 75 lakh could not pay for applications of ₹ 105 lakh.'],
      'Working capital fell by ₹ 30 lakh, and it is now ₹ 15 lakh',
    ],
  },
  {
    conceptId: 'c3',
    difficulty: 'easy',
    text: 'A company made a net loss of ₹ 40,000 after depreciation of ₹ 95,000 and a loss of ₹ 5,000 on an old machine. What does the fund flow statement show for operations?',
    hints: ['Add back the charges that moved no working capital.'],
    working: '−40,000 + 95,000 + 5,000 = ₹ 60,000.',
    explanation: 'A business can make a loss and still bring in funds, because depreciation is charged without using any.',
    choices: [
      ['An application of ₹ 40,000', 'Took the loss as a use of funds.', 'The loss holds charges that used no funds.', 'key'],
      'A source of ₹ 60,000',
      ['A source of ₹ 1,40,000', 'Read the net loss as a profit.', 'Start from minus ₹ 40,000.'],
      ['A source of ₹ 55,000', 'Left out the loss on the machine.', 'It lowered the profit, but it is not a trading loss.'],
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

// ---------------------------------------------------------------- ladder

const ladder = [
  lessonLevel(T, 1, 'Lesson: what paid for what?'),
  cardsLevel(T, 2, 'Cards: flow, signs and treatments'),
  questionLevel(T, 3, 'recognition', 'Flow or no flow', 10, 0.8, {
    templateIds: ['F13.flow-or-no-flow', 'F13.match-the-change-and-its-meaning', 'F13.true-funds-and-cash', 'F13.tf-funds'],
  }),
  questionLevel(T, 4, 'practice', 'Single figures', 10, 0.7, { kinds: ['mcq'], difficulty: ['easy'], handwrittenIds: hwIds(T, 5) }),
  questionLevel(T, 5, 'guided', 'Building funds from operations', 8, 0.7, {
    templateIds: ['F13.place-of-the-item', 'F13.funds-from-operations-simple', 'F13.funds-from-the-rise-in-surplus', 'F13.change-in-working-capital'],
  }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Tax, dividend and hidden figures', 10, 0.7, {
    templateIds: ['F13.tax-and-dividend-applied', 'F13.machinery-bought-at-cost', 'F13.true-tax-and-dividend', 'F13.working-capital-with-provisions'],
    handwrittenIds: hwIds(T, 3),
  }),
  questionLevel(T, 7, 'medium', 'Deals, statement and cash', 10, 0.7, {
    templateIds: ['F13.what-one-deal-does-to-funds', 'F13.missing-long-term-loan', 'F13.from-funds-to-cash-from-operations', 'F13.reading-the-statement'],
    handwrittenIds: hwIds(T, 2),
  }),
  questionLevel(T, 8, 'complex', 'Harder questions', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 1, 4) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 180 }),
];

const glossary = [
  { term: 'Funds', definition: 'In this statement, working capital: current assets less current liabilities.' },
  { term: 'Flow of funds', definition: 'A change in working capital caused by a deal with a long-term item or with the owners.' },
  { term: 'Fund flow statement', definition: 'A statement of the sources and applications of funds in a period.' },
  { term: 'Source of funds', definition: 'A deal that raises working capital, such as an issue of shares for cash.' },
  { term: 'Application of funds', definition: 'A deal that lowers working capital, such as the purchase of plant.' },
  { term: 'Schedule of changes in working capital', definition: 'A list of all current items in two years, with the effect of each change.' },
  { term: 'Funds from operations', definition: 'What trading added to working capital: profit cleared of items that moved no funds in trading.' },
  { term: 'Interim dividend', definition: 'A dividend paid in the course of a year, before the final accounts are ready.' },
  { term: 'Provision for tax', definition: 'The sum set aside for tax on the profit of a year until the tax is settled.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P11',
    unitId: 'P11-M3',
    unitTitle: 'Tools for financial analyses',
    title: 'Fund flow statement',
    summary:
      'What funds are and when they flow, the schedule of changes in working capital, funds from operations, the two accepted ways to treat provisions for tax and dividend, purchases and depreciation hidden in the asset accounts, the statement of sources and applications, and how it differs in use from a cash flow statement.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
