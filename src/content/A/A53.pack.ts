/**
 * A53 Independent branches and foreign branches: the topic pack. The two current accounts and how they are brought to agree, dealings
 * between branches, incorporation of a trial balance, combined accounts with goods above cost, and branches abroad under AS 11.
 */
import { loadIn } from '@/engine/accounting/branch';
import { formatRupees as r } from '@/engine/math/money';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';

const T = 'A53';

const concepts: Concept[] = [
  { id: 'c1', title: 'Two sets of books', oneLiner: 'The branch has a Head Office Account, and the head office has a Branch Account. They mirror each other.', links: ['c2', 'c3'] },
  { id: 'c2', title: 'Items that touch both sides', oneLiner: 'Branch assets and depreciation, office charges, and money paid or collected for the other side.', links: ['c1', 'c3'] },
  { id: 'c3', title: 'Agreeing the two accounts', oneLiner: 'Goods in transit, cash in transit and entries left out explain the gap.', links: ['c2', 'c5'] },
  { id: 'c4', title: 'Dealings between branches', oneLiner: 'They pass through the head office: debit the receiver, credit the giver.', links: ['c1'] },
  { id: 'c5', title: 'Incorporating the trial balance', oneLiner: 'Pass every item through the Branch Account, or only the profit.', links: ['c3', 'c6'] },
  { id: 'c6', title: 'Combined final accounts', oneLiner: 'One business: cancel the current accounts, and take out the load in branch stock and in transit.', links: ['c5'] },
  { id: 'c7', title: 'Integral branch abroad', oneLiner: 'Goods and assets at purchase rates, money at the closing rate, difference to Profit and Loss.', links: ['c8', 'c5'] },
  { id: 'c8', title: 'Non-integral branch abroad', oneLiner: 'All assets and liabilities at the closing rate, difference to a translation reserve.', links: ['c7'] },
];

// ---------------------------------------------------------------- the worked example

/** Chandrika Stores and its independent Salem branch, year ended 31 March 2027. Goods are invoiced at cost plus 25%. */
const TERMS = { cost: 4, price: 5 } as const;
export const TB = { openStock: 30_000, goods: 1_80_000, salaries: 36_000, rent: 12_000, debtors: 40_000, bank: 15_000, sales: 2_60_000, creditors: 3000, office: 50_000 } as const;
export const MORE = { closeStock: 35_000, branchInOffice: 78_000, goodsOnRoad: 10_000, cheque: 12_000, depreciation: 6000, officeProfit: 1_10_000 } as const;
export const agreedBalance = MORE.branchInOffice - MORE.goodsOnRoad - MORE.cheque;
export const gross = TB.sales + MORE.closeStock - TB.openStock - TB.goods;
export const expenses = TB.salaries + TB.rent + MORE.depreciation;
export const net = gross - expenses;
export const netAssets = MORE.closeStock + TB.debtors + TB.bank - TB.creditors;
export const reserves = { open: loadIn(TB.openStock, TERMS), close: loadIn(MORE.closeStock + MORE.goodsOnRoad, TERMS) };
export const combined = MORE.officeProfit + net + reserves.open - reserves.close;

const n = (x: number) => r(x).replace('₹ ', '');
const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c3',
    difficulty: 'easy',
    text: 'In the example, suppose that the head office had also paid ₹ 5,000 for repairs at the Salem branch and had recorded this, but the branch had not. The Branch Account would then stand at ₹ 83,000. What would the agreed balance be?',
    hints: ['Is anything on the road here?'],
    working: 'Head office: 83,000 − 10,000 − 12,000 = 61,000. Branch: 50,000 + 6,000 + 5,000 = 61,000.',
    explanation: 'The repairs are an expense of the branch, credited to the Head Office Account. Its profit falls by ₹ 5,000.',
    choices: [
      ['₹ 56,000, as the branch paid nothing', 'Left the repairs out of the branch’s books.', 'The branch has had the repairs, and the head office has paid for them.', 'key'],
      ['₹ 51,000, as the branch has a further expense', 'Lowered the balance by the expense.', 'The expense lowers the profit, but the branch owes more to the head office.'],
      '₹ 61,000, as the branch owes the head office more',
      ['₹ 83,000, as the head office’s books are right', 'Left the goods and the cheque in transit out.', 'The branch has neither received these goods nor kept this money.'],
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'medium',
    text: 'A branch in Singapore only sells its Indian head office’s goods. It holds shelves bought for US$ 5,000 when a dollar was worth ₹ 75, and US$ 5,000 in the bank. The closing rate is ₹ 85. At what amounts do the two stand in rupees, before depreciation?',
    hints: ['Such a branch is an arm of the head office. Which of the two is money?'],
    working: 'Shelves: 5,000 × ₹ 75 = ₹ 3,75,000. Bank: 5,000 × ₹ 85 = ₹ 4,25,000.',
    explanation: 'The branch is integral. Things at cost keep the rate of the day of purchase, and money takes the closing rate.',
    choices: [
      ['Shelves ₹ 4,25,000 and bank ₹ 4,25,000', 'Used the closing rate for everything.', 'This is the rule for a non-integral branch.', 'key'],
      'Shelves ₹ 3,75,000 and bank ₹ 4,25,000',
      ['Shelves ₹ 3,75,000 and bank ₹ 3,75,000', 'Used the old rate for everything.', 'The bank balance is money and is worth what it brings today.'],
      ['Shelves ₹ 4,25,000 and bank ₹ 3,75,000', 'Turned the two rates round.', 'The shelves are the item at cost.'],
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**Two ledgers that look at each other**',
      'A large branch buys, sells, collects and pays by itself. It keeps its own full books and is called **independent**. In place of a Capital Account it has a **Head Office Account**. The head office has a **Branch Account**. What the one debits, the other credits, so the two balances should be equal and opposite.',
      '',
      '**What goes through the two accounts?**',
      '- Goods and money sent either way.',
      '- **Payments for the other side:** if the head office pays a supplier of the branch, the branch debits Creditors and credits Head Office.',
      '- **Collections for the other side:** if a customer of the branch pays the head office, the branch debits Head Office and credits Debtors.',
      '- **Branch assets kept in the head office’s books:** when the branch buys one, it debits Head Office and credits Bank. For depreciation, the branch debits Depreciation and credits Head Office. The head office debits the Branch Account and credits the asset.',
      '- **A share of office costs:** the branch debits the expense and credits Head Office.',
      '',
      '**Dealings between two branches** also pass through the head office. The branch that gives goods or money debits Head Office, and the one that receives them credits Head Office. In its own books the head office debits the receiver and credits the giver, often in one net entry a month.',
    ].join('\n'),
  },
  {
    type: 'example',
    title: 'Worked example: the Salem branch of Chandrika Stores',
    md: [
      `On 31 March 2027 the head office’s books show the Branch Account with a debit balance of ${n(MORE.branchInOffice)}. The branch’s books show the Head Office Account with a credit balance of ${n(TB.office)}. Goods of ${n(MORE.goodsOnRoad)} sent to the branch and a cheque of ${n(MORE.cheque)} sent by the branch have not arrived. The head office has charged depreciation of ${n(MORE.depreciation)} on branch furniture, which stands in its own books. The branch has not entered this.`,
      '',
      '**First step:** bring the two accounts to agree. In this course, items in transit are adjusted in the head office’s books unless a question says otherwise.',
    ].join('\n'),
    table: {
      caption: 'Agreeing the two accounts on 31 March 2027',
      head: ['Head office: Branch Account', '₹', 'Branch: Head Office Account', '₹'],
      rows: [
        ['Debit balance', n(MORE.branchInOffice), 'Credit balance', n(TB.office)],
        ['Less: Goods in transit', n(MORE.goodsOnRoad), 'Add: Depreciation', n(MORE.depreciation)],
        ['Less: Cash in transit', n(MORE.cheque), '—', '—'],
        ['**Agreed balance**', `**${n(agreedBalance)}**`, '**Agreed balance**', `**${n(agreedBalance)}**`],
      ],
    },
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'text',
    md: [
      '**Second step: the profit of the branch**',
      `The trial balance of the branch shows sales ${n(TB.sales)}, opening stock ${n(TB.openStock)}, goods from the head office ${n(TB.goods)}, salaries ${n(TB.salaries)}, rent ${n(TB.rent)}, debtors ${n(TB.debtors)}, bank ${n(TB.bank)}, and creditors for expenses ${n(TB.creditors)}. Closing stock is ${n(MORE.closeStock)}.`,
      '',
      `- **Gross profit:** 2,60,000 + 35,000 − 30,000 − 1,80,000 = ${n(gross)}.`,
      `- **Net profit:** 85,000 − 36,000 − 12,000 − 6,000 = **${r(net)}**.`,
      '',
      '**Third step: incorporation**',
      'The head office now takes these figures into its own ledger. There are two ways. Under the **full method**, each revenue item, asset and liability passes through the Branch Account, which then closes with no balance.',
    ].join('\n'),
  },
  {
    type: 'table',
    table: {
      caption: 'Salem Branch Account in the head office’s books (full method)',
      head: ['Dr. Particulars', '₹', 'Cr. Particulars', '₹'],
      rows: [
        ['To Balance, agreed', n(agreedBalance), 'By Branch Trading, stock and goods', n(TB.openStock + TB.goods)],
        ['To Branch Trading, sales and closing stock', n(TB.sales + MORE.closeStock), 'By Branch Profit and Loss, expenses', n(expenses)],
        ['To Branch Creditors', n(TB.creditors), 'By Branch assets: stock, debtors, bank', n(MORE.closeStock + TB.debtors + TB.bank)],
        ['**Total**', `**${n(3_54_000)}**`, '**Total**', `**${n(3_54_000)}**`],
      ],
    },
  },
  {
    type: 'text',
    md: [
      `Under the **short method** only the net profit is entered: 56,000 + 31,000 = ${n(netAssets)}. This balance equals the net assets at the branch: 35,000 + 40,000 + 15,000 − 3,000.`,
      '',
      'The branch closes its own books in the same two ways, with the Head Office Account on the other side of each entry.',
      '',
      '**Fourth step: combined accounts**',
      'In the combined Balance Sheet the two current accounts cancel out, and goods and cash in transit are assets. If goods are invoiced above cost, the load in branch stock **and in goods in transit** is held back. Here goods are invoiced at cost plus 25%, and the head office has a profit of 1,10,000 before reserves:',
      '',
      `1,10,000 + 31,000 + ${n(reserves.open)} (opening reserve) − ${n(reserves.close)} (one-fifth of 45,000) = **${r(combined)}**.`,
      '',
      '**Branches abroad**',
      'A foreign branch keeps its books in foreign currency. Its trial balance is brought into rupees before it is incorporated. AS 11 applies to companies that do not follow Ind AS, and to other enterprises that prepare accounts under the Accounting Standards. It asks how the branch works:',
      '- **Integral:** an arm of the head office, such as a shop that only sells the goods sent to it.',
      '- **Non-integral:** it lives largely on its own. It buys, borrows and sells locally.',
      '',
      'In both cases the accounts that have a partner in the head office’s ledger, such as Head Office Account and Goods from Head Office, take the **rupee amounts in that ledger**. The table below gives the rates for all other items.',
      '',
      'Often a question gives only an opening, an average and a closing rate. For an integral branch the usual assumption is then: opening stock at the opening rate, and closing stock at the closing rate, as the nearest known rates to the days of purchase. Write this assumption in your answer.',
      '',
      'You may also meet three older names. The **net investment method** uses the closing rate for everything but the accounts that mirror the head office’s ledger. The **current and non-current method** uses it for current items, and old rates for fixed assets and long-term debts. The **temporal method** uses it for money items, and purchase rates for things at cost.',
      '',
      '**Under Ind AS 21** there are no integral and non-integral operations. Each operation has a **functional currency**. If it differs from the currency in which the accounts are presented, assets and liabilities take the closing rate, and the difference goes through other comprehensive income.',
    ].join('\n'),
  },
  {
    type: 'table',
    table: {
      caption: 'Rates for the trial balance of a foreign branch',
      head: ['Item', 'Integral branch', 'Non-integral branch'],
      rows: [
        ['Fixed assets at cost', 'Rate of the purchase date', 'Closing rate'],
        ['Depreciation', 'Rate used for the asset', 'Average rate, as for other expenses'],
        ['Opening stock at cost', 'Rate of the purchase date', 'Rate of the first day of the year'],
        ['Closing stock at cost', 'Rate of the purchase date', 'Closing rate'],
        ['Debtors, cash, creditors, loans', 'Closing rate', 'Closing rate'],
        ['Sales, purchases, expenses', 'Rate of each date, or an average', 'Rate of each date, or an average'],
        ['Exchange difference', 'Profit and Loss', 'Foreign currency translation reserve, until disposal'],
      ],
    },
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'why',
    md: [
      '**Why does one kind of exchange difference count as profit and the other not?**',
      'An integral branch holds money for the head office. If the dollar rises, the dollars in its bank bring more rupees when they are sent home, and that will be soon. The gain is as good as earned.',
      'A non-integral branch uses its money in its own trade. It will send home little of its net assets as long as it goes on. So the change in their rupee value waits in a reserve until the branch is sold or closed.',
    ].join('\n'),
  },
];

// ---------------------------------------------------------------- cards

const card = cardMaker(T);

const cards = [
  card('c1', 'Independent branch', 'A branch that keeps its own full books and draws up a trial balance. It is still a part of the same business.', 'A branch that buys locally and has its own bank account.', 'Giving it a Capital Account of its own.'),
  card('c1', 'Branch Account and Head Office Account', 'The same dealings seen from two sides. Once all is recorded, the balances are equal and opposite.', 'Debit balance 56,000 here, credit balance 56,000 there.', 'Showing them in the combined Balance Sheet.'),
  card('c2', 'Branch asset kept in the head office’s books: purchase by the branch', 'Branch: debit Head Office, credit Bank. Head office: debit the asset, credit Branch Account.', 'Chairs for ₹ 36,000.', 'Opening an asset account in the branch’s books.'),
  card('c2', 'Depreciation of a branch asset kept in the head office’s books', 'Branch: debit Depreciation, credit Head Office. Head office: debit Branch Account, credit the asset.', '₹ 6,000 on branch furniture.', 'Charging it to the head office’s own profit.'),
  card('c2', 'A customer of the branch pays the head office', 'Branch: debit Head Office, credit Debtors. Head office: debit Bank, credit Branch Account.', '₹ 25,000 received by the head office.', 'Debiting Bank in the branch’s books.'),
  card('c3', 'Goods in transit', 'Goods that one side has sent and the other has not received by the closing date. Head office: debit Goods in Transit, credit Branch Account.', 'Sent 29 March, received 3 April.', 'Adjusting them in both sets of books.'),
  card('c3', 'Cash in transit', 'Money that one side has sent and the other has not received by the closing date. Head office: debit Cash in Transit, credit Branch Account.', 'A cheque of ₹ 12,000 posted on 30 March.', 'Leaving it out of the Balance Sheet.'),
  card('c3', 'Three reasons why the two accounts differ', 'Something is on the road; one side has not recorded an item; one side has recorded it wrongly.', 'Depreciation not yet entered by the branch.', 'Calling the whole difference cash in transit.'),
  card('c4', 'Goods from branch P to branch Q', 'P: debit Head Office. Q: credit Head Office. Head office: debit Q, credit P.', 'One entry a month may cover all dealings between branches.', 'Opening accounts between P and Q.'),
  card('c4', 'Extra freight on goods sent to the wrong branch', 'The branch that keeps the goods bears the freight of the direct road. The head office bears the rest if the mistake was its own.', 'Paid 4,500 and 2,900, direct 4,800: loss 2,600.', 'Charging a branch with all of it.'),
  card('c5', 'Full method of incorporation', 'Every revenue item, asset and liability passes through the Branch Account, which closes without a balance.', 'Sales: debit Branch Account, credit Branch Trading.', 'Forgetting the transit items, so that a balance is left.'),
  card('c5', 'Short method of incorporation', 'Only the net profit or loss passes through the Branch Account. The balance equals the net assets of the branch.', '56,000 + 31,000 = 87,000.', 'Entering the assets as well.'),
  card('c6', 'Combined Balance Sheet', 'Assets and liabilities of both places, transit items added, current accounts cancelled, stock less its reserve.', 'Capital is that of the head office only.', 'Adding the Head Office Account to capital.'),
  card('c6', 'Stock reserve in combined accounts', 'The load in branch stock and in goods in transit, both at invoice price.', '(35,000 + 10,000) ÷ 5 = 9,000.', 'Leaving out the goods in transit.'),
  card('c7', 'Integral branch abroad (AS 11)', 'Treated as if the head office itself had made its dealings. The exchange difference goes to Profit and Loss.', 'A shop abroad that only sells the head office’s goods.', 'Taking its furniture at the closing rate.'),
  card('c7', 'Head Office Account of a foreign branch', 'Taken at the rupee balance of the Branch Account, after transit items. Goods sent and remittances also stand in rupees there.', 'No rate is used.', 'Translating it at the closing rate.'),
  card('c8', 'Non-integral branch abroad (AS 11)', 'Assets and liabilities at the closing rate, income and expenses at the rates of their dates or an average, difference to a reserve.', 'A branch that buys, borrows and sells locally.', 'Taking the difference to Profit and Loss.'),
  card('c8', 'Foreign currency translation reserve', 'It holds the exchange differences of a non-integral operation until that operation is disposed of.', 'Net assets at the closing rate, less Branch Account, less profit at the average rate.', 'Paying it out as a profit of the year.'),
];

// ---------------------------------------------------------------- hand-written questions

const written: WrittenQuestion[] = [
  {
    conceptId: 'c1',
    difficulty: 'easy',
    text: 'All dealings have been recorded on both sides. The Head Office Account in the books of a branch has a **debit** balance of ₹ 14,000. What does this mean?',
    hints: ['Normally the branch owes the head office. What if the balance is on the other side?'],
    working: 'A debit balance is a claim of the branch on the head office. The branch has given more than it has received.',
    explanation: 'The branch may have sent home more than it was given, or paid large sums for the head office.',
    choices: [
      ['The branch owes ₹ 14,000 to the head office', 'Read a debit balance as a debt.', 'A debt of the branch would be a credit balance in its books.', 'key'],
      ['The branch has made a profit of ₹ 14,000', 'Took the balance for a profit.', 'A profit is only one of many items in this account, and it is a credit.'],
      'The head office owes ₹ 14,000 to the branch',
      ['Goods of ₹ 14,000 are in transit to the branch', 'Took the balance for a difference.', 'Transit explains a gap between two accounts, and here there is none.'],
    ],
  },
  {
    conceptId: 'c3',
    difficulty: 'medium',
    text: 'Goods of ₹ 20,000 are in transit to a branch. The head office passes an entry for them, and so does the branch. Before that, the goods were the only difference between the two accounts. What is the result?',
    hints: ['One account falls. What happens to the other?'],
    working: 'Head office: debit Goods in Transit, credit Branch Account. Branch: debit Goods in Transit, credit Head Office. The first balance falls by ₹ 20,000, and the second rises by ₹ 20,000.',
    explanation: 'One entry closes the gap. The second opens it again on the other side, and the same goods stand as an asset in both ledgers.',
    choices: [
      ['The accounts agree, as both sides have recorded the goods', 'Took two entries for one complete record.', 'Before the entries only one adjustment was missing.', 'key'],
      ['The accounts differ by ₹ 40,000', 'Doubled the difference.', 'The first of the two entries had closed the gap.'],
      ['The accounts agree, but the goods are missing in the Balance Sheet', 'Mixed up two faults.', 'The goods are recorded once too often, and not left out.'],
      'The accounts differ by ₹ 20,000, and the goods are counted twice',
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'medium',
    text: 'The head office invoices goods to branch P at cost plus 20% and to branch Q at cost plus 25%. P sends to Q goods for which it had been charged ₹ 60,000. The head office charges Q as if it had sent the goods itself. What does it enter?',
    hints: ['What did the goods cost the head office?'],
    working: 'Cost: 60,000 × 100 ÷ 120 = 50,000. Charge to Q: 50,000 × 125 ÷ 100 = 62,500.',
    explanation: 'P is freed of what it had been charged. Q takes the goods at its own invoice price, and the load of ₹ 2,500 that is added goes to Goods Sent to Branch.',
    choices: [
      ['Credit P ₹ 60,000 and debit Q ₹ 60,000', 'Passed the goods on at the price of P.', 'All goods at Q are to stand at the invoice price of Q.', 'key'],
      'Credit P ₹ 60,000 and debit Q ₹ 62,500',
      ['Credit P ₹ 60,000 and debit Q ₹ 75,000', 'Added 25% to the invoice price of P.', 'The 25% is on cost, which is ₹ 50,000.'],
      ['Credit P ₹ 50,000 and debit Q ₹ 62,500', 'Credited P with the cost of the goods.', 'P had been debited with ₹ 60,000 and must be freed of all of it.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'complex',
    text: 'A head office takes in the trial balance of its branch by the full method. When all revenue items, assets and liabilities have been passed through the Branch Account, a debit balance of ₹ 6,000 is left. What is the likely cause?',
    hints: ['With the full method no balance should be left.'],
    working: 'If the branch had sent ₹ 6,000 that is still on its way, its own books no longer show the money. The Branch Account still does, until Cash in Transit is debited and the Branch Account credited.',
    explanation: 'The two ledgers started from different balances. A transit item that was not adjusted leaves just this amount.',
    choices: [
      ['The net assets of the branch are ₹ 6,000', 'Used the rule of the short method.', 'Under the full method the assets and liabilities have been taken out of the account.', 'key'],
      ['The branch made a net loss of ₹ 6,000', 'Took the balance for a result.', 'Every revenue item has passed through the account, so a loss would leave no balance.'],
      ['Closing stock of ₹ 6,000 was entered twice, as revenue and as an asset', 'Took two correct entries for an error.', 'Closing stock belongs in both places: it is debited with the sales and credited with the assets.'],
      'Cash of ₹ 6,000 sent by the branch is in transit and was not adjusted',
    ],
  },
  {
    conceptId: 'c8',
    difficulty: 'complex',
    text: 'On 1 April a head office sent US$ 10,000 to a new branch abroad, when a dollar was worth ₹ 80. The branch did nothing in the year and still holds the money on 31 March, at a rate of ₹ 84. How does the exchange difference of ₹ 40,000 depend on the kind of branch?',
    hints: ['Is the money translated differently? And where does the difference go?'],
    working: 'Bank: 10,000 × ₹ 84 = ₹ 8,40,000 in both cases. Branch Account: ₹ 8,00,000. The difference of ₹ 40,000 is a gain for either kind.',
    explanation: 'Money takes the closing rate in both kinds of branch. Here only the place of the difference changes.',
    choices: [
      ['Integral: no difference arises. Non-integral: ₹ 40,000 to a reserve', 'Held the money of the integral branch at the old rate.', 'Purchase rates are for things at cost. Money takes the closing rate.', 'key'],
      ['Integral: ₹ 40,000 to a reserve. Non-integral: ₹ 40,000 to profit', 'Turned the two rules round.', 'An integral branch is an arm of the head office, so its difference is a profit or loss.'],
      'Integral: ₹ 40,000 to profit. Non-integral: ₹ 40,000 to a reserve',
      ['Both kinds: ₹ 40,000 to profit, as the money can be sent home at once', 'Judged by the money and not by the kind of branch.', 'AS 11 looks at how the branch works as a whole.'],
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

// ---------------------------------------------------------------- ladder

const ladder = [
  lessonLevel(T, 1, 'Lesson: branches with their own books, at home and abroad'),
  cardsLevel(T, 2, 'Cards: current accounts, transit and rates'),
  questionLevel(T, 3, 'recognition', 'Two sets of books', 10, 0.8, { templateIds: ['A53.true-independent-branch', 'A53.head-office-account-in-branch-books', 'A53.why-the-accounts-differ', 'A53.true-dealings-between-branches', 'A53.match-item-and-entry', 'A53.tf-two-sets-of-books'], handwrittenIds: hwIds(T, 1) }),
  questionLevel(T, 4, 'practice', 'First figures', 10, 0.7, { templateIds: ['A53.balance-of-the-branch-account', 'A53.cash-in-transit-from-two-balances', 'A53.stock-reserve-with-goods-in-transit', 'A53.share-of-head-office-costs'] }),
  questionLevel(T, 5, 'guided', 'Agree and incorporate, step by step', 8, 0.7, { templateIds: ['A53.head-office-account-after-adjustments', 'A53.depreciation-passed-on-to-the-branch', 'A53.branch-profit-from-its-net-assets', 'A53.one-monthly-entry-for-a-branch'] }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Entries and adjustments', 10, 0.7, { templateIds: ['A53.entry-in-one-set-of-books', 'A53.statements-on-incorporation', 'A53.head-office-account-after-adjustments', 'A53.freight-lost-on-goods-sent-to-the-wrong-branch', 'A53.one-monthly-entry-for-a-branch'], handwrittenIds: hwIds(T, 2, 3) }),
  questionLevel(T, 7, 'medium', 'Combined accounts and branches abroad', 10, 0.7, { templateIds: ['A53.true-combined-accounts', 'A53.stock-in-the-combined-balance-sheet', 'A53.rate-for-an-item-of-the-trial-balance', 'A53.gross-profit-of-a-branch-abroad', 'A53.branch-profit-from-its-net-assets'] }),
  questionLevel(T, 8, 'complex', 'Harder questions', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 4, 5) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 180 }),
];

const glossary = [
  { term: 'Independent branch', definition: 'A branch that keeps its own full set of books.' },
  { term: 'Head Office Account', definition: 'The account in the branch’s books that shows what it owes to the head office.' },
  { term: 'Branch Account', definition: 'The account in the head office’s books that shows what the branch has to answer for. It is also called the branch current account.' },
  { term: 'Goods in transit', definition: 'Goods sent by one side and not yet received by the other on the closing date.' },
  { term: 'Cash in transit', definition: 'Money sent by one side and not yet received by the other on the closing date.' },
  { term: 'Incorporation', definition: 'Taking the trial balance of a branch into the books of the head office.' },
  { term: 'Combined Balance Sheet', definition: 'One Balance Sheet for the head office and its branches, without the accounts between them.' },
  { term: 'Integral foreign operation', definition: 'An operation abroad that works as an arm of the reporting enterprise.' },
  { term: 'Non-integral foreign operation', definition: 'An operation abroad that is not an arm of the reporting enterprise and lives largely on its own.' },
  { term: 'Closing rate', definition: 'The exchange rate on the date of the Balance Sheet.' },
  { term: 'Average rate', definition: 'A mean of the exchange rates of a period, used in place of the rate of each day if rates do not move much.' },
  { term: 'Foreign currency translation reserve', definition: 'The place in which exchange differences of a non-integral operation are kept until its disposal.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P06',
    unitId: 'P06-M6',
    unitTitle: 'Branch (including foreign branch) and departmental accounts',
    title: 'Independent branches and foreign branches',
    summary:
      'Branches that keep their own books: the Branch Account and the Head Office Account, goods and cash in transit, dealings between branches, incorporation of the branch trial balance, combined final accounts, and branches abroad as integral and non-integral operations under AS 11.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
