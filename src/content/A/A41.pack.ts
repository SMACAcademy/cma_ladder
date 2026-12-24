/**
 * A41 Incomplete records: building the final accounts: the topic pack. Every missing figure is the balancing figure
 * of some account. The topic trains the choice of that account, and what to do when one account has two gaps.
 */
import { salesFromCost } from '@/engine/accounting/incompleteRecords';
import { formatRupees as r } from '@/engine/math/money';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';

const T = 'A41';

const concepts: Concept[] = [
  { id: 'c1', title: 'Order of work', oneLiner: 'Opening capital first, then the missing figures one account at a time, then the final accounts.', links: ['c2', 'c3', 'c7'] },
  { id: 'c2', title: 'Total debtors and bills receivable', oneLiner: 'All customers in one account: credit sales come out as the balancing figure.', links: ['c1', 'c4'] },
  { id: 'c3', title: 'Total creditors and bills payable', oneLiner: 'All suppliers in one account: credit purchases come out as the balancing figure.', links: ['c1', 'c4'] },
  { id: 'c4', title: 'Missing figures in cash and bank', oneLiner: 'Cash sales, drawings or stolen money: what is left when all other movements are known.', links: ['c2', 'c5'] },
  { id: 'c5', title: 'Rates of gross profit and turnover', oneLiner: 'A fixed rate joins cost and sales, and supplies the second figure when one account has two gaps.', links: ['c4', 'c7'] },
  { id: 'c6', title: 'Opening capital and assets', oneLiner: 'Balances of the first day, and depreciation from the account of an asset.', links: ['c1', 'c7'] },
  { id: 'c7', title: 'Completing and checking', oneLiner: 'Each figure found has two places in the final accounts, and the balance sheet tests that.', links: ['c1', 'c6'] },
];

/** The shop of the first worked example. The pack test works it again by hand. */
export const SHOP = (() => {
  const a = { stock: 50_000, debtors: 40_000, fittings: 60_000, bank: 15_000, creditors: 25_000 };
  const z = { stock: 60_000, debtors: 50_000, creditors: 30_000 };
  const m = { got: 2_05_000, cash: 90_000, paid: 1_94_000, spent: 48_000, drawn: 36_000, allowed: 3000, bad: 2000, earned: 1000, home: 5000, dep: 10 };
  const opening = a.stock + a.debtors + a.fittings + a.bank - a.creditors;
  const credit = m.got + m.allowed + m.bad + z.debtors - a.debtors;
  const bought = m.paid + m.earned + z.creditors - a.creditors;
  const sales = credit + m.cash;
  const gross = sales + z.stock - a.stock - (bought - m.home);
  const worn = (a.fittings * m.dep) / 100;
  const profit = gross + m.earned - m.spent - m.allowed - m.bad - worn;
  const bank = a.bank + m.got + m.cash - m.paid - m.spent - m.drawn;
  const closing = opening + profit - m.drawn - m.home;
  return { a, z, m, opening, credit, bought, sales, gross, worn, profit, bank, closing, total: closing + z.creditors };
})();

/** The till of the second worked example, from which money is missing. */
export const TILL = (() => {
  const v = { cost: 2_40_000, pct: 25, credit: 1_90_000, open: 2000, banked: 84_000, wages: 15_000, close: 1000 };
  const missing = (sales: number) => v.open + sales - v.credit - v.banked - v.wages - v.close;
  const sales = salesFromCost(v.cost, v.pct, 'cost');
  const other = salesFromCost(v.cost, v.pct, 'sales');
  return { v, sales, cash: sales - v.credit, missing: missing(sales), other, otherMissing: missing(other) };
})();

const n = (x: number) => r(x).replace('₹ ', '');
const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });
const { a, z, m } = SHOP;
const { v } = TILL;

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c2',
    difficulty: 'medium',
    text: `In the first worked example one more fact comes to light. Customers had sent back goods charged at ${r(4000)}, and the goods are in the closing stock that was counted. What is the gross profit now?`,
    hints: ['What happens to the credit sales in the Total Debtors Account?', 'What is then deducted from the sales?'],
    working: `The returns are one more item on the credit side of the Total Debtors Account, so credit sales before returns rise to ${r(SHOP.credit + 4000)}. In the Trading Account the returns of ${r(4000)} are deducted again. Net sales stay the same.`,
    explanation: `The gross profit is still ${r(SHOP.gross)}.`,
    choices: [
      [r(SHOP.gross + 4000), 'Raised the credit sales and stopped there.', 'The returns are deducted from sales in the Trading Account.', 'key'],
      [r(SHOP.gross - 4000), 'Deducted the returns, and left the credit sales as they were.', 'The balancing figure of the Total Debtors Account rises by the same amount.'],
      r(SHOP.gross),
      [r(SHOP.gross - 8000), 'Deducted the returns from the sales twice.', 'They are deducted once, and the credit sales before returns are higher.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'medium',
    text: `Take the second worked example again, but let the gross profit be ${v.pct}% on **sales**. How much cash is missing then?`,
    hints: ['If the sales are 100, what is the cost?'],
    working: `Sales: ${r(v.cost)} × 100 ÷ ${100 - v.pct} = ${r(TILL.other)}. Cash sales: ${r(TILL.other)} − ${r(v.credit)} = ${r(TILL.other - v.credit)}. Missing: ${r(v.open)} + ${r(TILL.other - v.credit)} − ${r(v.banked)} − ${r(v.wages)} − ${r(v.close)} = ${r(TILL.otherMissing)}.`,
    explanation: `${r(TILL.otherMissing)} is missing.`,
    choices: [
      [r(TILL.missing), 'Kept the rate on cost.', 'The profit is a part of the sales now, so the same cost gives higher sales.', 'key'],
      r(TILL.otherMissing),
      [r(TILL.other - TILL.sales), 'Gave only the difference between the two sales figures.', 'That difference is added to what was missing before.'],
      [r(TILL.otherMissing + v.close), 'Left out the cash that is still in the till.', 'It was counted, so nobody took it.'],
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**From gaps to full accounts**',
      'Comparing two capitals gives a profit and nothing more. Lenders, tax officers and the owner want to see sales, purchases and expenses too. They can be found, because every entry has two ends. If one end was written down somewhere, the other end can be worked out.',
      '',
      '**The rule of one gap.** An account balances. If only one of its figures is missing, that figure is the difference. If two are missing, look for one of them in another account or through a rate.',
      '',
      '**Order of work**',
      '1. Opening capital, from a statement of affairs.',
      '2. Total debtors: credit sales. Total creditors: credit purchases.',
      '3. Cash and bank: whatever is still missing there.',
      '4. A rate of gross profit, if there is still a gap.',
      '5. Final accounts, and the balance sheet as a test.',
    ].join('\n'),
  },
  {
    type: 'table',
    table: {
      caption: 'Which account gives the missing figure',
      head: ['Missing', 'Account', 'What must be known'],
      rows: [
        ['Credit sales', 'Total Debtors', 'Both balances, money received, discount, returns, bad debts, bills accepted'],
        ['Bills accepted by customers', 'Bills Receivable', 'Both balances, bills collected, dishonoured, discounted or passed on'],
        ['Credit purchases', 'Total Creditors', 'Both balances, money paid, discount, returns, bills accepted'],
        ['Cash sales, drawings or stolen cash', 'Cash', 'Every other movement of the till'],
        ['Depreciation, or an asset sold', 'The asset’s account', 'Both balances and the other movements'],
        ['Closing stock, purchases or total sales', 'Trading', 'A rate of gross profit and the other figures'],
        ['Expense of the year', 'The expense’s account', 'Money paid, and what was unpaid or prepaid at both ends'],
      ],
    },
  },
  {
    type: 'example',
    title: 'Worked example: a shop with a bank book and two lists',
    md: [
      `**1 April 2025:** stock ${n(a.stock)}, customers owe ${n(a.debtors)}, fittings ${n(a.fittings)}, bank ${n(a.bank)}, suppliers are owed ${n(a.creditors)}. **Opening capital: ${r(SHOP.opening)}.**`,
      `**31 March 2026:** stock ${n(z.stock)}, customers owe ${n(z.debtors)}, suppliers are owed ${n(z.creditors)}.`,
      `**Bank book:** from customers ${n(m.got)}, cash sales ${n(m.cash)}, to suppliers ${n(m.paid)}, expenses ${n(m.spent)}, drawings ${n(m.drawn)}.`,
      `**Notes:** discount allowed ${n(m.allowed)}, bad debts ${n(m.bad)}, discount received ${n(m.earned)}, goods taken home ${n(m.home)}. Fittings lose ${m.dep}%.`,
      '',
      `**Credit sales:** ${n(m.got)} + ${n(m.allowed)} + ${n(m.bad)} + ${n(z.debtors)} − ${n(a.debtors)} = ${r(SHOP.credit)}.`,
      `**Credit purchases:** ${n(m.paid)} + ${n(m.earned)} + ${n(z.creditors)} − ${n(a.creditors)} = ${r(SHOP.bought)}.`,
      `**Bank at the end:** ${n(a.bank)} + ${n(m.got)} + ${n(m.cash)} − ${n(m.paid)} − ${n(m.spent)} − ${n(m.drawn)} = ${r(SHOP.bank)}.`,
      `**Gross profit:** sales ${n(SHOP.sales)} + closing stock ${n(z.stock)} − opening stock ${n(a.stock)} − purchases ${n(SHOP.bought - m.home)} = ${r(SHOP.gross)}.`,
      `**Net profit:** ${n(SHOP.gross)} + ${n(m.earned)} − ${n(m.spent)} − ${n(m.allowed)} − ${n(m.bad)} − ${n(SHOP.worn)} = **${r(SHOP.profit)}**.`,
    ].join('\n'),
    table: {
      caption: 'Balance sheet at 31 March 2026 (₹)',
      head: ['Capital and liabilities', '₹', 'Assets', '₹'],
      rows: [
        ['Opening capital', n(SHOP.opening), 'Fittings', n(a.fittings - SHOP.worn)],
        ['Net profit', n(SHOP.profit), 'Stock', n(z.stock)],
        ['Less: Drawings, with goods', n(m.drawn + m.home), 'Debtors', n(z.debtors)],
        ['Creditors', n(z.creditors), 'Bank', n(SHOP.bank)],
        ['Total', n(SHOP.total), 'Total', n(a.fittings - SHOP.worn + z.stock + z.debtors + SHOP.bank)],
      ],
    },
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'text',
    md: [
      '**Two gaps in one account: use a rate**',
      'Often neither the cash sales nor the money that the owner or a cashier took is known. The Cash Account has two gaps then. If the shop always sells at the same rate of gross profit, the cost of the goods sold gives the total sales. Total sales less credit sales are the cash sales, and one gap is left.',
      '',
      '**Read the rate with care.** On cost, 25% means that goods of 100 sell for 125. On sales, 25% means that goods of 75 sell for 100. The same profit has two names: 25% on cost is 20% on sales.',
      '',
      'The rate belongs only to goods sold at the usual price. Take out first what left the shop in another way: goods taken home, burnt, given away, or sold cheaply.',
      '',
      '**Stock turnover** can give a stock. It is the cost of goods sold divided by the average stock. If the difference between the two stocks is known too, half of it lies on each side of the average.',
    ].join('\n'),
  },
  {
    type: 'example',
    title: 'Worked example: how much did the cashier take?',
    md: [
      `Goods that cost ${n(v.cost)} were sold at a gross profit of ${v.pct}% on cost. Credit sales were ${n(v.credit)}. The till held ${n(v.open)} at the start and ${n(v.close)} at the end. ${r(v.banked)} was paid into the bank, and wages of ${n(v.wages)} were paid out of the till.`,
      '',
      `**Total sales:** ${n(v.cost)} × 125 ÷ 100 = ${r(TILL.sales)}.`,
      `**Cash sales:** ${n(TILL.sales)} − ${n(v.credit)} = ${r(TILL.cash)}.`,
      `**Should be in the till:** ${n(v.open)} + ${n(TILL.cash)} − ${n(v.banked)} − ${n(v.wages)} = ${r(TILL.missing + v.close)}.`,
      `**Counted:** ${n(v.close)}. **Missing: ${r(TILL.missing)}.**`,
      '',
      'The missing money is charged to the Profit and Loss Account, less what an insurer or the cashier will pay.',
    ].join('\n'),
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'steps',
    title: 'Before you write the final accounts',
    steps: [
      { title: 'Mark the gaps', md: 'Write down every figure that the final accounts need and the question does not give.' },
      { title: 'Give each gap an account', md: 'Begin with the account that has one gap only. Its answer often closes a gap in the next one.' },
      { title: 'Follow money that was not banked', md: 'Takings spent on goods, wages or the household are sales first, and purchases, expenses or drawings second.' },
      { title: 'Give each figure its second place', md: 'Discount and bad debts go to Profit and Loss, goods taken home to purchases and drawings, stolen cash to the losses.' },
      { title: 'Test', md: 'Work out the closing capital and the closing bank balance separately, and only then add up the balance sheet.' },
    ],
  },
  {
    type: 'why',
    md: [
      '**Why can one account give one missing figure, but not two?**',
      'Think of a restaurant bill with four dishes and a total. Tea was spilt on the paper, and the price of one dish cannot be read. No problem: take the other three from the total.',
      '',
      'If the tea covers two prices, you know what the two cost together, but not each of them. You need one more fact, such as the menu card. In this topic the menu card is another account, or a rate of gross profit.',
      '',
      'So do not stare at an account with two gaps. Leave it, close a gap somewhere else, and come back.',
    ].join('\n'),
  },
];

// ---------------------------------------------------------------- cards

const card = cardMaker(T);

const cards = [
  card('c1', 'Rule of one gap', 'An account with one missing figure gives it as the difference. With two, one must come from elsewhere.', 'Cash sales and drawings both missing: find the sales through a rate first.', 'Guessing one of the two figures.'),
  card('c1', 'Order of work with incomplete records', 'Opening capital, total debtors, total creditors, cash and bank, rate, final accounts.', 'Credit sales first, then cash sales, then drawings.', 'Starting with the Profit and Loss Account.'),
  card('c2', 'Credit sales from the Total Debtors Account', 'Money received + discount + returns + bad debts + bills accepted + closing balance − opening balance.', '₹ 2,05,000 + ₹ 3,000 + ₹ 2,000 + ₹ 50,000 − ₹ 40,000 = ₹ 2,20,000.', 'Taking the money received as the sales.'),
  card('c2', 'Bills accepted by customers', 'Bills collected + dishonoured + in hand at the end − in hand at the start. Discounted and passed on bills are added too.', '₹ 60,000 + ₹ 5,000 + ₹ 12,000 − ₹ 10,000 = ₹ 67,000.', 'Using the bills collected in their place.'),
  card('c2', 'Dishonoured bill of a customer', 'Debit side of total debtors: the customer owes the amount again.', 'Bill of ₹ 5,000 returned: debtors rise by ₹ 5,000.', 'Treating it as a new sale.'),
  card('c3', 'Credit purchases from the Total Creditors Account', 'Money paid + discount received + returns + bills accepted + closing balance − opening balance.', '₹ 1,94,000 + ₹ 1,000 + ₹ 30,000 − ₹ 25,000 = ₹ 2,00,000.', 'Forgetting goods bought for cash, which are added afterwards.'),
  card('c3', 'Customer’s bill passed on to a supplier', 'Credit bills receivable, debit creditors. No money moves.', 'Bill of ₹ 8,000 passed on: creditors fall by ₹ 8,000.', 'Looking for the payment in the bank book.'),
  card('c4', 'Cash sales from the till', 'All money that left the till + closing cash − opening cash − all receipts that were not cash sales.', 'Banked, wages, goods and drawings are added up first.', 'Taking the money banked as the cash sales.'),
  card('c4', 'Share of cash sales spent on goods', 'What is left, divided by the part that is left, gives the cash sales.', 'One-fourth spent and ₹ 1,50,000 left: ₹ 1,50,000 ÷ ¾ = ₹ 2,00,000.', 'Adding one-fourth of what is left.'),
  card('c4', 'Cash stolen from the till', 'Cash that should be there less cash that is there. A loss, less what is recovered.', '₹ 13,000 expected and ₹ 1,000 counted: ₹ 12,000 stolen.', 'Charging it to drawings.'),
  card('c5', 'Rate on cost and rate on sales', 'Rate on sales = rate on cost ÷ (100 + rate on cost).', '25 ÷ 125 = 20%.', 'Taking 25% of the sales when the rate is on cost.'),
  card('c5', 'Goods that did not leave at the usual price', 'Take out goods taken home, burnt or sold cheaply before using the rate.', 'Clearance goods are dealt with on their own.', 'Applying the rate to everything that left.'),
  card('c5', 'Closing stock from the turnover', 'Average stock = cost of goods sold ÷ turnover. Closing stock = average + half of the increase.', 'Average ₹ 48,000 and increase ₹ 4,000: ₹ 50,000.', 'Adding the whole increase to the average.'),
  card('c6', 'Depreciation from an asset’s account', 'Opening value + additions − book value sold − closing value.', '₹ 1,00,000 + ₹ 20,000 − ₹ 8,000 − ₹ 1,01,000 = ₹ 11,000.', 'Taking off the money received for the sold asset in place of its book value.'),
  card('c7', 'Second place of each figure found', 'Discount and bad debts to Profit and Loss, goods taken home to drawings, stolen cash to the losses.', 'Discount of ₹ 3,000 stands in total debtors and in the expenses.', 'Using it in the total account only.'),
  card('c7', 'What the balance sheet tests', 'That each figure was entered twice. It does not test the estimates.', 'A wrong rate of gross profit still gives a sheet that agrees.', 'Taking agreement as proof of every figure.'),
];

// ---------------------------------------------------------------- hand-written questions

const written: WrittenQuestion[] = [
  {
    conceptId: 'c1',
    difficulty: 'easy',
    text: 'A trader knows what was paid to suppliers in the year and what they were owed on both dates. All purchases are on credit, with no discounts and no returns. Nothing is known about the till. Which figure can be found from these facts alone?',
    hints: ['Which account has one gap only?'],
    working: 'In the Total Creditors Account the payments and both balances are known, so the purchases are the only gap. Cash sales and drawings are two gaps of a till about which nothing is known, and the gross profit needs the sales.',
    explanation: 'The purchases of the year can be found.',
    choices: [
      ['The cash sales', 'Looked for them without knowing the till.', 'Balances, bankings and payments of the till would be needed.'],
      ['The drawings', 'Took them for the difference in the suppliers’ account.', 'Money that the owner took has nothing to do with suppliers.'],
      'The purchases',
      ['The gross profit', 'Forgot that the sales are not known.', 'Purchases are only one side of it. Sales and stocks are needed too.', 'key'],
    ],
  },
  {
    conceptId: 'c2',
    difficulty: 'medium',
    text: 'A customer accepted a bill of ₹ 12,000 in June. It was dishonoured in September. In December the customer paid ₹ 7,000, and the rest was written off. What is the total of the entries that this leaves on the credit side of the Total Debtors Account?',
    hints: ['Go month by month. When does the debt go away, and when does it come back?'],
    working: 'June: credit ₹ 12,000 for the bill. September: debit ₹ 12,000. December: credit ₹ 7,000 for the money and ₹ 5,000 for the bad debt. Credits: ₹ 12,000 + ₹ 7,000 + ₹ 5,000 = ₹ 24,000.',
    explanation: 'The credit side takes ₹ 24,000, and the debit side ₹ 12,000 for the dishonour.',
    choices: [
      ['₹ 12,000', 'Left out the bill, as it was dishonoured later.', 'The bill was credited in June. The dishonour is a debit, and does not remove that credit.', 'key'],
      ['₹ 19,000', 'Left out the debt that was written off.', 'It leaves the account by a credit, like money received.'],
      '₹ 24,000',
      ['₹ 7,000', 'Counted the money only.', 'Bills accepted and bad debts are credited to customers as well.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'complex',
    text: 'A shop sells at a gross profit of 25% on cost. In a clearance sale, goods costing ₹ 20,000 were sold for exactly that amount. All sales together were ₹ 3,20,000. What was the cost of all goods sold?',
    hints: ['To which part of the sales does the rate belong?'],
    working: 'Usual sales: ₹ 3,20,000 − ₹ 20,000 = ₹ 3,00,000. Their cost: ₹ 3,00,000 × 100 ÷ 125 = ₹ 2,40,000. With the clearance goods: ₹ 2,60,000.',
    explanation: 'The goods sold had cost ₹ 2,60,000.',
    choices: [
      ['₹ 2,56,000', 'Used the rate on all sales.', 'The clearance goods brought no profit, so they are kept apart.', 'key'],
      ['₹ 2,45,000', 'Took 25% off the usual sales.', 'The rate is on cost. Usual sales are 125 parts, and the cost is 100 of them.'],
      ['₹ 2,40,000', 'Left out the clearance goods.', 'They were sold too, and had a cost.'],
      '₹ 2,60,000',
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'complex',
    text: 'In the balance sheet built from incomplete records the liabilities side is ₹ 9,000 larger than the assets side. Goods costing ₹ 9,000 were taken home by the owner. All other figures are right. What was done with these goods?',
    hints: ['What does each of the two entries do to the closing capital?'],
    working: 'Deducting the goods from purchases raises the profit, and so the capital, by ₹ 9,000. Showing them as drawings lowers the capital by ₹ 9,000. If only the first was done, the capital is ₹ 9,000 too large, and with it the liabilities side.',
    explanation: 'The goods were taken out of purchases, but not deducted from the capital.',
    choices: [
      ['They were deducted from the capital, but not from purchases', 'Exchanged the two halves of the entry.', 'With this mistake the liabilities side would be the smaller one.', 'key'],
      'They were deducted from purchases, but not from the capital',
      ['Neither of the two entries was made', 'Expected that a missing pair of entries upsets the balance.', 'With both left out, the profit is lower and the drawings are lower by the same amount. The sheet agrees.'],
      ['Both entries were made, but at the selling price', 'Took a wrong value for a missing entry.', 'Equal amounts in both places still agree, though the profit is wrong.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'medium',
    text: 'On 1 April 2025 a trader had stock of ₹ 45,000, debtors of ₹ 30,000 and ₹ 12,000 in the bank, and owed suppliers ₹ 22,000. In May 2025 the electricity bill for March 2025, ₹ 4,000, was paid. In June ₹ 3,000 was received for a debt written off two years earlier. What was the opening capital?',
    hints: ['Which of the two later events shows something that existed on 1 April?'],
    working: 'Assets: ₹ 45,000 + ₹ 30,000 + ₹ 12,000 = ₹ 87,000. Debts: suppliers ₹ 22,000 and the electricity of March ₹ 4,000. Capital: ₹ 61,000. The debt written off was no longer an asset, and the money is an income of June.',
    explanation: 'The opening capital was ₹ 61,000.',
    choices: [
      ['₹ 65,000', 'Left out the electricity of March.', 'It had been used before 1 April, so it was owed on that day.', 'key'],
      '₹ 61,000',
      ['₹ 64,000', 'Added the debt that was recovered in June.', 'It had been written off, so it was no asset on 1 April. The money is an income of the new year.'],
      ['₹ 69,000', 'Added the unpaid electricity.', 'It was owed, and what is owed reduces the capital.'],
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

// ---------------------------------------------------------------- ladder

const ladder = [
  lessonLevel(T, 1, 'Lesson: closing the gaps one by one'),
  cardsLevel(T, 2, 'Cards: total accounts, till and rates'),
  questionLevel(T, 3, 'recognition', 'Which account gives the figure?', 10, 0.8, {
    templateIds: ['A41.true-order-of-work', 'A41.tf-order-of-work', 'A41.account-that-gives-the-figure', 'A41.side-of-the-total-debtors-account'],
    handwrittenIds: hwIds(T, 1),
  }),
  questionLevel(T, 4, 'practice', 'First missing figures', 10, 0.7, { kinds: ['mcq'], difficulty: ['easy'] }),
  questionLevel(T, 5, 'guided', 'Step by step: suppliers, till and purchases', 8, 0.7, {
    templateIds: ['A41.money-paid-to-creditors', 'A41.cash-sales-from-the-till', 'A41.match-rates-on-cost-and-on-sales', 'A41.purchases-from-the-rate'],
    handwrittenIds: hwIds(T, 2),
  }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Stocks, opening capital and the last gap', 10, 0.7, {
    templateIds: ['A41.closing-stock-from-the-turnover', 'A41.opening-capital-with-debtors-missing', 'A41.creditors-from-the-closing-balance-sheet', 'A41.true-completing-the-accounts', 'A41.purchases-from-the-rate', 'A41.cash-sales-from-the-till'],
    handwrittenIds: hwIds(T, 5),
  }),
  questionLevel(T, 7, 'complex', 'Two gaps at once', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 3, 4) }),
  questionLevel(T, 8, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 9, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 150 }),
];

const glossary = [
  { term: 'Total Debtors Account', definition: 'One account for all customers together. It gives credit sales, collections or a balance as the missing figure.' },
  { term: 'Total Creditors Account', definition: 'One account for all suppliers together. It gives credit purchases, payments or a balance as the missing figure.' },
  { term: 'Balancing figure', definition: 'The one amount of an account that is not known, found as the difference of the two sides.' },
  { term: 'Bills Receivable Account', definition: 'The account of bills accepted by customers. It joins bills accepted with bills collected, dishonoured and in hand.' },
  { term: 'Rate of gross profit on cost', definition: 'Gross profit as a percentage of what the goods cost.' },
  { term: 'Rate of gross profit on sales', definition: 'Gross profit as a percentage of the selling price.' },
  { term: 'Stock turnover', definition: 'Cost of goods sold divided by the average stock: how often the stock was sold and replaced.' },
  { term: 'Takings', definition: 'The money that cash sales bring into the till.' },
  { term: 'Defalcation', definition: 'Theft of money by a person who was trusted with it, such as a cashier.' },
  { term: 'Clearance sale', definition: 'A sale of old goods below the usual price. The usual rate of gross profit does not apply to it.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P06',
    unitId: 'P06-M3',
    unitTitle: 'Final accounts: commercial, not-for-profit and incomplete records',
    title: 'Incomplete records: building the final accounts',
    summary:
      'How full final accounts are built when the books have gaps: opening capital, total debtors and total creditors with bills, missing figures of the till and the bank, stolen cash, takings spent before they were banked, rates of gross profit on cost and on sales, stock turnover, depreciation from an asset’s account, and the balance sheet as a test.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
