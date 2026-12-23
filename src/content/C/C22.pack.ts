/**
 * C22 Marginal and absorption costing: the topic pack. Marginal cost and contribution, the income
 * statement both ways, the value of stock, why the two profits differ, and the uses and limits.
 */
import { bothProfits } from '@/engine/costing/marginal';
import { formatRupees as r } from '@/engine/math/money';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from './costing.helpers';

const T = 'C22';

const concepts: Concept[] = [
  { id: 'c1', title: 'Marginal cost and marginal costing', oneLiner: 'Marginal cost is what one more unit adds to total cost. Marginal costing charges units with variable cost only.', links: ['c2', 'c4'] },
  { id: 'c2', title: 'Contribution', oneLiner: 'Sales less all variable cost. It meets the fixed cost first, and the rest is profit.', links: ['c1', 'c3'] },
  { id: 'c3', title: 'The income statement both ways', oneLiner: 'One statement strikes contribution and then takes off all fixed cost; the other builds fixed production overhead into the cost of goods sold.', links: ['c2', 'c5'] },
  { id: 'c4', title: 'What stock is worth', oneLiner: 'Stock holds variable production cost under both systems, and a share of fixed production overhead under absorption costing only.', links: ['c3', 'c5'] },
  { id: 'c5', title: 'Why the two profits differ', oneLiner: 'Stock that rises carries fixed overhead out of the period; stock that falls brings it in.', links: ['c4', 'c6'] },
  { id: 'c6', title: 'Reconciling the two profits', oneLiner: 'Take marginal profit, add the fixed overhead in closing stock, and deduct the fixed overhead in opening stock.', links: ['c5'] },
  { id: 'c7', title: 'Uses, limits and differential cost', oneLiner: 'A sharp tool for short-term choices, but not for published stock values or for prices that must last.', links: ['c1', 'c2'] },
];

// ---------------------------------------------------------------- the worked example

/** Devika Lamps: two quarters. Normal output 2,000 lamps a quarter. */
export const LAMP = { price: 500, material: 140, labour: 70, overhead: 40, selling: 30, fixedProduction: 160_000, fixedOther: 100_000, normal: 2000, made: [2000, 1800], sold: [1700, 2050] } as const;
const variable = LAMP.material + LAMP.labour + LAMP.overhead;
export const RATE = LAMP.fixedProduction / LAMP.normal;
const base = { price: LAMP.price, variable, variableSelling: LAMP.selling, fixedProduction: LAMP.fixedProduction, fixedOther: LAMP.fixedOther, fixedRate: RATE };
export const Q1 = bothProfits({ ...base, made: LAMP.made[0], sold: LAMP.sold[0] });
export const Q2 = bothProfits({ ...base, made: LAMP.made[1], sold: LAMP.sold[1], opening: { units: Q1.closingUnits } });

const n = (x: number) => r(x).replace('₹ ', '');
const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });
const quarters = [Q1, Q2];
const each = (f: (q: typeof Q1, i: 0 | 1) => number | string): string[] => quarters.map((q, i) => { const v = f(q, i as 0 | 1); return typeof v === 'number' ? n(v) : v; });
const full = variable + RATE;

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c5',
    difficulty: 'easy',
    text: 'In the first quarter Devika Lamps made 2,000 lamps and sold 1,700. Suppose it had made 2,200 and still sold 1,700, with the same fixed costs. What would have happened to its marginal costing profit?',
    hints: ['Where does contribution come from?'],
    working: 'Contribution rests on the 1,700 lamps sold, and fixed cost is the same. The extra lamps wait in stock at the variable cost spent on them.',
    explanation: 'Nothing. Marginal profit follows sales. Absorption profit would have gone up by 200 × ₹ 80, though not one more lamp was sold.',
    choices: [
      ['It would rise by 200 × ₹ 80', 'Gave the change in the absorption costing profit.', 'Fixed overhead is carried forward in stock only under absorption costing.', 'key'],
      'It would not change',
      ['It would rise by 200 × ₹ 220', 'Took contribution on lamps that were not sold.', 'A lamp contributes when it is sold.'],
      ['It would fall by 200 × ₹ 250', 'Charged the cost of the unsold lamps to the quarter.', 'Their variable cost is held in closing stock.'],
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'easy',
    text: 'In the second quarter Devika Lamps makes 1,800 lamps against a normal output of 2,000. At what rate does each lamp absorb fixed production overhead?',
    conventions: ['Fixed production overhead is ₹ 1,60,000 a quarter, and the rate is based on normal output.'],
    hints: ['Does the rate move when the output of one quarter is low?'],
    working: '₹ 1,60,000 ÷ 2,000 = ₹ 80. The 200 lamps not made leave 200 × ₹ 80 = ₹ 16,000 under-absorbed.',
    explanation: '₹ 80. The rate rests on normal output, and the shortfall of ₹ 16,000 is charged to the quarter.',
    choices: [
      ['₹ 88.89', 'Divided by the lamps actually made.', 'That would make lamps look dearer just because the quarter was slack.', 'key'],
      ['₹ 78.05', 'Divided by the lamps sold.', 'Overhead is absorbed by lamps made, not by lamps sold.'],
      '₹ 80',
      ['₹ 130', 'Included the selling and office cost.', 'Only production overhead is absorbed into units.'],
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**What does one more lamp cost?**',
      `Devika Lamps makes desk lamps. Each takes ${r(LAMP.material)} of material, ${r(LAMP.labour)} of labour and ${r(LAMP.overhead)} of power and supplies: ${r(variable)}. The factory also costs ${r(LAMP.fixedProduction)} a quarter in rent, depreciation and supervisors’ salaries, whether it makes many lamps or few.`,
      '',
      `If it makes one more lamp, it spends ${r(variable)} more. That is the **marginal cost**. Under **marginal costing** only this variable cost is charged to the lamp. The fixed cost is a cost of the quarter, a **period cost**. Under **absorption costing** each lamp also takes a share of the fixed production overhead: ${r(LAMP.fixedProduction)} ÷ ${n(LAMP.normal)} lamps of normal output = ${r(RATE)}, so a lamp costs ${r(full)}.`,
      '',
      `A lamp sells at ${r(LAMP.price)}, and selling it costs ${r(LAMP.selling)} in commission and packing. Price less **all** variable cost, ${r(LAMP.price)} − ${r(variable)} − ${r(LAMP.selling)} = ${r(LAMP.price - variable - LAMP.selling)}, is its **contribution**. Contributions first meet the fixed cost. Whatever is left is profit.`,
      '',
      'Costs that are partly fixed, such as a telephone bill, must first be split into their fixed and variable parts.',
    ].join('\n'),
  },
  {
    type: 'example',
    title: 'Worked example: two quarters under marginal costing',
    md: [
      `Fixed selling and office cost is ${r(LAMP.fixedOther)} a quarter. In the first quarter the firm made ${n(LAMP.made[0])} lamps and sold ${n(LAMP.sold[0])}. In the second it made ${n(LAMP.made[1])} and sold ${n(LAMP.sold[1])}. There was no stock at the start.`,
      '',
      'Variable selling cost is taken off **before** contribution, on lamps sold. All fixed cost comes off after it, in one sum.',
    ].join('\n'),
    table: {
      caption: 'Income statement (marginal costing)',
      head: ['Particulars (₹)', 'Quarter 1', 'Quarter 2'],
      rows: [
        ['Sales', ...each((_, i) => LAMP.sold[i] * LAMP.price)],
        [`Opening stock at ${r(variable)}`, ...each((q) => (q.opening.marginal ? q.opening.marginal : 'Nil'))],
        ['Add: Variable cost of lamps made', ...each((_, i) => LAMP.made[i] * variable)],
        [`Less: Closing stock at ${r(variable)}`, ...each((q) => q.closing.marginal)],
        ['Variable cost of lamps sold', ...each((_, i) => LAMP.sold[i] * variable)],
        ['Add: Variable selling cost', ...each((_, i) => LAMP.sold[i] * LAMP.selling)],
        ['Contribution', ...each((q) => q.contribution)],
        ['Less: Fixed production overhead', ...each(() => LAMP.fixedProduction)],
        ['Less: Fixed selling and office cost', ...each(() => LAMP.fixedOther)],
        ['Profit', ...each((q) => q.marginal)],
      ],
    },
  },
  {
    type: 'example',
    title: 'The same two quarters under absorption costing',
    md: [
      `Now each lamp carries ${r(full)}, in stock as well as in cost of sales. In the second quarter only ${n(LAMP.made[1])} lamps were made, so ${n(LAMP.normal - LAMP.made[1])} × ${r(RATE)} = ${r(-Q2.overAbsorbed)} of overhead was **under-absorbed**. It is charged to the quarter. (Over-absorbed overhead would be added back.)`,
      '',
      `Quarter 1: ${r(Q1.absorption)} against ${r(Q1.marginal)}. Stock rose by ${n(Q1.closingUnits)} lamps, and each carried ${r(RATE)} of fixed overhead forward: ${r(Q1.absorption - Q1.marginal)}. Quarter 2: ${r(Q2.absorption)} against ${r(Q2.marginal)}. Stock fell by ${n(Q1.closingUnits - Q2.closingUnits)} lamps, and their ${r(Q2.marginal - Q2.absorption)} was charged now.`,
    ].join('\n'),
    table: {
      caption: 'Income statement (absorption costing)',
      head: ['Particulars (₹)', 'Quarter 1', 'Quarter 2'],
      rows: [
        ['Sales', ...each((_, i) => LAMP.sold[i] * LAMP.price)],
        [`Opening stock at ${r(full)}`, ...each((q) => (q.opening.absorption ? q.opening.absorption : 'Nil'))],
        [`Add: Production cost of lamps made at ${r(full)}`, ...each((_, i) => LAMP.made[i] * full)],
        [`Less: Closing stock at ${r(full)}`, ...each((q) => q.closing.absorption)],
        ['Cost of lamps sold', ...each((_, i) => LAMP.sold[i] * full)],
        ['Add: Under-absorbed overhead', ...each((q) => (q.overAbsorbed < 0 ? -q.overAbsorbed : 'Nil'))],
        ['Gross profit', ...each((q, i) => LAMP.sold[i] * (LAMP.price - full) + q.overAbsorbed)],
        ['Less: Variable selling cost', ...each((_, i) => LAMP.sold[i] * LAMP.selling)],
        ['Less: Fixed selling and office cost', ...each(() => LAMP.fixedOther)],
        ['Profit', ...each((q) => q.absorption)],
      ],
    },
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'why',
    md: [
      '**Why is under-absorption not the cause of the gap?**',
      'It looks like a likely suspect, but it is charged to the quarter in which it arises, and that is just what marginal costing does with the whole fixed cost. The only fixed overhead the two systems treat differently is the part sitting in stock. So look at the stock at the start and at the end, and at nothing else.',
      'Over the whole life of a firm the two profits add up to the same total. The systems disagree only about **when** fixed production overhead is charged.',
    ].join('\n'),
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'steps',
    title: 'Reconciling the two profits',
    steps: [
      { title: 'Fixed overhead in closing stock', md: `Closing units × this period’s absorption rate. Quarter 2: ${n(Q2.closingUnits)} × ${r(RATE)} = ${r(Q2.closingUnits * RATE)}.` },
      { title: 'Fixed overhead in opening stock', md: `Opening units × the rate at which **they** were made. Quarter 2: ${n(Q1.closingUnits)} × ${r(RATE)} = ${r(Q1.closingUnits * RATE)}. If last period’s rate was different, use last period’s.` },
      { title: 'From marginal to absorption', md: `Marginal profit + overhead in closing stock − overhead in opening stock: ${r(Q2.marginal)} + ${r(Q2.closingUnits * RATE)} − ${r(Q1.closingUnits * RATE)} = ${r(Q2.absorption)}.` },
      { title: 'Check the direction', md: 'Stock up: absorption profit is higher. Stock down: marginal profit is higher. No change in the overhead held in stock: the two are equal.' },
    ],
  },
  {
    type: 'table',
    table: {
      caption: 'Which system for which purpose',
      head: ['Point', 'Marginal costing', 'Absorption costing'],
      rows: [
        ['Fixed production overhead', 'A cost of the period', 'A cost of the units, through a rate'],
        ['Costs are grouped by', 'Behaviour: fixed or variable', 'Function: production, office, selling'],
        ['Stock is valued at', 'Variable production cost', 'Full production cost'],
        ['Profit moves with', 'Sales only', 'Sales and changes in stock'],
        ['Good for', 'Short-term choices: special orders, product mix, make or buy', 'Published accounts, and prices that must recover full cost'],
        ['Weak point', 'Costs are hard to split exactly; pricing on it alone can leave fixed cost unmet', 'Fixed cost is shared on a chosen basis; building stock lifts profit'],
      ],
    },
  },
  {
    type: 'why',
    md: [
      '**Why can published accounts not use marginal stock values?**',
      'The accounting standards on inventories (AS 2 and Ind AS 2) ask for the cost of bringing goods to their present location and condition, and that takes in a share of fixed production overhead based on normal capacity. So a firm may use marginal costing for its own decisions, but it adjusts the stock when the accounts are published.',
      '**Differential cost is a wider idea.** It is the whole difference in cost between two choices, fixed cost included if it changes. When fixed cost stays the same, differential cost and marginal cost agree.',
    ].join('\n'),
  },
];

// ---------------------------------------------------------------- cards

const card = cardMaker(T);

const cards = [
  card('c1', 'Marginal cost', 'The change in total cost when output changes by one unit. Within present capacity it is the variable cost of the unit.', `Material, labour and variable overhead of a lamp: ${r(variable)}.`, 'Using total cost ÷ units, which mixes in fixed cost.'),
  card('c1', 'Marginal costing: technique or method?', 'A technique. It charges only variable cost to units and treats fixed cost as a cost of the period. It can be used with job, batch or process costing.', 'A process account may be kept at variable cost.', 'Listing it beside job costing as a method.'),
  card('c1', 'Semi-variable costs in marginal costing', 'They are split into a fixed and a variable part before anything else is done.', 'Telephone: a fixed rental and a charge for each call.', 'Treating the whole cost as variable because it moves a little.'),
  card('c2', 'Contribution', 'Sales − all variable cost, including variable selling cost. Contribution − fixed cost = profit.', `${r(500)} − ${r(250)} − ${r(30)} = ${r(220)} a lamp.`, 'Taking off a share of fixed cost as well.'),
  card('c2', 'Why is contribution so useful?', 'It moves in step with sales. Fixed cost stays as it is, so every change in total contribution goes straight into profit.', '10 more lamps sold add 10 × ₹ 220 = ₹ 2,200 to profit.', 'Expecting full-cost profit per unit to be gained on each extra unit.'),
  card('c3', 'Layout of a marginal costing statement', 'Sales, less variable cost of goods sold, less variable selling cost = contribution. Then all fixed costs of the period = profit.', 'Fixed production overhead comes off in one sum, whatever the output.', 'Charging fixed production overhead at a rate per unit.'),
  card('c3', 'Layout of an absorption costing statement', 'Sales, less full production cost of goods sold, adjusted for under- or over-absorption = gross profit. Then selling and office costs = profit.', 'Under-absorbed ₹ 16,000 is an extra charge.', 'Forgetting the adjustment when output is not normal.'),
  card('c4', 'Stock under marginal costing', 'Units × variable production cost. No fixed cost and no selling cost.', `300 lamps × ${r(250)} = ${r(75_000)}.`, 'Adding variable selling cost, which has not yet arisen.'),
  card('c4', 'Stock under absorption costing', 'Units × (variable production cost + fixed production overhead rate based on normal output).', `300 lamps × ${r(330)} = ${r(99_000)}.`, 'Basing the rate on the output of a slack month.'),
  card('c4', 'Under- and over-absorption', 'Overhead absorbed = actual units × rate. Less than incurred: under-absorbed, a charge. More than incurred: over-absorbed, a credit.', '1,800 × ₹ 80 = ₹ 1,44,000 against ₹ 1,60,000: under-absorbed by ₹ 16,000.', 'Comparing with the budget and not with what was incurred.'),
  card('c5', 'Which profit is higher when stock rises?', 'Absorption costing. Part of the period’s fixed overhead moves into the next period inside closing stock.', '300 lamps more in stock × ₹ 80 = ₹ 24,000 more profit.', 'Saying that marginal profit is higher because its costs are lower.'),
  card('c5', 'When are marginal and absorption profits equal?', 'When the fixed overhead in opening stock equals that in closing stock: no stock at all, or the same units at the same rate.', '400 units at both ends at ₹ 80 each.', 'Assuming equality from equal units when the rate has changed.'),
  card('c6', 'Reconciling marginal and absorption profit', 'Absorption profit = marginal profit + fixed overhead in closing stock − fixed overhead in opening stock.', '₹ 1,91,000 + ₹ 4,000 − ₹ 24,000 = ₹ 1,71,000.', 'Multiplying the change in stock by full cost.'),
  card('c7', 'Limits of marginal costing', 'Costs are hard to split exactly; it suits the short run only; prices may fail to cover fixed cost; its stock values are not accepted in published accounts.', 'A tender won at marginal cost pays nothing towards the rent.', 'Using it for a decision about new capacity.'),
  card('c7', 'Differential cost', 'The difference in total cost between two choices. It includes any change in fixed cost.', 'Extra units add ₹ 90,000 of variable cost and a new supervisor at ₹ 20,000: ₹ 1,10,000.', 'Leaving out a fixed cost that changes with the choice.'),
];

// ---------------------------------------------------------------- hand-written questions

const written: WrittenQuestion[] = [
  {
    conceptId: 'c1',
    difficulty: 'easy',
    text: 'The manager of a bakery hears that the kitchen’s rent works out at ₹ 3 a loaf. Making 100 more loaves today would leave the rent as it is. How should the ₹ 3 be treated when finding the cost of those extra loaves?',
    hints: ['Would the bakery pay any more rent?'],
    working: 'The rent is a cost of the month. The extra loaves add only flour, wages paid by the loaf and fuel.',
    explanation: 'Left out. The extra loaves cost only what they add, and they add no rent.',
    choices: [
      ['Included, since every loaf uses the kitchen', 'Charged a share of fixed cost to the extra units.', 'The rent is the same with or without them.', 'key'],
      'Left out, since the rent does not change',
      ['Included at half, since the rent is shared', 'Looked for a compromise between two systems.', 'A cost that does not change has no part in the extra cost.'],
      ['Left out only if the loaves stay unsold', 'Linked the rent to sales.', 'The rent is the same whether the loaves are sold or not.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'medium',
    text: 'The works manager of a pump maker is paid a bonus on absorption costing profit. In March, with no more orders in sight, output is raised by 30%. What is the likely result?',
    conventions: ['Fixed costs and prices do not change.'],
    hints: ['Where do the extra pumps go?', 'What do they take with them under absorption costing?'],
    working: 'The extra pumps go into stock. Each carries fixed overhead into the next year, so this year’s absorption profit rises though sales do not.',
    explanation: 'The bonus rises because fixed overhead is parked in unsold pumps. Marginal costing profit would not move, which is one reason to use it for judging managers.',
    choices: [
      'Profit rises because stock carries fixed overhead forward',
      ['Profit falls because the extra pumps cost money to make', 'Charged the variable cost of unsold pumps to the year.', 'It is held in stock, so it does not touch this year’s profit.', 'key'],
      ['Profit is unchanged because no more pumps are sold', 'Described marginal costing profit.', 'Under absorption costing, a rise in stock lifts profit.'],
      ['Profit rises because each pump sold contributes more', 'Thought that contribution depends on output.', 'Price and variable cost are the same as before.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'complex',
    text: 'A firm had 500 units in stock both at the start and at the end of the year. Units made last year absorbed fixed production overhead at ₹ 30 each, and units made this year at ₹ 36. How does this year’s absorption costing profit compare with its marginal costing profit?',
    conventions: ['Goods are sold first in, first out.', 'Any under- or over-absorption is charged or credited to the year.'],
    hints: ['Compare the money in the two stocks, not the units.'],
    working: 'Overhead brought in: 500 × ₹ 30 = ₹ 15,000. Overhead carried out: 500 × ₹ 36 = ₹ 18,000. Difference ₹ 3,000.',
    explanation: 'It is ₹ 3,000 higher. More fixed overhead leaves in closing stock than came in, although the units are equal.',
    choices: [
      ['They are equal', 'Compared units and not the overhead they hold.', 'The rate has changed, so 500 units hold more overhead at the end.', 'key'],
      ['It is ₹ 18,000 higher', 'Counted the closing stock only.', 'The ₹ 15,000 that came in with opening stock is charged this year.'],
      ['It is ₹ 3,000 lower', 'Turned the effect round.', 'Overhead carried out in closing stock lowers this year’s charge.'],
      'It is ₹ 3,000 higher',
    ],
  },
  {
    conceptId: 'c3',
    difficulty: 'medium',
    text: 'A trainee prepares a marginal costing statement and deducts the salesperson’s commission of 4% on sales along with the office rent, after striking contribution. What is wrong?',
    hints: ['Which costs come off before contribution?', 'Does the final profit change?'],
    working: 'Commission varies with sales, so it is a variable cost and belongs above the contribution line. The profit at the foot stays the same.',
    explanation: 'Contribution is overstated, though the profit is right. A P/V ratio or break-even point worked from it would then be wrong.',
    choices: [
      ['Nothing, since selling costs always follow contribution', 'Grouped costs by function.', 'Marginal costing groups them by behaviour, and commission is variable.', 'key'],
      ['Both contribution and profit are overstated', 'Thought that the order changes the profit.', 'The commission is still deducted, so the profit is the same.'],
      'Contribution is overstated, but profit is right',
      ['Commission should have been added to closing stock', 'Treated a selling cost as a cost of making goods.', 'Unsold goods have earned no commission.'],
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'medium',
    text: 'A shipbuilder takes three years over each vessel and spends heavily on fixed yard costs. Why would marginal costing give a poor picture of its yearly results?',
    hints: ['How much is in unfinished work at any year end?'],
    working: 'Unfinished ships would be shown at variable cost only. Two years would show heavy fixed charges with little or no contribution, and the year of delivery a very large profit.',
    explanation: 'Unfinished work would be shown far too low, and profit would swing with the year of delivery.',
    choices: [
      ['A ship has no variable costs to charge to it', 'Thought that large jobs have only fixed costs.', 'Steel, engines and much of the labour vary with the work done.'],
      ['The technique can be used only for goods made in large numbers', 'Tied it to one kind of product.', 'It can be used with any method. The trouble lies in valuing long unfinished work.', 'key'],
      ['Fixed costs cannot be recorded without an absorption rate', 'Mixed up recording a cost with absorbing it.', 'Fixed costs are recorded and charged to the year.'],
      'Unfinished work is shown too low and profit swings',
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

// ---------------------------------------------------------------- ladder

const ladder = [
  lessonLevel(T, 1, 'Lesson: one more lamp, and two profits'),
  cardsLevel(T, 2, 'Cards: contribution, stock and the two statements'),
  questionLevel(T, 3, 'recognition', 'Know the terms', 10, 0.8, {
    templateIds: ['C22.true-marginal-costing', 'C22.match-terms', 'C22.what-goes-into-stock', 'C22.which-profit-is-higher', 'C22.tf-idea'],
    handwrittenIds: hwIds(T, 1),
  }),
  questionLevel(T, 4, 'practice', 'First figures', 10, 0.7, { kinds: ['mcq'], difficulty: ['easy'] }),
  questionLevel(T, 5, 'guided', 'Profit both ways, step by step', 8, 0.7, {
    templateIds: ['C22.stock-under-absorption', 'C22.under-or-over-absorbed', 'C22.profit-under-marginal', 'C22.profit-under-absorption', 'C22.true-income-statements'],
    handwrittenIds: hwIds(T, 4),
  }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'From one profit to the other', 10, 0.7, {
    templateIds: ['C22.gap-between-the-profits', 'C22.from-one-profit-to-the-other', 'C22.profit-from-two-contributions', 'C22.tf-profit-difference', 'C22.stock-under-absorption'],
    handwrittenIds: hwIds(T, 2),
  }),
  questionLevel(T, 7, 'medium', 'Uses, limits and differential cost', 10, 0.7, {
    templateIds: ['C22.true-uses-and-limits', 'C22.differential-cost', 'C22.true-income-statements', 'C22.under-or-over-absorbed'],
    handwrittenIds: hwIds(T, 5),
  }),
  questionLevel(T, 8, 'complex', 'Harder questions', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 3) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 150 }),
];

const glossary = [
  { term: 'Marginal cost', definition: 'What one more unit adds to total cost; within present capacity, its variable cost.' },
  { term: 'Marginal costing', definition: 'A technique that charges units with variable cost only and charges fixed cost to the period.' },
  { term: 'Absorption costing', definition: 'A system that charges units with all production cost, fixed overhead included.' },
  { term: 'Contribution', definition: 'Sales less all variable cost: the sum available to meet fixed cost and then to give profit.' },
  { term: 'Period cost', definition: 'A cost charged to the time in which it arises and not carried in stock.' },
  { term: 'Product cost', definition: 'A cost attached to units and carried in stock until they are sold.' },
  { term: 'Semi-variable cost', definition: 'A cost with a fixed part and a part that moves with output.' },
  { term: 'Absorption rate', definition: 'Fixed production overhead charged to each unit, found on normal output.' },
  { term: 'Normal output', definition: 'The output expected on average in ordinary conditions, used as the base of the absorption rate.' },
  { term: 'Under-absorption', definition: 'Overhead incurred is more than the overhead charged to units.' },
  { term: 'Over-absorption', definition: 'Overhead charged to units is more than the overhead incurred.' },
  { term: 'Differential cost', definition: 'The difference in total cost between two choices, including any change in fixed cost.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P08',
    unitId: 'P08-M6',
    unitTitle: 'Cost accounting techniques',
    title: 'Marginal and absorption costing',
    summary:
      'What marginal cost, contribution and marginal costing mean; income statements under marginal and absorption costing; how each values stock, with under- and over-absorbed overhead; why the two profits differ and how to reconcile them; and the uses and limits of the technique, with differential cost.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
