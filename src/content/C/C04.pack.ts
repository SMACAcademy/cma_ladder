/**
 * C04 Cost sheet, building up the cost: the topic pack. The order of a cost sheet from the raw
 * material consumed to the cost of sales, overhead rates and their bases, conversion cost, and the
 * items that are left out. Stocks of work in progress and finished goods come in the next topic.
 */
import { formatRupees as r } from '@/engine/math/money';
import { costSheet } from '@/engine/costing/costSheet';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';
import { cardMaker, handWritten, hwIds, lessonChecks } from './costing.helpers';

const T = 'C04';

const concepts: Concept[] = [
  { id: 'c1', title: 'Prime cost', oneLiner: 'Direct material consumed, direct wages and direct expenses added together: the first total of a cost sheet.', links: ['c2', 'c3'] },
  { id: 'c2', title: 'Raw material consumed', oneLiner: 'Opening stock plus the cost of purchases, with freight inward and less returns, less closing stock.', links: ['c1'] },
  { id: 'c3', title: 'Works cost', oneLiner: 'Prime cost plus the factory overheads. Also called factory cost.', links: ['c1', 'c4', 'c5'] },
  { id: 'c4', title: 'Overhead rates and their bases', oneLiner: 'Overhead divided by its base gives a rate; the rate times a job’s own base gives the job’s share.', links: ['c3', 'c5'] },
  { id: 'c5', title: 'Cost of production and conversion cost', oneLiner: 'Works cost plus administration overheads related to production. Conversion cost is works cost without the material.', links: ['c3', 'c6'] },
  { id: 'c6', title: 'Cost of goods sold and cost of sales', oneLiner: 'Selling and distribution overheads are added last, to the cost of the goods sold, and give the cost of sales.', links: ['c5', 'c7'] },
  { id: 'c7', title: 'Items left out', oneLiner: 'Interest, income tax, dividends and losses on selling assets are not costs of making or selling.', links: ['c6'] },
];

/** The soap maker of the lesson; the sheet is worked by the engine and checked in the pack test. */
const SOAP = {
  material: { opening: 20000, purchases: 150000, carriageInward: 5000, closing: 25000 },
  directWages: 80000,
  directExpenses: 10000,
  factoryOverheads: 40000,
  administration: 28000,
  sellingDistribution: 22000,
} as const;
export const SOAP_SHEET = costSheet(SOAP);

const checks = lessonChecks(T, [
  {
    conceptId: 'c3',
    difficulty: 'easy',
    text: 'The soap maker of the lesson finds that the factory power bill of ₹ 6,000 was left out. Which of its totals is the first to change?',
    hints: ['Is power for the factory a direct cost or an overhead?'],
    working: 'Factory power is a factory overhead. It enters after prime cost.',
    explanation: 'Works cost is the first total to change; every total after it rises by ₹ 6,000 too.',
    choices: [
      ['Material consumed', 'Took power for a raw material.', 'Power does not go into the soap as material.'],
      ['Prime cost', 'Took a factory overhead for a direct cost.', 'The power serves the whole factory, so it is indirect.', 'key'],
      'Works cost',
      ['Cost of production', 'Placed factory power with the administration overheads.', 'It belongs to the factory and enters one step earlier.'],
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'easy',
    text: 'The soap maker’s factory overheads are 50% of direct wages. A special order needs direct wages of ₹ 6,000. How much factory overhead does it bear?',
    hints: ['Take 50% of the wages of the order.'],
    working: '50% of ₹ 6,000 = ₹ 3,000.',
    explanation: 'The rate is applied to the order’s own direct wages: ₹ 3,000.',
    choices: [
      ['₹ 12,000', 'Divided the wages by 50%.', 'The overhead is half of the wages, not double.', 'key'],
      ['₹ 9,000', 'Gave wages and overhead together.', 'The question asks for the overhead alone.'],
      ['₹ 40,000', 'Gave the overheads of the whole month.', 'The order bears only its own share.'],
      '₹ 3,000',
    ],
  },
]);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**What is a cost sheet?**',
      'A cost sheet is a statement that builds up the cost of a period, a product or a job step by step. Each step adds one group of costs and ends in a total with its own name.',
      'The order follows the work. First come the costs that go straight into the product, then those of the factory around it, then those of managing production, and last those of selling and delivering.',
      'Every question on a cost sheet becomes easy once the order is known by heart.',
    ].join('\n'),
  },
  {
    type: 'table',
    table: {
      caption: 'The order of a cost sheet',
      head: ['Add', 'To reach'],
      rows: [
        ['Material consumed + direct wages + direct expenses', 'Prime cost'],
        ['Factory overheads (adjusted for work in progress)', 'Works cost'],
        ['Administration overheads related to production', 'Cost of production'],
        ['Adjustment for finished goods', 'Cost of goods sold'],
        ['Selling and distribution overheads', 'Cost of sales'],
        ['Profit', 'Sales'],
      ],
    },
  },
  {
    type: 'text',
    md: [
      '**Administration overheads: read what the question says**',
      'Only administration that serves production, such as the office that plans the factory’s work, belongs in the cost of production. General administration comes later, after the cost of goods sold.',
      'Many solved cost sheets do not make this split. They add the whole of the office and administration overheads to works cost. When a question gives one figure and says nothing about it, do the same, and write the assumption down: “Administration overheads are taken as related to production.”',
      'The choice matters when there is closing stock of finished goods, because that stock is valued at the cost of production. The questions here always say how to treat these overheads when the answer depends on it.',
    ].join('\n'),
  },
  {
    type: 'example',
    title: 'Worked example: a month at a soap maker',
    md: [
      'There are no stocks of work in progress or finished goods. The administration overheads relate to production.',
      `1. **Material consumed**: opening stock ${r(20000)} + purchases ${r(150000)} + freight inward ${r(5000)} − closing stock ${r(25000)} = ${r(SOAP_SHEET.materialConsumed)}.`,
      `2. **Prime cost**: ${r(150000)} + direct wages ${r(80000)} + direct expenses ${r(10000)} = ${r(SOAP_SHEET.primeCost)}.`,
      `3. **Works cost**: ${r(240000)} + factory overheads ${r(40000)} = ${r(SOAP_SHEET.worksCost)}.`,
      `4. **Cost of production**: ${r(280000)} + administration overheads ${r(28000)} = ${r(SOAP_SHEET.costOfProduction)}.`,
      `5. **Cost of sales**: ${r(308000)} + selling and distribution overheads ${r(22000)} = ${r(SOAP_SHEET.costOfSales)}.`,
      `The month’s accounts also show income tax of ${r(12000)} and interest of ${r(4000)}. Neither enters the cost sheet.`,
    ].join('\n'),
  },
  { type: 'check', question: checks[0] as Question },
  {
    type: 'steps',
    title: 'Charging overheads by a rate',
    steps: [
      { title: 'Read the base', md: 'A percentage means nothing until you know what it is a percentage **of**. Direct wages and works cost are the common bases.' },
      { title: 'Find the rate, if it is not given', md: `Overhead ÷ base × 100. For the soap maker: ${r(40000)} ÷ ${r(80000)} = 50% of direct wages, and ${r(28000)} ÷ ${r(280000)} = 10% of works cost.` },
      { title: 'Apply it to the job', md: `A job with material ${r(9000)} and wages ${r(6000)} bears ${r(3000)} of factory overheads. Its works cost is ${r(18000)}.` },
      { title: 'Go on up the sheet', md: `Administration overheads are 10% of ${r(18000)} = ${r(1800)}, so the cost of production is ${r(19800)}.` },
    ],
  },
  { type: 'check', question: checks[1] as Question },
  {
    type: 'why',
    md: [
      '**Why are interest, tax and dividends left out?**',
      'Think of two soap makers who do exactly the same work. One has borrowed money and the other has not. Their soap costs the same to make.',
      'If interest were added, the first maker’s soap would seem dearer, although nothing in the factory is different. Interest tells how the business is financed.',
      'Income tax and dividends come even later. They are taken out of the profit, and profit is known only after all the costs. A loss on selling an old machine is a financial item too: it does not come from this month’s soap.',
      'Depreciation is different. No cash is paid, but the machines are being used up in making the soap, so it is a cost.',
    ].join('\n'),
  },
  {
    type: 'steps',
    title: 'Working backwards',
    steps: [
      { title: 'Go down one total at a time', md: 'Reverse each step: what was added is now deducted.' },
      { title: 'Take care with percentages', md: `If the cost of production is ${r(308000)} and administration overheads are 10% of works cost, the ${r(308000)} is 110% of works cost. Works cost is ${r(308000)} × 100 ÷ 110 = ${r(280000)}.` },
      { title: 'Check by going up again', md: `10% of ${r(280000)} is ${r(28000)}, and the two make ${r(308000)}. Taking 10% off ${r(308000)} would have been wrong.` },
    ],
  },
];

const card = cardMaker(T);
const cards = [
  card('c1', 'Prime cost', 'Direct material consumed + direct wages + direct expenses.', `${r(150000)} + ${r(80000)} + ${r(10000)} = ${r(240000)}.`, 'Leaving out the direct expenses.'),
  card('c1', 'Direct expenses in a cost sheet', 'Costs other than material and wages that belong to one product or job, such as a royalty on each unit or the hire of a special tool.', 'A mould hired for one order goes into the prime cost of that order.', 'Putting them with the factory overheads.'),
  card('c2', 'Raw material consumed', 'Opening stock + purchases + freight inward − returns to suppliers − closing stock.', `${r(20000)} + ${r(150000)} + ${r(5000)} − ${r(25000)} = ${r(150000)}.`, 'Starting the cost sheet with purchases and forgetting the stocks.'),
  card('c2', 'Freight inward and freight outward', 'Freight inward brings material to the factory and is part of its cost. Freight outward takes goods to customers and is a distribution overhead.', 'Lorry hire to fetch oil is inward; lorry hire to deliver soap is outward.', 'Adding both to the cost of material.'),
  card('c3', 'Works cost (factory cost)', 'Prime cost + factory overheads, adjusted for work in progress when there is any.', `${r(240000)} + ${r(40000)} = ${r(280000)}.`, 'Adding office costs before works cost.'),
  card('c3', 'Factory overheads', 'Indirect costs of the factory: indirect material, indirect wages and indirect expenses.', 'Machine oil, the storekeeper’s wages, factory rent and depreciation of machines.', 'Leaving out depreciation because no cash is paid.'),
  card('c4', 'Overhead rate', 'Overhead ÷ base. The base may be direct wages, works cost, machine hours or labour hours.', `Overheads of ${r(40000)} on wages of ${r(80000)} are 50% of direct wages.`, 'Applying a rate to the wrong base.'),
  card('c4', 'Machine hour rate', 'Factory overheads ÷ machine hours. A job bears its own machine hours × the rate.', `${r(90000)} ÷ 1,500 hours = ${r(60)}. A job of 20 machine hours bears ${r(1200)}.`, 'Multiplying the rate by labour hours.'),
  card('c5', 'Cost of production', 'Works cost + administration overheads related to production.', `${r(280000)} + ${r(28000)} = ${r(308000)}.`, 'Adding selling costs at this stage.'),
  card('c5', 'Administration overheads when the question is silent', 'Add the whole amount to works cost and state the assumption that it relates to production. General administration, when shown apart, comes after the cost of goods sold.', `Works cost ${r(280000)}, office overheads ${r(28000)}, nothing else said: cost of production ${r(308000)}.`, 'Changing the treatment without saying so in the answer.'),
  card('c5', 'Conversion cost', 'Direct wages + direct expenses + factory overheads: the factory’s cost of turning material into a product.', `${r(80000)} + ${r(10000)} + ${r(40000)} = ${r(130000)}, or works cost ${r(280000)} less material ${r(150000)}.`, 'Mixing it up with prime cost, which includes material and leaves out overheads.'),
  card('c6', 'Cost of sales', 'Cost of goods sold + selling and distribution overheads. Without finished stock, the cost of goods sold equals the cost of production.', `${r(308000)} + ${r(22000)} = ${r(330000)}.`, 'Adding profit or tax to reach it.'),
  card('c6', 'Order of the totals', 'Prime cost, works cost, cost of production, cost of goods sold, cost of sales, and then sales.', 'Direct costs, factory, administration, stock, selling, profit.', 'Learning the names without the group of costs that comes before each.'),
  card('c7', 'Items left out of a cost sheet', 'Interest, income tax, dividends, transfers to reserves, and gains or losses on selling assets.', 'Income tax depends on profit, so it cannot be a cost of the product.', 'Putting them in administration overheads.'),
  card('c7', 'Working back from a total', 'If an overhead is p% of works cost, the cost of production is (100 + p)% of works cost.', `${r(110000)} at 10% on works cost: ${r(110000)} × 100 ÷ 110 = ${r(100000)}.`, `Taking 10% off ${r(110000)} to get ${r(99000)}.`),
];

const handwritten: Question[] = handWritten(T, [
  {
    conceptId: 'c2',
    difficulty: 'easy',
    text: 'A factory bought no raw material in March, yet its cost sheet shows material consumed of ₹ 18,000. How can this be?',
    hints: ['Where else could the material have come from?'],
    working: 'Material consumed = opening stock + purchases − closing stock. With no purchases, stock must have fallen by ₹ 18,000.',
    explanation: 'The material came out of stock, which fell by ₹ 18,000 in the month.',
    choices: [
      ['The cost sheet must be wrong', 'Took material consumed to be the same as purchases.', 'Material bought earlier can be used later.', 'key'],
      'The stock of raw material fell by ₹ 18,000',
      ['The stock of raw material rose by ₹ 18,000', 'Reversed the direction of the change.', 'Stock rises when more is bought than used.'],
      ['The ₹ 18,000 is freight on goods sold', 'Took a distribution cost for material.', 'Freight on goods sold never enters the material consumed.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'medium',
    text: 'Prime cost is ₹ 90,000, of which direct material is ₹ 50,000. Factory overheads are ₹ 30,000. How much is the conversion cost?',
    conventions: ['Conversion cost is direct wages, direct expenses and factory overheads.'],
    hints: ['Take the material out of prime cost first.'],
    working: '₹ 90,000 − ₹ 50,000 = ₹ 40,000 of wages and direct expenses. ₹ 40,000 + ₹ 30,000 = ₹ 70,000.',
    explanation: 'Conversion cost is works cost without the material: ₹ 1,20,000 − ₹ 50,000 = ₹ 70,000.',
    choices: [
      ['₹ 1,20,000', 'Gave the works cost.', 'Works cost still includes the ₹ 50,000 of material.', 'key'],
      ['₹ 40,000', 'Left out the factory overheads.', 'They are part of the cost of converting the material.'],
      '₹ 70,000',
      ['₹ 80,000', 'Added material and factory overheads.', 'Material is left out, and wages are taken in.'],
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'medium',
    text: 'A trainee deducts a gain of ₹ 9,000 on the sale of an old machine from works cost. What is the effect?',
    hints: ['Does a gain on selling an asset belong in a cost sheet?'],
    working: 'The gain is a financial item and should be left out. Deducting it makes works cost ₹ 9,000 too low.',
    explanation: 'Works cost is understated by ₹ 9,000, and so is every total after it.',
    choices: [
      'Works cost is understated by ₹ 9,000',
      ['Works cost is correct, because the gain lowers the cost', 'Treated a financial item as a saving in cost.', 'The gain does not come from making this period’s goods.', 'key'],
      ['Works cost is overstated by ₹ 9,000', 'Reversed the effect.', 'Deducting something that should not be deducted makes the total too low.'],
      ['Only prime cost is understated by ₹ 9,000', 'Placed the error one stage too early.', 'The gain was deducted from works cost, after prime cost.'],
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'complex',
    text: 'Job P and Job Q each have a prime cost of ₹ 10,000. Job P has direct wages of ₹ 6,000 and Job Q has direct wages of ₹ 2,000. Factory overheads are 50% of direct wages. By how much is the works cost of Job P above that of Job Q?',
    hints: ['Prime costs are equal, so only the overheads differ.'],
    working: 'Overheads: 50% of ₹ 6,000 = ₹ 3,000 and 50% of ₹ 2,000 = ₹ 1,000. The difference is ₹ 2,000.',
    explanation: 'Works costs are ₹ 13,000 and ₹ 11,000, so Job P costs ₹ 2,000 more.',
    choices: [
      ['Nil, because the prime costs are equal', 'Took the overhead on prime cost.', 'The base is direct wages, and these are different.', 'key'],
      ['₹ 4,000', 'Gave the difference in wages.', 'The wages are already inside the equal prime costs.'],
      ['₹ 6,000', 'Added the difference in wages to the difference in overheads.', 'The wages are already inside the equal prime costs.'],
      '₹ 2,000',
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'complex',
    text: 'Cost of sales is ₹ 2,60,000. Selling and distribution overheads are ₹ 20,000 and administration overheads related to production are ₹ 15,000. Prime cost is ₹ 1,85,000. How much are the factory overheads?',
    conventions: ['There are no stocks of work in progress or finished goods.'],
    hints: ['Work back from the cost of sales to the works cost.'],
    working: '₹ 2,60,000 − ₹ 20,000 − ₹ 15,000 = ₹ 2,25,000 works cost. ₹ 2,25,000 − ₹ 1,85,000 = ₹ 40,000.',
    explanation: 'Works cost is ₹ 2,25,000. The factory overheads are what lies between it and prime cost: ₹ 40,000.',
    choices: [
      ['₹ 55,000', 'Left the administration overheads inside.', 'They come between works cost and cost of production, so they must be taken out.', 'key'],
      '₹ 40,000',
      ['₹ 75,000', 'Took the whole gap between prime cost and cost of sales.', 'That gap also holds the other two overheads.'],
      ['₹ 60,000', 'Left the selling and distribution overheads inside.', 'They come after the cost of production.'],
    ],
  },
]);

const ladder = [
  lessonLevel(T, 1, 'Lesson: a month at a soap maker'),
  cardsLevel(T, 2, 'Cards: totals and steps'),
  questionLevel(T, 3, 'recognition', 'Know the order', 10, 0.8, {
    templateIds: ['C04.where-in-the-cost-sheet', 'C04.name-the-total', 'C04.tf-material-consumed', 'C04.prime-cost', 'C04.material-consumed'],
    handwrittenIds: hwIds(T, 1),
  }),
  questionLevel(T, 4, 'practice', 'First practice', 10, 0.7, { kinds: ['mcq'], difficulty: ['easy'] }),
  questionLevel(T, 5, 'guided', 'Guided practice', 8, 0.7, { kinds: ['mcq'], difficulty: ['medium'], handwrittenIds: hwIds(T, 2) }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Rates, totals and traps', 10, 0.7, { kinds: ['mcq'], difficulty: ['medium'], handwrittenIds: hwIds(T, 3) }),
  questionLevel(T, 7, 'medium', 'Write out the cost sheet', 4, 0.7, { kinds: ['format'], difficulty: ['medium', 'complex'] }),
  questionLevel(T, 8, 'complex', 'Harder questions', 8, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 4, 5) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: exam pace', 20, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 72 }),
];

const glossary = [
  { term: 'Cost sheet', definition: 'A statement that builds up the cost of a period, product or job step by step.' },
  { term: 'Raw material consumed', definition: 'The cost of the raw material actually used in the period.' },
  { term: 'Prime cost', definition: 'The total of direct material, direct wages and direct expenses.' },
  { term: 'Factory overheads', definition: 'The indirect costs of the factory.' },
  { term: 'Works cost', definition: 'Prime cost plus factory overheads, adjusted for work in progress. Also called factory cost.' },
  { term: 'Administration overheads', definition: 'The indirect costs of managing the business. Those related to production enter the cost of production.' },
  { term: 'Cost of production', definition: 'Works cost plus administration overheads related to production.' },
  { term: 'Cost of goods sold', definition: 'The cost of production of the goods that were sold.' },
  { term: 'Cost of sales', definition: 'Cost of goods sold plus selling and distribution overheads.' },
  { term: 'Conversion cost', definition: 'Direct wages, direct expenses and factory overheads: the cost of turning material into a product.' },
  { term: 'Overhead rate', definition: 'An overhead divided by its base, such as direct wages or machine hours.' },
  { term: 'Freight inward', definition: 'The cost of bringing material to the factory; a part of material cost.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P02',
    unitId: 'P02-M4',
    unitTitle: 'Fundamentals of cost accounting',
    title: 'Cost sheet: building up the cost',
    summary:
      'The cost sheet step by step: raw material consumed, prime cost, works cost, cost of production and cost of sales, with overheads charged as a percentage or by machine hours, conversion cost, working backwards from a total, and the financial items that are left out.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
