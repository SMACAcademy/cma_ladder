/**
 * F11 Statements built from ratios: the topic pack. Turning ratios round to reach the figures behind them, the order of
 * working, the figure found last, and the test of the finished balance sheet.
 */
import { formatRupees as r } from '@/engine/math/money';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';

const T = 'F11';

const concepts: Concept[] = [
  { id: 'c1', title: 'The order of working', oneLiner: 'Start where a rupee figure meets a ratio that contains it.', links: ['c2', 'c4', 'c6'] },
  { id: 'c2', title: 'Sales, cost and profit', oneLiner: 'Put 100 on the base of the percentage, and read the rest from it.', links: ['c1', 'c3'] },
  { id: 'c3', title: 'Stock, debtors and creditors from speed', oneLiner: 'Cost gives stock, credit sales give debtors, purchases give creditors.', links: ['c2', 'c4'] },
  { id: 'c4', title: 'Current items from two ratios', oneLiner: 'Working capital is the current ratio less 1, in parts of current liabilities.', links: ['c3', 'c6'] },
  { id: 'c5', title: 'Long-term funds', oneLiner: 'Owners’ funds, reserves and debt come from their parts of one another.', links: ['c4', 'c6'] },
  { id: 'c6', title: 'Fixed assets and the last figure', oneLiner: 'One figure is left for the end, and the two sides are made to agree.', links: ['c5', 'c7'] },
  { id: 'c7', title: 'Assumptions and tests', oneLiner: 'Write down what you assumed, and work the ratios out again.', links: ['c6'] },
];

// ---------------------------------------------------------------- the worked example

/** What is known of Meghna Ltd, and the figures that follow. Used by the lesson and worked again by the test. */
export const KNOWN = { wc: 600_000, cr: 2.5, qr: 1.5, turns: 6, gp: 25, months: 1.5, fixedShare: 0.75, reserves: 0.5 } as const;
export const FOUND = (() => {
  const owed = KNOWN.wc / (KNOWN.cr - 1);
  const stock = owed * (KNOWN.cr - KNOWN.qr);
  const cost = stock * KNOWN.turns;
  const sales = (cost * 100) / (100 - KNOWN.gp);
  const debtors = (sales * KNOWN.months) / 12;
  const funds = KNOWN.wc / (1 - KNOWN.fixedShare);
  const capital = funds / (1 + KNOWN.reserves);
  return { owed, stock, cost, sales, debtors, bank: owed * KNOWN.qr - debtors, funds, fixed: funds * KNOWN.fixedShare, capital, kept: funds - capital };
})();
const D = FOUND;

const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c4',
    difficulty: 'easy',
    text: 'Working capital is ₹ 6,00,000 and the current ratio is 2.5:1. What are the current liabilities?',
    hints: ['If current liabilities are 1 part, how many parts are current assets?'],
    working: 'Working capital is 2.5 − 1 = 1.5 parts. ₹ 6,00,000 ÷ 1.5 = ₹ 4,00,000.',
    explanation: 'One part is ₹ 4,00,000. Current assets are 2.5 parts, ₹ 10,00,000.',
    choices: [
      ['₹ 2,40,000', 'Divided by the current ratio.', 'Working capital is not 2.5 parts. It is what is left after 1 part is taken off.', 'key'],
      '₹ 4,00,000',
      ['₹ 15,00,000', 'Multiplied by the current ratio.', 'The ratio is a multiple of current liabilities, not of working capital.'],
      ['₹ 10,00,000', 'Gave the current assets.', 'The question asks for the liabilities.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'medium',
    text: 'A company with no loans has working capital of ₹ 6,00,000. Its fixed assets are 0.75 of the shareholders’ funds. What are the funds?',
    hints: ['Which part of the funds is not in fixed assets?'],
    working: 'Working capital is 1 − 0.75 = 0.25 of the funds. ₹ 6,00,000 ÷ 0.25 = ₹ 24,00,000.',
    explanation: 'Fixed assets take ₹ 18,00,000 of the funds, and the other ₹ 6,00,000 is working capital.',
    choices: [
      ['₹ 8,00,000', 'Divided by 0.75.', 'That is the part in fixed assets. Working capital is the other part.', 'key'],
      ['₹ 18,00,000', 'Gave the fixed assets.', 'The funds pay for working capital as well.'],
      '₹ 24,00,000',
      ['₹ 10,50,000', 'Added 75% to the working capital.', 'The fraction is of the funds.'],
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**A ratio is a road with two ends**',
      'If you know both figures, you get the ratio. If you know the ratio and one figure, you get the other. A question of this kind gives you a string of ratios and **one or two figures in rupees**.',
      '',
      'Three habits make it easy:',
      '- **Find the starting point.** Look for the ratio that contains a figure given in rupees. Often it is working capital with the current ratio, or gross profit with its percentage.',
      '- **Think in parts.** A current ratio of 2.5 means 2.5 parts of assets, 1 part of liabilities and 1.5 parts of working capital. A debt-equity ratio of 0.6 means 1.6 parts of long-term funds.',
      '- **Leave one figure for the end.** It is usually bank, reserves or fixed assets. It is found by making the two sides agree.',
    ].join('\n'),
  },
  {
    type: 'steps',
    title: 'Roads you will use again and again',
    steps: [
      { title: 'Current liabilities', md: 'Working capital ÷ (current ratio − 1). Then current assets = current liabilities × current ratio.' },
      { title: 'Stock', md: '(Current ratio − quick ratio) × current liabilities, less any prepaid expenses. Or cost of goods sold ÷ stock turnover, which gives **average** stock when the turnover is on the average. If closing stock is ₹ 40,000 above opening stock, add half of it to the average.' },
      { title: 'Sales and cost', md: 'Profit of 25% **on sales**: sales 100, cost 75. Profit of 25% **on cost**: cost 100, sales 125.' },
      { title: 'Purchases and creditors', md: 'Purchases = cost of goods sold + closing stock − opening stock. Creditors and bills payable together = purchases × months ÷ 12.' },
      { title: 'Debtors', md: 'Credit sales × months ÷ 12, or × days ÷ 365. Bills receivable are part of this sum.' },
      { title: 'Shareholders’ funds and debt', md: 'Net profit ÷ return on the funds. Or working capital and the share of fixed assets. Then debt = funds × debt-equity ratio, and capital = funds ÷ (1 + reserves for each rupee of capital).' },
    ],
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'example',
    title: 'Worked example: Meghna Ltd',
    md: [
      '**Known.** Working capital ₹ 6,00,000. Current ratio 2.5, quick ratio 1.5. Stock turnover 6 times, on cost and closing stock. Gross profit 25% on sales. Customers take 1.5 months. Fixed assets are 0.75 of shareholders’ funds. Reserves are half of the share capital. There are no loans, and all sales are on credit.',
      `1. Current liabilities = 6,00,000 ÷ 1.5 = **${r(D.owed)}**.`,
      `2. Stock = (2.5 − 1.5) × 4,00,000 = **${r(D.stock)}**.`,
      `3. Cost of goods sold = 4,00,000 × 6 = ${r(D.cost)}. Sales = 24,00,000 ÷ 75% = **${r(D.sales)}**.`,
      `4. Debtors = 32,00,000 × 1.5 ÷ 12 = **${r(D.debtors)}**. Bank = 1.5 × 4,00,000 − 4,00,000 = **${r(D.bank)}**.`,
      `5. Shareholders’ funds = 6,00,000 ÷ 0.25 = ${r(D.funds)}. Fixed assets = **${r(D.fixed)}**.`,
      `6. Share capital = 24,00,000 ÷ 1.5 = **${r(D.capital)}**. Reserves = **${r(D.kept)}**.`,
    ].join('\n'),
    table: {
      caption: 'Balance sheet of Meghna Ltd',
      head: ['Funds and liabilities', 'Amount', 'Assets', 'Amount'],
      rows: [
        ['Share capital', r(D.capital), 'Fixed assets', r(D.fixed)],
        ['Reserves', r(D.kept), 'Stock', r(D.stock)],
        ['Current liabilities', r(D.owed), 'Debtors', r(D.debtors)],
        ['—', '—', 'Bank', r(D.bank)],
        ['**Total**', r(D.funds + D.owed), '**Total**', r(D.fixed + D.stock + D.debtors + D.bank)],
      ],
    },
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'text',
    md: [
      '**When the company has loans**',
      'Then the funds of the shareholders no longer pay for everything. Write the parts down. Suppose fixed assets are 0.8 of the shareholders’ funds, debt is 0.3 of them and working capital is ₹ 6,00,000.',
      '- Long-term funds are 1 + 0.3 = 1.3 parts.',
      '- Fixed assets take 0.8 parts, so working capital is 0.5 parts.',
      '- Shareholders’ funds = 6,00,000 ÷ 0.5 = ₹ 12,00,000. Debt = ₹ 3,60,000. Fixed assets = ₹ 9,60,000.',
      '',
      '**Say what you assumed.** Questions are often silent on some points. Write a line for each: all sales and purchases taken as credit, turnover taken on closing stock as opening stock is not known, a year of 365 or 360 days. If bank comes out below nil, check your working. If it is right, show an overdraft.',
    ].join('\n'),
  },
  {
    type: 'why',
    md: [
      '**Why is a balance sheet that balances not proof that it is right?**',
      'You found the last figure by asking what would make the two sides agree. So they agree whatever you did before. If stock is ₹ 50,000 too high, bank is ₹ 50,000 too low, and the total is the same.',
      'The proof is to go back. Take two or three figures from the finished statement, work out the ratios of the question again and see whether they come back. Choose ratios that contain the figure you found last.',
    ].join('\n'),
  },
];

// ---------------------------------------------------------------- cards

const card = cardMaker(T);
const cards = [
  card('c1', 'Where do you start?', 'At the ratio that contains a figure given in rupees.', 'Working capital in rupees: start with the current ratio.', 'Starting with the first ratio in the list.'),
  card('c1', 'Usual order of a balance sheet from ratios', 'Current liabilities, current assets, stock, cost, sales, debtors, then funds and fixed assets, and last the missing figure.', 'Bank is often last.', 'Trying to find bank first.'),
  card('c2', '25% on cost or 25% on sales?', 'On cost: cost 100, sales 125. On sales: sales 100, cost 75.', 'Gross profit ₹ 1 lakh: sales ₹ 5 lakh or ₹ 4 lakh.', 'Not checking which base the question gives.'),
  card('c2', 'Interest from the cover', 'Profit before interest and tax ÷ interest cover. Interest ÷ rate gives the loan.', '₹ 6,00,000 ÷ 5 = ₹ 1,20,000. At 10% the loan is ₹ 12,00,000.', 'Taking the tax off before the interest.'),
  card('c3', 'Closing stock from average stock', 'Average stock + half of the rise in the year.', 'Average ₹ 3,00,000, rise ₹ 40,000: closing stock ₹ 3,20,000.', 'Adding the whole rise.'),
  card('c3', 'Purchases', 'Cost of goods sold + closing stock − opening stock.', '₹ 24 lakh + ₹ 3 lakh − ₹ 2 lakh = ₹ 25 lakh.', 'Using cost of goods sold to find creditors when stock has changed.'),
  card('c3', 'Creditors when there are bills payable', 'Purchases × months ÷ 12, less the bills payable.', '₹ 24 lakh × 2 ÷ 12 − ₹ 1 lakh = ₹ 3 lakh.', 'Taking the whole sum as trade creditors.'),
  card('c4', 'Current liabilities from working capital', 'Working capital ÷ (current ratio − 1).', '₹ 6 lakh ÷ (2.5 − 1) = ₹ 4 lakh.', 'Dividing by the ratio itself.'),
  card('c4', 'Stock from two ratios', '(Current ratio − quick ratio) × current liabilities − prepaid expenses.', '(2.5 − 1.5) × ₹ 4 lakh = ₹ 4 lakh.', 'Multiplying the gap by working capital.'),
  card('c5', 'Funds of a company without loans', 'Shareholders’ funds = fixed assets + working capital.', 'Fixed assets are 0.75 of the funds, so working capital is 0.25 of them.', 'Using this when there are loans.'),
  card('c5', 'Share capital when reserves are 0.25 of it', 'Funds ÷ 1.25.', '₹ 15 lakh ÷ 1.25 = ₹ 12 lakh.', 'Taking 75% of the funds.'),
  card('c5', 'Debt inside the long-term funds', 'Long-term funds × ratio ÷ (1 + ratio).', '₹ 16 lakh with 0.6:1 gives debt of ₹ 6 lakh.', 'Taking 60% of the long-term funds.'),
  card('c6', 'Fixed assets from total funds', 'Funds + debt + current liabilities − current assets.', '24 + 4 − 10 = ₹ 18 lakh.', 'Leaving the current liabilities out.'),
  card('c6', 'Fixed assets from their turnover', 'Sales, or cost of goods sold, ÷ the turnover. The question says which.', '₹ 24 lakh of cost ÷ 3 = ₹ 8 lakh.', 'Using sales when the turnover is on cost.'),
  card('c7', 'Test of a finished balance sheet', 'Work out the given ratios again, above all those that contain the figure found last.', 'Quick ratio again: (4 + 2) ÷ 4 = 1.5.', 'Taking equal totals as proof.'),
];

// ---------------------------------------------------------------- hand-written questions

const written: WrittenQuestion[] = [
  {
    conceptId: 'c5',
    difficulty: 'complex',
    text: 'Fixed assets of a company are 0.9 of its shareholders’ funds. Its long-term debt is 0.4 of them. Working capital is ₹ 7,50,000. What are its fixed assets?',
    conventions: ['The company has no other long-term assets or funds.'],
    hints: ['Write shareholders’ funds as 1 part. What do the long-term funds pay for?'],
    working: '1 + 0.4 − 0.9 = 0.5 parts are working capital. One part = ₹ 7,50,000 ÷ 0.5 = ₹ 15,00,000. Fixed assets = 0.9 × ₹ 15,00,000 = ₹ 13,50,000.',
    explanation: 'Shareholders and lenders together pay for fixed assets and working capital.',
    choices: [
      ['₹ 67,50,000', 'Left out the debt and took working capital as 0.1 of the funds.', 'With loans, part of the working capital is paid for by lenders.', 'key'],
      ['₹ 15,00,000', 'Gave the shareholders’ funds.', 'Fixed assets are 0.9 of them.'],
      '₹ 13,50,000',
      ['₹ 6,75,000', 'Took 0.9 of the working capital.', 'The fraction is of the shareholders’ funds.'],
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'medium',
    text: 'A question gives a stock turnover but says nothing about opening stock. What should you do?',
    hints: ['Can the average be found from one stock figure?'],
    working: 'Without opening stock no average can be found. The usual way out is to take the turnover on closing stock and to say so.',
    explanation: 'An assumption is fine when the question is silent, as long as it is written down.',
    choices: [
      'Take the turnover on closing stock, and state this as an assumption',
      ['Take opening stock as nil, and divide the closing stock by two', 'Made up a figure that changes the answer.', 'Nothing says that the company began without stock.', 'key'],
      ['Leave stock out, and show the current assets without any split', 'Gave up a figure that can be found.', 'The turnover is given so that stock can be worked out.'],
      ['Take the turnover on sales, as sales do not need opening stock', 'Changed the base of the ratio.', 'The missing figure is on the stock side, so this does not help.'],
    ],
  },
  {
    conceptId: 'c2',
    difficulty: 'medium',
    text: 'Gross profit is ₹ 4,50,000, or 30% of sales. Net profit is 8% of sales. What are the running expenses?',
    conventions: ['There is no interest and no tax.'],
    hints: ['Find sales first.'],
    working: 'Sales = ₹ 4,50,000 ÷ 30% = ₹ 15,00,000. Net profit = ₹ 1,20,000. Expenses = ₹ 4,50,000 − ₹ 1,20,000 = ₹ 3,30,000.',
    explanation: 'The expenses are the gap between the two profits: 22% of sales.',
    choices: [
      ['₹ 4,14,000', 'Took net profit as 8% of gross profit.', 'Both percentages are of sales.', 'key'],
      ['₹ 1,20,000', 'Gave the net profit.', 'The expenses are what lies between the two profits.'],
      ['₹ 10,50,000', 'Gave the cost of goods sold.', 'Running expenses come after gross profit.'],
      '₹ 3,30,000',
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'complex',
    text: 'Total assets are ₹ 40,00,000. The proprietary ratio is 0.6, the current ratio is 2 and current assets are ₹ 14,00,000. How much is the long-term debt?',
    conventions: ['The proprietary ratio is shareholders’ funds ÷ total assets.'],
    hints: ['Three groups of claims make up the total.'],
    working: 'Funds = ₹ 24,00,000. Current liabilities = ₹ 7,00,000. Debt = ₹ 40,00,000 − ₹ 24,00,000 − ₹ 7,00,000 = ₹ 9,00,000.',
    explanation: 'Debt is what remains of total claims after the owners and the short-term creditors.',
    choices: [
      ['₹ 16,00,000', 'Forgot the current liabilities.', 'Outside claims of ₹ 16,00,000 include ₹ 7,00,000 that is due soon.', 'key'],
      '₹ 9,00,000',
      ['₹ 2,00,000', 'Took off the current assets.', 'Claims are being split here, so take off the current liabilities.'],
      ['₹ 17,00,000', 'Took 0.4 of the total as the shareholders’ funds.', 'The proprietary ratio is the owners’ part: 0.6.'],
    ],
  },
  {
    conceptId: 'c3',
    difficulty: 'easy',
    text: 'Stock turnover is 8 times on average stock and the cost of goods sold is ₹ 32,00,000. Opening stock was ₹ 3,50,000. What is the closing stock?',
    hints: ['What do the two stocks add up to?'],
    working: 'Average stock = ₹ 4,00,000, so both stocks add up to ₹ 8,00,000. Closing stock = ₹ 8,00,000 − ₹ 3,50,000 = ₹ 4,50,000.',
    explanation: 'The average lies halfway between ₹ 3,50,000 and ₹ 4,50,000.',
    choices: [
      ['₹ 4,00,000', 'Gave the average stock.', 'The closing stock lies above it by as much as the opening stock lies below.', 'key'],
      '₹ 4,50,000',
      ['₹ 7,50,000', 'Added the opening stock to the average.', 'Double the average, then take the opening stock off.'],
      ['₹ 50,000', 'Took the opening stock off the average.', 'Double the average first.'],
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

// ---------------------------------------------------------------- ladder

const ladder = [
  lessonLevel(T, 1, 'Lesson: from eight facts to a balance sheet'),
  cardsLevel(T, 2, 'Cards: roads from ratio to figure'),
  questionLevel(T, 3, 'recognition', 'Which figure does it open?', 10, 0.8, {
    templateIds: ['F11.figure-that-can-be-found', 'F11.match-figure-and-road', 'F11.true-margins', 'F11.tf-margins-and-parts'],
  }),
  questionLevel(T, 4, 'practice', 'One step back', 10, 0.7, { kinds: ['mcq'], difficulty: ['easy'], handwrittenIds: hwIds(T, 5) }),
  questionLevel(T, 5, 'guided', 'Working capital and stock', 8, 0.7, {
    templateIds: ['F11.current-assets-from-working-capital', 'F11.stock-from-two-ratios', 'F11.closing-stock-from-turnover', 'F11.debtors-from-collection-period'],
  }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Two or three steps back', 10, 0.7, {
    templateIds: ['F11.fixed-assets-without-loans', 'F11.capital-from-reserves-ratio', 'F11.profit-after-tax-from-margin-and-cover', 'F11.reserves-as-the-balancing-figure', 'F11.closing-stock-from-turnover'],
    handwrittenIds: hwIds(T, 3),
  }),
  questionLevel(T, 7, 'medium', 'Order, assumptions and tests', 10, 0.7, {
    templateIds: ['F11.what-to-find-next', 'F11.true-checks-and-assumptions', 'F11.fault-in-the-draft'],
    handwrittenIds: hwIds(T, 2),
  }),
  questionLevel(T, 8, 'complex', 'Long chains', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 1, 4) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 180 }),
];

const glossary = [
  { term: 'Balancing figure', definition: 'A figure that is not worked out by itself but is chosen so that the two sides agree.' },
  { term: 'Proprietary ratio', definition: 'Shareholders’ funds divided by total assets.' },
  { term: 'Shareholders’ funds', definition: 'Share capital and reserves, less any losses carried forward.' },
  { term: 'Long-term funds', definition: 'Shareholders’ funds and long-term loans together.' },
  { term: 'Mark-up', definition: 'Gross profit as a percentage of cost.' },
  { term: 'Gross margin', definition: 'Gross profit as a percentage of sales.' },
  { term: 'Velocity', definition: 'The time that stock, debtors or creditors take to turn over once, in days or months.' },
  { term: 'Payment period', definition: 'The average time a firm takes to pay its suppliers.' },
  { term: 'Prepaid expenses', definition: 'Costs paid in advance for a later period; current assets, but not quick ones.' },
  { term: 'Working note', definition: 'A numbered calculation that supports a figure in a statement.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P11',
    unitId: 'P11-M3',
    unitTitle: 'Tools for financial analyses',
    title: 'Statements built from ratios',
    summary:
      'Working back from ratios to the figures behind them: sales and cost from a margin, stock, debtors and creditors from their speed, current items from the current and quick ratios, long-term funds and debt from their parts, the figure that is left for the end, and the test that shows whether the finished balance sheet is right.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
