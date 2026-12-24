/**
 * A52 Dependent branches: the topic pack. The debtors system at cost and at invoice price, the stock and debtors system with losses
 * and surpluses, final accounts at cost, goods charged at the wholesale price, and petty cash on imprest.
 */
import { branchYear, costIn, loadIn } from '@/engine/accounting/branch';
import { formatRupees as r } from '@/engine/math/money';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';

const T = 'A52';

const concepts: Concept[] = [
  { id: 'c1', title: 'Dependent branches and four systems', oneLiner: 'The head office keeps the books. It may use one account, several accounts, or a final account for the branch.', links: ['c2', 'c4', 'c6'] },
  { id: 'c2', title: 'Debtors system', oneLiner: 'What the branch had and was sent, against what it sent back and still has. The difference is the profit.', links: ['c1', 'c3'] },
  { id: 'c3', title: 'Goods at invoice price', oneLiner: 'Record goods above cost, then take the load out of both stocks, goods sent and returns.', links: ['c2', 'c4'] },
  { id: 'c4', title: 'Stock and debtors system', oneLiner: 'Branch Stock, Branch Debtors, Goods Sent, Branch Adjustment, and Branch Profit and Loss.', links: ['c3', 'c5'] },
  { id: 'c5', title: 'Losses, shortages and surpluses', oneLiner: 'Normal loss falls on gross profit. For other losses, load and cost part company.', links: ['c4'] },
  { id: 'c6', title: 'Final accounts at cost', oneLiner: 'A Trading and Profit and Loss Account for the branch, and a personal Branch Account.', links: ['c1', 'c7'] },
  { id: 'c7', title: 'Wholesale and retail profit', oneLiner: 'Charged the dealers’ price, the branch shows only what it adds. Unsold stock needs a reserve.', links: ['c6', 'c3'] },
];

// ---------------------------------------------------------------- the worked example

/** Surabhi Stores and its Kota branch, year ended 31 March 2027. Goods are invoiced at cost plus 25%. */
export const TERMS = { cost: 4, price: 5 } as const;
export const YEAR = {
  pricing: TERMS, openStock: 40_000, sent: 2_50_000, returned: 5000, cashSales: 90_000, creditSales: 1_40_000, returnsIn: 4000, abnormalLoss: 2000,
  openDebtors: 20_000, received: 1_30_000, discount: 1000, badDebts: 500, expenses: 24_800,
} as const;
/** Paid by the head office for the branch, petty cash sent, and petty cash at both ends. */
export const CASH = { paid: 22_000, petty: 3000, open: 1000, close: 1200 } as const;
export const year = branchYear(YEAR);
export const load = (x: number) => loadIn(x, TERMS);
export const lost = costIn(YEAR.abnormalLoss, TERMS);
const remitted = YEAR.cashSales + YEAR.received;
export const total = load(YEAR.openStock) + remitted + YEAR.returned + load(YEAR.sent) + year.closeStock + year.closeDebtors + CASH.close;

const n = (x: number) => r(x).replace('₹ ', '');
const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c2',
    difficulty: 'easy',
    text: 'Suppose the Kota branch had written off ₹ 1,500 as bad debts in place of ₹ 500. How would its Branch Account change?',
    hints: ['Which closing balance does a bad debt change?'],
    working: 'The closing debtors would be ₹ 23,500 in place of ₹ 24,500. Nothing else on the account moves, so the profit falls to ₹ 16,300.',
    explanation: 'A bad debt is not entered. It works through the closing debtors, and the profit is lower by the same ₹ 1,000.',
    choices: [
      ['A debit of ₹ 1,500 for bad debts, and less profit', 'Entered the bad debts in the account.', 'With smaller closing debtors as well, the loss would be counted twice.', 'key'],
      ['A credit of ₹ 1,500 for bad debts, and more profit', 'Entered the bad debts as if they had been received.', 'Nothing has come to the head office.'],
      'Closing debtors lower by ₹ 1,000, and less profit',
      ['No change at all, as bad debts are not entered', 'Stopped at the rule and forgot the closing balance.', 'They are not entered, but the debtors carried down are smaller.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'medium',
    text: 'The goods missing at Kota stood at ₹ 2,000. Suppose that this had been a normal loss, charged in full to gross profit. What would the gross profit and the net profit be?',
    hints: ['Has the business lost more goods than before?'],
    working: 'Gross profit: 45,200 − 1,600 = 43,600. Nothing is then charged to Branch Profit and Loss for the goods, so the net profit stays at 17,300.',
    explanation: 'The same goods are gone at the same cost. Only the place of the charge has changed.',
    choices: [
      ['Gross ₹ 43,200 and net ₹ 16,900', 'Took ₹ 2,000 off the gross profit that had already lost the load.', 'The load of ₹ 400 was charged before. Only the cost of ₹ 1,600 moves.', 'key'],
      ['Gross ₹ 45,200 and net ₹ 15,700', 'Charged the cost a second time.', 'The cost moves from one account to the other.'],
      ['Gross ₹ 43,600 and net ₹ 18,900', 'Added the cost back after it had been charged.', 'The loss is still borne, only in an earlier account.'],
      'Gross ₹ 43,600 and net ₹ 17,300',
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**A branch that leaves the books to the head office**',
      'A branch is the same business in another place. It is not a separate legal person. A **dependent** branch gets its goods from the head office, sends its takings there and keeps only simple records. The head office keeps the accounts, for two reasons: to see what the branch earns, and to watch its stock and cash. It can choose one of four systems.',
      '- **Debtors system:** one Branch Account does everything.',
      '- **Stock and debtors system:** separate accounts for stock, debtors, loads and expenses.',
      '- **Final accounts system:** a Trading and Profit and Loss Account for the branch, at cost.',
      '- **Wholesale price system:** the same, but the branch is charged what dealers pay.',
      '',
      'All four give the same total profit.',
      '',
      '**Debtors system**',
      'Debit the Branch Account with what the branch had on the first day and what it was sent. Credit it with what it sent to the head office and what it has on the last day. The difference is the profit. Dealings between the branch and its customers are **not** entered. Nor are petty expenses, depreciation, bad debts or discount: the closing balances are smaller by them. Expenses that the branch pays out of its takings are not entered either, as less money reaches the head office.',
      '',
      '**Goods stolen or burnt** need no entry in this system: the closing stock is smaller by them, and insurance money that the head office receives is credited. But the head office may want to see what the branch would have earned without the loss. It then credits the Branch Account with the cost of the goods lost, and takes this cost, less the claim, to the General Profit and Loss Account.',
      '',
      'Often the head office invoices goods **above cost**. The branch cannot then work out the true profit, and stock can be checked at one price. The part above cost is the **load**. It has to be taken out of four figures: opening stock, goods sent, goods returned and closing stock.',
    ].join('\n'),
  },
  {
    type: 'example',
    title: 'Worked example: one year of the Kota branch',
    md: [
      `Surabhi Stores invoices goods to its Kota branch at **cost plus 25%**, so the load is one-fifth of the invoice price. All goods are sold at that price. On 1 April 2026 the branch had stock of ${n(YEAR.openStock)} at invoice price, debtors of ${n(YEAR.openDebtors)} and petty cash of ${n(CASH.open)}.`,
      '',
      `In the year goods of ${n(YEAR.sent)} were sent and ${n(YEAR.returned)} came back, both at invoice price. Cash sales were ${n(YEAR.cashSales)} and credit sales ${n(YEAR.creditSales)}. Customers brought back goods of ${n(YEAR.returnsIn)}, paid ${n(YEAR.received)}, and were allowed discount of ${n(YEAR.discount)}. Bad debts were ${n(YEAR.badDebts)}. The head office paid ${n(CASH.paid)} for rent and salaries, and sent ${n(CASH.petty)} as petty cash, of which ${n(CASH.close)} was in hand at the end with what was left from before. The count on 31 March 2027 showed stock of ${n(year.closeStock)}.`,
      '',
      `**Closing debtors:** 20,000 + 1,40,000 − 4,000 − 1,30,000 − 1,000 − 500 = **${n(year.closeDebtors)}**.`,
    ].join('\n'),
    table: {
      caption: 'Kota Branch Account, year ended 31 March 2027 (debtors system)',
      head: ['Dr. Particulars', '₹', 'Cr. Particulars', '₹'],
      rows: [
        ['To Branch Stock, opening', n(YEAR.openStock), 'By Stock Reserve, opening', n(load(YEAR.openStock))],
        ['To Branch Debtors, opening', n(YEAR.openDebtors), 'By Bank, cash sales and debtors', n(remitted)],
        ['To Petty Cash, opening', n(CASH.open), 'By Goods Sent to Branch, returned', n(YEAR.returned)],
        ['To Goods Sent to Branch', n(YEAR.sent), 'By Goods Sent to Branch, load', n(load(YEAR.sent))],
        ['To Bank, expenses and petty cash', n(CASH.paid + CASH.petty), 'By Branch Stock, closing', n(year.closeStock)],
        ['To Goods Sent to Branch, load on returns', n(load(YEAR.returned)), 'By Branch Debtors, closing', n(year.closeDebtors)],
        ['To Stock Reserve, closing', n(load(year.closeStock)), 'By Petty Cash, closing', n(CASH.close)],
        ['To Profit and Loss, profit', n(year.net), '—', '—'],
        ['**Total**', `**${n(total)}**`, '**Total**', `**${n(total)}**`],
      ],
    },
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'text',
    md: [
      '**Stock and debtors system**',
      'The Branch Account shows a profit of 17,300, but it hides something. The stock account brings it to light:',
    ].join('\n'),
  },
  {
    type: 'table',
    table: {
      caption: 'Kota Branch Stock Account, at invoice price',
      head: ['Dr. Particulars', '₹', 'Cr. Particulars', '₹'],
      rows: [
        ['To Balance b/d', n(YEAR.openStock), 'By Bank, cash sales', n(YEAR.cashSales)],
        ['To Goods Sent to Branch', n(YEAR.sent), 'By Branch Debtors, credit sales', n(YEAR.creditSales)],
        ['To Branch Debtors, returns', n(YEAR.returnsIn), 'By Goods Sent to Branch, returned', n(YEAR.returned)],
        ['—', '—', 'By Shortage, balancing figure', n(YEAR.abnormalLoss)],
        ['—', '—', 'By Balance c/d, by count', n(year.closeStock)],
        ['**Total**', `**${n(2_94_000)}**`, '**Total**', `**${n(2_94_000)}**`],
      ],
    },
  },
  {
    type: 'text',
    md: [
      `Goods of ${r(YEAR.abnormalLoss)} are missing. Of this ${n(load(YEAR.abnormalLoss))} is load and ${n(lost)} is cost. The loads meet in the **Branch Adjustment Account**: credit ${n(load(YEAR.openStock))} on opening stock and ${n(load(YEAR.sent - YEAR.returned))} on net goods sent, debit ${n(load(year.closeStock))} on closing stock and ${n(load(YEAR.abnormalLoss))} on the shortage. The balance is the **gross profit of ${r(year.gross)}**.`,
      '',
      `**Branch Profit and Loss** then bears the shortage at cost ${n(lost)}, rent and salaries ${n(CASH.paid)}, petty expenses 2,800, discount ${n(YEAR.discount)} and bad debts ${n(YEAR.badDebts)}. Net profit: **${r(year.net)}**, as before.`,
      '',
      'Some special cases:',
      '- **Normal loss** (drying, usual breakage): debit it in full to Branch Adjustment, as goods sold have to pay for it.',
      '- **Abnormal loss** (fire, theft, a shortage without a reason): load to Branch Adjustment, cost to Branch Profit and Loss, less any insurance claim.',
      '- **Surplus:** the opposite entries. The load is credited to Branch Adjustment and the cost to Branch Profit and Loss.',
      '- **Sales above the invoice price:** the extra is debited to Branch Stock and credited to Branch Adjustment. Otherwise the stock account would seem to show a surplus. If the extra cannot be worked out and no goods are missing, it is the balancing figure, often called **apparent gross profit**.',
      '- **Goods a customer sends straight to the head office:** credit Branch Debtors with the price charged, and debit Goods Sent to Branch with the invoice price. If more than the invoice price had been charged, take the extra back from Branch Adjustment.',
    ].join('\n'),
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'text',
    md: [
      '**Final accounts, and the wholesale price**',
      'Under the **final accounts system** every figure for goods is cut down to cost, and the head office draws up a Branch Trading and Profit and Loss Account. The Branch Account is then a personal account: debit opening net assets, goods, cash sent and the net profit, and credit what came back. Its balance is the net assets still at the branch.',
      '',
      'If the head office also sells to dealers, it may ask: does the branch earn more than dealers would have paid anyway? Take an article that costs ₹ 100, sells to dealers at ₹ 140 and to the public at ₹ 170. The branch is charged ₹ 140. On each article sold the head office shows ₹ 40 and the branch ₹ 30. The branch is worth keeping if ₹ 30 covers its expenses. For each article still at the branch, a **stock reserve** of ₹ 40 is charged in the column of the head office.',
      '',
      '**Petty cash on imprest**',
      'The branch is given a fixed sum, say ₹ 5,000. When it has spent ₹ 3,200, the head office sends ₹ 3,200, and the box is full again. Only the sums sent are debited to the Branch Account.',
    ].join('\n'),
  },
  {
    type: 'why',
    md: [
      '**Why put a load on the goods, only to take it out again?**',
      'If branch stock is kept at the price at which goods are sold, every article that leaves should bring in the same sum at which it came in. The closing stock can then be known without a count. If the count shows less, goods are missing.',
      'With goods at cost this check fails: sales are at one price and goods at another. The load is the price of control. Taking it out again keeps an unearned profit from the final accounts.',
    ].join('\n'),
  },
];

// ---------------------------------------------------------------- cards

const card = cardMaker(T);

const cards = [
  card('c1', 'Dependent branch', 'A branch whose accounts are kept by the head office. The branch keeps only simple records.', 'A shop that is sent its goods and pays in its takings each day.', 'Taking it for a separate legal person.'),
  card('c1', 'Systems for a dependent branch', 'Debtors; stock and debtors; final accounts at cost; wholesale price. All give the same total profit.', 'A small kiosk: debtors system.', 'Expecting another profit from another system.'),
  card('c2', 'Branch Account under the debtors system', 'Debit: opening assets, goods and cash sent. Credit: cash received, goods returned, closing assets. Balance: profit or loss.', 'Kota branch: profit ₹ 17,300.', 'Entering sales made on credit.'),
  card('c2', 'Not entered in a Branch Account (debtors system)', 'Credit sales, discount, bad debts, petty expenses and depreciation. They change the closing balances.', 'Bad debts of ₹ 500 make the closing debtors ₹ 500 smaller.', 'Debiting bad debts, which counts them twice.'),
  card('c2', 'Petty cash on imprest', 'A fixed sum given to the branch. The head office makes good what was spent.', 'Imprest ₹ 5,000, spent ₹ 3,200: send ₹ 3,200.', 'Sending the whole imprest again.'),
  card('c3', 'Load', 'Invoice price − cost. At cost plus 25% it is 25 ÷ 125, or one-fifth of the invoice price.', '₹ 57,000 ÷ 5 = ₹ 11,400.', 'Taking 25% of the invoice price.'),
  card('c3', 'Four loads in a Branch Account', 'Credit: load on opening stock and on goods sent. Debit: load on goods returned and on closing stock.', '8,000 and 50,000; 1,000 and 11,400.', 'Forgetting the load on returns.'),
  card('c3', 'Stock reserve', 'The load in branch stock, held back as profit not yet earned and deducted from the stock in the Balance Sheet.', 'Stock 57,000 less 11,400 = 45,600.', 'Showing branch stock at invoice price.'),
  card('c4', 'Branch Stock Account', 'Kept at invoice price on both sides. A difference is a shortage or a surplus.', 'Account ₹ 59,000, count ₹ 57,000: short ₹ 2,000.', 'Debiting goods at cost.'),
  card('c4', 'Branch Adjustment Account', 'Credit: loads on opening stock and net goods sent. Debit: load on closing stock, normal loss, load on other losses. Balance: gross profit.', '8,000 + 49,000 − 11,400 − 400 = 45,200.', 'Charging branch expenses here.'),
  card('c4', 'Sales above the invoice price', 'Debit the extra to Branch Stock and credit it to Branch Adjustment.', 'Goods at 1,00,000 sold for 1,20,000: extra 20,000.', 'Reading the extra as a surplus of goods.'),
  card('c4', 'Goods a branch customer returns to the head office', 'Credit Branch Debtors with the price charged. Debit Goods Sent to Branch with the invoice price.', 'Charged ₹ 6,000, invoice price ₹ 5,000: extra ₹ 1,000 leaves the profit.', 'Debiting Branch Stock.'),
  card('c5', 'Normal loss at a branch', 'Charged in full, at invoice price, to Branch Adjustment. It lowers the gross profit by the cost of the goods.', 'Loss ₹ 1,000: load 200 cancelled, cost 800 borne.', 'Charging only the load.'),
  card('c5', 'Abnormal loss at a branch', 'Load to Branch Adjustment, cost to Branch Profit and Loss, less the insurance claim.', '₹ 2,000 short: 400 and 1,600.', 'Setting the claim against the invoice price.'),
  card('c6', 'Branch Trading Account at cost', 'Stocks, goods sent, returns and goods lost all at cost. Sales at the prices charged.', 'Goods at invoice price 57,000 enter at 45,600.', 'Reducing the sales as well.'),
  card('c6', 'Branch Account as a personal account', 'Debit: opening net assets, goods, cash and net profit. Credit: goods and cash that came back. Balance: net assets at the branch.', 'Used with the final accounts system.', 'Looking for the profit as its balance.'),
  card('c7', 'Wholesale price system', 'The branch is charged what dealers pay. The head office shows the wholesale profit and the branch the retail margin.', 'Cost 100, wholesale 140, retail 170: 40 and 30.', 'Crediting the branch with the whole 70.'),
  card('c7', 'Reserve on branch stock at wholesale price', 'Closing reserve is charged, and opening reserve is credited, in the column of the head office.', '200 articles unsold × ₹ 40 = ₹ 8,000.', 'Charging it to the branch.'),
];

// ---------------------------------------------------------------- hand-written questions

const written: WrittenQuestion[] = [
  {
    conceptId: 'c2',
    difficulty: 'easy',
    text: 'A branch buys a display rack for ₹ 6,000 out of its takings before it sends the rest to the head office. The rack is still as good as new at the year-end. How does it affect the Branch Account under the debtors system?',
    hints: ['Look at both the money received and the closing assets.'],
    working: 'The head office receives ₹ 6,000 less, and a rack of ₹ 6,000 is carried down with the closing assets. The two cancel out.',
    explanation: 'One asset has taken the place of another, so the profit does not change.',
    choices: [
      ['Debit ₹ 6,000 for the rack, so the profit falls', 'Entered a purchase that the branch made itself.', 'The smaller remittance already shows it.', 'key'],
      'The remittance is lower, and the closing assets are higher',
      ['Only the remittance is lower, so the profit falls', 'Forgot to carry the rack down.', 'The rack is an asset of the branch on the last day.'],
      ['Credit ₹ 6,000 twice, so the profit rises', 'Counted the asset once as money and once as a rack.', 'The money was spent and did not reach the head office.'],
    ],
  },
  {
    conceptId: 'c3',
    difficulty: 'medium',
    text: 'Goods invoiced at ₹ 30,000 were sent on 29 March and reached the branch on 3 April. The load is one-third of the invoice price. The head office has debited the Branch Account for them. What must be done for the Branch Account of the year ended 31 March?',
    hints: ['Whose goods are they on 31 March, and at which price were they debited?'],
    working: 'Goods in transit are credited at ₹ 30,000 with the closing assets, and a reserve of ₹ 10,000 is debited.',
    explanation: 'The goods are part of the closing stock of the business although they are on the road. They have a load like all other branch stock.',
    choices: [
      ['Credit ₹ 30,000, with no reserve, as the branch does not have them', 'Left the load in goods on the road.', 'The load in them has not been earned, wherever the goods are.', 'key'],
      ['Do nothing until the goods arrive in April', 'Left a debit without the goods it stands for.', 'The profit of the year would be too low by the cost of these goods.'],
      'Credit ₹ 30,000 as goods in transit, and debit a reserve of ₹ 10,000',
      ['Credit ₹ 20,000 as goods in transit, and debit a reserve of ₹ 10,000', 'Took the load out twice.', 'At cost no reserve is needed. At invoice price it is.'],
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'complex',
    text: 'A Branch Stock Account at invoice price has debits of ₹ 3,20,000 for opening stock and goods sent. Credits are cash sales of ₹ 1,10,000 at invoice price, credit sales of ₹ 1,80,000, and counted stock of ₹ 50,000. Credit customers pay 20% above the invoice price. What does the difference mean?',
    hints: ['At invoice price, how large are the credit sales?'],
    working: 'Credits exceed debits by ₹ 20,000. The extra on credit sales is ₹ 1,80,000 × 20 ÷ 120 = ₹ 30,000. After this debit, ₹ 10,000 is needed on the credit side.',
    explanation: 'The extra price of ₹ 30,000 covers up a shortage of ₹ 10,000. This is why the extra has to be worked out, and not taken as the balancing figure.',
    choices: [
      ['An extra price of ₹ 20,000, and no shortage', 'Took the whole difference as the extra price.', 'The extra has to be worked out from the credit sales. It is ₹ 30,000.', 'key'],
      ['A surplus of goods of ₹ 20,000', 'Forgot that credit customers pay more.', 'Sales were credited at a price at which the goods never came in.'],
      ['An extra price of ₹ 36,000, and a shortage of ₹ 16,000', 'Took 20% of the price charged.', 'The extra is 20 parts in 120.'],
      'An extra price of ₹ 30,000, and a shortage of ₹ 10,000',
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'medium',
    text: 'Goods invoiced at ₹ 40,000 were stolen at a branch. The load is one-fourth of the invoice price, and the insurer pays ₹ 25,000. The branch manager says that the loss is ₹ 15,000. What is right?',
    hints: ['What had the business paid for these goods?'],
    working: 'Cost: ₹ 30,000. Loss: ₹ 30,000 − ₹ 25,000 = ₹ 5,000. The load of ₹ 10,000 goes to Branch Adjustment.',
    explanation: 'The business is poorer by what it spent, less what it gets back. The load was only a profit it had hoped for.',
    choices: [
      ['The manager is right: ₹ 40,000 less ₹ 25,000', 'Measured the loss at invoice price.', 'The load was credited in the books, but no customer ever paid it.', 'key'],
      'The loss is ₹ 5,000, and ₹ 10,000 of load is cancelled',
      ['The loss is ₹ 10,000, which is the load', 'Took the load as the loss.', 'The load cost the business nothing.'],
      ['The loss is ₹ 30,000, and the claim is other income', 'Kept the claim apart from the loss.', 'The claim makes the loss good, so the two are set against each other.'],
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'complex',
    text: 'An article costs ₹ 200. Dealers pay ₹ 260 and the public pays ₹ 310. A branch sold 1,000 articles to the public, and its expenses were ₹ 65,000. Dealers would have bought all these articles from the head office. Did the branch pay its way?',
    hints: ['What would the business have earned without the branch?'],
    working: 'Without the branch: 1,000 × ₹ 60 = ₹ 60,000. With it: 1,000 × ₹ 110 − ₹ 65,000 = ₹ 45,000. The branch cost the business ₹ 15,000.',
    explanation: 'The branch adds only ₹ 50 on each article, ₹ 50,000 in all, and that does not cover its expenses.',
    choices: [
      ['Yes, it made ₹ 45,000 after its expenses', 'Gave the branch credit for the wholesale profit as well.', 'The business could have earned ₹ 60 on each article from dealers.', 'key'],
      ['Yes, it made ₹ 1,10,000 on goods that cost ₹ 2,00,000', 'Left out the expenses.', 'They exist only because of the branch.'],
      'No, it added ₹ 50,000 and cost ₹ 65,000',
      ['No, it added ₹ 60,000 and cost ₹ 65,000', 'Used the wholesale margin.', 'That margin belongs to the head office. The branch adds the step from ₹ 260 to ₹ 310.'],
    ],
  },
  {
    conceptId: 'c2',
    difficulty: 'medium',
    text: 'A Branch Account is kept by the debtors system, with goods at cost. Goods that cost ₹ 12,000 were stolen at the branch, and the insurer paid the head office ₹ 9,000 for them. The Branch Account is to show what the branch would have earned without the theft. What does the head office enter?',
    hints: ['By how much has the theft lowered the closing stock?'],
    working: 'The closing stock is ₹ 12,000 smaller, so a credit of ₹ 12,000 brings the branch profit back. The loss of ₹ 12,000 − ₹ 9,000 = ₹ 3,000 is charged to General Profit and Loss.',
    explanation: 'The money from the insurer is set against the loss, and not credited to the branch. Without these entries, and with the ₹ 9,000 credited to the branch, its profit would be ₹ 3,000 lower.',
    choices: [
      ['Credit the branch with ₹ 9,000, and charge no loss elsewhere', 'Entered only the money from the insurer.', 'The branch would still bear a loss of ₹ 3,000.', 'key'],
      ['Credit the branch with ₹ 3,000, and charge a loss of ₹ 3,000 elsewhere', 'Entered only the part that the insurer did not pay.', 'The stock is smaller by the whole ₹ 12,000.'],
      ['Debit the branch with ₹ 12,000, and charge no loss elsewhere', 'Entered the loss as an expense of the branch.', 'The smaller stock already shows it, so the loss would be counted twice.'],
      'Credit the branch with ₹ 12,000, and charge a loss of ₹ 3,000 elsewhere',
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

// ---------------------------------------------------------------- ladder

const ladder = [
  lessonLevel(T, 1, 'Lesson: the books of a dependent branch'),
  cardsLevel(T, 2, 'Cards: branch accounts, loads and losses'),
  questionLevel(T, 3, 'recognition', 'Know the systems', 10, 0.8, { templateIds: ['A52.true-dependent-branches', 'A52.which-system', 'A52.side-of-the-branch-account', 'A52.match-account-and-use', 'A52.tf-debtors-system'], handwrittenIds: hwIds(T, 1) }),
  questionLevel(T, 4, 'practice', 'First figures', 10, 0.7, { templateIds: ['A52.reserve-on-closing-branch-stock', 'A52.closing-debtors-of-the-branch', 'A52.cash-sent-to-restore-the-imprest', 'A52.loss-by-fire-after-the-claim'] }),
  questionLevel(T, 5, 'guided', 'Branch profit, step by step', 8, 0.7, { templateIds: ['A52.branch-profit-with-goods-at-cost', 'A52.gross-profit-from-branch-adjustment', 'A52.true-loads-in-the-branch-account', 'A52.closing-stock-when-credit-prices-are-higher'] }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Stock and debtors system', 10, 0.7, {
    templateIds: ['A52.statements-on-the-stock-and-debtors-system', 'A52.where-the-loss-goes', 'A52.charge-for-goods-found-short', 'A52.goods-returned-straight-to-the-head-office', 'A52.gross-profit-from-branch-adjustment', 'A52.closing-stock-when-credit-prices-are-higher'],
    handwrittenIds: hwIds(T, 4),
  }),
  questionLevel(T, 7, 'medium', 'Branch Account and final accounts', 10, 0.7, { templateIds: ['A52.true-loads-in-the-branch-account', 'A52.branch-profit-with-goods-at-cost', 'A52.gross-profit-in-a-branch-trading-account-at-cost', 'A52.loss-by-fire-after-the-claim'], handwrittenIds: hwIds(T, 2, 6) }),
  questionLevel(T, 8, 'complex', 'Harder questions', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 3, 5) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 180 }),
];

const glossary = [
  { term: 'Dependent branch', definition: 'A branch whose accounts are kept by the head office.' },
  { term: 'Invoice price', definition: 'The price at which the head office charges goods to a branch, often above cost.' },
  { term: 'Load', definition: 'The part of the invoice price that is above cost. It is also called loading.' },
  { term: 'Stock reserve', definition: 'The load in unsold branch stock, held back as profit not yet earned.' },
  { term: 'Goods Sent to Branch Account', definition: 'The head office’s account for goods charged to a branch, less those that came back.' },
  { term: 'Branch Adjustment Account', definition: 'The account that collects the loads and shows the gross profit in the stock and debtors system.' },
  { term: 'Debtors system', definition: 'Finding the profit of a branch in a single Branch Account. It is also called the synthetic method.' },
  { term: 'Stock and debtors system', definition: 'Keeping separate accounts for branch stock, debtors, loads and expenses. It is also called the analytical method.' },
  { term: 'Final accounts system', definition: 'Drawing up a Trading and Profit and Loss Account for a branch, with a personal Branch Account beside it.' },
  { term: 'Normal loss', definition: 'Loss of goods that the trade always brings, such as drying or usual breakage.' },
  { term: 'Wholesale price', definition: 'The price that dealers pay, between cost and the retail price.' },
  { term: 'Imprest', definition: 'A fixed sum of petty cash that is made up again from time to time.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P06',
    unitId: 'P06-M6',
    unitTitle: 'Branch (including foreign branch) and departmental accounts',
    title: 'Dependent branches: debtors, stock and debtors, and final accounts systems',
    summary:
      'How a head office keeps the books of a branch: one Branch Account at cost or at invoice price, separate accounts for stock, debtors and loads, losses and surpluses of goods, a final account at cost, goods charged at the wholesale price, and petty cash on imprest.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
