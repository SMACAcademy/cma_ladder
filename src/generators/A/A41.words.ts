/**
 * A41 word templates: the order of work (c1), where a missing figure is found (c1, c2), cash and bank (c4),
 * rates of gross profit (c5) and completing the accounts (c7). Every bank is our own.
 */
import type { Template } from '../api';
import { classifyTemplate, fact, factTemplate, item, matchTemplate, statementsTemplate, tfTemplate, type Fact } from '../C/costing.shared';
import { twoMarks } from './A38.shared';

// ---------------------------------------------------------------- c1

const ORDER_FACTS: Fact[] = [
  fact('The opening capital is found first, from a statement of affairs on the first day.', 'The opening capital is found last, as the difference in the closing balance sheet.', 'The closing balance sheet is needed as a check. It cannot check a figure that was made to fit.'),
  fact('Money received from customers is not the same as credit sales.', 'Money received from customers is the credit sales of the year.', 'Balances at both ends, discount, returns, bad debts and bills lie between the two.'),
  fact('Each missing figure is found as the balancing figure of the account in which it stands.', 'Each missing figure is estimated from the figure of the year before.', 'When all other entries of an account are known, the last one follows from them.'),
  fact('An account with two unknown figures gives neither of them until one is found elsewhere.', 'An account with two unknown figures gives both of them at once.', 'One balance is one equation. Another account or a ratio has to supply the second figure.'),
  fact('Cash paid into the bank is entered in the cash account and in the bank account.', 'Cash paid into the bank is entered in the bank account only.', 'The money leaves the till and reaches the bank, so both balances change.'),
  fact('Final accounts built from incomplete records show the sales, the expenses and the profit.', 'Final accounts built from incomplete records show the profit, but not the sales.', 'The missing figures are found one by one, so a full Trading Account can be drawn up.'),
  fact('Goods taken home by the owner reduce the purchases that go into the Trading Account.', 'Goods taken home by the owner are left out, as no money was paid for them.', 'They were bought but not for sale. At cost, they are drawings.'),
];

const trueOrder = factTemplate({
  id: 'A41.true-order-of-work', conceptId: 'c1', difficulty: 'easy', about: 'building final accounts from incomplete records', facts: ORDER_FACTS,
  hints: ['Ask which figure has to be known before the next one can be found.'],
});

const tfOrder = tfTemplate({ id: 'A41.tf-order-of-work', conceptId: 'c1', difficulty: 'easy', facts: ORDER_FACTS, hints: ['Think of one account at a time, and count its unknown figures.'] });

// ---------------------------------------------------------------- c2, c3: which account

const whichAccount = classifyTemplate<'debtors' | 'creditors' | 'cash' | 'bills'>({
  id: 'A41.account-that-gives-the-figure',
  conceptId: 'c1',
  difficulty: 'easy',
  cats: {
    debtors: { label: 'Total Debtors Account', means: 'This account joins credit sales with what customers paid, returned or still owe.' },
    creditors: { label: 'Total Creditors Account', means: 'This account joins credit purchases with what suppliers were paid, or are still owed.' },
    cash: { label: 'Cash Account', means: 'This account joins the balances of the till with the money that went in and out of it.' },
    bills: { label: 'Bills Receivable Account', means: 'This account joins the bills accepted by customers with those collected or still in hand.' },
  },
  ask: 'In which account does this figure come out as the balancing figure?',
  conventions: ['All other entries of the account are known.'],
  hints: ['In which account does the figure stand beside figures that are known?'],
  items: [
    item('Credit sales, when opening and closing debtors and the collections are known.', 'debtors', 'cash', 'Credit sales are what customers were charged.'),
    item('Closing debtors, when credit sales, returns and collections are known.', 'debtors', 'bills', 'What was charged and not settled is still due.'),
    item('Bad debts, when credit sales, collections and the balances of customers are known.', 'debtors', 'cash', 'No money moves when a debt is written off, so only the customers’ account can show it.'),
    item('Credit purchases, when payments to suppliers and both balances are known.', 'creditors', 'cash', 'Purchases are what suppliers charged.'),
    item('Discount received, when purchases, payments and the suppliers’ balances are known.', 'creditors', 'debtors', 'The discount settles a part of what suppliers were owed.'),
    item('Goods sent back to suppliers, when purchases, payments and the balances are known.', 'creditors', 'debtors', 'A return reduces what suppliers are owed.'),
    item('Cash sales, when the money banked, the expenses paid from the till and its balances are known.', 'cash', 'debtors', 'The till received the money of these sales, and all its other uses are known.'),
    item('Money taken by the owner from the till, when everything else in the till is known.', 'cash', 'creditors', 'What has left the till without any other reason went to the owner.'),
    item('Money stolen by a cashier, when cash sales and all payments out of the till are known.', 'cash', 'debtors', 'The till should contain more than it does.'),
    item('Bills accepted by customers, when bills collected and bills in hand at both ends are known.', 'bills', 'debtors', 'Bills collected and bills in hand must have been accepted at some time.'),
    item('Bills that customers dishonoured, when bills accepted, collected and in hand are known.', 'bills', 'debtors', 'A bill that was neither collected nor kept has gone back to the customer’s account.'),
  ],
});

const SIDES = classifyTemplate<'dr' | 'cr' | 'both' | 'none'>({
  id: 'A41.side-of-the-total-debtors-account',
  conceptId: 'c2',
  difficulty: 'medium',
  cats: {
    dr: { label: 'On the debit side', means: 'This is for what makes customers owe more.' },
    cr: { label: 'On the credit side', means: 'This is for what makes customers owe less.' },
    both: { label: 'On both sides', means: 'This is for a debt that was settled and came back within the year.' },
    none: { label: 'Not in this account', means: 'This is for items that do not change what customers owe.' },
  },
  ask: 'Where does this stand in the Total Debtors Account of the year?',
  hints: ['Does the customer owe more, owe less, or is no debt of a customer touched?'],
  items: [
    item('Goods sold on credit.', 'dr', 'cr', 'The customers have to pay for them.'),
    item('A bill accepted by a customer last year is dishonoured this year.', 'dr', 'none', 'The debt comes back to the customer’s account.'),
    item('Interest charged to a customer who pays late.', 'dr', 'none', 'It is added to what the customer owes.'),
    item('Discount given to customers who pay early.', 'cr', 'none', 'It settles a part of the debt without money.'),
    item('Goods sent back by customers who had bought on credit.', 'cr', 'dr', 'Nothing is owed any more for these goods.'),
    item('Bills accepted by customers and still in hand at the end of the year.', 'cr', 'none', 'The debt has become a bill, which is another asset.'),
    item('A debt set off against what the same person is owed as a supplier.', 'cr', 'none', 'The debt is settled without money. The supplier’s account takes the other entry.'),
    item('A customer’s cheque, received in May and returned unpaid by the bank in June.', 'both', 'cr', 'The cheque settled the debt in May, and the debt came back in June.'),
    item('A bill accepted in July and dishonoured in October.', 'both', 'dr', 'The bill took the debt out of the account, and the dishonour put it back.'),
    item('Cash sales.', 'none', 'dr', 'The goods are paid for at once, so no debt arises.'),
    item('A provision for doubtful debts.', 'none', 'cr', 'A provision has an account of its own. The customers owe as much as before.'),
    item('Money received for a debt that was written off two years ago.', 'none', 'cr', 'The debt is no longer in the account. The money is an income.'),
  ],
  conventions: ['Money received for a debt written off earlier is credited to an income account.'],
});

// ---------------------------------------------------------------- c4

const CASH_FACTS: Fact[] = [
  fact('Cash sales that were spent on goods before they reached the bank are still sales of the year.', 'Cash sales that were spent on goods before they reached the bank are left out of the sales.', 'The goods were sold. Using the money at once does not undo the sale.'),
  fact('The bank statement does not show wages that were paid out of the till.', 'The bank statement shows wages that were paid out of the till as a payment.', 'That money never passed through the bank, so it has to be found elsewhere.'),
  fact('Cash stolen from the till is a loss of the business and is charged to profit.', 'Cash stolen from the till by an employee is added to the drawings of the owner.', 'The owner did not take it. What an insurer or the thief makes good reduces the loss.'),
  fact('Collections that were spent before they were banked are entered in the Total Debtors Account in full.', 'Collections that were spent before they were banked are entered in the Total Debtors Account at the amount banked.', 'The customers paid the whole amount, whatever was done with it afterwards.'),
  fact('Money drawn from the bank to fill the till is not an expense.', 'Money drawn from the bank to fill the till is an expense of the shop.', 'It is a transfer from one place to another. It becomes an expense when it is spent on one.'),
  fact('A cheque issued in March and paid by the bank in April reduces the bank balance of 31 March in the books.', 'A cheque issued in March and paid by the bank in April reduces the bank balance of the books in April only.', 'The books follow the date of the cheque. The bank statement has to be adjusted for it.'),
  fact('When both cash sales and drawings are missing, the cash account alone cannot give either of them.', 'When both cash sales and drawings are missing, the cash account alone gives both of them.', 'One balance gives one unknown figure. A rate of gross profit or another account must give the other.'),
];

const threeCash = statementsTemplate({
  id: 'A41.three-statements-cash', conceptId: 'c4', difficulty: 'complex', about: 'cash and bank in incomplete records', facts: CASH_FACTS,
  hints: ['Follow the money: from whom, through which place, to whom?'],
});

// ---------------------------------------------------------------- c5

const matchMargins = matchTemplate({
  id: 'A41.match-rates-on-cost-and-on-sales',
  conceptId: 'c5',
  difficulty: 'medium',
  intro: 'Match each rate of gross profit on cost with the same profit as a rate on sales.',
  heads: ['On cost', 'On sales'],
  pairs: [
    ['25%', '20%'],
    ['33⅓%', '25%'],
    ['50%', '33⅓%'],
    ['66⅔%', '40%'],
    ['100%', '50%'],
    ['20%', '16⅔%'],
    ['11⅑%', '10%'],
    ['42⁶⁄₇%', '30%'],
  ],
  hints: ['Take a cost of 100. Add the profit, and divide the profit by the selling price.'],
});

// ---------------------------------------------------------------- c7

const FINISH_FACTS: Fact[] = [
  fact('A closing balance sheet that agrees shows that every missing figure was entered twice.', 'A closing balance sheet that agrees shows that every estimate, such as the rate of gross profit, was right.', 'Agreement tests the double entry. A wrong estimate enters both sides alike.'),
  fact('Discount received is found in the Total Creditors Account and is credited to the Profit and Loss Account.', 'Discount received is found in the Total Creditors Account and is deducted from purchases there.', 'It is a gain on paying early, and not a lower price of the goods.'),
  fact('Goods lost in a fire are taken out of the cost of sales before the rate of gross profit is used.', 'Goods lost in a fire are left in the cost of sales when the rate of gross profit is used.', 'The rate belongs to goods that were sold. Lost goods brought in no sales.'),
  fact('Goods taken home are deducted from the goods available before the cost of sales is turned into sales.', 'Goods taken home are turned into sales at the usual rate of gross profit.', 'They left at cost and were never sold.'),
  fact('A debt written off is found in the Total Debtors Account and is charged to the Profit and Loss Account.', 'A debt written off is found in the Total Debtors Account and is deducted from the credit sales.', 'The sale was made. What was lost later is an expense.'),
  fact('If the difference in the closing balance sheet equals the goods taken home, one of their two entries is missing.', 'If the difference in the closing balance sheet equals the goods taken home, both of their entries are missing.', 'With both entries missing, the two sides would still agree.'),
];

const trueFinish = factTemplate({
  id: 'A41.true-completing-the-accounts', conceptId: 'c7', difficulty: 'medium', about: 'completing the final accounts', facts: FINISH_FACTS,
  hints: ['Each figure that you find has two places in the final accounts.'],
});

export const wordTemplates: Template[] = [trueOrder, tfOrder, whichAccount, SIDES, threeCash, matchMargins, trueFinish].map((t) => twoMarks(t as Template));
