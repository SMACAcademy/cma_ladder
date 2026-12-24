/** F11 word templates: which figure a ratio opens, the order of working, ratios as parts, and the assumptions that a rebuilt statement rests on. */
import type { Template } from '../api';
import { classifyTemplate, err, fact, factTemplate, item, matchTemplate, sceneTemplate, statementsTemplate, tfTemplate, twoMarks, type Fact, type Scene } from './F10.shared';

const OPENS = {
  sales: { label: 'Sales', means: 'Sales are found from a profit and the margin on sales, or from an asset and its turnover on sales.' },
  stock: { label: 'Stock', means: 'Stock is found from cost of goods sold and its turnover, or from the gap between the current and quick ratios.' },
  creditors: { label: 'Creditors', means: 'Creditors are found from purchases and the time taken to pay.' },
  funds: { label: 'Shareholders’ funds', means: 'These funds are found from net profit and the return on them, or from fixed assets and their share of the funds.' },
  debt: { label: 'Long-term debt', means: 'Long-term debt is found from shareholders’ funds and the debt-equity ratio.' },
} as const;

const opens = classifyTemplate({
  id: 'F11.figure-that-can-be-found',
  conceptId: 'c1',
  difficulty: 'easy',
  cats: OPENS,
  ask: 'Which figure can be found from these two facts alone?',
  hints: ['Write the ratio out. Which of its two figures is known?'],
  items: [
    item('Gross profit is ₹ 6,00,000. The gross profit ratio is 25% on sales.', 'sales', 'stock', 'Sales = ₹ 6,00,000 ÷ 25%.'),
    item('Debtors are ₹ 4,00,000. All sales are on credit, and customers take 2 months to pay.', 'sales', 'creditors', 'Two months of sales are ₹ 4,00,000, so a year brings six times that.'),
    item('Net profit is ₹ 1,80,000, which is a net profit ratio of 6%.', 'sales', 'funds', 'The net profit ratio is on sales, so sales = ₹ 1,80,000 ÷ 6%.'),
    item('Cost of goods sold is ₹ 24,00,000. It is 6 times the average of one item in the balance sheet, which is measured at cost.', 'stock', 'creditors', 'Cost of goods sold ÷ average stock is the stock turnover.'),
    item('Current liabilities are ₹ 5,00,000. The current ratio is 2.2 and the quick ratio is 1.3. There are no prepaid expenses.', 'stock', 'creditors', 'The gap of 0.9 times ₹ 5,00,000 is what is current but not quick.'),
    item('Credit purchases are ₹ 30,00,000. Payment is made after 45 days on average.', 'creditors', 'stock', 'About 45 days of purchases are still owed.'),
    item('Goods are bought evenly, for ₹ 2,00,000 a month, and paid for after two months.', 'creditors', 'debt', 'Two months of purchases are owed at any time.'),
    item('Net profit after tax is ₹ 3,00,000, a return of 15% on what the owners have in the business.', 'funds', 'sales', '₹ 3,00,000 ÷ 15% gives what belongs to the owners.'),
    item('Fixed assets are ₹ 18,00,000, which is three-quarters of what the owners have put in and left in.', 'funds', 'debt', 'Capital and reserves are ₹ 18,00,000 ÷ 3/4.'),
    item('Shareholders’ funds are ₹ 20,00,000. The debt-equity ratio is 0.6:1, on long-term loans.', 'debt', 'funds', 'Loans = 0.6 × ₹ 20,00,000.'),
    item('Yearly interest is ₹ 90,000, paid at 10% on debentures that stood all year.', 'debt', 'creditors', '₹ 90,000 ÷ 10% gives the debentures.'),
  ],
});

const pairs = matchTemplate({
  id: 'F11.match-figure-and-road',
  conceptId: 'c1',
  difficulty: 'easy',
  intro: 'Match each figure with the way to find it.',
  heads: ['Figure', 'How to find it'],
  pairs: [
    ['Current liabilities', 'Working capital ÷ (current ratio − 1)'],
    ['Purchases', 'Cost of goods sold + closing stock − opening stock'],
    ['Debtors', 'Credit sales of a year × months allowed ÷ 12'],
    ['Average stock', 'Cost of goods sold ÷ stock turnover'],
    ['Shareholders’ funds', 'Net profit after tax ÷ return on those funds'],
    ['Long-term debt', 'Shareholders’ funds × debt-equity ratio'],
    ['Quick assets', 'Quick ratio × current liabilities'],
    ['Bank balance', 'Current assets − stock − debtors'],
  ],
  hints: ['Turn each ratio round in your mind.'],
});

const PARTS: Fact[] = [
  fact('With a current ratio of 2.5, working capital is 60% of current assets.', 'With a current ratio of 2.5, working capital is 40% of current assets.', 'Assets are 2.5 parts, liabilities 1 and working capital 1.5. And 1.5 ÷ 2.5 is 60%.'),
  fact('With a current ratio of 3, working capital is twice the current liabilities.', 'With a current ratio of 3, working capital is three times the current liabilities.', 'Three parts of assets less one part of liabilities leave two parts.'),
  fact('With a debt-equity ratio of 0.25, debt is one-fifth of the long-term funds.', 'With a debt-equity ratio of 0.25, debt is one-quarter of the long-term funds.', 'Debt is 0.25 of a part and equity 1, so the funds are 1.25 parts. 0.25 ÷ 1.25 is one-fifth.'),
  fact('If fixed assets are 80% of shareholders’ funds and there are no loans, working capital is 20% of them.', 'If fixed assets are 80% of shareholders’ funds and there are no loans, working capital is 80% of fixed assets.', 'The funds pay for fixed assets and working capital and for nothing else.'),
  fact('A stock turnover of 6 times means that stock lasts for two months on average.', 'A stock turnover of 6 times means that stock lasts for six months on average.', 'Twelve months ÷ 6 is two months.'),
  fact('A creditors turnover of 8 times means that payment takes one and a half months.', 'A creditors turnover of 8 times means that payment takes eight months.', 'Twelve months ÷ 8 is one and a half.'),
  fact('If reserves are half of the share capital, they are one-third of the shareholders’ funds.', 'If reserves are half of the share capital, they are half of the shareholders’ funds.', 'Capital is 2 parts and reserves 1, so the funds are 3 parts.'),
  fact('If the quick ratio is 1.2 and the current ratio is 2, stock and prepaid expenses are 40% of current assets.', 'If the quick ratio is 1.2 and the current ratio is 2, stock and prepaid expenses are 80% of current assets.', 'The gap is 0.8 out of 2, which is 40%.'),
  fact('With a proprietary ratio of 0.6, outside claims are 40% of total assets.', 'With a proprietary ratio of 0.6, outside claims are 60% of total assets.', 'The owners’ part is 60%, and the rest belongs to lenders and creditors.'),
];

const MARGINS: Fact[] = [
  fact('A profit of 25% on cost is a profit of 20% on sales.', 'A profit of 25% on cost is a profit of 25% on sales too.', 'Cost 100 and profit 25 make sales of 125, and 25 ÷ 125 is 20%.'),
  fact('A profit of 20% on sales is a quarter of the cost.', 'A profit of 20% on sales is a fifth of the cost.', 'Sales 100 and profit 20 leave a cost of 80, and 20 ÷ 80 is a quarter.'),
  fact('A profit of 50% on cost is one-third of sales.', 'A profit of 50% on cost is one-half of sales.', 'Cost 100 and profit 50 make sales of 150.'),
  fact('If the gross profit ratio is 40% on sales, cost of goods sold is 60% of sales.', 'If the gross profit ratio is 40% on sales, sales are 140% of the cost.', 'Sales of 100 less a profit of 40 leave 60. Sales are 100 ÷ 60 of the cost, or about 167%.'),
  fact('If stock rises in the year, purchases are more than cost of goods sold.', 'If stock rises in the year, purchases are less than cost of goods sold.', 'The rise was bought, and it has not been sold.'),
  fact('Running expenses are gross profit less operating profit.', 'Running expenses are gross profit plus operating profit.', 'What is left of gross profit after the running expenses is the operating profit.'),
  fact('Cost of goods sold ÷ stock turnover gives the average stock.', 'Cost of goods sold × stock turnover gives the average stock.', 'The turnover says how many times the stock goes into the cost.'),
  fact('An interest cover of 5 means that interest is one-fifth of profit before interest and tax.', 'An interest cover of 5 means that interest is five times the profit before interest and tax.', 'Cover is the profit divided by the interest.'),
];

const CHECKS: Fact[] = [
  fact('A rebuilt balance sheet should be tested by working out the given ratios again.', 'A rebuilt balance sheet that balances needs no further test.', 'If a figure has been found by balancing, the two sides will agree even when another figure is wrong.'),
  fact('If only closing stock can be found, the answer should say that turnover was taken on closing stock.', 'If only closing stock can be found, the stock turnover cannot be used at all.', 'It is a fair assumption when nothing is said of the opening stock, but it must be stated.'),
  fact('When the question is silent on cash sales, it is usual to take all sales as credit sales and to say so.', 'When the question is silent on cash sales, half of the sales are taken to be for cash.', 'No split is given, so none can be made up. The assumption has to be written down.'),
  fact('The number of days in the year, 360 or 365, changes debtors worked out from a collection period.', 'The number of days in the year does not matter when debtors are worked out from a period in days.', 'A year of 360 days makes the sales of one day larger.'),
  fact('A figure found as the balance takes in every error made before it.', 'A figure found as the balance cannot be wrong, since the two sides agree.', 'The two sides agree because the last figure was chosen to make them agree.'),
  fact('Bank is often found last, as no common ratio gives it by itself.', 'Bank is found first, as the current ratio gives it by itself.', 'The current ratio gives all the current assets together. Stock and debtors have to be known first.'),
  fact('Tax payable and dividends payable are current liabilities when the current ratio is used.', 'Tax payable is left out of current liabilities when the current ratio is used.', 'It has to be paid within a year. Creditors are what is left after such items.'),
  fact('An overdraft is found when stock and debtors come to more than all the current assets.', 'If stock and debtors come to more than all the current assets, one of them must be left out.', 'The bank balance is then below nil. First check the working, and then show an overdraft.'),
];

const w = (value: string, mistake: string, why: string, key?: true) => err(value, mistake, why, key);
const ORDER: Scene[] = [
  {
    stem: 'You are given working capital in rupees, the current ratio, the quick ratio, the stock turnover and the gross profit ratio. Which figure do you find first?',
    correct: 'Current liabilities, from working capital and the current ratio',
    wrong: [
      w('Stock, from the stock turnover and the gross profit ratio', 'Began with ratios that have no rupee figure yet.', 'The turnover needs the cost of goods sold, and that is not known.', true),
      w('Sales, from the gross profit ratio and working capital', 'Joined two facts that do not belong together.', 'The gross profit ratio links profit with sales. It says nothing of working capital.'),
      w('Quick assets, from the quick ratio and the stock turnover', 'Skipped a step.', 'The quick ratio needs current liabilities first.'),
    ],
    why: 'Start where a rupee figure meets a ratio that contains it. Working capital is the only rupee figure here.',
  },
  {
    stem: 'You are given yearly sales in rupees, the gross profit ratio, the stock turnover on cost, the collection period and the current ratio. Current liabilities are not given. How do you reach stock?',
    correct: 'Sales, then cost of goods sold, then stock by the turnover',
    wrong: [
      w('Sales, then stock by the turnover, as sales are the known figure', 'Skipped the cost of goods sold.', 'The turnover is on cost, so the gross profit has to come off first.', true),
      w('Debtors, then current assets, then stock as what is left over', 'Counted on a figure that is not known.', 'Current assets need the current liabilities, which are not given.'),
      w('Current ratio, then working capital, then stock from the gap', 'Used a ratio without any rupee figure for it.', 'Neither current assets nor current liabilities are known yet.'),
    ],
    why: 'Sales are known, so the gross profit ratio gives the cost, and the cost gives the stock.',
  },
  {
    stem: 'A company has no loans. You know its working capital, and that its fixed assets are 3/5 of the shareholders’ funds. What comes next?',
    correct: 'Shareholders’ funds, as working capital must be 2/5 of them',
    wrong: [
      w('Fixed assets, as 3/5 of the working capital that is given', 'Applied the fraction to the wrong figure.', 'The fraction is of the shareholders’ funds.', true),
      w('Total assets, as the working capital and the fixed assets', 'Left out the current liabilities.', 'Total assets are fixed assets and all current assets, and neither is known yet.'),
      w('Share capital, as 3/5 of the funds are always in fixed assets', 'Took the funds and the share capital as one.', 'Funds include reserves, and nothing splits them yet.'),
    ],
    why: 'Without loans the funds pay for fixed assets and working capital. If one takes 3/5, the other takes 2/5.',
  },
  {
    stem: 'Net profit in rupees, the net profit ratio and the return on shareholders’ funds are given. You also have the reserves as a fraction of capital. Which road leads to share capital?',
    correct: 'Net profit to shareholders’ funds, then split off the reserves',
    wrong: [
      w('Net profit to sales, then take the reserves off the sales', 'Mixed the income side with the balance sheet.', 'Reserves are part of the funds and not of the sales.', true),
      w('Net profit to sales, then sales to share capital by the return', 'Applied the return to sales.', 'The return is on the funds. Sales are not needed on this road.'),
      w('Net profit to reserves, as all the profit is kept each year', 'Made up a fact.', 'Nothing says that the reserves are the profit of one year.'),
    ],
    why: 'Net profit ÷ return gives the funds. The fraction then divides them into capital and reserves.',
  },
  {
    stem: 'Cost of goods sold, opening stock and closing stock have been found. The payment period for suppliers is given. What must be found before creditors?',
    correct: 'Purchases, as creditors come from what was bought',
    wrong: [
      w('Sales, as creditors are paid out of what customers pay', 'Took the source of the cash for the base of the ratio.', 'The payment period is measured on purchases.', true),
      w('Average stock, as creditors supply the goods in stock', 'Used the stock and not the flow of goods.', 'The payment period is measured on what was bought in the year.'),
      w('Nothing, as the period applies to cost of goods sold', 'Took goods sold for goods bought.', 'The two differ when stock has changed in the year.'),
    ],
    why: 'Purchases = cost of goods sold + closing stock − opening stock. Creditors are the purchases of the payment period.',
  },
  {
    stem: 'Shareholders’ funds and the debt-equity ratio are known, and so are current liabilities and the current ratio. Which figure of the balance sheet can now be found as a balance?',
    correct: 'Fixed assets, as total funds less current assets',
    wrong: [
      w('Stock, as current assets less current liabilities', 'Took working capital for stock.', 'That difference is working capital. Splitting current assets needs more ratios.', true),
      w('Bank, as shareholders’ funds less long-term debt', 'Subtracted two sources of funds from each other.', 'Neither of them says how much is held in the bank.'),
      w('Sales, as total funds divided by the current ratio', 'Went outside the balance sheet.', 'A turnover ratio is needed to reach sales.'),
    ],
    why: 'All the claims are known: funds, debt and current liabilities. Total assets are the same sum, and current assets are known, so fixed assets are the rest.',
  },
  {
    stem: 'You know the total assets, the current ratio, current liabilities, and that there is no debt. Reserves are 1/4 of share capital. How is share capital found?',
    correct: 'Total assets less current liabilities, then divide by 1.25',
    wrong: [
      w('Total assets less current liabilities, then multiply by 0.75', 'Took a quarter off the funds.', 'Reserves are a quarter of the capital, so the funds are 1.25 times the capital.', true),
      w('Total assets less current assets, then divide by 1.25', 'Took off the assets and not the liabilities.', 'That gives fixed assets, which is not what the owners put in.'),
      w('Total assets divided by 1.25, as reserves are a quarter', 'Forgot the current liabilities.', 'Creditors pay for part of the assets.'),
    ],
    why: 'What creditors do not pay for, the owners do. Their funds are 1 part of capital and 1/4 part of reserves.',
  },
  {
    stem: 'Yearly interest in rupees, the interest cover and the operating margin on sales are given. Which figure can be found first, and which next?',
    correct: 'Profit before interest and tax, and from it the sales',
    wrong: [
      w('Sales, and from them the profit before interest and tax', 'Took the steps in the wrong order.', 'Sales are not known. The margin leads to them only once the profit is known.', true),
      w('Profit after tax, and from it the shareholders’ funds', 'Used facts that are not given.', 'Neither a tax rate nor a return on the funds is known.'),
      w('Long-term debt, and from it the profit before interest', 'Needed a rate that is not given.', 'Interest leads to the loan only if the rate of interest is known.'),
    ],
    why: 'Interest × cover gives the profit. The profit divided by the margin gives the sales.',
  },
];

const FAULTS: Scene[] = [
  {
    stem: 'A trainee found stock of ₹ 5,00,000 as sales of ₹ 30,00,000 ÷ 6. The question gave a stock turnover of 6 times and a gross profit of 20% on sales. The balance sheet still balances, as bank was the balancing figure. What is wrong?',
    correct: 'Stock is too high and bank is too low, by ₹ 1,00,000 each',
    wrong: [
      w('Nothing is wrong, since a balance sheet that balances is correct', 'Trusted the balance.', 'Bank was chosen to make it balance, so it hides the error.', true),
      w('Stock is too low and bank too high, by ₹ 1,00,000 each', 'Turned the error round.', 'Sales are more than cost, so dividing sales gives too much stock.'),
      w('Stock is too high, and total assets are too high by as much', 'Forgot that bank takes up the error.', 'Total assets did not change. The error moved into the bank balance.'),
    ],
    why: 'Cost is ₹ 24,00,000 and stock ₹ 4,00,000. The extra ₹ 1,00,000 in stock was taken out of bank.',
  },
  {
    stem: 'From “fixed assets ÷ shareholders’ funds = 0.8” and working capital of ₹ 6,00,000, a trainee found funds of ₹ 30,00,000. The question also gave a debt-equity ratio of 0.3. What has been overlooked?',
    correct: 'The debt, which also pays for part of the working capital',
    wrong: [
      w('Nothing, as 20% of the funds must equal the working capital', 'Used the rule for a company without loans.', 'With debt, funds and debt together pay for fixed assets and working capital.', true),
      w('The reserves, which have to be added to the funds before use', 'Counted the reserves twice.', 'Shareholders’ funds already hold the reserves.'),
      w('The current liabilities, which lower the working capital', 'Deducted them a second time.', 'Working capital is already current assets less current liabilities.'),
    ],
    why: 'Funds of 1 part and debt of 0.3 pay for fixed assets of 0.8, so working capital is 0.5 of the funds. The funds are ₹ 12,00,000.',
  },
  {
    stem: 'A question gives a collection period of 73 days and says that a quarter of sales are for cash. A trainee found debtors as 73/365 of all sales. What is the effect?',
    correct: 'Debtors are one-third too high, and bank is too low by as much',
    wrong: [
      w('Debtors are one-quarter too high, and bank is too low by as much', 'Measured the error on the wrong base.', 'The right figure is three-quarters of the wrong one, so the excess is one-third of the right one.', true),
      w('Debtors are right, since the period is an average of all customers', 'Counted cash customers as debtors.', 'A cash customer never owes anything.'),
      w('Debtors are too low, since cash customers also have to be added', 'Turned the error round.', 'Cash sales leave no debt, so using all sales gives too much.'),
    ],
    why: 'On sales of 100, debtors should be 15, and the trainee has 20. The balancing bank figure is 5 too low.',
  },
  {
    stem: 'A rebuilt statement shows a quick ratio of 1.4 where the question gave 1.1. The current ratio agrees. Bank was the last figure found. Where is the error likely to be?',
    correct: 'In stock, which is too low, so that bank or debtors are too high',
    wrong: [
      w('In current liabilities, which must be too low for both of the ratios', 'Overlooked the ratio that agrees.', 'If they were wrong, the current ratio would be wrong as well.', true),
      w('In stock, which is too high, so that quick assets are too high too', 'Turned the link round.', 'More stock leaves less room for quick assets within the same total.'),
      w('In fixed assets, which take up the funds meant for current assets', 'Looked outside the ratio.', 'Fixed assets do not enter the quick ratio.'),
    ],
    why: 'The total of current assets is right. If quick assets are too high, stock must be too low by the same sum.',
  },
  {
    stem: 'Purchases were taken as equal to cost of goods sold. The question says that closing stock is ₹ 1,20,000 above opening stock, and that suppliers wait 2 months. What follows?',
    correct: 'Creditors are ₹ 20,000 too low',
    wrong: [
      w('Creditors are ₹ 1,20,000 too low', 'Took the whole rise as still unpaid.', 'Purchases rise by ₹ 1,20,000 for the year, and only two months of them are owed.', true),
      w('Creditors are ₹ 20,000 too high', 'Turned the error round.', 'More was bought than sold, so the right figure is larger.'),
      w('Creditors do not change', 'Thought that stock has no link with suppliers.', 'Creditors depend on purchases, and purchases depend on the change in stock.'),
    ],
    why: 'The purchases left out are ₹ 1,20,000. Two months out of twelve are owed: ₹ 20,000.',
  },
  {
    stem: 'Stock and debtors found from their turnovers come to ₹ 9,00,000. The current ratio and current liabilities give current assets of ₹ 8,40,000. All the workings have been checked. How should this be shown?',
    correct: 'As a bank overdraft of ₹ 60,000 among current liabilities, with a note on the ratio',
    wrong: [
      w('As stock and debtors cut down to ₹ 8,40,000, so that the current ratio is met', 'Changed figures that had been worked out correctly.', 'Two ratios support those figures. They cannot be cut to suit a third.', true),
      w('As a bank balance of ₹ 60,000 among current assets, since it closes the gap', 'Lost the sign.', 'The known assets are more than the total, so bank is below nil.'),
      w('As a loss of ₹ 60,000 in the reserves, since assets are short of claims', 'Took a bank figure for a loss.', 'The gap is inside current assets and has no link with profit.'),
    ],
    why: 'Bank comes out below nil, which is an overdraft. Showing it among liabilities changes the current ratio a little, so the note is needed.',
  },
  {
    stem: 'The question says that gross profit is 25% on cost. A trainee took 25% of sales as gross profit. Stock turnover is on cost of goods sold, and bank is the last figure. How do the figures go wrong?',
    correct: 'Cost and stock come out too low, so bank comes out too high',
    wrong: [
      w('Cost and stock come out too high, so bank comes out too low', 'Turned the error round.', 'The trainee took off 25% of sales where 20% was right, so the cost is too small.', true),
      w('Profit is too high, but no figure of the balance sheet changes', 'Forgot that stock follows from the cost.', 'Stock is the cost divided by the turnover, so it changes with the cost.'),
      w('Sales come out too low, so that debtors come out too low as well', 'Changed a figure that was given.', 'Sales were known. The error is in splitting them into cost and profit.'),
    ],
    why: 'On sales of 125 the cost is 100. The trainee has 93.75. Less cost gives less stock, and bank fills the gap.',
  },
  {
    stem: 'A trainee took “reserves are 0.25 of share capital” to mean a quarter of the shareholders’ funds of ₹ 20,00,000. All else is right. What is the effect on the balance sheet?',
    correct: 'Reserves are ₹ 1,00,000 too high and share capital is too low by as much',
    wrong: [
      w('Reserves are ₹ 1,00,000 too low and share capital is too high by as much', 'Turned the error round.', 'A quarter of the funds is ₹ 5,00,000. The right figure is ₹ 4,00,000.', true),
      w('Reserves are ₹ 5,00,000 too high, so the two sides cannot agree at all', 'Took the whole figure for the error.', 'Some reserves are right: ₹ 4,00,000. The split does not change the total.'),
      w('Nothing changes, since a quarter means the same thing on either base', 'Took two different wholes for one.', 'A quarter of the capital is a fifth of the funds.'),
    ],
    why: 'Capital = ₹ 20,00,000 ÷ 1.25 = ₹ 16,00,000, and reserves are ₹ 4,00,000. The funds as a whole are not affected, so the balance does not show the error.',
  },
];

export const wordTemplates: Template[] = [
  ...[
    opens,
    pairs,
    factTemplate({ id: 'F11.true-margins', conceptId: 'c2', difficulty: 'easy', about: 'margins, cost and purchases', facts: MARGINS, hints: ['Put 100 on the base of the percentage.'] }),
    sceneTemplate({ id: 'F11.what-to-find-next', conceptId: 'c1', difficulty: 'medium', scenes: ORDER, hints: ['Look for a rupee figure that stands in a ratio.'] }),
    factTemplate({ id: 'F11.true-checks-and-assumptions', conceptId: 'c7', difficulty: 'medium', about: 'rebuilding a statement from ratios', facts: CHECKS, hints: ['What does a balancing figure prove?'] }),
    sceneTemplate({ id: 'F11.fault-in-the-draft', conceptId: 'c7', difficulty: 'complex', scenes: FAULTS, hints: ['Which figure was found last? It takes in the errors of the others.'] }),
    statementsTemplate({ id: 'F11.three-statements-parts', conceptId: 'c4', difficulty: 'complex', about: 'parts and wholes in ratios', facts: PARTS, hints: ['Write the ratio as so many parts to one.'] }),
  ].map((t) => twoMarks(t)),
  tfTemplate({ id: 'F11.tf-margins-and-parts', conceptId: 'c5', difficulty: 'easy', facts: [...MARGINS.slice(4), ...PARTS.slice(1, 5)], hints: ['Try it with easy numbers.'] }),
];
