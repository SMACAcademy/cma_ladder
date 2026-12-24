/**
 * F10 Ratios: meaning, working and reading: the topic pack. The families of ratios, which figure each one uses, what a
 * single deal does to a ratio, and how to read several together with a cause and a caution.
 */
import { formatRupees as r } from '@/engine/math/money';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';

const T = 'F10';

const concepts: Concept[] = [
  { id: 'c1', title: 'What a ratio is for', oneLiner: 'A ratio compares two figures. It speaks only when set against a standard.', links: ['c8', 'c2'] },
  { id: 'c2', title: 'Short-term solvency', oneLiner: 'Can the bills of the next year be paid? Current ratio, quick ratio and defensive interval.', links: ['c3', 'c5'] },
  { id: 'c3', title: 'What one deal does to a ratio', oneLiner: 'An equal change on both sides moves a ratio one way above 1 and the other way below 1.', links: ['c2'] },
  { id: 'c4', title: 'Long-term solvency and cover', oneLiner: 'How much rests on loans, and how well profit and cash carry them.', links: ['c2', 'c6'] },
  { id: 'c5', title: 'Activity: turnover and days', oneLiner: 'How fast stock, debtors and creditors turn, in times or in days.', links: ['c2', 'c6'] },
  { id: 'c6', title: 'Margins and returns', oneLiner: 'Profit against sales, and profit against the money that earned it.', links: ['c4', 'c5', 'c7'] },
  { id: 'c7', title: 'Ratios of one share', oneLiner: 'Earnings, price, dividend and book value of a share, set against one another.', links: ['c6'] },
  { id: 'c8', title: 'Reading ratios together', oneLiner: 'Find the cause that fits all the figures, then say what would change your mind.', links: ['c1', 'c5'] },
];

// ---------------------------------------------------------------- the worked example

/** Revati Ltd: the year and its closing balance sheet. Used by the lesson, and worked again by the test. */
export const FIRM = {
  sales: 6_000_000, creditShare: 0.8, cost: 4_200_000, running: 960_000, interest: 120_000, tax: 180_000,
  capital: 1_500_000, reserves: 1_000_000, debentures: 1_000_000, creditors: 600_000, otherOwed: 150_000,
  stock: 700_000, openStock: 500_000, debtors: 650_000, openDebtors: 550_000, bank: 150_000, fixed: 2_750_000,
  price: 54, dividend: 1.8,
} as const;
const F = FIRM;
export const OUT = {
  gross: F.sales - F.cost,
  operating: F.sales - F.cost - F.running,
  after: F.sales - F.cost - F.running - F.interest - F.tax,
  current: F.stock + F.debtors + F.bank,
  owed: F.creditors + F.otherOwed,
  equity: F.capital + F.reserves,
  employed: F.capital + F.reserves + F.debentures,
  shares: F.capital / 10,
};

const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c5',
    difficulty: 'easy',
    text: 'Revati Ltd sold goods for ₹ 60,00,000 that had cost ₹ 42,00,000. Its stock was ₹ 5,00,000 at the start of the year and ₹ 7,00,000 at the end. What is its stock turnover?',
    conventions: ['Cost of goods sold and average stock are used.'],
    hints: ['Is stock shown at cost or at selling price?'],
    working: 'Average stock is ₹ 6,00,000. ₹ 42,00,000 ÷ ₹ 6,00,000 = 7 times.',
    explanation: 'Stock stands at cost, so it is compared with the cost of what was sold. It turned over 7 times.',
    choices: [
      ['10 times', 'Used sales.', 'Sales include profit, and stock does not.', 'key'],
      ['6 times', 'Used the closing stock.', 'The question asks for the average.'],
      '7 times',
      ['8.4 times', 'Used the opening stock.', 'The question asks for the average.'],
    ],
  },
  {
    conceptId: 'c3',
    difficulty: 'medium',
    text: 'The current ratio of Revati Ltd is 2:1. It now pays ₹ 1,50,000 to its creditors from the bank. What happens to the ratio?',
    conventions: ['Current assets were ₹ 15,00,000 and current liabilities ₹ 7,50,000.'],
    hints: ['Work out both sides after the payment.'],
    working: '₹ 13,50,000 ÷ ₹ 6,00,000 = 2.25.',
    explanation: 'It rises to 2.25:1, though working capital is still ₹ 7,50,000. The company looks more liquid and has less cash.',
    choices: [
      'It rises to 2.25:1',
      ['It stays at 2:1', 'Thought that equal changes cancel out.', 'They cancel in working capital, which is a difference. A ratio moves.', 'key'],
      ['It falls to 1.8:1', 'Took the payment off the assets only.', 'The creditors have been paid, so the liabilities fall too.'],
      ['It rises to 2.5:1', 'Took the payment off the liabilities only.', 'The money has left the bank as well.'],
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**What a ratio is, and what it is not**',
      'A profit of ₹ 5 lakh may be splendid for a tea stall and a disaster for a steel plant. A **ratio** puts one figure beside another so that size stops getting in the way.',
      '',
      'It still needs a standard. There are four:',
      '- the firm’s **own past** (comparison within the firm)',
      '- **other firms** in the same trade, or their average (comparison between firms)',
      '- the **budget**',
      '- a **rule of thumb**, such as 2:1 for the current ratio. This is the weakest, since trades differ.',
      '',
      'Who asks decides which ratio matters. A supplier looks at liquidity. A long-term lender looks at gearing and cover. A shareholder looks at returns and at the share.',
      '',
      '**Say which figure you use.** The same name often hides two formulas. Is it average stock or closing stock? Credit sales or all sales? Profit before tax or after? In an exam, write the choice down.',
    ].join('\n'),
  },
  {
    type: 'example',
    title: 'Worked example: one year of Revati Ltd',
    md: [
      `**The year.** Sales ${r(F.sales)}, of which 80% on credit. Cost of goods sold ${r(F.cost)}. Running expenses ${r(F.running)}. Interest ${r(F.interest)}. Tax ${r(F.tax)}. So gross profit is ${r(OUT.gross)}, profit before interest and tax ${r(OUT.operating)}, and profit after tax ${r(OUT.after)}.`,
      `**The closing balance sheet.** Share capital in ₹ 10 shares ${r(F.capital)}, reserves ${r(F.reserves)}, 12% debentures ${r(F.debentures)}, creditors ${r(F.creditors)}, tax payable ${r(F.otherOwed)}. Against these: fixed assets ${r(F.fixed)}, stock ${r(F.stock)}, debtors ${r(F.debtors)}, bank ${r(F.bank)}.`,
      `**Also.** Opening stock ${r(F.openStock)} and debtors ${r(F.openDebtors)}. The share sells at ₹ 54 and pays ₹ 1.80.`,
    ].join('\n'),
    table: {
      caption: 'The ratios of Revati Ltd',
      head: ['Ratio', 'Working', 'Result'],
      rows: [
        ['Current ratio', '15,00,000 ÷ 7,50,000', '2:1'],
        ['Quick ratio, without stock', '8,00,000 ÷ 7,50,000', '1.07:1'],
        ['Debt-equity, long-term debt', '10,00,000 ÷ 25,00,000', '0.4:1'],
        ['Interest cover', '8,40,000 ÷ 1,20,000', '7 times'],
        ['Stock turnover, on cost and average stock', '42,00,000 ÷ 6,00,000', '7 times'],
        ['Collection period, on credit sales and average debtors', '6,00,000 × 12 ÷ 48,00,000', '1.5 months'],
        ['Gross profit ratio', '18,00,000 ÷ 60,00,000', '30%'],
        ['Operating profit ratio', '8,40,000 ÷ 60,00,000', '14%'],
        ['Net profit ratio', '5,40,000 ÷ 60,00,000', '9%'],
        ['Return on capital employed, before tax', '8,40,000 ÷ 35,00,000', '24%'],
        ['Return on equity', '5,40,000 ÷ 25,00,000', '21.6%'],
        ['Earnings per share', '5,40,000 ÷ 1,50,000 shares', '₹ 3.60'],
        ['Price-earnings ratio', '54 ÷ 3.60', '15 times'],
        ['Payout ratio', '1.80 ÷ 3.60', '50%'],
        ['Dividend yield', '1.80 ÷ 54', '3.33%'],
      ],
    },
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'steps',
    title: 'Which figure goes where',
    steps: [
      { title: 'Liquidity', md: '**Current ratio** = current assets ÷ current liabilities. **Quick ratio** leaves out stock and prepaid expenses, as neither can pay a bill soon. An overdraft is a current liability. If a question calls it a lasting arrangement with the bank, leave it out of quick liabilities and say so. **Defensive interval** = quick assets ÷ cash spent in a day. Depreciation is not part of that spending.' },
      { title: 'Solvency', md: '**Debt-equity** = long-term debt ÷ shareholders’ funds. Some use all debt, so read the question. **Proprietary ratio** = shareholders’ funds ÷ total tangible assets. **Capital gearing** compares equity shareholders’ funds with the capital that carries a fixed interest or dividend. **Interest cover** = profit before interest and tax ÷ interest. **Debt service cover** = (profit after tax + depreciation + interest) ÷ (interest + instalment).' },
      { title: 'Activity', md: '**Stock turnover** goes with cost of goods sold. **Debtors turnover** goes with credit sales, and bills receivable count as debtors. **Creditors turnover** goes with credit purchases, and bills payable count as creditors. If purchases are not given: cost of goods sold + closing stock − opening stock. To turn a turnover into time, divide 365 days or 12 months by it.' },
      { title: 'Returns', md: '**Match the profit with the money.** Capital employed holds the money of shareholders and long-term lenders, so take profit before interest. Shareholders’ funds go with profit after tax. Equity shareholders’ funds go with profit after tax **and** preference dividend. Return on equity can also be taken apart: net margin × asset turnover × equity multiplier. This is the DuPont way.' },
      { title: 'The share', md: '**EPS** = (profit after tax − preference dividend) ÷ number of equity shares. **P/E** = price ÷ EPS. **Payout** = dividend ÷ EPS. **Yield** = dividend ÷ price. **Price to book** = price ÷ book value per share. **Tobin’s q** = market value of the assets ÷ cost of replacing them.' },
      { title: 'Special trades', md: 'Some trades have ratios of their own. A hotel watches the share of rooms filled. A bus company watches passenger kilometres and cost per kilometre. A bank watches loans against deposits. A telephone company watches revenue per customer.' },
    ],
  },
  {
    type: 'table',
    table: {
      caption: 'One deal, three starting points: what happens to the current ratio',
      head: ['Deal', 'Ratio above 1', 'Ratio of exactly 1', 'Ratio below 1', 'Working capital'],
      rows: [
        ['Creditors paid from the bank', 'Rises', 'Same', 'Falls', 'Same'],
        ['Goods bought on credit', 'Falls', 'Same', 'Rises', 'Same'],
        ['Debtors pay up', 'Same', 'Same', 'Same', 'Same'],
        ['Machine bought for cash', 'Falls', 'Falls', 'Falls', 'Falls'],
        ['Shares issued for cash', 'Rises', 'Rises', 'Rises', 'Rises'],
        ['Long loan used to pay creditors', 'Rises', 'Rises', 'Rises', 'Rises'],
      ],
    },
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'text',
    md: [
      '**Reading: cause, then caution**',
      'Never comment on a ratio alone. Use three steps.',
      '- **Say what moved, and what did not.** “The current ratio rose from 1.9 to 2.3, while the quick ratio fell from 1.1 to 0.8.”',
      '- **Name the cause that fits both.** The rise is in stock, as stock is what stands between the two ratios. A slower stock turnover would confirm it.',
      '- **Add a caution.** Stock may be high for one season, or because a price rise is expected. Ask for the stock of other months.',
      '',
      'Be careful with four things. The balance sheet shows **one day**, which may have been dressed up. Two firms may use **different methods** for stock or depreciation. **Rising prices** set new sales against old assets. And a return can rise because the **capital has shrunk** and not because the firm does better.',
    ].join('\n'),
  },
  {
    type: 'why',
    md: [
      '**Why does paying a creditor lift a ratio above 1 and lower one below 1?**',
      'Take ₹ 100 off both sides of 300:200. You get 200:100. The smaller figure has lost half of itself and the larger only a third, so the gap between them, in proportion, grows. Now take ₹ 100 off 200:300. You get 100:200. This time it is the assets that are smaller, and they lose the larger part.',
      'So an equal cut hurts the smaller side more. That is all there is to it, and it works for the quick ratio in the same way.',
    ].join('\n'),
  },
];

// ---------------------------------------------------------------- cards

const card = cardMaker(T);
const cards = [
  card('c1', 'Four standards for judging a ratio', 'Own past years, other firms of the trade, the budget, and a rule of thumb.', 'A stock turnover of 7 against 5 last year.', 'Judging a ratio with nothing beside it.'),
  card('c1', 'Limits of ratios', 'One-day balances, different accounting methods, changing prices, unclear definitions, and too many figures.', 'Stock on 31 March may be the lowest of the year.', 'Taking a correct sum for a correct conclusion.'),
  card('c2', 'Quick ratio', '(Current assets − stock − prepaid expenses) ÷ current liabilities.', '₹ 8,00,000 ÷ ₹ 7,50,000 = 1.07:1.', 'Leaving prepaid expenses among the quick assets.'),
  card('c2', 'Defensive interval', 'Quick assets ÷ cash operating expenses of one day.', '₹ 6,00,000 ÷ ₹ 10,000 = 60 days.', 'Counting depreciation as daily spending.'),
  card('c3', 'Paying creditors: effect on the current ratio', 'Above 1 it rises, at 1 it stays, below 1 it falls. Working capital does not change.', '300:200 becomes 200:100 when 100 is paid.', 'Saying that nothing changes as both sides fall equally.'),
  card('c3', 'Sum x to pay so that the current ratio becomes t', 'x = (t × current liabilities − current assets) ÷ (t − 1).', '₹ 9 lakh and ₹ 6 lakh, target 2: x = ₹ 3 lakh.', 'Dividing by t in place of t − 1.'),
  card('c4', 'Debt service coverage ratio', '(Profit after tax + depreciation + interest on the loan) ÷ (interest + instalment).', '(5 + 3 + 2) ÷ (2 + 3) = 2 times.', 'Leaving the instalment out of the lower figure.'),
  card('c4', 'Interest cover', 'Profit before interest and tax ÷ interest.', '₹ 8,40,000 ÷ ₹ 1,20,000 = 7 times.', 'Using profit after interest or after tax.'),
  card('c4', 'Capital gearing ratio', 'Equity shareholders’ funds compared with preference capital and loans. High gearing: the fixed-charge part is the larger.', '₹ 20 lakh to ₹ 15 lakh is 4:3, low geared.', 'Not saying which figure is on top.'),
  card('c5', 'Which sales or cost for which turnover?', 'Stock: cost of goods sold. Debtors: credit sales. Creditors: credit purchases.', '₹ 42 lakh of cost ÷ ₹ 6 lakh of average stock = 7 times.', 'Using sales for the stock turnover.'),
  card('c5', 'Collection period', 'Average debtors and bills receivable × 365 (or 12) ÷ credit sales.', '₹ 6 lakh × 12 ÷ ₹ 48 lakh = 1.5 months.', 'Using cash sales, or taking off the provision for doubtful debts without being told.'),
  card('c6', 'Profit for the return on capital employed', 'Profit before interest and, for the pre-tax return, before tax. Capital employed includes long-term loans.', '₹ 8,40,000 ÷ ₹ 35,00,000 = 24%.', 'Taking profit after the interest on those loans.'),
  card('c6', 'Return on equity shareholders’ funds', '(Profit after tax − preference dividend) ÷ (equity capital + reserves).', '(₹ 5,90,000 − ₹ 50,000) ÷ ₹ 27,00,000 = 20%.', 'Forgetting the reserves, or the preference dividend.'),
  card('c7', 'P/E, payout and yield in one line', 'Dividend yield = payout ratio ÷ price-earnings ratio.', '50% ÷ 15 = 3.33%.', 'Giving 1 ÷ P/E, which is the earnings yield.'),
  card('c8', 'Current ratio up, quick ratio down', 'Stock (or prepaid expenses) has grown. Check the stock turnover.', '1.9 to 2.3, and 1.1 to 0.8.', 'Praising the rise in the current ratio.'),
  card('c8', 'Signs of overtrading', 'Sales race ahead of long-term funds: creditors and overdraft swell, the quick ratio drops, margins may still look fine.', 'Sales up 80%, creditors doubled, no new capital.', 'Taking fast growth as proof of safety.'),
];

// ---------------------------------------------------------------- hand-written questions

const written: WrittenQuestion[] = [
  {
    conceptId: 'c8',
    difficulty: 'complex',
    text: 'In three years a company’s current ratio went 2.0, 2.1, 2.3 and its quick ratio 1.2, 1.1, 0.9. Debtors turnover rose from 7 to 10 times and stock turnover fell from 6 to 4 times. What is going on?',
    hints: ['Which current asset stands between the two ratios?'],
    working: 'Customers pay faster, so debtors are not the cause. Stock turns more slowly, and it is the item that lifts one ratio and not the other.',
    explanation: 'Stock is building up. The rising current ratio hides a weaker power to pay.',
    choices: [
      ['Liquidity improves each year, as the rising current ratio shows', 'Read one ratio and stopped.', 'The quick ratio falls all the while. The rise is in stock only.', 'key'],
      ['Customers are slow to pay, so debtors have grown out of proportion', 'Read the debtors turnover the wrong way round.', 'A higher turnover means faster payment.'],
      'Stock is building up, and the power to pay at short notice is weaker',
      ['Creditors are paid too early, which lowers one ratio and lifts the other', 'Named a cause that cannot split the two ratios.', 'Paying creditors changes both ratios through the same liabilities.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'medium',
    text: 'Gross profit ratio stayed at 28% for two years. Net profit ratio fell from 10% to 6%. Which of these could explain the fall?',
    hints: ['What is deducted between gross profit and net profit?'],
    working: 'Buying costs and selling prices act on gross profit, which did not move as a share of sales. The cause must come below it.',
    explanation: 'Higher selling, office or finance cost explains it. Anything that acts on cost of goods sold would have shown in the gross profit ratio.',
    choices: [
      ['Suppliers raised the price of the goods', 'Chose a cost that sits above gross profit.', 'Dearer goods would have cut the gross profit ratio too.', 'key'],
      ['The company paid a larger dividend', 'Took dividend as an expense.', 'Dividend is a share-out of profit after it has been worked out.'],
      ['Selling prices were cut to fight a rival', 'Chose a cause that acts on gross profit.', 'Lower prices would have cut the gross profit ratio too.'],
      'Delivery and advertising took more of sales',
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'medium',
    text: 'A company with a debt-equity ratio of 1:1 takes each of these steps by itself. Which one raises the ratio?',
    conventions: ['Debt means long-term borrowings. Equity means all shareholders’ funds.'],
    hints: ['For each step, ask which of the two funds changes.'],
    working: 'New shares and kept profit add to equity. Turning debentures into shares moves money from debt to equity. Buying a machine on a five-year loan adds to debt only.',
    explanation: 'Only the machine bought on a long loan adds to debt and leaves equity alone.',
    choices: [
      ['Issuing bonus shares out of the reserves', 'Thought that new shares change the total funds.', 'Reserves become share capital. Shareholders’ funds and debt are both as before.', 'key'],
      'Buying a machine on a loan for five years',
      ['Turning debentures into equity shares', 'Reversed the effect.', 'Debt falls and equity rises, so the ratio falls.'],
      ['Keeping back the whole profit of the year', 'Forgot that reserves are part of equity.', 'Equity grows and debt does not, so the ratio falls.'],
    ],
  },
  {
    conceptId: 'c1',
    difficulty: 'easy',
    text: 'A maker of heavy machines has a stock turnover of 3 times. A dairy has 90 times. Which statement is fair?',
    hints: ['Could a dairy keep its stock for four months?'],
    working: 'Milk spoils in days and machines take months to build. The two trades cannot be judged by one standard.',
    explanation: 'Each should be compared with firms of its own trade, or with its own past.',
    choices: [
      ['The dairy is 30 times better run than the machine maker', 'Compared firms from different trades.', 'The gap comes from the goods and not from the managers.', 'key'],
      ['The machine maker must have large stocks that cannot be sold', 'Took a low figure for a fault.', 'Three times may be quite normal where building one machine takes months.'],
      'Each should be judged against others in its own trade',
      ['A ratio of that size for the dairy must be a mistake', 'Doubted a figure that fits the trade.', 'Stock that is sold in about four days turns some 90 times a year.'],
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'complex',
    text: 'Two companies earn ₹ 10 a share and pay ₹ 4. The share of the first sells at ₹ 200 and that of the second at ₹ 80. What do these prices suggest?',
    hints: ['Work out the price-earnings ratio of each.'],
    working: 'P/E is 20 and 8. The payout is 40% for both. Buyers pay more for each rupee of the first company’s earnings.',
    explanation: 'The market expects more growth, or sees less risk, in the first. The ratio shows an opinion and not a fact, and it can turn out wrong.',
    choices: [
      ['The first pays the better dividend for the money put in', 'Looked at the price and not at the yield.', 'The yield is 2% on the first and 5% on the second.', 'key'],
      'Buyers expect more growth, or see less risk, in the first',
      ['The first has earned more profit for each of its shares', 'Mixed up price and earnings.', 'Both earned ₹ 10 a share.'],
      ['The second keeps back more of its profit for the future', 'Expected the price to show the payout.', 'Both pay ₹ 4 out of ₹ 10, so both keep 60%.'],
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

// ---------------------------------------------------------------- ladder

const ladder = [
  lessonLevel(T, 1, 'Lesson: one firm, fifteen ratios'),
  cardsLevel(T, 2, 'Cards: which figure goes where'),
  questionLevel(T, 3, 'recognition', 'Know the families', 10, 0.8, {
    templateIds: ['F10.family-of-the-ratio', 'F10.true-uses-and-limits', 'F10.match-ratio-and-its-base', 'F10.tf-solvency'],
    handwrittenIds: hwIds(T, 4),
  }),
  questionLevel(T, 4, 'practice', 'First figures', 10, 0.7, { kinds: ['mcq'], difficulty: ['easy'] }),
  questionLevel(T, 5, 'guided', 'Liquidity and what moves it', 8, 0.7, {
    templateIds: ['F10.quick-ratio-from-balances', 'F10.defensive-interval', 'F10.one-deal-and-the-current-ratio', 'F10.sum-that-brings-the-target-ratio'],
  }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Speed, cover and returns', 10, 0.7, {
    templateIds: ['F10.average-collection-period', 'F10.time-taken-to-pay-suppliers', 'F10.debt-service-cover', 'F10.return-on-capital-employed', 'F10.return-on-equity-in-three-factors', 'F10.yield-from-payout-and-pe', 'F10.true-solvency'],
    handwrittenIds: hwIds(T, 2, 3),
  }),
  questionLevel(T, 7, 'medium', 'Find the cause', 10, 0.7, {
    templateIds: ['F10.cause-behind-the-change', 'F10.what-the-ratios-say-together', 'F10.true-share-ratios'],
    handwrittenIds: hwIds(T, 1),
  }),
  questionLevel(T, 8, 'complex', 'Harder questions', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 5) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 180 }),
];

const glossary = [
  { term: 'Ratio', definition: 'One figure divided by another to show how the two are related.' },
  { term: 'Current ratio', definition: 'Current assets divided by current liabilities.' },
  { term: 'Quick ratio', definition: 'Current assets without stock and prepaid expenses, divided by current liabilities; also called the acid test or liquid ratio.' },
  { term: 'Working capital', definition: 'Current assets less current liabilities.' },
  { term: 'Defensive interval', definition: 'The number of days for which quick assets would pay the running costs of the business.' },
  { term: 'Capital employed', definition: 'The long-term money in the business: shareholders’ funds and long-term loans.' },
  { term: 'Capital gearing', definition: 'How the equity shareholders’ funds compare with capital that carries a fixed interest or dividend.' },
  { term: 'Debt service coverage ratio', definition: 'Cash earned for the lender divided by the interest and instalments of the year.' },
  { term: 'Stock turnover', definition: 'The number of times the average stock is sold and replaced in a year.' },
  { term: 'Collection period', definition: 'The average time that customers on credit take to pay.' },
  { term: 'Price-earnings ratio', definition: 'The market price of a share divided by its yearly earnings.' },
  { term: 'Dividend yield', definition: 'The yearly dividend of a share as a percentage of its market price.' },
  { term: 'Window dressing', definition: 'Arranging deals just before the balance sheet date so that the figures look better.' },
  { term: 'Overtrading', definition: 'Growth in sales that the long-term funds of a firm are too small to support.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P11',
    unitId: 'P11-M3',
    unitTitle: 'Tools for financial analyses',
    title: 'Ratios: meaning, working and reading',
    summary:
      'The five families of ratios with the exact figures each one uses, what a single deal does to the current ratio above, at and below 1, solvency and cover, turnover and days, margins and returns, the ratios of a share, and how to read several ratios together with a cause and a caution.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
