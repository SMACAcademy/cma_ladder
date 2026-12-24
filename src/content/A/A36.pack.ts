/**
 * A36 Consignment, invoice price, losses and commission: the topic pack. The accounts of both parties, the four places
 * where loading comes out, normal and abnormal losses together, valuing unsold goods, who bears bad debts, advances
 * and bills, and working back from the account sales.
 */
import { consignmentResult } from '@/engine/accounting/consignment';
import { formatRupees as r } from '@/engine/math/money';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';

const T = 'A36';

const concepts: Concept[] = [
  { id: 'c1', title: 'Documents and accounts of both parties', oneLiner: 'The consignor keeps the result. The consignee records only money, debts and commission.', links: ['c5', 'c6'] },
  { id: 'c2', title: 'Taking out the loading', oneLiner: 'Loading comes out on the side opposite to the goods: in opening stock, goods sent, losses and closing stock.', links: ['c4', 'c7'] },
  { id: 'c3', title: 'Normal and abnormal loss together', oneLiner: 'Good units bear the normal loss. An abnormal loss leaves with the cost it had gathered by then.', links: ['c4'] },
  { id: 'c4', title: 'Unsold goods and goods in transit', oneLiner: 'Cost with expenses up to where the goods are now, or net realisable value if lower.', links: ['c2', 'c3'] },
  { id: 'c5', title: 'Commission and bad debts', oneLiner: 'Whoever carries the risk of the credit customers keeps their accounts and bears the bad debts.', links: ['c1', 'c6'] },
  { id: 'c6', title: 'Advances, bills and the final draft', oneLiner: 'An advance is a debt to the consignee until goods are sold. A deposit follows the unsold goods.', links: ['c1', 'c7'] },
  { id: 'c7', title: 'The full account, and working back', oneLiner: 'The account at invoice price and the working at cost must give one profit.', links: ['c2', 'c6'] },
];

// ---------------------------------------------------------------- the worked example

/** Revathi Stores sends cookers to Anil at 25% above cost. */
export const LOT = { units: 200, unitCost: 800, invoice: 1000, freight: 4000, lost: 10, claim: 5000, inward: 1900, rent: 1500, cash: 100, cashPrice: 1050, credit: 50, creditPrice: 1100, bad: 2200, rate: 7, bill: 60_000 } as const;
const sold = LOT.cash + LOT.credit;
export const SALES = LOT.cash * LOT.cashPrice + LOT.credit * LOT.creditPrice;
export const FEE = (SALES * LOT.rate) / 100;
export const RESULT = consignmentResult({ units: LOT.units, unitCost: LOT.unitCost, consignorExpenses: LOT.freight, consigneeInward: LOT.inward, lostInTransit: LOT.lost, unitsSold: sold, sales: SALES, consigneeSelling: LOT.rent, commission: FEE });
export const DRAFT = SALES - LOT.inward - LOT.rent - FEE - LOT.bill;
const load = LOT.invoice - LOT.unitCost;
const sentAt = LOT.units * LOT.invoice;
const lossAt = RESULT.transitLoss + LOT.lost * load;
const stockAt = RESULT.stock + RESULT.unsold * load;
export const TOTAL = SALES + LOT.units * load + lossAt + stockAt;

const n = (x: number) => r(x).replace('₹ ', '');
const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c2',
    difficulty: 'easy',
    text: 'Unsold cookers stand on the credit side of the Consignment Account at invoice price. On which side does their loading come out, and why?',
    hints: ['The two entries together must leave the stock at cost.'],
    working: 'Credit of stock at invoice price, less a debit for the loading, leaves a net credit at cost.',
    explanation: 'On the debit side, so that only the cost of the unsold goods is left as a credit.',
    choices: [
      ['On the credit side, like the loading in the goods sent', 'Used one rule for all goods.', 'Goods sent are a debit, so their loading is a credit. Unsold stock is itself a credit.', 'key'],
      'On the debit side, opposite to the stock itself',
      ['On neither side, as the goods have not been sold yet', 'Thought that loading matters only at a sale.', 'If it stayed, the profit would include an amount not yet earned.'],
      ['On neither side, as only the Profit and Loss Account is affected', 'Looked in the wrong account.', 'The profit is found in the Consignment Account, so it has to be right there.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'medium',
    text: `In the worked example, suppose Anil earned the 5% only and no del credere commission. The credit customer still fails to pay ${r(LOT.bad)}. How would the profit on consignment change?`,
    hints: ['Two things change: one cost falls away, and one loss moves.'],
    working: `The 2% saved is ${r(SALES)} × 2% = ${r((SALES * 2) / 100)}. The bad debt of ${r(LOT.bad)} now falls on Revathi Stores. The profit rises by ${r((SALES * 2) / 100 - LOT.bad)}.`,
    explanation: `The profit is ${r((SALES * 2) / 100 - LOT.bad)} higher: a commission of ${r((SALES * 2) / 100)} is saved, and a bad debt of ${r(LOT.bad)} is borne.`,
    choices: [
      [`It falls by ${r(LOT.bad)}`, 'Counted the bad debt alone.', 'The commission of 2% is saved at the same time.', 'key'],
      [`It rises by ${r((SALES * 2) / 100)}`, 'Counted the saving alone.', 'Without the del credere commission the consignor bears the bad debt.'],
      `It rises by ${r((SALES * 2) / 100 - LOT.bad)}`,
      ['It does not change', 'Left the risk with the consignee.', 'The consignee carries the risk only when paid for it.'],
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**What you know already**',
      'A consignor sends goods to a consignee, who sells them as an agent for a commission. The goods stay the property of the consignor until they are sold. So the sending is no sale, the unsold goods are the consignor’s stock, and the whole profit or loss is the consignor’s.',
      '',
      'Two papers travel between them:',
      '- The **proforma invoice** goes out with the goods. It tells the consignee the quantity and the price to aim at.',
      '- The **account sales** comes back. It shows sales, expenses, commission, advances and the balance sent.',
      '',
      '**What this topic adds**',
      'Goods at invoice price with losses on the way, two kinds of loss in one lot, customers who do not pay, bills and deposits, and accounts from which a figure is missing.',
    ].join('\n'),
  },
  {
    type: 'table',
    table: {
      caption: 'Who records what? It depends on the del credere commission',
      head: ['Event', 'Consignor, with del credere', 'Consignor, without it', 'Consignee, with del credere', 'Consignee, without it'],
      rows: [
        ['Credit sale', 'Consignee Dr. To Consignment', 'Consignment Debtors Dr. To Consignment', 'Consignment Debtors Dr. To Consignor', 'No entry, or a note'],
        ['Customer pays', 'No entry', 'Consignee Dr. To Consignment Debtors', 'Bank Dr. To Consignment Debtors', 'Bank Dr. To Consignor'],
        ['Customer fails', 'No entry', 'Consignment Dr. To Consignment Debtors', 'Commission Dr. To Consignment Debtors', 'No entry'],
      ],
    },
  },
  {
    type: 'text',
    md: [
      'Read the table as one rule: **whoever carries the risk keeps the debtors**. A bad debt reaches the Commission Account of the consignee, often by way of a Bad Debts Account.',
      '',
      'Some consignees also keep a **Consignment Inward Account** to follow the goods they hold. It is a record for themselves. The goods are not a purchase.',
      '',
      '**Three commissions**',
      '- **Ordinary commission** is a percentage of all sales.',
      '- **Del credere commission** pays for the risk of bad debts. It is worked on all sales, cash sales included, unless the agreement limits it to credit sales.',
      '- **Over-riding commission** rewards a price above a set level, or sales beyond a target. Read its base with care: all sales, or only the surplus. On goods of ₹ 80,000 at invoice price sold for ₹ 92,000, a commission of 20% on the surplus is ₹ 2,400.',
      '',
      '**Loading comes out in four places**',
      'Goods sent at 25% above cost carry a loading of 25 ÷ 125, or one fifth, of the invoice price. Whatever is entered at invoice price needs a second entry for the loading, **on the opposite side**:',
      '- Opening stock is a debit. Its loading: Stock Reserve Dr. To Consignment.',
      '- Goods sent are a debit. Their loading: Goods Sent on Consignment Dr. To Consignment.',
      '- An abnormal loss is a credit. Its loading: Consignment Dr. To Abnormal Loss.',
      '- Closing stock is a credit. Its loading: Consignment Dr. To Stock Reserve.',
      '',
      'Freight and other expenses have no loading in them.',
    ].join('\n'),
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'example',
    title: 'Worked example: the books of Revathi Stores',
    md: [
      `Revathi Stores sends ${LOT.units} cookers that cost ${r(LOT.unitCost)} each to Anil, at an invoice price of ${r(LOT.invoice)}, and pays freight of ${r(LOT.freight)}. On the way ${LOT.lost} cookers are destroyed; the insurer pays ${r(LOT.claim)}. Anil pays ${r(LOT.inward)} for unloading and carriage and ${r(LOT.rent)} for godown rent. Anil sells ${LOT.cash} for cash at ${r(LOT.cashPrice)} and ${LOT.credit} on credit at ${r(LOT.creditPrice)}. The commission is 5% with 2% del credere, on all sales. Anil has accepted a bill for ${r(LOT.bill)} as an advance.`,
      '',
      `**Loss on the way:** ${LOT.lost} × (${n(LOT.invoice)} + 20 freight) = ${r(lossAt)} at invoice price, with a loading of ${r(LOT.lost * load)}. At cost it is ${r(RESULT.transitLoss)}. The insurer pays ${r(LOT.claim)}, so ${r(RESULT.transitLoss - LOT.claim)} goes to the Profit and Loss Account.`,
      `**Unsold stock:** ${RESULT.unsold} × (${n(LOT.invoice)} + 20 + 10) = ${r(stockAt)} at invoice price, with a loading of ${r(RESULT.unsold * load)}. The rent is left out.`,
      `**Check at cost:** sales ${n(SALES)} − commission ${n(FEE)} − rent ${n(LOT.rent)} − ${sold} cookers at ${n(830)} each = ${r(RESULT.profit)}. The same profit.`,
      `**Anil sends:** ${n(SALES)} − ${n(LOT.inward + LOT.rent)} − ${n(FEE)} − ${n(LOT.bill)} = **${r(DRAFT)}**.`,
      '',
      `**In the books of Anil** Revathi Stores is debited with the expenses, commission, bill and draft, and credited with the sales of ${r(SALES)}. A credit customer fails to pay ${r(LOT.bad)}. Anil bears it, so the Commission Account shows ${r(FEE)} − ${r(LOT.bad)} = ${r(FEE - LOT.bad)} of net income. Revathi Stores passes no entry.`,
    ].join('\n'),
    table: {
      caption: 'Consignment Account in the books of Revathi Stores',
      head: ['Particulars', 'Dr ₹', 'Cr ₹'],
      rows: [
        ['To Goods Sent on Consignment', n(sentAt), '—'],
        ['To Bank (freight)', n(LOT.freight), '—'],
        ['To Anil (unloading, rent)', n(LOT.inward + LOT.rent), '—'],
        ['To Anil (commission)', n(FEE), '—'],
        ['To Abnormal Loss (loading)', n(LOT.lost * load), '—'],
        ['To Stock Reserve (loading)', n(RESULT.unsold * load), '—'],
        ['To Profit and Loss (profit)', n(RESULT.profit), '—'],
        ['By Anil (sales)', '—', n(SALES)],
        ['By Goods Sent on Consignment (loading)', '—', n(LOT.units * load)],
        ['By Abnormal Loss', '—', n(lossAt)],
        ['By Consignment Stock', '—', n(stockAt)],
        ['Total', n(TOTAL), n(TOTAL)],
      ],
    },
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'steps',
    title: 'Two losses in one lot',
    steps: [
      { title: 'Ask where the accident happened', md: '**On the way:** value the lost goods first, at cost and the consignor’s expenses for the quantity sent. Take that sum out.' },
      { title: 'Add what was spent to bring in the rest', md: 'Unloading, import duty, carriage to the godown. These belong only to goods that arrived.' },
      { title: 'Take off the normal loss', md: 'Reduce the quantity, not the value. The good quantity bears the whole cost.' },
      { title: 'An accident in the godown', md: 'If a normal loss came first, the abnormal loss is valued at the raised cost of a good unit. A problem should say which came first.' },
      { title: 'An example', md: 'A consignor sends 1,000 litres of oil at ₹ 140 a litre and pays freight of ₹ 6,000. The consignee pays ₹ 1,000 for unloading. In the godown 20 litres leak away, and later 50 litres are stolen. Cost up to the godown: ₹ 1,47,000. A good litre costs ₹ 1,47,000 ÷ 980 = **₹ 150**, so the theft is 50 × ₹ 150 = **₹ 7,500**. If the 50 litres had been lost on the way, they would have been valued at 50 × ₹ 146 = ₹ 7,300, with no share of the unloading or the leakage.' },
      { title: 'Value the stock', md: 'Quantity left × cost of a good unit. Compare it with net realisable value: selling price less commission and other costs still to come.' },
    ],
  },
  {
    type: 'text',
    md: [
      '**Advances, bills and deposits**',
      'An advance, in money or by a bill, is credited to the consignee and deducted in the final settlement. If the consignor discounts the bill, the discount is a cost of finance and goes to the Profit and Loss Account, not to the consignment.',
      'A **security deposit** is tied to the goods. Suppose it is 40% of the invoice price, and goods of ₹ 50,000 at invoice price are unsold. Then ₹ 20,000 stays to the credit of the consignee, and only the rest is set off.',
      '',
      '**Working back**',
      'Papers get lost, and problems hide figures. Two rules open most of them:',
      '- Final draft + advances + expenses + bad debts borne by the consignor = sales less commission. With 5% commission this is 95% of the sales.',
      '- Goods sold above invoice price come down to invoice price first, and then to cost. Add the unsold goods at cost to find the goods sent.',
    ].join('\n'),
  },
  {
    type: 'why',
    md: [
      '**Why send goods at a price above cost and then remove the difference again?**',
      'The invoice price keeps the cost secret from the consignee and suggests the price to ask. It also lets the consignor check the goods: at the end, goods sold, lost, returned and unsold, all at invoice price, must add up to the goods sent.',
      '',
      'But an invoice price is only a wish. Until a customer buys, no profit is earned. That is why each figure at invoice price has a partner that brings it back to cost.',
    ].join('\n'),
  },
];

// ---------------------------------------------------------------- cards

const card = cardMaker(T);

const cards = [
  card('c1', 'Proforma invoice and account sales: who sends which?', 'The consignor sends the proforma invoice with the goods. The consignee sends the account sales after selling.', 'Invoice: 200 cookers at ₹ 1,000. Account sales: 150 sold, 40 left.', 'Treating the proforma invoice as a bill to be paid.'),
  card('c1', 'Consignment Debtors Account: who opens it?', 'The party that carries the risk: the consignee if a del credere commission is paid, the consignor if not.', 'No del credere: the consignor debits Consignment Debtors with credit sales.', 'Opening it in both sets of books.'),
  card('c1', 'Consignment Inward Account', 'A record that some consignees keep of the goods they hold for others. It is not a purchase.', '100 bags received, 80 sold, 20 returned.', 'Showing the balance as stock of the consignee.'),
  card('c2', 'On which side does loading come out?', 'On the side opposite to the goods.', 'Goods sent are a debit, so their loading is a credit.', 'Crediting the loading in closing stock.'),
  card('c2', 'Loading in an abnormal loss', 'Consignment Dr. To Abnormal Loss, with the loading on the goods lost.', '10 cookers with a loading of ₹ 200 each: ₹ 2,000.', 'Charging the Profit and Loss Account with a loss at invoice price.'),
  card('c2', 'Loading in opening stock on consignment', 'Stock Reserve Dr. To Consignment. The reserve made last year is released.', 'Stock of ₹ 25,000 at 25% above cost: ₹ 5,000 released.', 'Leaving the reserve in the books for ever.'),
  card('c3', 'Accident on the way, then leakage in the godown', 'Take out the accident with cost and freight. Add unloading. Divide by the litres left after leakage.', '1,000 litres, 50 lost on the way, 20 leaked: divide by 930.', 'Letting the good litres bear the accident.'),
  card('c3', 'Theft from the godown after a normal loss', 'Value it at the cost of a good unit, raised by the normal loss.', '₹ 1,47,000 ÷ 980 litres = ₹ 150 a litre.', 'Dividing by the quantity sent.'),
  card('c3', 'Net abnormal loss', 'Cost of the goods lost, less the insurer’s claim and what the damaged goods fetched, plus commission on selling them.', '₹ 8,200 less a claim of ₹ 5,000: ₹ 3,200.', 'Setting the claim against the consignment.'),
  card('c4', 'Goods in transit at the year end', 'Cost and the consignor’s expenses only.', '30 fans at ₹ 1,000 with freight of ₹ 25 each: ₹ 30,750.', 'Adding unloading that was paid for other goods.'),
  card('c4', 'Net realisable value of stock on consignment', 'Expected selling price less commission and other costs still to come. Used if it is below cost.', 'Price ₹ 1,000, commission ₹ 80, delivery ₹ 20: ₹ 900.', 'Taking off freight that has been paid already.'),
  card('c4', 'Which expenses of the consignee enter the value of stock?', 'Those that bring the goods to the godown: unloading, import duty, carriage inward.', 'Rent, advertising and commission stay out.', 'Adding all expenses in the account sales.'),
  card('c5', 'Bad debt with a del credere commission', 'Consignee: Commission Dr. To Consignment Debtors. Consignor: no entry.', 'Commission ₹ 11,200, bad debt ₹ 2,200: net income ₹ 9,000.', 'Deducting the bad debt in the final draft.'),
  card('c5', 'Bad debt without a del credere commission', 'Consignor: Consignment Dr. To Consignment Debtors. It lowers the profit on consignment.', '₹ 2,200 is a loss of the consignor.', 'Taking it out of the ordinary commission.'),
  card('c5', 'On which sales is del credere commission worked?', 'On all sales, unless the agreement limits it to credit sales.', 'Cash ₹ 30,000 and credit ₹ 70,000 at 2%: ₹ 2,000.', 'Leaving out the cash sales because they carry no risk.'),
  card('c5', 'Over-riding commission', 'An extra commission for selling above a set price or beyond a target. The agreement fixes its base.', 'Invoice price ₹ 80,000, sold for ₹ 92,000, 20% of the surplus: ₹ 2,400.', 'Working it on the whole sales when the agreement says on the surplus.'),
  card('c6', 'Discount on the consignee’s bill', 'A finance cost of the consignor, charged to the Profit and Loss Account.', 'A bill of ₹ 60,000 discounted for ₹ 58,800: ₹ 1,200.', 'Debiting it to the Consignment Account.'),
  card('c6', 'Security deposit at the year end', 'Carry forward the part that belongs to the unsold goods. Set off the rest.', '40% of unsold goods of ₹ 50,000: ₹ 20,000.', 'Setting off the whole deposit at once.'),
  card('c7', 'Sales from the final draft', '(Draft + advances + expenses + bad debts of the consignor) ÷ (1 − rate of commission).', '₹ 1,90,000 with 5% commission: ₹ 2,00,000.', 'Adding 5% to ₹ 1,90,000.'),
];

// ---------------------------------------------------------------- hand-written questions

const written: WrittenQuestion[] = [
  {
    conceptId: 'c6',
    difficulty: 'easy',
    text: 'Bina accepted a bill of ₹ 50,000 for a consignor as an advance. The consignor discounted it with a bank for ₹ 49,000. What does Bina record about the discount?',
    hints: ['What does Bina owe, and has it changed?'],
    working: 'Bina still has to pay ₹ 50,000 on the due date, now to the bank. The consignor alone got less by taking the money early.',
    explanation: 'Nothing. The discount of ₹ 1,000 is a finance cost of the consignor.',
    choices: [
      ['Discount of ₹ 1,000 as an expense', 'Charged the consignee with the cost of the consignor.', 'Bina has not borrowed anything from the bank.', 'key'],
      ['A credit of ₹ 1,000 to the consignor', 'Thought that the advance had become smaller.', 'The bill is still for ₹ 50,000.'],
      ['Discount of ₹ 1,000 as an income', 'Took the discount for a rebate.', 'A rebate is given to someone who pays early. Bina has not paid yet.'],
      'Nothing, as Bina still owes ₹ 50,000 on the due date',
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'medium',
    text: 'Chitra earns 6% ordinary commission and 3% del credere commission. Credit sales were ₹ 1,00,000 and cash sales ₹ 1,50,000. Customers failed to pay ₹ 9,000. Was the del credere commission worth its risk to Chitra?',
    conventions: ['Both rates are on total sales.'],
    hints: ['Compare what is earned for the risk with what the risk cost.'],
    working: 'Del credere commission: ₹ 2,50,000 × 3% = ₹ 7,500. Bad debts: ₹ 9,000. The risk cost ₹ 1,500 more than it brought.',
    explanation: 'No. The risk cost ₹ 9,000 and brought ₹ 7,500.',
    choices: [
      ['Yes, by ₹ 13,500, as the commission is ₹ 22,500', 'Counted the ordinary commission too.', 'The 6% would have been earned without the risk.', 'key'],
      ['No, by ₹ 6,000, as it brought ₹ 3,000', 'Worked the rate on credit sales.', 'The rate is on total sales here.'],
      'No, by ₹ 1,500, as it brought ₹ 7,500',
      ['It makes no difference, as the consignor bears the ₹ 9,000', 'Left the risk with the consignor.', 'That risk is just what the del credere commission is paid for.'],
    ],
  },
  {
    conceptId: 'c3',
    difficulty: 'medium',
    text: 'Of 100 crates sent on consignment, 4 were stolen from the railway yard before the consignee took delivery. The insurer paid the full cost and freight. What does the Consignment Account show for the 4 crates?',
    hints: ['Would the profit on the other 96 crates be right without an entry?'],
    working: 'All 100 crates and their freight were debited. The cost and freight of 4 crates must come out by a credit, or the 96 crates would bear them. The claim is then set against the loss outside the consignment.',
    explanation: 'A credit for the cost and freight of the 4 crates.',
    choices: [
      ['Nothing, as the insurer has paid for them', 'Let the claim replace the entry.', 'The claim is credited to the Abnormal Loss Account. The consignment would still bear 100 crates.', 'key'],
      ['A credit for the money received from the insurer', 'Took the claim into the consignment.', 'It happens to be the same sum here, but the claim belongs in the Abnormal Loss Account.'],
      'A credit for their cost and freight, to Abnormal Loss',
      ['A debit for their cost and freight, as a loss', 'Charged the loss to the consignment again.', 'The crates were debited when they were sent.'],
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'complex',
    text: 'A consignor finds that the bookkeeper has treated goods sent to Dinesh as a sale: Dinesh was debited with ₹ 80,000, their cost, and Sales was credited. Dinesh has sold three quarters of the goods for ₹ 78,000 and earns 5%. What is the right profit, and what does the present entry show on the goods?',
    conventions: ['There were no expenses and no losses.'],
    hints: ['Match the sales with the cost of the goods sold.'],
    working: 'Right profit: ₹ 78,000 − 5% (₹ 3,900) − ₹ 60,000 = ₹ 14,100. The present entry puts sales of ₹ 80,000 against goods that cost ₹ 80,000, so it shows no profit at all.',
    explanation: 'The consignment made ₹ 14,100. The books show nothing, and hide unsold goods of ₹ 20,000 in the account of Dinesh.',
    choices: [
      ['A loss of ₹ 5,900, where the books show no profit', 'Set the cost of all the goods against the sales.', 'A quarter of the goods, ₹ 20,000, is unsold stock.', 'key'],
      'A profit of ₹ 14,100, where the books show no profit',
      ['A profit of ₹ 18,000, where the books show no profit', 'Left out the commission.', 'Dinesh earns 5% of ₹ 78,000.'],
      ['A profit of ₹ 14,100, where the books show ₹ 80,000', 'Took the sale without the cost of the goods.', 'The goods sent cost ₹ 80,000 too, and they have left the trading stock.'],
    ],
  },
  {
    conceptId: 'c2',
    difficulty: 'complex',
    text: 'At the year end a consignor forgets only the entry that removes the loading of ₹ 12,000 from unsold goods. All goods are sold in the next year, when the reserve is again forgotten. What happens to the two profits?',
    hints: ['The closing stock of one year is the opening stock of the next.'],
    working: 'Year 1: the stock is credited ₹ 12,000 too high, so the profit is ₹ 12,000 too high. Year 2: the same stock is debited ₹ 12,000 too high, so the profit is ₹ 12,000 too low.',
    explanation: 'The first is ₹ 12,000 too high and the second ₹ 12,000 too low. Over both years they add up correctly.',
    choices: [
      ['Both are ₹ 12,000 too high', 'Repeated the effect of the first year.', 'In the second year the stock stands on the other side of the account.', 'key'],
      ['The first is ₹ 12,000 too high and the second is right', 'Stopped at the first year.', 'The second year starts with stock at too high a value.'],
      ['The first is ₹ 12,000 too low and the second ₹ 12,000 too high', 'Turned the effect round.', 'Closing stock is a credit, so too high a value raises the profit.'],
      'The first is ₹ 12,000 too high and the second ₹ 12,000 too low',
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

// ---------------------------------------------------------------- ladder

const ladder = [
  lessonLevel(T, 1, 'Lesson: consignment in full'),
  cardsLevel(T, 2, 'Cards: entries, losses and values'),
  questionLevel(T, 3, 'recognition', 'Know the accounts', 10, 0.8, {
    templateIds: ['A36.true-accounts-and-documents', 'A36.true-advances-and-bills', 'A36.tf-accounts-and-documents', 'A36.quantity-left-in-the-godown'],
    handwrittenIds: hwIds(T, 1),
  }),
  questionLevel(T, 4, 'practice', 'First figures', 10, 0.7, { kinds: ['mcq'], difficulty: ['easy'] }),
  questionLevel(T, 5, 'guided', 'Entries, step by step', 8, 0.7, {
    templateIds: ['A36.entry-that-removes-the-loading', 'A36.debit-when-goods-are-sold-on-credit', 'A36.debit-in-the-consignees-books', 'A36.match-event-and-entry'],
    handwrittenIds: hwIds(T, 2),
  }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Losses and unsold goods', 10, 0.7, {
    templateIds: ['A36.stock-after-both-kinds-of-loss', 'A36.theft-from-the-godown', 'A36.net-loss-on-damaged-goods', 'A36.goods-still-on-the-way'],
    handwrittenIds: hwIds(T, 3),
  }),
  questionLevel(T, 7, 'medium', 'Loading and commission', 10, 0.7, {
    templateIds: ['A36.net-effect-of-the-loading-entries', 'A36.commission-with-a-share-of-the-surplus', 'A36.loading-in-goods-destroyed', 'A36.entry-that-removes-the-loading'],
  }),
  questionLevel(T, 8, 'complex', 'Whole accounts and missing figures', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 4, 5) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 210 }),
];

const glossary = [
  { term: 'Consignor', definition: 'The owner who sends goods to an agent for sale.' },
  { term: 'Consignee', definition: 'The agent who receives the goods and sells them for a commission.' },
  { term: 'Proforma invoice', definition: 'A statement of the goods and their price that travels with a consignment. It does not ask for payment.' },
  { term: 'Account sales', definition: 'The consignee’s report of sales, expenses, commission, advances and the balance sent.' },
  { term: 'Loading', definition: 'The amount by which the invoice price of consigned goods exceeds their cost.' },
  { term: 'Stock reserve', definition: 'The loading in unsold goods, set aside so that no profit is taken before they are sold.' },
  { term: 'Del credere commission', definition: 'A commission paid to an agent for bearing the loss when credit customers do not pay.' },
  { term: 'Over-riding commission', definition: 'An extra commission for selling above a set price or beyond a target.' },
  { term: 'Consignment Debtors', definition: 'Customers who bought consigned goods on credit, in the books of the party that carries the risk.' },
  { term: 'Non-recurring expense', definition: 'An expense met once to bring the goods to the godown, and so a part of the value of stock.' },
  { term: 'Goods in transit', definition: 'Goods that have been sent but have not arrived by the date of the balance sheet.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P06',
    unitId: 'P06-M2',
    unitTitle: 'Bills of exchange, consignment and joint venture',
    title: 'Consignment: invoice price, losses and commission',
    summary:
      'Consignment accounts of both parties, goods sent at invoice price and the loading in stock, goods sent and losses, normal and abnormal loss together, goods in transit and net realisable value, ordinary, del credere and over-riding commission, bad debts under each, advances, bills and deposits, and working back from the account sales.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
