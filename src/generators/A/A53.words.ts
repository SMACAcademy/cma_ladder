/** A53 word templates: the two current accounts, entries in both sets of books, transit, incorporation, combined accounts, foreign branches. */
import type { Template } from '../api';
import { classifyTemplate, err, fact, factTemplate, item, matchTemplate, sceneTemplate, statementsTemplate, tfTemplate, type Fact, type Scene } from '../C/costing.shared';
import { twoMarks } from './A52.shared';

const BASICS: Fact[] = [
  fact('An independent branch keeps a full set of books and draws up its own trial balance.', 'An independent branch leaves its full set of books to the head office.', 'It buys, sells and pays by itself, so it needs its own ledger.'),
  fact('An independent branch has a Head Office Account in its books in place of a Capital Account.', 'An independent branch has a Capital Account of its own in place of a Head Office Account.', 'What stands against its net assets is owed to the head office, which owns them.'),
  fact('Goods sent by the head office are debited to the Branch Account in the head office’s books.', 'Goods sent by the head office are credited to the Branch Account in the head office’s books.', 'The branch has received them and has to answer for them.'),
  fact('Goods received from the head office are credited to the Head Office Account in the branch’s books.', 'Goods received from the head office are debited to the Head Office Account in the branch’s books.', 'The head office has given them, so the branch owes more to it.'),
  fact('When both sets of books are complete, the Branch Account and the Head Office Account have equal and opposite balances.', 'When both sets of books are complete, the Branch Account and the Head Office Account are both debit balances.', 'They record the same dealings from two sides.'),
  fact('The two current accounts do not appear in the combined Balance Sheet.', 'The two current accounts appear as an asset and a liability in the combined Balance Sheet.', 'A business cannot owe money to itself, so they cancel out.'),
  fact('An independent branch may buy goods from outside suppliers as well as from the head office.', 'An independent branch may buy goods from its head office only.', 'It has creditors of its own and records them in its own books.'),
  fact('Sales of an independent branch to its customers are first recorded in the branch’s books alone.', 'Sales of an independent branch to its customers are recorded at once in both sets of books.', 'The head office learns of them from the trial balance of the branch.'),
];
const basics = factTemplate({ id: 'A53.true-independent-branch', conceptId: 'c1', difficulty: 'easy', about: 'an independent branch and its head office', facts: BASICS, hints: ['Each side keeps an account of the other.'] });

type Entry = 'credit' | 'debit' | 'own' | 'none';
const entries = classifyTemplate<Entry>({
  id: 'A53.head-office-account-in-branch-books',
  conceptId: 'c2',
  difficulty: 'easy',
  cats: {
    credit: { label: 'Credit the Head Office Account', means: 'The Head Office Account is credited when the branch has received something from the head office, or on its account.' },
    debit: { label: 'Debit the Head Office Account', means: 'The Head Office Account is debited when the branch has given something to the head office, or spent on its account.' },
    own: { label: 'Enter it in the branch’s books, but not in the Head Office Account', means: 'This is for dealings of the branch with outsiders for itself.' },
    none: { label: 'Make no entry in the branch’s books', means: 'This is for dealings that concern the head office alone.' },
  },
  conventions: ['The accounts of branch fixed assets are kept in the books of the head office.'],
  ask: 'An independent branch has its own ledger. What does the branch do in its own books?',
  hints: ['Who gave, and who received? Is the other party the head office?'],
  items: [
    item('Goods arrive at the branch from the head office.', 'credit', 'debit', 'The branch has received goods and owes more to the head office.'),
    item('The head office tells the branch the depreciation of the branch machinery for the year.', 'credit', 'none', 'The branch bears the expense, while the asset is written down in the other books. So the branch owes more.'),
    item('The head office pays a supplier of the branch.', 'credit', 'own', 'A debt of the branch is gone, and the head office has paid it.'),
    item('The head office charges the branch with a share of its office costs.', 'credit', 'own', 'The branch has had the use of these services.'),
    item('A bank transfer from the head office reaches the branch.', 'credit', 'debit', 'The branch has received money.'),
    item('The branch sends a part of its takings to the head office.', 'debit', 'credit', 'The branch has given money, so it owes less.'),
    item('A customer of the branch pays the head office, which informs the branch.', 'debit', 'credit', 'The head office has received money that was due to the branch.'),
    item('The branch pays for a delivery van that will stand in the head office’s books.', 'debit', 'own', 'The asset belongs in the other set of books, so the branch has paid on that account.'),
    item('The branch returns damaged goods to the head office.', 'debit', 'own', 'The branch has given up goods, so it owes less.'),
    item('The branch pays the salaries of its own staff.', 'own', 'debit', 'It is an expense of the branch, paid from its own bank account.'),
    item('The branch sells goods on credit to a customer in its town.', 'own', 'debit', 'The customer owes the branch. The head office has not yet taken part.'),
    item('The branch buys goods from a local wholesaler.', 'own', 'credit', 'The wholesaler becomes a creditor of the branch.'),
    item('The head office pays for repairs to its own building.', 'none', 'credit', 'The branch has neither given nor received anything.'),
    item('The head office sells goods to one of its own customers.', 'none', 'debit', 'The dealing does not concern the branch.'),
    item('The head office raises a loan from its bank and keeps the money.', 'none', 'credit', 'No money has come to the branch.'),
  ],
});

const J = (dr: string, cr: string) => `Debit ${dr}; credit ${cr}`;
const ENTRY_SCENES: Scene[] = [
  {
    stem: 'A branch buys a cooling plant for ₹ 80,000 and pays by cheque. The accounts of branch assets are kept by the head office. What is the entry in the books of the branch?',
    correct: J('Head Office', 'Bank'),
    wrong: [
      err(J('Cooling Plant', 'Bank'), 'Opened an asset account in the branch’s books.', 'The asset is to stand in the other set of books. There the entry is a debit to Branch Cooling Plant and a credit to the Branch Account.', true),
      err(J('Cooling Plant', 'Head Office'), 'Entered it as an asset sent by the head office.', 'The branch paid for it, so its bank balance has to fall.'),
      err(J('Bank', 'Head Office'), 'Turned the entry round.', 'This is the entry for money received from the head office.'),
    ],
    why: 'The branch has paid on account of the head office, which takes the plant into its own books.',
  },
  {
    stem: 'The accounts of branch assets are kept by the head office. Depreciation of the branch furniture for the year is ₹ 12,000. What is the entry in the books of the head office?',
    correct: J('Branch Account', 'Branch Furniture'),
    wrong: [
      err(J('Depreciation', 'Branch Furniture'), 'Charged the head office with the depreciation.', 'The branch uses the furniture, so it bears the expense in its own books.', true),
      err(J('Branch Furniture', 'Branch Account'), 'Turned the entry round.', 'That would raise the value of the furniture.'),
      err(J('Depreciation', 'Branch Account'), 'Lowered the sum due from the branch.', 'The expense is passed on to the branch, which then owes more.'),
    ],
    why: 'The asset falls in the books in which it stands, and the expense is passed on to the branch.',
  },
  {
    stem: 'The accounts of branch assets are kept by the head office. Depreciation of the branch furniture for the year is ₹ 12,000. What is the entry in the books of the branch?',
    correct: J('Depreciation', 'Head Office'),
    wrong: [
      err(J('Depreciation', 'Furniture'), 'Wrote down an asset that is not in these books.', 'The branch has no account for the furniture.', true),
      err(J('Head Office', 'Depreciation'), 'Turned the entry round.', 'The branch bears an expense and owes more.'),
      err('No entry, as the head office deals with it', 'Left the expense out of the branch’s books.', 'The profit of the branch would then be too high.'),
    ],
    why: 'The branch has used an asset that the head office supplies, so it takes the expense and owes the head office more.',
  },
  {
    stem: 'A customer of the branch pays ₹ 25,000 straight to the head office. What is the entry in the books of the branch?',
    correct: J('Head Office', 'Branch Debtors'),
    wrong: [
      err(J('Bank', 'Branch Debtors'), 'Entered the money as received by the branch.', 'The money is in the bank account of the head office.', true),
      err(J('Branch Debtors', 'Head Office'), 'Turned the entry round.', 'The customer now owes less, and not more.'),
      err('No entry, as the branch received nothing', 'Left the debt standing.', 'The customer has paid and is free of the debt.'),
    ],
    why: 'The head office has collected a debt of the branch, so the branch owes it less.',
  },
  {
    stem: 'The head office pays ₹ 40,000 to a supplier from whom the branch had bought goods. What is the entry in the books of the branch?',
    correct: J('Creditors', 'Head Office'),
    wrong: [
      err(J('Creditors', 'Bank'), 'Entered the payment as made by the branch.', 'The bank balance of the branch has not changed.', true),
      err(J('Purchases', 'Head Office'), 'Recorded the purchase a second time.', 'The goods were entered when they were bought. Now the debt is paid.'),
      err(J('Head Office', 'Creditors'), 'Turned the entry round.', 'The debt to the supplier has gone, and has not grown.'),
    ],
    why: 'One debt takes the place of another: the branch no longer owes the supplier, but owes the head office.',
  },
  {
    stem: 'The head office charges its branch ₹ 30,000 for management services of the year. What is the entry in the books of the head office?',
    correct: J('Branch Account', 'Service Charges'),
    wrong: [
      err(J('Service Charges', 'Branch Account'), 'Turned the entry round.', 'This would make the charge an expense of the head office.', true),
      err(J('Bank', 'Service Charges'), 'Entered the charge as money received.', 'Nothing has been paid. The branch owes the sum in current account.'),
      err('No entry, as no money has passed', 'Waited for a payment.', 'A current account records charges too, so that the branch bears its share of the year.'),
    ],
    why: 'The branch owes more, and the head office recovers a part of its costs.',
  },
  {
    stem: 'On 31 March a cheque of ₹ 18,000 sent by the branch has not reached the head office. The branch entered it when it was sent. The head office is to adjust its own books. What is the entry?',
    correct: J('Cash in Transit', 'Branch Account'),
    wrong: [
      err(J('Bank', 'Branch Account'), 'Entered the money as received.', 'It is still on its way on the last day of the year.', true),
      err(J('Branch Account', 'Cash in Transit'), 'Turned the entry round.', 'The branch has sent the money, so it owes less.'),
      err(J('Cash in Transit', 'Bank'), 'Took the money from the head office’s own bank account.', 'The branch sent it. The bank balance of the head office has not changed.'),
    ],
    why: 'The money belongs to the business, is with neither side, and has already left the branch.',
  },
  {
    stem: 'The branch collects ₹ 22,000 from a customer of the head office. What is the entry in the books of the head office?',
    correct: J('Branch Account', 'Debtors'),
    wrong: [
      err(J('Bank', 'Debtors'), 'Entered the money as received by the head office.', 'The branch has the money and has to answer for it.', true),
      err(J('Debtors', 'Branch Account'), 'Turned the entry round.', 'The customer has paid, so the debt falls.'),
      err(J('Branch Account', 'Sales'), 'Recorded the sale again.', 'The sale was entered when the goods were sold. Now the debt is paid.'),
    ],
    why: 'One claim takes the place of another: the customer is free, and the branch owes the money.',
  },
  {
    stem: 'The branch bought office chairs for ₹ 36,000 and debited the Head Office Account. The accounts of branch assets are kept by the head office. What is the entry in the books of the head office?',
    correct: J('Branch Office Furniture', 'Branch Account'),
    wrong: [
      err(J('Branch Office Furniture', 'Bank'), 'Entered the payment as made by the head office.', 'The branch paid, so the sum is credited to the branch.', true),
      err(J('Branch Account', 'Branch Office Furniture'), 'Turned the entry round.', 'The asset is new and has to come into these books.'),
      err('No entry, as the branch has recorded the purchase', 'Left the chairs out of both sets of books.', 'The branch has only debited the Head Office Account. The asset itself has to be entered here.'),
    ],
    why: 'The chairs come into the books that hold the branch assets, and the branch is credited for having paid.',
  },
];
const scenes = sceneTemplate({ id: 'A53.entry-in-one-set-of-books', conceptId: 'c2', difficulty: 'medium', scenes: ENTRY_SCENES, hints: ['First settle whose books are asked for. Then ask what has changed there.'] });

type Cause = 'goods' | 'cash' | 'branch' | 'office';
const causes = classifyTemplate<Cause>({
  id: 'A53.why-the-accounts-differ',
  conceptId: 'c3',
  difficulty: 'easy',
  cats: {
    goods: { label: 'Goods in transit', means: 'Goods are in transit if one side has sent them and the other has not received them by the last day.' },
    cash: { label: 'Cash in transit', means: 'Cash is in transit if one side has sent money and the other has not received it by the last day.' },
    branch: { label: 'An entry still to be made by the branch', means: 'This is for something that has happened and that only the head office has recorded.' },
    office: { label: 'An entry still to be made by the head office', means: 'This is for something that has happened and that only the branch has recorded.' },
  },
  ask: 'On 31 March the Branch Account and the Head Office Account do not agree. What is the cause?',
  hints: ['Is something on the road, or has one side not heard of it?'],
  items: [
    item('The head office sent goods on 29 March. They reach the branch on 3 April.', 'goods', 'branch', 'The goods are on the road on the last day.'),
    item('The branch returned goods on 30 March. The head office gets them on 2 April.', 'goods', 'office', 'Goods sent back may be on the road as well.'),
    item('A lorry with goods for the branch was still on its way at the year-end.', 'goods', 'cash', 'The sender has recorded goods that nobody has received yet.'),
    item('The branch posted a cheque on 30 March. It is delivered on 4 April.', 'cash', 'office', 'The money has left the branch and has not arrived.'),
    item('The head office sent a bank draft on 31 March, which the branch gets in April.', 'cash', 'branch', 'Money may be on its way to the branch as well.'),
    item('Takings sent by the branch on the last day are credited by the head office’s bank two days later.', 'cash', 'goods', 'The takings are between the two bank accounts on the last day.'),
    item('The head office paid the insurance of the branch in February and has not told the branch.', 'branch', 'cash', 'The payment is complete, and the branch has yet to record its expense.'),
    item('The head office charged the branch with a share of its costs. The branch has not recorded it.', 'branch', 'goods', 'Nothing is on the road here. A charge has been left out.'),
    item('A customer of the branch paid the head office in January. The branch has not been informed.', 'branch', 'cash', 'The money arrived in January, so none is in transit.'),
    item('The branch paid a creditor of the head office in March, and the news has not arrived.', 'office', 'cash', 'The creditor has been paid. The head office has yet to record it.'),
    item('A customer of the head office paid the branch. The head office has not recorded this.', 'office', 'branch', 'The branch has credited the head office, but there is no entry on the other side.'),
    item('The branch bought a machine that is to stand in the head office’s books. The head office has made no entry.', 'office', 'goods', 'The branch has debited the head office. The asset and the credit are missing in the other books.'),
  ],
});

const INTER: Fact[] = [
  fact('Dealings between two branches are passed through the head office.', 'Two branches keep current accounts with each other and leave out the head office.', 'Each branch then needs only one account for the rest of the business.'),
  fact('A branch that sends goods to another branch debits the Head Office Account.', 'A branch that sends goods to another branch debits the account of that branch.', 'In its books the goods have gone to the head office, which charges the other branch.'),
  fact('A branch that receives goods from another branch credits the Head Office Account.', 'A branch that receives goods from another branch credits the account of that branch.', 'The branch owes the head office for all it receives from within the business.'),
  fact('For goods sent from one branch to another, the head office debits the branch that receives them.', 'For goods sent from one branch to another, the head office debits the branch that sends them.', 'The receiver has more to answer for, and the sender less.'),
  fact('Goods sent from one branch to another do not change the total due to the head office from all branches.', 'Goods sent from one branch to another raise the total due to the head office from all branches.', 'One branch is debited and the other is credited with the same amount.'),
  fact('One monthly entry by the head office for all dealings between branches has equal debits and credits.', 'One monthly entry by the head office for all dealings between branches leaves a profit or a loss.', 'What one branch has given, another has received.'),
  fact('If branch P collects money from a customer of branch Q, the head office debits P and credits Q.', 'If branch P collects money from a customer of branch Q, the head office debits Q and credits P.', 'P has the money, and Q has given up its claim on the customer.'),
  fact('Extra freight on goods sent to the wrong branch by an error of the head office is not a cost of the branch.', 'Extra freight on goods sent to the wrong branch by an error of the head office is a cost of that branch.', 'The branch should bear only what the goods would have cost it by the direct road.'),
];
const inter = factTemplate({ id: 'A53.true-dealings-between-branches', conceptId: 'c4', difficulty: 'easy', about: 'dealings between the independent branches of one business', facts: INTER, hints: ['Who has received, and who has given? Then put the head office in the middle.'] });

const INCORPORATE: Fact[] = [
  fact('Branch assets are incorporated by debiting them and crediting the Branch Account.', 'Branch assets are incorporated by crediting them and debiting the Branch Account.', 'The head office takes them into its own books, and the branch no longer has to answer for them.'),
  fact('Branch liabilities are incorporated by debiting the Branch Account and crediting the liabilities.', 'Branch liabilities are incorporated by crediting the Branch Account and debiting the liabilities.', 'The head office takes over the duty to pay them.'),
  fact('Sales of the branch are incorporated by a debit to the Branch Account and a credit to Branch Trading.', 'Sales of the branch are incorporated by a credit to the Branch Account and a debit to Branch Trading.', 'Sales are income, so Branch Trading is credited.'),
  fact('Under the full method, the Branch Account has no balance after all items have been incorporated.', 'Under the full method, the Branch Account shows the net assets of the branch after all items have been incorporated.', 'Revenue items, assets and liabilities have all been passed through it.'),
  fact('Under the short method, only the net profit or loss of the branch is passed through the Branch Account.', 'Under the short method, only the assets and liabilities of the branch are passed through the Branch Account.', 'The balance left is then equal to the net assets of the branch.'),
  fact('Transit items are adjusted before the trial balance of the branch is incorporated.', 'Transit items are adjusted after the trial balance of the branch is incorporated.', 'Otherwise the Branch Account cannot close, as the two sides start from different balances.'),
  fact('A net loss of the branch is credited to the Branch Account under the short method.', 'A net loss of the branch is debited to the Branch Account under the short method.', 'The branch has less to answer for.'),
  fact('When a branch closes its books by the full method, its assets are transferred to the debit of the Head Office Account.', 'When a branch closes its books by the full method, its assets are transferred to the credit of the Head Office Account.', 'Asset accounts are closed by a credit, so the other side is a debit.'),
];
const incorporate = statementsTemplate({ id: 'A53.statements-on-incorporation', conceptId: 'c5', difficulty: 'medium', about: 'taking the trial balance of an independent branch into the head office’s books', facts: INCORPORATE, hints: ['Treat the Branch Account as the other half of each entry.'] });

const matching = matchTemplate({
  id: 'A53.match-item-and-entry',
  conceptId: 'c5',
  difficulty: 'easy',
  intro: 'A head office takes the trial balance of its branch into its own books by the full method. Match each item with the entry.',
  heads: ['Item', 'Entry'],
  pairs: [
    ['Purchases of the branch', 'Debit Branch Trading; credit Branch Account'],
    ['Sales of the branch', 'Debit Branch Account; credit Branch Trading'],
    ['Salaries of the branch', 'Debit Branch Profit and Loss; credit Branch Account'],
    ['Discount received by the branch', 'Debit Branch Account; credit Branch Profit and Loss'],
    ['Debtors of the branch', 'Debit Branch Debtors; credit Branch Account'],
    ['Creditors of the branch', 'Debit Branch Account; credit Branch Creditors'],
    ['Net profit of the branch', 'Debit Branch Profit and Loss; credit General Profit and Loss'],
  ],
  hints: ['Which account would this item go to in the final accounts of any trader? The Branch Account takes the other side.'],
});

const COMBINED: Fact[] = [
  fact('Goods in transit at invoice price need a stock reserve like goods at the branch.', 'Goods in transit at invoice price need no stock reserve until they arrive.', 'No customer has paid the load, wherever the goods are.'),
  fact('In columnar accounts, goods sent are credited to the head office’s Trading Account at invoice price.', 'In columnar accounts, goods sent are credited to the head office’s Trading Account at cost.', 'The branch is debited with the same price. A reserve then deals with what is unsold.'),
  fact('The stock reserve is deducted from stock in the combined Balance Sheet.', 'The stock reserve is shown with the capital in the combined Balance Sheet.', 'The deduction brings stock down to its cost to the business.'),
  fact('Goods sent by the head office exceed goods received by the branch if some are in transit.', 'Goods sent by the head office fall short of goods received by the branch if some are in transit.', 'The sender records them first.'),
  fact('Cash in transit is shown as an asset in the combined Balance Sheet.', 'Cash in transit is left out of the combined Balance Sheet.', 'It belongs to the business although neither side holds it.'),
  fact('A share of office costs charged by the head office to its branch does not change the combined profit.', 'A share of office costs charged by the head office to its branch lowers the combined profit.', 'It is an expense in one column and a recovery in the other.'),
  fact('The capital in the combined Balance Sheet is that of the head office.', 'The capital in the combined Balance Sheet is that of the head office and that of the branch.', 'The branch has no capital of its own. Its Head Office Account has been cancelled.'),
];
const combined = factTemplate({ id: 'A53.true-combined-accounts', conceptId: 'c6', difficulty: 'medium', about: 'the combined final accounts of a head office and its independent branch, with goods charged above cost', facts: COMBINED, hints: ['Think of the business as one trader who deals only with outsiders.'] });

type Rate = 'books' | 'date' | 'average' | 'closing';
const RATE_CATS = {
  books: { label: 'At the amount that stands in the head office’s books', chosen: 'Took the amount from the head office’s books.', means: 'This is for accounts that have a partner in the head office’s own ledger.' },
  date: { label: 'At the rate of the day on which it was bought', chosen: 'Took the rate of the purchase date.', means: 'This is for things carried at cost, and for the expense of using them up.' },
  average: { label: 'At the average rate of the year', chosen: 'Took the average rate.', means: 'This is for income and expenses that arise evenly through the year.' },
  closing: { label: 'At the closing rate', chosen: 'Took the closing rate.', means: 'This is for money, and for sums to be received or paid in money.' },
} as const;
const rates = classifyTemplate<Rate>({
  id: 'A53.rate-for-an-item-of-the-trial-balance',
  conceptId: 'c7',
  difficulty: 'medium',
  cats: RATE_CATS,
  conventions: ['Sales and expenses arise evenly through the year, and rates move slowly.'],
  ask: 'A branch abroad only sells goods that its Indian head office supplies, and is an integral foreign operation under AS 11. How is this item of its trial balance brought into rupees?',
  hints: ['Does the head office have the same item in its own ledger? If not, is the item money, a thing at cost, or income?'],
  items: [
    item('Head Office Account.', 'books', 'closing', 'The Branch Account in the other ledger shows the same dealings in rupees.'),
    item('Goods received from the head office in the year.', 'books', 'average', 'Goods Sent to Branch stands in rupees in the other ledger.'),
    item('Remittances made to the head office in the year.', 'books', 'closing', 'The head office has recorded the rupees that it received.'),
    item('Furniture bought three years ago, at cost.', 'date', 'closing', 'It is treated as if the head office had bought it on that day.'),
    item('Depreciation of the shop fittings.', 'date', 'average', 'The expense follows the asset, so it takes the rate of the asset.'),
    item('Computers of the branch, at cost less depreciation.', 'date', 'closing', 'They are not money, and they are carried at cost.'),
    item('Sales of the branch.', 'average', 'closing', 'They arose day by day through the year.'),
    item('Salaries paid by the branch.', 'average', 'closing', 'They were paid month after month.'),
    item('Rent of the shop, paid monthly.', 'average', 'date', 'It is an expense spread over the year.'),
    item('Debtors of the branch.', 'closing', 'average', 'A fixed sum of foreign money is to be received.'),
    item('Bank balance of the branch.', 'closing', 'average', 'It is money held on the last day.'),
    item('Expenses still unpaid by the branch.', 'closing', 'average', 'The expense arose in the year, but the liability is a sum to be paid.'),
    item('Creditors of the branch.', 'closing', 'books', 'A fixed sum of foreign money is to be paid to outsiders.'),
  ],
});

const FOREIGN: Fact[] = [
  fact('The rupee trial balance of an integral branch is made to agree by an exchange difference in Profit and Loss.', 'The rupee trial balance of an integral branch is made to agree by an exchange difference in a reserve.', 'The dealings of such a branch are treated as those of the head office itself.'),
  fact('The rupee trial balance of a non-integral branch is made to agree by a translation reserve.', 'The rupee trial balance of a non-integral branch is made to agree by a charge to Profit and Loss.', 'The difference has little to do with present cash flows, so it waits until the branch is disposed of.'),
  fact('The Head Office Account of a foreign branch is brought in at the rupee balance of the Branch Account.', 'The Head Office Account of a foreign branch is translated at the closing rate.', 'The two accounts have to cancel out, whichever kind of branch it is.'),
  fact('Shop furniture of a non-integral branch is translated at the closing rate.', 'Shop furniture of a non-integral branch is translated at the rate of the day on which it was bought.', 'All its assets and liabilities take the closing rate.'),
  fact('Depreciation in an integral branch is translated at the rate used for the asset.', 'Depreciation in an integral branch is translated at the closing rate.', 'The cost is held at the rate of the purchase date, and a part of that cost is charged.'),
  fact('Cash in transit is adjusted before the trial balance of a foreign branch is translated.', 'Cash in transit becomes a part of the exchange difference of a foreign branch.', 'If it were left out, a missing entry would be taken for the effect of a change in rates.'),
  fact('Whether a foreign branch is integral depends on how it works, and not on its size.', 'Whether a foreign branch is integral depends on its size, and not on how it works.', 'An arm that only sells the goods of its head office is integral, even if it is large.'),
  fact('Opening stock of an integral branch is translated at the rate of the days on which it was bought.', 'Opening stock of an integral branch is translated at the closing rate of the present year.', 'The stock was sold in the year and had been carried at cost.'),
];
const foreign = factTemplate({ id: 'A53.true-trial-balance-of-a-foreign-branch', conceptId: 'c8', difficulty: 'complex', about: 'bringing the trial balance of a foreign branch into rupees under AS 11', facts: FOREIGN, hints: ['Settle first which kind of branch each statement speaks of.'] });

const TF: Fact[] = [
  fact('An independent branch can work out its own profit from its own books.', 'An independent branch cannot work out its profit without the books of the head office.', 'Its ledger has its sales, purchases and expenses.'),
  fact('A debit balance on the Branch Account in the head office’s books shows what the branch has to answer for.', 'A debit balance on the Branch Account in the head office’s books shows what the head office owes to outsiders.', 'It is the investment of the head office in the branch.'),
  fact('Goods on the way from the head office to the branch on 31 March belong to the business.', 'Goods on the way from the head office to the branch on 31 March belong to nobody until they arrive.', 'They have left one place of the business for another.'),
  fact('A profit of the branch belongs to the head office.', 'A profit of the branch belongs to the branch as a separate person.', 'The branch is only a part of the business.'),
  fact('The branch and the head office may record the same dealing on different days.', 'The branch and the head office must always record the same dealing on the same day.', 'Goods and money take time to travel. This is why transit items arise.'),
  fact('A credit balance on the Head Office Account in the branch’s books is the usual case.', 'A debit balance on the Head Office Account in the branch’s books is the usual case.', 'The head office has financed the net assets of the branch.'),
  fact('An independent branch may have a bank account of its own.', 'An independent branch has to pay all its takings into the head office’s bank account every day.', 'It pays its own suppliers and expenses.'),
  fact('An independent branch sends its trial balance to the head office at the year-end.', 'An independent branch sends every voucher to the head office at the year-end, and no trial balance.', 'The head office needs the balances, so that one set of final accounts can be drawn up.'),
];

export const wordTemplates: Template[] = [basics, entries, scenes, causes, inter, incorporate, matching, combined, rates, foreign].map(twoMarks);
export const tfTemplates: Template[] = [tfTemplate({ id: 'A53.tf-two-sets-of-books', conceptId: 'c1', difficulty: 'easy', facts: TF, hints: ['Picture two ledgers that each hold an account for the other.'] })].map(twoMarks);
