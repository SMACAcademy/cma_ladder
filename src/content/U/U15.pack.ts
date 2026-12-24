/** U15 Audit of inventory and of property, plant and equipment: the topic pack, a theory topic with small sums, built on SA 500, SA 501, AS 2 and AS 10. */
import { definePack } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';
import { cardMaker, checksOf, theoryLadder, writtenOf, type WrittenQuestion } from './U01.kit';

const T = 'U15';

const concepts: Concept[] = [
  { id: 'c1', title: 'Which claim does a test prove?', oneLiner: 'It is there, it is ours, nothing is missing, the amount is right, the year is right.', links: ['c2', 'c5'] },
  { id: 'c2', title: 'Attending the stock count', oneLiner: 'The management counts, the auditor watches and tests (SA 501).', links: ['c1', 'c3'] },
  { id: 'c3', title: 'Whose goods, and in which year?', oneLiner: 'Ownership decides, not the place. Goods are in stock or in sales, once and only once.', links: ['c2', 'c4'] },
  { id: 'c4', title: 'The value of the stock', oneLiner: 'Lower of cost and net realisable value, item by item (AS 2).', links: ['c3', 'c2'] },
  { id: 'c5', title: 'Plant: title, additions, cost', oneLiner: 'What brings an asset into working condition is its cost. The rest is not.', links: ['c1', 'c6'] },
  { id: 'c6', title: 'Plant: wear, new value, sale', oneLiner: 'Depreciation, revaluation, replacement and disposal under AS 10.', links: ['c5', 'c7'] },
  { id: 'c7', title: 'Plant: physical check and ownership', oneLiner: 'Is it there, and is it owned? CARO asks both.', links: ['c6', 'c1'] },
];

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c1',
    difficulty: 'easy',
    text: 'An auditor picks 30 machines from the asset register and has them shown in the factory. Which assertion is mainly tested?',
    hints: ['Where does the test begin: in the books or in the factory?'],
    working: 'The test runs from the books to the machine. If a machine cannot be shown, the books contain something that does not exist.',
    explanation: 'Existence.',
    choices: [
      'Existence',
      ['Completeness', 'Turned the direction round.', 'That test starts in the factory and ends in the register.', 'key'],
      ['Valuation', 'Took sight for value.', 'Seeing a machine does not show its carrying amount.'],
      ['Rights', 'Took possession for ownership.', 'A machine on hire can be shown too.'],
    ],
  },
  {
    conceptId: 'c3',
    difficulty: 'medium',
    text: 'On 31 March goods costing ₹ 5 lakh lie unsold with a consignment agent in Surat. The client left them out of its stock, “as they are not in our store”. What is the effect?',
    hints: ['Who owns the goods until the agent sells them?'],
    working: 'The agent sells for the client. Until then the goods belong to the client, wherever they are. Closing stock is too low by ₹ 5 lakh, and so is the profit.',
    explanation: 'Stock and profit are both too low by ₹ 5 lakh.',
    choices: [
      ['There is no error, as only goods in the store count', 'Went by the place.', 'Ownership decides.', 'key'],
      ['Stock is too low, but the profit is not affected', 'Stopped at the balance sheet.', 'Closing stock also enters the statement of profit and loss.'],
      'Stock and profit are both too low by ₹ 5 lakh',
      ['Stock and profit are both too high by ₹ 5 lakh', 'Turned the effect round.', 'Something is missing, so the figures are too low.'],
    ],
  },
];
const lessonQs = checksOf(T, checks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**A figure is a bundle of claims**',
      'A balance sheet says “Inventory ₹ 90 lakh”. In these three words the management makes several claims, called **assertions**. The goods are there (**existence**). They belong to us (**rights**). None is left out (**completeness**). The amount is right (**valuation**). Purchases and sales are in the right year (**cut-off**). They are shown under the right heading (**presentation**).',
      '',
      'One test seldom proves all of them. The **direction** of a test matters: from the books to the goods proves existence, from the goods to the books proves completeness.',
      '',
      '**The stock count (SA 501).** The management counts. The auditor **attends** if inventory is material:',
      '- **Before**: study the instructions, the teams, the areas and the tags.',
      '- **During**: watch, make test counts in both directions, note damaged and old goods, stop movements or have them noted, write down the numbers of the last goods notes.',
      '- **After**: trace the counted quantities to the final list, and test the prices and the totals.',
      '',
      'If the auditor could not attend for a reason nobody foresaw, another date is chosen and the movements in between are tested. Trouble or cost alone is no excuse. For goods held by others, the auditor asks the holder for a confirmation or inspects them.',
    ].join('\n'),
  },
  {
    type: 'table',
    table: {
      caption: 'Whose goods are they on 31 March?',
      head: ['Goods', 'In the client’s stock?'],
      rows: [
        ['Received on 30 March, invoice still to come', 'Yes, and the purchase is recorded in March'],
        ['With an agent, a job worker or a carrier, but owned by the client', 'Yes'],
        ['Sent on approval, not yet accepted, time still running', 'Yes'],
        ['Held for a grower on consignment, or for a customer after a sale', 'No'],
        ['Handed over to the customer on 31 March, invoice in April', 'No, and the sale is recorded in March'],
      ],
    },
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'example',
    title: 'Worked example: a count nine days late',
    md: [
      'The stock of Chandra Stores Ltd. was counted on 9 April 2026: ₹ 32,00,000 at cost. From 1 to 9 April goods of ₹ 4,00,000 (cost) came in. Goods were sold for ₹ 6,00,000, with a gross profit of 25% on the selling price. What was the stock on 31 March?',
      '',
      '- Goods that came in later were **not there** on 31 March: take off ₹ 4,00,000.',
      '- Goods that went out later **were there**: add them, but at cost: 75% of ₹ 6,00,000 = ₹ 4,50,000.',
      '- Stock on 31 March: ₹ 32,00,000 − ₹ 4,00,000 + ₹ 4,50,000 = **₹ 32,50,000**.',
      '',
      'Among the goods are 200 coats: cost ₹ 1,500 each, selling price ₹ 1,400, cost to sell ₹ 100. Net realisable value is ₹ 1,300. The coats are written down by 200 × ₹ 200 = ₹ 40,000. The stock in the balance sheet is **₹ 32,10,000**.',
    ].join('\n'),
  },
  {
    type: 'text',
    md: [
      '**Value of inventory (AS 2)**',
      '- **Lower** of cost and net realisable value, item by item or by groups of similar items.',
      '- Cost: purchase, conversion (fixed overheads at **normal** capacity) and other costs of bringing the goods to their place and condition. Not: abnormal waste, selling costs, storage that production does not need.',
      '- Methods for goods that are alike: first-in, first-out or weighted average. Last-in, first-out is not allowed.',
      '- Materials are not written down if the finished product still covers its cost.',
      '',
      '**Evidence of value**: purchase invoices, cost records, and prices reached **after** the year end.',
    ].join('\n'),
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'table',
    table: {
      caption: 'Property, plant and equipment: what the auditor tests',
      head: ['Claim', 'Tests'],
      rows: [
        ['Existence', 'Physical check by the management at reasonable intervals, reviewed by the auditor; own inspection of some assets'],
        ['Rights', 'Title deeds, invoices, vehicle registrations; confirmation of a bank that holds the deeds; a look at hire agreements'],
        ['Completeness', 'From the factory to the register; the repairs account searched for new assets; scrap sales traced to disposals'],
        ['Cost of additions', 'Approval, invoice, freight, installation and testing in; training, service contracts, opening costs and creditable GST out'],
        ['Depreciation', 'Useful life of Schedule II, or another life with a technical reason; from the day the asset is available for use; not on freehold land'],
        ['Revaluation', 'A whole class, not only the winners; increase to revaluation surplus; a registered valuer, as CARO asks'],
        ['Disposal', 'Approval, sale price, carrying amount removed, only the profit or loss in the statement of profit and loss'],
        ['CARO 2020, clause (i)', 'Records, physical checks, title deeds, revaluation of 10% or more, proceedings for benami property'],
      ],
    },
  },
  {
    type: 'why',
    md: [
      '**Why watch a count, if the client has a list?**',
      'A list is made by those who may gain from a high figure. More closing stock means more profit, more bonus and a happier bank. Goods can be listed twice, empty boxes can be stacked behind full ones, and old goods look new on paper. An hour in the store shows what no list can show.',
    ].join('\n'),
  },
];

const card = cardMaker(T);
const cards = [
  card('c1', 'Existence', 'The asset is really there. Test: from the books to the goods.', 'Forty items of the stock list are found in the store.', 'Taking existence for ownership.'),
  card('c1', 'Completeness', 'Nothing has been left out. Test: from the goods to the books.', 'A machine in the factory is looked up in the register.', 'Testing it from the books, where the missing item cannot be seen.'),
  card('c2', 'SA 501 on inventory', 'If inventory is material, the auditor attends the count, unless this is impracticable, and tests the final records.', 'Attending the count of a mill on 31 March.', 'Letting trouble or cost excuse an absence.'),
  card('c2', 'Three stages of a count', 'Before: instructions. During: watch, test counts, condition, last goods notes. After: trace to the final list.', 'Notes of ten test counts are compared with the final list.', 'Going home when the count is over and testing no list.'),
  card('c2', 'Stock worked back', 'Counted stock − goods received since + cost of goods sent out since = stock on the balance sheet date.', '₹ 32,00,000 − ₹ 4,00,000 + ₹ 4,50,000.', 'Adding goods sent out at selling price.'),
  card('c3', 'Goods with others', 'Goods with agents, job workers or on approval belong to the client until they are sold. Evidence: confirmation or inspection.', 'Soap with an agent in Pune.', 'Leaving them out because the store is empty.'),
  card('c3', 'Goods of others', 'Goods held on consignment, for repair or for a customer after a sale are not the client’s stock.', 'A customer’s engine in the workshop.', 'Counting all that is in the store.'),
  card('c3', 'Cut-off', 'Goods notes of the last and first days show whether each receipt and each dispatch is in the right year.', 'Received on 30 March: in stock, and purchase in March.', 'Counting the goods but booking the purchase in April.'),
  card('c4', 'Net realisable value', 'Expected selling price less the costs still needed to finish and sell.', '₹ 1,400 − ₹ 100 = ₹ 1,300.', 'Comparing cost with the selling price alone.'),
  card('c4', 'Fixed overheads in stock', 'Spread on the basis of normal capacity. Idle capacity is an expense of the year.', 'Half of the capacity used: half of the fixed overheads is an expense.', 'Storing the cost of a strike in the stock.'),
  card('c5', 'Cost of an asset (AS 10)', 'Price, duties that do not come back, freight, installation and testing: all that brings it into working condition.', 'Press ₹ 12,50,000 + freight ₹ 70,000 + testing ₹ 45,000.', 'Adding training or creditable GST.'),
  card('c5', 'Repair or asset?', 'Day-to-day servicing is an expense. A replaced part that serves for years is an asset, and the old part leaves the books.', 'A new engine for a ship.', 'Keeping both the old and the new part.'),
  card('c6', 'Depreciation', 'From the day the asset is available for use, on cost less residual value, over the useful life.', 'Available on 1 October: six months in this year.', 'Starting with the first use.'),
  card('c6', 'Change of method', 'A change of the depreciation method is a change in an estimate and works for the future.', 'Reducing balance from this year on.', 'Correcting all past years.'),
  card('c6', 'Revaluation (AS 10)', 'The whole class is revalued. An increase goes to revaluation surplus, unless it reverses an earlier loss.', 'All five buildings, not only two.', 'Crediting the increase to profit.'),
  card('c6', 'Disposal', 'The carrying amount leaves the books. Only the difference to the net amount received is profit or loss.', '₹ 3,60,000 − ₹ 2,70,000 = profit ₹ 90,000.', 'Crediting the whole receipt to income.'),
  card('c7', 'Title deed', 'Proof of rights over land and buildings. If a bank holds it, the bank confirms this in writing.', 'Factory land in the name of the company.', 'Accepting a photocopy.'),
  card('c7', 'Benami property', 'Property in the name of one person, paid for and enjoyed by another. CARO asks about pending proceedings and their disclosure.', 'A flat in an employee’s name, bought and used by the company.', 'Taking it for a gift.'),
];

const written: WrittenQuestion[] = [
  {
    conceptId: 'c2',
    difficulty: 'complex',
    text: 'Stock counted on 6 April 2026 was ₹ 24,00,000 at cost. Since 31 March goods of ₹ 3,00,000 (cost) had come in, and goods had been sold for ₹ 5,00,000 with a gross profit of 20% on the selling price. What was the stock at cost on 31 March?',
    hints: ['Go back in time: undo what happened from 1 to 6 April.', 'Stock is measured at cost.'],
    working: 'Cost of the goods sold: 80% of ₹ 5,00,000 = ₹ 4,00,000. Stock: ₹ 24,00,000 − ₹ 3,00,000 + ₹ 4,00,000 = ₹ 25,00,000.',
    explanation: 'The stock on 31 March was ₹ 25,00,000.',
    choices: [
      ['₹ 26,00,000', 'Added the goods sold at selling price.', 'The gross profit of ₹ 1,00,000 is no part of the stock.', 'key'],
      '₹ 25,00,000',
      ['₹ 23,00,000', 'Worked forward instead of back.', 'Receipts are taken off, and dispatches are added.'],
      ['₹ 21,00,000', 'Left out the goods sold.', 'They were still there on 31 March.'],
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'medium',
    text: 'A table cost ₹ 4,000 to make. It can be sold for ₹ 4,300 after polishing for ₹ 250 and with a commission of ₹ 200. At what amount should the auditor expect it in the stock?',
    hints: ['Which costs still have to be spent before the money comes in?'],
    working: 'Net realisable value: ₹ 4,300 − ₹ 250 − ₹ 200 = ₹ 3,850. This is below the cost of ₹ 4,000.',
    explanation: 'At its net realisable value of ₹ 3,850.',
    choices: [
      ['₹ 4,300', 'Took the selling price.', 'Profit that is not yet earned stays out of the stock.'],
      ['₹ 4,050', 'Forgot the commission.', 'All costs needed to sell are taken off.'],
      ['₹ 4,000', 'Compared the cost with the selling price only.', 'After the costs still to come, less than ₹ 4,000 remains.', 'key'],
      '₹ 3,850',
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'easy',
    text: 'The auditor reads through the repairs account of a company. What is the auditor most likely looking for?',
    hints: ['What kind of asset would be missing from the register?'],
    working: 'New machines or large replacements that were booked as repairs are missing among the assets. The search tests completeness of the assets.',
    explanation: 'New assets that were wrongly charged as an expense.',
    choices: [
      'New assets that were wrongly charged as an expense',
      ['Land that was sold but is still in the balance sheet', 'Looked for a sale in the wrong account.', 'Land is not repaired, and its sale leaves other traces.'],
      ['Loans that the directors have taken from the company', 'Moved to another area.', 'Loans are not found among repairs.'],
      ['Depreciation that was charged on freehold land', 'Moved to another account.', 'Depreciation has an account of its own.', 'key'],
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'medium',
    text: 'The auditor has inspected a crane in the client’s yard. Which question is still open after this?',
    hints: ['What can the eye not see?'],
    working: 'Inspection proves that the crane exists and shows its condition. It does not show the owner. The invoice, the registration or a hire agreement does.',
    explanation: 'Whether the crane belongs to the client.',
    choices: [
      ['Whether the crane exists', 'Overlooked what inspection proves.', 'The auditor has just seen it.', 'key'],
      ['Whether the crane is in the yard', 'Overlooked what inspection proves.', 'It was inspected there.'],
      'Whether the crane belongs to the client',
      ['Whether the crane looks damaged', 'Overlooked what inspection proves.', 'Its condition can be seen.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'complex',
    text: 'A machine (cost ₹ 6,00,000, accumulated depreciation ₹ 4,20,000) was sold for ₹ 1,50,000. The company credited ₹ 1,50,000 to other income and did nothing else. By how much is its profit too high?',
    hints: ['What should have been recorded? Compare it with what was recorded.'],
    working: 'Carrying amount: ₹ 6,00,000 − ₹ 4,20,000 = ₹ 1,80,000. Sold for ₹ 1,50,000: a loss of ₹ 30,000. Recorded was an income of ₹ 1,50,000. The profit is too high by ₹ 1,50,000 + ₹ 30,000 = ₹ 1,80,000.',
    explanation: 'By ₹ 1,80,000, the carrying amount that was not removed.',
    choices: [
      ['By ₹ 30,000', 'Gave the loss on the sale.', 'The income of ₹ 1,50,000 has to be reversed as well.'],
      ['By ₹ 1,50,000', 'Reversed the income only.', 'The loss of ₹ 30,000 is still missing.', 'key'],
      ['By ₹ 4,50,000', 'Used the cost in place of the carrying amount.', 'Depreciation of ₹ 4,20,000 was charged in earlier years.'],
      'By ₹ 1,80,000',
    ],
  },
];

const glossary = [
  { term: 'Assertion', definition: 'A claim that the management makes by showing an item in the accounts, such as that it exists or is owned.' },
  { term: 'Physical count', definition: 'The counting, weighing or measuring of goods in the store.' },
  { term: 'Test count', definition: 'A count of some items by the auditor, to see whether the count of the client can be relied on.' },
  { term: 'Perpetual system', definition: 'Stock records that are kept up to date after each receipt and each issue.' },
  { term: 'Job worker', definition: 'A person who works on the goods of another for a fee.' },
  { term: 'Net realisable value', definition: 'The expected selling price less the costs still needed to finish and sell the goods.' },
  { term: 'Normal capacity', definition: 'The output that a plant reaches on average over some periods under normal conditions.' },
  { term: 'Asset register', definition: 'The record of all property, plant and equipment, with cost, place, date and depreciation of each item.' },
  { term: 'Carrying amount', definition: 'The amount at which an asset stands in the books after depreciation and impairment.' },
  { term: 'Residual value', definition: 'What an asset is expected to bring at the end of its useful life.' },
  { term: 'Benami property', definition: 'Property held in the name of one person, for which another has paid and from which that other person benefits.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P10',
    unitId: 'P10-M7',
    unitTitle: 'Audit under the Companies Act, 2013',
    title: 'Audit of inventory and of property, plant and equipment',
    summary: 'Which claim each audit test proves, how an auditor attends a stock count under SA 501 and works it back to the balance sheet date, whose goods belong in stock, how value and cut-off are tested, and how cost, depreciation, revaluation, disposal and ownership of plant are audited.',
    theory: true,
  },
  concepts,
  lesson,
  cards,
  handwritten: writtenOf(T, written),
  ladder: theoryLadder(T, {
    lesson: 'Lesson: a figure is a bundle of claims',
    cards: 'Cards: count, value, plant',
    know: ['Know the claims', ['true-of-assertions', 'match-assertions', 'true-of-the-count', 'tf-count'], [3]],
    practise: ['Plant: first tests', ['asset-or-expense', 'true-of-plant', 'which-assertion-for-plant']],
    guided: ['Which assertion?', ['which-assertion-for-stock', 'which-assertion-for-plant'], [4]],
    medium: ['Count, ownership and value', ['attending-the-count', 'whose-stock-is-it', 'valuation-cases'], [2]],
    more: ['Plant in practice', ['changes-after-purchase', 'title-and-physical-check', 'which-assertion-for-stock']],
    complexWritten: [1, 5],
  }),
  glossary,
});
