/** A55 word templates: what a claim needs, what goes into the account, valuation, slow-moving goods, changed prices and the policy. */
import type { Template } from '../api';
import { classifyTemplate, err, fact, factTemplate, item, matchTemplate, sceneTemplate, statementsTemplate, tfTemplate, type Fact, type Scene } from '../C/costing.shared';
import { twoMarks } from './A55.shared';

const CLAIM_FACTS: Fact[] = [
  fact('A Memorandum Trading Account runs from the first day of the accounting year to the date of the fire.', 'A Memorandum Trading Account always covers the twelve months before the fire.', 'It starts where the last set of accounts ended, because that is the last date on which the stock is known.'),
  fact('In a Memorandum Trading Account the closing stock is the balancing figure.', 'In a Memorandum Trading Account the gross profit is the balancing figure.', 'The profit is estimated from the usual rate, and the stock is what is left to be found.'),
  fact('A Memorandum Trading Account is a working and not a part of the double entry.', 'A Memorandum Trading Account is a ledger account that is closed to Profit and Loss.', 'It is drawn up only to estimate the stock for the claim.'),
  fact('Salvage is the value of goods saved from the fire.', 'Salvage is the value of goods burnt in the fire.', 'It is deducted from the stock on the date of the fire to find the loss.'),
  fact('The loss of stock is the stock on the date of the fire less the salvage.', 'The loss of stock is the sum insured less the salvage.', 'The sum insured limits what is paid, but it does not measure what was lost.'),
  fact('An estimate of stock is needed when the stock was not counted on the date of the fire.', 'An estimate of stock is needed only when the trader has no insurance.', 'A fire comes without notice, so the stock of that day has to be worked out from the books.'),
  fact('The usual rate of gross profit is generally found from the accounts of the last completed year.', 'The usual rate of gross profit is generally found from the sales of the day before the fire.', 'The last completed year has both an opening and a closing stock, so its gross profit is known.'),
  fact('The claim for stock is worked out on cost.', 'The claim for stock is worked out on selling price.', 'A stock policy makes good the goods lost. It does not pay the profit they might have earned.'),
];

const claimFacts = factTemplate({ id: 'A55.true-claim-and-account', conceptId: 'c1', difficulty: 'easy', about: 'a claim for loss of stock', facts: CLAIM_FACTS, hints: ['Think of what is known on the day of the fire and what has to be estimated.'] });

const termMatch = matchTemplate({
  id: 'A55.match-term-and-meaning',
  conceptId: 'c1',
  difficulty: 'easy',
  intro: 'Match each term of a stock claim with its meaning.',
  heads: ['Term', 'Meaning'],
  pairs: [
    ['Salvage', 'Goods saved, at what they are worth now'],
    ['Average clause', 'The insured bears a share of the loss when too little is insured'],
    ['Sum insured', 'The most that the insurer will pay under the policy'],
    ['Memorandum Trading Account', 'A working that finds the stock on the date of the fire'],
    ['Loss of stock', 'Stock on the date of the fire less what was saved'],
    ['Abnormal goods', 'Goods that do not sell at the usual rate of profit'],
    ['Premium', 'The price paid to the insurer for the cover'],
    ['Under-insurance', 'A policy for less than the goods are worth'],
  ],
  hints: ['Start with the pair you are surest of.'],
});

type Place = 'buyOut' | 'saleOut' | 'buyIn' | 'none';
const placeOf = classifyTemplate<Place>({
  id: 'A55.what-to-adjust',
  conceptId: 'c4',
  difficulty: 'easy',
  cats: {
    buyOut: { label: 'Deduct it from purchases', chosen: 'Chose to deduct it from purchases.', means: 'Purchases are cut for goods that never reached the godown, were not stock, or left without a sale.' },
    saleOut: { label: 'Deduct it from sales', chosen: 'Chose to deduct it from sales.', means: 'Sales are cut only for sums that are not finished sales of goods.' },
    buyIn: { label: 'Add it to purchases', chosen: 'Chose to add it to purchases.', means: 'Purchases are raised only for goods in the godown that the books have missed.' },
    none: { label: 'Leave the account as it is', chosen: 'Chose to leave the account as it is.', means: 'No change is needed only when the figures already show what really came and went.' },
  },
  ask: 'The Memorandum Trading Account is drawn up to the date of the fire. What should be done?',
  hints: ['Was it stock? Did it reach the godown? Was it really sold?'],
  items: [
    item('Goods were entered as bought on the day the order was sent. They were still at the supplier’s railway station when the godown burnt.', 'buyOut', 'none', 'The goods were not in the godown, so they cannot be part of the stock burnt.'),
    item('A cupboard for the office was debited to the Purchases Account.', 'buyOut', 'saleOut', 'The cupboard is furniture. It was never bought for sale.'),
    item('The owner took goods home for a family wedding. No entry was made.', 'buyOut', 'none', 'The goods left the stock without a sale, so their cost is taken out of purchases.'),
    item('Goods were handed out free to win new customers. The books say nothing of it.', 'buyOut', 'saleOut', 'They were not sold. Their cost comes out of purchases and becomes advertising.'),
    item('Goods found faulty went back to the supplier a week before the fire, but no entry was made.', 'buyOut', 'none', 'They had left the godown, though the Purchases Account still includes them.'),
    item('An old counting machine was sold, and the money was credited to the Sales Account.', 'saleOut', 'buyOut', 'It was not a sale of stock, so the usual gross profit cannot be applied to it.'),
    item('Goods were sent to a customer on approval and credited to sales at once. The customer had sent them back to the godown before the fire, but no entry was made.', 'saleOut', 'none', 'There was no sale, and the goods were in the godown on the day of the fire.'),
    item('A customer’s bill was entered in sales, but the goods waited in the godown at the seller’s risk and were burnt.', 'saleOut', 'none', 'The goods were still part of the seller’s stock, so the sale is taken out.'),
    item('A lorry load was unloaded into the godown on the eve of the fire. The supplier’s invoice came two days later and is not in the books.', 'buyIn', 'none', 'The goods were there and were burnt, so purchases must include them.'),
    item('The Purchases Account was added up short, and the total carried into the working is too small by one day’s buying.', 'buyIn', 'buyOut', 'Those goods did come in. The total has to be raised to the right figure.'),
    item('Goods bought on credit were received and entered before the fire. The supplier has not yet been paid.', 'none', 'buyOut', 'Payment does not matter. The goods came in and the books show them.'),
    item('Goods were sold on credit and taken away by the customer before the fire. The customer has not paid.', 'none', 'saleOut', 'The sale is complete. The debt is a separate matter.'),
    item('Goods were bought at a trade discount, and the ledger shows the net price paid.', 'none', 'buyOut', 'The net price is the cost of the goods, so the ledger is right.'),
  ],
});

const VALUE_FACTS: Fact[] = [
  fact('Stock shown below cost has to be raised to cost before the rate of gross profit is found.', 'Stock shown below cost has to be left as it is when the rate of gross profit is found.', 'The usual rate must compare selling prices with cost.'),
  fact('If closing stock is shown above cost, the rate of gross profit found from the books is too high.', 'If closing stock is shown above cost, the rate of gross profit found from the books is too low.', 'A high closing stock cuts the cost of goods sold and so swells the profit.'),
  fact('If opening stock is shown below cost, the rate of gross profit found from the books is too high.', 'If opening stock is shown below cost, the rate of gross profit found from the books is too low.', 'A low opening stock makes the goods sold look cheaper than they were.'),
  fact('Stock shown at ₹ 90,000, which is 10% below cost, had cost ₹ 1,00,000.', 'Stock shown at ₹ 90,000, which is 10% below cost, had cost ₹ 99,000.', 'The 10% is worked on cost, so ₹ 90,000 is 90% of the cost.'),
  fact('Stock shown at ₹ 1,20,000, which is 20% above cost, had cost ₹ 1,00,000.', 'Stock shown at ₹ 1,20,000, which is 20% above cost, had cost ₹ 96,000.', 'The 20% is worked on cost, so ₹ 1,20,000 is 120% of the cost.'),
  fact('Last year’s closing stock, once put at cost, is also the opening stock of the Memorandum Trading Account.', 'Last year’s closing stock is put at cost for the rate, but opens the Memorandum Trading Account as first valued.', 'The two accounts have to use one basis, or the balancing figure is not at cost.'),
  fact('A rate of gross profit that is too high leads to an estimate of stock that is too high.', 'A rate of gross profit that is too high leads to an estimate of stock that is too low.', 'More profit in the sales means less cost taken out, so more stock seems to be left.'),
  fact('Carriage inwards belongs in the Memorandum Trading Account if it was in last year’s Trading Account.', 'Carriage inwards is left out of the Memorandum Trading Account even if it was in last year’s Trading Account.', 'The rate fits only an account that is made up in the same way.'),
];

const valuationTf = tfTemplate({ id: 'A55.tf-valuation', conceptId: 'c5', difficulty: 'medium', facts: VALUE_FACTS, hints: ['Ask what happens to the cost of goods sold, and then to the profit.'] });

const SLOW_FACTS: Fact[] = [
  fact('Slow-moving goods are kept apart because they do not earn the usual rate of gross profit.', 'Slow-moving goods are kept apart because they are not covered by a stock policy.', 'The usual rate can be applied only to goods that are sold at the usual profit.'),
  fact('Slow-moving goods leave the opening stock at the figure at which they stand in it.', 'Slow-moving goods leave the opening stock at their first cost, whatever they stand at.', 'If they were written down, only the reduced value is inside the total.'),
  fact('The price got for slow-moving goods is taken out of sales before the usual rate is applied.', 'The price got for slow-moving goods stays in the sales to which the usual rate is applied.', 'The rate would otherwise credit them with a profit that they did not earn.'),
  fact('Slow-moving goods still in hand on the date of the fire are added to the estimate of normal stock.', 'Slow-moving goods still in hand on the date of the fire are left out of the claim.', 'They were burnt as well, and they still had some value.'),
  fact('A write-down of slow-moving goods is added back when last year’s usual rate is worked out.', 'A write-down of slow-moving goods is treated as part of last year’s usual gross profit.', 'It is a special loss and tells nothing of the profit on normal goods.'),
  fact('Normal and slow-moving goods can be shown in separate columns of one Memorandum Trading Account.', 'Normal and slow-moving goods have to be shown in one column of the Memorandum Trading Account.', 'With two columns the usual rate is applied to the normal column only.'),
  fact('Goods bought for normal sale become abnormal when they can no longer fetch the usual profit.', 'Goods bought for normal sale stay normal for a claim, whatever they can fetch.', 'What counts is whether the usual rate of profit still fits them.'),
  fact('A profit or loss on slow-moving goods appears in their own column.', 'A profit or loss on slow-moving goods is spread over the normal goods.', 'The rate on normal goods must not be disturbed by it.'),
];

const slowStatements = statementsTemplate({ id: 'A55.statements-on-slow-goods', conceptId: 'c6', difficulty: 'medium', about: 'slow-moving goods in a claim', facts: SLOW_FACTS, hints: ['The usual rate of profit fits normal goods only.'] });

const PRICE_FACTS: Fact[] = [
  fact('If selling prices rise and cost does not, the rate of gross profit on sales goes up.', 'If selling prices rise and cost does not, the rate of gross profit on sales stays the same.', 'The same goods bring in more, while they cost what they did before.'),
  fact('If cost rises and selling prices do not, the rate of gross profit on sales goes down.', 'If cost rises and selling prices do not, the rate of gross profit on sales stays the same.', 'More of each rupee of sales now goes to pay for the goods.'),
  fact('If cost and selling prices rise by the same percentage, the rate of gross profit on sales does not change.', 'If cost and selling prices rise by the same percentage, the rate of gross profit on sales rises by that percentage.', 'Profit and price grow in step, so their ratio stays as it was.'),
  fact('A 20% rise in selling prices takes a rate of 20% on sales to 33⅓% if cost does not change.', 'A 20% rise in selling prices takes a rate of 20% on sales to 40% if cost does not change.', 'Goods costing ₹ 80 now sell at ₹ 120, and ₹ 40 is a third of ₹ 120.'),
  fact('To value the stock at this year’s cost, the opening stock is raised by the rise in the cost of goods.', 'To value the stock at this year’s cost, the opening stock is raised by the rise in selling prices.', 'Stock is measured at cost, so it moves with the cost of goods.'),
  fact('Last year’s rate cannot be used as it stands when only the selling prices have changed.', 'Last year’s rate can be used as it stands when only the selling prices have changed.', 'The rate compares selling price with cost, so a change in one of them alters it.'),
  fact('Sales can be put back to last year’s prices by dividing them by the rise in price.', 'Sales can be put back to last year’s prices by deducting the percentage rise from them.', 'After a 25% rise, sales of ₹ 125 were ₹ 100 before. Taking 25% off ₹ 125 gives less than that.'),
  fact('A cut in selling prices with no change in cost lowers the rate of gross profit on sales.', 'A cut in selling prices with no change in cost raises the rate of gross profit on sales.', 'Each sale brings in less, though the goods cost the same.'),
];

const priceFacts = factTemplate({ id: 'A55.true-changed-prices', conceptId: 'c7', difficulty: 'medium', about: 'changes in price since the last accounts', facts: PRICE_FACTS, hints: ['Try it with goods that sold for ₹ 100 last year.'] });

const POLICY_FACTS: Fact[] = [
  fact('The average clause cuts a claim only when the sum insured is less than the value of the stock.', 'The average clause cuts a claim whenever a part of the stock is saved.', 'It is a remedy against under-insurance. Goods saved only lower the loss.'),
  fact('Under the average clause the claim is the loss × sum insured ÷ value of stock on the date of the fire.', 'Under the average clause the claim is the loss × sum insured ÷ value of stock burnt.', 'The sum insured is compared with all the stock at risk, not with the part that was lost.'),
  fact('With full insurance the claim is the loss, however large the policy is.', 'With full insurance the claim is the sum insured, however small the loss is.', 'Insurance makes good a loss. It does not bring a gain.'),
  fact('If all the stock is lost and too little was insured, the claim is the sum insured.', 'If all the stock is lost and too little was insured, nothing can be claimed.', 'Loss and value are the same, so the ratio leaves just the sum insured.'),
  fact('Goods saved in a damaged state are deducted at what they are still worth.', 'Goods saved in a damaged state are deducted at their full cost.', 'The fall in their value was caused by the fire and is part of the loss.'),
  fact('After a claim is paid, the sum insured stays reduced until it is restored for a further premium.', 'After a claim is paid, the sum insured goes back to its first level by itself.', 'The insurer has already paid a part of the cover for that premium.'),
  fact('The average clause gives traders a reason to insure all their stock.', 'The average clause gives traders a reason to insure a part of their stock.', 'Those who insure a part only have to bear a part of every loss.'),
  fact('A claim cut by average leaves the trader to bear part of the loss.', 'A claim cut by average makes the insurer pay the rest at a later date.', 'For the part that was not insured, the trader is treated as the insurer.'),
];

const policyStatements = statementsTemplate({ id: 'A55.statements-on-the-policy', conceptId: 'c8', difficulty: 'medium', about: 'a stock policy with an average clause', facts: POLICY_FACTS, hints: ['When is stock under-insured? What does the loss bear to the value?'] });

const SCENES: Scene[] = [
  {
    stem: 'In last year’s accounts the closing stock was undervalued. An assistant finds the rate of gross profit from those accounts, and opens the Memorandum Trading Account with the same undervalued stock. What happens to the estimated stock on the date of the fire?',
    correct: 'It comes out too low, for both reasons',
    wrong: [
      err('It comes out right, as the two errors cancel', 'Took the two effects to work against each other.', 'A low closing stock lowers the rate of profit as well as the opening stock.', true),
      err('It comes out too high, as the rate is too high', 'Got the effect on the rate wrong.', 'A low closing stock raises the cost of goods sold, so the rate is too low.'),
      err('It comes out too low, as only the opening stock is wrong', 'Overlooked the rate of profit.', 'The rate was found from the same accounts, so it is too low as well.'),
    ],
    why: 'A low closing stock makes last year’s profit rate too low. Too much cost is then taken out of this year’s sales. The opening stock is also too low.',
  },
  {
    stem: 'Two traders lose half their stock in a fire. One had insured the stock in full, the other for 60% of its value. Both policies have an average clause. How do their claims compare with their losses?',
    correct: 'The first gets the whole loss, the second 60% of it',
    wrong: [
      err('Both get the whole loss, as it is below the policy', 'Compared the loss with the sum insured.', 'The clause compares the sum insured with the value of all the stock.', true),
      err('The first gets twice the loss, the second 60% of it', 'Took the sum insured as the claim.', 'A claim cannot be more than the loss.'),
      err('The first gets the whole loss, the second nothing', 'Took under-insurance as a bar to any claim.', 'The clause cuts the claim in proportion. It does not end it.'),
    ],
    why: 'The sum insured is compared with the full value of the stock. For the second trader it covers 60% of the value, so 60% of any loss is paid.',
  },
  {
    stem: 'A trader’s last three years show gross profit rates of 25%, 25% and 14%. The accountant finds that a flood sale at half price took place in the third year. Which rate suits a claim for a fire in the fourth year?',
    correct: 'The third year’s rate, worked again without the flood sale',
    wrong: [
      err('The third year’s rate of 14%, being the latest', 'Used a year with an unusual sale as it stands.', 'The flood sale will not repeat itself, so it distorts the rate.', true),
      err('The simple average of the three rates', 'Mixed the unusual year into the average.', 'The average still carries the effect of the flood sale.'),
      err('No rate at all, since the profit is not steady', 'Gave up the estimate.', 'The profit on normal goods can still be found.'),
    ],
    why: 'The latest year shows present prices best, but the flood goods have to be taken out of its purchases and sales first.',
  },
  {
    stem: 'Goods sent to an agent on consignment were included in a trader’s purchases. They lay in the agent’s store in another town when the trader’s own godown burnt down. How do they affect the claim for the godown?',
    correct: 'Their cost is taken out, as they were not in the godown',
    wrong: [
      err('Their cost stays in, as the trader still owns them', 'Took ownership as the test.', 'They are the trader’s goods, but they were not burnt.', true),
      err('Their selling price is taken out of the sales', 'Treated the goods as sold.', 'Goods sent to an agent are not sold until the agent sells them.'),
      err('Their cost is added, as the agent’s store is insured too', 'Brought in a fact that the case does not give.', 'The claim is for the godown and the goods that were in it.'),
    ],
    why: 'A claim is for goods lost. Goods in another place were not lost, whoever owns them.',
  },
  {
    stem: 'A trader applies the usual rate of 25% on sales to all sales up to the fire. In fact a fifth of the sales were made at a festival discount. What is the effect on the estimated stock?',
    correct: 'Too high, as too little cost was taken out',
    wrong: [
      err('Too low, as too much cost was taken out', 'Turned the effect round.', 'Discounted goods cost more than 75% of what they fetched.', true),
      err('None, as the stock is valued at cost', 'Saw no link between the rate and the stock.', 'The cost of sales is found through the rate, and the stock is the balance.'),
      err('Too high, as too much profit was left out', 'Reached the right direction by a wrong reason.', 'Too much profit was put in, not left out.'),
    ],
    why: 'On discounted sales the profit is below 25%, so their cost is above 75% of the price. The account takes out too little cost and leaves too much stock.',
  },
  {
    stem: 'After a fire the insurer accepts a claim for less than the stock lost. In which way does the loss reach the trader’s own accounts for the year?',
    correct: 'Stock lost is credited to Trading; the part not recovered is charged to Profit and Loss',
    wrong: [
      err('Stock lost is left out; the claim is credited to Profit and Loss as income', 'Let the gross profit bear the loss by fire.', 'The Trading Account would then show a gross profit that is too low.', true),
      err('Stock lost is credited to Trading; the whole of it is charged to Profit and Loss', 'Forgot the sum due from the insurer.', 'The claim accepted is a debt owed to the trader, not a loss.'),
      err('Stock lost is debited to Trading; the claim accepted is credited to Trading', 'Reversed the entry for the stock.', 'Goods that leave the stock without a sale are credited to the Trading Account.'),
    ],
    why: 'The cost of the goods lost is taken out of the Trading Account, so the gross profit stays normal. The insurer is debited with the claim accepted, and the rest is a loss.',
  },
  {
    stem: 'A fire takes place on 10 July 2026. The trader closes the books on 31 March each year. Sales are known for every month, but stock was last counted on 31 March 2026. Which period should the Memorandum Trading Account cover?',
    correct: '1 April 2026 to 10 July 2026',
    wrong: [
      err('1 April 2025 to 31 March 2026', 'Chose the year that gives the rate of profit.', 'That year’s Trading Account gives the rate. The memorandum account starts after it.', true),
      err('11 July 2025 to 10 July 2026', 'Chose the twelve months before the fire.', 'The stock of 11 July 2025 is not known.'),
      err('1 April 2026 to 30 June 2026', 'Stopped at the last full month.', 'Goods bought and sold in July up to the fire count as well.'),
    ],
    why: 'The account starts from the last known stock, which is that of 31 March 2026, and stops on the day of the fire.',
  },
  {
    stem: 'Last year a trader wrote slow-moving goods down below cost. This year, before a fire, they were all sold at more than the reduced value. The assistant leaves them among the normal goods all through. What goes wrong?',
    correct: 'The usual rate is applied to a sale that did not earn it',
    wrong: [
      err('Nothing, as the goods had all been sold before the fire', 'Thought that goods sold cannot affect the estimate.', 'Their sale and opening value are both in the account and disturb the balance.', true),
      err('The goods are left out of the claim, though they were burnt', 'Overlooked that they had been sold.', 'None of them was in the godown on the date of the fire.'),
      err('The salvage is too high, as the goods were worth something', 'Mixed up slow goods with goods saved.', 'Salvage is what was saved from the fire.'),
    ],
    why: 'Both their opening value and their sale have to come out. Otherwise the account works out their cost from the usual rate, and the balance is wrong.',
  },
];

const scenes = sceneTemplate({ id: 'A55.judge-the-estimate', conceptId: 'c3', difficulty: 'complex', scenes: SCENES, hints: ['Follow the figure step by step: rate, cost of sales, then stock.'] });

export const wordTemplates: Template[] = [claimFacts, termMatch, placeOf, slowStatements, priceFacts, policyStatements, scenes].map(twoMarks);
export const tfTemplates: Template[] = [twoMarks(valuationTf)];
