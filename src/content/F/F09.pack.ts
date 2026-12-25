/**
 * F09 Comparative and common-size statements, and trends: the topic pack. Reading across the years and down one
 * statement, what is taken as 100, points and percent, trend percentages, and the cautions that go with all of them.
 */
import { toDecimals } from '@/engine/math/round';
import { formatRupees as r } from '@/engine/math/money';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';

const T = 'F09';

const concepts: Concept[] = [
  { id: 'c1', title: 'Across the years, or down the page', oneLiner: 'Horizontal analysis compares years. Vertical analysis compares lines with one base.', links: ['c2', 'c3'] },
  { id: 'c2', title: 'Comparative statements', oneLiner: 'Two years side by side, with the change in rupees and in percent of the earlier year.', links: ['c1', 'c5'] },
  { id: 'c3', title: 'Common-size income statement', oneLiner: 'Net sales are 100, and every line is a share of them.', links: ['c4', 'c6'] },
  { id: 'c4', title: 'Common-size balance sheet', oneLiner: 'The total is 100 on each side, so the statement shows structure.', links: ['c3', 'c6'] },
  { id: 'c5', title: 'Trend percentages', oneLiner: 'Many years of one item, each as a percentage of one fixed base year.', links: ['c2', 'c6'] },
  { id: 'c6', title: 'Reading the tools together', oneLiner: 'Shares show structure, trends show movement, and rupees show size.', links: ['c3', 'c5', 'c7'] },
  { id: 'c7', title: 'Cautions', oneLiner: 'Mind the base year, prices, changed policies, and small figures.', links: ['c5', 'c6'] },
];

// ---------------------------------------------------------------- the worked example

/** Three years of Kosi Ltd. Used by the lesson and worked again by the test. */
export const YEARS = {
  sales: [500_000, 600_000, 750_000],
  cost: [300_000, 372_000, 480_000],
  expenses: [120_000, 132_000, 150_000],
} as const;
const [S, C, E] = [YEARS.sales, YEARS.cost, YEARS.expenses];
export const profit = S.map((s, i) => s - C[i]! - E[i]!);
const of = (a: number, b: number) => `${Number(toDecimals((100 * a) / b, 2))}%`;
const trend = (xs: readonly number[]) => xs.map((x) => String(Number(toDecimals((100 * x) / xs[0]!, 2))));

const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c3',
    difficulty: 'easy',
    text: 'Wages were ₹ 80,000 on net sales of ₹ 4,00,000 last year, and ₹ 90,000 on ₹ 5,00,000 this year. What do the two years show side by side?',
    hints: ['Work out the share of net sales in each year.'],
    working: 'Last year 80,000 ÷ 4,00,000 = 20%. This year 90,000 ÷ 5,00,000 = 18%.',
    explanation: 'Wages rose by 12.5%, and sales by 25%. So each rupee of sales now carries less wages.',
    choices: [
      ['Wages rose in rupees and as a share of net sales', 'Took it for granted that both move together.', 'Sales grew faster than wages.', 'key'],
      'Wages rose in rupees but fell as a share of net sales',
      ['Wages fell in rupees and as a share of net sales', 'Read the rupee figures the wrong way round.', 'Wages went from ₹ 80,000 to ₹ 90,000.'],
      ['Wages rose by 2% of net sales between the two years', 'Turned the movement of the share round.', 'The share went from 20% down to 18%.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'medium',
    text: 'The trend percentages of sales are 100, 125 and 150 for three years. By how much did sales grow in the third year?',
    hints: ['From which figure did the third year start?'],
    working: '(150 − 125) ÷ 125 × 100 = 20%.',
    explanation: 'The 25 points are points of the base year. The third year started from 125.',
    choices: [
      ['By 25%', 'Took points of the base year for a growth rate.', 'The growth of the third year is measured on the second year.', 'key'],
      ['By 50%', 'Gave the growth of both years together.', 'The question asks for the third year only.'],
      'By 20%',
      ['By 16.67%', 'Divided by the later year.', 'The growth starts from 125, not from 150.'],
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**A figure needs a neighbour**',
      'A shop spent ₹ 9 lakh on wages. Is that much? Nobody can say. If it was ₹ 6 lakh last year, or if sales are ₹ 90 lakh, the figure begins to speak. Analysis gives each figure something to be compared with.',
      '- **Horizontal analysis** compares one item across years. **Comparative statements** do this for two years, and **trend percentages** for many.',
      '- **Vertical analysis** compares the items of one statement with a common base. **Common-size statements** do this.',
      '- **Ratios** relate two chosen figures. They have a topic of their own.',
    ].join('\n'),
  },
  {
    type: 'table',
    table: {
      caption: 'What is taken as 100?',
      head: ['Statement', 'Taken as 100', 'It shows', 'It does not show'],
      rows: [
        ['Comparative', 'The same item in the earlier year', 'Change in rupees and in percent', 'How large the item is beside others'],
        ['Common-size, income', 'Net sales of the same year', 'What each cost takes out of sales', 'Whether sales have grown'],
        ['Common-size, balance sheet', 'The total on the same date', 'How funds are raised and used', 'The size of the company'],
        ['Trend percentages', 'The same item in the base year', 'Direction over many years', 'Whether the sum is large or small'],
      ],
    },
  },
  {
    type: 'steps',
    title: 'Working it out',
    steps: [
      { title: 'Change', md: 'This year − last year. In percent: change ÷ **last year** × 100. Work out the change of each profit from its own figures. The percentages of the lines above cannot be added.' },
      { title: 'Share', md: 'Item ÷ net sales × 100, or item ÷ total of the balance sheet × 100. Take **net** sales, after returns.' },
      { title: 'Trend percentage', md: 'Figure of the year ÷ figure of the **base year** × 100. The base stays the same for the whole series.' },
      { title: 'New base', md: 'Divide every trend percentage by that of the new base year, and multiply by 100.' },
      { title: 'Without the price rise', md: 'Trend of sales ÷ trend of prices × 100 gives the trend of the quantity.' },
    ],
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'example',
    title: 'Worked example: Kosi Ltd over three years',
    md: `Net sales were ${S.map((x) => r(x)).join(', ')}. Cost of goods sold was ${C.map((x) => r(x)).join(', ')}. Operating expenses were ${E.map((x) => r(x)).join(', ')}. The table shows shares of net sales for the first and the third year, and trend percentages.`,
    table: {
      caption: 'Common-size lines and trends of Kosi Ltd',
      head: ['Line', 'Share, year 1', 'Share, year 3', 'Trend, year 2', 'Trend, year 3'],
      rows: [
        ['Net sales', '100%', '100%', trend(S)[1]!, trend(S)[2]!],
        ['Cost of goods sold', of(C[0], S[0]), of(C[2], S[2]), trend(C)[1]!, trend(C)[2]!],
        ['Operating expenses', of(E[0], S[0]), of(E[2], S[2]), trend(E)[1]!, trend(E)[2]!],
        ['Net profit', of(profit[0]!, S[0]), of(profit[2]!, S[2]), trend(profit)[1]!, trend(profit)[2]!],
      ],
    },
  },
  {
    type: 'text',
    md: [
      '**Reading it together**',
      `Profit grew by 50%, in step with sales. The net margin stayed at 16%, so at first sight nothing happened. But the lines above tell more. The cost of goods took ${of(C[0], S[0])} of sales and now takes ${of(C[2], S[2])}. The operating expenses fell from ${of(E[0], S[0])} to ${of(E[2], S[2])} and hid this. How long can expenses go on falling as a share of sales? That is the question to ask.`,
      '',
      '**Points and percent.** A margin that goes from 20% to 25% has risen by 5 **points**, and by 25 **percent** of itself.',
    ].join('\n'),
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'why',
    md: [
      '**Why can correct percentages mislead?**',
      'Because a percentage hides its base. Before you judge, ask:',
      '- Was the **base year** normal? After a year of strike or flood, every year looks wonderful.',
      '- Are **prices** in it? Sales that rise by 6% while prices rise by 6% have not grown in quantity.',
      '- Were the **accounting policies** the same? A new method of depreciation breaks the series.',
      '- Is the **sum** large? Up 400% may mean ₹ 20,000.',
      '- Was the base **nil or a loss**? Then a percentage has no meaning. Show rupees only.',
      '- What did **others in the trade** do? Growth of 8% is poor if the trade grew by 15%.',
    ].join('\n'),
  },
];

// ---------------------------------------------------------------- cards

const card = cardMaker(T);
const cards = [
  card('c1', 'Horizontal analysis', 'One item compared across two or more years.', 'Rent up by 6% since last year.', 'Calling a share of sales horizontal.'),
  card('c1', 'Vertical analysis', 'The items of one statement compared with a common base of the same date or year.', 'Rent takes 4% of net sales.', 'Comparing two years and calling it vertical.'),
  card('c2', 'Change in percent', '(This year − last year) ÷ last year × 100.', '(92 − 80) ÷ 80 = 15%.', 'Dividing by this year.'),
  card('c2', 'Last year from this year', 'This year ÷ (100 + rise in percent) × 100.', '₹ 4,60,000 after a rise of 15%: ₹ 4,00,000.', 'Taking 15% off ₹ 4,60,000.'),
  card('c2', 'Why show rupees too?', 'A large percentage on a small figure can mislead.', '₹ 5,000 to ₹ 25,000 is up 400%.', 'Ranking items by percentage only.'),
  card('c3', 'Base of a common-size income statement', 'Net sales: sales less returns.', 'Cost 3,60,000 ÷ net sales 6,00,000 = 60%.', 'Using sales before returns.'),
  card('c3', 'Cost up in rupees, down in share', 'It happens when sales grow faster than the cost.', 'Wages 80 of 400, then 90 of 500: 20% to 18%.', 'Calling every rise in rupees bad.'),
  card('c4', 'Base of a common-size balance sheet', 'Total assets on one side, total funds and liabilities on the other. Both are the same sum.', 'Stock 3 of 15: 20%.', 'Using current assets as the base.'),
  card('c4', 'Total from one share', 'Known figure ÷ its share × 100.', '₹ 1,40,000 is 20%: total ₹ 7,00,000.', 'Multiplying by the share.'),
  card('c5', 'Trend percentage', 'Figure of the year ÷ figure of the base year × 100.', '84 ÷ 60 × 100 = 140.', 'Changing the base every year.'),
  card('c5', 'Growth of one year from trends', '(Later trend − earlier trend) ÷ earlier trend × 100.', '125 to 150: 20%.', 'Saying 25%.'),
  card('c5', 'Moving the base year', 'New trend = old trend ÷ old trend of the new base year × 100.', '175 ÷ 125 × 100 = 140.', 'Taking off 25 points.'),
  card('c6', 'Points and percent', 'From 20% to 25% is 5 points, and 25% of the old figure.', 'Margin 20% to 25% on equal sales: gross profit up by 25%.', 'Saying that profit rose by 5%.'),
  card('c6', 'Debtors at 205, sales at 146', 'Customers pay more slowly, or credit is easier.', 'Ask for the age of the debts.', 'Saying that debtors grow because sales grow.'),
  card('c7', 'Growth without the price rise', 'Trend of sales ÷ trend of prices × 100 − 100.', '132 ÷ 110: up by 20%.', '32 − 10 = 22%.'),
  card('c7', 'Base of nil, or a loss', 'No useful percentage. Show the change in rupees.', 'From a loss of ₹ 2 lakh to a profit of ₹ 3 lakh: better by ₹ 5 lakh.', 'Printing −250%.'),
];

// ---------------------------------------------------------------- hand-written questions

const written: WrittenQuestion[] = [
  {
    conceptId: 'c6',
    difficulty: 'complex',
    text: 'Gross profit fell from 40% to 36% of net sales, and operating expenses fell from 25% to 19%. Net sales grew by 10%. There are no other items. What happened to net profit in rupees?',
    hints: ['Give last year’s net sales the value 100.'],
    working: 'Last year: 40 − 25 = 15 on sales of 100. This year: 17% of 110 = 18.7. Growth = 3.7 ÷ 15 = 24.67%.',
    explanation: 'The savings in expenses were larger than the loss in gross margin, and they were earned on larger sales.',
    choices: [
      ['It rose by 12%', 'Added 2 points of margin to 10% of growth.', 'The margin rose from 15% to 17%, which is 13.33% of itself.', 'key'],
      ['It fell, as the gross margin fell by 4 points', 'Stopped at the gross profit.', 'Operating expenses fell by 6 points.'],
      'It rose by 24.67%',
      ['It rose by 13.33%', 'Left out the growth in sales.', 'The better margin was earned on sales that were 10% larger.'],
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'medium',
    text: 'A company had a net loss of ₹ 2 lakh last year and a net profit of ₹ 3 lakh this year. What should the comparative statement show in the percentage column?',
    hints: ['What does the formula give, and does it make sense?'],
    working: '(3 − (−2)) ÷ (−2) × 100 = −250%, though the result is better.',
    explanation: 'With a base below nil the sign turns round. Show the change of ₹ 5 lakh and leave the percentage out.',
    choices: [
      ['A change of −250%', 'Used the formula without a look at the result.', 'A minus sign beside an improvement misleads the reader.', 'key'],
      ['A change of +250%', 'Dropped the sign to make it look right.', 'A percentage of a loss has no clear meaning, whatever its sign.'],
      ['A change of +150%', 'Set the profit against the size of the loss.', 'That is 3 ÷ 2, which measures nothing useful here.'],
      'No percentage, with the change of ₹ 5 lakh shown in rupees',
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'medium',
    text: 'In a common-size balance sheet, fixed assets fell from 60% to 50%. No fixed assets were sold or bought, and their depreciation was ₹ 10 lakh on an opening value of ₹ 60 lakh. What happened to total assets?',
    hints: ['Find the closing value of the fixed assets, then the total.'],
    working: 'Opening total: 60 ÷ 60% = ₹ 100 lakh. Closing total: (60 − 10) ÷ 50% = ₹ 100 lakh.',
    explanation: 'The share fell only because of depreciation, and other assets grew by the same ₹ 10 lakh.',
    choices: [
      'They stayed at ₹ 100 lakh',
      ['They fell by ₹ 10 lakh', 'Looked at the fixed assets only.', 'If only these had fallen, their share would be 50 ÷ 90 = 55.56%.', 'key'],
      ['They rose to ₹ 120 lakh', 'Left out the depreciation.', 'The closing value of the fixed assets is ₹ 50 lakh, not ₹ 60 lakh.'],
      ['They fell by 10%', 'Took the points of the share for a change in the total.', 'A share can move although the total stays the same.'],
    ],
  },
  {
    conceptId: 'c1',
    difficulty: 'easy',
    text: 'A bank wants to compare the cost structure of a small dairy with that of a large one for the same year. Which tool fits best?',
    hints: ['The two differ in size. How can size be taken out?'],
    working: 'Common-size income statements show each cost as a share of net sales.',
    explanation: 'With net sales at 100 in both, the two can be read side by side.',
    choices: [
      ['A comparative income statement of the large dairy', 'Chose a tool for two years of one firm.', 'It shows change over time and not structure.', 'key'],
      ['Trend percentages of the sales of both dairies', 'Chose a tool for movement over years.', 'Trends show growth and say nothing about costs.'],
      'Common-size income statements of both dairies',
      ['A cash flow statement of the small dairy', 'Chose a tool for cash.', 'It shows flows of cash and not the structure of costs.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'complex',
    text: 'With 2023-24 as 100, sales of division P are 180 and those of division Q are 120 in 2026-27. In 2023-24, P sold for ₹ 10 lakh and Q for ₹ 90 lakh. What is the trend percentage of the two together?',
    hints: ['Go back to rupees before you add.'],
    working: 'P: 18. Q: 108. Together 126 on a base of 100.',
    explanation: 'Q weighs nine times as much, so the joint trend lies close to that of Q.',
    choices: [
      ['150', 'Took the simple average of 180 and 120.', 'The two divisions are very different in size.', 'key'],
      ['300', 'Added the two trend percentages.', 'Each of them has its own base.'],
      ['174', 'Exchanged the weights of the two divisions.', 'P was ₹ 10 lakh and Q ₹ 90 lakh.'],
      '126',
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

// ---------------------------------------------------------------- ladder

const ladder = [
  lessonLevel(T, 1, 'Lesson: a figure needs a neighbour'),
  cardsLevel(T, 2, 'Cards: bases and formulas'),
  questionLevel(T, 3, 'recognition', 'Which tool, which base?', 10, 0.8, {
    templateIds: ['F09.which-tool', 'F09.match-the-base', 'F09.horizontal-or-vertical', 'F09.tf-percentages'],
    handwrittenIds: hwIds(T, 4),
  }),
  questionLevel(T, 4, 'practice', 'One step', 10, 0.7, { kinds: ['mcq'], difficulty: ['easy'] }),
  questionLevel(T, 5, 'guided', 'Changes and shares', 8, 0.7, {
    templateIds: ['F09.last-year-from-the-change', 'F09.profit-change-of-two-years', 'F09.profit-from-common-size-lines', 'F09.figure-from-its-share'],
  }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Trends', 10, 0.7, {
    templateIds: ['F09.trend-on-a-new-base', 'F09.growth-of-one-year-from-the-trend', 'F09.figure-from-the-trend', 'F09.true-trends-and-cautions'],
    handwrittenIds: hwIds(T, 2),
  }),
  questionLevel(T, 7, 'medium', 'Reading the statements', 10, 0.7, {
    templateIds: ['F09.true-common-size', 'F09.what-the-percentages-say', 'F09.share-from-two-trends', 'F09.three-statements-tools'],
    handwrittenIds: hwIds(T, 3),
  }),
  questionLevel(T, 8, 'complex', 'Harder questions', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 1, 5) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 180 }),
];

const glossary = [
  { term: 'Horizontal analysis', definition: 'Comparison of an item across two or more years.' },
  { term: 'Vertical analysis', definition: 'Comparison of the items of one statement with a common base.' },
  { term: 'Comparative statement', definition: 'A statement of two years side by side with the change in rupees and in percent.' },
  { term: 'Common-size statement', definition: 'A statement in which every line is a percentage of net sales or of the balance sheet total.' },
  { term: 'Net sales', definition: 'Sales after returns and allowances.' },
  { term: 'Trend percentage', definition: 'The figure of a year as a percentage of the same item in the base year.' },
  { term: 'Base year', definition: 'The year whose figures are taken as 100. It should be a normal year.' },
  { term: 'Percentage point', definition: 'The unit for the difference between two percentages, as from 20% to 25%.' },
  { term: 'Price index', definition: 'The level of prices as a percentage of their level in a base year.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P11',
    unitId: 'P11-M3',
    unitTitle: 'Tools for financial analyses',
    title: 'Comparative and common-size statements, and trends',
    summary:
      'How to read accounts across the years and down one statement: comparative statements with changes in rupees and in percent, common-size income statements and balance sheets, trend percentages with a base year and a change of base, how the tools are read together, and the cautions on prices, odd base years, changed policies and small figures.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
