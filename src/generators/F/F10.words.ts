/** F10 word templates: the families of ratios, what each compares, what moves them, and reading several together with a sensible caution. */
import type { Template } from '../api';
import { classifyTemplate, err, fact, factTemplate, item, matchTemplate, sceneTemplate, statementsTemplate, tfTemplate, twoMarks, type Fact, type Scene } from './F10.shared';

const FAMILIES = {
  liquid: { label: 'Short-term solvency', means: 'These ratios ask whether bills due within a year can be paid.' },
  solvent: { label: 'Long-term solvency', means: 'These ratios ask how far the business rests on borrowed money, and whether it can carry it.' },
  active: { label: 'Activity', means: 'These ratios ask how fast assets are turned into sales or cash.' },
  profit: { label: 'Profitability', means: 'These ratios compare a profit with the sales or the capital that earned it.' },
  market: { label: 'Valuation and payout', means: 'These ratios look at one share: its price, its earnings or its dividend.' },
} as const;

const family = classifyTemplate({
  id: 'F10.family-of-the-ratio',
  conceptId: 'c1',
  difficulty: 'easy',
  cats: FAMILIES,
  ask: 'To which family does this ratio belong?',
  hints: ['What is the question that the ratio answers?'],
  items: [
    item('A supplier divides the debtors and bank balance of a customer by what the customer must pay within the year.', 'liquid', 'active', 'It asks whether bills due soon can be met.'),
    item('An analyst divides liquid assets by the cash that a company spends in a day.', 'liquid', 'active', 'The answer is the number of days the company could go on paying its way.'),
    item('A bank compares all current assets of a borrower with all its current liabilities.', 'liquid', 'solvent', 'Both figures are about the next twelve months.'),
    item('A debenture holder divides long-term loans by the funds of the shareholders.', 'solvent', 'liquid', 'It shows how far the business rests on borrowed money.'),
    item('A lender checks how many times the profit before interest and tax covers the yearly interest.', 'solvent', 'profit', 'Profit is used, but the question is whether the loan can be carried.'),
    item('An analyst divides the funds of the shareholders by the total tangible assets.', 'solvent', 'profit', 'It shows how much of the assets the owners themselves have paid for.'),
    item('A store manager divides the cost of goods sold by the average stock.', 'active', 'profit', 'It shows how many times the stock was sold and replaced.'),
    item('A credit manager divides the credit sales of the year by the average debtors.', 'active', 'liquid', 'It shows how fast customers pay.'),
    item('A plant head divides sales by the net value of the machines and buildings.', 'active', 'profit', 'It shows how much sales each rupee of fixed assets brings.'),
    item('A director divides profit before interest and tax by the capital employed.', 'profit', 'active', 'A profit is compared with the money that earned it.'),
    item('An owner divides operating expenses by net sales.', 'profit', 'active', 'It shows how much of each rupee of sales the running costs take away.'),
    item('An analyst divides gross profit by net sales.', 'profit', 'market', 'It shows the margin left after the cost of the goods.'),
    item('An investor divides the price of a share by the profit earned on it.', 'market', 'profit', 'It shows what buyers pay for a rupee of yearly earnings.'),
    item('A shareholder divides the dividend of a share by its price in the market.', 'market', 'profit', 'It shows the cash return on the money put into the share.'),
    item('An analyst divides the dividend per share by the earnings per share.', 'market', 'solvent', 'It shows how much of the profit is given to the shareholders.'),
  ],
});

const USE_FACTS: Fact[] = [
  fact('A ratio says little until it is set against a standard, such as last year or a similar firm.', 'A ratio gives a full answer by itself, without any other figure beside it.', 'A stock turnover of 5 may be fine for a furniture maker and poor for a grocer.'),
  fact('Comparing a firm with its own past years is called intra-firm comparison.', 'Comparing a firm with its own past years is called inter-firm comparison.', 'Intra means within. Inter means between firms.'),
  fact('Two firms that value stock by different methods may show different ratios though they trade alike.', 'Two firms that trade alike must show the same ratios, whatever methods of accounting they use.', 'The method changes the stock figure and the profit, and so every ratio built on them.'),
  fact('A supplier who gives one month’s credit looks first at the liquidity of the customer.', 'A supplier who gives one month’s credit looks first at the price-earnings ratio of the customer.', 'The supplier wants to know whether the bill will be paid next month.'),
  fact('A balance sheet shows one day, so a ratio built on it may not be typical of the year.', 'A balance sheet shows the average of a year, so a ratio built on it is always typical.', 'Stock may be low on 31 March and high in October.'),
  fact('When prices rise, sales of today are compared with assets bought at older and lower prices.', 'Rising prices do not affect a ratio, since both of its figures are in rupees.', 'The two figures are in rupees of different years, so the ratio may look better than it is.'),
  fact('A budgeted ratio serves as a standard for the actual ratio of the year.', 'A budgeted ratio cannot be a standard, since the budget is only an estimate.', 'Comparing the two shows how far the plan was carried out.'),
  fact('Long-term lenders look at gearing and at how well profit covers the interest.', 'Long-term lenders look only at the quick ratio, since they want their money next month.', 'Their loan runs for years, so they care about the burden of debt and the profit behind it.'),
  fact('A few ratios chosen for the question in hand tell more than a long list.', 'The more ratios are worked out, the clearer the answer becomes.', 'A mass of figures can hide the few that matter.'),
];

const SOLVENCY_FACTS: Fact[] = [
  fact('A very high current ratio may be a sign of idle money or slow stock.', 'A very high current ratio is always a sign of good management.', 'Money tied up in stock, debtors or idle cash earns little.'),
  fact('Two firms may have the same current ratio and very different quick ratios.', 'Two firms with the same current ratio must have the same quick ratio.', 'The one whose current assets are mostly stock has the lower quick ratio.'),
  fact('A current ratio of 2:1 is a rule of thumb, not a law for every trade.', 'A current ratio below 2:1 means that a firm cannot pay its creditors.', 'A firm that sells for cash and buys on credit can live well with a lower one.'),
  fact('Interest cover is measured from profit before interest and tax.', 'Interest cover is measured from profit after tax and dividend.', 'Interest is paid out of profit before tax is worked out.'),
  fact('Issuing equity shares for cash lowers the debt-equity ratio.', 'Issuing equity shares for cash raises the debt-equity ratio.', 'The funds of shareholders grow while the debt stays as it is.'),
  fact('Turning profit into reserves lowers the debt-equity ratio.', 'Turning profit into reserves leaves the debt-equity ratio as it was.', 'Profit kept back belongs to the shareholders, so their funds grow.'),
  fact('Debt service cover takes in the loan instalments as well as the interest.', 'Debt service cover takes in the interest but never the loan instalments.', 'The lender must get back the loan too, and not only the interest on it.'),
  fact('A company with little fixed-interest capital beside its equity is said to be low geared.', 'A company with little fixed-interest capital beside its equity is said to be highly geared.', 'High gearing means a large share of funds with a fixed interest or dividend.'),
  fact('A higher proprietary ratio leaves lenders safer.', 'A higher proprietary ratio leaves lenders at greater risk.', 'More of the assets are paid for by the owners, who bear a loss first.'),
];

const PROFIT_FACTS: Fact[] = [
  fact('Gross profit ratio can stay the same while net profit ratio falls.', 'If gross profit ratio stays the same, net profit ratio must stay the same too.', 'Higher office, selling or finance costs come after gross profit.'),
  fact('Return on capital employed takes profit before interest, since loans are part of the capital.', 'Return on capital employed takes profit after interest, though loans are part of the capital.', 'The profit must match the money that earned it.'),
  fact('Return on equity equals net profit margin × asset turnover × equity multiplier.', 'Return on equity equals net profit margin + asset turnover + equity multiplier.', 'The three factors are multiplied. This is the DuPont way of taking the return apart.'),
  fact('Borrowing raises the return on equity only if the money earns more than the interest on it.', 'Borrowing raises the return on equity in every case, since no new shares are issued.', 'If the assets earn less than the interest, the shareholders bear the gap.'),
  fact('A higher stock turnover with the same margin brings more gross profit on the same stock.', 'A higher stock turnover with the same margin brings less gross profit on the same stock.', 'Each time the stock is sold it earns the margin once more.'),
  fact('A stock turnover that is very high may mean that the firm often runs out of goods.', 'A stock turnover that is very high can never be a cause for worry.', 'Very small stocks turn fast, but sales may be lost when a customer finds none.'),
  fact('A shorter collection period means that customers pay faster.', 'A shorter collection period means that customers pay more slowly.', 'The period is the average time for which customers owe money.'),
  fact('Creditors turnover falls when a firm takes longer to pay its suppliers.', 'Creditors turnover rises when a firm takes longer to pay its suppliers.', 'More is owed for the same purchases, so the turnover drops.'),
  fact('Capital employed leaves out current liabilities.', 'Capital employed takes in current liabilities as well as long-term loans.', 'It is the long-term money in the business: shareholders’ funds and long-term loans.'),
];

const SHARE_FACTS: Fact[] = [
  fact('Earnings per share are worked out after the preference dividend.', 'Earnings per share are worked out before the preference dividend.', 'What goes to preference shareholders is not earned for the equity shares.'),
  fact('A price-earnings ratio of 15 means that buyers pay ₹ 15 for ₹ 1 of yearly earnings.', 'A price-earnings ratio of 15 means that the share earns 15% on its price.', 'The earnings yield is the reverse of the ratio: 1 ÷ 15, or about 6.7%.'),
  fact('Dividend yield compares the dividend with the market price of the share.', 'Dividend yield compares the dividend with the face value of the share.', 'The rate declared by the company is on face value. The yield is on what the share costs.'),
  fact('With the same dividend, a rise in the share price lowers the dividend yield.', 'With the same dividend, a rise in the share price raises the dividend yield.', 'The same sum is spread over a higher price.'),
  fact('The payout ratio is the reverse of the cover for the equity dividend.', 'The payout ratio is the same as the cover for the equity dividend.', 'A payout of 25% means that the dividend is covered 4 times.'),
  fact('A low payout ratio means that more of the profit is kept in the business.', 'A low payout ratio means that the company has made little profit.', 'It speaks about how the profit is shared out, not about its size.'),
  fact('Tobin’s q compares the market value of the assets with the cost of replacing them.', 'Tobin’s q compares the market price of a share with its face value.', 'A figure above 1 says that the market values the firm above what its assets would cost today.'),
  fact('A share may sell below its book value.', 'A share cannot sell below its book value.', 'It happens when buyers expect poor earnings or doubt the values in the balance sheet.'),
];

const pairs = matchTemplate({
  id: 'F10.match-ratio-and-its-base',
  conceptId: 'c1',
  difficulty: 'medium',
  intro: 'Each ratio compares one figure with another. Match the ratio with the figure that it is divided by.',
  heads: ['Ratio', 'Divided by'],
  pairs: [
    ['Net profit ratio', 'Net sales'],
    ['Stock turnover ratio', 'Average stock'],
    ['Price-earnings ratio', 'Earnings per share'],
    ['Dividend yield', 'Market price per share'],
    ['Return on capital employed', 'Shareholders’ funds and long-term loans'],
    ['Proprietary ratio', 'Total tangible assets'],
    ['Interest cover', 'Interest of the year'],
    ['Creditors turnover ratio', 'Average amount owed to suppliers'],
  ],
  hints: ['Start with the pair you are surest of.'],
});

const CAUSES = {
  stock: { label: 'Goods are piling up in stock', means: 'That would show in a slower stock turnover, and in a current ratio that holds up while the quick ratio falls.' },
  debtors: { label: 'Customers are paying later', means: 'That would show in a longer collection period.' },
  growth: { label: 'Sales have grown faster than the long-term funds', means: 'That would show in fast growth paid for by suppliers and the bank, with falling liquidity.' },
  gearing: { label: 'More of the business now rests on loans', means: 'That would show in a higher debt-equity ratio and thinner interest cover.' },
  costs: { label: 'Running expenses have grown faster than sales', means: 'That would show in a net margin that falls while the gross margin holds.' },
} as const;

const cause = classifyTemplate({
  id: 'F10.cause-behind-the-change',
  conceptId: 'c8',
  difficulty: 'medium',
  cats: CAUSES,
  ask: 'Which cause fits all these figures best?',
  hints: ['Ask which ratio moved, and which one did not.'],
  items: [
    item('Current ratio: 1.9, then 2.3. Quick ratio: 1.1, then 0.8. Collection period: 40 days in both years.', 'stock', 'debtors', 'Current assets grew, but the quick ones did not. The growth is in stock.'),
    item('Stock turnover: 8 times, then 5 times. Gross margin and sales are as last year. Debtors turnover is steady.', 'stock', 'costs', 'The same goods sold take more stock than before.'),
    item('Goods stay 72 days in store against 45 last year. Sales are flat, and the bank balance is down by nearly as much as the stock is up.', 'stock', 'growth', 'Money has moved from the bank into goods that wait to be sold.'),
    item('Collection period: 38 days, then 61 days. Credit sales are unchanged. Stock turnover: 7 times in both years.', 'debtors', 'stock', 'The same credit sales now leave far more money with customers.'),
    item('Current ratio: 1.6, then 1.9. Quick ratio: 0.9, then 1.2. Debtors turnover: 10 times, then 6 times. The bank balance is down.', 'debtors', 'stock', 'The quick assets grew through debtors, who now take longer to pay.'),
    item('Sales up 80% in a year. No new shares or long loans. Creditors doubled, and the bank balance became an overdraft. Quick ratio: 1.0, then 0.5.', 'growth', 'costs', 'The extra stock and debtors were paid for by suppliers and the bank. This is called overtrading.'),
    item('Sales to working capital: 6 times, then 15 times. Profit margins are steady. Suppliers now wait 90 days against 45. Customers pay as before.', 'growth', 'debtors', 'Much larger sales run on the same long-term money, so suppliers have to wait.'),
    item('Debt-equity ratio: 0.5, then 1.4. Interest cover: 9 times, then 3 times. Return on capital employed: 16% in both years.', 'gearing', 'costs', 'The business earns as before, but more of the profit goes to lenders.'),
    item('Proprietary ratio: 0.62, then 0.38. Sales and operating margin are the same. Net margin is down from 9% to 5%.', 'gearing', 'costs', 'The owners now pay for less of the assets, and interest takes a larger slice of the same operating profit.'),
    item('Gross margin: 32% in both years. Operating margin: 14%, then 8%. Debt-equity ratio: 0.4 in both years.', 'costs', 'gearing', 'The gap between gross and operating margin is the running expenses.'),
    item('Office and selling costs took 17% of sales last year and 23% this year. Gross margin is steady at 35%, and there are no loans.', 'costs', 'growth', 'The expenses grew faster than sales, so less of the same gross margin is left.'),
  ],
});

const w = (value: string, mistake: string, why: string, key?: true) => err(value, mistake, why, key);
const SCENES: Scene[] = [
  {
    stem: 'Two companies in the same trade both show a current ratio of 2:1. The first has a quick ratio of 1.3:1 and the second 0.6:1. What is the best reading?',
    correct: 'More of the second company’s current assets are stock, so check how fast it sells',
    wrong: [
      w('Both companies are equally able to pay their bills, as the current ratio is equal', 'Stopped at the first ratio.', 'The make-up of the current assets differs, and stock is the slowest of them to turn into cash.', true),
      w('The second company has larger current liabilities, so it should borrow for longer', 'Drew a point about size from a ratio.', 'The ratios do not show the size of the liabilities, only what stands against each rupee of them.'),
      w('The first company holds too much stock, so it should cut its buying at once', 'Read the gap the wrong way round.', 'A small gap between the two ratios means little stock.'),
    ],
    why: 'The gap between the two ratios is stock and prepaid expenses. Whether that is a danger depends on how quickly the stock turns.',
  },
  {
    stem: 'A company’s current ratio rose from 1.4 to 1.9 just before the year end. In the last week it had used most of its bank balance to pay suppliers. The two ratios are correct. What should a lender conclude?',
    correct: 'The rise may be window dressing, so ask for figures through the year',
    wrong: [
      w('The company is safer than before, since each rupee owed is better covered', 'Took the ratio at its face.', 'Paying creditors lifts a ratio above 1, but the cash is gone and working capital is the same.', true),
      w('The company has broken the rules, since suppliers may not be paid early', 'Saw a wrong where there is none.', 'Paying suppliers is lawful. It only makes the ratio of that one day look better.'),
      w('The ratio must be wrong, since paying suppliers cannot change it at all', 'Forgot that an equal fall on both sides moves the ratio.', 'A ratio above 1 rises when both sides fall by the same sum.'),
    ],
    why: 'Working capital did not change, and the company now has less cash. One date can be arranged to look good, so a lender should look at several.',
  },
  {
    stem: 'A trader’s collection period fell from 60 days to 25. Sales fell by a fifth in the same year, and rivals still give 60 days. What is the soundest comment?',
    correct: 'Credit may have become too tight, so weigh the lost sales against the money freed',
    wrong: [
      w('Collection has improved, so the credit manager’s new policy is a clear success', 'Judged one ratio alone.', 'Customers may have left for rivals. The lost profit has to be counted too.', true),
      w('Customers have become richer, so the trader can raise prices without any risk', 'Guessed at a cause that nothing supports.', 'Falling sales do not point to richer or more loyal customers.'),
      w('Falling sales have lowered the debtors, so the period says nothing about speed', 'Thought that the period only follows the size of sales.', 'The period compares debtors with sales, so it does show a change in speed.'),
    ],
    why: 'A shorter period is good only if it does not drive away profitable customers. Here both facts point to a tighter credit policy.',
  },
  {
    stem: 'A company’s return on capital employed rose from 14% to 18%. It bought no new machines for six years, and its old ones are almost fully depreciated. The cash saved through depreciation went to repay loans. Profit before interest and tax is flat. What explains the rise best?',
    correct: 'The capital employed has shrunk, as the assets are carried at low book values',
    wrong: [
      w('The company uses its machines better than it did, so it earns more on them', 'Credited management with a change in book value.', 'Profit is flat. Only the figure below the line has become smaller.', true),
      w('The company has borrowed more, so the same profit serves a larger capital', 'Turned the effect round.', 'A larger capital with the same profit would lower the return.'),
      w('The tax rate has come down, so more of the profit is left for the owners', 'Used a cause that this ratio does not feel.', 'Return on capital employed is measured here from profit before interest and tax.'),
    ],
    why: 'Yearly depreciation reduces the capital. A return on old assets looks high, and will drop when the machines have to be replaced.',
  },
  {
    stem: 'Gross margin fell from 30% to 26%, while the stock turnover rose from 4 times to 7 times and gross profit in rupees went up. Which reading fits best?',
    correct: 'The firm cut its prices and sold far more, which has paid off so far',
    wrong: [
      w('The firm is doing badly, since a lower margin always means less profit', 'Looked at the margin and not at the rupees.', 'A smaller margin earned more often can bring a larger total. Gross profit did go up.', true),
      w('The firm raised its prices, so customers bought less but paid more', 'Turned the facts round.', 'Higher prices would lift the margin and slow the turnover.'),
      w('The firm has too much stock, which is why its margin has come down', 'Misread the stock turnover.', 'A higher turnover means that goods move faster.'),
    ],
    why: 'A lower margin with a faster turnover is the mark of selling cheaper and selling more. The caution is that running costs must not have grown by as much.',
  },
  {
    stem: 'A profitable food retailer sells for cash, turns its stock 24 times a year and pays suppliers after 45 days. Its current ratio is 0.8:1. A trainee writes that it is about to fail. What is the best reply?',
    correct: 'Fast cash sales let it live with a low ratio, so compare it with other retailers',
    wrong: [
      w('A ratio under 1 proves that it cannot pay, so its suppliers should stop credit', 'Used one standard for every trade.', 'Goods are sold for cash long before the supplier has to be paid.', true),
      w('A low ratio is good in every trade, so other firms should also bring theirs down', 'Turned a special case into a rule.', 'A maker that waits months for its money needs far more current assets.'),
      w('The ratio does not matter for it, since a retailer has no current liabilities', 'Overlooked the suppliers.', 'It owes its suppliers 45 days of purchases.'),
    ],
    why: 'Stock stays about 15 days and turns into cash at once, while suppliers wait 45 days. The nature of the trade decides what ratio is normal.',
  },
  {
    stem: 'Interest cover of a company is 6 times, but its debt service coverage ratio is only 0.9. What does this tell a banker?',
    correct: 'Interest is safe, but the yearly instalments are more than it can bear',
    wrong: [
      w('Interest is at risk, as the company earns less than its interest each year', 'Read the second ratio as if it were about interest alone.', 'Profit is six times the interest. The instalments are the trouble.', true),
      w('The two ratios conflict, so one of them must have been worked out wrongly', 'Expected two different ratios to agree.', 'One compares profit with interest. The other adds the repayment of the loan.'),
      w('The company has paid off its loans, so both ratios can now be left aside', 'Ignored the facts given.', 'A debt service ratio below 1 shows that large sums still fall due.'),
    ],
    why: 'A cover below 1 on interest plus instalments means that the cash earned does not meet them. A longer period of repayment may solve it.',
  },
  {
    stem: 'A company’s earnings per share rose from ₹ 8 to ₹ 10. During the year it had borrowed heavily to buy back a third of its shares. Total profit after tax fell. What is the fairest comment?',
    correct: 'Fewer shares explain the rise, and the added debt has made them riskier',
    wrong: [
      w('Management has earned more for the business, as the rise in the ratio shows', 'Took a ratio per share for the profit of the company.', 'Profit fell. It was divided among fewer shares.', true),
      w('The rise is a mistake, since a buyback cannot affect earnings on a share', 'Forgot that the number of shares is part of the ratio.', 'Fewer shares divide the profit among fewer holders.'),
      w('The shares have become safer, since each one now earns more than before', 'Left out the loans.', 'More interest has to be met before the shareholders get anything.'),
    ],
    why: 'Earnings per share depend on the profit and on the number of shares. Here the number fell faster than the profit.',
  },
  {
    stem: 'A firm’s operating margin is 6% against 11% for the trade. Its stock turnover and collection period match the trade. Its gross margin is 34% against 33%. Where should it look first?',
    correct: 'At its office and selling expenses, which take more of sales than is usual',
    wrong: [
      w('At its buying prices, since dear goods are the usual cause of a low margin', 'Went to the usual cause without checking the figures.', 'The gross margin is slightly above that of the trade, so buying is not the trouble.', true),
      w('At its loans, since heavy interest charges have pulled the margin down', 'Put interest above the operating profit.', 'Operating profit is struck before interest.'),
      w('At its credit policy, since customers who pay late reduce the margin', 'Chose a cause that the figures rule out.', 'The collection period is the same as in the trade.'),
    ],
    why: 'What lies between gross and operating profit is running expenses. The other ratios are normal, so the trouble must sit there.',
  },
];

export const wordTemplates: Template[] = [
  ...[
    family,
    pairs,
    cause,
    sceneTemplate({ id: 'F10.what-the-ratios-say-together', conceptId: 'c8', difficulty: 'complex', scenes: SCENES, hints: ['Ask what would make both ratios move in this way.'] }),
    factTemplate({ id: 'F10.true-uses-and-limits', conceptId: 'c1', difficulty: 'easy', about: 'using ratios', facts: USE_FACTS, hints: ['Think of who asks, and what the figure is compared with.'] }),
    factTemplate({ id: 'F10.true-solvency', conceptId: 'c4', difficulty: 'medium', about: 'solvency ratios', facts: SOLVENCY_FACTS, hints: ['Watch for words such as “always” and “must”.'] }),
    factTemplate({ id: 'F10.true-share-ratios', conceptId: 'c7', difficulty: 'medium', about: 'ratios of a share', facts: SHARE_FACTS, hints: ['Which figure belongs to the company, and which to the market?'] }),
    statementsTemplate({ id: 'F10.three-statements-profit-and-activity', conceptId: 'c6', difficulty: 'complex', about: 'profit and activity ratios', facts: PROFIT_FACTS, hints: ['Take each statement by itself.'] }),
  ].map((t) => twoMarks(t)),
  tfTemplate({ id: 'F10.tf-solvency', conceptId: 'c2', difficulty: 'easy', facts: SOLVENCY_FACTS.slice(0, 5).concat(PROFIT_FACTS.slice(5, 8)), hints: ['Is there a case in which the statement fails?'] }),
];
