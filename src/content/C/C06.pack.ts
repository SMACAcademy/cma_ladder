/**
 * C06 Cost terms, classification and the full cost sheet: the topic pack. What cost accounting does and
 * its systems, objects, units and centres, cost terms, the bases of classification, behaviour and its
 * splitting, the cost sheet with three stocks, missing figures, tenders and next year's estimates.
 */
import { costSheet } from '@/engine/costing/costSheet';
import { formatRupees as r } from '@/engine/math/money';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from './costing.helpers';

const T = 'C06';

const concepts: Concept[] = [
  { id: 'c1', title: 'Cost accounting and its systems', oneLiner: 'It finds, compares and reports cost for managers; the systems differ in when cost is found and what reaches the unit.', links: ['c2'] },
  { id: 'c2', title: 'Objects, units and centres', oneLiner: 'A centre collects cost, a unit measures output, and an object is anything whose cost is wanted.', links: ['c1', 'c4'] },
  { id: 'c3', title: 'Costs for decisions', oneLiner: 'Only what a decision will change is relevant: past money is sunk, and a benefit given up is a cost.', links: ['c5', 'c8'] },
  { id: 'c4', title: 'Classification of cost', oneLiner: 'One cost has a nature, a link to the object, a function, a behaviour and a place in the process.', links: ['c2', 'c5', 'c6'] },
  { id: 'c5', title: 'Behaviour, and splitting mixed costs', oneLiner: 'Some costs move in steps; mixed costs are split by two points or by the line of best fit.', links: ['c4', 'c8'] },
  { id: 'c6', title: 'The full cost sheet', oneLiner: 'Three stocks, shared expenses, scrap, taxes and items left out, each at its own place.', links: ['c4', 'c7'] },
  { id: 'c7', title: 'Percentages and missing figures', oneLiner: 'Fix the base of every percentage; to find a figure higher up, walk back and turn the signs.', links: ['c6', 'c8'] },
  { id: 'c8', title: 'Tenders and estimates', oneLiner: 'Past figures give the rates; expected changes in output, prices and efficiency give the new cost.', links: ['c7', 'c5'] },
];

// ---------------------------------------------------------------- the worked example

const PAID = { wages: 1_52_000, due: 8000, factory: 1_02_000, scrap: 6000 };
export const YEAR = costSheet({
  material: { opening: 40_000, purchases: 3_10_000, carriageInward: 8000, closing: 38_000 },
  directWages: PAID.wages + PAID.due,
  factoryOverheads: PAID.factory - PAID.scrap,
  workInProgress: { opening: 30_000, closing: 26_000 },
  administration: 58_000,
  finishedGoods: { opening: 52_000, closing: 50_000 },
  sellingDistribution: 32_000,
  sales: 8_40_000,
});
export const PROFIT = YEAR.profit ?? 0;
/** The order quoted at the rates of the year: 60% of wages, 10% of works cost, 5% of goods sold, 20% on price. */
export const ORDER = (() => {
  const works = 24_000 + 10_000 + 6000;
  const production = works * 1.1;
  const cost = production * 1.05;
  return { works, production, cost: Math.round(cost), price: Math.round(cost / 0.8) };
})();
const n = (x: number) => r(x).replace('₹ ', '');

const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c3',
    difficulty: 'easy',
    text: 'A firm paid ₹ 40,000 for a market survey. It must now decide whether to launch the product. How is the ₹ 40,000 treated in that decision?',
    hints: ['Can the decision bring the money back?'],
    working: 'The survey is paid for whether the product is launched or not. It is a sunk cost.',
    explanation: 'It is left out, because it is the same in both cases.',
    choices: [
      ['It is added to the cost of launching', 'Included money that is already spent.', 'It would have to be added to the cost of not launching too.', 'key'],
      'It is left out of the decision',
      ['Half of it is added to the cost of launching', 'Shared a past cost between the two courses.', 'No part of it changes with the decision.'],
      ['It is taken as the opportunity cost of launching', 'Mixed up two terms.', 'An opportunity cost is a benefit given up, not money spent earlier.'],
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'medium',
    text: 'Cost of production is ₹ 2,40,000. Administration overheads of 20% of works cost are included in it. How much are the administration overheads?',
    hints: ['If the works cost is 100, how much is the cost of production?'],
    working: '₹ 2,40,000 × 20 ÷ 120 = ₹ 40,000. The works cost is ₹ 2,00,000.',
    explanation: 'They are ₹ 40,000. The cost of production is 120 parts, and the overheads are 20 of them.',
    choices: [
      ['₹ 48,000', 'Took 20% of the cost of production.', 'The rate is on works cost, which is smaller.', 'key'],
      ['₹ 60,000', 'Divided by 80 in place of 120.', 'The overheads are added to the works cost, not taken out of it.'],
      ['₹ 20,000', 'Read the percentage as an amount.', 'The rate has to be applied to its base.'],
      '₹ 40,000',
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**What cost accounting does**',
      'Financial accounts tell outsiders how the whole business did. **Cost accounting** tells managers what each product, job or department cost, as often as they need to know. It records costs, finds them, analyses and compares them, helps to control them, reports them, and lets them be audited. **Cost control** keeps cost within a target. **Cost reduction** questions the target itself, in search of a lasting saving. **Management accounting** goes further: it uses cost and other facts, also those not in money, for planning and policy.',
      '',
      'A costing system has to fit the firm: its size, its process, the number of its products, the raw material, the way it is organised, and any cost records the law asks for. It should be simple, accurate, supported by the managers, and cheaper than the benefit it brings.',
      '',
      'Its figures are never perfectly exact. The price of issues, shared overheads, joint costs and the split of mixed costs all rest on a chosen method.',
      '',
      '**Systems.** **Historical** costing finds costs after they are incurred. **Absorption** costing lets units bear fixed and variable production costs. **Marginal** or **direct** costing charges units with variable costs only. **Standard** costing sets costs in advance and studies the gaps. **Uniform** costing is one set of rules used by many firms, so that they can compare.',
    ].join('\n'),
  },
  {
    type: 'text',
    md: [
      '**Where cost is collected, and for what**',
      'A **cost object** is anything whose cost you want: a product, a customer, a project. A **cost unit** measures output: a tonne, a car, or two measures joined, such as a tonne-kilometre. A **cost centre** is a place, person or machine where costs are collected. Operating centres work on the product; support-service centres help them.',
      '',
      'A centre can also show what its manager answers for: a **cost centre** for costs, a **revenue centre** for sales, a **profit centre** for both, and an **investment centre** for profit and the capital used.',
      '',
      'Overheads reach the product in three steps. **Allocation** charges a whole cost to the centre that caused it. **Apportionment** divides a common cost between centres. **Absorption** charges the cost of a centre to its output. If less is absorbed than was spent, there is **under-absorption**.',
      '',
      '**Words used in decisions**',
      'A **sunk cost** is spent and cannot be changed. An **out-of-pocket cost** must be paid in cash. An **opportunity cost** is the best benefit given up. An **imputed cost** is assumed and never paid, such as interest on own capital. It may help in a decision, and some firms charge it in their own cost books, but cost statements under the standards leave it out. A cost is **relevant** if the decision changes it, and **avoidable** if it ends when the activity ends. An **unavoidable** cost goes on.',
      '',
      'A cost is **controllable** if a manager at that level can influence it. What a foreman cannot control, a director perhaps can. An **abnormal** cost is unusual and unexpected, and it is kept out of the cost of the output.',
    ].join('\n'),
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'table',
    table: {
      caption: 'Cost Accounting Standard 1: five ways to classify the same cost',
      head: ['Basis', 'Classes', 'Machine oil of a shirt factory'],
      rows: [
        ['Nature of expense', 'Material, employee cost, expenses', 'Material'],
        ['Traceability to the object', 'Direct, indirect', 'Indirect for a shirt'],
        ['Function', 'Production, administration, selling, distribution, research, development', 'Production'],
        ['Behaviour', 'Fixed, variable, semi-variable', 'Mostly variable'],
        ['Process of production', 'Job, batch, contract, process, operation, joint', 'Batch cost of the batch it serves'],
      ],
    },
  },
  {
    type: 'steps',
    title: 'Splitting a semi-variable cost',
    steps: [
      { title: 'Look for steps first', md: 'A supervisor for every 2,000 units is a **step cost**. Count the steps, and count a part of a step as a whole one.' },
      { title: 'High and low points', md: 'Divide the difference in cost by the difference in output between the highest and the lowest output. The two equations y = a + bx give the same answer.' },
      { title: 'A graph', md: 'Plot every month, draw the line that fits best by eye, and read the fixed cost where it meets the cost axis. It is quick, but two people may draw two lines.' },
      { title: 'Least squares', md: 'Take each month’s difference from the average output and from the average cost. Rate = sum of the products ÷ sum of the squared differences in output. Fixed cost = average cost − rate × average output.' },
      { title: 'Prices', md: 'If prices rose between the two periods, bring both to the same prices before you compare. A cost of ₹ 1,10,000 after a rise of 10% is ₹ 1,00,000 at the old prices.' },
    ],
  },
  {
    type: 'example',
    title: 'Worked example: a cost sheet from a year’s books',
    md: [
      `Vasudha Umbrellas gives these figures for the year ended 31 March 2026. Raw material: opening ${r(40_000)}, purchases ${r(3_10_000)}, freight inward ${r(8000)}, closing ${r(38_000)}. Direct wages paid ${r(PAID.wages)}, still owed ${r(PAID.due)}. Factory overheads ${r(PAID.factory)}; normal scrap sold for ${r(PAID.scrap)}. Income tax ${r(35_000)} and interest ${r(12_000)} are in the books too.`,
      '',
      `1. Freight belongs to the material. Wages still owed are a cost of the year.`,
      `2. Scrap lowers the factory cost: ${n(PAID.factory)} − ${n(PAID.scrap)} = ${r(96_000)}.`,
      `3. Tax and interest are left out: they are not costs of making or selling umbrellas.`,
      `4. Profit is ${r(PROFIT)}, which is 20% of sales.`,
    ].join('\n'),
    table: {
      caption: 'Cost sheet for the year (₹)',
      head: ['Particulars', 'Working', 'Amount'],
      rows: [
        ['Material consumed', '40,000 + 3,10,000 + 8,000 − 38,000', n(YEAR.materialConsumed)],
        ['Direct wages', '1,52,000 + 8,000', n(PAID.wages + PAID.due)],
        ['**Prime cost**', '—', n(YEAR.primeCost)],
        ['Factory overheads less scrap', '1,02,000 − 6,000', n(PAID.factory - PAID.scrap)],
        ['Work in progress', '30,000 − 26,000', '4,000'],
        ['**Works cost**', '—', n(YEAR.worksCost)],
        ['Administration overheads related to production', '—', '58,000'],
        ['**Cost of production**', '—', n(YEAR.costOfProduction)],
        ['Finished goods', '52,000 − 50,000', '2,000'],
        ['**Cost of goods sold**', '—', n(YEAR.costOfGoodsSold)],
        ['Selling and distribution overheads', '—', '32,000'],
        ['**Cost of sales**', '—', n(YEAR.costOfSales)],
        ['**Profit**', 'Balance', n(PROFIT)],
        ['Sales', '—', '8,40,000'],
      ],
    },
  },
  {
    type: 'why',
    md: [
      '**Why is an item in one place and not in another?**',
      '**Administration overheads.** The standards count the administration of the factory with production overheads, and keep the general management of the company out of the cost of production. Exam cost sheets usually give one figure for office overheads and add it after works cost. Do so, and write down that you treat it as related to production. If the question says that a cost is general management, show it below the cost of production, beside the selling overheads. The standard on the value of stock, CAS 25, leaves general management out in the same way, so the two rules agree.',
      '',
      '**GST.** Tax for which the firm gets a credit is not a cost. Tax without a credit is part of the cost of the item, or of the asset, on which it is paid.',
      '',
      '**Shared expenses.** Power, rent and depreciation of a building often serve factory, office and sales. Share them in the ratio given before you start the sheet.',
      '',
      '**Units.** Divide the cost of production by the units made, and selling costs by the units sold.',
    ].join('\n'),
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'steps',
    title: 'From past figures to a tender, and to next year',
    steps: [
      {
        title: 'Turn the past into rates',
        md: `In the example: factory overheads ${n(96_000)} ÷ wages ${n(1_60_000)} = **60%** of wages. Administration ${n(58_000)} ÷ works cost ${n(YEAR.worksCost)} = **10%**. Selling ${n(32_000)} ÷ goods sold ${n(YEAR.costOfGoodsSold)} = **5%**. Profit ${n(PROFIT)} ÷ sales ${n(8_40_000)} = **20% of sales**.`,
      },
      {
        title: 'Apply them to the order',
        md: `Material ${r(24_000)} and wages ${r(10_000)}: works cost 24,000 + 10,000 + 6,000 = ${r(ORDER.works)}, cost of production ${r(ORDER.production)}, cost of sales ${r(ORDER.cost)}. Price: ${n(ORDER.cost)} × 100 ÷ 80 = **${r(ORDER.price)}**.`,
      },
      { title: 'For next year, move the variable part', md: 'Multiply it by the change in output, then by the change in price. The fixed part changes only if the question says so. Per unit it falls as output rises.' },
      { title: 'Allow for efficiency', md: 'If a worker makes 25% more in an hour, the hours are 100 ÷ 125 of what they were. Do not simply deduct 25%.' },
      { title: 'Fix the price', md: 'Read what is wanted: the same profit in rupees, the same per unit, or the same percentage of sales. They give three different prices.' },
    ],
  },
  {
    type: 'why',
    md: [
      '**Why do the signs turn when you look for a missing figure?**',
      'Going down the sheet, you add the opening stock and deduct the closing stock to reach the material consumed. If you know the material consumed and want the purchases, you walk the other way. What was added must come off, and what was deducted must be put back.',
      '',
      `In the example: consumed ${n(YEAR.materialConsumed)} + closing 38,000 − opening 40,000 − freight 8,000 = purchases ${r(3_10_000)}.`,
      '',
      'Percentages turn as well. Adding 10% of works cost multiplies it by 1.10, so going back you divide by 1.10. Taking 10% off the larger figure gives a wrong answer that looks right.',
    ].join('\n'),
  },
];

// ---------------------------------------------------------------- cards

const card = cardMaker(T);
const cards = [
  card('c1', 'Cost accounting and management accounting', 'Cost accounting finds, records and reports cost. Management accounting uses costs and other facts, also those not in money, to plan and decide.', 'The cost of a chair is cost accounting; whether to stop making chairs is management accounting.', 'Using the two names for the same thing.'),
  card('c1', 'Absorption and marginal costing', 'Absorption costing lets units bear fixed production cost. Marginal costing charges units with variable cost only and the period with fixed cost.', 'Factory rent is in the value of stock under absorption costing only.', 'Thinking that marginal costing ignores fixed cost.'),
  card('c1', 'Uniform costing', 'The use of the same costing principles by several firms or units, so that their costs can be compared.', 'Ten rice mills share power on the same basis.', 'Calling it a separate method of finding cost.'),
  card('c2', 'Cost object, cost unit, cost centre', 'Object: anything whose cost is wanted. Unit: a measure of output. Centre: a place, person or machine where cost is collected.', 'Object: a customer. Unit: a tonne. Centre: the paint shop.', 'Calling a department a cost unit.'),
  card('c2', 'Four responsibility centres', 'Cost centre: costs. Revenue centre: sales. Profit centre: both. Investment centre: profit and the capital used.', 'A division judged by return on capital is an investment centre.', 'Calling every department that sells a profit centre.'),
  card('c2', 'Allocation, apportionment, absorption', 'Allocation: a whole cost to one centre. Apportionment: a common cost shared by centres. Absorption: the cost of a centre charged to its output.', 'Pay of the welding foreman is allocated to welding; rent is apportioned by area.', 'Using the three words as if they meant the same.'),
  card('c3', 'Sunk cost', 'A cost already spent or committed. No decision can change it, so it is left out of every decision.', 'The book value of an old machine when its replacement is considered.', 'Adding the loss on the old machine to the cost of the new one.'),
  card('c3', 'Relevant cost of material in stock', 'In regular use: its replacement price. With no other use: what it would fetch if sold. Never the price paid.', 'Bought at ₹ 50, now ₹ 60, used every day: ₹ 60 is relevant.', 'Using the old purchase price.'),
  card('c3', 'Imputed cost and opportunity cost', 'Imputed cost: assumed in the records, nothing is paid. Opportunity cost: the best benefit given up by a choice.', 'Notional rent of an own building; the salary given up to run a shop.', 'Looking for either of them in the cash book.'),
  card('c4', 'Five bases of classification', 'Nature of expense, traceability to the cost object, function, behaviour, and process of production or operation.', 'Glue: material, indirect, production, variable.', 'Thinking that a cost can have only one class.'),
  card('c4', 'Where factory administration goes', 'Under the standards, administration of the factory is part of production overheads. Administrative overheads are those of managing the whole entity.', 'Pay of the works office: production. Pay of the company secretary: administrative.', 'Putting every clerk under administrative overheads.'),
  card('c4', 'Primary and secondary packing', 'Primary packing holds and protects the product for its user. Secondary packing helps to store, move or promote it, and is a distribution cost.', 'The tube of a cream is primary; the carton of 48 tubes is secondary.', 'Treating both as distribution cost.'),
  card('c5', 'Step cost', 'A cost that stays level for a range of output and then jumps. A part of a step costs as much as a full one.', 'A van for each 500 boxes: 1,100 boxes need 3 vans.', 'Charging 2.2 vans.'),
  card('c5', 'Least squares', 'Variable rate = sum of (x − average x)(y − average y) ÷ sum of (x − average x)². Fixed cost = average y − rate × average x.', 'Average cost ₹ 30,000, average hours 1,000, rate ₹ 12: fixed cost ₹ 18,000.', 'Using only the highest and the lowest month.'),
  card('c5', 'High-low method after a price rise', 'Bring both periods to the same price level first. Cost after a 25% rise ÷ 1.25 = cost at the old prices.', '₹ 2,50,000 ÷ 1.25 = ₹ 2,00,000.', 'Deducting 25% of the new cost.'),
  card('c6', 'Three stocks in a cost sheet', 'Raw material: in finding material consumed. Work in progress: at works cost. Finished goods: after the cost of production.', 'Each time: add opening, deduct closing.', 'Adjusting all of them in one place.'),
  card('c6', 'Sale of normal scrap', 'Deduct it in finding the works cost. If the scrap can be traced to material, it is taken off the material cost.', 'Overheads ₹ 1,02,000 less scrap ₹ 6,000 = ₹ 96,000.', 'Showing it as an income below the profit.'),
  card('c6', 'GST in cost', 'With a credit: not a cost. Without a credit: part of the cost of the item bought.', 'Price ₹ 1,000 and GST ₹ 180 without credit: cost ₹ 1,180.', 'Including a tax that comes back.'),
  card('c6', 'Items left out of a cost sheet', 'Interest, income tax, dividends, donations, gains and losses on assets or investments, and abnormal losses.', 'A loss on the sale of a van is not a cost of the goods.', 'Including an item because it is in the trial balance.'),
  card('c7', 'Working back through a percentage', 'If a cost was raised by p% of itself, divide the total by (100 + p)% to return.', 'Cost of production ₹ 6,38,000 with administration at 10% of works cost: works cost ₹ 5,80,000.', 'Taking p% off the larger figure.'),
  card('c7', 'From material consumed to purchases', 'Purchases = consumed + closing stock − opening stock − freight inward + returns.', '3,20,000 + 38,000 − 40,000 − 8,000 = 3,10,000.', 'Keeping the signs of the cost sheet.'),
  card('c8', 'Tender from past figures', 'Turn past overheads into rates on their proper bases, apply them to the estimated material and wages, and add the profit on cost or on price.', 'Factory 60% of wages, administration 10% of works cost.', 'Using one rate on every base.'),
  card('c8', 'Effect of higher efficiency on wages', 'If output per hour rises by e%, hours for the same output are multiplied by 100 ÷ (100 + e).', '25% more an hour: hours fall to 80%, a cut of 20%.', 'Cutting the wages by e%.'),
  card('c8', 'Price for the rest of a year', 'Profit still to be earned + variable and fixed cost of the remaining months, divided by the remaining units.', 'Target ₹ 5,00,000, earned ₹ 2,00,000: only ₹ 3,00,000 is still needed.', 'Trying to earn the whole target again.'),
];

// ---------------------------------------------------------------- hand-written questions

const written: WrittenQuestion[] = [
  {
    conceptId: 'c2',
    difficulty: 'easy',
    text: 'A courier firm measures the cost of each parcel delivered. A manager says the figure is useless for comparing the Pune and the Guwahati routes. Which cost unit would serve better?',
    hints: ['Two things drive the cost of carrying goods.'],
    working: 'The routes differ in distance and the parcels in weight. A unit that joins both makes the routes comparable.',
    explanation: 'A tonne-kilometre, a composite unit: it takes in both the weight and the distance.',
    choices: [
      ['A tonne of parcels', 'Took in the weight but not the distance.', 'Carrying a tonne for 10 km and for 2,000 km would look alike.', 'key'],
      ['A delivery van', 'Named the means of transport.', 'It is a cost centre or an asset, not a measure of the service.'],
      'A tonne-kilometre',
      ['A route', 'Named a cost object.', 'The routes are what is to be compared, so they need a common measure.'],
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'medium',
    text: 'In a shirt factory, the pay of the manager of the cutting shop is ₹ 60,000 a month. Which statement is right?',
    hints: ['A cost is direct or indirect only in relation to something.'],
    working: 'The whole salary can be traced to the cutting shop, so it is direct for that cost centre. It cannot be traced to a single shirt.',
    explanation: 'It is direct for the cutting shop and indirect for a shirt.',
    choices: [
      ['It is a direct cost of each shirt, as shirts are cut there', 'Took work near the product for a traceable cost.', 'The manager’s pay cannot be linked to one shirt at a sensible expense.', 'key'],
      ['It is an administrative overhead of the firm', 'Placed every manager under general administration.', 'The manager works for production alone.'],
      ['It is a direct cost, because it is fixed', 'Mixed up behaviour and traceability.', 'A fixed cost can be direct or indirect.'],
      'It is direct for the cutting shop and indirect for a shirt',
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'medium',
    text: 'A trainee’s cost sheet shows a profit of ₹ 90,000. It includes interest of ₹ 8,000 in the overheads, leaves out wages of ₹ 5,000 still owed, and shows normal scrap of ₹ 3,000 nowhere. All goods were sold. What is the right profit?',
    hints: ['Take the three corrections one by one: up or down?'],
    working: '₹ 90,000 + ₹ 8,000 − ₹ 5,000 + ₹ 3,000 = ₹ 96,000.',
    explanation: 'It is ₹ 96,000. Interest comes out of cost, the wages owed go in, and the scrap lowers the cost.',
    choices: [
      '₹ 96,000',
      ['₹ 90,000', 'Took the scrap as a cost.', 'Scrap brings money in, so the profit rises by ₹ 3,000.'],
      ['₹ 80,000', 'Deducted the interest again.', 'It was charged wrongly, so it is added back to the profit.', 'key'],
      ['₹ 1,06,000', 'Added the wages still owed.', 'They are a cost, so the profit falls.'],
    ],
  },
  {
    conceptId: 'c8',
    difficulty: 'complex',
    text: 'A product costs ₹ 80 and is sold for ₹ 100. Next year the cost will be ₹ 100. The directors want “the same profit as now”. Which prices could that mean?',
    hints: ['The profit now can be read in three ways.'],
    working: 'Profit per unit ₹ 20: price ₹ 120. Profit 25% on cost: ₹ 100 × 1.25 = ₹ 125. Profit 20% on price: ₹ 100 ÷ 0.80 = ₹ 125.',
    explanation: '₹ 120 keeps the rupees per unit; ₹ 125 keeps the percentage, whether it is stated on cost or on price.',
    choices: [
      ['₹ 120 only', 'Thought only of the rupees per unit.', 'The same percentage is a common reading and gives another price.', 'key'],
      '₹ 120 for the same rupees, ₹ 125 for the same percentage',
      ['₹ 120 for the percentage on sales, ₹ 125 for that on cost', 'Took 20% of the cost for the profit on sales.', 'Both percentages describe the same profit and lead to the same price.'],
      ['₹ 125 only', 'Thought only of the percentage.', 'The question does not say which measure is meant.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'complex',
    text: 'Overheads were ₹ 1,50,000 for 5,000 units in the first year and ₹ 2,20,000 for 7,000 units in the second. All prices were 10% higher in the second year. How much would the overheads be for 6,000 units at the prices of the **second** year?',
    conventions: ['Overheads are semi-variable, and their pattern did not change.'],
    hints: ['Work at one price level, and choose the level the question asks for.'],
    working: 'First year at the new prices: ₹ 1,50,000 × 1.10 = ₹ 1,65,000. Variable: (₹ 2,20,000 − ₹ 1,65,000) ÷ 2,000 = ₹ 27.50. For 6,000 units: ₹ 1,65,000 + 1,000 × ₹ 27.50 = ₹ 1,92,500.',
    explanation: '₹ 1,92,500. At equal prices the cost of 6,000 units lies halfway between those of 5,000 and 7,000.',
    choices: [
      ['₹ 1,85,000', 'Took the average of the two figures as they stand.', 'The first figure is at the old prices.', 'key'],
      ['₹ 1,75,000', 'Worked at the prices of the first year.', 'The question asks for the prices of the second year.'],
      ['₹ 2,03,500', 'Added 10% to a figure that is partly at the new prices.', 'Only the first year has to be raised.'],
      '₹ 1,92,500',
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

// ---------------------------------------------------------------- ladder

const ladder = [
  lessonLevel(T, 1, 'Lesson: from terms to a tender'),
  cardsLevel(T, 2, 'Cards: terms, places and rates'),
  questionLevel(T, 3, 'recognition', 'Know the terms', 10, 0.8, {
    templateIds: ['C06.which-costing-system', 'C06.which-responsibility-centre', 'C06.match-cost-terms', 'C06.behaviour-with-steps', 'C06.tf-cost-terms'],
    handwrittenIds: hwIds(T, 1),
  }),
  questionLevel(T, 4, 'practice', 'First practice', 10, 0.7, { kinds: ['mcq'], difficulty: ['easy'] }),
  questionLevel(T, 5, 'guided', 'Classify and decide', 8, 0.7, {
    templateIds: ['C06.place-the-doubtful-item', 'C06.true-about-classification', 'C06.statements-objects-units-centres', 'C06.replace-or-keep', 'C06.true-about-cost-accounting'],
    handwrittenIds: hwIds(T, 2),
  }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Build the cost sheet', 10, 0.7, {
    templateIds: ['C06.goods-sold-with-three-stocks', 'C06.factory-overheads-after-sharing', 'C06.material-cost-and-gst', 'C06.works-cost-after-scrap', 'C06.statements-doubtful-items'],
    handwrittenIds: hwIds(T, 3),
  }),
  questionLevel(T, 7, 'medium', 'Rates, tenders and estimates', 10, 0.7, {
    templateIds: ['C06.office-rate-on-works-cost', 'C06.one-overhead-on-two-bases', 'C06.price-to-quote', 'C06.wages-of-next-year', 'C06.cost-with-steps-at-a-capacity'],
  }),
  questionLevel(T, 8, 'complex', 'Harder questions', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 4, 5) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 210 }),
];

const glossary = [
  { term: 'Cost object', definition: 'Anything whose cost is to be found, such as a product, a customer or a project.' },
  { term: 'Composite cost unit', definition: 'A measure of output that joins two factors, such as a passenger-kilometre.' },
  { term: 'Responsibility centre', definition: 'A part of a business whose manager answers for its costs, income, profit or investment.' },
  { term: 'Sunk cost', definition: 'A cost already spent or committed, which no decision can change.' },
  { term: 'Imputed cost', definition: 'A cost assumed in the records, for which nothing is paid.' },
  { term: 'Out-of-pocket cost', definition: 'A cost that has to be paid in cash because of the course chosen.' },
  { term: 'Step cost', definition: 'A cost that is level for a range of output and then jumps to a new level.' },
  { term: 'Conversion cost', definition: 'Production cost without the direct material: wages, direct expenses and production overheads.' },
  { term: 'Uniform costing', definition: 'The same costing principles used by several firms or units.' },
  { term: 'Marketing overheads', definition: 'Selling overheads and distribution overheads taken together.' },
  { term: 'Tender', definition: 'An offer to do work or supply goods at a stated price.' },
  { term: 'Least squares', definition: 'A way to find the straight line that fits a set of points best.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P08',
    unitId: 'P08-M1',
    unitTitle: 'Introduction to cost accounting',
    title: 'Cost terms, classification and the full cost sheet',
    summary:
      'What cost accounting does and its systems; cost objects, units, cost and responsibility centres; terms used in decisions; the bases of classification; step costs and the splitting of semi-variable cost; the full cost sheet with three stocks, shared expenses, scrap and GST; missing figures; tenders from past figures; and estimates for the next year.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
