/** A58 word templates: default, goods taken back, the accounts of hire purchase trading, instalment sales, and cases to judge. */
import type { Template } from '../api';
import { classifyTemplate, err, fact, factTemplate, item, matchTemplate, sceneTemplate, statementsTemplate, tfTemplate, type Fact, type Scene } from '../C/costing.shared';
import { twoMarks } from './A57.shared';

const DEFAULT_FACTS: Fact[] = [
  fact('A buyer whose goods are all taken back closes both the Asset Account and the seller’s account.', 'A buyer whose goods are all taken back closes the seller’s account and keeps the Asset Account open.', 'The debt is settled and the goods are gone, so neither has a balance.'),
  fact('Depreciation is charged up to the day on which the goods are taken back.', 'Depreciation is not charged for the year in which the goods are taken back.', 'The goods were in use until then.'),
  fact('Interest up to the day of default is owed by the buyer even if the instalment is not paid.', 'Interest up to the day of default is cancelled if the instalment is not paid.', 'Credit was given for that time, whether or not it was paid for.'),
  fact('A buyer who loses the goods to the seller does not get back the instalments paid.', 'A buyer who loses the goods to the seller is repaid the cash price in the instalments.', 'What has been paid is kept by the seller as hire for the time of use.'),
  fact('When goods are taken back in full settlement, the buyer’s loss is their book value less the debt that ends.', 'When goods are taken back in full settlement, the buyer’s loss is the total of the instalments paid.', 'The instalments were recorded year by year. What is new is the asset given up and the debt that ends.'),
  fact('A seller may agree to take back only some of the goods and let the buyer keep the rest.', 'A seller must take back all the goods if one instalment is not paid.', 'That is partial repossession. The buyer keeps some goods and still owes for them.'),
];
const defaultFacts = factTemplate({ id: 'A58.true-when-the-buyer-defaults', conceptId: 'c1', difficulty: 'easy', about: 'a hire purchase buyer who stops paying', facts: DEFAULT_FACTS, hints: ['Two things end on that day: the use of the goods and the debt.'] });

const accountMatch = matchTemplate({
  id: 'A58.match-account-and-content',
  conceptId: 'c5',
  difficulty: 'easy',
  intro: 'A trader keeps hire purchase accounts under the stock and debtors system. Match each account with what it holds.',
  heads: ['Account', 'What it holds'],
  pairs: [
    ['Shop Stock', 'Goods not yet sent to customers, at cost'],
    ['Hire Purchase Stock', 'Goods with customers, at the instalments not yet due'],
    ['Hire Purchase Debtors', 'Instalments that are due but have not been received'],
    ['Goods Sent on Hire Purchase', 'What left the shop in the year; its balance goes to the Trading Account'],
    ['Hire Purchase Adjustment', 'The profit loaded on the goods, and the result of the year'],
    ['Goods Repossessed', 'Goods taken back from customers, at their value on that day'],
  ],
  hints: ['Follow one article: shop, customer, instalment due, cash.'],
});

type Entry = 'back' | 'cost' | 'sale' | 'income';
const entries = classifyTemplate<Entry>({
  id: 'A58.entry-for-goods-taken-back',
  conceptId: 'c2',
  difficulty: 'easy',
  cats: {
    back: { label: 'Debit Goods Repossessed, credit the buyer', chosen: 'Chose to debit Goods Repossessed and credit the buyer.', means: 'This entry brings the goods in and lowers what the buyer owes.' },
    cost: { label: 'Debit Goods Repossessed, credit Bank', chosen: 'Chose to debit Goods Repossessed and credit Bank.', means: 'This entry is for money spent on goods that have been taken back.' },
    sale: { label: 'Debit Bank, credit Goods Repossessed', chosen: 'Chose to debit Bank and credit Goods Repossessed.', means: 'This entry is for money that comes in when such goods are sold.' },
    income: { label: 'Debit the buyer, credit Interest', chosen: 'Chose to debit the buyer and credit Interest.', means: 'This entry records what the seller has earned for giving credit.' },
  },
  ask: 'The seller keeps a Goods Repossessed Account. What is the entry in the seller’s books?',
  hints: ['Has money moved? Have goods moved?'],
  items: [
    item('A lathe comes back to the seller because the buyer has stopped paying.', 'back', 'cost', 'The goods are the seller’s stock again, and they settle the debt or a part of it.'),
    item('Two of the five machines sold to a buyer are taken back at an agreed value.', 'back', 'sale', 'The buyer has credit for the agreed value. No money has moved.'),
    item('A van is taken back in full settlement of the balance due.', 'back', 'income', 'The balance of the buyer’s account is moved to the goods.'),
    item('A mechanic is paid to make a machine that was taken back fit for sale.', 'cost', 'back', 'Repairs before the sale are part of the cost of these goods.'),
    item('A transporter is paid for bringing a machine back from a buyer who stopped paying.', 'cost', 'sale', 'The carriage is a cost of getting the goods back.'),
    item('A worn belt on a machine that was taken back is replaced, and the shop is paid at once.', 'cost', 'back', 'The new part makes the machine fit for sale, so it adds to the cost.'),
    item('A machine that was taken back last month is sold to a new customer against a cheque.', 'sale', 'back', 'The account now has its costs on one side and the price obtained on the other.'),
    item('Goods that were taken back are sold as scrap, and the money is received.', 'sale', 'cost', 'However low the price, it is what the goods have brought in.'),
    item('A year ends. The buyer has not paid the instalment, and the goods will be taken back today.', 'income', 'back', 'Before the goods are entered, the credit of the year is charged to the buyer.'),
    item('Goods are to come back today. The last charge for credit was made a year ago.', 'income', 'cost', 'A year of credit has been earned. It must be in the buyer’s account before the balance is moved.'),
  ],
});

const TRADE_FACTS: Fact[] = [
  fact('Instalments not yet due are counted as stock with customers, not as sales of the year.', 'Instalments not yet due are counted as sales of the year in which the goods are sent out.', 'In this kind of trading, profit is taken as the instalments fall due.'),
  fact('An instalment that is due but unpaid still counts for the profit of the year.', 'An instalment that is due but unpaid is left out of the profit of the year.', 'It has fallen due, so it has moved from stock with customers to debtors.'),
  fact('The reserve on closing stock with customers is debited to the Hire Purchase Trading Account.', 'The reserve on closing stock with customers is credited to the Hire Purchase Trading Account.', 'Closing stock is credited at hire purchase price. The debit takes the unearned profit out of it.'),
  fact('The reserve on opening stock with customers is credited to the Hire Purchase Trading Account.', 'The reserve on opening stock with customers is debited to the Hire Purchase Trading Account.', 'Opening stock is debited at hire purchase price. The credit brings it down to cost.'),
  fact('If the hire purchase price is cost plus 25%, the load is one-fifth of the price.', 'If the hire purchase price is cost plus 25%, the load is one-fourth of the price.', 'Cost is 100, price is 125, and 25 out of 125 is one-fifth.'),
  fact('Hire purchase debtors carry no stock reserve.', 'Hire purchase debtors need a stock reserve for the profit in them.', 'Their instalments have fallen due, so the profit in them has been counted.'),
];
const tradeFacts = factTemplate({ id: 'A58.true-the-trading-account', conceptId: 'c4', difficulty: 'medium', about: 'a Hire Purchase Trading Account kept at hire purchase price', facts: TRADE_FACTS, hints: ['Falling due is the line between stock with customers and debtors.'] });

const SYSTEM_FACTS: Fact[] = [
  fact('Goods sent to customers are credited to Shop Stock at cost.', 'Goods sent to customers are credited to Shop Stock at hire purchase price.', 'Shop Stock is kept at cost, so goods leave it at the figure at which they came in.'),
  fact('Goods sent to customers are debited to Hire Purchase Stock at hire purchase price.', 'Goods sent to customers are debited to Hire Purchase Stock at cost.', 'The load in that price is credited to the Adjustment Account.'),
  fact('Cash received from customers is credited to Hire Purchase Debtors.', 'Cash received from customers is credited to Hire Purchase Stock.', 'An instalment first falls due, which makes it a debt. The cash then clears the debt.'),
  fact('An instalment that falls due moves from Hire Purchase Stock to Hire Purchase Debtors.', 'An instalment that falls due moves from Shop Stock to Hire Purchase Debtors.', 'Shop Stock is for goods that have not left the shop.'),
  fact('The load on goods sent out in the year is credited to the Adjustment Account.', 'The load on goods sent out in the year is debited to the Adjustment Account.', 'The account collects the profit in the goods on its credit side.'),
  fact('A loss on goods taken back is debited to the Adjustment Account.', 'A loss on goods taken back is debited to Shop Stock.', 'The loss lowers the profit of hire purchase trading, which this account shows.'),
  fact('The debtors system and the stock and debtors system give the same profit.', 'The stock and debtors system gives a higher profit than the debtors system.', 'They arrange the same figures differently: one account in the first, several in the second.'),
];
const systemStatements = statementsTemplate({ id: 'A58.statements-on-the-stock-and-debtors-system', conceptId: 'c5', difficulty: 'medium', about: 'hire purchase accounts under the stock and debtors system', facts: SYSTEM_FACTS, hints: ['Which accounts are kept at cost, and which at price?'] });

type Kind = 'hire' | 'instalment' | 'both' | 'neither';
const kinds = classifyTemplate<Kind>({
  id: 'A58.hire-purchase-or-instalment-sale',
  conceptId: 'c7',
  difficulty: 'medium',
  cats: {
    hire: { label: 'Hire purchase only', chosen: 'Chose hire purchase only.', means: 'Under hire purchase the ownership stays with the seller until the last payment.' },
    instalment: { label: 'Instalment sale only', chosen: 'Chose instalment sale only.', means: 'Under an instalment sale the ownership passes on delivery.' },
    both: { label: 'Both of them', chosen: 'Chose both.', means: 'In both, the goods are delivered at once and the price is paid over time.' },
    neither: { label: 'Neither of them', chosen: 'Chose neither.', means: 'In neither of them does the buyer wait for the goods, or the seller give credit without a charge.' },
  },
  ask: 'To which kind of sale does this apply?',
  hints: ['Who owns the goods before the last payment?'],
  items: [
    item('The buyer becomes the owner on the day of delivery.', 'instalment', 'hire', 'It is a sale at once, with only the payment spread over time.'),
    item('If the buyer stops paying, the seller can take the goods back.', 'hire', 'both', 'Only an owner can take goods back, and here the seller is still the owner.'),
    item('If the buyer stops paying, the seller can sue for the price but not take the goods.', 'instalment', 'both', 'The goods belong to the buyer. The seller has only a claim for money.'),
    item('The buyer may send the goods back and end the payments.', 'hire', 'both', 'Until the last payment the buyer is only hiring the goods.'),
    item('The buyer may sell the goods before the last payment.', 'instalment', 'both', 'An owner may sell, though the unpaid price is still owed.'),
    item('The price paid over time is higher than the cash price, as it includes interest.', 'both', 'hire', 'The seller waits for the money in either case.'),
    item('The buyer has the use of the goods before the price is paid in full.', 'both', 'instalment', 'Delivery comes first in either case.'),
    item('Before the last payment the buyer may not pledge the goods.', 'hire', 'both', 'They still belong to somebody else.'),
    item('Fire destroys the goods before the last payment, and the loss falls on the buyer as their owner.', 'instalment', 'both', 'The risk goes with the ownership, which passed on delivery.'),
    item('Interest in the later payments is not yet an expense of the buyer on delivery.', 'both', 'instalment', 'Interest arises with time, whoever owns the goods.'),
    item('The buyer gets the goods only after the last payment.', 'neither', 'hire', 'Delivery comes first in either case. What differs is when the ownership passes.'),
    item('The whole price is paid on the day of delivery.', 'neither', 'instalment', 'That is a cash sale. Here the price is spread over time.'),
  ],
});

const SALE_FACTS: Fact[] = [
  fact('In an instalment sale the ownership passes to the buyer at once.', 'In an instalment sale the ownership passes to the buyer with the last instalment.', 'Only the payment is spread over time.'),
  fact('An unpaid seller under an instalment sale can sue for the price.', 'An unpaid seller under an instalment sale can take the goods back.', 'The goods already belong to the buyer.'),
  fact('In the seller’s books, interest on an instalment sale is earned over the time of the credit.', 'In the seller’s books, interest on an instalment sale is earned in full on the day of the sale.', 'It is payment for waiting, and the waiting has only begun.'),
  fact('The buyer in an instalment sale depreciates the asset on its cash price.', 'The buyer in an instalment sale depreciates the asset on its cash price and the interest.', 'Interest is the cost of credit and not of the asset.'),
  fact('The seller’s profit on goods sold by instalments belongs to the year of the sale.', 'The seller’s profit on goods sold by instalments belongs to the year of the last instalment.', 'The goods have been sold outright. AS 9 has the price without interest recorded on that day.'),
  fact('An instalment sale can be recorded with an Interest Suspense Account in the books of both sides.', 'An instalment sale can be recorded with an Interest Suspense Account only in the books of the buyer.', 'For the buyer it holds later expense. For the seller it holds later income.'),
];
const saleTf = tfTemplate({ id: 'A58.tf-instalment-sale', conceptId: 'c7', difficulty: 'easy', facts: SALE_FACTS, hints: ['Think of an ordinary sale with a long time to pay.'] });

const SCENES: Scene[] = [
  {
    stem: 'A buyer keeps two of three machines, and the seller takes back the third. Its value in the buyer’s books is ₹ 90,000, and the seller allows ₹ 70,000. The book-keeper debits the seller with ₹ 90,000 and records no loss. What is the effect?',
    correct: 'Profit is too high and the debt too low, each by ₹ 20,000',
    wrong: [
      err('Profit is too low and the debt too high, each by ₹ 20,000', 'Turned the effect round.', 'A loss has been left out, and the seller has been charged with too much.', true),
      err('The machinery is too high by ₹ 20,000, and profit is right', 'Looked at the machines that were kept.', 'The machine left the books at its book value, which is right.'),
      err('There is none, as the machine leaves the books at its book value', 'Overlooked what the seller allows.', 'The debt falls by the agreed value only.'),
    ],
    why: 'The seller should be debited with ₹ 70,000 and Profit and Loss with ₹ 20,000. The debt is understated and a loss is missing.',
  },
  {
    stem: 'A trader sells small articles on hire purchase and counts the profit on every article in full on the day it leaves the shop. Another trader counts profit as instalments fall due. Both trades grow each year. How do their profits compare?',
    correct: 'The first shows more, as its later instalments are counted early',
    wrong: [
      err('The first shows less, as it has no stock with customers', 'Looked at the missing stock and not at the profit in it.', 'The goods have been counted as sold, with their full profit.', true),
      err('Both show the same, as the articles and prices are alike', 'Took the total over all years for that of one year.', 'In a growing trade, more profit is brought forward each year than was brought forward before.'),
      err('The second shows more, as it counts debtors as well', 'Thought that the first trader leaves debtors out.', 'The first counts the whole price, whether due or not.'),
    ],
    why: 'The first trader counts profit on instalments not yet due. While the trade grows, these are larger at the end of each year than at its start.',
  },
  {
    stem: 'A seller has taken back a machine and entered it at the ₹ 80,000 then due. Repairs of ₹ 6,000 were charged to general repairs. The machine was sold for ₹ 84,000, and the Goods Repossessed Account shows a profit of ₹ 4,000. What is true?',
    correct: 'The resale made a loss of ₹ 2,000, but total profit is right',
    wrong: [
      err('The resale made a profit of ₹ 4,000, and total profit is right', 'Left the repairs out of the cost of the goods.', 'They were needed to sell this machine, so they belong in its account.', true),
      err('The resale made a loss of ₹ 2,000, and total profit is too high', 'Counted the repairs a second time.', 'They have been charged, though under another name.'),
      err('The resale made a profit of ₹ 10,000, and total profit is too low', 'Added the repairs to the profit.', 'Repairs are a cost.'),
    ],
    why: 'The machine cost ₹ 86,000 by the day of sale and brought in ₹ 84,000. The repairs have been charged once, so only the place is wrong.',
  },
  {
    stem: 'At the year end, goods taken back from customers are lying in a hire purchase trader’s shop. The trader left them out of the closing figures, because no customer has them and they were not bought this year. Their unpaid instalments were written off. What is the effect on profit?',
    correct: 'Too low, by what the goods are worth',
    wrong: [
      err('Too low, by the unpaid instalments on them', 'Took the instalments as the measure of the error.', 'Writing them off was right. What is missing is the value of the goods.', true),
      err('Too high, by what the goods are worth', 'Turned the effect round.', 'An asset has been left out.'),
      err('None, until the goods are sold again', 'Waited for the sale.', 'The goods are stock now, and their value reduces the loss of this year.'),
    ],
    why: 'The trader has lost the instalments and got the goods. Leaving out the goods makes the loss too large.',
  },
  {
    stem: 'A buyer under an instalment sale has paid one of four instalments and then stops. The seller wants to send a lorry for the goods, as was done with a hire purchase buyer last month. What is the position?',
    correct: 'The goods are the buyer’s, so the seller can only claim the money',
    wrong: [
      err('The goods are the seller’s until the fourth instalment is paid', 'Applied the rule of hire purchase.', 'In an instalment sale the ownership passes on delivery.', true),
      err('The seller can take back three-quarters of the goods', 'Thought that ownership follows the instalments.', 'It has passed for all the goods at once.'),
      err('The seller can take the goods if the money paid is returned', 'Thought that a refund undoes the sale.', 'The seller cannot end a finished sale alone.'),
    ],
    why: 'That is the main difference between the two. In an instalment sale the seller has a debtor, and no right in the goods.',
  },
  {
    stem: 'A trader’s Hire Purchase Stock Account is credited with all cash received in the year, in place of the instalments that fell due. Unpaid instalments have grown during the year. If the mistake stands, what happens to the profit of the year?',
    correct: 'It is too low, as too much is left in stock with customers',
    wrong: [
      err('It is too high, as too much is left in stock with customers', 'Took a larger closing stock at price for a larger profit.', 'The stock carries a reserve for its load. A larger stock means a larger reserve and less profit.', true),
      err('It is right, as cash and instalments due are the same in the end', 'Looked at the whole life of the agreements.', 'In this year more fell due than was received.'),
      err('It is too low, as cash received is not income', 'Gave a reason that does not explain the size of the error.', 'What matters is the profit in the instalments that fell due but were not counted.'),
    ],
    why: 'More fell due than was received. The difference stays in stock with customers, where its profit is held back in the reserve.',
  },
  {
    stem: 'Goods sold on hire purchase are taken back in full settlement after two instalments, when ₹ 60,000 of cash price and interest is due. They are worth ₹ 45,000 to the seller on that day. The seller enters them at ₹ 60,000 and still holds them at the year end. What should be done?',
    correct: 'Write them down to ₹ 45,000 and charge the ₹ 15,000 to profit',
    wrong: [
      err('Leave them at ₹ 60,000, as that is what the buyer owed', 'Took the debt as the value of the goods.', 'What the goods can bring in does not depend on the debt.', true),
      err('Write them down to ₹ 45,000 and charge the ₹ 15,000 to the buyer', 'Kept a claim on a buyer who has been released.', 'The goods were taken in settlement, so the loss is the seller’s.'),
      err('Leave them at ₹ 60,000 and deduct the instalments received', 'Mixed the goods with income of the past.', 'The instalments were recorded when they came in.'),
    ],
    why: 'The goods are stock of the seller now, and stock is not carried above what it can bring in.',
  },
  {
    stem: 'A hire purchase price is cost plus 50%. This was the first year of the trade, and the accountant took half of the closing stock with customers, at hire purchase price, as the stock reserve. What is the effect on the profit of the year?',
    correct: 'It is too low, as the reserve should be one-third',
    wrong: [
      err('It is right, as the load is half of the cost', 'Applied a percentage of cost to a price.', 'The stock is stated at price. Out of 150, 50 is load.', true),
      err('It is too high, as the reserve should be one-third', 'Turned the effect of a reserve round.', 'The closing reserve is charged against profit, and it is too large.'),
      err('It is too high, as the reserve should be two-thirds', 'Took the share of cost as the share of load.', 'Out of a price of 150, 100 is cost and 50 is load.'),
    ],
    why: 'Out of a price of 150, the load is 50. The accountant held back half in place of one-third, so too much profit was held back.',
  },
  {
    stem: 'On 31 March a machine is taken back from a buyer in full settlement. The book-keeper transfers the debt to Profit and Loss as a gain, and plans to write the machine off next year. What is wrong with this year’s accounts?',
    correct: 'Profit and assets are both too high, by the machine’s book value',
    wrong: [
      err('Profit and assets are both too high, by the debt that has ended', 'Measured the error by the debt.', 'The debt has really ended. What is wrong is the machine that is still in the books.', true),
      err('Only profit is too high, as the machine still belongs to the buyer', 'Took a book entry for ownership.', 'The buyer has neither the machine nor a right to it.'),
      err('Nothing, as the loss on the machine arises when it is written off', 'Let the date of the entry decide.', 'The machine was given up on 31 March, so the loss belongs to this year.'),
    ],
    why: 'The machine left on 31 March. Its book value should have been set against the debt on that day.',
  },
];
const scenes = sceneTemplate({ id: 'A58.judge-the-case', conceptId: 'c6', difficulty: 'complex', scenes: SCENES, hints: ['Ask what has been lost, what has come back, and in whose books.'] });

export const wordTemplates: Template[] = [defaultFacts, accountMatch, entries, tradeFacts, systemStatements, kinds, scenes].map(twoMarks);
export const tfTemplates: Template[] = [twoMarks(saleTf)];
