/**
 * C43 Reconciling profit, working back and reading variances: the topic pack. The statement from budgeted to
 * actual profit under absorption and marginal costing, totals and parts, missing figures, linked causes, and
 * the choice of variances to look into. One example carries every variance of module 6.
 */
import { fixedOverhead, salesVariances, variableOverhead } from '@/engine/costing/overheadSales';
import { formatRupees as r } from '@/engine/math/money';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from './costing.helpers';

const T = 'C43';

const concepts: Concept[] = [
  { id: 'c1', title: 'From budgeted to actual profit', oneLiner: 'Budgeted profit, plus favourable and less adverse variances, is the actual profit.', links: ['c2', 'c3', 'c4'] },
  { id: 'c2', title: 'The statement under marginal costing', oneLiner: 'Sales volume at contribution, and no fixed overhead volume variance.', links: ['c1'] },
  { id: 'c3', title: 'Each variance once: totals and parts', oneLiner: 'Take a total or its parts, never both.', links: ['c1', 'c5'] },
  { id: 'c4', title: 'The operating statement', oneLiner: 'Sales variances first, then the profit on actual sales at standard cost, then cost variances.', links: ['c1', 'c3'] },
  { id: 'c5', title: 'Working back to missing figures', oneLiner: 'The statement is a sum, so any one missing entry can be found from the others.', links: ['c1', 'c4'] },
  { id: 'c6', title: 'Linked variances and responsibility', oneLiner: 'One decision may help one variance and hurt three others.', links: ['c1', 'c7'] },
  { id: 'c7', title: 'Which variances to look into', oneLiner: 'Size, trend, control, and what an investigation costs.', links: ['c6'] },
];

// ---------------------------------------------------------------- the worked example

/** Nandi Lanterns, one product, one month. All that was made was sold. */
export const STD = { kg: 2, kgPrice: 30, hours: 3, wage: 40, vo: 10, fo: 20, price: 330 } as const;
export const ACT = { planned: 1000, made: 900, price: 340, kg: 1900, kgPrice: 28, hours: 2800, wage: 41, vo: 29_000, fo: 61_500 } as const;
const unit = { material: STD.kg * STD.kgPrice, labour: STD.hours * STD.wage, vo: STD.hours * STD.vo, fo: STD.hours * STD.fo };
const cost = unit.material + unit.labour + unit.vo + unit.fo;
const profit = STD.price - cost;
const sales = salesVariances([{ budgeted: ACT.planned, price: STD.price, sold: ACT.made, actualPrice: ACT.price, cost }]);
const variable = variableOverhead({ rate: STD.vo, standardHours: ACT.made * STD.hours, hoursWorked: ACT.hours, actual: ACT.vo });
const fixed = fixedOverhead({ rate: STD.fo, budgetedHours: ACT.planned * STD.hours, standardHours: ACT.made * STD.hours, hoursWorked: ACT.hours, actual: ACT.fo });
export const V = {
  price: sales.price,
  volume: sales.margin.volume,
  materialPrice: ACT.kg * (STD.kgPrice - ACT.kgPrice),
  usage: (ACT.made * STD.kg - ACT.kg) * STD.kgPrice,
  rate: ACT.hours * (STD.wage - ACT.wage),
  efficiency: (ACT.made * STD.hours - ACT.hours) * STD.wage,
  voSpend: variable.expenditure,
  voPace: variable.efficiency,
  foSpend: fixed.expenditure,
  foPace: fixed.efficiency,
  foCapacity: fixed.capacity,
} as const;
export const BUDGET = ACT.planned * profit;
const costs = V.materialPrice + V.usage + V.rate + V.efficiency + V.voSpend + V.voPace + V.foSpend + V.foPace + V.foCapacity;
const middle = BUDGET + V.price + V.volume;
export const ACTUAL = middle + costs;
const atContribution = (ACT.made - ACT.planned) * (profit + unit.fo);
const n = (x: number) => r(x).replace('₹ ', '');
const col = (x: number) => `${n(Math.abs(x))} ${x > 0 ? 'favourable' : 'adverse'}`;
const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c2',
    difficulty: 'medium',
    text: 'Under marginal costing the sales volume variance of Nandi Lanterns is ₹ 12,000 adverse, against ₹ 6,000 adverse under absorption costing. Where have the other ₹ 6,000 gone in the absorption statement?',
    hints: ['What is a part of the contribution, but not of the profit, of a lantern?'],
    working: 'Contribution ₹ 120 = profit ₹ 60 + fixed overheads ₹ 60. For 100 lanterns fewer the fixed part is ₹ 6,000.',
    explanation: 'They stand there as the fixed overhead volume variance. The two statements split the same loss of contribution in different ways.',
    choices: [
      ['Into the sales price variance', 'Looked for it on the selling side.', 'The price variance is the same in both statements.', 'key'],
      'Into the fixed overhead volume variance',
      ['Nowhere: marginal costing shows a lower profit', 'Expected two profits.', 'Nothing is left in stock, so the profit is ₹ 47,500 in both.'],
      ['Into the fixed overhead expenditure variance', 'Took the wrong overhead variance.', 'Expenditure is ₹ 1,500 adverse in both statements.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'medium',
    text: 'The buyer of Nandi Lanterns is proud of a material price variance of ₹ 3,800 favourable. The works manager shows that the cheap steel caused the 100 kg of waste and the 100 extra hours. What did the purchase bring the firm on balance?',
    hints: ['Which costs rise when 100 more hours are worked for the same 900 lanterns?'],
    working: '3,800 − 100 × ₹ 30 − 100 × (₹ 40 + ₹ 10) = 3,800 − 3,000 − 5,000 = − 4,200.',
    explanation: 'A loss of ₹ 4,200. The extra hours also make fixed overhead efficiency ₹ 2,000 worse, but capacity ₹ 2,000 better, so they change nothing there.',
    choices: [
      ['A gain of ₹ 3,800', 'Judged the purchase by the price alone.', 'It also led to waste and extra hours.', 'key'],
      ['A gain of ₹ 800', 'Stopped at the material.', 'The extra hours cost wages and variable overheads.'],
      ['A loss of ₹ 6,200', 'Counted the fixed overhead efficiency variance alone.', 'The capacity variance gains the same ₹ 2,000. The fixed overheads spent have not changed.'],
      'A loss of ₹ 4,200',
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**One table for the whole month**',
      'You can now work out every variance: material and labour from Paper 8, and overheads and sales from the last three topics. An owner has a simpler question: “We planned a profit of ₹ 60,000 and made ₹ 47,500. Why?” The answer is a statement that leads from one figure to the other, with **every variance in it once**.',
      '',
      `Nandi Lanterns makes one lantern. Its standard cost is ${r(cost)}: ${STD.kg} kg of steel at ${r(STD.kgPrice)}, ${STD.hours} hours at ${r(STD.wage)}, and overheads of ${r(STD.vo)} (variable) and ${r(STD.fo)} (fixed) an hour. The price is ${r(STD.price)}, so the profit is ${r(profit)}. ${n(ACT.planned)} lanterns were budgeted.`,
      '',
      `In the month ${ACT.made} were made and sold at ${r(ACT.price)}. The books show ${n(ACT.kg)} kg of steel at ${r(ACT.kgPrice)}, ${n(ACT.hours)} hours at ${r(ACT.wage)}, variable overheads of ${r(ACT.vo)} and fixed overheads of ${r(ACT.fo)}.`,
    ].join('\n'),
  },
  {
    type: 'example',
    title: 'Worked example: the operating statement',
    md: [
      'Sales variances come first, by **margin**. After them stands the profit that the actual sales would have earned at standard cost. The cost variances then lead to the actual profit.',
      '',
      `Check from the books: sales ${r(ACT.made * ACT.price)}, less ${r(ACT.kg * ACT.kgPrice)} for steel, ${r(ACT.hours * ACT.wage)} for wages, ${r(ACT.vo)} and ${r(ACT.fo)} for overheads, leaves **${r(ACTUAL)}**.`,
    ].join('\n'),
    table: {
      caption: 'From budgeted to actual profit (absorption costing)',
      head: ['Line', 'Working', '₹'],
      rows: [
        ['Budgeted profit', `${n(ACT.planned)} × ${r(profit)}`, n(BUDGET)],
        ['Sales price', `${ACT.made} × ₹ 10`, col(V.price)],
        ['Sales margin volume', `100 fewer × ${r(profit)}`, col(V.volume)],
        ['Profit on actual sales at standard cost', `${ACT.made} × (${ACT.price} − ${cost})`, n(middle)],
        ['Material price', `${n(ACT.kg)} × ₹ 2`, col(V.materialPrice)],
        ['Material usage', `(1,800 − ${n(ACT.kg)}) × ${r(STD.kgPrice)}`, col(V.usage)],
        ['Labour rate', `${n(ACT.hours)} × ₹ 1`, col(V.rate)],
        ['Labour efficiency', `(2,700 − ${n(ACT.hours)}) × ${r(STD.wage)}`, col(V.efficiency)],
        ['Variable overhead expenditure', `28,000 − ${n(ACT.vo)}`, col(V.voSpend)],
        ['Variable overhead efficiency', `100 hours × ${r(STD.vo)}`, col(V.voPace)],
        ['Fixed overhead expenditure', `60,000 − ${n(ACT.fo)}`, col(V.foSpend)],
        ['Fixed overhead efficiency', `100 hours × ${r(STD.fo)}`, col(V.foPace)],
        ['Fixed overhead capacity', `(${n(ACT.hours)} − 3,000) × ${r(STD.fo)}`, col(V.foCapacity)],
        ['Actual profit', `${n(middle)} − ${n(-costs)}`, n(ACTUAL)],
      ],
    },
  },
  {
    type: 'table',
    table: {
      caption: 'The same month under marginal costing',
      head: ['Line', 'Absorption (₹)', 'Marginal (₹)'],
      rows: [
        ['Budgeted profit', n(BUDGET), n(BUDGET)],
        ['Sales price', col(V.price), col(V.price)],
        ['Sales volume', `${col(V.volume)} (at profit)`, `${col(atContribution)} (at contribution)`],
        ['Material, labour and variable overheads', col(costs - V.foSpend - V.foPace - V.foCapacity), col(costs - V.foSpend - V.foPace - V.foCapacity)],
        ['Fixed overhead expenditure', col(V.foSpend), col(V.foSpend)],
        ['Fixed overhead volume', col(V.foPace + V.foCapacity), 'None'],
        ['Actual profit', n(ACTUAL), n(ACTUAL)],
      ],
    },
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'steps',
    title: 'Keep the statement right, then work back',
    steps: [
      { title: 'A total or its parts', md: 'Take the material cost variance, or price and usage. Take overhead volume, or efficiency and capacity (and calendar). If idle time is shown apart, leave it out of labour efficiency. If the list does not add up, look for a line that is counted twice.' },
      { title: 'Name the system', md: 'Say whether the statement follows absorption or marginal costing. If stock is left over, the two show different profits, because absorption costing carries fixed overheads in the stock.' },
      { title: 'A missing variance', md: `Actual profit − budgeted profit − all known variances. Here: ${n(ACTUAL)} − ${n(BUDGET)} = − 12,500 for all of them together.` },
      { title: 'The budgeted profit', md: 'Start at the actual profit and **take the variances out**: a favourable one comes off, and an adverse one is added.' },
      { title: 'Units sold', md: `Margin volume variance ÷ budgeted margin = units above or below the budget: ₹ 6,000 ÷ ${r(profit)} = 100 fewer.` },
      { title: 'The actual cost', md: `Standard cost of the output, less favourable and plus adverse cost variances: ${ACT.made} × ${r(cost)} + ${r(-costs)} = ${r(ACT.made * cost - costs)}.` },
      { title: 'The net effect of one decision', md: `Add up every variance that it touched. Extra hours for the same output hurt fixed overhead efficiency and help capacity by the same sum, because the volume variance follows the output. So only wages and variable overheads are lost with the hours: ${r(STD.wage + STD.vo)} an hour here.` },
      { title: 'Several unknowns', md: 'Begin with the variance that has only one unknown in its formula. Each figure you find opens the next one.' },
    ],
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'table',
    table: {
      caption: 'One cause, several variances',
      head: ['Event', 'Helps', 'Hurts'],
      rows: [
        ['Cheap material of a poor grade', 'Material price', 'Material usage, labour and overhead efficiency'],
        ['Beginners in place of skilled workers', 'Labour rate', 'Labour and overhead efficiency, material usage'],
        ['A cut in the selling price', 'Sales volume, overhead capacity', 'Sales price'],
        ['Repairs put off', 'Overhead expenditure', 'Later: efficiency and capacity'],
        ['Too few orders', 'Nothing', 'Sales volume, overhead capacity'],
      ],
    },
  },
  {
    type: 'text',
    md: [
      '**Which variances deserve a look?**',
      'To look into a variance takes the time of people who have other work. So a firm sets rules.',
      '- **Size.** A limit in rupees, in per cent, or both. A percentage alone lets a large sum pass on a costly item.',
      '- **Both directions.** A large favourable variance may come from a loose standard or from poor quality.',
      '- **Trend.** A small variance that grows each month points to a cause that will not go away.',
      '- **Control.** If nobody can change the cause, change the standard and move on.',
      '- **Cost and benefit.** Suppose a look costs ₹ 2,000 and has a 40% chance of finding a cause that can be put right for ₹ 1,000, saving ₹ 9,000. The expected gain is 40% × ₹ 8,000 − ₹ 2,000 = ₹ 1,200, so it is worth it. The least chance that pays is ₹ 2,000 ÷ ₹ 8,000 = 25%.',
    ].join('\n'),
  },
  {
    type: 'why',
    md: [
      '**Why is a variance a question and not an answer?**',
      'A variance says where the month left the plan and by how much. It does not say why, or who is to blame. The labour variance of Nandi Lanterns stands in the works, but it began with an order for cheap steel. If each manager defends one line, the firm loses the story.',
      '',
      'The standard may be at fault too. If the same variance comes back every month, in the same direction, the plan is out of date.',
    ].join('\n'),
  },
];

// ---------------------------------------------------------------- cards

const card = cardMaker(T);

const cards = [
  card('c1', 'Reconciliation of profit', 'Budgeted profit + favourable variances − adverse variances = actual profit.', '60,000 − 12,500 = ₹ 47,500.', 'Adding a favourable cost variance to the cost.'),
  card('c1', 'Which sales variances go into the statement?', 'Those by margin: price, and margin volume (or mix and quantity). Value variances explain turnover, not profit.', '100 lanterns fewer: ₹ 6,000, and not ₹ 33,000.', 'Using the selling price for volume.'),
  card('c2', 'Statement under marginal costing', 'Sales volume at contribution, variable cost variances and fixed overhead expenditure. No fixed overhead volume variance.', '100 × ₹ 120 = ₹ 12,000 adverse.', 'Keeping the overhead volume variance.'),
  card('c2', 'The link between the two volume figures', 'Volume at contribution = margin volume at profit + fixed overhead volume variance, if output equals sales.', '₹ 6,000 + ₹ 6,000 = ₹ 12,000 adverse.', 'Taking one off the other.'),
  card('c3', 'Totals and parts', 'Use the cost variance or its parts. Material cost = price + usage. Labour cost = rate + efficiency.', '800 favourable = 3,800 favourable and 3,000 adverse.', 'Adding every line that is given.'),
  card('c3', 'Idle time in the statement', 'Show it apart only if labour efficiency has been worked on the hours worked.', 'Hours paid − hours worked, at the standard rate.', 'Counting idle hours in efficiency as well.'),
  card('c4', 'Profit on actual sales at standard cost', 'Units sold × (actual price − standard cost). It stands between the sales and the cost variances.', '900 × (₹ 340 − ₹ 270) = ₹ 63,000.', 'Using the actual cost.'),
  card('c4', 'What do all cost variances add up to?', 'Standard cost of the actual output − actual cost.', '900 × ₹ 270 − ₹ 2,58,500 = ₹ 15,500 adverse.', 'Using the cost of the planned output.'),
  card('c5', 'A missing variance', 'Actual profit − budgeted profit − known variances.', 'If all but capacity are known, −12,500 − (−8,500) = ₹ 4,000 adverse.', 'Adding the known ones to the change in profit.'),
  card('c5', 'Going back to the budget', 'Actual profit − favourable + adverse variances.', '47,500 + 12,500 = ₹ 60,000.', 'Keeping the signs of the way forward.'),
  card('c6', 'Linked variances', 'One decision that touches several lines. Judge it by the net effect.', 'Cheap steel: +3,800 − 3,000 − 5,000 = −₹ 4,200.', 'Praising the buyer for the price alone.'),
  card('c6', 'Controllable or not?', 'Ask whether a manager in the firm could have changed the cause. A new tax or a flood is reported but not blamed on anyone.', 'A rise in the minimum wage: change the standard.', 'Blaming the place where the variance shows.'),
  card('c7', 'Management by exception', 'Attention goes to variances beyond a set limit, in either direction. The rest are left alone.', 'Limit: ₹ 5,000 or 5% of standard cost.', 'Looking only at adverse variances.'),
  card('c7', 'Is it worth looking into?', 'Chance × (saving − cost of putting right) must exceed the cost of looking.', '40% × ₹ 8,000 = ₹ 3,200, against ₹ 2,000.', 'Taking the repair as a certain cost.'),
];

// ---------------------------------------------------------------- hand-written questions

const written: WrittenQuestion[] = [
  {
    conceptId: 'c4',
    difficulty: 'easy',
    text: 'In an operating statement the profit after the sales variances is higher than the budgeted profit, and the actual profit is lower than the budgeted profit. What does this tell you?',
    hints: ['Which half of the statement added profit, and which half took it away?'],
    working: 'The first half (sales) adds to the budget. The second half (costs) takes off more than that.',
    explanation: 'Selling did better than planned, and costs were above standard by more than the gain.',
    choices: [
      ['Selling did worse than planned, and costs better', 'Read the two halves the wrong way round.', 'The sales variances come first, and they raised the profit.', 'key'],
      ['Both selling and costs did worse than planned', 'Judged both halves by the final figure.', 'After the sales variances the profit was above the budget.'],
      'Selling did better than planned, but costs took more than the gain',
      ['The statement is wrong, as it cannot rise and then fall', 'Expected all variances to have one direction.', 'Favourable and adverse variances may well stand side by side.'],
    ],
  },
  {
    conceptId: 'c3',
    difficulty: 'medium',
    text: 'A trainee adds to a budgeted profit of ₹ 80,000 these variances: labour cost ₹ 4,000 adverse, labour rate ₹ 1,000 favourable, labour efficiency ₹ 5,000 adverse, material cost ₹ 3,000 favourable. The result is ₹ 75,000, but the books show ₹ 79,000. What went wrong?',
    hints: ['Which lines belong together?'],
    working: 'Rate and efficiency together are ₹ 4,000 adverse, which is the labour cost variance. The trainee took ₹ 8,000 off in place of ₹ 4,000.',
    explanation: 'The labour variances were counted twice. 80,000 − 4,000 + 3,000 = ₹ 79,000.',
    choices: [
      ['The material variance should have been taken off', 'Turned a favourable variance round.', 'It would give ₹ 69,000, even further away.', 'key'],
      'Labour was counted twice, as a total and as its parts',
      ['The rate variance should have been left out', 'Took out one part only.', 'It would give ₹ 74,000. The total and both parts cannot stand together.'],
      ['A variance of ₹ 4,000 favourable is missing', 'Filled the gap with a new figure.', 'All costs are covered. The gap has the size of the labour cost variance.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'medium',
    text: 'A works manager replaces six skilled workers by six beginners at a lower wage. The labour rate variance is ₹ 9,000 favourable, labour efficiency ₹ 7,000 adverse, and variable overhead efficiency ₹ 4,000 adverse. Output did not change. How should this be reported?',
    hints: ['Do the three figures have one cause?'],
    working: '9,000 − 7,000 − 4,000 = − 2,000.',
    explanation: 'As one decision with a net cost of ₹ 2,000. There may be a case for waiting, as beginners learn, but the first month did not pay.',
    choices: [
      'As one decision that cost ₹ 2,000 on balance',
      ['As a saving of ₹ 9,000 and two separate losses', 'Kept apart what hangs together.', 'The slower work is the other side of the lower wage.', 'key'],
      ['As a saving of ₹ 2,000 on labour', 'Left out the overheads.', 'The same extra hours took ₹ 4,000 of variable overheads.'],
      ['As a loss of ₹ 11,000 from slow work', 'Left out the lower wage.', 'The beginners were also paid ₹ 9,000 less.'],
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'complex',
    text: 'A firm looks into variances above ₹ 10,000 a month. Material usage was ₹ 2,000, ₹ 3,900, ₹ 6,100 and ₹ 8,200 adverse in the last four months. The purchase price of a rare metal was ₹ 14,000 adverse once, after a change in world prices. Which one should have the manager’s first hour?',
    hints: ['Where can an hour of work still change something?'],
    working: 'Usage grows by about ₹ 2,000 a month and will pass the limit next month. The metal price is over the limit, but nobody in the firm can change it.',
    explanation: 'Material usage. The limit helps to choose, but trend and control count as well.',
    choices: [
      ['The metal price, as it is over the limit', 'Applied the rule without thinking.', 'World prices cannot be changed by looking into them. The standard can be.', 'key'],
      ['Neither, until usage passes the limit as well', 'Waited for a loss that can be seen coming.', 'Each month of waiting costs about ₹ 8,000 or more.'],
      'Material usage, as it grows and can be controlled',
      ['Both alike, as both are adverse', 'Ignored control and trend.', 'An hour spent on the metal price changes nothing.'],
    ],
  },
  {
    conceptId: 'c2',
    difficulty: 'complex',
    text: 'A firm made 1,200 units and sold 1,000, with no opening stock. Fixed overheads are absorbed at ₹ 40 a unit. One accountant uses absorption costing and another marginal costing, and both statements end at the profit of their own system. By how much do the two actual profits differ?',
    hints: ['Where are the fixed overheads of the 200 units that are left?'],
    working: '200 units in stock × ₹ 40 = ₹ 8,000 of fixed overheads carried forward under absorption costing.',
    explanation: 'Absorption costing shows ₹ 8,000 more. A variance statement explains the profit of the system that it follows, so the system has to be named.',
    choices: [
      ['Not at all, as the variances are the same', 'Forgot the stock.', 'The profits agree only if output equals sales or stocks carry the same fixed cost.', 'key'],
      ['Marginal costing shows ₹ 8,000 more', 'Turned the difference round.', 'Marginal costing charges all fixed overheads to the month.'],
      ['Absorption costing shows ₹ 48,000 more', 'Took all the units made.', 'The overheads of the 1,000 units sold are charged in both systems.'],
      'Absorption costing shows ₹ 8,000 more',
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

// ---------------------------------------------------------------- ladder

const ladder = [
  lessonLevel(T, 1, 'Lesson: one table for the whole month'),
  cardsLevel(T, 2, 'Cards: profit and its variances'),
  questionLevel(T, 3, 'recognition', 'Read the statement', 10, 0.8, {
    templateIds: ['C43.who-explains-it', 'C43.true-statement-of-profit', 'C43.true-which-to-look-into', 'C43.tf-totals-and-parts'],
    handwrittenIds: hwIds(T, 1),
  }),
  questionLevel(T, 4, 'practice', 'From budget to actual', 10, 0.7, { kinds: ['mcq'], difficulty: ['easy'] }),
  questionLevel(T, 5, 'guided', 'Two systems and a missing line', 8, 0.7, {
    templateIds: ['C43.actual-profit', 'C43.actual-profit-under-marginal-costing', 'C43.margin-volume-under-the-other-system', 'C43.the-missing-variance'],
  }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Totals, parts and gaps', 10, 0.7, {
    templateIds: ['C43.each-variance-once', 'C43.the-missing-variance', 'C43.margin-volume-under-the-other-system', 'C43.tf-totals-and-parts'],
    handwrittenIds: hwIds(T, 2),
  }),
  questionLevel(T, 7, 'medium', 'What lies behind the figures', 10, 0.7, {
    templateIds: ['C43.true-linked-causes', 'C43.match-the-decision', 'C43.gain-from-an-investigation'],
    handwrittenIds: hwIds(T, 3),
  }),
  questionLevel(T, 8, 'complex', 'Harder questions', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 4, 5) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 180 }),
];

const glossary = [
  { term: 'Reconciliation of profit', definition: 'A statement that leads from budgeted to actual profit, with every variance in it once.' },
  { term: 'Operating statement', definition: 'A reconciliation that shows sales variances, then the profit on actual sales at standard cost, then cost variances.' },
  { term: 'Profit on actual sales at standard cost', definition: 'Units sold × (actual price less standard cost); it stands between the sales and the cost variances.' },
  { term: 'Favourable variance', definition: 'A difference from the plan that raises the profit.' },
  { term: 'Adverse variance', definition: 'A difference from the plan that lowers the profit; also called unfavourable.' },
  { term: 'Linked variances', definition: 'Variances of different names that come from one cause.' },
  { term: 'Controllable variance', definition: 'A variance whose cause a manager of the firm could have changed.' },
  { term: 'Management by exception', definition: 'Giving attention only to differences beyond a set limit.' },
  { term: 'Tolerance limit', definition: 'The size, in rupees or per cent, up to which a variance is left alone.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P12',
    unitId: 'P12-M6',
    unitTitle: 'Standard costing and variance analysis',
    title: 'Reconciling profit, working back and reading variances',
    summary:
      'Why the actual profit differs from the budget: the operating statement under absorption and marginal costing, each variance once, missing figures worked back, one decision behind several variances, responsibility, and the choice of variances to look into.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
