/**
 * A58 Repossession, hire purchase trading, and instalment sales: the topic pack. Default in the books of both parties, goods taken
 * back in part, trading in many small articles under the debtors, stock and debtors and final accounts methods, and sales by instalments.
 */
import { hireSchedule, hireTrading } from '@/engine/accounting/hirePurchase';
import { formatRupees as r } from '@/engine/math/money';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';

const T = 'A58';

const concepts: Concept[] = [
  { id: 'c1', title: 'Default and full repossession', oneLiner: 'The buyer gives up the asset and is freed from the debt. The difference is the loss.', links: ['c2', 'c3'] },
  { id: 'c2', title: 'Goods repossessed in the seller’s books', oneLiner: 'Taken in at the sum due, then repaired and sold again. The account shows the result.', links: ['c1', 'c6'] },
  { id: 'c3', title: 'Partial repossession', oneLiner: 'Some goods go back at an agreed value, and the rest stay with the buyer and in the debt.', links: ['c1', 'c2'] },
  { id: 'c4', title: 'Hire purchase trading: debtors system', oneLiner: 'One account at hire purchase price. Reserves take out the profit on instalments not yet due.', links: ['c5', 'c6'] },
  { id: 'c5', title: 'Stock and debtors system', oneLiner: 'Separate accounts follow the goods from shop to customer to debtor to cash.', links: ['c4'] },
  { id: 'c6', title: 'Goods taken back in trading', oneLiner: 'Loss = unpaid instalments on the goods − what the goods are worth.', links: ['c4', 'c2'] },
  { id: 'c7', title: 'Instalment sale', oneLiner: 'The buyer owns the goods from delivery. The seller has only a claim for the money.', links: ['c1'] },
];

// ---------------------------------------------------------------- the worked examples

/** Bhoomi Works takes four like looms on 1 April 2024, pays one instalment, and fails to pay the second. */
export const LOT = { each: 1_00_000, count: 4, back: 2, down: 1_00_000, rate: 10, pay: [1_30_000, 1_20_000, 1_10_000], mine: 10, theirs: 20 } as const;
export const lines = hireSchedule(LOT.each * LOT.count - LOT.down, LOT.rate, LOT.pay);
export const due = (lines[1]?.open ?? 0) + (lines[1]?.interest ?? 0);
const left = (count: number, d: number) => (count * LOT.each * (100 - d) ** 2) / 10_000;
export const bookAll = left(LOT.count, LOT.mine);
export const bookBack = left(LOT.back, LOT.mine);
export const agreed = left(LOT.back, LOT.theirs);
/** The seller's costs and sale if all four come back. */
export const RESALE = { repairs: 15_000, sold: 2_50_000 } as const;

/** Ajanta Stores: a year of selling small articles on hire purchase at cost plus 25%. */
export const TRADE = { markUp: 25, openHire: 2_50_000, openDue: 20_000, closeDue: 30_000, sent: 6_00_000, cash: 5_60_000, takenNotDue: 15_000, takenDue: 0, value: 9000, expenses: 0 } as const;
export const year = hireTrading(TRADE);

const n = (x: number) => r(x).replace('₹ ', '');
const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c3',
    difficulty: 'easy',
    text: 'Suppose the seller had allowed ₹ 1,40,000 for the two looms taken from Bhoomi Works. How much would Bhoomi Works still owe?',
    hints: ['₹ 2,20,000 was due just before the looms were taken back.'],
    working: '₹ 2,20,000 − ₹ 1,40,000 = ₹ 80,000.',
    explanation: 'The debt falls by the value allowed.',
    choices: [
      ['₹ 58,000', 'Deducted the book value of ₹ 1,62,000.', 'The seller allows only the agreed value.', 'key'],
      ['₹ 60,000', 'Left out the unpaid interest.', '₹ 2,20,000 was due with it.'],
      '₹ 80,000',
      ['₹ 1,10,000', 'Took half the debt for half the looms.', 'The debt falls by the value allowed, not in step with the number.'],
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'medium',
    text: 'Suppose Ajanta Stores had received ₹ 10,000 less from customers, so that debtors at the end were ₹ 40,000. All else is the same. What would the profit be?',
    hints: ['How much would have fallen due in the year?'],
    working: 'Fell due: ₹ 5,50,000 + ₹ 40,000 − ₹ 20,000 = ₹ 5,70,000, as before. The profit stays at ₹ 1,11,000.',
    explanation: 'Profit follows the instalments that fall due, and these have not changed.',
    choices: [
      ['₹ 1,01,000', 'Took the missing cash as a loss.', 'The customers still owe it.', 'key'],
      '₹ 1,11,000',
      ['₹ 1,09,000', 'Took off the profit in the missing cash.', 'The instalments have fallen due, so their profit is counted.'],
      ['₹ 1,13,000', 'Added the profit in the larger debtors.', 'Debtors are higher and cash is lower by the same sum.'],
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**When the buyer stops paying**',
      'Under hire purchase the seller owns the goods until the last instalment. So if an instalment is missed, the seller can take them back. That is **repossession**. What the buyer has paid is not returned. The seller may take all the goods, or only some.',
      '',
      'Before any entry for the goods, bring both sides up to the day of repossession:',
      '- charge **depreciation** in the buyer’s books,',
      '- add the **interest** of the period to the debt, although it is not paid.',
      '',
      'If all the goods go back in full settlement, the buyer closes both accounts. The debt is transferred to the Asset Account, and what is left there goes to Profit and Loss: a loss if the book value is higher than the debt, a gain if it is lower.',
    ].join('\n'),
  },
  {
    type: 'example',
    title: 'Worked example: four looms, all or some of them taken back',
    md: [
      `Bhoomi Works takes four like looms on 1 April 2024, each with a cash price of ${r(LOT.each)}. It pays ${r(LOT.down)} on delivery. Instalments of ${n(LOT.pay[0])}, ${n(LOT.pay[1])} and ${n(LOT.pay[2])} are due on 31 March of the next three years, with interest at ${LOT.rate}%. It depreciates at ${LOT.mine}% on the reducing balance. The second instalment, due on 31 March 2026, is not paid.`,
      '',
      `**Debt.** ${n(3_00_000)} + ${n(lines[0]?.interest ?? 0)} − ${n(LOT.pay[0])} = ${n(lines[1]?.open ?? 0)} on 1 April 2025. With interest of ${n(lines[1]?.interest ?? 0)}, ${r(due)} is due on 31 March 2026.`,
      `**Looms.** 4,00,000 less 10%, twice = ${r(bookAll)}.`,
      '',
      `**All taken back in full settlement.** Loss: ${n(bookAll)} − ${n(due)} = **${r(bookAll - due)}**.`,
      '',
      `**Two taken back**, valued by agreement at cash price less ${LOT.theirs}% a year on the reducing balance. The table shows both cases.`,
    ].join('\n'),
    table: {
      caption: 'Books of Bhoomi Works on 31 March 2026',
      head: ['Particulars', 'All four ₹', 'Two of four ₹'],
      rows: [
        ['Book value of the looms taken back', n(bookAll), n(bookBack)],
        ['Less: Debt settled, or value allowed', n(due), n(agreed)],
        ['**Loss to Profit and Loss**', `**${n(bookAll - due)}**`, `**${n(bookBack - agreed)}**`],
        ['Looms kept, at book value', 'Nil', n(bookAll - bookBack)],
        ['Still owed to the seller', 'Nil', n(due - agreed)],
      ],
    },
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'text',
    md: [
      '**The seller, and a trade in small articles**',
      `The seller debits **Goods Repossessed** and credits the buyer, with the balance due or with the agreed value. If all the goods go back in full settlement but are valued below the balance due, the seller enters that value and writes the rest of the buyer’s balance off to Profit and Loss. Carriage and repairs are added, and the resale is credited. If all the looms come back at ${r(due)}, cost ${r(RESALE.repairs)} to repair and sell for ${r(RESALE.sold)}, the profit is ${r(RESALE.sold - RESALE.repairs - due)}. Goods still unsold at the year end are stock, and are not carried above what they can bring in.`,
      '',
      'A shop that sells hundreds of fans on hire purchase does not work out interest for each. It treats interest and trading profit together as one **load** on cost, and counts profit **as instalments fall due**. Three words matter:',
      '- **Hire purchase stock** (stock with customers): instalments not yet due.',
      '- **Hire purchase debtors**: instalments due but not received.',
      '- **Stock reserve**: the load in hire purchase stock. At cost plus 25% it is 25 out of 125, or one-fifth of the price.',
      '',
      `Take Ajanta Stores for the year ended 31 March 2026. With ${r(TRADE.cash)} received and debtors going from ${n(TRADE.openDue)} to ${n(TRADE.closeDue)}, the instalments that fell due are 5,60,000 + 30,000 − 20,000 = ${r(year.matured)}. Goods with ${r(TRADE.takenNotDue)} not yet due were taken back and are worth ${r(TRADE.value)}. Closing stock with customers: 2,50,000 + 6,00,000 − 5,70,000 − 15,000 = ${r(year.closeHire)}.`,
    ].join('\n'),
  },
  {
    type: 'table',
    table: {
      caption: 'Hire Purchase Trading Account of Ajanta Stores, year ended 31 March 2026 (debtors system)',
      head: ['Dr. Particulars', '₹', 'Cr. Particulars', '₹'],
      rows: [
        ['To Hire Purchase Stock, opening', n(TRADE.openHire), 'By Stock Reserve, opening (one-fifth)', n(year.load(TRADE.openHire))],
        ['To Hire Purchase Debtors, opening', n(TRADE.openDue), 'By Goods Sent on Hire Purchase, load', n(year.load(TRADE.sent))],
        ['To Goods Sent on Hire Purchase', n(TRADE.sent), 'By Bank, received from customers', n(TRADE.cash)],
        ['To Stock Reserve, closing (one-fifth)', n(year.load(year.closeHire)), 'By Goods Repossessed, at value', n(TRADE.value)],
        ['To Profit and Loss', n(year.profit), 'By Hire Purchase Stock, closing', n(year.closeHire)],
        ['—', '—', 'By Hire Purchase Debtors, closing', n(TRADE.closeDue)],
        ['**Total**', `**${n(1_034_000)}**`, '**Total**', `**${n(1_034_000)}**`],
      ],
    },
  },
  {
    type: 'text',
    md: [
      '**Stock and debtors system**',
      'The same figures can be kept in several accounts. Goods move from one to the next:',
      '- **Shop Stock** at cost: purchases in, goods sent out.',
      '- **Hire Purchase Stock** at price: goods sent in, instalments falling due out, goods taken back out.',
      '- **Hire Purchase Debtors**: instalments falling due in, cash out.',
      '- **Hire Purchase Adjustment**: the loads and the loss on goods taken back. Its balance is the profit.',
      '',
      `For Ajanta Stores the loss is 15,000 − 9,000 = ${r(year.loss)}. The Adjustment Account is credited with ${n(year.load(TRADE.openHire))} and ${n(year.load(TRADE.sent))}, and debited with ${n(year.load(year.closeHire))} and ${n(year.loss)}. The balance is **${r(year.profit)}**, as before. If instalments on the goods taken back were due but unpaid, they are part of the loss too.`,
      '',
      '**Final accounts method**',
      'This is an ordinary Trading Account with every stock at cost, so it needs no reserves. The sales are the instalments that fell due. Credit them with the goods taken back, at value, and the closing stocks. Debit the opening stocks, purchases, expenses, and any instalments that were due on the goods taken back, as these will not be received. For Ajanta Stores, with goods sent out in place of purchases and shop stocks: 5,70,000 + 9,000 + 2,12,000 − 2,00,000 − 4,80,000 = 1,11,000.',
      '',
      'All three suit a shop with many small sales, and they are what questions ask for. They spread the profit on goods over the instalments. AS 19, for companies, wants that profit in the year of the sale, and interest over the time of the credit.',
    ].join('\n'),
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'text',
    md: [
      '**Instalment sale**',
      'Here the price is paid over time as well, but it is an outright sale. The buyer **owns the goods from delivery**. The buyer may sell them, bears the loss if they burn, and cannot return them to end the debt. If payments stop, the seller cannot take the goods. The seller can only sue for the money.',
      '',
      'The buyer debits the asset with the cash price and **Interest Suspense** with all the interest, and credits the seller with the total price. The seller debits the buyer with the total price, and credits Sales with the cash price and **Interest Suspense** with the interest. Each year both move that year’s interest out of suspense: the buyer to expense, the seller to income. AS 9 says the same for the seller: the price without interest is revenue on the day of sale, and interest is earned in proportion to the balance unpaid.',
      '',
      'In both Balance Sheets the suspense balance is deducted from the sum still payable, which leaves the cash price owed.',
    ].join('\n'),
  },
  {
    type: 'why',
    md: [
      '**Why does the buyer lose more than the machine is worth to the seller?**',
      `Bhoomi Works kept its looms at ${LOT.mine}% depreciation, the seller valued them at ${LOT.theirs}%. Neither is wrong. The buyer’s books spread the cost over a long life of use. The seller has to move the looms, clean them and find another customer. The loss of ${r(bookBack - agreed)} is the price of ending the use early.`,
      'The instalments paid are not a new loss. They were recorded as interest and as part of the cost of the looms when they were paid.',
    ].join('\n'),
  },
];

// ---------------------------------------------------------------- cards

const card = cardMaker(T);

const cards = [
  card('c1', 'Repossession', 'The seller takes the goods back because the buyer has stopped paying. Instalments received are kept.', 'Four looms taken back after one instalment.', 'Expecting the instalments to be returned.'),
  card('c1', 'Before the goods go back', 'Charge depreciation on the asset and interest on the debt up to that day.', 'Interest ₹ 20,000 is added although it is unpaid.', 'Leaving out interest because the instalment was missed.'),
  card('c1', 'Buyer’s loss on full repossession', 'Book value of the asset − debt that ends.', '3,24,000 − 2,20,000 = 1,04,000.', 'Adding up the instalments paid.'),
  card('c2', 'Goods Repossessed Account', 'Debit: value taken in, carriage, repairs. Credit: resale. Balance: profit or loss.', '2,20,000 + 15,000 against 2,50,000: profit 15,000.', 'Charging the repairs elsewhere.'),
  card('c2', 'Value of goods taken back in full settlement', 'The balance of the buyer’s account, interest to date included, unless a value is stated.', '2,00,000 + 20,000 = 2,20,000.', 'Taking the unpaid instalment as the value.'),
  card('c2', 'Goods taken back and valued below the sum due', 'Goods Repossessed takes the value stated. In full settlement, the rest of the buyer’s balance is written off to Profit and Loss.', '2,20,000 due, value 1,90,000: 30,000 written off.', 'Keeping the rest as a debt of the buyer.'),
  card('c3', 'Partial repossession: value allowed', 'Cash price of the goods taken back, less depreciation at the rate agreed with the seller.', '2,00,000 less 20%, twice = 1,28,000.', 'Using the buyer’s own rate.'),
  card('c3', 'Partial repossession: buyer’s loss', 'Book value of the goods taken back − value allowed.', '1,62,000 − 1,28,000 = 34,000.', 'Using the book value of all the goods.'),
  card('c3', 'Partial repossession: what stays', 'The goods kept, at book value, and the debt less the value allowed.', '1,62,000 kept, 92,000 owed.', 'Closing both accounts.'),
  card('c4', 'Hire purchase stock', 'Instalments not yet due on goods with customers.', 'Opening + sent − fallen due − taken back.', 'Mixing it with debtors.'),
  card('c4', 'Instalments that fell due', 'Cash + closing debtors − opening debtors.', '5,60,000 + 30,000 − 20,000 = 5,70,000.', 'Taking the cash as the income.'),
  card('c4', 'Stock reserve', 'The load in hire purchase stock. At cost plus 25% it is 25 ÷ 125 of the price.', '2,65,000 ÷ 5 = 53,000.', 'Taking 25% of the price.'),
  card('c5', 'Stock and debtors system', 'Shop Stock, Hire Purchase Stock, Hire Purchase Debtors and an Adjustment Account in place of one Trading Account.', 'Both systems give 1,11,000.', 'Expecting another profit.'),
  card('c5', 'Hire Purchase Adjustment Account', 'Credit: loads on opening stock and goods sent. Debit: load on closing stock, loss on goods taken back.', '1,70,000 − 53,000 − 6,000 = 1,11,000.', 'Entering goods at full price.'),
  card('c5', 'Final accounts method', 'A Trading Account with all stocks at cost. The sales are the instalments that fell due.', '5,70,000 + 9,000 + 2,12,000 − 2,00,000 − 4,80,000 = 1,11,000.', 'Deducting stock reserves as well.'),
  card('c6', 'Goods taken back in trading', 'Loss = unpaid instalments on them − their value.', '15,000 − 9,000 = 6,000.', 'Deducting the cash received on them.'),
  card('c7', 'Instalment sale', 'Ownership passes on delivery. The unpaid seller can sue for the price but not take the goods.', 'A machine paid for in three yearly sums.', 'Applying the rule of hire purchase.'),
  card('c7', 'Interest Suspense in an instalment sale', 'Holds later interest in both sets of books. It is deducted from the sum payable or receivable.', 'Two instalments less the interest in them.', 'Taking all the interest on the day of sale.'),
];

// ---------------------------------------------------------------- hand-written questions

const written: WrittenQuestion[] = [
  {
    conceptId: 'c1',
    difficulty: 'easy',
    text: 'All the goods are taken back from a hire purchase buyer in full settlement. Their book value is ₹ 1,20,000 and the debt, interest included, is ₹ 1,35,000. What does the buyer record?',
    hints: ['Which is larger, what is given up or what is cancelled?'],
    working: '₹ 1,35,000 − ₹ 1,20,000 = ₹ 15,000, a gain.',
    explanation: 'A debt of ₹ 1,35,000 ends, and an asset of ₹ 1,20,000 is given up for it.',
    choices: [
      ['A loss of ₹ 15,000', 'Expected a loss whenever goods are taken back.', 'Here the debt that ends is larger than the asset.', 'key'],
      'A gain of ₹ 15,000',
      ['A loss of ₹ 1,20,000', 'Wrote off the asset and forgot the debt.', 'The debt ends as well.'],
      ['Neither a gain nor a loss', 'Thought that the goods always settle the debt at book value.', 'The two sums differ.'],
    ],
  },
  {
    conceptId: 'c3',
    difficulty: 'medium',
    text: 'One of two like vans is taken back from a buyer. Each has a book value of ₹ 2,40,000. The seller allows ₹ 1,90,000. The debt before that was ₹ 3,10,000. What do the buyer’s books show afterwards?',
    hints: ['The van that is kept is not touched.'],
    working: 'Van kept: ₹ 2,40,000. Debt: ₹ 3,10,000 − ₹ 1,90,000 = ₹ 1,20,000. Loss: ₹ 50,000.',
    explanation: 'The van that is kept stays at its book value, and the debt falls by the value allowed.',
    choices: [
      ['Van ₹ 1,90,000 and debt ₹ 1,20,000', 'Brought the van that was kept down to the seller’s value.', 'The agreed value is for the van that went back.', 'key'],
      ['Van ₹ 2,40,000 and debt ₹ 70,000', 'Deducted the book value from the debt.', 'The seller allows ₹ 1,90,000 only.'],
      ['Van ₹ 2,90,000 and debt ₹ 1,20,000', 'Added the loss to the van that was kept.', 'A loss goes to Profit and Loss.'],
      'Van ₹ 2,40,000 and debt ₹ 1,20,000',
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'medium',
    text: 'The hire purchase price is cost plus 60%. Stock with customers, at hire purchase price, was ₹ 1,60,000 at the start of the year and ₹ 2,40,000 at the end. What is the net effect of the two stock reserves on profit?',
    hints: ['The load is 60 parts out of 160.'],
    working: 'Opening: ₹ 60,000, credited. Closing: ₹ 90,000, debited. Net: ₹ 30,000 less profit.',
    explanation: 'The reserve grows by ₹ 30,000, so profit falls by that sum.',
    choices: [
      ['It is ₹ 48,000 lower', 'Took 60% of the price as the load.', 'The percentage is on cost: 60 out of 160.', 'key'],
      ['It is ₹ 30,000 higher', 'Turned the two reserves round.', 'The closing reserve is a debit, and it is the larger.'],
      ['It is ₹ 90,000 lower', 'Left out the opening reserve.', 'It is credited to the same account.'],
      'It is ₹ 30,000 lower',
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'complex',
    text: 'An article costs ₹ 9,000 and is sold on hire purchase for ₹ 12,000 in twelve equal instalments. Five have been paid, two are due and unpaid, and five are not yet due when it is taken back. It is worth ₹ 4,000. What is the loss on goods taken back, at the instalments unpaid?',
    hints: ['How many instalments will never be received?'],
    working: 'Unpaid: 7 × ₹ 1,000 = ₹ 7,000. Loss: ₹ 7,000 − ₹ 4,000 = ₹ 3,000.',
    explanation: 'Both the two that are due and the five that are not yet due are lost. The article makes good ₹ 4,000.',
    choices: [
      ['₹ 1,000', 'Left out the two instalments that were due.', 'They will not be received either.', 'key'],
      ['₹ 5,000', 'Compared the cost of the article with its value.', 'The question measures the loss at the instalments unpaid.'],
      '₹ 3,000',
      ['₹ 2,000', 'Deducted the instalments paid from those unpaid.', 'What was paid is kept and does not enter the loss.'],
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'medium',
    text: 'A shop buys a freezer and pays in four yearly sums. After the first payment the freezer is destroyed in a fire. It was not insured. Under which kind of agreement does the shop, as owner, clearly bear the loss and still owe the later payments?',
    hints: ['Who owned the freezer on the day of the fire?'],
    working: 'In an instalment sale the ownership, and the risk with it, passed on delivery.',
    explanation: 'It was the shop’s own freezer. The price is owed whatever happens to it.',
    choices: [
      ['Hire purchase', 'Took the buyer under hire purchase as the owner.', 'The seller owns the goods until the last payment.', 'key'],
      'Instalment sale',
      ['Both, as delivery is at once in each', 'Tied ownership to delivery in both.', 'Under hire purchase it passes with the last payment.'],
      ['Neither, as the price is not yet paid', 'Tied ownership to payment in both.', 'In an instalment sale it passes on delivery.'],
    ],
  },
  {
    conceptId: 'c2',
    difficulty: 'complex',
    text: 'A hire purchase buyer owes ₹ 1,76,000, interest included, when the seller takes back all the goods in full settlement. The seller values them at ₹ 1,30,000, spends ₹ 12,000 on repairs and sells them for ₹ 1,58,000. What do the default and the resale add to or take from the seller’s profit in all?',
    hints: ['The value does not cover the whole debt. What happens to the rest?'],
    working: 'Written off: ₹ 1,76,000 − ₹ 1,30,000 = ₹ 46,000. Resale: ₹ 1,58,000 − ₹ 1,30,000 − ₹ 12,000 = ₹ 16,000 profit. In all: a loss of ₹ 30,000.',
    explanation: 'Goods Repossessed starts at ₹ 1,30,000, and ₹ 46,000 of the debt is written off. The profit of ₹ 16,000 on resale makes up a part of it.',
    choices: [
      ['They add ₹ 16,000', 'Counted the resale and forgot the debt that is written off.', 'The settlement ends the whole debt, and the goods cover only a part of it.', 'key'],
      ['They take away ₹ 18,000', 'Left out the repairs.', 'The repairs of ₹ 12,000 are part of the cost of the goods sold.'],
      ['They take away ₹ 62,000', 'Treated the result of the resale as a loss.', 'The goods were sold for more than their value and the repairs.'],
      'They take away ₹ 30,000',
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

// ---------------------------------------------------------------- ladder

const ladder = [
  lessonLevel(T, 1, 'Lesson: when payments stop'),
  cardsLevel(T, 2, 'Cards: goods taken back, loads and reserves'),
  questionLevel(T, 3, 'recognition', 'Know the ideas', 10, 0.8, { templateIds: ['A58.true-when-the-buyer-defaults', 'A58.match-account-and-content', 'A58.entry-for-goods-taken-back', 'A58.tf-instalment-sale'], handwrittenIds: hwIds(T, 1) }),
  questionLevel(T, 4, 'practice', 'First figures', 10, 0.7, { templateIds: ['A58.loss-when-goods-are-taken-back', 'A58.result-on-resale', 'A58.value-of-the-machines-taken-back', 'A58.stock-reserve', 'A58.instalments-that-fell-due'] }),
  questionLevel(T, 5, 'guided', 'Goods taken back, step by step', 8, 0.7, { templateIds: ['A58.amount-due-when-goods-are-taken-back', 'A58.loss-on-the-machines-taken-back', 'A58.debt-left-after-some-goods-are-taken-back', 'A58.loss-on-goods-taken-back-in-trading'] }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Trading on hire purchase', 10, 0.7, { templateIds: ['A58.true-the-trading-account', 'A58.profit-on-hire-purchase-trading', 'A58.goods-sent-out-on-hire', 'A58.closing-stock-with-customers', 'A58.statements-on-the-stock-and-debtors-system'], handwrittenIds: hwIds(T, 3) }),
  questionLevel(T, 7, 'medium', 'Repossession and instalment sales', 10, 0.7, { templateIds: ['A58.hire-purchase-or-instalment-sale', 'A58.instalment-debtor-in-the-balance-sheet', 'A58.debt-left-after-some-goods-are-taken-back', 'A58.loss-on-the-machines-taken-back', 'A58.amount-due-when-goods-are-taken-back'], handwrittenIds: hwIds(T, 2, 5) }),
  questionLevel(T, 8, 'complex', 'Harder questions', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 4, 6) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 180 }),
];

const glossary = [
  { term: 'Default', definition: 'Failure to pay an instalment when it is due.' },
  { term: 'Repossession', definition: 'Taking back goods sold on hire purchase because the buyer has stopped paying.' },
  { term: 'Partial repossession', definition: 'Taking back some of the goods, at an agreed value, and leaving the rest with the buyer.' },
  { term: 'Goods Repossessed Account', definition: 'The seller’s account for goods taken back: their value and costs against what they fetch.' },
  { term: 'Hire purchase stock', definition: 'Goods with customers, at the instalments that are not yet due.' },
  { term: 'Hire purchase debtors', definition: 'Customers’ instalments that have fallen due but have not been received.' },
  { term: 'Load', definition: 'The part of the hire purchase price that is above cost.' },
  { term: 'Stock reserve', definition: 'The load in stock with customers, held back as profit not yet earned.' },
  { term: 'Debtors system', definition: 'Finding the profit of hire purchase trading in one Hire Purchase Trading Account.' },
  { term: 'Stock and debtors system', definition: 'Finding the same profit through separate accounts for shop stock, stock with customers, debtors and adjustment.' },
  { term: 'Final accounts method', definition: 'Finding the profit of hire purchase trading in a Trading Account with all stocks at cost and the instalments that fell due as sales.' },
  { term: 'Instalment sale', definition: 'An outright sale in which the price is paid over time. The buyer owns the goods from delivery.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P06',
    unitId: 'P06-M8',
    unitTitle: 'Hire purchase and instalment sale',
    title: 'Repossession, hire purchase trading, and instalment sales',
    summary:
      'What both parties record when the buyer stops paying and the goods are taken back, in full or in part. Then the profit of a shop that sells many small articles on hire purchase, by the debtors system, the stock and debtors system and the final accounts method, and how an instalment sale differs.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
