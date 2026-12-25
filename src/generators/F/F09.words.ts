/** F09 word templates: which tool answers which question, what is 100, and how to read the three statements with care. */
import type { Template } from '../api';
import { classifyTemplate, err, fact, factTemplate, item, matchTemplate, sceneTemplate, statementsTemplate, tfTemplate, twoMarks, type Fact, type Scene } from './F10.shared';

const TOOL = {
  comparative: { label: 'Comparative statement', means: 'It sets two years side by side and shows the change in rupees and in percent of the earlier year.' },
  common: { label: 'Common-size statement', means: 'It shows each line as a percentage of net sales or of the total of the balance sheet.' },
  trend: { label: 'Trend percentages', means: 'They show several years of one item as percentages of one base year.' },
  cash: { label: 'Cash flow statement', means: 'It shows where cash came from and where it went in a year.' },
} as const;

const tool = classifyTemplate({
  id: 'F09.which-tool',
  conceptId: 'c1',
  difficulty: 'easy',
  cats: TOOL,
  ask: 'Which tool answers this question best?',
  hints: ['Is it about two years, about one base inside a year, or about many years?'],
  items: [
    item('By how many rupees, and by what percentage, did each expense move since last year?', 'comparative', 'trend', 'Both measures of change are asked for, and for two years only.'),
    item('Did fixed assets grow faster than long-term loans between the last two balance sheets?', 'comparative', 'common', 'Two balance sheets are set side by side, line by line.'),
    item('How much of each ₹ 100 of sales goes into wages?', 'common', 'comparative', 'Net sales are taken as 100.'),
    item('How does the cost structure of a small mill compare with that of a very large one?', 'common', 'comparative', 'Percentages of sales take the size of the two firms out of the picture.'),
    item('What part of the total assets is tied up in stock?', 'common', 'trend', 'The total of the assets is taken as 100.'),
    item('Has profit kept pace with sales over the last eight years?', 'trend', 'comparative', 'Two items are followed over many years from one starting point.'),
    item('In which direction have sales moved since the plant opened six years ago?', 'trend', 'common', 'One item is followed over many years.'),
    item('Why is there less money in the bank although the profit is higher?', 'cash', 'comparative', 'Only the flows of cash can explain this.'),
    item('Was the new factory paid for out of loans or out of operations?', 'cash', 'common', 'The question is about where money came from.'),
  ],
});

const DIRECTION = {
  horizontal: { label: 'Horizontal analysis', means: 'It compares one item across years.' },
  vertical: { label: 'Vertical analysis', means: 'It compares the items of one statement with a common base in the same year.' },
  ratio: { label: 'Ratio analysis', means: 'It relates two chosen figures to each other, often from two different statements.' },
  neither: { label: 'None of these', means: 'This is for work that prepares or checks the accounts and does not analyse them.' },
} as const;
const direction = classifyTemplate({
  id: 'F09.horizontal-or-vertical',
  conceptId: 'c1',
  difficulty: 'medium',
  cats: DIRECTION,
  ask: 'What kind of analysis is this?',
  hints: ['Does the comparison run across the years, or down one statement?'],
  items: [
    item('Rent is 6% higher than in the year before.', 'horizontal', 'vertical', 'One item is compared across two years.'),
    item('Sales are at 164, with 2021-22 taken as 100.', 'horizontal', 'ratio', 'One item is compared with a base year.'),
    item('Debtors rose by ₹ 3 lakh, and creditors by ₹ 5 lakh, since last March.', 'horizontal', 'vertical', 'Each item is compared across two dates.'),
    item('Rent takes 6% of net sales this year.', 'vertical', 'horizontal', 'The item is compared with a base in the same year.'),
    item('Shareholders’ funds make up 58% of the balance sheet total.', 'vertical', 'ratio', 'The base is the total of the same statement.'),
    item('Each line of the income statement is written as a percentage of net sales.', 'vertical', 'horizontal', 'The whole statement is reduced to one common base.'),
    item('Cost of goods sold is 5 times the average stock.', 'ratio', 'vertical', 'A figure of the income statement is set against one of the balance sheet.'),
    item('Current assets are 1.8 times current liabilities.', 'ratio', 'horizontal', 'Two chosen figures are related to each other.'),
    item('The total of the debtors’ ledger is checked against the balance in the main ledger.', 'neither', 'horizontal', 'This tests whether the books are right. It says nothing about performance.'),
    item('Interest owed for March is entered before the accounts are closed.', 'neither', 'ratio', 'This is a part of preparing the accounts.'),
  ],
});

const bases = matchTemplate({
  id: 'F09.match-the-base',
  conceptId: 'c3',
  difficulty: 'easy',
  intro: 'Match each figure with the base that is taken as 100.',
  heads: ['Figure', 'Taken as 100'],
  pairs: [
    ['Wages in a common-size income statement', 'Net sales of the same year'],
    ['Stock in a common-size balance sheet', 'Total assets on the same date'],
    ['Creditors in a common-size balance sheet', 'Total funds and liabilities on the same date'],
    ['Change in wages in a comparative statement', 'Wages of the year before'],
    ['Wages of the fifth year in a trend series', 'Wages of the base year'],
    ['Change in creditors in a comparative statement', 'Creditors of the year before'],
  ],
  hints: ['Look for the word that names the statement.'],
});

const COMMON_FACTS: Fact[] = [
  fact('In a common-size income statement, net sales are taken as 100.', 'In a common-size income statement, net profit is taken as 100.', 'Every cost and the profit itself are then shares of net sales.'),
  fact('Common-size statements help to compare firms of very different size.', 'Common-size statements can be used only for firms of the same size.', 'Percentages take the scale out of the comparison.'),
  fact('A cost can rise in rupees while its share of net sales falls.', 'If a cost rises in rupees, its share of net sales must rise as well.', 'Sales may have grown faster than the cost.'),
  fact('In a common-size balance sheet, a smaller share of cash can go with more cash in rupees.', 'In a common-size balance sheet, a smaller share of cash always means less cash in rupees.', 'The total of the balance sheet may have grown faster than cash.'),
  fact('The lines on each side of a common-size balance sheet add up to 100.', 'The lines on both sides of a common-size balance sheet add up to 100 together.', 'Each side is measured against its own total, and the two totals are equal.'),
  fact('A common-size statement does not show whether sales have grown.', 'A common-size statement shows by how much sales have grown.', 'Net sales are 100 in every year, whatever they are in rupees.'),
  fact('A larger share of fixed assets is normal in a power company.', 'A larger share of fixed assets is a sign of poor management in any company.', 'The structure depends on the trade. Compare with firms of the same kind.'),
  fact('If one share in a common-size balance sheet rises, another share must fall.', 'If one share in a common-size balance sheet rises, all other shares may stay the same.', 'The shares always add up to 100.'),
];

const TREND_FACTS: Fact[] = [
  fact('The base year of a trend series should be a normal year.', 'The base year of a trend series should be the year with the lowest figure.', 'An odd base year makes every later year look too good or too bad.'),
  fact('Trend percentages of rupee figures include the effect of price rises.', 'Trend percentages of rupee figures leave out the effect of price rises.', 'The figures are not cleared of inflation unless somebody does it.'),
  fact('No trend percentage can be worked out if the base figure is nil.', 'If the base figure is nil, the trend percentage of the next year is 100.', 'Nothing can be divided by nil.'),
  fact('A change of accounting policy can break a trend.', 'A change of accounting policy leaves a trend as it was.', 'Figures from before and after the change are not alike until they are restated.'),
  fact('A high trend percentage may stand for a small sum in rupees.', 'A high trend percentage always stands for a large sum in rupees.', 'A cost that went from ₹ 1,000 to ₹ 3,000 has a trend of 300, and it still matters little.'),
  fact('The percentage change of a figure that went from a loss to a profit has no clear meaning.', 'A figure that went from a loss to a profit shows the best percentage change of all.', 'A base below nil turns the sign round. Show the change in rupees only.'),
  fact('A comparative statement shows changes in rupees as well as in percent.', 'A comparative statement shows changes in percent only.', 'A large percentage on a small sum can mislead, so both are shown.'),
  fact('Trends of two related items tell more than the trend of one item.', 'The trend of one item tells as much as the trends of two related items.', 'Debtors at 180 worry nobody if credit sales are at 190. They do if sales are at 120.'),
  fact('The analysis shows where to ask questions, not what the answers are.', 'The analysis shows the cause of each change, so no questions are needed.', 'A percentage shows that something moved. The cause has to be looked for in the notes and in the business.'),
];

const w = (value: string, mistake: string, why: string, key?: true) => err(value, mistake, why, key);
const SCENES: Scene[] = [
  {
    stem: 'Over five years the trend of sales is 100, 110, 121, 133, 146. The trend of debtors is 100, 118, 142, 171, 205. All sales are on credit. What is the best reading?',
    correct: 'Customers take longer to pay, so ask for the age of the debts',
    wrong: [
      w('Debtors grow because sales grow, so there is nothing to look into', 'Did not compare the two rates.', 'Debtors grew by 105% and sales by 46%.', true),
      w('The company sells less on credit than it did in the base year', 'Turned the evidence round.', 'All sales are on credit, and more is unpaid.'),
      w('Bad debts have been written off, which made the debtors grow', 'Turned the effect round.', 'A write-off lowers debtors.'),
    ],
    why: 'Debtors that grow much faster than credit sales point to slow collection or to easier credit.',
  },
  {
    stem: 'Cost of goods sold went from 60% to 66% of net sales in a year in which sales grew by 20%. Selling prices were cut by 9% at the start of the year, and the cost of a unit did not change. What is the most likely cause?',
    correct: 'Lower prices: the same unit cost is now a larger part of each sale',
    wrong: [
      w('Higher sales: a larger volume always raises the share of the cost', 'Took a growth in volume for the cause.', 'More units bring more cost and more sales in step.', true),
      w('Better buying: the cost of each unit has come down in the year', 'Turned the effect round.', 'Cheaper buying would lower the share.'),
      w('Higher rent: the shop now pays more to its landlord each month', 'Named a cost that is on another line.', 'Shop rent is not a part of the cost of goods sold of a trader.'),
    ],
    why: 'If a unit cost 60 and sold for 100, it now sells for 91, and 60 ÷ 91 is 66%.',
  },
  {
    stem: 'A comparative statement shows: donations up by 400%, raw materials up by 9%. In rupees, donations rose from ₹ 5,000 to ₹ 25,000, and materials from ₹ 80 lakh to ₹ 87 lakh. Where should the manager look first?',
    correct: 'At raw materials, as ₹ 7 lakh matters far more than ₹ 20,000',
    wrong: [
      w('At donations, as they have grown by the highest percentage of all', 'Ranked the items by percentage only.', 'The base was so small that the percentage says little.', true),
      w('At neither, as every business has costs that rise from year to year', 'Accepted a rise without a test.', 'Compare the 9% with the growth in output and in prices.'),
      w('At both in the same way, as each of them has gone up', 'Gave each item the same weight.', 'Time is short, so size decides.'),
    ],
    why: 'This is why a comparative statement shows rupees beside the percentages.',
  },
  {
    stem: 'A common-size balance sheet shows stock at 20% of total assets in both years. The owner says that stock has not changed. Total assets rose from ₹ 50 lakh to ₹ 80 lakh. What is true?',
    correct: 'Stock rose from ₹ 10 lakh to ₹ 16 lakh, which is in step with the total',
    wrong: [
      w('The owner is right, as the share of stock is the same in both years', 'Took a share for a sum.', 'The same share of a larger total is a larger sum.', true),
      w('Stock fell, as the other assets have grown faster', 'Did not test the statement.', 'If they had grown faster, the share of stock would be lower.'),
      w('Nothing can be said of stock, as only percentages have been given', 'Overlooked the totals.', 'The totals are given, and total times share gives the sum.'),
    ],
    why: 'A common-size statement shows structure. Growth has to be read from the rupee figures.',
  },
  {
    stem: 'A hotel shows a trend of net profit of 100, 480, 510, 530. The base year was 2020-21, when it was shut for seven months. The brochure says “profit has grown fivefold”. What is the fairest comment?',
    correct: 'The base year was not normal, so the growth looks far too good',
    wrong: [
      w('The claim is sound, as the figures have been worked out correctly', 'Checked the sums and not the base.', 'Correct sums on a poor base still mislead.', true),
      w('The claim is too modest, as the trend has reached 530', 'Took the last figure for the growth.', 'The growth is 430%, and the base is the trouble.'),
      w('The claim is wrong, as trends must never be used for net profit', 'Made up a rule.', 'Trends of profit are common. They need a fair base.'),
    ],
    why: 'With 2021-22 as the base, the last figure would be about 110. That tells the real story.',
  },
  {
    stem: 'Two shops sell the same goods. Common-size statements show rent at 12% of sales in shop A and 5% in shop B, and advertising at 1% in A and 7% in B. Net profit is 9% in both. Which reading is best?',
    correct: 'A pays for its place and B for its advertising, with equal success',
    wrong: [
      w('A is badly run, as its rent takes more than twice the share of B’s', 'Judged one line by itself.', 'The higher rent saves A most of the advertising.', true),
      w('B is badly run, as its advertising takes seven times the share of A’s', 'Judged one line by itself.', 'The advertising lets B do with a cheaper place.'),
      w('Both earn the same profit in rupees, as the net percentage is equal', 'Took a share for a sum.', 'The sales of the two shops may be very different.'),
    ],
    why: 'Lines that belong together have to be read together: 13% in A and 12% in B.',
  },
  {
    stem: 'Net profit rose by 18% over last year. On 1 April the company began to write off its machines over 15 years, where it had used 10 years before. Sales and other costs hardly moved. What should be said of the growth?',
    correct: 'It comes mainly from a new estimate, and hardly from better trading',
    wrong: [
      w('It is real, as a lower charge brings in more cash', 'Took a book entry for cash.', 'The charge moves no cash.', true),
      w('It shows better trading, as profit rose while sales were steady', 'Did not ask for the cause.', 'The lower depreciation explains it.'),
      w('It is false, as no company may change the lives of its machines', 'Made up a rule.', 'A changed estimate is allowed if it is justified and disclosed.'),
    ],
    why: 'Before two years are compared, they have to be put on the same footing.',
  },
  {
    stem: 'Sales of a company grew by 8% a year for three years. General prices grew by 6% a year, and its competitors’ sales by 15% a year. The directors’ report speaks of “strong growth”. What is the fairest reading?',
    correct: 'Growth in quantity is small, and the company is losing its place',
    wrong: [
      w('Growth is strong, as sales have gone up in each of the three years', 'Looked at the direction only.', 'Most of it is higher prices, and others do better.', true),
      w('Sales in rupees have gone down, once the price rises are left out', 'Confused two measures.', 'In rupees they rose by 8% a year. In quantity they rose by about 2%.'),
      w('Nothing can be said, as a trend may not be compared with others', 'Made up a rule.', 'A comparison with others is what gives a trend its meaning.'),
    ],
    why: 'A trend needs two tests: the rise in prices, and what others in the trade have done.',
  },
  {
    stem: 'Long-term loans went from 20% to 35% of total funds, and fixed assets from 45% to 60% of total assets. Current liabilities stayed at 25%. What does the common-size balance sheet suggest?',
    correct: 'New fixed assets were paid for mainly out of long-term loans',
    wrong: [
      w('New fixed assets were paid for with short-term money', 'Read the wrong line.', 'The share of current liabilities did not change.', true),
      w('The company has repaid loans by selling some of its fixed assets', 'Turned both movements round.', 'Both shares went up.'),
      w('The owners have put in new capital to pay for the fixed assets', 'Did not add up the shares.', 'The share of the owners fell from 55% to 40%.'),
    ],
    why: 'Long-term money for long-term assets is a sound match. The next thing to look at is whether profit can carry the interest.',
  },
];

export const wordTemplates: Template[] = [
  ...[
    tool,
    direction,
    bases,
    factTemplate({ id: 'F09.true-common-size', conceptId: 'c4', difficulty: 'medium', about: 'common-size statements', facts: COMMON_FACTS, hints: ['A share is not a sum of money.'] }),
    factTemplate({ id: 'F09.true-trends-and-cautions', conceptId: 'c7', difficulty: 'easy', about: 'comparisons over time', facts: TREND_FACTS, hints: ['Think of the base, of prices and of size.'] }),
    statementsTemplate({ id: 'F09.three-statements-tools', conceptId: 'c7', difficulty: 'complex', about: 'tools of financial analysis', facts: [...COMMON_FACTS, ...TREND_FACTS], hints: ['Take each statement by itself.'] }),
    sceneTemplate({ id: 'F09.what-the-percentages-say', conceptId: 'c6', difficulty: 'complex', scenes: SCENES, hints: ['Set two related figures side by side before you judge.'] }),
  ].map((t) => twoMarks(t)),
  tfTemplate({ id: 'F09.tf-percentages', conceptId: 'c1', difficulty: 'easy', facts: [...COMMON_FACTS.slice(0, 5), ...TREND_FACTS.slice(4)], hints: ['Which figure is the base?'] }),
];
