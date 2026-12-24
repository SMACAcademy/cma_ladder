/**
 * A54 Departmental accounts and transfers between departments: the topic pack. Accounts in columns, bases for sharing expenses,
 * transfers at cost and at selling price, profit not yet earned, one gross profit rate for all departments, and managers' commission.
 */
import { formatRupees as r } from '@/engine/math/money';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';

const T = 'A54';

const concepts: Concept[] = [
  { id: 'c1', title: 'Departments and the general account', oneLiner: 'Each department has a column. What no department has caused goes to the General Profit and Loss Account.', links: ['c2', 'c3'] },
  { id: 'c2', title: 'Sharing common expenses', oneLiner: 'Purchases for buying costs, sales for selling costs, area for the building, workers for the staff.', links: ['c1', 'c3'] },
  { id: 'c3', title: 'Trading and Profit and Loss in columns', oneLiner: 'Gross and net profit of each department, side by side.', links: ['c2', 'c4'] },
  { id: 'c4', title: 'Transfers between departments', oneLiner: 'A sale for the sender and a purchase for the receiver, at cost or above it.', links: ['c3', 'c5'] },
  { id: 'c5', title: 'Profit not yet earned', oneLiner: 'Take the sender’s margin out of transferred goods that are still in stock.', links: ['c4', 'c7'] },
  { id: 'c6', title: 'One rate for all departments', oneLiner: 'Value the units bought at selling price, compare with their cost, and find the common rate.', links: ['c3'] },
  { id: 'c7', title: 'Commission and partners in charge', oneLiner: 'Correct the profit first, then work out the manager’s commission or the partner’s share.', links: ['c5'] },
];

// ---------------------------------------------------------------- the worked example

/** Nirmal Traders: Timber supplies Furniture at selling price. Year ended 31 March 2027. */
export const TIMBER = { open: 40_000, bought: 3_00_000, wages: 0, from: 0, sales: 2_80_000, to: 1_20_000, close: 40_000, area: 1, workers: 1 } as const;
export const FURNITURE = { open: 30_000, bought: 20_000, wages: 70_000, from: 1_20_000, sales: 3_10_000, to: 0, close: 50_000, area: 2, workers: 3 } as const;
export const COMMON = { rent: 48_000, selling: 59_000, welfare: 24_000, director: 36_000 } as const;
/** Timber in the stock of Furniture at both ends, with the margin of the year in which it was priced. */
export const HELD = { open: 20_000, openMargin: 20, close: 30_000 } as const;
type Dept = typeof TIMBER | typeof FURNITURE;
const grossOf = (d: Dept) => d.sales + d.to + d.close - d.open - d.bought - d.wages - d.from;
export const gross = [grossOf(TIMBER), grossOf(FURNITURE)] as const;
const costs = (d: Dept) => [(COMMON.rent * d.area) / 3, (COMMON.selling * d.sales) / (TIMBER.sales + FURNITURE.sales), (COMMON.welfare * d.workers) / 4] as const;
export const shares = [costs(TIMBER), costs(FURNITURE)] as const;
const less = (g: number, c: readonly number[]) => g - c.reduce((s, x) => s + x, 0);
export const net = [less(gross[0], shares[0]), less(gross[1], shares[1])] as const;
export const margin = (gross[0] * 100) / (TIMBER.sales + TIMBER.to);
export const reserves = { open: (HELD.open * HELD.openMargin) / 100, close: (HELD.close * margin) / 100 };
export const business = net[0] + net[1] + reserves.open - reserves.close - COMMON.director;
export const commission = (net[0] + reserves.open - reserves.close) / 10;

const n = (x: number) => (x === 0 ? '—' : r(x).replace('₹ ', ''));
const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c2',
    difficulty: 'easy',
    text: 'In the example, suppose that rent had been shared equally between the two departments. What would change?',
    hints: ['Does the total rent change?'],
    working: 'Each would bear 24,000. Timber: 50,000 − 8,000 = 42,000. Furniture: 39,000 + 8,000 = 47,000. Together 89,000, as before.',
    explanation: 'A basis moves profit from one department to another. It does not change the total.',
    choices: [
      ['Both net profits fall by ₹ 8,000', 'Took a new basis for a new cost.', 'The rent is the same. One department bears more of it and the other less.', 'key'],
      'Timber’s profit falls by ₹ 8,000 and Furniture’s rises by ₹ 8,000',
      ['Timber’s profit rises by ₹ 8,000 and Furniture’s falls by ₹ 8,000', 'Turned the effect round.', 'Timber has the smaller area, so it gains from sharing by area and loses from equal shares.'],
      ['Only the profit of the whole business changes', 'Looked for the effect at the wrong place.', 'The business pays the same rent either way.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'medium',
    text: 'In the example, suppose that Timber had passed its goods to Furniture **at cost** in both years. What would the net profit of the whole business be?',
    hints: ['What did customers pay, and what did the business pay to outsiders?'],
    working: 'Transfers only move profit between departments. With transfers at cost no reserve is needed, and the stocks stand at cost from the start. The profit is still 49,500.',
    explanation: 'With transfers above cost the reserves bring the business back to the same figure. That is what they are for.',
    choices: [
      ['₹ 53,000, as no reserves are needed', 'Took away the reserves and kept the profits of the departments.', 'With transfers at cost the departmental profits change as well.', 'key'],
      ['₹ 19,500, as Timber earns nothing on its transfers', 'Took Timber’s profit on transfers as lost.', 'What Timber does not show, Furniture shows, as it gets the goods for less.'],
      ['₹ 42,000, as the closing reserve is charged again', 'Charged the reserve twice.', 'Goods passed on at cost need no reserve at all.'],
      '₹ 49,500, just as before',
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);
const [T_, F_] = [TIMBER, FURNITURE];

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**Which part of the shop earns the profit?**',
      'A shop may sell clothes, shoes and toys under one roof. One profit figure for the whole shop hides which part does well. **Departmental accounts** give each part a column of its own. The purchase book, sales book and stock lists have the same columns, so one set of books is enough.',
      '',
      '**Three kinds of cost and income**',
      '- **Direct:** it belongs to one department and is charged there in full, such as the wages of the tailors.',
      '- **Common, with a sensible basis:** it is shared among the departments.',
      '- **General:** interest on loans, the managing director’s pay, dividends received. No basis is sensible, so it goes to the **General Profit and Loss Account**.',
      '',
      '**Usual bases:**',
      '- **Purchases:** carriage inwards, discount received, commission for buying.',
      '- **Sales:** carriage outwards, advertising, discount allowed, bad debts.',
      '- **Floor area:** rent, rates, repairs and heating of the building.',
      '- **Number of workers:** canteen and welfare of the staff.',
      '- **Value of the assets:** depreciation, repairs and insurance of machines.',
      '- **Average stock:** insurance of stock.',
      '- **Horsepower × hours:** power. **Light points:** lighting.',
      '',
      'A direct record, such as a meter in each department, is better than any of these.',
    ].join('\n'),
  },
  {
    type: 'example',
    title: 'Worked example: Timber and Furniture',
    md: [
      `Nirmal Traders has two departments. Timber sells to customers and supplies Furniture **at the same selling price**. The table shows their figures for the year ended 31 March 2027.`,
      '',
      `Common expenses: rent ${n(COMMON.rent)} (area 1 : 2), selling expenses ${n(COMMON.selling)} (by sales, 28 : 31) and staff welfare ${n(COMMON.welfare)} (workers 1 : 3). The managing director’s pay of ${n(COMMON.director)} is general.`,
      '',
      'The transfer of 1,20,000 stands on both sides: a debit for Furniture and a credit for Timber.',
    ].join('\n'),
    table: {
      caption: 'Departmental Trading and Profit and Loss Account, year ended 31 March 2027 (₹)',
      head: ['Dr.', 'Timber', 'Furniture', 'Cr.', 'Timber', 'Furniture'],
      rows: [
        ['To Opening Stock', n(T_.open), n(F_.open), 'By Sales', n(T_.sales), n(F_.sales)],
        ['To Purchases', n(T_.bought), n(F_.bought), 'By Transfer to Furniture', n(T_.to), n(F_.to)],
        ['To Transfer from Timber', n(T_.from), n(F_.from), 'By Closing Stock', n(T_.close), n(F_.close)],
        ['To Wages', n(T_.wages), n(F_.wages), '—', '—', '—'],
        ['To Gross profit c/d', n(gross[0]), n(gross[1]), '—', '—', '—'],
        ['**Total**', `**${n(4_40_000)}**`, `**${n(3_60_000)}**`, '**Total**', `**${n(4_40_000)}**`, `**${n(3_60_000)}**`],
        ['To Rent', n(shares[0][0]), n(shares[1][0]), 'By Gross profit b/d', n(gross[0]), n(gross[1])],
        ['To Selling expenses', n(shares[0][1]), n(shares[1][1]), '—', '—', '—'],
        ['To Staff welfare', n(shares[0][2]), n(shares[1][2]), '—', '—', '—'],
        ['To Net profit', n(net[0]), n(net[1]), '—', '—', '—'],
        ['**Total**', `**${n(gross[0])}**`, `**${n(gross[1])}**`, '**Total**', `**${n(gross[0])}**`, `**${n(gross[1])}**`],
      ],
    },
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'text',
    md: [
      '**Transfers and the price**',
      'A transfer is a sale for the department that sends and a purchase for the one that receives. The price may be **cost**, **cost plus a profit**, or the **normal selling price**. At cost, the sender shows no profit on its work. Above cost, both departments show what they earn, but a new problem comes up: goods still in stock carry a profit that no customer has paid.',
      '',
      '**Profit not yet earned**',
      `- **Margin of the sender:** gross profit ÷ (sales + transfers) = 1,00,000 ÷ 4,00,000 = ${margin}%.`,
      `- **Closing stock of Furniture:** it includes timber of ${n(HELD.close)}. The rest is wages and fittings bought outside. Reserve: 30,000 × 25% = ${n(reserves.close)}.`,
      `- **Opening stock of Furniture:** it included timber of ${n(HELD.open)}, priced last year at a margin of ${HELD.openMargin}%. The reserve of ${n(reserves.open)} made then is released now.`,
      '',
      `**General Profit and Loss Account:** 50,000 + 39,000 + 4,000 − 7,500 − 36,000 = **${r(business)}**.`,
    ].join('\n'),
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'text',
    md: [
      '**Commission on departmental profit**',
      `Suppose the manager of Timber gets 10% of the correct profit of the department, before charging the commission. The unrealised profit belongs to Timber, which put it into the price. Correct profit: 50,000 + 4,000 − 7,500 = 46,500. Commission: **${r(commission)}**.`,
      '',
      'Two traps:',
      '- **The profit shown is after commission.** At 10%, bring it back first: × 100 ÷ 90. Then correct it, and work out the new commission.',
      '- **The rate is on profit after charging the commission.** At 10% the commission is then 10 parts in 110 of the profit before it.',
      '',
      'If **partners** are in charge of departments, they may first get a part of their own department’s profit. The rest, less the reserve, is shared in an agreed ratio.',
      '',
      '**The same rate of gross profit in all departments**',
      'Sometimes only the total cost of purchases is known, with units and selling prices, and the rate of gross profit is the same everywhere. Value the **units bought** at selling price. Say this is ₹ 2,50,000 and they cost ₹ 2,00,000. Then the rate is 50,000 ÷ 2,50,000 = 20%, and each article costs 80% of its selling price. Do not use the units sold: the cost you know is that of the units bought.',
    ].join('\n'),
  },
  {
    type: 'why',
    md: [
      '**Why take the margin of the sender, and not that of the holder?**',
      'The question is how far the price in the stock list stands above what the business paid. That gap was made by the sender when it set the price. The holder has not sold these goods, so it has put no profit into them.',
      'Think of a family in which one sister sells a cake to the other for more than it cost to bake. Until a neighbour buys the cake, the family is not richer. All it has is a cake, at the cost of baking it.',
    ].join('\n'),
  },
];

// ---------------------------------------------------------------- cards

const card = cardMaker(T);

const cards = [
  card('c1', 'Departmental accounts', 'Accounts in columns that show the result of each part of a business.', 'Clothing, Footwear and Toys side by side.', 'Expecting them to change the total profit.'),
  card('c1', 'General Profit and Loss Account', 'It takes the departmental results, items that no department has caused, and the reserves for unrealised profit.', 'Debenture interest, the managing director’s pay, dividends.', 'Sharing loan interest among the departments.'),
  card('c1', 'Department and branch', 'Departments work in one place and share many costs. Branches work in different places, and most of their costs are their own.', 'Rent of one building has to be shared.', 'Treating a branch in another town as a department.'),
  card('c2', 'Items shared by purchases', 'Carriage inwards, discount received, commission for buying.', 'They grow with the goods bought.', 'Sharing discount received by sales.'),
  card('c2', 'Items shared by sales', 'Carriage outwards, advertising, discount allowed, bad debts, salesmen’s commission.', 'They grow with the goods sold.', 'Sharing carriage inwards by sales.'),
  card('c2', 'Items shared by floor area', 'Rent, rates, heating, and repairs and insurance of the building.', 'A better floor may be given a greater weight.', 'Using area for the canteen.'),
  card('c2', 'Basis for power', 'Horsepower × hours worked.', '30 HP × 1,800 hours = 54,000.', 'Using horsepower alone.'),
  card('c2', 'Basis for insurance of stock', 'Average stock of each department.', 'Half of opening and closing stock together.', 'Using closing stock if it is unusually low.'),
  card('c3', 'Departmental Trading Account', 'Debit: opening stock, purchases, goods received, direct costs. Credit: sales, goods sent, closing stock.', 'Timber: gross profit ₹ 1,00,000.', 'Entering a transfer in one column only.'),
  card('c4', 'Transfer at cost', 'The sender shows no profit, and no reserve is needed.', 'Simple, but unfair to the sender.', 'Making a reserve all the same.'),
  card('c4', 'Transfer at selling price', 'Both departments show what they earn. Unsold goods need a reserve.', 'Timber passed on at the price customers pay.', 'Counting the transfers as sales of the business.'),
  card('c5', 'Margin of the sending department', 'Gross profit ÷ (sales + transfers).', '1,00,000 ÷ 4,00,000 = 25%.', 'Dividing by the sales alone.'),
  card('c5', 'Reserve for unrealised profit', 'Transferred goods in stock × the sender’s margin.', '30,000 × 25% = 7,500.', 'Taking it on wages in the stock as well.'),
  card('c5', 'Reserve on opening stock', 'Found at last year’s margin, and credited this year.', '20,000 × 20% = 4,000.', 'Using this year’s margin.'),
  card('c5', 'Profit in a chain of departments', 'Peel off the last profit first, then the one before it.', '₹ 66,000 at +10% on +20%: 6,000, then 10,000.', 'Taking both rates on the last price.'),
  card('c6', 'Common rate of gross profit', '(Units bought at selling price − their cost) ÷ units bought at selling price.', '(2,50,000 − 2,00,000) ÷ 2,50,000 = 20%.', 'Using the units sold.'),
  card('c7', 'Commission after correcting the profit', 'Bring the profit back to what it was before commission, deduct the unrealised profit, and take the rate again.', '52,200 ÷ 90% = 58,000; − 4,500 = 53,500; commission 5,350.', 'Deducting the unrealised profit from the profit after commission.'),
  card('c7', 'Commission on profit after charging it', 'Profit before commission × rate ÷ (100 + rate).', 'At 10%: 10 ÷ 110.', 'Taking 10% of the profit before commission.'),
];

// ---------------------------------------------------------------- hand-written questions

const written: WrittenQuestion[] = [
  {
    conceptId: 'c2',
    difficulty: 'easy',
    text: 'Each department of a shop has its own electricity meter for the lights. The accountant plans to share the lighting bill by the number of light points. What do you advise?',
    hints: ['Why do we need a basis at all?'],
    working: 'The meters show what each department has used. No sharing is needed.',
    explanation: 'A basis stands in for a record that is missing. Where a record exists, it comes first.',
    choices: [
      ['Agree, as light points are the usual basis for lighting', 'Put the usual rule above a better record.', 'Light points say nothing about how long the lights are on.', 'key'],
      ['Share the bill by floor area', 'Chose a rougher basis still.', 'A large store room may be dark most of the day.'],
      'Charge each department with what its meter shows',
      ['Take the bill to the General Profit and Loss Account', 'Gave up a cost that can be traced.', 'That account is for items that no department has caused.'],
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'medium',
    text: 'The manager of a department gets 5% of its correct profit before commission, and at least ₹ 4,000. The books show a profit of ₹ 90,000 before commission. Goods in the stock of another department include ₹ 14,000 of unrealised profit made by this one. What is the commission?',
    hints: ['Find the correct profit, and then compare with the minimum.'],
    working: 'Correct profit: 90,000 − 14,000 = 76,000. At 5%: 3,800. This is below the minimum of 4,000.',
    explanation: 'The minimum is paid whenever the rate gives less, whether the department makes a loss or a small profit.',
    choices: [
      ['₹ 4,500', 'Left the unrealised profit in.', 'The manager is not paid for a profit that has not been earned.', 'key'],
      ['₹ 3,800', 'Forgot the minimum.', 'The agreement promises at least ₹ 4,000.'],
      ['₹ 7,800', 'Added the minimum to the rate.', 'The higher of the two is paid, and not both.'],
      '₹ 4,000',
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'medium',
    text: 'A shop bought 1,000 units of A (selling price ₹ 50) and 500 units of B (selling price ₹ 100) for ₹ 75,000 in all. It sold 900 of A and 480 of B. The rate of gross profit is the same for both. A clerk finds this rate as (₹ 93,000 − ₹ 75,000) ÷ ₹ 93,000. What is wrong?',
    hints: ['Which goods do the ₹ 75,000 belong to?'],
    working: 'Goods bought at selling price: 50,000 + 50,000 = 1,00,000. Rate: 25,000 ÷ 1,00,000 = 25%.',
    explanation: 'The clerk set the sales of 1,380 units against the cost of 1,500. Both figures must be for the same goods.',
    choices: [
      ['Nothing: the rate is about 19%', 'Accepted sales and cost of different goods.', '₹ 93,000 is for the units sold, and ₹ 75,000 for the units bought.', 'key'],
      ['The rate should be on cost: ₹ 18,000 ÷ ₹ 75,000 = 24%', 'Changed the base, but kept the fault.', 'The two sums are still for different goods.'],
      'The units bought must be valued at selling price: the rate is 25%',
      ['Each product needs a rate of its own', 'Left out a fact given in the question.', 'The rate is the same for both, and that makes the sum possible.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'complex',
    text: 'Goods that cost department A ₹ 30,000 were passed to department B for ₹ 40,000. On 31 March B still has all of them, and they can now be sold for only ₹ 27,000. Selling them will cost nothing. At what amount do they stand in the Balance Sheet of the business?',
    hints: ['Stock is valued at cost or net realisable value, whichever is lower. Whose cost?'],
    working: 'Cost to the business: 30,000. Net realisable value: 27,000. The lower is 27,000.',
    explanation: 'The value has already come down below the first cost. No profit of A is left inside it, so nothing more is deducted.',
    choices: [
      ['₹ 17,000, which is ₹ 27,000 less the profit of A', 'Took off a profit that is no longer there.', 'The value of ₹ 27,000 is below the first cost of ₹ 30,000.', 'key'],
      ['₹ 30,000, the cost to the business', 'Stopped at the cost.', 'Stock is written down if it will bring less than its cost.'],
      ['₹ 40,000, the cost to department B', 'Valued the goods at the transfer price.', 'The business may not count its own profit in its stock.'],
      '₹ 27,000, the net realisable value',
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'complex',
    text: 'Department A can make a part for ₹ 70 of extra cost, and it has time to spare. Its transfer price is ₹ 100. Department B can buy the same part from outside for ₹ 90, and its manager wants to do so. What is best for the business?',
    hints: ['What does the business spend on each part in the two cases?'],
    working: 'Inside: ₹ 70 of extra cost. Outside: ₹ 90. Making the part saves ₹ 20. Any transfer price between ₹ 70 and ₹ 90 leaves both managers better off.',
    explanation: 'The transfer price is only a means of measuring. It should not push a department to a choice that costs the business money.',
    choices: [
      ['B should buy outside, as ₹ 90 is less than ₹ 100', 'Took the transfer price for a cost of the business.', 'The business spends only ₹ 70 if A makes the part.', 'key'],
      'A should make it, at a transfer price between ₹ 70 and ₹ 90',
      ['B must buy from A at ₹ 100, whatever others charge', 'Kept a price that hides the facts.', 'The part should be made by A, but at ₹ 100 the accounts would show a loss where there is none.'],
      ['It makes no difference, as transfers cancel out', 'Used a rule that holds only for goods that stay inside.', 'Transfers cancel out, but the ₹ 90 paid to an outsider does not.'],
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

// ---------------------------------------------------------------- ladder

const ladder = [
  lessonLevel(T, 1, 'Lesson: results of each department'),
  cardsLevel(T, 2, 'Cards: bases, transfers and reserves'),
  questionLevel(T, 3, 'recognition', 'Know the bases', 10, 0.8, { templateIds: ['A54.true-departments-and-their-accounts', 'A54.basis-for-an-expense', 'A54.match-expense-and-basis', 'A54.true-transfers-between-departments', 'A54.tf-accounts-in-columns'], handwrittenIds: hwIds(T, 1) }),
  questionLevel(T, 4, 'practice', 'First figures', 10, 0.7, { templateIds: ['A54.share-of-a-staff-cost', 'A54.gross-profit-of-a-department-with-transfers', 'A54.cost-of-goods-transferred', 'A54.margin-of-the-supplying-department'] }),
  questionLevel(T, 5, 'guided', 'Shares and reserves, step by step', 8, 0.7, { templateIds: ['A54.rent-with-a-better-floor', 'A54.net-profit-of-a-department', 'A54.reserve-on-closing-stock', 'A54.cost-of-a-unit-at-one-gross-profit-rate'] }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Expenses and departmental results', 10, 0.7, { templateIds: ['A54.where-does-the-item-go', 'A54.rent-with-a-better-floor', 'A54.power-by-horsepower-hours', 'A54.net-profit-of-a-department', 'A54.cost-of-a-unit-at-one-gross-profit-rate'], handwrittenIds: hwIds(T, 3) }),
  questionLevel(T, 7, 'medium', 'Transfers and commission', 10, 0.7, { templateIds: ['A54.statements-on-unrealised-profit', 'A54.true-commission-and-shares-of-profit', 'A54.reserve-on-closing-stock', 'A54.commission-on-profit-after-commission'], handwrittenIds: hwIds(T, 2) }),
  questionLevel(T, 8, 'complex', 'Harder questions', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 4, 5) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 180 }),
];

const glossary = [
  { term: 'Department', definition: 'A part of a business that deals in one kind of goods or work, usually in the same place as the other parts.' },
  { term: 'Departmental accounts', definition: 'Final accounts with a column for each department.' },
  { term: 'Common expense', definition: 'A cost that serves several departments and has to be shared among them.' },
  { term: 'Basis of apportionment', definition: 'The figure by which a common cost is shared, such as floor area or sales.' },
  { term: 'General Profit and Loss Account', definition: 'The account that brings the departmental results together and takes the items of the whole business.' },
  { term: 'Transfer price', definition: 'The price at which one department charges goods to another.' },
  { term: 'Unrealised profit', definition: 'Profit in goods that have been passed on inside the business and not yet sold to an outsider.' },
  { term: 'Reserve for unrealised profit', definition: 'The amount held back from profit, and deducted from stock, for unrealised profit.' },
  { term: 'Margin', definition: 'Gross profit as a percentage of the selling price.' },
  { term: 'Horsepower hours', definition: 'The strength of a machine multiplied by the hours for which it runs. It is a basis for sharing power.' },
  { term: 'Minimum commission', definition: 'A sum that a manager gets even if the rate on profit would give less.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P06',
    unitId: 'P06-M6',
    unitTitle: 'Branch (including foreign branch) and departmental accounts',
    title: 'Departmental accounts and transfers between departments',
    summary:
      'Accounts in columns for the parts of one business: sensible bases for sharing expenses, transfers at cost and at selling price, profit not yet earned in closing stock, one rate of gross profit for all departments, managers’ commission before and after the reserve, and partners in charge.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
