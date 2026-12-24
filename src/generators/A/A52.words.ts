/** A52 word templates: kinds of branch, the four systems, loads, losses, wholesale prices and petty cash on imprest. */
import type { Template } from '../api';
import { classifyTemplate, fact, factTemplate, item, matchTemplate, statementsTemplate, tfTemplate, type Fact } from '../C/costing.shared';
import { twoMarks } from './A52.shared';

const KIND_FACTS: Fact[] = [
  fact('A dependent branch leaves the full set of books to its head office.', 'A dependent branch keeps a full set of books and sends a trial balance to its head office.', 'A dependent branch keeps only simple records, such as a cash book and a list of customers.'),
  fact('A branch is a part of the business and not a separate legal person.', 'A branch is a legal person of its own, separate from the head office.', 'Its profit, its debts and its assets belong to the one business.'),
  fact('The debtors system suits a small branch with few dealings.', 'The debtors system suits a large branch whose stock needs close control.', 'This system has a single account, and that says little about the stock.'),
  fact('The stock and debtors system gives closer control over branch stock than the debtors system.', 'The debtors system gives closer control over branch stock than the stock and debtors system.', 'Only the stock and debtors system has a stock account, in which a shortage shows up.'),
  fact('Under the debtors system, the Branch Account itself shows the profit of the branch.', 'Under the debtors system, the Branch Account shows only what the branch owes.', 'What the branch had and was sent stands on one side, and what it sent back and still has on the other.'),
  fact('Under the final accounts system, the Branch Account is a personal account.', 'Under the final accounts system, the Branch Account is where the profit is worked out.', 'The profit is worked out in a Branch Trading and Profit and Loss Account.'),
  fact('A dependent branch may sell on credit to customers of its own.', 'A dependent branch may sell only for cash.', '“Dependent” speaks of the books and the supplies, and not of the terms of sale.'),
  fact('The debtors system and the stock and debtors system show the same profit for a branch.', 'The stock and debtors system gives a branch a lower profit than the debtors system.', 'The two systems arrange the same figures in different accounts.'),
];
const kinds = factTemplate({ id: 'A52.true-dependent-branches', conceptId: 'c1', difficulty: 'easy', about: 'dependent branches and the systems of keeping their accounts', facts: KIND_FACTS, hints: ['Who keeps the books, and in which account does the profit come out?'] });

type System = 'debtors' | 'stock' | 'final' | 'wholesale';
const systems = classifyTemplate<System>({
  id: 'A52.which-system',
  conceptId: 'c1',
  difficulty: 'easy',
  cats: {
    debtors: { label: 'Debtors system', chosen: 'Chose the debtors system.', means: 'The debtors system has one Branch Account, which shows the profit.' },
    stock: { label: 'Stock and debtors system', chosen: 'Chose the stock and debtors system.', means: 'The stock and debtors system follows the goods through several accounts at invoice price.' },
    final: { label: 'Final accounts system, at cost', chosen: 'Chose the final accounts system at cost.', means: 'The final accounts system at cost draws up a Trading and Profit and Loss Account for the branch.' },
    wholesale: { label: 'Wholesale price system', chosen: 'Chose the wholesale price system.', means: 'The wholesale price system splits the profit between the head office and the branch at the price that dealers pay.' },
  },
  ask: 'Which system of accounts for a dependent branch does this describe?',
  hints: ['One account, several accounts, or a final account for the branch?'],
  items: [
    item('One account shows what the branch had, what it was sent, what it sent back, what it still has, and the profit.', 'debtors', 'final', 'A single Branch Account does the whole work.'),
    item('The branch is a small kiosk. The head office wants one account for it and nothing more.', 'debtors', 'final', 'The system with a single account fits a small branch.'),
    item('Bad debts are not to be seen in the account that shows the profit. They only make the closing debtors smaller.', 'debtors', 'stock', 'Dealings between the branch and its customers do not enter the Branch Account.'),
    item('Goods sent are debited to a Branch Stock Account, and sales are credited to it, all at invoice price.', 'stock', 'debtors', 'The goods have an account of their own.'),
    item('The balance of an adjustment account is the gross profit of the branch.', 'stock', 'final', 'The loads are collected in the Branch Adjustment Account.'),
    item('A shortage of goods comes to light as the balancing figure of a stock account.', 'stock', 'debtors', 'Only an account for the stock can show this.'),
    item('A Trading and Profit and Loss Account is drawn up for the branch at cost, and the Branch Account shows only what the branch owes.', 'final', 'debtors', 'Two jobs are kept apart: finding the profit, and keeping the account of the branch.'),
    item('The owner wants the gross profit, each expense and the net profit of the branch in one account, with all goods at cost.', 'final', 'stock', 'That is a Trading and Profit and Loss Account of the branch.'),
    item('Goods at invoice price are first cut down to cost. Then a gross profit and a net profit are found, as for any trader.', 'final', 'wholesale', 'All goods stand at cost, so no reserve is needed.'),
    item('The head office also sells to dealers, and wants to know what the branch earns above the price that dealers pay.', 'wholesale', 'stock', 'The dealers’ price splits the profit in two.'),
    item('The head office takes credit for a profit on goods sent, and a reserve for unsold branch stock is charged in its own column.', 'wholesale', 'final', 'Both places have a Trading Account, and the goods pass between them above cost.'),
    item('The branch is charged what dealers pay, so that its own gross profit is only the margin of a retailer.', 'wholesale', 'debtors', 'The branch is judged as a shop that buys at the dealers’ price.'),
  ],
});

type Side = 'debit' | 'credit' | 'debtors' | 'cash';
const sides = classifyTemplate<Side>({
  id: 'A52.side-of-the-branch-account',
  conceptId: 'c2',
  difficulty: 'easy',
  cats: {
    debit: { label: 'Debited to the Branch Account', means: 'The debit side takes what the branch had at the start and what the head office sent to it.' },
    credit: { label: 'Credited to the Branch Account', means: 'The credit side takes what the branch sent to the head office and what it has at the end.' },
    debtors: { label: 'Not entered: it only changes the closing debtors', means: 'This is for dealings with customers that bring nothing to the head office.' },
    cash: { label: 'Not entered: it only changes the closing petty cash', means: 'This is for small sums that the branch pays out of the cash it holds.' },
  },
  ask: 'A head office keeps a Branch Account by the debtors system. The branch has stock, debtors and petty cash. How is this item dealt with?',
  hints: ['Did anything pass between the head office and the branch?'],
  items: [
    item('Goods sent by the head office to the branch.', 'debit', 'credit', 'The branch has received them from the head office.'),
    item('A cheque from the head office for the rent of the branch.', 'debit', 'cash', 'The head office has spent money for the branch.'),
    item('Stock at the branch on the first day of the year.', 'debit', 'credit', 'The year opens with this asset in the hands of the branch.'),
    item('Salaries of the branch staff, paid by the head office.', 'debit', 'cash', 'This money comes from the head office and not from the petty cash.'),
    item('Goods sent back by the branch to the head office.', 'credit', 'debit', 'The branch gives them up, and the head office has them again.'),
    item('Takings of cash sales that the branch pays into the head office’s bank account.', 'credit', 'debtors', 'The money has reached the head office.'),
    item('A cheque that a customer of the branch sends straight to the head office.', 'credit', 'debtors', 'The head office has received it on behalf of the branch.'),
    item('Stock at the branch on the last day of the year.', 'credit', 'debit', 'It is an asset that is still there, and it is carried down.'),
    item('Discount allowed to a customer who paid the branch early.', 'debtors', 'credit', 'The customer owes less. Nothing has passed to or from the head office.'),
    item('The debt of a customer who has become insolvent is written off.', 'debtors', 'debit', 'The closing debtors are smaller by it, and that brings in the loss.'),
    item('An allowance to a customer for a scratched table that the customer keeps.', 'debtors', 'credit', 'Only the sum due from the customer has changed.'),
    item('Postage paid by the branch manager out of the petty cash.', 'cash', 'debit', 'The closing petty cash is smaller by it, and that brings in the expense.'),
    item('Bus fares that the branch pays out of the cash it holds for small expenses.', 'cash', 'debit', 'The head office has sent nothing for them yet.'),
    item('Tea and cleaning paid for from the petty cash box of the branch.', 'cash', 'credit', 'The expense shows itself in the smaller balance of the box.'),
  ],
});

const accounts = matchTemplate({
  id: 'A52.match-account-and-use',
  conceptId: 'c4',
  difficulty: 'easy',
  intro: 'A head office keeps the accounts of its branch by the stock and debtors system. Match each account with its use.',
  heads: ['Account', 'Use'],
  pairs: [
    ['Branch Stock', 'Follows the goods at invoice price, and shows a shortage or a surplus'],
    ['Branch Debtors', 'Shows what customers of the branch owe'],
    ['Goods Sent to Branch', 'Holds what left the head office, and is closed to Purchases or Trading'],
    ['Branch Adjustment', 'Collects the loads, and gives the gross profit'],
    ['Branch Profit and Loss', 'Sets the gross profit against expenses, bad debts and goods lost at cost'],
    ['Stock Reserve', 'Holds the load in branch stock, and is deducted from it in the Balance Sheet'],
    ['Branch Expenses', 'Collects rent, salaries and small costs before they are charged'],
  ],
  hints: ['Follow the goods first, then the customers, then the profit.'],
});

const LOAD_FACTS: Fact[] = [
  fact('The load in opening branch stock is credited to the Branch Account.', 'The load in opening branch stock is debited to the Branch Account.', 'Opening stock is debited at invoice price. A credit brings it down to cost.'),
  fact('The load in closing branch stock is debited to the Branch Account.', 'The load in closing branch stock is credited to the Branch Account.', 'Closing stock is credited at invoice price. A debit takes out the profit not yet earned.'),
  fact('The load in goods sent is credited to the Branch Account.', 'The load in goods sent is debited to the Branch Account.', 'The goods were debited at invoice price, which is more than they cost.'),
  fact('The load in goods returned by the branch is debited to the Branch Account.', 'The load in goods returned by the branch is credited to the Branch Account.', 'The return was credited at invoice price, which is more than the goods had cost.'),
  fact('Invoicing goods to a branch above cost does not change the profit of the business.', 'Invoicing goods to a branch above cost raises the profit of the business.', 'All loads are taken out again. Only the cost and the price paid by customers count.'),
  fact('Branch stock at invoice price is shown in the Balance Sheet less its stock reserve.', 'Branch stock at invoice price is shown in the Balance Sheet without any deduction.', 'The business may not value its own goods above what they cost.'),
  fact('If goods are invoiced at cost plus 50%, the load is one-third of the invoice price.', 'If goods are invoiced at cost plus 50%, the load is one-half of the invoice price.', 'Cost is 100 and the invoice price is 150, so the load is 50 out of 150.'),
  fact('Closing branch debtors need no reserve for the load.', 'Closing branch debtors need a reserve for the load.', 'These goods have been sold to customers, so the profit on them has been earned.'),
];
const loads = factTemplate({ id: 'A52.true-loads-in-the-branch-account', conceptId: 'c3', difficulty: 'medium', about: 'a Branch Account with goods at invoice price (debtors system)', facts: LOAD_FACTS, hints: ['Each load is entered on the side opposite to the goods it belongs to.'] });

const SYSTEM_FACTS: Fact[] = [
  fact('Branch Stock is kept at invoice price on both sides.', 'Branch Stock is debited at cost and credited at invoice price.', 'With one price on both sides, a difference means that goods are missing or in excess.'),
  fact('Cash sales of the branch are credited to Branch Stock.', 'Cash sales of the branch are credited to Branch Debtors.', 'The goods have left the stock, and no customer owes anything.'),
  fact('Goods that customers bring back to the branch are debited to Branch Stock.', 'Goods that customers bring back to the branch are debited to Branch Debtors.', 'The goods are in stock again, and the customers owe less.'),
  fact('Goods that a customer sends straight to the head office are debited to Goods Sent to Branch.', 'Goods that a customer sends straight to the head office are debited to Branch Stock.', 'The goods never came back to the branch. The head office has them again.'),
  fact('Bad debts of the branch are charged to Branch Profit and Loss.', 'Bad debts of the branch are charged to Branch Adjustment.', 'They are losses on customers and have nothing to do with the load in goods.'),
  fact('What customers pay above the invoice price is credited to Branch Adjustment.', 'What customers pay above the invoice price is debited to Branch Adjustment.', 'It is a further profit on the goods sold. The other entry is a debit to Branch Stock.'),
  fact('The balance of Branch Adjustment is the gross profit of the branch.', 'The balance of Branch Adjustment is the net profit of the branch.', 'Expenses and bad debts are still to be charged, in Branch Profit and Loss.'),
];
const statements = statementsTemplate({ id: 'A52.statements-on-the-stock-and-debtors-system', conceptId: 'c4', difficulty: 'medium', about: 'branch accounts kept by the stock and debtors system', facts: SYSTEM_FACTS, hints: ['Ask what happened to the goods, and at which price they are recorded.'] });

type Charge = 'adjust' | 'split' | 'loss' | 'none';
const losses = classifyTemplate<Charge>({
  id: 'A52.where-the-loss-goes',
  conceptId: 'c5',
  difficulty: 'medium',
  cats: {
    adjust: { label: 'All of it to Branch Adjustment', chosen: 'Charged all of it to Branch Adjustment.', means: 'This is for a loss of goods that the trade always brings, which the gross profit has to bear.' },
    split: { label: 'The load to Branch Adjustment, the cost to Branch Profit and Loss', chosen: 'Split it into load and cost.', means: 'This is for goods lost through a mishap or found short: their cost is lost, and their load was never earned.' },
    loss: { label: 'All of it to Branch Profit and Loss', chosen: 'Charged all of it to Branch Profit and Loss.', means: 'This is for expenses and for losses on customers, in which there is no load.' },
    none: { label: 'No loss: the goods go to Goods Sent to Branch', chosen: 'Treated it as goods given back.', means: 'This is for goods that the head office has again.' },
  },
  conventions: ['Goods are recorded at invoice price, and the stock and debtors system is used.', 'Normal loss is charged in full to gross profit. Nothing is insured.'],
  ask: 'How is this dealt with in the books of the head office?',
  hints: ['Are goods gone, and was it to be expected?'],
  items: [
    item('Spices at the branch lose weight by drying, within the usual limit.', 'adjust', 'split', 'It happens every year, so it is a part of the cost of what is sold.'),
    item('A few glass jars break in handling each month, as many as in other years.', 'adjust', 'split', 'The breakage is normal for this trade.'),
    item('Petrol evaporates from the tanks of the branch at the rate allowed for.', 'adjust', 'loss', 'The loss was expected, and prices allow for it.'),
    item('A fire burns a part of the branch stock.', 'split', 'adjust', 'A fire is a mishap and not a part of trade. The business loses what the goods had cost.'),
    item('Goods are stolen from the branch by night.', 'split', 'loss', 'Theft of this kind is not normal. Only the cost has been lost.'),
    item('The count at the year-end finds less stock than the account shows, and no reason is known.', 'split', 'adjust', 'An unexplained shortage is not a normal loss.'),
    item('Flood water ruins a consignment on its way to the branch.', 'split', 'loss', 'The goods stood at invoice price, but the business had paid only their cost.'),
    item('A customer of the branch is insolvent and pays nothing.', 'loss', 'split', 'The goods were sold and the profit was counted. Now the debt has to be written off.'),
    item('Customers of the branch are allowed a discount for paying early.', 'loss', 'adjust', 'It is a cost of getting the money sooner and has nothing to do with stock.'),
    item('The broken window of the branch shop is replaced.', 'loss', 'split', 'It is an expense of the shop. No goods for sale are gone.'),
    item('The branch sends slow-moving goods back to the head office.', 'none', 'split', 'The goods have only changed their place.'),
    item('A customer of the branch sends unsuitable goods straight to the head office.', 'none', 'loss', 'The sale is undone, and the head office has the goods.'),
    item('The head office calls back goods from the branch for another shop.', 'none', 'split', 'Nothing has been lost. The branch gives up the goods at invoice price.'),
  ],
});

const WHOLESALE_FACTS: Fact[] = [
  fact('The Trading Account of the head office shows a profit on goods sent to the branch.', 'The Trading Account of the head office shows no profit on goods sent to the branch.', 'The goods are credited there at the wholesale price, which is above cost.'),
  fact('The gross profit of the branch is its sales less the wholesale price of what it sold.', 'The gross profit of the branch is its sales less what the head office had paid for the goods.', 'The branch is charged the wholesale price, as a dealer would be.'),
  fact('Unsold branch stock at the wholesale price needs a stock reserve.', 'Unsold branch stock at the wholesale price needs no stock reserve.', 'The goods still belong to the same business, which has sold them to no one.'),
  fact('The reserve for closing branch stock is charged in the head office’s column.', 'The reserve for closing branch stock is charged in the branch’s column.', 'The head office took the profit on these goods when it sent them.'),
  fact('The total profit is the same as if the goods had been sent at cost.', 'The total profit is higher than if the goods had been sent at cost.', 'What the head office gains is a cost of the branch, and the reserve deals with goods unsold.'),
  fact('The reserve on last year’s branch stock is credited to profit this year.', 'The reserve on last year’s branch stock is debited to profit this year.', 'Those goods have now been sold, so the profit held back has been earned.'),
  fact('The branch adds to profit only what customers pay above the wholesale price.', 'The branch adds to profit all that customers pay above cost.', 'The first part of the profit could have been earned by selling to dealers.'),
  fact('Branch stock at the wholesale price is reduced to cost in the Balance Sheet.', 'Branch stock is shown at the wholesale price in the Balance Sheet.', 'The stock reserve is deducted from it.'),
];
const wholesale = factTemplate({ id: 'A52.true-goods-at-wholesale-price', conceptId: 'c7', difficulty: 'complex', about: 'a head office that charges its branch the price dealers pay, with final accounts for both places', facts: WHOLESALE_FACTS, hints: ['Whose profit is it, and has a customer paid for it?'] });

const FINAL_FACTS: Fact[] = [
  fact('A Branch Trading Account at cost takes the opening stock at cost.', 'A Branch Trading Account at cost takes the opening stock at invoice price.', 'If every figure for goods is cut down to cost, no reserve is needed.'),
  fact('Depreciation of branch furniture is charged in the Branch Profit and Loss Account.', 'Depreciation of branch furniture is left out of the Branch Profit and Loss Account.', 'The furniture is used to earn the profit of the branch.'),
  fact('The net profit of the branch is debited to the Branch Account.', 'The net profit of the branch is credited to the Branch Account.', 'The profit belongs to the head office, so the branch has more to answer for.'),
  fact('After the profit has been entered, the Branch Account shows the net assets at the branch.', 'After the profit has been entered, the Branch Account has no balance.', 'Opening assets, supplies and profit, less what was sent back, leave what is still there.'),
  fact('Branch salaries unpaid at the year-end are charged in this year’s Branch Profit and Loss Account.', 'Branch salaries unpaid at the year-end are charged when they are paid next year.', 'The work was done this year.'),
  fact('Stock burnt at the branch is credited to the Branch Trading Account at cost.', 'Stock burnt at the branch is not entered in the Branch Trading Account.', 'With this entry the gross profit shows the result of normal trade, and the loss is charged further down.'),
  fact('Under the imprest system the branch is sent just what it spent from petty cash.', 'Under the imprest system the branch is sent the same sum every month, whatever it spent.', 'The aim is to bring the balance back to a fixed sum.'),
  fact('If the imprest is made good on the last day, closing petty cash equals the fixed sum.', 'If the imprest is made good on the last day, closing petty cash is nil.', 'What was spent has just been replaced.'),
];
const finals = statementsTemplate({ id: 'A52.statements-final-accounts-and-imprest', conceptId: 'c6', difficulty: 'complex', about: 'a branch under the final accounts system, with goods at cost and petty cash on imprest', facts: FINAL_FACTS, hints: ['There are two accounts: one finds the profit, and one shows what the branch has to answer for.'] });

const DEBTORS_FACTS: Fact[] = [
  fact('Under the debtors system, depreciation of branch furniture is not entered as such in the Branch Account.', 'Under the debtors system, depreciation of branch furniture is credited to the Branch Account.', 'The furniture is carried down at its lower value, and that brings in the loss.'),
  fact('Under the debtors system, bad debts of the branch are not entered in the Branch Account.', 'Under the debtors system, bad debts of the branch are debited to the Branch Account.', 'The closing debtors are already smaller by them. An entry would count the loss twice.'),
  fact('Under the debtors system, petty expenses paid by the branch are not entered in the Branch Account.', 'Under the debtors system, petty expenses paid by the branch are credited to the Branch Account.', 'The closing petty cash is already smaller by them.'),
  fact('Rent of the branch paid by the head office is debited to the Branch Account.', 'Rent of the branch paid by the head office is left out of the Branch Account.', 'The head office has spent money for the branch.'),
  fact('Under the debtors system, salaries that the branch owes at the year-end are debited to the Branch Account.', 'Under the debtors system, salaries that the branch owes at the year-end are credited to the Branch Account.', 'A liability carried down makes the net assets, and so the profit, smaller.'),
  fact('Goods sent to the branch are debited to the Branch Account.', 'Goods sent to the branch are credited to the Branch Account.', 'The branch has received them.'),
  fact('Under the debtors system, credit sales of the branch are not entered in the Branch Account.', 'Under the debtors system, credit sales of the branch are credited to the Branch Account.', 'They show themselves in the cash collected and in the debtors that remain.'),
  fact('Under the debtors system, the branch has made a profit if the credit side of the Branch Account is the larger.', 'Under the debtors system, the branch has made a loss if the credit side of the Branch Account is the larger.', 'What the branch sent and still has is then worth more than what it had and received.'),
];

export const wordTemplates: Template[] = [kinds, systems, sides, accounts, loads, statements, losses, wholesale, finals].map(twoMarks);
export const tfTemplates: Template[] = [tfTemplate({ id: 'A52.tf-debtors-system', conceptId: 'c2', difficulty: 'easy', facts: DEBTORS_FACTS, hints: ['Has anything passed between the head office and the branch?'] })].map(twoMarks);
