/**
 * C05 Cost sheet, stocks, profit and quotations: the topic pack. Where work in progress and finished
 * goods enter the cost sheet and how they are valued, cost and profit per unit, profit on cost and
 * on sales, and estimates for tenders built with overhead percentages.
 */
import { formatRupees as r } from '@/engine/math/money';
import { closingStockValue, costSheet, estimate } from '@/engine/costing/costSheet';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';
import { cardMaker, handWritten, hwIds, lessonChecks } from './costing.helpers';

const T = 'C05';

const concepts: Concept[] = [
  { id: 'c1', title: 'Work in progress and works cost', oneLiner: 'Opening work in progress is added and closing work in progress deducted, before works cost is reached.', links: ['c2'] },
  { id: 'c2', title: 'Finished goods and cost of goods sold', oneLiner: 'Cost of production plus opening finished goods less closing finished goods is the cost of goods sold.', links: ['c1', 'c3', 'c6'] },
  { id: 'c3', title: 'Valuing closing finished goods', oneLiner: 'Units left × cost of production per unit made. No selling cost and no profit is included.', links: ['c2', 'c4'] },
  { id: 'c4', title: 'Cost and profit per unit', oneLiner: 'Production costs are spread over the units made, and selling costs over the units sold.', links: ['c3', 'c6'] },
  { id: 'c5', title: 'Profit on cost and on sales', oneLiner: 'The same profit is a higher percentage of cost than of sales. 25% on cost is 20% on sales.', links: ['c6', 'c7'] },
  { id: 'c6', title: 'The full sheet down to profit', oneLiner: 'Sales less the cost of sales is the profit. Each pair of stocks enters at its own stage.', links: ['c1', 'c2', 'c5'] },
  { id: 'c7', title: 'Estimates and tenders', oneLiner: 'A cost sheet made in advance: expected direct costs, overheads at known rates, and the profit wanted.', links: ['c5'] },
];

/** The lamp maker of the lesson; its figures come from the engine and are checked in the pack test. */
export const LAMPS = (() => {
  const base = {
    material: { opening: 30000, purchases: 210000, closing: 40000 },
    directWages: 120000,
    factoryOverheads: 72000,
    workInProgress: { opening: 18000, closing: 10000 },
    administration: 40000,
  };
  const made = 2200;
  const sold = 2000;
  const costOfProduction = costSheet(base).costOfProduction;
  const closing = closingStockValue(costOfProduction, made, made - sold);
  return { made, sold, closing, sheet: costSheet({ ...base, finishedGoods: { opening: 0, closing }, sellingDistribution: 30000, sales: 500000 }) };
})();
/** The tender of the lesson, with the profit wanted on cost and on the price. */
const ORDER = { material: 20000, directWages: 10000, factoryPctOfWages: 60, administrationPctOfWorks: 10, sellingPctOfWorks: 5, profitPct: 20 } as const;
export const TENDER = { onCost: estimate({ ...ORDER, profitOn: 'cost' }), onPrice: estimate({ ...ORDER, profitOn: 'price' }) };

const checks = lessonChecks(T, [
  {
    conceptId: 'c3',
    difficulty: 'easy',
    text: 'The lamp maker of the lesson values its 200 unsold lamps at ₹ 200 each. Why does it not add the ₹ 15 of selling cost for each lamp?',
    hints: ['For which lamps was the selling cost incurred?'],
    working: 'Selling and distribution overheads of ₹ 30,000 were incurred for the 2,000 lamps sold.',
    explanation: 'The unsold lamps have not yet caused any selling cost, so they are valued at the cost of production.',
    choices: [
      ['Selling cost is not a cost at all', 'Left selling cost out of the cost sheet altogether.', 'It is a cost, but only of the lamps that were sold.', 'key'],
      ['Selling cost is already inside the works cost', 'Placed selling cost in the factory.', 'It enters after the cost of goods sold.'],
      'The unsold lamps have caused no selling cost yet',
      ['Stock is always valued at works cost', 'Left out administration overheads related to production.', 'Finished goods here are valued at the cost of production.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'easy',
    text: 'A lamp costs ₹ 240 and is sold for ₹ 300. What is the profit as a percentage of sales?',
    hints: ['Divide the profit by the price, not by the cost.'],
    working: '₹ 60 ÷ ₹ 300 × 100 = 20%.',
    explanation: 'The profit of ₹ 60 is 20% of the price. On the cost it is 25%.',
    choices: [
      ['25%', 'Divided the profit by the cost.', 'That is the profit on cost.', 'key'],
      ['80%', 'Gave the cost as a percentage of sales.', 'The question asks for the profit.'],
      ['60%', 'Took the profit in rupees as a percentage.', 'The ₹ 60 must be compared with the price of ₹ 300.'],
      '20%',
    ],
  },
]);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**Three kinds of stock, three places**',
      'At the end of a year a factory holds raw material, half-finished work and finished goods. None of these is a cost of the goods sold in the year, so each is taken out, and the stock held at the start is brought in.',
      'The only question is **where**. Each stock is adjusted at the stage whose costs it already holds.',
      '**Raw material** is adjusted while finding the material consumed.',
      '**Work in progress** holds material, wages and factory overheads. It is adjusted just before works cost.',
      '**Finished goods** hold the whole cost of production. They are adjusted just after it, to reach the cost of goods sold.',
      'Administration overheads that relate to production are part of that cost, so they are in the value of the stock. When a question gives one figure for office overheads and says nothing more, treat it this way and write down the assumption.',
    ].join('\n'),
  },
  {
    type: 'example',
    title: 'Worked example: a lamp maker’s first year of sales',
    md: [
      'The factory made 2,200 lamps and sold 2,000 of them for a total of ₹ 5,00,000. It had no finished lamps at the start. Administration overheads relate to production.',
      `1. **Material consumed**: ${r(30000)} + purchases ${r(210000)} − ${r(40000)} = ${r(LAMPS.sheet.materialConsumed)}. With direct wages of ${r(120000)}, prime cost is ${r(LAMPS.sheet.primeCost)}.`,
      `2. **Works cost**: ${r(320000)} + factory overheads ${r(72000)} + opening work in progress ${r(18000)} − closing work in progress ${r(10000)} = ${r(LAMPS.sheet.worksCost)}.`,
      `3. **Cost of production**: ${r(400000)} + administration overheads ${r(40000)} = ${r(LAMPS.sheet.costOfProduction)}, or ${r(200)} for each of the 2,200 lamps.`,
      `4. **Cost of goods sold**: 200 lamps are left, worth 200 × ${r(200)} = ${r(LAMPS.closing)}. So ${r(440000)} − ${r(40000)} = ${r(LAMPS.sheet.costOfGoodsSold)}.`,
      `5. **Cost of sales**: ${r(400000)} + selling and distribution overheads ${r(30000)} = ${r(LAMPS.sheet.costOfSales)}.`,
      `6. **Profit**: ${r(500000)} − ${r(430000)} = ${r(LAMPS.sheet.profit ?? 0)}, or ${r(35)} for each lamp sold.`,
    ].join('\n'),
  },
  { type: 'check', question: checks[0] as Question },
  {
    type: 'table',
    table: {
      caption: 'The same profit on cost and on sales',
      head: ['Cost', 'Profit', 'Sales', 'On cost', 'On sales'],
      rows: [
        ['₹ 100', '₹ 25', '₹ 125', '25%', '20%'],
        ['₹ 80', '₹ 20', '₹ 100', '25%', '20%'],
        ['₹ 100', '₹ 50', '₹ 150', '50%', '33.33%'],
        ['₹ 90', '₹ 10', '₹ 100', '11.11%', '10%'],
      ],
    },
  },
  {
    type: 'why',
    md: [
      '**Why can you not just add 20% when the profit is on sales?**',
      `Suppose the cost is ${r(40000)} and the profit wanted is 20% on sales. Adding 20% of the cost gives a price of ${r(48000)} and a profit of ${r(8000)}.`,
      `But ${r(8000)} is only 16.67% of ${r(48000)}. The profit has fallen short, because the price is a bigger figure than the cost.`,
      `Start from the price instead. If the price is 100, the profit is 20 and the cost is 80. So the price is ${r(40000)} × 100 ÷ 80 = ${r(50000)}, and the profit of ${r(10000)} is exactly 20% of it.`,
    ].join('\n'),
  },
  { type: 'check', question: checks[1] as Question },
  {
    type: 'steps',
    title: 'Preparing a tender',
    steps: [
      { title: 'Estimate the direct costs', md: `A job needs material of ${r(20000)} and wages of ${r(10000)}. Prime cost: ${r(TENDER.onCost.primeCost)}.` },
      { title: 'Add factory overheads at the known rate', md: `At 60% of direct wages: ${r(6000)}. Works cost: ${r(TENDER.onCost.worksCost)}.` },
      { title: 'Add the other overheads', md: `Administration at 10% of works cost is ${r(3600)}, and selling and distribution at 5% of works cost is ${r(1800)}. Cost of sales: ${r(TENDER.onCost.costOfSales)}.` },
      { title: 'Add the profit wanted', md: `20% on cost gives ${r(TENDER.onCost.price)}. 20% on the price gives ${r(41400)} × 100 ÷ 80 = ${r(TENDER.onPrice.price)}. Read the question to see which is meant.` },
    ],
  },
  {
    type: 'text',
    md: [
      '**Three checks before you answer**',
      'Did you **add** the opening stock and **deduct** the closing stock? Exchanging them is the most common slip.',
      'Did you divide production costs by the units **made**, and charge selling costs only on the units **sold**?',
      'Is each percentage taken on its own base: direct wages, works cost, total cost or price?',
    ].join('\n'),
  },
];

const card = cardMaker(T);
const cards = [
  card('c1', 'Work in progress in the cost sheet', 'Prime cost + factory overheads + opening work in progress − closing work in progress = works cost.', `${r(320000)} + ${r(72000)} + ${r(18000)} − ${r(10000)} = ${r(400000)}.`, 'Adjusting it after works cost when it is valued at works cost.'),
  card('c1', 'Finding a missing closing work in progress', 'Prime cost + factory overheads + opening work in progress − works cost.', `${r(200000)} + ${r(50000)} + ${r(20000)} − ${r(240000)} = ${r(30000)}.`, 'Giving the change in work in progress instead of its closing value.'),
  card('c2', 'Cost of goods sold', 'Cost of production + opening finished goods − closing finished goods.', `${r(440000)} + nil − ${r(40000)} = ${r(400000)}.`, 'Adding the closing stock and deducting the opening stock.'),
  card('c2', 'Goods made and goods sold', 'If finished stock rises, the goods sold cost less than the goods made. If it falls, they cost more.', `Stock falls by ${r(10000)}: cost of goods sold is ${r(10000)} above the cost of production.`, 'Taking the cost of production as the cost of goods sold when stocks have changed.'),
  card('c3', 'Units in closing stock', 'Opening units + units made − units sold.', '300 + 2,000 − 1,900 = 400 units.', 'Forgetting the opening units.'),
  card('c3', 'Value of closing finished goods', 'Closing units × cost of production ÷ units made.', `200 × ${r(440000)} ÷ 2,200 = ${r(40000)}.`, 'Including selling costs, or dividing by the units sold.'),
  card('c4', 'Which units to divide by', 'Costs up to the cost of production: units made. Selling and distribution overheads: units sold.', `${r(440000)} ÷ 2,200 made = ${r(200)}; ${r(30000)} ÷ 2,000 sold = ${r(15)}.`, 'Dividing everything by the units sold.'),
  card('c4', 'Profit per unit sold', 'Selling price − cost of production per unit − selling and distribution cost per unit.', `${r(250)} − ${r(200)} − ${r(15)} = ${r(35)}.`, 'Leaving out the selling and distribution cost.'),
  card('c5', 'Price for a profit on cost', 'Cost × (100 + profit %) ÷ 100.', `${r(40000)} at 25% on cost: ${r(50000)}.`, 'Using this rule when the profit is on sales.'),
  card('c5', 'Price for a profit on sales', 'Cost × 100 ÷ (100 − profit %).', `${r(40000)} at 20% on sales: ${r(40000)} × 100 ÷ 80 = ${r(50000)}.`, 'Adding 20% of the cost.'),
  card('c5', 'From one percentage to the other', 'On cost to on sales: p ÷ (100 + p). On sales to on cost: p ÷ (100 − p). Multiply by 100.', '25% on cost = 25 ÷ 125 = 20% on sales; 20% on sales = 20 ÷ 80 = 25% on cost.', 'Taking the two percentages as equal.'),
  card('c6', 'Profit in a cost sheet', 'Sales − cost of sales. A minus figure is a loss.', `${r(500000)} − ${r(430000)} = ${r(70000)}.`, 'Deducting only the cost of production from the sales.'),
  card('c7', 'Estimated cost sheet', 'A cost sheet prepared in advance to fix a price to quote. Overheads are charged at rates from past or expected figures.', `Wages ${r(10000)} at a factory rate of 60% bear ${r(6000)}.`, 'Mixing up the base of each rate.'),
  card('c7', 'The most a cost may be', 'Price − profit wanted − the other costs.', `Price ${r(100000)}, profit 20% on price, wages and overheads ${r(45000)}: material may cost ${r(35000)}.`, 'Working out the profit on the cost when it is wanted on the price.'),
];

const handwritten: Question[] = handWritten(T, [
  {
    conceptId: 'c2',
    difficulty: 'easy',
    text: 'In a year when a factory sold more units than it made, its cost of production was ₹ 3,00,000. Finished goods are valued at the same cost per unit throughout. What can be said of the cost of goods sold?',
    hints: ['Where did the extra units come from?'],
    working: 'The extra units came out of opening stock, so finished stock fell. Opening stock is more than closing stock.',
    explanation: 'With more opening than closing stock, the cost of goods sold is above ₹ 3,00,000.',
    choices: [
      ['It is below ₹ 3,00,000', 'Reversed the effect of a fall in stock.', 'The goods sold include all those made and some from stock.', 'key'],
      'It is above ₹ 3,00,000',
      ['It is exactly ₹ 3,00,000', 'Took goods sold and goods made as the same.', 'They are the same only when stock does not change.'],
      ['It is nil', 'Confused a fall in stock with having no cost.', 'Goods were sold, and they had a cost.'],
    ],
  },
  {
    conceptId: 'c3',
    difficulty: 'medium',
    text: 'A trainee values 100 unsold units at the selling price of ₹ 90 instead of the cost of production of ₹ 70 each. There was no opening stock. What is the effect on the profit of the year?',
    hints: ['What happens to the cost of goods sold when closing stock is too high?'],
    working: 'Closing stock is too high by 100 × ₹ 20 = ₹ 2,000. Cost of goods sold is too low, and profit too high, by the same amount.',
    explanation: 'Profit is overstated by ₹ 2,000: a profit has been taken on units not yet sold.',
    choices: [
      ['It is understated by ₹ 2,000', 'Reversed the effect of an overstated closing stock.', 'A higher closing stock lowers the cost of goods sold and raises the profit.', 'key'],
      ['It is overstated by ₹ 9,000', 'Took the whole value of the stock as the error.', 'Only the ₹ 20 a unit above cost is wrong.'],
      'It is overstated by ₹ 2,000',
      ['It is not affected', 'Assumed that the value of stock does not matter to profit.', 'Closing stock is deducted in finding the cost of goods sold.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'medium',
    text: 'Shop X earns 30% on cost and Shop Y earns 25% on sales. Both buy an article for ₹ 600. Which shop charges more, and by how much?',
    hints: ['Work out the two prices separately.'],
    working: 'Shop X: ₹ 600 × 130 ÷ 100 = ₹ 780. Shop Y: ₹ 600 × 100 ÷ 75 = ₹ 800.',
    explanation: 'Shop Y charges ₹ 800 against ₹ 780. 25% on sales is 33.33% on cost.',
    choices: [
      ['Shop X, by ₹ 30', 'Took both percentages on cost.', 'The profit of Shop Y is on sales, so its price is ₹ 800, not ₹ 750.', 'key'],
      ['Shop X, by ₹ 20', 'Found the right prices but exchanged the shops.', '₹ 780 belongs to Shop X and ₹ 800 to Shop Y.'],
      ['Both charge the same', 'Assumed that the two ways of stating profit come to the same thing.', 'On an article costing ₹ 600 the prices are ₹ 780 and ₹ 800.'],
      'Shop Y, by ₹ 20',
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'complex',
    text: 'A tender of ₹ 60,000 was worked out as cost plus 20% on cost. Before it was sent, the estimated material cost went up by ₹ 4,000. What price now gives 20% on cost, if no overhead depends on material?',
    conventions: ['The other costs do not change.'],
    hints: ['By how much does the price rise for each extra rupee of cost?'],
    working: 'Old cost: ₹ 60,000 × 100 ÷ 120 = ₹ 50,000. New cost: ₹ 54,000. New price: ₹ 54,000 × 120 ÷ 100 = ₹ 64,800.',
    explanation: 'The price rises by the extra cost and 20% on it: ₹ 4,800. The new price is ₹ 64,800.',
    choices: [
      ['₹ 64,000', 'Added the extra cost without any profit on it.', 'The profit is 20% of the whole cost, including the extra material.', 'key'],
      '₹ 64,800',
      ['₹ 60,800', 'Added only the profit on the extra cost.', 'The extra cost itself must be recovered too.'],
      ['₹ 76,800', 'Added 20% to the old price and the extra cost together.', 'The old price of ₹ 60,000 already includes a profit.'],
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'complex',
    text: 'A factory made 1,000 units and sold 800 at ₹ 100 each. The cost of production was ₹ 60,000 and the selling overheads were ₹ 8,000. There was no opening stock. What is the profit for each unit sold?',
    conventions: ['Finished goods are valued at cost of production.'],
    hints: ['Production cost goes over the units made, and selling cost over the units sold.'],
    working: '₹ 60,000 ÷ 1,000 = ₹ 60. ₹ 8,000 ÷ 800 = ₹ 10. ₹ 100 − ₹ 60 − ₹ 10 = ₹ 30.',
    explanation: 'Each unit sold leaves ₹ 30, or ₹ 24,000 in all.',
    choices: [
      ['₹ 15', 'Divided the cost of production by the units sold.', '200 of the units made are still in stock and carry their own cost.', 'key'],
      ['₹ 32', 'Divided the selling overheads by the units made.', 'They were incurred only for the 800 units sold.'],
      '₹ 30',
      ['₹ 40', 'Left out the selling overheads.', 'They are part of the cost of sales.'],
    ],
  },
]);

const ladder = [
  lessonLevel(T, 1, 'Lesson: from stocks to profit'),
  cardsLevel(T, 2, 'Cards: stocks, profit and price'),
  questionLevel(T, 3, 'recognition', 'Place the stocks', 10, 0.8, {
    templateIds: ['C05.where-a-stock-enters', 'C05.works-cost-with-wip', 'C05.cost-of-goods-sold', 'C05.units-in-closing-stock', 'C05.tf-profit-on-cost-and-sales'],
    handwrittenIds: hwIds(T, 1),
  }),
  questionLevel(T, 4, 'practice', 'First practice', 10, 0.7, { kinds: ['mcq'], difficulty: ['easy'] }),
  questionLevel(T, 5, 'guided', 'Guided practice', 8, 0.7, { kinds: ['mcq'], difficulty: ['medium'], handwrittenIds: hwIds(T, 2) }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Profit, price and stock values', 10, 0.7, { kinds: ['mcq'], difficulty: ['medium'], handwrittenIds: hwIds(T, 3) }),
  questionLevel(T, 7, 'medium', 'Write out the cost sheet', 4, 0.7, { kinds: ['format'], difficulty: ['medium', 'complex'] }),
  questionLevel(T, 8, 'complex', 'Harder questions', 8, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 4, 5) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: exam pace', 20, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 72 }),
];

const glossary = [
  { term: 'Work in progress', definition: 'Work on which costs have been incurred but which is not yet complete.' },
  { term: 'Finished goods', definition: 'Goods that are complete and ready for sale.' },
  { term: 'Opening stock', definition: 'Stock held on the first day of the period.' },
  { term: 'Closing stock', definition: 'Stock held on the last day of the period.' },
  { term: 'Cost of goods sold', definition: 'Cost of production plus opening finished goods less closing finished goods.' },
  { term: 'Profit on cost', definition: 'Profit stated as a percentage of the cost of sales.' },
  { term: 'Profit on sales', definition: 'Profit stated as a percentage of the selling price.' },
  { term: 'Estimate', definition: 'A cost sheet prepared before the work is done, from expected figures.' },
  { term: 'Quotation', definition: 'The price at which a maker offers to do a job.' },
  { term: 'Tender', definition: 'A formal offer to do a job at a stated price, usually in competition with others.' },
  { term: 'Units sold', definition: 'Opening units plus units made less closing units.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P02',
    unitId: 'P02-M4',
    unitTitle: 'Fundamentals of cost accounting',
    title: 'Cost sheet: stocks, profit and quotations',
    summary:
      'Opening and closing stocks of raw material, work in progress and finished goods in the cost sheet, the value of closing stock, cost and profit per unit, profit on cost and on sales, the full sheet down to profit, and estimates and tenders using overhead percentages.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
