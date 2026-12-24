/**
 * F23 Estimating the working capital needed: the topic pack. The value of each stock at the cost spent so far, debtors at
 * cost or at sales, what suppliers and workers finance, the safety margin, total cost against cash cost, and a second shift.
 */
import { held, partDone, withMargin } from '@/engine/finance/workingCapital';
import { formatRupees as r } from '@/engine/math/money';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';

const T = 'F23';

const concepts: Concept[] = [
  { id: 'c1', title: 'Stock of raw material', oneLiner: 'Units planned × material per unit × the time it lies in store, as a share of the year.', links: ['c2', 'c4'] },
  { id: 'c2', title: 'Work in progress', oneLiner: 'Each cost counts to its own degree of completion: material often 100%, wages and overheads often 50%.', links: ['c1', 'c3'] },
  { id: 'c3', title: 'Finished goods and debtors', oneLiner: 'Finished goods stand at the cost of production. Debtors stand at cost or at the selling price, as the question says.', links: ['c2', 'c6'] },
  { id: 'c4', title: 'Creditors and costs outstanding', oneLiner: 'Suppliers, workers and customers who pay early finance part of the stocks.', links: ['c1', 'c5'] },
  { id: 'c5', title: 'The statement and the margin', oneLiner: 'Current assets less current liabilities, with cash to be kept and a margin for what cannot be foreseen.', links: ['c4', 'c6'] },
  { id: 'c6', title: 'Total cost and cash cost', oneLiner: 'Cash cost leaves out depreciation and profit, as neither needs money to be found.', links: ['c3', 'c5'] },
  { id: 'c7', title: 'A second shift', oneLiner: 'Output doubles, but fixed overheads and work in progress do not, so the need grows by less than twice.', links: ['c2', 'c5'] },
];

// ---------------------------------------------------------------- the worked example

/** Netravati Ltd: 48,000 kettles a year, 4,000 a month. */
export const UNIT = { material: 100, wages: 40, overheads: 30, depreciation: 10, selling: 10, profit: 30 } as const;
const month = 4000;
const year = 12 * month;
const made = UNIT.material + UNIT.wages + UNIT.overheads;
const sold = made + UNIT.selling;
export const NEED = {
  material: held(year * UNIT.material, 2, 12),
  progress: held(year * partDone(UNIT.material, UNIT.wages + UNIT.overheads, 100, 50), 0.5, 12),
  finished: held(year * made, 1, 12),
  debtors: held(year * 0.75 * sold, 2, 12),
  cash: 1_00_000,
  creditors: held(year * UNIT.material, 1.5, 12),
  wages: held(year * UNIT.wages, 0.5, 12),
  overheads: held(year * UNIT.overheads, 1, 12),
};
export const ASSETS = NEED.material + NEED.progress + NEED.finished + NEED.debtors + NEED.cash;
export const OWED = NEED.creditors + NEED.wages + NEED.overheads;
export const TOTAL = withMargin(ASSETS - OWED, 10, 'net');

const n = (x: number) => r(x).replace('₹ ', '');
const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c3',
    difficulty: 'easy',
    text: 'In the estimate of Netravati Ltd, all goods that customers have not yet paid for are valued at ₹ 180 and not at ₹ 220. Why?',
    hints: ['What did a kettle cost the company in cash, up to the sale?'],
    working: 'A kettle costs ₹ 100 + ₹ 40 + ₹ 30 + ₹ 10 = ₹ 180 in cash. The rest of the price is depreciation and profit.',
    explanation: '₹ 180 is the money spent on each kettle. The other ₹ 40 has never left the company, so it does not have to be found.',
    choices: [
      ['Some of the customers may never pay their debts', 'Took the gap for an allowance for bad debts.', 'A doubtful debt is a separate matter. The gap here is profit and depreciation.', 'key'],
      ['Customers are allowed a discount of ₹ 40', 'Looked for a cut in price.', 'Customers owe ₹ 220. The estimate asks what the company has spent.'],
      'Only ₹ 180 of cash has been spent on each',
      ['Selling expenses are not part of the cost', 'Left out the ₹ 10 of selling expenses.', 'They are in the ₹ 180, since the goods have been sold.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'medium',
    text: 'Suppose Netravati Ltd wanted a margin equal to 10% of its total working capital, margin included. The net figure before the margin is ₹ 21,30,000. What would the total be?',
    conventions: ['Work to the nearest rupee.'],
    hints: ['If the margin is 10% of the total, the ₹ 21,30,000 is 90% of it.'],
    working: '₹ 21,30,000 ÷ 90% = ₹ 23,66,667.',
    explanation: 'The total is ₹ 23,66,667, of which 10%, or ₹ 2,36,667, is margin.',
    choices: [
      ['₹ 23,43,000', 'Added 10% of the net figure.', 'That margin is less than 10% of the total.', 'key'],
      '₹ 23,66,667',
      ['₹ 19,17,000', 'Took the margin off.', 'A margin is extra money to be arranged.'],
      ['₹ 21,30,000', 'Left out the margin.', 'The company wants more than the bare need.'],
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**How much money will the next year tie up?**',
      'Netravati Ltd makes electric kettles. Before it earns a rupee it must pay for steel, wages and power, keep finished kettles in its warehouse, and wait for dealers to pay. The money stuck on this road is its **working capital**. An estimate walks along the road and asks at each stage: **how many units are here, and how much has been spent on each so far?**',
      '',
      'Every line of the estimate has the same shape:',
      '**units a year × cost spent so far × time at this stage ÷ time in a year**',
      '',
      'What others finance is taken off. Suppliers give credit, workers are paid after they have worked, and some customers pay in advance.',
      '',
      'State your year: 52 weeks, 12 months, or 360 or 365 days. Then use the same year on every line.',
    ].join('\n'),
  },
  {
    type: 'steps',
    title: 'Stage by stage',
    steps: [
      { title: 'Raw material in store', md: 'Only the material has been paid for. If two materials are stored for different periods, take each by itself.' },
      { title: 'Work in progress', md: 'Some units have just begun and others are nearly done. Material put in at the start is **100%** there. Costs that build up evenly are **50%** there on average. If 60% of a material goes in at the start and the rest evenly, it is 60% + half of 40% = **80%** complete. If a question gives its own degree of completion, use that.' },
      { title: 'Finished goods', md: 'Material, wages and overheads in full. Selling expenses are not yet spent, so leave them out.' },
      { title: 'Debtors', md: 'Take **credit sales** only. Value them as the question says: at the **selling price**, which is what customers owe, or at the **cost of sales**, which is what the company has spent. Selling expenses now belong to the cost.' },
      { title: 'Creditors and outstanding costs', md: 'Creditors come from **purchases**, and not from use, if stocks change. Wages paid half a month in arrears leave half a month’s wages owing. Leave depreciation out of outstanding overheads, for it is owed to nobody. An expense paid in advance is a current asset. An advance from a customer is a current liability.' },
      { title: 'Cash and the margin', md: 'Add the cash that must be kept. Then add the margin for contingencies, on the base that is stated. **10% of net working capital** on ₹ 90,000 is ₹ 9,000. **10% of the total** is ₹ 90,000 ÷ 90% − ₹ 90,000 = ₹ 10,000.' },
    ],
  },
  {
    type: 'example',
    title: 'Worked example: the estimate of Netravati Ltd on a cash cost basis',
    md: [
      `The plan is ${n(year)} kettles, ${n(month)} a month. A kettle takes material of ₹ 100, wages of ₹ 40, overheads of ₹ 40 with ₹ 10 of depreciation in them, and selling expenses of ₹ 10. The price is ₹ 220.`,
      'Material is kept for 2 months, a kettle is in production for half a month, and finished goods wait for 1 month. A quarter of sales are for cash. Dealers pay after 2 months. Suppliers wait 1½ months, workers half a month, and overheads are paid a month late. Selling expenses are paid at once. All material goes in at the start. The company keeps ₹ 1,00,000 of cash and adds 10% of the net figure for contingencies.',
      '',
      'Cash cost is ₹ 170 for a finished kettle and ₹ 180 for one that is sold.',
    ].join('\n'),
    table: {
      caption: 'Estimate of working capital, cash cost basis',
      head: ['Particulars', 'Working', '₹'],
      rows: [
        ['Raw material', '4,000 × 2 × ₹ 100', n(NEED.material)],
        ['Work in progress', '4,000 × ½ × (₹ 100 + 50% of ₹ 70)', n(NEED.progress)],
        ['Finished goods', '4,000 × 1 × ₹ 170', n(NEED.finished)],
        ['Debtors', '4,000 × 75% × 2 × ₹ 180', n(NEED.debtors)],
        ['Cash', 'As decided', n(NEED.cash)],
        ['Current assets', 'Total', n(ASSETS)],
        ['Creditors', '4,000 × 1½ × ₹ 100', n(NEED.creditors)],
        ['Wages outstanding', '4,000 × ½ × ₹ 40', n(NEED.wages)],
        ['Overheads outstanding', '4,000 × 1 × ₹ 30', n(NEED.overheads)],
        ['Current liabilities', 'Total', n(OWED)],
        ['Net working capital', `${n(ASSETS)} − ${n(OWED)}`, n(ASSETS - OWED)],
        ['Margin', '10% of the net figure', n(TOTAL - ASSETS + OWED)],
        ['Working capital needed', 'Total', n(TOTAL)],
      ],
    },
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'table',
    table: {
      caption: 'Total cost basis and cash cost basis',
      head: ['Item', 'Total cost basis', 'Cash cost basis'],
      rows: [
        ['Work in progress and finished goods', 'With depreciation', 'Without depreciation'],
        ['Debtors', 'Usually at the selling price', 'At the cash cost of sales'],
        ['Outstanding overheads', 'Without depreciation', 'Without depreciation'],
        ['What it shows', 'The current assets as the books will show them', 'The money that must really be found'],
      ],
    },
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'why',
    md: [
      '**Why should depreciation and profit stay out?**',
      'Suppose Netravati Ltd borrows for its working capital. It needs money to pay for steel, workers and power. It pays nobody for depreciation, and nobody for its own profit. An estimate with both in it asks the bank for money that will not be used.',
      'Books of account show debtors at the selling price all the same, since that is what customers owe. Neither figure is wrong. They answer different questions, so read which one is asked, and **state your basis** if the question is silent.',
    ].join('\n'),
  },
  {
    type: 'text',
    md: [
      '**Two shifts**',
      'Netravati Ltd gets orders for twice as many kettles and adds a second shift. Does the need double? Take it line by line.',
      '- **Raw material**: use doubles, but the stock may rise by less, as deliveries can come more often. Follow the question.',
      '- **Work in progress**: the second shift takes over the units left by the first. The number in progress stays the same.',
      '- **Finished goods**: twice the units, but each costs less, as the same **fixed overheads** are shared by twice the output.',
      '- **Debtors and creditors**: they double if the credit periods stay the same.',
      '- **Wages and variable overheads outstanding**: they double. Fixed overheads outstanding do not.',
      '',
      'The extra need is the estimate for two shifts less the estimate for one. It is usually less than the need of the first shift.',
    ].join('\n'),
  },
];

// ---------------------------------------------------------------- cards

const card = cardMaker(T);
const cards = [
  card('c1', 'Money tied up in raw material', 'Units a year × material cost per unit × time in store ÷ time in the year.', '48,000 × ₹ 100 × 2 ÷ 12 = ₹ 8,00,000.', 'Using the total cost of a unit.'),
  card('c1', 'Two materials with different storage periods', 'Work out the stock of each material with its own cost and its own period, then add.', 'Steel for 2 months and fittings for 1 month.', 'Using an average period for both.'),
  card('c2', 'Value of work in progress', 'Units in progress × (material × its % of completion + wages and overheads × their % of completion).', '2,000 × (₹ 100 + 50% of ₹ 70) = ₹ 2,70,000.', 'Taking units in progress at full cost.'),
  card('c2', 'Material goes in partly at the start and partly along the way', 'Average completion = part put in at the start + half of the rest.', '60% at the start: 60% + 20% = 80%.', 'Taking 100%, or only the 60%.'),
  card('c3', 'Money tied up in finished goods', 'Units held × cost of production. No selling expenses and no profit.', '4,000 × ₹ 170 = ₹ 6,80,000.', 'Adding selling expenses before the goods are sold.'),
  card('c3', 'Debtors in an estimate of working capital', 'Credit sales only × credit period, at cost or at the selling price as the question says.', '4,000 × 75% × 2 × ₹ 180 = ₹ 10,80,000 at cost.', 'Counting cash sales.'),
  card('c3', 'Exports sold below the home price: cost of sales', 'First bring the sales up to the home price, then apply the cost percentage.', '₹ 90 of exports at 10% below home price is ₹ 100 at home. At 25% gross profit the cost is ₹ 75.', 'Applying the home rate of profit to export sales.'),
  card('c4', 'Creditors for material', 'Credit purchases × credit period ÷ year. Purchases = material used + closing stock − opening stock.', 'Use ₹ 12,00,000, stock up by ₹ 60,000: purchases ₹ 12,60,000.', 'Working from material used when stock changes.'),
  card('c4', 'Outstanding overheads', 'Overheads paid in cash × time in arrears. Depreciation is left out.', '₹ 40 with ₹ 10 of depreciation: use ₹ 30.', 'Treating depreciation as owed.'),
  card('c4', 'Advances in an estimate of working capital', 'An advance from a customer is a current liability. An advance to a supplier or a prepaid expense is a current asset.', 'Insurance paid for the year on 1 April is prepaid.', 'Putting both on the same side.'),
  card('c5', 'Net working capital to be arranged', 'Current assets, with cash to be kept, less current liabilities, plus any margin.', '₹ 29,30,000 − ₹ 8,00,000 = ₹ 21,30,000 before the margin.', 'Leaving out the cash balance.'),
  card('c5', 'Safety margin: two bases', '10% of net: net × 110%. 10% of the total: net ÷ 90%.', '₹ 90,000 gives ₹ 99,000 or ₹ 1,00,000.', 'Not reading which base is meant.'),
  card('c6', 'Cash cost basis', 'Stocks and debtors at costs paid in cash: no depreciation and no profit.', 'A kettle sold for ₹ 220 counts as ₹ 180.', 'Taking out profit but keeping depreciation.'),
  card('c7', 'Which balances double with a second shift?', 'Debtors, creditors and outstanding wages double. Work in progress does not. Fixed overheads per unit are halved.', 'Fixed cost of ₹ 20 a unit becomes ₹ 10.', 'Doubling the whole estimate.'),
];

// ---------------------------------------------------------------- hand-written questions

const written: WrittenQuestion[] = [
  {
    conceptId: 'c2',
    difficulty: 'medium',
    text: 'A process takes one month. All material goes in at the start, and wages and overheads build up evenly. The company now shortens the process to half a month, with the same yearly output and the same cost per unit. What happens to work in progress?',
    hints: ['Does the degree of completion of an average unit change?', 'How many units are in the works at a time?'],
    working: 'Units in progress fall from one month’s output to half a month’s. An average unit is still 100% complete for material and 50% for the rest.',
    explanation: 'The number of units halves and the cost in each stays the same, so work in progress is halved.',
    choices: [
      ['It falls to a quarter, as units are also less complete', 'Counted the shorter time twice.', 'In a shorter process the average unit is still half done.', 'key'],
      'It is halved, as half as many units are in progress',
      ['It does not change, as the yearly output is the same', 'Looked at output and not at time.', 'Fewer units are in the works at any one time.'],
      ['Only its wages and overheads are halved, not material', 'Kept the units and changed the costs.', 'There are fewer units, and each has material in it.'],
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'easy',
    text: 'Which of these reduces the working capital that a company has to find?',
    hints: ['Who is waiting for money, and who has it in the meantime?'],
    working: 'If wages are paid later, the workers wait and the company keeps the money for longer. The other three send money out earlier or hold it for longer.',
    explanation: 'Paying wages monthly and not weekly leaves more wages outstanding, so the workers finance more of the stocks.',
    choices: [
      ['Paying the rent for a year in advance', 'Took a payment in advance for a source of money.', 'The money goes out before the building is used, so more has to be found.', 'key'],
      ['Giving customers two months to pay, not one', 'Mixed up credit given and credit received.', 'Debtors rise, and so does the need.'],
      'Paying wages once a month and not every week',
      ['Buying steel for three months, not for one', 'Expected a larger order to save working capital.', 'A larger stock ties up more money, whatever is saved on the price.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'complex',
    text: 'An estimate on a cash cost basis comes to ₹ 40 lakh. The accountant’s estimate for the same plan has finished goods at total cost and debtors at the selling price, and comes to ₹ 49 lakh. The company borrows the whole of the lower figure. Will it run short of cash because of the gap?',
    hints: ['What is the ₹ 9 lakh made of?'],
    working: 'The gap of ₹ 9 lakh is depreciation in finished goods and debtors, and profit in debtors. No supplier or worker has to be paid for either.',
    explanation: 'No. The gap is depreciation and profit, for which no payment is made.',
    choices: [
      ['Yes, as debtors will really stand at the selling price', 'Took the balance in the books as money to be found.', 'Customers owe the price, but the company has spent only the cost.', 'key'],
      ['Yes, as depreciation has to be paid when the year ends', 'Took depreciation as a payment.', 'It is a book entry. No money goes out for it.'],
      ['No, as banks lend only on the lower of two estimates', 'Gave a rule of lending in place of the reason.', 'The question is whether cash runs short, and that depends on payments.'],
      'No, as the gap is depreciation and profit, not payments',
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'medium',
    text: 'Two students estimate the same company’s working capital and get different answers. Both sets of sums are correct. One took 52 weeks and debtors at cost. The other took 12 months and debtors at the selling price. The question had said nothing on either point. What should each have done?',
    hints: ['A reader must be able to follow the figure.'],
    working: 'Where a question is silent, more than one basis can be defended. The answer is complete only if the basis is written down and used throughout.',
    explanation: 'Each should have stated the basis used, and kept to it on every line.',
    choices: [
      ['Given both answers and left the choice to the reader', 'Avoided the choice.', 'An estimate has to end in one figure, on a basis that is stated.', 'key'],
      'Stated the basis used, and kept to it throughout',
      ['Taken the higher figure, as it is the safer one', 'Took caution for a method.', 'Safety is the work of the margin, which is added openly.'],
      ['Taken the average, as both bases can be defended', 'Mixed two bases into one figure.', 'The average rests on no basis at all.'],
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'complex',
    text: 'On one shift a company needs working capital of ₹ 60 lakh. It adds a second shift, and output and sales double. All credit periods stay the same. A director expects to need ₹ 120 lakh. Which reason best shows that the figure is likely to be too high?',
    hints: ['Which balance stays as it is when one shift hands over to the next?'],
    working: 'Debtors and creditors double. Units in progress do not, since the second shift carries on with the units of the first. Finished goods cost less each, as fixed overheads are spread wider.',
    explanation: 'Work in progress stays about the same, and fixed overheads per unit fall.',
    choices: [
      ['Debtors will not rise, as the customers are the same', 'Looked at the customers and not at the sales.', 'Twice the sales on the same terms leave twice the debts.', 'key'],
      ['Suppliers will finance the whole of the extra output', 'Overstated what credit from suppliers does.', 'They finance material for their credit period, and nothing else.'],
      ['Machines are used more, so depreciation pays for it', 'Confused fixed and working capital.', 'Fuller use of machines does not put cash into stocks and debts.'],
      'Work in progress and fixed overheads will not double',
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

const ladder = [
  lessonLevel(T, 1, 'Lesson: money on the road'),
  cardsLevel(T, 2, 'Cards: each line of the estimate'),
  questionLevel(T, 3, 'recognition', 'What is spent at each stage', 10, 0.8, { templateIds: ['F23.cost-held-at-each-stage', 'F23.true-estimates', 'F23.tf-estimates'], handwrittenIds: hwIds(T, 2) }),
  questionLevel(T, 4, 'practice', 'First figures', 10, 0.7, { kinds: ['mcq'], difficulty: ['easy'] }),
  questionLevel(T, 5, 'guided', 'Assets, one at a time', 8, 0.7, { templateIds: ['F23.stock-of-two-materials', 'F23.work-in-progress-half-done', 'F23.stock-of-finished-goods', 'F23.debtors-at-cost'] }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'What others finance, and the margin', 10, 0.7, {
    templateIds: ['F23.wages-and-overheads-outstanding', 'F23.creditors-when-stock-changes', 'F23.where-does-it-belong', 'F23.net-working-capital-with-margin', 'F23.margin-as-a-share-of-the-total'],
    handwrittenIds: hwIds(T, 1, 4),
  }),
  questionLevel(T, 7, 'medium', 'Cost, sales and cash cost', 10, 0.7, { templateIds: ['F23.profit-inside-debtors', 'F23.debtors-on-cash-cost', 'F23.total-cost-against-cash-cost', 'F23.debtors-at-home-and-abroad', 'F23.three-statements-cash-cost'] }),
  questionLevel(T, 8, 'complex', 'Harder questions', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 3, 5) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 180 }),
];

const glossary = [
  { term: 'Working capital', definition: 'The money tied up in current assets. Net of current liabilities, it is what the company itself must find.' },
  { term: 'Holding period', definition: 'The time for which a stock is kept before it moves to the next stage.' },
  { term: 'Degree of completion', definition: 'How much of a cost has been spent on a unit in progress, as a percentage of what a finished unit takes.' },
  { term: 'Conversion cost', definition: 'Wages and overheads: the cost of turning material into goods.' },
  { term: 'Lag in payment', definition: 'The time between using a service, such as labour, and paying for it.' },
  { term: 'Total cost basis', definition: 'An estimate that values stocks at all costs, with depreciation, and usually debtors at the selling price.' },
  { term: 'Cash cost basis', definition: 'An estimate that counts only costs that are paid in cash.' },
  { term: 'Safety margin', definition: 'An extra sum added to the estimate for contingencies, on net working capital or as a share of the total.' },
  { term: 'Prepaid expense', definition: 'An expense paid before the service is received; a current asset.' },
  { term: 'Double shift working', definition: 'Running the same plant for two spells of work a day.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P11',
    unitId: 'P11-M6',
    unitTitle: 'Working capital management',
    title: 'Estimating the working capital needed',
    summary:
      'The working capital that a plan of output needs, stage by stage: raw material, work in progress by degree of completion, finished goods, debtors at cost or at sales, creditors, wages and overheads outstanding, cash and the safety margin, on total cost and on cash cost, and the effect of a second shift.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
