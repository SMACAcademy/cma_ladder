/**
 * A27 Consignment: the topic pack. Consignor and consignee, the three commissions, invoice price and loading, unsold
 * stock, normal and abnormal loss, the entries of both parties and the Consignment Account.
 */
import { formatRupees as r } from '@/engine/math/money';
import { commission, consignmentResult, unitCostInGodown } from '@/engine/accounting/consignment';
import { packKit } from '@/generators/A/A25.packkit';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Card, Concept, LessonBlock, Question } from '../types';

const T = 'A27';
const { card, mcq, rupees } = packKit(T);

const concepts: Concept[] = [
  { id: 'c1', title: 'Consignment and sale', oneLiner: 'The consignee sells as an agent. The goods, the risk and the profit stay with the consignor.', links: ['c2', 'c6'] },
  { id: 'c2', title: 'Three kinds of commission', oneLiner: 'Ordinary for selling, del credere for bearing bad debts, overriding for beating a set level.', links: ['c1', 'c7'] },
  { id: 'c3', title: 'Invoice price and loading', oneLiner: 'Goods may be sent at a price above cost. The loading is removed before profit is found.', links: ['c4', 'c6'] },
  { id: 'c4', title: 'Value of unsold stock', oneLiner: 'Cost, with a due share of all expenses up to the consignee’s godown.', links: ['c3', 'c5'] },
  { id: 'c5', title: 'Normal and abnormal loss', oneLiner: 'Good units bear a normal loss. An abnormal loss is valued and shown separately.', links: ['c4'] },
  { id: 'c6', title: 'Entries of both parties', oneLiner: 'The consignor runs a Consignment Account; the consignee records only money, debts and commission.', links: ['c1', 'c7'] },
  { id: 'c7', title: 'Consignment Account and the amount due', oneLiner: 'Costs on the debit side, sales and unsold stock on the credit side; the difference is the consignor’s profit.', links: ['c4', 'c6'] },
];

/** Meghna Handlooms sends bedsheets to Rahul; checked in the pack test. */
export const LOT = { units: 400, unitCost: 500, consignorExpenses: 8000, consigneeInward: 4000 };
export const DEAL = { sold: 300, price: 700, selling: 3000, ordinaryPct: 5, delCrederePct: 1, advance: 60000 };
const SALES = DEAL.sold * DEAL.price;
export const COMMISSION = commission({ sales: SALES, ordinaryPct: DEAL.ordinaryPct, delCrederePct: DEAL.delCrederePct });
export const RESULT = consignmentResult({ ...LOT, unitsSold: DEAL.sold, sales: SALES, consigneeSelling: DEAL.selling, commission: COMMISSION });
export const DUE = SALES - LOT.consigneeInward - DEAL.selling - COMMISSION - DEAL.advance;
const each = unitCostInGodown(LOT);
const goods = LOT.units * LOT.unitCost;

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**Selling in a town where you have no shop**',
      'Meghna Handlooms weaves bedsheets in one town and wants to sell them in another. Rahul has a shop there, and knows the buyers, but does not want to risk money on the stock.',
      '',
      'So Meghna Handlooms sends the bedsheets to Rahul, who sells them for a commission. This is a **consignment**. The sender is the **consignor**; the one who sells is the **consignee**.',
      '',
      'Rahul does not buy the bedsheets. They belong to Meghna Handlooms until a customer takes them. If they are lost, Meghna Handlooms loses; if they sell well, it keeps the profit.',
      '',
      'Two papers go with the arrangement. A **proforma invoice** travels with the goods and gives their quantity and price. Later the consignee sends back an **account sales**, which shows what was sold, what was spent, the commission and the balance due.',
    ].join('\n'),
  },
  {
    type: 'why',
    md: [
      '**Why is sending the goods not recorded as a sale?**',
      'A sale needs a buyer who becomes the owner. Rahul has only taken charge of the goods and can send them back. If the consignor recorded a sale now, it would show a profit that nobody has earned yet.',
      'That is why the goods go to a separate account, the Consignment Account, and why the consignee is debited only when goods are sold.',
    ].join('\n'),
  },
  {
    type: 'table',
    table: {
      caption: 'The three commissions',
      head: ['Kind', 'Paid for', 'Usual base'],
      rows: [
        ['Ordinary', 'Selling the goods', 'Total sales'],
        ['Del credere', 'Bearing the loss if a credit customer does not pay', 'Total sales, unless the terms say credit sales only'],
        ['Overriding', 'Selling above a set price or target', 'As the terms say: often the excess over the set level'],
      ],
    },
  },
  {
    type: 'check',
    question: mcq('lesson', 1, {
      concept: 'c2', difficulty: 'easy',
      prompt: 'Rahul earns an ordinary commission and a del credere commission. A shop that bought bedsheets on credit cannot pay. Who bears the loss?',
      hints: ['What is the second commission paid for?'],
      working: [['Reasoning', 'A del credere commission is paid to the consignee for taking the risk of bad debts.']],
      explanation: 'Rahul has been paid to bear this risk, so the loss is Rahul’s.',
      right: 'Rahul, the consignee', at: 1,
      wrong: [
        ['The consignor, as owner of the goods', 'Forgot the del credere commission.', 'Without it the consignor would bear the loss. With it the consignee does.'],
        ['Both of them in equal shares', 'Treated the consignment as a partnership.', 'The two do not share losses; the terms decide who bears this one.'],
        ['Nobody, since the goods can be taken back', 'Thought the goods still belong to the consignor.', 'The goods were sold to the shop, so what is owed is the price.'],
      ],
    }),
  },
  {
    type: 'table',
    table: {
      caption: 'Entries in the two sets of books',
      head: ['Event', 'Consignor', 'Consignee'],
      rows: [
        ['Goods sent', 'Dr Consignment; Cr Goods Sent on Consignment', 'No entry'],
        ['Consignor pays freight', 'Dr Consignment; Cr Bank', 'No entry'],
        ['Consignee pays expenses', 'Dr Consignment; Cr Consignee', 'Dr Consignor; Cr Bank'],
        ['Cash sale', 'Dr Consignee; Cr Consignment', 'Dr Bank; Cr Consignor'],
        ['Commission', 'Dr Consignment; Cr Consignee', 'Dr Consignor; Cr Commission'],
        ['Advance or balance sent', 'Dr Bank; Cr Consignee', 'Dr Consignor; Cr Bank'],
        ['Unsold stock', 'Dr Stock on Consignment; Cr Consignment', 'No entry'],
      ],
    },
  },
  {
    type: 'example',
    title: 'Worked example: 400 bedsheets sent to Rahul',
    md: [
      `Meghna Handlooms sends ${LOT.units} bedsheets that cost ${r(LOT.unitCost)} each and pays freight of ${r(LOT.consignorExpenses)}. Rahul pays ${r(LOT.consigneeInward)} for unloading and carriage to the godown and ${r(DEAL.selling)} for selling. Rahul sells ${DEAL.sold} at ${r(DEAL.price)} each and earns ${DEAL.ordinaryPct}% ordinary and ${DEAL.delCrederePct}% del credere commission on total sales. An advance of ${r(DEAL.advance)} was sent earlier.`,
      '',
      `**Sales:** ${DEAL.sold} × ${r(DEAL.price)} = ${r(SALES)}. **Commission:** ${DEAL.ordinaryPct + DEAL.delCrederePct}% of it = ${r(COMMISSION)}.`,
      `**Unsold stock:** freight and unloading together are ${r(LOT.consignorExpenses + LOT.consigneeInward)}, or ${r(each - LOT.unitCost)} for each bedsheet. ${RESULT.unsold} × (${r(LOT.unitCost)} + ${r(each - LOT.unitCost)}) = ${r(RESULT.stock)}. The selling expenses are left out.`,
      '',
      'The Consignment Account:',
    ].join('\n'),
    table: {
      head: ['Particulars', 'Dr ₹', 'Cr ₹'],
      rows: [
        ['To Goods Sent on Consignment', r(goods), '—'],
        ['To Bank (freight)', r(LOT.consignorExpenses), '—'],
        ['To Rahul (expenses)', r(LOT.consigneeInward + DEAL.selling), '—'],
        ['To Rahul (commission)', r(COMMISSION), '—'],
        ['To Profit and Loss (profit)', r(RESULT.profit), '—'],
        ['By Rahul (sales)', '—', r(SALES)],
        ['By Stock on Consignment', '—', r(RESULT.stock)],
        ['Total', r(SALES + RESULT.stock), r(SALES + RESULT.stock)],
      ],
    },
  },
  {
    type: 'text',
    md: [
      '**What does Rahul still owe?**',
      `Sales ${r(SALES)} − expenses ${r(LOT.consigneeInward + DEAL.selling)} − commission ${r(COMMISSION)} − advance ${r(DEAL.advance)} = **${r(DUE)}**. The unsold bedsheets play no part, because Rahul owes nothing for goods not sold.`,
      '',
      '**Invoice price above cost**',
      'A consignor may not want the consignee to know the cost. The goods are then sent at a higher **invoice price**. The extra is the **loading**. A loading of 25% on cost turns ₹ 100 into ₹ 125, which is the same as 20% on the invoice price. Always check which base is stated.',
      'The loading is not profit. It is taken out of the goods sent and out of the unsold stock before the profit is found.',
    ].join('\n'),
  },
  {
    type: 'steps',
    title: 'Value lost and unsold goods',
    steps: [
      { title: 'Is the loss natural?', md: 'Drying, leakage and breaking bulk are **normal**. Give the lost units no value: divide the whole cost by the good units.' },
      { title: 'Was it an accident, theft or fire?', md: 'That is **abnormal**. Work out its cost and credit it to the Consignment Account.' },
      { title: 'Had the goods arrived?', md: 'Lost on the way: cost and the consignor’s expenses only. Lost in the godown: add the consignee’s expenses up to the godown.' },
      { title: 'Was it insured?', md: 'Take off the claim that is admitted. The rest is charged to the Profit and Loss Account.' },
      { title: 'Value what is left', md: 'Cost and a share of expenses up to the godown. Leave out selling expenses, godown rent and commission. Use net realisable value if it is lower.' },
    ],
  },
  {
    type: 'check',
    question: rupees('lesson', 2, {
      concept: 'c5', difficulty: 'medium',
      prompt: `A consignor sends 100 lamps that cost ${r(300)} each and pays freight of ${r(2000)}. Ten lamps are destroyed in a road accident. The consignee pays ${r(900)} to unload the rest. What is the value of the loss?`,
      hints: ['Did the consignee spend anything on the ten lamps?'],
      working: [['Cost of each lamp on the way', `${r(300)} + ${r(2000)} ÷ 100 = ${r(320)}`], ['Loss', `10 × ${r(320)} = ${r(3200)}`]],
      explanation: 'The ten lamps bore freight but were never unloaded, so each is valued at ₹ 320.',
      answer: 3200,
      wrong: [
        [3300, 'Added a share of the unloading.', 'Unloading was paid for the 90 lamps that arrived.'],
        [3000, 'Left out the freight.', 'Freight had been paid on every lamp sent.'],
        [5000, 'Put all the freight on the ten lamps.', 'The freight belongs to all 100.'],
      ],
    }),
  },
];

const cards: Card[] = [
  card(1, 'c1', 'Who owns goods sent on consignment?', 'The consignor, until they are sold. The consignee only holds and sells them.', 'If a flood ruins the goods in the consignee’s godown, the loss falls on the consignor.', 'Treating the sending of goods as a sale.'),
  card(2, 'c1', 'What is an account sales?', 'The consignee’s report to the consignor: sales, expenses, commission and the balance due.', `Sales ${r(50000)}, expenses ${r(2000)}, commission ${r(2500)}: balance ${r(45500)}.`, 'Mixing it up with a proforma invoice, which the consignor sends with the goods.'),
  card(3, 'c1', 'Consignment or sale: one quick test', 'Can the goods be sent back unsold, with nothing owed? Then it is a consignment.', 'A shop that must pay in 30 days whether or not the goods sell has bought them.', 'Looking only at where the goods are lying.'),
  card(4, 'c2', 'What is a del credere commission paid for?', 'For bearing the loss if credit customers do not pay.', `With it, a bad debt of ${r(3000)} is the consignee’s loss. Without it, it is the consignor’s.`, 'Leaving the bad debt with the consignor even though the commission is paid.'),
  card(5, 'c2', 'On what is del credere commission worked?', 'On total sales, unless the terms limit it to credit sales.', `2% on sales of ${r(100000)}, half of them on credit: ${r(2000)}.`, 'Using credit sales when the terms do not say so.'),
  card(6, 'c2', 'What is an overriding commission?', 'An extra for selling above a set price or target.', `10% of the excess: sales ${r(90000)}, set level ${r(80000)}: ${r(1000)}.`, 'Applying the extra rate to all the sales when it is on the excess.'),
  card(7, 'c3', 'Loading of 25% on cost: how much of the invoice price?', 'One fifth, or 20%.', `Cost ${r(80000)}, invoice price ${r(100000)}, loading ${r(20000)}.`, 'Taking 25% of the invoice price.'),
  card(8, 'c3', 'How is loading on goods sent removed?', 'Debit Goods Sent on Consignment Account; credit Consignment Account.', `Goods sent at ${r(60000)} with ${r(10000)} loading: the entry is for ${r(10000)}.`, 'Using the entry for the stock reserve, which is for unsold stock.'),
  card(9, 'c3', 'How is loading in unsold stock removed?', 'Debit Consignment Account; credit Consignment Stock Reserve Account.', `Unsold stock at an invoice price of ${r(25000)}, loading 20% of it: reserve ${r(5000)}.`, 'Leaving unearned profit in the stock.'),
  card(10, 'c4', 'Which expenses are added to unsold stock?', 'A due share of expenses up to the consignee’s godown: freight, insurance on the way, unloading, carriage inward.', `200 units, such expenses ${r(4000)}: ${r(20)} for each unsold unit.`, 'Leaving out unloading because the consignee paid it.'),
  card(11, 'c4', 'Which expenses are never part of unsold stock?', 'Those after the goods reach the godown: rent, advertising, selling costs and commission.', `Unsold stock is the same whether advertising was ${r(1000)} or ${r(9000)}.`, 'Spreading all the consignee’s expenses over the goods.'),
  card(12, 'c5', 'How is a normal loss treated?', 'Divide the whole cost by the good units. No separate entry is made.', `100 kg cost ${r(9500)} and 5 kg dries up: ${r(9500)} ÷ 95 = ${r(100)} a kg.`, 'Dividing by the units sent.'),
  card(13, 'c5', 'Goods lost on the way or in the godown: what changes?', 'On the way: the consignor’s expenses only. In the godown: the consignee’s expenses up to there as well.', `Cost ${r(100)}, freight ${r(8)}, unloading ${r(4)} a unit: ${r(108)} on the way, ${r(112)} in the godown.`, 'Adding unloading to goods that never arrived.'),
  card(14, 'c6', 'What does the consignee record when goods arrive?', 'No entry in the accounts; only a note of the goods.', 'The goods belong to someone else and nothing is owed yet.', 'Debiting Purchases Account.'),
  card(15, 'c6', 'Consignee’s entry for a cash sale', 'Debit Bank or Cash; credit the consignor.', `Goods sold for ${r(12000)}: the consignor is owed ${r(12000)}.`, 'Crediting Sales Account.'),
  card(16, 'c7', 'What kind of account is the Consignment Account?', 'A nominal account. It shows the profit or loss on one consignment.', 'Costs are debited; sales and unsold stock are credited.', 'Taking it for the personal account of the consignee.'),
  card(17, 'c7', 'How is the amount due from the consignee found?', 'Sales − expenses paid by the consignee − commission − advance.', `${r(80000)} − ${r(3000)} − ${r(4000)} − ${r(20000)} = ${r(53000)}.`, 'Adding the value of unsold stock.'),
];

const STOCK_RULE = 'Unsold stock is valued at cost, with a due share of the expenses of bringing the goods to the consignee’s godown.';

const handwritten: Question[] = [
  mcq('hw', 1, {
    concept: 'c1', difficulty: 'medium',
    prompt: 'On 31 March, 50 mixers sent on consignment by Coral Appliances to Lakshmi are still unsold. In whose Balance Sheet do they appear?',
    hints: ['Who will own them until a customer buys?'],
    working: [['Reasoning', 'The goods lie with Lakshmi, but Coral Appliances owns them.']],
    explanation: 'A Balance Sheet shows what a business owns. The mixers belong to Coral Appliances, the consignor.',
    right: 'In that of Coral Appliances, as stock on consignment', at: 2,
    wrong: [
      ['In that of Lakshmi, as stock in the shop', 'Looked at where the goods are.', 'Lakshmi holds them as an agent and does not own them.'],
      ['In both, since both have an interest in them', 'Showed the same goods twice.', 'One asset has one owner here, the consignor.'],
      ['In neither, until a customer buys them', 'Left the goods out of all books.', 'They are an asset of the consignor although they are in another town.'],
    ],
  }),
  rupees('hw', 2, {
    concept: 'c2', difficulty: 'medium',
    prompt: { text: 'Lakshmi sells goods for Coral Appliances above their invoice price. What is the total commission?', tables: [{ head: ['Particulars', 'Amount'], rows: [['Cash sales', r(120000)], ['Credit sales', r(80000)], ['Invoice price of the goods sold', r(170000)], ['Ordinary commission', '5%'], ['Del credere commission', '2%'], ['Overriding commission', '10%']] }] },
    conventions: ['Ordinary commission is on total sales. Del credere commission is on credit sales only.', 'Overriding commission is on the excess of sales over the invoice price.'],
    hints: ['Here the terms limit the del credere commission to credit sales.'],
    working: [['Ordinary', `${r(200000)} × 5% = ${r(10000)}`], ['Del credere', `${r(80000)} × 2% = ${r(1600)}`], ['Overriding', `${r(30000)} × 10% = ${r(3000)}`], ['Total', r(14600)]],
    explanation: `Each rate has its own base: total sales, credit sales and the excess. Together they give ${r(14600)}.`,
    answer: 14600,
    wrong: [
      [17000, 'Worked the del credere commission on total sales.', 'These terms limit it to credit sales.'],
      [11600, 'Left out the overriding commission.', 'Sales beat the invoice price, so it is due.'],
      [31600, 'Worked the overriding commission on total sales.', 'It is only on the excess.'],
      [10600, 'Worked the ordinary commission on cash sales only.', 'It is on all sales, cash and credit.'],
    ],
  }),
  rupees('hw', 3, {
    concept: 'c3', difficulty: 'complex',
    prompt: { text: 'Coral Appliances sends goods to Lakshmi at invoice price. All the goods are sold. What is the profit of Coral Appliances?', tables: [{ head: ['Particulars', 'Amount'], rows: [['Goods sent, at invoice price', r(150000)], ['Loading', '25% on cost'], ['Freight paid by the consignor', r(6000)], ['Sales', r(165000)], ['Commission', '6% of sales']] }] },
    hints: ['Bring the goods down to cost first.'],
    working: [['Cost', `${r(150000)} × 100/125 = ${r(120000)}`], ['Commission', `${r(165000)} × 6% = ${r(9900)}`], ['Profit', `${r(165000)} − ${r(120000)} − ${r(6000)} − ${r(9900)} = ${r(29100)}`]],
    explanation: `The invoice price is only a price on paper. Profit is measured from the cost of ${r(120000)}.`,
    answer: 29100,
    wrong: [
      [36600, 'Took the loading as 25% of the invoice price.', 'The loading is on cost, so it is one fifth of the invoice price.'],
      [39000, 'Left out the commission.', 'It is a cost of the consignment.'],
      [35100, 'Left out the freight.', 'The consignor paid it for these goods.'],
    ],
  }),
  mcq('hw', 4, {
    concept: 'c4', difficulty: 'complex',
    prompt: `Of 200 chairs sent, 40 are unsold. Each cost ${r(900)}. The consignor paid freight of ${r(10000)}; the consignee paid ${r(6000)} for unloading and ${r(4000)} for godown rent. Each unsold chair can be sold for ${r(950)}, with no further cost. At what value are the unsold chairs shown?`,
    conventions: [STOCK_RULE, 'Stock is valued at the lower of cost and net realisable value.'],
    hints: ['Find the cost first, and then compare.'],
    working: [['Cost of each chair', `${r(900)} + (${r(10000)} + ${r(6000)}) ÷ 200 = ${r(980)}`], ['Net realisable value of each', r(950)], ['Value', `40 × ${r(950)} = ${r(38000)}`]],
    explanation: `Each chair has cost ${r(980)} but will bring only ${r(950)}, so the lower figure is used: ${r(38000)}.`,
    right: r(38000), at: 0,
    wrong: [
      [r(39200), 'Stopped at cost.', 'The chairs will bring less than their cost, so the lower figure is used.'],
      [r(40000), 'Used cost and added the godown rent.', 'Rent comes after the goods reach the godown, and the lower figure has to be used.'],
      [r(36000), 'Used the bare cost price.', 'The choice is between the full cost up to the godown and the net realisable value.'],
    ],
  }),
  mcq('hw', 5, {
    concept: 'c6', difficulty: 'complex',
    prompt: 'The bookkeeper of Coral Appliances debited Lakshmi with the full value of goods when they were sent on consignment, and credited Sales. What is wrong in the accounts if none of the goods is sold by the year end?',
    hints: ['Has a profit been earned?', 'Does Lakshmi owe anything?'],
    working: [['Right entry', 'Consignment A/c is debited and Goods Sent on Consignment A/c is credited.'], ['Effect', 'A sale and a debtor are shown, though there is neither.']],
    explanation: 'No goods are sold, so there is no sale and Lakshmi owes nothing. The books show sales and debtors that do not exist.',
    right: 'Sales and debtors are both too high', at: 3,
    wrong: [
      ['Sales are too high, but debtors are right', 'Took the consignee for a debtor.', 'Lakshmi owes nothing until goods are sold.'],
      ['Debtors are too high, but sales are right', 'Took the sending of goods for a sale.', 'No customer has bought the goods.'],
      ['Nothing is wrong, as the goods have left', 'Thought delivery makes a sale.', 'Possession has moved but ownership has not.'],
    ],
  }),
];

const hw = (...ns: number[]) => ns.map((n) => `hw:${T}:0${n}`);
const ids = (...names: string[]) => names.map((n) => `${T}.${n}`);

const ladder = [
  lessonLevel(T, 1, 'Goods sent to an agent'),
  cardsLevel(T, 2, 'Key ideas'),
  questionLevel(T, 3, 'recognition', 'Consignment or not?', 10, 0.8, { templateIds: ids('nature-points', 'which-deal', 'which-side', 'which-commission'), handwrittenIds: hw(1) }),
  questionLevel(T, 4, 'practice', 'First calculations', 8, 0.7, { templateIds: ids('invoice-price', 'two-commissions', 'stock-simple', 'amount-due', 'entry-consignee-sale') }),
  questionLevel(T, 5, 'guided', 'Commission and loading', 6, 0.7, { templateIds: ids('overriding-commission', 'loading-in-stock', 'two-commissions', 'invoice-price', 'profit-all-sold'), handwrittenIds: hw(2) }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Entries of both parties', 6, 0.7, { conceptIds: ['c6'], difficulty: ['easy', 'medium'] }),
  questionLevel(T, 7, 'medium', 'Stock and losses', 6, 0.7, { conceptIds: ['c4', 'c5'], difficulty: ['medium'] }),
  questionLevel(T, 8, 'complex', 'Harder figures', 8, 0.7, { difficulty: ['complex'], handwrittenIds: hw(3, 4, 5) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 10, 0.7, { difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge', 10, 0.6, { kinds: ['mcq', 'numeric'], difficulty: ['medium', 'complex'] }),
];

const glossary = [
  { term: 'Consignment', definition: 'Goods sent by an owner to an agent, who sells them for the owner and earns a commission.' },
  { term: 'Consignor', definition: 'The owner who sends the goods and keeps the profit or bears the loss.' },
  { term: 'Consignee', definition: 'The agent who receives and sells the goods.' },
  { term: 'Proforma invoice', definition: 'A statement sent with the goods that gives their quantity and price. It does not ask for payment.' },
  { term: 'Account sales', definition: 'The consignee’s report of sales, expenses, commission and the balance due.' },
  { term: 'Del credere commission', definition: 'Extra commission for which the consignee bears the loss from bad debts.' },
  { term: 'Overriding commission', definition: 'Extra commission for selling above a set price or target.' },
  { term: 'Invoice price', definition: 'The price at which goods are shown to the consignee, often above cost.' },
  { term: 'Loading', definition: 'The part of the invoice price that is above cost.' },
  { term: 'Stock reserve', definition: 'The loading in unsold stock, deducted to bring the stock down to cost.' },
  { term: 'Normal loss', definition: 'A loss that comes from the nature of the goods and cannot be avoided.' },
  { term: 'Abnormal loss', definition: 'A loss by accident, theft, fire or carelessness, shown separately.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P02',
    unitId: 'P02-M2',
    unitTitle: 'Accounting for special transactions',
    title: 'Consignment',
    summary:
      'Goods sent to an agent for sale: how a consignment differs from a sale, the three kinds of commission, invoice price and loading, the value of unsold stock, normal and abnormal loss, and the entries and accounts of the consignor and the consignee.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
