/**
 * A55 Insurance claim for loss of stock: the topic pack. The rate of gross profit, the memorandum trading account and what
 * goes into it, stock valued away from cost, slow-moving goods, changed prices, salvage and the average clause.
 */
import { claimWithAverage, estimatedStock, rateAfterPriceChange } from '@/engine/accounting/insuranceClaim';
import { formatRupees as r } from '@/engine/math/money';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';

const T = 'A55';

const concepts: Concept[] = [
  { id: 'c1', title: 'What a stock claim needs', oneLiner: 'Stock on the day of the fire, less what was saved, gives the loss. The policy decides how much of it is paid.', links: ['c3', 'c8'] },
  { id: 'c2', title: 'The usual rate of gross profit', oneLiner: 'Found from last year’s Trading Account, and used as a percentage of sales.', links: ['c3', 'c5'] },
  { id: 'c3', title: 'The Memorandum Trading Account', oneLiner: 'From the last balance sheet to the fire. Gross profit is estimated, and closing stock is the balance.', links: ['c1', 'c2', 'c4'] },
  { id: 'c4', title: 'Purchases and sales put right', oneLiner: 'Count only goods that reached the godown, were meant for sale, and were really sold.', links: ['c3'] },
  { id: 'c5', title: 'Stock valued above or below cost', oneLiner: 'Bring it to cost before finding the rate, and again as opening stock.', links: ['c2', 'c6'] },
  { id: 'c6', title: 'Slow-moving and abnormal goods', oneLiner: 'Keep them in a column of their own, for the usual rate does not fit them.', links: ['c3', 'c5'] },
  { id: 'c7', title: 'Prices that have changed', oneLiner: 'Work the rate again from goods that sold for ₹ 100, and bring the opening stock to today’s cost.', links: ['c2', 'c3'] },
  { id: 'c8', title: 'Salvage, policy and average', oneLiner: 'With too little insured, the claim is loss × sum insured ÷ value of the stock.', links: ['c1'] },
];

// ---------------------------------------------------------------- the worked example

/** Meera Stores: the year ended 31 March 2026, then 1 April to a fire on 20 August 2026. */
export const YEAR = { open: 90_000, bought: 4_62_000, freight: 8000, sales: 6_40_000, closeShown: 72_000, below: 10 } as const;
export const closeAtCost = (YEAR.closeShown * 100) / (100 - YEAR.below);
export const gross = YEAR.sales - (YEAR.open + YEAR.bought + YEAR.freight - closeAtCost);
export const rate = (gross / YEAR.sales) * 100;
export const PERIOD = { bought: 2_45_000, transit: 15_000, taken: 4000, freight: 4000, sales: 2_80_000, van: 20_000, saved: 15_000, insured: 92_000 } as const;
export const netBought = PERIOD.bought - PERIOD.transit - PERIOD.taken;
export const netSales = PERIOD.sales - PERIOD.van;
export const stock = estimatedStock(closeAtCost, netBought + PERIOD.freight, netSales, rate);
export const claim = claimWithAverage(stock - PERIOD.saved, stock, PERIOD.insured);

const n = (x: number) => r(x).replace('₹ ', '');
const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c5',
    difficulty: 'easy',
    text: 'Suppose Meera Stores had used its closing stock at the ₹ 72,000 shown in the books, and had found last year’s rate from it. Would that rate be right?',
    hints: ['What does a low closing stock do to the cost of goods sold?'],
    working: 'Cost of goods sold = ₹ 5,60,000 − ₹ 72,000 = ₹ 4,88,000, so gross profit = ₹ 1,52,000 and the rate = 23.75%.',
    explanation: 'It would be 23.75% and not 25%. A low closing stock leaves too much in the cost of goods sold.',
    choices: [
      ['Yes, because the books of last year are closed', 'Took closed books as proof that the figure fits.', 'The claim rests on cost, so the working has to put the stock at cost.', 'key'],
      ['No, the rate would be too high', 'Got the direction wrong.', 'A low closing stock raises the cost of goods sold and lowers the profit.'],
      'No, the rate would be too low',
      ['Yes, because stock does not affect gross profit', 'Left stock out of the Trading Account.', 'Closing stock is deducted to find the cost of goods sold.'],
    ],
  },
  {
    conceptId: 'c8',
    difficulty: 'medium',
    text: 'Meera Stores had stock of ₹ 1,15,000 and a policy of ₹ 92,000 with an average clause. Had nothing been saved, how much could have been claimed?',
    hints: ['Put the loss equal to the whole stock in the average formula.'],
    working: '₹ 1,15,000 × ₹ 92,000 ÷ ₹ 1,15,000 = ₹ 92,000.',
    explanation: 'When everything is lost, the formula gives the sum insured.',
    choices: [
      ['₹ 1,15,000', 'Claimed the whole loss.', 'The policy is for ₹ 92,000 only.', 'key'],
      '₹ 92,000',
      ['₹ 80,000', 'Repeated the claim of the example.', 'There ₹ 15,000 of goods were saved.'],
      ['₹ 73,600', 'Cut the sum insured by the ratio of 80%.', 'The ratio is applied to the loss, not to the policy.'],
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**How much was in the godown?**',
      'Meera Stores loses most of its goods in a fire on 20 August 2026. The stock was last counted on 31 March. To claim from the insurer, the owner must show what was there on the day. Nobody counted it, so it has to be worked out from the books.',
      '',
      'The claim takes four steps:',
      '- **Rate.** Find the usual rate of gross profit from last year’s Trading Account.',
      '- **Stock.** Draw up a **Memorandum Trading Account** from 1 April to the day of the fire. The gross profit is put in at the usual rate, and the closing stock is the balancing figure. “Memorandum” means that it is a working and not a part of the ledger.',
      '- **Loss.** Deduct the **salvage**, the goods saved, at what they are worth now.',
      '- **Claim.** Compare the sum insured with the value of the stock. If too little was insured, the **average clause** cuts the claim.',
      '',
      'Everything is worked at **cost**, for the policy makes good the goods and not the profit on them.',
    ].join('\n'),
  },
  {
    type: 'example',
    title: 'Worked example, step 1: the usual rate',
    md: [
      `In the year ended 31 March 2026 the books of Meera Stores show opening stock of ${r(YEAR.open)}, purchases of ${r(YEAR.bought)}, carriage inwards of ${r(YEAR.freight)} and sales of ${r(YEAR.sales)}. Closing stock is shown at ${r(YEAR.closeShown)}, which is 10% below cost.`,
      '',
      `First bring the closing stock to cost. The figure shown is 90% of cost, so the cost is ${r(YEAR.closeShown)} ÷ 90% = ${r(closeAtCost)}. Do not add 10% to ${r(YEAR.closeShown)}: that gives ₹ 79,200, which is wrong.`,
      '',
      `Gross profit is ${r(gross)}, and ${r(gross)} ÷ ${r(YEAR.sales)} = ${rate}% of sales.`,
    ].join('\n'),
    table: {
      caption: 'Trading Account for the year ended 31 March 2026, stock at cost',
      head: ['Dr. Particulars', '₹', 'Cr. Particulars', '₹'],
      rows: [
        ['To Opening Stock', n(YEAR.open), 'By Sales', n(YEAR.sales)],
        ['To Purchases', n(YEAR.bought), 'By Closing Stock (72,000 ÷ 90%)', n(closeAtCost)],
        ['To Carriage Inwards', n(YEAR.freight), '—', '—'],
        ['To Gross Profit', n(gross), '—', '—'],
        ['**Total**', `**${n(YEAR.sales + closeAtCost)}**`, '**Total**', `**${n(YEAR.sales + closeAtCost)}**`],
      ],
    },
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'steps',
    title: 'Steps 2 to 4: stock, loss and claim',
    steps: [
      { title: 'Put purchases right', md: `The ledger shows ${r(PERIOD.bought)} from 1 April. Goods of ${r(PERIOD.transit)} were still on the way when the fire broke out. The owner had taken goods costing ${r(PERIOD.taken)} home. Neither lot was in the godown, so purchases are ${r(netBought)}. Goods given as samples, goods sent back and fixed assets entered by mistake are taken out in the same way. Goods received but not yet entered are added.` },
      { title: 'Put sales right', md: `The ledger shows ${r(PERIOD.sales)}, but ${r(PERIOD.van)} of it came from an old van. So sales of goods are ${r(netSales)}. Goods on approval that nobody has accepted are not sales either. If they are still with customers, remember that they were not burnt: they are owned, but they are not in the godown.` },
      { title: 'Find the stock', md: `Gross profit is ${rate}% of ${r(netSales)} = ${r((netSales * rate) / 100)}. The account then balances with a closing stock of ${r(stock)}. If a trader works with a mark-up on cost, change it first: a mark-up of 25% on cost is 20% of sales.` },
      { title: 'Deduct the salvage', md: `Goods worth ${r(PERIOD.saved)} were saved. The loss is ${r(stock)} − ${r(PERIOD.saved)} = ${r(stock - PERIOD.saved)}. Goods saved in a damaged state count only for what they are still worth.` },
      { title: 'Apply the average clause', md: `The policy is for ${r(PERIOD.insured)}, less than the stock of ${r(stock)}. Claim = loss × sum insured ÷ value of stock = ${r(stock - PERIOD.saved)} × ${n(PERIOD.insured)} ÷ ${n(stock)} = **${r(claim)}**. The owner bears the other ${r(stock - PERIOD.saved - claim)}. Had the policy been for ${r(stock)} or more, the whole loss could have been claimed.` },
    ],
  },
  {
    type: 'table',
    table: {
      caption: 'Memorandum Trading Account of Meera Stores, 1 April to 20 August 2026',
      head: ['Dr. Particulars', '₹', 'Cr. Particulars', '₹'],
      rows: [
        ['To Opening Stock, at cost', n(closeAtCost), 'By Sales, less van', n(netSales)],
        ['To Purchases, as put right', n(netBought), 'By Closing Stock (balancing figure)', n(stock)],
        ['To Carriage Inwards', n(PERIOD.freight), '—', '—'],
        ['To Gross Profit (25% of sales)', n((netSales * rate) / 100), '—', '—'],
        ['**Total**', `**${n(netSales + stock)}**`, '**Total**', `**${n(netSales + stock)}**`],
      ],
    },
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'text',
    md: [
      '**Slow-moving goods**',
      'Goods that no longer fetch the usual profit are called **abnormal** goods. The usual rate does not fit them, so give them a column of their own.',
      '- **For last year’s rate**, treat them at cost on both sides. Put back any write-down in closing stock, and take out any sale of such goods along with its cost.',
      '- **In the opening stock** they stand at the reduced value. That is the figure to take out of the normal column.',
      '- **Take their selling price out of sales**, then apply the usual rate to the rest.',
      '- **Add those still in hand** to the normal stock, at the value given for them.',
      '',
      'Say an opening stock of ₹ 80,000 includes slow goods that cost ₹ 10,000 and were written down to ₹ 6,000. Half are sold for ₹ 3,500, and the rest would fetch ₹ 3,000. The normal column opens with ₹ 74,000, sales of ₹ 3,500 move to the slow column, and ₹ 3,000 is added to the normal stock at the end.',
    ].join('\n'),
  },
  {
    type: 'text',
    md: [
      '**Changed prices, and a second fire**',
      `The usual rate holds only while prices and cost move together. Suppose the rate was 25%, and then selling prices rise by 20% and the cost of goods by 10%. Goods that sold for ₹ 100 and cost ₹ 75 now sell for ₹ 120 and cost ₹ 82.50. The profit of ₹ 37.50 is ${rateAfterPriceChange(25, 20, 10)}% of the new price. If the stock is to be valued at this year’s cost, the opening stock goes up by 10% too.`,
      '',
      `A claim that is paid uses up part of the policy. If Meera Stores is paid ${r(claim)}, only ${r(PERIOD.insured - claim)} of cover is left for another fire in the same year, unless a further premium is paid to restore the sum insured.`,
      '',
      '**In the books**, the cost of the goods lost is credited to the Trading Account, so that the gross profit stays normal. The claim accepted is a debt of the insurer, goods saved go back into stock, and the rest is a loss in the Profit and Loss Account.',
    ].join('\n'),
  },
  {
    type: 'why',
    md: [
      '**Why does average compare the policy with all the stock?**',
      'Premium is paid on the sum insured. A trader who insures 80% of the stock pays for 80% of the risk. Nobody knows in advance which goods will burn, so it would be unfair to say after the fire that the goods lost were just the insured ones. The clause treats the trader as the insurer of the other 20%, and so 20% of any loss, large or small, stays with the trader.',
      'That is also why the clause makes no difference when everything burns: 80% of the whole stock is the sum insured.',
    ].join('\n'),
  },
];

// ---------------------------------------------------------------- cards

const card = cardMaker(T);

const cards = [
  card('c1', 'Four steps of a claim for loss of stock', 'Usual rate of gross profit, stock on the date of the fire, less salvage, then the average clause.', 'Stock ₹ 1,15,000, saved ₹ 15,000, loss ₹ 1,00,000.', 'Starting from the sum insured.'),
  card('c1', 'Entries for stock lost by fire', 'Credit the Trading Account with the cost of the goods lost. Debit the insurer with the claim accepted, and Profit and Loss with the rest.', 'Loss ₹ 1,00,000, claim ₹ 80,000: ₹ 20,000 to Profit and Loss.', 'Leaving the loss inside the gross profit.'),
  card('c2', 'Rate of gross profit for a stock claim', 'Gross profit ÷ sales × 100, from the last completed year with stock at cost.', '₹ 1,60,000 on sales of ₹ 6,40,000 is 25%.', 'Charging office expenses before gross profit.'),
  card('c2', 'Mark-up on cost turned into a rate on sales', 'Mark-up ÷ (100 + mark-up).', '25% on cost is 25 ÷ 125 = 20% of sales.', 'Applying the mark-up straight to sales.'),
  card('c3', 'Memorandum Trading Account', 'A working from the last balance sheet date to the date of the fire. Gross profit goes in at the usual rate, and closing stock is the balancing figure.', '1 April to 20 August 2026.', 'Drawing it up for the last twelve months.'),
  card('c3', 'Stock on the date of the fire, in one line', 'Opening stock + purchases + direct expenses − cost of goods sold.', '80,000 + 2,26,000 + 4,000 − 1,95,000 = 1,15,000.', 'Deducting sales at selling price.'),
  card('c4', 'Items taken out of purchases in a stock claim', 'Goods still on the way, fixed assets, goods returned, and goods taken by the owner or given as samples.', 'Goods worth ₹ 15,000 on a lorry on the day of the fire.', 'Taking out goods only because they have not been paid for.'),
  card('c4', 'Goods on approval in a stock claim', 'No sale until accepted, so take them out of sales. If they are still with customers, take their cost out of the stock burnt as well.', 'Priced ₹ 20,000 at a 25% rate: cost ₹ 15,000, not in the godown.', 'Treating goods with customers as burnt.'),
  card('c5', 'Stock shown below cost', 'Cost = figure shown ÷ (100 − percentage below).', '₹ 72,000 at 10% below cost: ₹ 72,000 ÷ 90% = ₹ 80,000.', 'Adding 10% of the figure shown.'),
  card('c5', 'Stock shown above cost', 'Cost = figure shown ÷ (100 + percentage above).', '₹ 1,32,000 at 10% above cost: ₹ 1,20,000.', 'Taking 10% off the figure shown.'),
  card('c6', 'Abnormal goods in a stock claim', 'Goods that no longer earn the usual rate of profit. Give them their own column and leave the usual rate to normal goods.', 'Umbrellas left over from last season.', 'Applying the usual rate to their sale.'),
  card('c6', 'Slow goods written down last year', 'For last year’s rate, add the write-down back to closing stock. For this year’s opening normal stock, take the goods out at the reduced value.', 'Cost ₹ 10,000, value ₹ 6,000: add back ₹ 4,000, take out ₹ 6,000.', 'Taking them out of opening stock at first cost.'),
  card('c7', 'Rate of gross profit after prices change', 'Take goods that sold for ₹ 100. Raise the price and the cost, and find the new profit on the new price.', '25%, selling +20%, cost +10%: 37.50 ÷ 120 = 31.25%.', 'Adding and deducting the percentages.'),
  card('c8', 'Average clause in a stock policy', 'If the sum insured is less than the value of the stock: claim = loss × sum insured ÷ value of the stock on the date of the fire.', '₹ 1,00,000 × 92,000 ÷ 1,15,000 = ₹ 80,000.', 'Dividing by the stock lost.'),
  card('c8', 'Salvage that is damaged', 'Deduct it at what it is worth now, not at cost.', 'Cost ₹ 20,000, worth ₹ 6,000: deduct ₹ 6,000.', 'Deducting the full cost.'),
  card('c8', 'Second fire under one policy', 'The sum insured is reduced by the first claim paid, unless it is restored for a further premium.', '₹ 92,000 − ₹ 80,000 = ₹ 12,000 left.', 'Reducing it by the first loss.'),
];

// ---------------------------------------------------------------- hand-written questions

const written: WrittenQuestion[] = [
  {
    conceptId: 'c4',
    difficulty: 'medium',
    text: 'On the night before a fire, a lorry brought goods costing ₹ 36,000 to the godown. The invoice had been entered in purchases a week earlier, when the goods were sent. How should the Memorandum Trading Account deal with them?',
    hints: ['Where were the goods when the fire broke out?'],
    working: 'The goods were in the godown on the day of the fire, and purchases already include them.',
    explanation: 'No change is needed. What matters is where the goods were at the time of the fire, not the date of the invoice.',
    choices: [
      ['Deduct ₹ 36,000 from purchases, as goods in transit', 'Looked at the date of the invoice and not at where the goods were.', 'They had reached the godown before the fire.', 'key'],
      ['Add ₹ 36,000 to purchases, as goods received', 'Counted the goods twice.', 'The invoice was already entered.'],
      'Leave purchases as they stand in the ledger',
      ['Deduct ₹ 36,000 from the estimated stock', 'Took the goods as saved.', 'They were in the godown, so they were at risk like the rest.'],
    ],
  },
  {
    conceptId: 'c2',
    difficulty: 'medium',
    text: 'A trader’s gross profit is 20% of cost. Another trader’s is 20% of sales. Each has sales of ₹ 3,60,000 up to the date of a fire. By how much do their costs of goods sold differ?',
    hints: ['For the first trader, sales are 120% of cost.'],
    working: 'First: ₹ 3,60,000 ÷ 120% = ₹ 3,00,000. Second: ₹ 3,60,000 × 80% = ₹ 2,88,000. Difference ₹ 12,000.',
    explanation: '20% of cost is only 16⅔% of sales. So the first trader’s goods cost ₹ 12,000 more.',
    choices: [
      ['Not at all', 'Took a rate on cost and a rate on sales as the same.', 'The base differs, so the profit differs.', 'key'],
      '₹ 12,000',
      ['₹ 60,000', 'Gave the gross profit of the first trader.', '₹ 3,60,000 − ₹ 3,00,000 is that trader’s profit, not the difference in cost.'],
      ['₹ 72,000', 'Gave the gross profit of the second trader.', '20% of ₹ 3,60,000 is that trader’s profit, not the difference in cost.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'complex',
    text: 'A stock of ₹ 1,50,000 on 1 April includes slow-moving goods written down from ₹ 24,000 to ₹ 15,000. All of them are sold in May for ₹ 18,000. Up to the fire in July, purchases are ₹ 2,40,000 and all sales are ₹ 3,18,000. Normal goods earn 30% of sales. What was the stock on the date of the fire?',
    conventions: ['Stock is valued at cost.'],
    hints: ['Take the slow goods out of the opening stock and out of sales.'],
    working: 'Normal opening stock: ₹ 1,50,000 − ₹ 15,000 = ₹ 1,35,000. Normal sales: ₹ 3,00,000, which cost ₹ 2,10,000. Stock: ₹ 1,35,000 + ₹ 2,40,000 − ₹ 2,10,000 = ₹ 1,65,000.',
    explanation: 'The slow goods are gone before the fire. The normal column alone gives ₹ 1,65,000.',
    choices: [
      ['₹ 1,67,400', 'Left the slow goods among the normal ones.', 'The usual rate of 30% does not fit their sale.', 'key'],
      ['₹ 1,56,000', 'Took the slow goods out of opening stock at first cost.', 'They stood in it at ₹ 15,000.'],
      '₹ 1,65,000',
      ['₹ 1,80,000', 'Took the slow goods out of sales only.', 'Their value has to come out of the opening stock too.'],
    ],
  },
  {
    conceptId: 'c8',
    difficulty: 'medium',
    text: 'Stock of ₹ 5,00,000 is insured for ₹ 4,00,000 under a policy with an average clause. The trader is paid ₹ 2,40,000 for a fire. What was the value of the goods saved?',
    hints: ['Work back from the claim to the loss.'],
    working: 'Loss = ₹ 2,40,000 × 5,00,000 ÷ 4,00,000 = ₹ 3,00,000. Saved = ₹ 5,00,000 − ₹ 3,00,000 = ₹ 2,00,000.',
    explanation: 'The claim is four-fifths of the loss, so the loss was ₹ 3,00,000 and goods worth ₹ 2,00,000 were saved.',
    choices: [
      ['₹ 2,60,000', 'Took the sum paid as the loss.', 'Average had already cut the loss by a fifth.', 'key'],
      ['₹ 1,60,000', 'Deducted the sum paid from the policy.', 'Salvage is the difference between stock and loss.'],
      ['₹ 3,00,000', 'Gave the loss and not the goods saved.', 'One more step is needed: stock less loss.'],
      '₹ 2,00,000',
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'complex',
    text: 'Since the last accounts a trader has raised selling prices by 25%, while the cost of goods is unchanged. The usual rate was 40% of sales. The assistant still uses 40% in the Memorandum Trading Account. On sales of ₹ 5,00,000, how far out is the estimated stock?',
    hints: ['What did the goods sell for at last year’s prices?'],
    working: 'At last year’s prices the sales were ₹ 5,00,000 ÷ 125% = ₹ 4,00,000, and the goods cost 60% of that: ₹ 2,40,000. The assistant takes out 60% of ₹ 5,00,000 = ₹ 3,00,000.',
    explanation: 'Too much cost is taken out, by ₹ 60,000, so the stock is too low by that sum. The new rate is 52%.',
    choices: [
      'Too low by ₹ 60,000',
      ['Too high by ₹ 60,000', 'Turned the direction round.', 'Taking out too much cost leaves too little stock.', 'key'],
      ['Too low by ₹ 1,25,000', 'Took 25% of the sales as the error.', 'Only the cost of the goods sold is wrong.'],
      ['Too high by ₹ 1,25,000', 'Took 25% of the sales, and turned the direction round.', 'The cost taken out is too large, by ₹ 60,000.'],
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

// ---------------------------------------------------------------- ladder

const ladder = [
  lessonLevel(T, 1, 'Lesson: what was in the godown?'),
  cardsLevel(T, 2, 'Cards: steps and rules'),
  questionLevel(T, 3, 'recognition', 'Know the steps', 10, 0.8, { templateIds: ['A55.true-claim-and-account', 'A55.match-term-and-meaning', 'A55.what-to-adjust', 'A55.tf-valuation'], handwrittenIds: hwIds(T, 1) }),
  questionLevel(T, 4, 'practice', 'First figures', 10, 0.7, { templateIds: ['A55.rate-from-last-year', 'A55.gross-profit-from-a-mark-up', 'A55.stock-on-the-date-of-fire', 'A55.stock-taken-back-to-cost', 'A55.claim-under-the-policy'] }),
  questionLevel(T, 5, 'guided', 'Putting the figures right', 8, 0.7, { templateIds: ['A55.purchases-put-right', 'A55.sales-put-right', 'A55.stock-figure-with-slow-goods', 'A55.rate-after-prices-change'] }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Policy and average', 10, 0.7, { templateIds: ['A55.claim-with-damaged-goods-saved', 'A55.loss-the-trader-bears', 'A55.statements-on-the-policy', 'A55.claim-under-the-policy'], handwrittenIds: hwIds(T, 4) }),
  questionLevel(T, 7, 'medium', 'Rates, slow goods and prices', 10, 0.7, { templateIds: ['A55.cost-of-sales-with-a-cut-price', 'A55.statements-on-slow-goods', 'A55.true-changed-prices', 'A55.rate-after-prices-change', 'A55.stock-figure-with-slow-goods'], handwrittenIds: hwIds(T, 2) }),
  questionLevel(T, 8, 'complex', 'Harder questions', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 3, 5) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 180 }),
];

const glossary = [
  { term: 'Memorandum Trading Account', definition: 'A working in the form of a Trading Account, drawn up to the date of a fire to estimate the stock.' },
  { term: 'Usual rate of gross profit', definition: 'The percentage of sales that normal goods earn, found from recent accounts.' },
  { term: 'Mark-up', definition: 'Gross profit as a percentage of cost.' },
  { term: 'Salvage', definition: 'Goods saved from a fire, at what they are worth now.' },
  { term: 'Average clause', definition: 'A term of a policy that cuts a claim in the ratio of the sum insured to the value of the goods when too little was insured.' },
  { term: 'Under-insurance', definition: 'Insuring goods for less than they are worth.' },
  { term: 'Sum insured', definition: 'The amount of the policy; the most that can be paid under it.' },
  { term: 'Abnormal goods', definition: 'Goods, such as slow-moving or damaged ones, that no longer fetch the usual rate of profit.' },
  { term: 'Goods in transit', definition: 'Goods sent by the supplier that have not yet arrived.' },
  { term: 'Goods on approval', definition: 'Goods sent to a customer who may still return them. They are not sold until accepted.' },
  { term: 'Restoring the sum insured', definition: 'Paying a further premium so that the policy is back at its first amount after a claim.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P06',
    unitId: 'P06-M7',
    unitTitle: 'Insurance claim for loss of stock and loss of profit',
    title: 'Insurance claim for loss of stock',
    summary:
      'Estimating the stock on the date of a fire through a Memorandum Trading Account: the usual rate of gross profit, purchases and sales put right, stock valued away from cost, slow-moving goods and changed prices. Then salvage, the average clause and a second fire under one policy.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
