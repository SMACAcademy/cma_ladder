/**
 * F14 Cash flow statement and its analysis: the topic pack. The three groups of AS 3, both methods, plant and shares
 * with a part that is not in cash, the places that change for a finance company, Ind AS 7, and what the flows tell.
 */
import { formatRupees as r } from '@/engine/math/money';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';

const T = 'F14';

const concepts: Concept[] = [
  { id: 'c1', title: 'Cash and the three groups', oneLiner: 'Operating, investing and financing flows add up to the change in cash and cash equivalents.', links: ['c2', 'c3'] },
  { id: 'c2', title: 'Interest, dividends and tax', oneLiner: 'Their place depends on whether money is the trade of the enterprise.', links: ['c1', 'c6', 'c8'] },
  { id: 'c3', title: 'The indirect method', oneLiner: 'Start from profit, take out what is not operating cash, then follow working capital.', links: ['c4', 'c5'] },
  { id: 'c4', title: 'The direct method', oneLiner: 'Cash from customers less cash to suppliers, staff and the tax office.', links: ['c3'] },
  { id: 'c5', title: 'Investing: plant and deals without cash', oneLiner: 'Rebuild the asset account, and leave out what was paid for in shares.', links: ['c3', 'c6'] },
  { id: 'c6', title: 'Financing flows', oneLiner: 'Shares, loans, interest and dividends, with premiums and without bonus shares.', links: ['c2', 'c5'] },
  { id: 'c7', title: 'Reading the statement', oneLiner: 'Free cash flow, cash ratios and the pattern of the three groups.', links: ['c1', 'c3'] },
  { id: 'c8', title: 'AS 3 and Ind AS 7', oneLiner: 'Alike in method and in most places, different on a few points.', links: ['c2'] },
];

// ---------------------------------------------------------------- the worked example

/** One year of Sindhu Ltd, built from its flows. Used by the lesson and worked again by the test. */
export const YEAR = {
  profit: 500_000, depreciation: 120_000, interest: 40_000, gain: 15_000, stockUp: 60_000, debtorsUp: 35_000, creditorsUp: 20_000, tax: 130_000,
  plant: 280_000, sold: 65_000, dividendIn: 5_000,
  shares: 100_000, repaid: 120_000, dividendOut: 90_000, open: 45_000,
} as const;
const Y = YEAR;
export const FLOWS = {
  before: Y.profit + Y.depreciation + Y.interest - Y.gain - Y.dividendIn,
  operating: Y.profit + Y.depreciation + Y.interest - Y.gain - Y.dividendIn - Y.stockUp - Y.debtorsUp + Y.creditorsUp - Y.tax,
  investing: -Y.plant + Y.sold + Y.dividendIn,
  financing: Y.shares - Y.repaid - Y.interest - Y.dividendOut,
};
const W = FLOWS;
const net = W.operating + W.investing + W.financing;
const m = (n: number) => (n < 0 ? `(${r(-n)})` : r(n));

const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c3',
    difficulty: 'easy',
    text: 'A trading company made a profit of ₹ 15,000 on the sale of an old machine for ₹ 65,000. How does the indirect method treat this?',
    conventions: ['AS 3 applies.'],
    hints: ['In which group should the whole price stand?'],
    working: 'Investing shows ₹ 65,000. The ₹ 15,000 is part of it and is also inside the profit, so it is taken off in operating activities.',
    explanation: 'Taking off the gain stops it from being counted twice.',
    choices: [
      ['Add ₹ 15,000 in operating, and show ₹ 65,000 in investing', 'Added a gain that is already in the profit.', 'It would then be counted three times.', 'key'],
      ['Show ₹ 15,000 in investing, and leave the profit as it is', 'Showed the gain and not the price.', 'The cash that came in is ₹ 65,000.'],
      'Take off ₹ 15,000 in operating, and show ₹ 65,000 in investing',
      ['Take off ₹ 65,000 in operating, and show nothing in investing', 'Took the price off the profit.', 'Only the gain is in the profit, and the price is an investing receipt.'],
    ],
  },
  {
    conceptId: 'c2',
    difficulty: 'medium',
    text: 'Under AS 3, which of these has the same place in the cash flow statement of a finance company and of a cement maker?',
    hints: ['Which of them has nothing to do with the main business of either?'],
    working: 'Interest paid, and interest and dividends received, are operating for a finance company. Dividend paid is financing for both.',
    explanation: 'Only the dividend paid to its own shareholders keeps its place under financing.',
    choices: [
      ['Interest paid on borrowings', 'Forgot that borrowing is part of a lender’s trade.', 'It is operating for the finance company and financing for the cement maker.', 'key'],
      ['Interest received on loans given', 'Forgot that lending is a lender’s trade.', 'It is operating for the finance company and investing for the cement maker.'],
      ['Dividend received on shares held', 'Took it as a return on an investment for both.', 'It is operating for the finance company and investing for the cement maker.'],
      'Dividend paid to its own shareholders',
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**Why profit is not enough**',
      'A shop can earn a good profit and still be unable to pay its rent, because its customers have not paid or its money is lying in stock. The **cash flow statement** shows how cash came in and went out in a year, in three groups:',
      '- **Operating**: the main business. Customers, suppliers, wages, and tax that belongs to no other group.',
      '- **Investing**: long-term assets and investments bought and sold, and the return on them.',
      '- **Financing**: share capital and borrowings raised and repaid, and what is paid for their use.',
      '',
      '**Cash** is cash in hand and money in the bank on demand. **Cash equivalents** are short investments that turn into a known sum with hardly any risk. As a guide, they fall due within about three months of the day they were bought. Shares do not qualify, as their value can change.',
      '',
      '**Deals without cash stay out**: bonus shares, debentures turned into shares, a building paid for in shares. They are described elsewhere in the accounts.',
      '',
      '**Foreign currency.** A receipt or payment in dollars is turned into rupees at the rate of the day on which the cash moved. An average rate will do if it comes to nearly the same. A gain or loss on exchange that is not yet realised is no cash flow, so the indirect method takes it out of the profit. If the company **holds** dollars, their value in rupees changes with the rate. Show that change on a line of its own, after the three groups, so that opening and closing cash agree.',
      '',
      '**Extraordinary items** under AS 3, such as insurance money after a flood, stay in the group to which they belong, on a separate line.',
    ].join('\n'),
  },
  {
    type: 'table',
    table: {
      caption: 'Where interest, dividends and tax go under AS 3',
      head: ['Item', 'Trading or manufacturing company', 'Finance company'],
      rows: [
        ['Interest paid', 'Financing', 'Operating'],
        ['Interest received', 'Investing', 'Operating'],
        ['Dividend received', 'Investing', 'Operating'],
        ['Dividend paid', 'Financing', 'Financing'],
        ['Tax paid', 'Operating, unless it can be linked to another group', 'Operating, unless it can be linked to another group'],
      ],
    },
  },
  {
    type: 'steps',
    title: 'Working for each part',
    steps: [
      { title: 'Profit before tax', md: 'Rise in the surplus + transfers to reserves + dividends of the year + provision for tax of the year. Dividend proposed after the year end is not a liability under AS 4. If a question still shows a provision for dividend in the balance sheet, treat it as the question says: add the new one back to profit, and show last year’s as paid under financing.' },
      { title: 'Operating, indirect', md: 'Profit before tax. Add depreciation, amounts written off, interest charged and losses on assets. Take off gains on assets, and interest and dividends received. Then working capital: **more stock or debtors takes cash, more creditors gives cash**. Last, take off the **tax paid**.' },
      { title: 'Operating, direct', md: 'From customers: opening debtors + credit sales − bad debts − closing debtors, and cash sales. To suppliers: purchases + opening creditors − closing creditors. Expenses are adjusted for dues in the same way.' },
      { title: 'Tax or interest paid', md: 'Sum owed at the start + charge of the year − sum owed at the end.' },
      { title: 'Plant bought', md: 'Closing book value + depreciation + book value of plant sold − opening book value. Take off any plant paid for in shares.' },
      { title: 'Financing', md: 'Shares issued for cash with their premium, loans raised, less redemptions with their premium, interest and dividends paid. Leave out bonus shares.' },
    ],
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'example',
    title: 'Worked example: Sindhu Ltd, indirect method',
    md: [
      `Net profit before tax is ${r(Y.profit)}, after depreciation of ${r(Y.depreciation)} and interest of ${r(Y.interest)}, and with a gain of ${r(Y.gain)} on a machine sold for ${r(Y.sold)} and a dividend received of ${r(Y.dividendIn)}. Stock rose by ${r(Y.stockUp)}, debtors by ${r(Y.debtorsUp)} and creditors by ${r(Y.creditorsUp)}. Tax of ${r(Y.tax)} was paid.`,
      `Plant was bought for ${r(Y.plant)}. Shares brought in ${r(Y.shares)}. Debentures of ${r(Y.repaid)} were redeemed, and a dividend of ${r(Y.dividendOut)} was paid. Cash at the start was ${r(Y.open)}. The company is a manufacturer.`,
    ].join('\n'),
    table: {
      caption: 'Cash flow statement of Sindhu Ltd under AS 3',
      head: ['Particulars', 'Working', 'Amount'],
      rows: [
        ['Profit before working capital changes', '5,00,000 + 1,20,000 + 40,000 − 15,000 − 5,000', m(W.before)],
        ['Working capital changes', '−60,000 − 35,000 + 20,000', m(-Y.stockUp - Y.debtorsUp + Y.creditorsUp)],
        ['Tax paid', '—', m(-Y.tax)],
        ['**A. Operating**', '—', m(W.operating)],
        ['**B. Investing**', '−2,80,000 + 65,000 + 5,000', m(W.investing)],
        ['**C. Financing**', '1,00,000 − 1,20,000 − 40,000 − 90,000', m(W.financing)],
        ['**Change in cash**', 'A + B + C', m(net)],
        ['Cash at the end', '45,000 + 75,000', m(Y.open + net)],
      ],
    },
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'text',
    md: [
      '**Reading the statement**',
      `**Free cash flow** = operating cash − net spending on fixed assets. For Sindhu Ltd it is 4,35,000 − (2,80,000 − 65,000) = ${r(W.operating - Y.plant + Y.sold)}. It pays for interest, dividends and loans before any new money is needed. Free cash flow **to equity** goes further: take off interest as well, and add net borrowing. Definitions vary, so state yours.`,
      '- **Operating cash ÷ net profit** tests the quality of profit. Below 1 for years on end is a warning.',
      '- **Operating cash ÷ current liabilities** tests the power to pay what falls due soon.',
      '- **The pattern of signs** tells the stage. Operating plus, investing minus and financing minus is a settled firm. Operating minus, investing minus and financing plus is a young one. Operating minus and investing plus is a firm that lives by selling its assets.',
      '',
      '**Ind AS 7.** Companies under Ind AS follow it in place of AS 3. In India it puts interest and dividends in the same places as AS 3. It has no extraordinary items, it lets some overdrafts count within cash and cash equivalents, and it asks for a note on changes in borrowings. Changes that come with Ind AS 118 apply to years beginning on or after 1 April 2027. From then, Ind AS 7 starts the indirect method from operating profit. For a manufacturer or trader, interest and dividends keep their places.',
    ].join('\n'),
  },
  {
    type: 'why',
    md: [
      '**Why do we add back depreciation? Is it a source of cash?**',
      'No. Depreciation brings in nothing. The cash went out on the day the machine was paid for. The yearly charge only lowers the profit, so when we start from profit we have to undo it.',
      'You can test this. Double the depreciation of a year. Profit falls by the same sum, the amount added back rises by the same sum, and operating cash does not change. (Tax may change, if the tax law allows the larger charge. That is a saving of tax, not cash from depreciation.)',
    ].join('\n'),
  },
];

// ---------------------------------------------------------------- cards

const card = cardMaker(T);
const cards = [
  card('c1', 'Cash equivalent: two tests', 'It turns into a known sum within about three months of purchase, with hardly any risk of a change in value.', 'Treasury bills with 60 days to run.', 'Counting shares that can be sold quickly.'),
  card('c1', 'Deals that are left out', 'Those in which no cash moves: bonus shares, debentures turned into shares, assets paid for in shares.', 'Land taken over for ₹ 5 lakh of shares.', 'Showing an outflow and an inflow of ₹ 5 lakh.'),
  card('c2', 'Interest paid under AS 3', 'Trading or manufacturing company: financing. Finance company: operating.', 'A bank’s interest to depositors is operating.', 'Putting it under operating for every company.'),
  card('c2', 'Dividend paid under AS 3', 'Financing, for every kind of enterprise.', 'A finance company’s dividend is financing too.', 'Moving it to operating for a finance company.'),
  card('c2', 'Tax paid', 'Opening provision + charge of the year − closing provision. Operating, unless linked to another group.', '₹ 80,000 + ₹ 1,50,000 − ₹ 90,000 = ₹ 1,40,000.', 'Using the charge of the year.'),
  card('c3', 'Interest in the indirect method', 'Add the charge back to profit. Show the payment under financing (for a company that is not a finance company).', 'Charge ₹ 40,000: + in A, − in C.', 'Doing only one of the two.'),
  card('c3', 'Working capital signs', 'Rise in stock or debtors: take off. Rise in creditors: add. A fall works the other way.', 'Debtors up by ₹ 35,000: −₹ 35,000.', 'Adding a rise in stock.'),
  card('c4', 'Cash from customers', 'Cash sales + opening debtors + credit sales − bad debts written off − closing debtors.', '2 + 3 + 10 − 0.2 − 4 = ₹ 10.8 lakh.', 'Leaving the bad debts in.'),
  card('c4', 'Cash paid to suppliers', 'Cost of goods sold + rise in stock − rise in creditors.', '10 + 1 − 0.5 = ₹ 10.5 lakh.', 'Forgetting the change in stock.'),
  card('c5', 'Price of a machine sold', 'Cost − depreciation to date + gain (or − loss). All of it is investing.', '5 − 3 + 0.4 = ₹ 2.4 lakh.', 'Showing only the gain.'),
  card('c5', 'Plant bought in the year', 'Closing + depreciation + book value sold − opening, less any part paid for in shares.', '9 + 1 + 0.5 − 8 − 1 = ₹ 1.5 lakh.', 'Taking the change in book value.'),
  card('c6', 'Shares issued: which cash?', 'Issue for cash with its premium. Bonus shares and shares given for assets bring none.', '₹ 5 lakh at a premium of 20% brings ₹ 6 lakh.', 'Taking the whole rise in share capital.'),
  card('c7', 'Free cash flow', 'Net operating cash − net spending on fixed assets.', '4.35 − (2.8 − 0.65) = ₹ 2.2 lakh.', 'Taking off the dividend as well.'),
  card('c7', 'Operating −, investing +, financing −', 'A firm that sells its assets to pay its losses and its lenders.', 'Plant sold for ₹ 50 lakh, loans repaid ₹ 30 lakh.', 'Praising the cash that came from selling plant.'),
  card('c1', 'Foreign cash held at the year end', 'The effect of a change in the rate is no cash flow. It has a line of its own, after the three groups.', '$ 10,000 held while the rate moves from ₹ 85 to ₹ 87: + ₹ 20,000.', 'Showing it under operating or investing.'),
  card('c8', 'Overdraft and cash equivalents', 'Ind AS 7: can be part of them if repayable on demand and a regular part of cash management. AS 3 has no such rule.', 'A current account that swings between plus and minus.', 'Applying the rule of Ind AS 7 under AS 3.'),
  card('c8', 'Extraordinary items', 'AS 3: a separate line within the group. Ind AS 7: none, as Ind AS knows no such items.', 'Insurance money after a flood.', 'Looking for such a line under Ind AS 7.'),
];

// ---------------------------------------------------------------- hand-written questions

const written: WrittenQuestion[] = [
  {
    conceptId: 'c3',
    difficulty: 'medium',
    text: 'A company charges depreciation of ₹ 2,00,000 where it could have charged ₹ 1,20,000. Tax is worked out by other rules and does not change. What happens to its net cash from operating activities?',
    hints: ['Follow the extra ₹ 80,000 through the indirect method.'],
    working: 'Profit falls by ₹ 80,000, and the sum added back rises by ₹ 80,000.',
    explanation: 'Operating cash stays the same. Depreciation is neither a source nor a use of cash.',
    choices: [
      ['It rises by ₹ 80,000, as more is added back', 'Saw the addition and not the lower profit.', 'The profit from which you start is lower by the same sum.', 'key'],
      ['It falls by ₹ 80,000, as the profit is lower', 'Saw the lower profit and not the addition.', 'The larger charge is added back.'],
      'It does not change',
      ['It rises by ₹ 2,00,000, the full charge', 'Took depreciation for a receipt.', 'Nobody pays the company for its depreciation.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'complex',
    text: 'A machine priced at ₹ 10,00,000 was bought on deferred terms. The first instalment of ₹ 3,20,000 paid this year holds ₹ 1,20,000 of interest. How does AS 3 show it for a manufacturer?',
    hints: ['Split the instalment into its two parts.'],
    working: 'Interest of ₹ 1,20,000 is financing. The rest, ₹ 2,00,000, is for the machine and is investing.',
    explanation: 'Only cash paid this year is shown, and each part goes to its own group.',
    choices: [
      ['Investing ₹ 3,20,000', 'Did not split off the interest.', 'Interest paid is financing for a manufacturer.', 'key'],
      ['Investing ₹ 10,00,000, and financing an inflow of ₹ 6,80,000', 'Showed cash that has not moved.', 'The unpaid part of the price is a debt and not a receipt.'],
      ['Financing ₹ 3,20,000', 'Took the whole instalment for a loan repaid.', 'The part that pays for the machine is investing.'],
      'Investing ₹ 2,00,000, and financing ₹ 1,20,000',
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'complex',
    text: 'Operating cash of a company is ₹ 90 lakh. It spent ₹ 70 lakh on plant, of which ₹ 45 lakh only replaced worn-out machines. It paid interest of ₹ 12 lakh and a dividend of ₹ 25 lakh. Which comment is fair?',
    conventions: ['Free cash flow is operating cash less spending on plant. AS 3 applies, and interest is shown under financing.'],
    hints: ['Set the free cash flow against interest and dividend.'],
    working: 'Free cash flow = 90 − 70 = ₹ 20 lakh. Interest and dividend are ₹ 37 lakh, so ₹ 17 lakh must come from elsewhere.',
    explanation: 'Without the ₹ 25 lakh spent on growth, free cash flow would have covered both payments. So the gap is a choice, not a sign of distress.',
    choices: [
      ['The dividend is safe, since operating cash is more than three times as large', 'Left the plant out of the picture.', 'Most of the operating cash went into plant.', 'key'],
      'Cash fell short by ₹ 17 lakh, but only because the company chose to grow',
      ['The company is in distress, since it could not even replace its old machines', 'Misread the spending.', 'Replacement of ₹ 45 lakh is well within operating cash of ₹ 90 lakh.'],
      ['Free cash flow is ₹ 65 lakh, since growth is not a real cost to the company', 'Changed the definition given.', 'The question takes off all the spending on plant.'],
    ],
  },
  {
    conceptId: 'c8',
    difficulty: 'medium',
    text: 'A company under Ind AS has a bank account that is often overdrawn and is repayable on demand. It uses this account in its daily cash management. On 31 March 2027 the account is overdrawn by ₹ 3 lakh, and other cash is ₹ 8 lakh. What closes its cash flow statement?',
    hints: ['Does the overdraft belong to cash or to financing here?'],
    working: 'Ind AS 7 counts such an overdraft within cash and cash equivalents: 8 − 3 = ₹ 5 lakh.',
    explanation: 'The balance sheet still shows the overdraft as a liability, so the company has to explain how the two figures agree.',
    choices: [
      ['₹ 8 lakh, with the overdraft as a financing inflow', 'Treated it like any other bank loan.', 'This overdraft is part of the daily management of cash.', 'key'],
      ['₹ 11 lakh', 'Added the overdraft.', 'It is a sum owed, so it lowers the cash.'],
      '₹ 5 lakh',
      ['₹ 8 lakh, with the overdraft as an investing outflow', 'Put a debt among the investments.', 'An overdraft is never an investment.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'easy',
    text: 'Share capital rose by ₹ 9,00,000 in the year: ₹ 4,00,000 as bonus shares, ₹ 2,00,000 given for a patent and the rest sold for cash at a premium of 50%. What inflow is shown under financing?',
    hints: ['Only one of the three issues brought money.'],
    working: 'Sold for cash: 9,00,000 − 4,00,000 − 2,00,000 = ₹ 3,00,000. With the premium: ₹ 4,50,000.',
    explanation: 'The premium is cash as well, so it is part of the inflow.',
    choices: [
      ['₹ 9,00,000', 'Took the whole rise in capital.', 'Bonus shares and shares given for a patent bring no cash.', 'key'],
      ['₹ 3,00,000', 'Left out the premium.', 'Buyers paid 50% more than the face value.'],
      '₹ 4,50,000',
      ['₹ 5,00,000', 'Took out the bonus shares only, and left out the premium.', 'The shares given for the patent brought no cash either.'],
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

// ---------------------------------------------------------------- ladder

const ladder = [
  lessonLevel(T, 1, 'Lesson: where did the cash go?'),
  cardsLevel(T, 2, 'Cards: groups, signs and measures'),
  questionLevel(T, 3, 'recognition', 'Sort the flows', 10, 0.8, {
    templateIds: ['F14.group-for-a-manufacturer', 'F14.true-as3', 'F14.missing-group', 'F14.cash-and-equivalents-held', 'F14.tf-cash-flow'],
  }),
  questionLevel(T, 4, 'practice', 'Single figures', 10, 0.7, { kinds: ['mcq'], difficulty: ['easy'], handwrittenIds: hwIds(T, 5) }),
  questionLevel(T, 5, 'guided', 'From profit to cash', 8, 0.7, {
    templateIds: ['F14.adjustment-in-the-indirect-method', 'F14.profit-before-tax-rebuilt', 'F14.operating-cash-indirect', 'F14.tax-paid-in-the-year'],
  }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Direct method and investing', 10, 0.7, {
    templateIds: ['F14.cash-from-customers', 'F14.cash-paid-to-suppliers', 'F14.net-investing-outflow', 'F14.group-for-a-finance-company'],
    handwrittenIds: hwIds(T, 1),
  }),
  questionLevel(T, 7, 'medium', 'What the flows tell', 10, 0.7, {
    templateIds: ['F14.true-analysis', 'F14.free-cash-flow-to-equity', 'F14.pattern-of-flows', 'F14.true-as3-and-ind-as7'],
    handwrittenIds: hwIds(T, 4),
  }),
  questionLevel(T, 8, 'complex', 'Harder questions', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 2, 3) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 180 }),
];

const glossary = [
  { term: 'Cash equivalents', definition: 'Short, highly liquid investments that turn into a known sum with hardly any risk of a change in value.' },
  { term: 'Operating activities', definition: 'The main activities that earn revenue, and others that are neither investing nor financing.' },
  { term: 'Investing activities', definition: 'Buying and selling long-term assets, and investments that are not cash equivalents.' },
  { term: 'Financing activities', definition: 'Activities that change the size or make-up of the owners’ capital and the borrowings.' },
  { term: 'Direct method', definition: 'A way to show operating cash by its main receipts and payments.' },
  { term: 'Indirect method', definition: 'A way to reach operating cash from profit, by removing items that are not operating cash.' },
  { term: 'Financial enterprise', definition: 'An enterprise whose main business is money, such as a bank or a finance company.' },
  { term: 'Free cash flow', definition: 'Operating cash that is left after net spending on fixed assets.' },
  { term: 'Free cash flow to equity', definition: 'Cash that could be paid to equity shareholders after interest, plant and net borrowing.' },
  { term: 'Extraordinary item', definition: 'In AS, income or expense from an event clearly apart from ordinary activities and not expected to recur often.' },
  { term: 'Non-cash transaction', definition: 'An investing or financing deal in which no cash moves, such as land taken over for shares.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P11',
    unitId: 'P11-M3',
    unitTitle: 'Tools for financial analyses',
    title: 'Cash flow statement and its analysis',
    summary:
      'The cash flow statement under AS 3: the three groups, the direct and the indirect method, tax, plant and shares with the adjustments that questions ask for, the places of interest and dividends for a trading company and for a finance company, how Ind AS 7 differs, and what free cash flow, cash ratios and the pattern of the flows tell about a company.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
