/**
 * C10 Process costing: losses, gains and equivalent units: the topic pack. The process account, normal
 * and abnormal loss, abnormal gain, processes in a row, equivalent units by FIFO and weighted average,
 * and inter-process profit.
 */
import { equivalentUnits, evaluate, normalLossUnits, processResult } from '@/engine/costing/process';
import { formatRupees as r } from '@/engine/math/money';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from './costing.helpers';

const T = 'C10';

const concepts: Concept[] = [
  { id: 'c1', title: 'When process costing suits', oneLiner: 'Identical units made in a continuous flow are costed by process, and each process has an account in units and in money.', links: ['c2', 'c5'] },
  { id: 'c2', title: 'Normal loss', oneLiner: 'An expected loss carries no cost: its scrap value lowers the process cost, and the good units bear the rest.', links: ['c1', 'c3'] },
  { id: 'c3', title: 'Abnormal loss', oneLiner: 'Loss beyond the normal is valued like good output, taken out of the process and written off after its scrap money.', links: ['c2', 'c4'] },
  { id: 'c4', title: 'Abnormal gain', oneLiner: 'When less is lost than expected, the good units gained are debited to the process at the cost of a good unit.', links: ['c3', 'c2'] },
  { id: 'c5', title: 'Processes in a row', oneLiner: 'The good output of one process, with its cost, is the input of the next, and each loss is a share of what enters.', links: ['c1', 'c8'] },
  { id: 'c6', title: 'Equivalent units', oneLiner: 'Part-finished units are turned into whole finished ones for each element, so that cost can be shared fairly.', links: ['c7', 'c2'] },
  { id: 'c7', title: 'FIFO and weighted average', oneLiner: 'FIFO keeps last month’s work and cost apart; the weighted average method mixes them with this month’s.', links: ['c6'] },
  { id: 'c8', title: 'Inter-process profit', oneLiner: 'When processes charge one another more than cost, the profit left in unsold stock is not yet earned.', links: ['c5'] },
];

// ---------------------------------------------------------------- the worked examples

/** Malhar Cleaners, June 2026: 4,000 litres in one process, 10% normal loss, scrap at ₹ 20 a litre. */
export const LOSS = { input: 4000, price: 45, wages: 66_000, overheads: 50_000, pct: 10, scrap: 20, output: 3500, better: 3650 } as const;
const cost = LOSS.input * LOSS.price + LOSS.wages + LOSS.overheads;
const normal = normalLossUnits(LOSS.input, LOSS.pct);
export const LOSS_RESULT = processResult({ input: LOSS.input, cost, normalLoss: normal, scrap: LOSS.scrap, output: LOSS.output });
export const GAIN_RESULT = processResult({ input: LOSS.input, cost, normalLoss: normal, scrap: LOSS.scrap, output: LOSS.better });

/** The next month: 5,000 litres started, 4,400 finished, 600 left with material complete and half the other work. */
export const PART = { introduced: 5000, completed: 4400, closing: 600, done: 50, material: 150_000, conversion: 94_000 } as const;
const E = ['material', 'conversion'] as const;
export const PART_UNITS = equivalentUnits({ elements: E, method: 'fifo', introduced: PART.introduced, completed: PART.completed, closing: { units: PART.closing, done: { material: 100, conversion: PART.done } } });
export const PART_VALUE = evaluate({ elements: E, method: 'fifo' }, PART_UNITS, { material: PART.material, conversion: PART.conversion });

const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c3',
    difficulty: 'easy',
    text: `In the worked example, suppose the lost material could not be sold at all, while the total cost stayed at ${r(cost)}. What would happen to the cost of a good litre?`,
    hints: ['What did the scrap value of the normal loss do to the cost?'],
    working: `Nothing would be credited for the normal loss, so ${r(cost)} would rest on 3,600 litres instead of ${r(cost - LOSS_RESULT.normalScrap)}.`,
    explanation: `It would rise, from ${r(LOSS_RESULT.unitCost)} to about ₹ 82.22, because the good litres would bear the whole cost.`,
    choices: [
      'It would rise, since nothing is credited for the normal loss',
      ['It would stay the same, since a normal loss carries no cost', 'Forgot the scrap value.', 'The loss carries no cost, but what it sells for lowers the cost of the good units.', 'key'],
      ['It would fall, since fewer units would be sold as scrap', 'Turned the effect round.', 'Losing the scrap money leaves more cost for the good units.'],
      ['It would rise only if the output fell below 3,600 litres', 'Tied the rate to the actual output.', 'The rate rests on the expected output, whatever comes out.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'easy',
    text: 'A process has 300 unfinished units. All their material is in, and 40% of the labour has been done. What are their equivalent units?',
    hints: ['Take each element of cost by itself.'],
    working: 'Material: 300 × 100% = 300. Labour: 300 × 40% = 120.',
    explanation: 'Material 300 and labour 120. Each element has its own figure.',
    choices: [
      ['Material 120, labour 120', 'Used the stage of labour for material as well.', 'Material is complete in these units.', 'key'],
      'Material 300, labour 120',
      ['Material 300, labour 180', 'Took the labour still to be done.', 'Closing units count for the work already done.'],
      ['Material 300, labour 300', 'Counted the units as finished.', 'Only 40% of the labour has been done.'],
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const n = (x: number) => r(x).replace('₹ ', '');

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**A tank, not an order**',
      'Malhar Cleaners makes floor cleaner. Liquid runs into a tank, is heated and mixed, and runs out ready for filling. Nobody can say what one particular litre cost, because every litre is the same as the next. So the firm costs the **process**: it adds up what the process took in a month and shares it among the good litres that came out.',
      '',
      'This is **process costing**. It suits work where identical units flow through one or more stages, as in sugar, oil, paint, cement or paper. Each process has its own account, with columns for units and for money. What goes in is debited; what comes out is credited.',
      '',
      'Two things make it interesting. Some material is always lost on the way. And when the month ends, some of it is still in the tank.',
    ].join('\n'),
  },
  {
    type: 'steps',
    title: 'Losses and gains in five steps',
    steps: [
      { title: 'Units of normal loss', md: 'Take the stated percentage of what enters the process. This loss is expected and carries no cost.' },
      { title: 'Cost of a good unit', md: 'From the total cost take what the normal loss sells for. Divide by the **expected** output: units put in less normal loss.' },
      { title: 'Abnormal units', md: 'Compare the actual output with the expected output. Less has come out: abnormal loss. More has come out: abnormal gain.' },
      { title: 'Value everything at the same rate', md: 'Good output, abnormal loss and abnormal gain all take the cost of a good unit. Loss is credited to the process; gain is debited.' },
      { title: 'Clear the abnormal account', md: 'Take off the scrap money: received for an abnormal loss, given up for an abnormal gain. The balance goes to the Costing Profit and Loss Account.' },
    ],
  },
  {
    type: 'example',
    title: 'Worked example: Malhar Cleaners in June 2026',
    md: [
      `The process took ${n(LOSS.input)} litres at ${r(LOSS.price)} a litre, wages of ${r(LOSS.wages)} and overheads of ${r(LOSS.overheads)}: ${r(cost)} in all. Normal loss is ${LOSS.pct}% of input, and lost liquid sells at ${r(LOSS.scrap)} a litre. Good output was ${n(LOSS.output)} litres.`,
      '',
      `Normal loss is ${n(normal)} litres and sells for ${r(LOSS_RESULT.normalScrap)}. A good litre costs (${r(cost)} − ${r(LOSS_RESULT.normalScrap)}) ÷ ${n(LOSS_RESULT.expectedOutput)} = **${r(LOSS_RESULT.unitCost)}**. Output is ${n(LOSS_RESULT.abnormalLoss)} litres short of what was expected, so there is an abnormal loss.`,
      '',
      `The abnormal loss stands at ${r(LOSS_RESULT.abnormalValue)}. Its scrap brings ${r(LOSS_RESULT.abnormalLoss * LOSS.scrap)}, so ${r(LOSS_RESULT.abnormalNet)} is written off.`,
      `Had ${n(LOSS.better)} litres come out, the rate would still be ${r(GAIN_RESULT.unitCost)}. The gain of ${n(GAIN_RESULT.abnormalGain)} litres would be debited at ${r(GAIN_RESULT.abnormalValue)}, and after ${r(GAIN_RESULT.abnormalGain * LOSS.scrap)} of scrap sales given up, ${r(GAIN_RESULT.abnormalNet)} would be the real gain.`,
    ].join('\n'),
    table: {
      caption: 'Process Account, June 2026',
      head: ['Dr. Particulars', 'Litres', '₹', 'Cr. Particulars', 'Litres', '₹'],
      rows: [
        ['To Material', n(LOSS.input), n(LOSS.input * LOSS.price), 'By Normal Loss', n(normal), n(LOSS_RESULT.normalScrap)],
        ['To Wages', '—', n(LOSS.wages), 'By Abnormal Loss', n(LOSS_RESULT.abnormalLoss), n(LOSS_RESULT.abnormalValue)],
        ['To Overheads', '—', n(LOSS.overheads), 'By Finished Stock', n(LOSS.output), n(LOSS_RESULT.outputValue)],
        ['Total', n(LOSS.input), n(cost), 'Total', n(LOSS.input), n(LOSS_RESULT.normalScrap + LOSS_RESULT.abnormalValue + LOSS_RESULT.outputValue)],
      ],
    },
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'why',
    md: [
      '**Why treat the two losses differently?**',
      'Good cleaner cannot be made without some loss, so the normal loss is a cost of the good litres. An abnormal loss comes from a leak, a breakdown or a mistake. If it were pushed into the cost of the good litres, a careless month would make the product look dearer, and nobody would ask why. Kept apart, it shows what the mistake cost.',
    ].join('\n'),
  },
  {
    type: 'example',
    title: 'Worked example: some of it is still in the tank',
    md: [
      `Next month ${n(PART.introduced)} litres were started with none left over from before, ${n(PART.completed)} were finished and ${n(PART.closing)} were still in the tank. Nothing was lost. The tank had all its material but only half its labour and overheads. Material cost ${r(PART.material)}; labour and overheads cost ${r(PART.conversion)}.`,
      '',
      `Half of the work on ${n(PART.closing)} litres would have finished ${n(PART_UNITS.closing.equivalent.conversion)} litres. These are **equivalent units**. Every element is divided by its own.`,
      '',
      `Finished litres: ${n(PART.completed)} × ${r(PART_VALUE.unitCost)} = ${r(PART_VALUE.completed)}. In the tank: ${n(PART.closing)} × ${r(PART_VALUE.rates.material)} + ${n(PART_UNITS.closing.equivalent.conversion)} × ${r(PART_VALUE.rates.conversion)} = ${r(PART_VALUE.closing)}. Together they make up the ${r(PART.material + PART.conversion)} spent.`,
    ].join('\n'),
    table: {
      head: ['Statement', 'Material', 'Labour and overheads'],
      rows: [
        [`Finished, ${n(PART.completed)} litres`, n(PART.completed), n(PART.completed)],
        [`In the tank, ${n(PART.closing)} litres`, n(PART.closing), n(PART_UNITS.closing.equivalent.conversion)],
        ['Equivalent units', n(PART_UNITS.total.material), n(PART_UNITS.total.conversion)],
        ['Cost', r(PART.material), r(PART.conversion)],
        ['Rate per equivalent unit', r(PART_VALUE.rates.material), r(PART_VALUE.rates.conversion)],
      ],
    },
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'table',
    table: {
      caption: 'When there is opening work in progress',
      head: ['Question', 'FIFO', 'Weighted average'],
      rows: [
        ['Opening units count for', 'The work left to do on them', 'One full unit each, among the finished units'],
        ['Cost brought forward', 'Added whole to the finished units', 'Added to this month’s cost, element by element'],
        ['The rate shows', 'The cost of this month’s work alone', 'An average of old and new cost'],
        ['Example: 500 open at 40%, 3,100 finished, 400 left at 50%', '300 + 2,600 + 200 = 3,100', '3,100 + 200 = 3,300'],
      ],
    },
  },
  {
    type: 'why',
    md: [
      '**Why does a normal loss get no equivalent units?**',
      'Equivalent units share out the cost, and a normal loss carries none. The good units bear it. What it sells for is taken off the cost of material before the rate is found, unless the question says otherwise.',
      'An **abnormal loss** is counted like closing stock: for each element, only as far as the work had gone when the units were lost. An **abnormal gain** is taken off in full, because the units gained are finished ones.',
      'Under FIFO the finished units then have three parts: the cost brought forward with the opening units, the cost of finishing those units, and the units both started and finished this month at the full rate.',
    ].join('\n'),
  },
  {
    type: 'text',
    md: [
      '**When processes charge one another a profit**',
      'Output usually moves on at cost. Some firms add a profit, to compare each process with the market. Then a stock in a later process holds profit that no customer has paid for.',
      '',
      `Suppose Process I has a cost of ${r(80000)} and charges ${r(100000)}. If ${r(20000)} of these goods are still with Process II at the month end, one fifth of that, ${r(4000)}, is **unrealised profit**. It is taken out of the stock, and out of the profit, until the goods are sold outside.`,
      '',
      'Stock inside a process is often valued at **prime cost**: goods received, material and wages, before that process adds its overheads. The question will say so. Finished stock is valued at the price charged by the last process, so it can hold the profit of every process before it.',
      '',
      '**What this topic leaves out**',
      'Every process here makes one product. When one process yields joint products or a by-product, the cost up to the point where they separate has to be shared out. That is a subject of its own, taught in the next topic, Joint products and by-products.',
    ].join('\n'),
  },
];

// ---------------------------------------------------------------- cards

const card = cardMaker(T);

const cards = [
  card('c1', 'When does process costing suit?', 'When identical units are made in a continuous flow through one or more processes, so that no unit or order can be told apart.', 'Sugar, oil refining, paint, cement, paper.', 'Using it for work made to each buyer’s order, which needs job costing.'),
  card('c1', 'The two sides of a process account', 'Debit: units and costs put in, and any abnormal gain. Credit: normal loss at scrap value, abnormal loss and good output at the cost of a good unit.', 'Units and money must both agree on the two sides.', 'Leaving out the units column, which is the quickest check of the losses.'),
  card('c2', 'Normal loss', 'The loss expected from the nature of the process. It carries no cost; its scrap value is credited to the process.', '10% of 4,000 litres boils away in every batch: 400 litres of normal loss.', 'Giving it a share of the cost.'),
  card('c2', 'Cost of a good unit in a process with losses', '(Total cost − scrap value of normal loss) ÷ (units put in − units of normal loss).', `(${r(296000)} − ${r(8000)}) ÷ 3,600 = ${r(80)}.`, 'Dividing by the actual output.'),
  card('c3', 'Abnormal loss: units and value', 'Units: actual loss − normal loss. Value: those units at the cost of a good unit, credited to the process account.', `Loss 500, normal 400: 100 units × ${r(80)} = ${r(8000)}.`, 'Valuing it at scrap price in the process account.'),
  card('c3', 'How is the Abnormal Loss Account closed?', 'Debit it with the value from the process. Credit it with the scrap money of those units. The balance goes to the Costing Profit and Loss Account.', `${r(8000)} less scrap ${r(2000)}: ${r(6000)} written off.`, 'Crediting the scrap of abnormal units to the process account.'),
  card('c4', 'Abnormal gain', 'Good units above the expected output, because less was lost than normal. Debited to the process at the cost of a good unit.', `Expected 3,600, actual 3,650: gain of 50 × ${r(80)} = ${r(4000)}.`, 'Crediting it to the process because it is a gain.'),
  card('c4', 'How is the Abnormal Gain Account closed?', 'Credit it with the value from the process. Debit it with the scrap sales given up. The balance goes to the Costing Profit and Loss Account.', `${r(4000)} less 50 × ${r(20)} = ${r(3000)}.`, 'Forgetting that fewer lost units mean less scrap to sell.'),
  card('c5', 'Moving from one process to the next', 'The good output and its whole cost are debited to the next process. Each normal loss is a percentage of what enters that process.', '1,000 units losing 10% and then 20%: 900, then 720.', 'Adding the two percentages and taking 30% of the first input.'),
  card('c5', 'Finding the input for a wanted output', 'Start with the last process. Divide its output by the share it passes on, and repeat for each earlier process.', '720 ÷ 80% = 900; 900 ÷ 90% = 1,000.', 'Adding the loss percentage to the output.'),
  card('c6', 'Equivalent units', 'Work on part-finished units, expressed as whole finished units. Each element of cost has its own figure.', '600 units with half the labour done are 300 equivalent units of labour.', 'Using one percentage for all elements.'),
  card('c6', 'Losses and gains in equivalent units', 'Normal loss: nil, and its scrap value is taken off material cost. Abnormal loss: to the stage it had reached. Abnormal gain: deducted at 100%.', '50 abnormal units with 60% of the labour done: 50 for material, 30 for labour.', 'Counting the normal loss, which makes the rate too low.'),
  card('c6', 'The three statements', 'Statement of equivalent production, statement of cost per equivalent unit, and statement of evaluation (output, losses and closing stock).', 'The values in the last one add up to the total cost charged.', 'Skipping the check that the values add up to the cost.'),
  card('c7', 'FIFO in equivalent units', 'Counts only this period’s work: finishing the opening units, units started and finished, and work on closing units.', '500 open at 40%, 3,100 finished, 400 left at 50%: 300 + 2,600 + 200 = 3,100.', 'Counting the opening units for the work already done on them.'),
  card('c7', 'Weighted average in equivalent units', 'Every finished unit counts in full, plus the work on closing units. Opening cost is added to the period’s cost, element by element.', '3,100 finished, 400 left at 50%: 3,300.', 'Leaving the opening cost out of the rate.'),
  card('c8', 'Unrealised profit in process stocks', 'Profit added by an earlier process to goods that have not been sold outside. Stock × profit in the pool ÷ total of the pool.', `Goods at cost plus 25%: a stock of ${r(20000)} holds ${r(20000)} × 25 ÷ 125 = ${r(4000)}.`, 'Taking 25% of the stock value.'),
];

// ---------------------------------------------------------------- hand-written questions

const written: WrittenQuestion[] = [
  {
    conceptId: 'c1',
    difficulty: 'easy',
    text: 'A plant turns limestone into cement day and night. Its accountant says the cost of one particular bag cannot be traced. Why is that no problem for costing?',
    hints: ['Is one bag different from another?'],
    working: 'All bags are alike and come from the same flow, so an average for the period is a fair cost for each.',
    explanation: 'With identical units, the cost of the process shared equally is a fair cost for each bag.',
    choices: [
      ['Each bag is costed when a customer orders it', 'Applied job costing.', 'Cement is not made to each order.', 'key'],
      'All bags are alike, so an average cost is a fair one',
      ['Costs are charged to the year’s profit, not to bags', 'Thought that process costs are not charged to units.', 'The cost of the process is shared among its units.'],
      ['Only material is charged to bags in such a plant', 'Left out labour and overheads.', 'All the costs of the process are shared among the units.'],
    ],
  },
  {
    conceptId: 'c2',
    difficulty: 'medium',
    text: 'A process takes in 1,000 units a month, with a normal loss of 10%. The scrap price of a lost unit falls from ₹ 15 to ₹ 6. Other costs stay the same. What happens to the cost of a good unit?',
    conventions: ['There is no work in progress.'],
    hints: ['How much less is credited to the process?', 'How many good units share the change?'],
    working: 'Scrap value falls by 100 × ₹ 9 = ₹ 900. Shared by 900 good units, that is ₹ 1 each.',
    explanation: 'The process is credited with ₹ 900 less, so each of the 900 good units bears ₹ 1 more.',
    choices: [
      ['It rises by ₹ 9', 'Took the whole fall in the scrap price.', 'Only 100 lost units are affected, and 900 good units share the change.', 'key'],
      ['It rises by ₹ 0.90', 'Shared the change among the units put in.', 'Lost units bear no cost, so 900 units share it.'],
      ['It stays the same', 'Thought scrap has no effect on the cost of good units.', 'The scrap value of the normal loss is taken off the cost.'],
      'It rises by ₹ 1',
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'complex',
    text: 'A process shows an abnormal gain of 50 units. A good unit costs ₹ 60, and lost units sell at ₹ 12 each. Which entry records the scrap sales given up because of the gain?',
    hints: ['Which account was credited with scrap that was never there?', 'The gain itself is smaller by this amount.'],
    working: 'Scrap given up: 50 × ₹ 12 = ₹ 600. The Normal Loss Account was charged for the full normal loss, so it is credited, and the Abnormal Gain Account is debited.',
    explanation: 'Debit Abnormal Gain Account and credit Normal Loss Account with ₹ 600. The real gain is ₹ 3,000 − ₹ 600 = ₹ 2,400.',
    choices: [
      ['Debit Normal Loss, credit Abnormal Gain: ₹ 600', 'Turned the entry round.', 'The scrap given up makes the gain smaller, so the gain account is debited.', 'key'],
      ['Debit Abnormal Gain, credit Process: ₹ 3,000', 'Reversed the entry for the gain itself.', 'The gain is debited to the process; the scrap given up is a separate, smaller entry.'],
      'Debit Abnormal Gain, credit Normal Loss: ₹ 600',
      ['Debit Process, credit Normal Loss: ₹ 600', 'Charged the scrap given up to the process.', 'The process keeps the full scrap value of the normal loss.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'medium',
    text: 'A second material is added when units are 60% complete. In a month 2,000 units were finished, and 400 units were left, each 50% complete. There was no opening stock and no loss. What are the equivalent units of the second material?',
    hints: ['Have the 400 units reached the point at which it is added?'],
    working: 'The closing units are at 50% and have not received the material, so they count for nil. Finished units: 2,000.',
    explanation: '2,000. A material counts only in units that have passed the point where it is added.',
    choices: [
      ['2,200', 'Used the stage of completion of the closing units.', 'That fits labour, which is spread over the process. This material goes in all at once, later.', 'key'],
      ['2,400', 'Treated the material as complete in all units.', 'The closing units have not reached the 60% point.'],
      '2,000',
      ['2,240', 'Counted the closing units at 60%.', '60% is the point at which the material is added, not the share of it already added.'],
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'medium',
    text: 'Material prices and wages rose sharply this month. The process had opening work in progress from last month. How does the value of closing stock under FIFO compare with its value under the weighted average method?',
    conventions: ['The work done per unit did not change.'],
    hints: ['Whose prices are in the rates of each method?'],
    working: 'FIFO values closing stock at this month’s higher rates. The average method mixes in last month’s lower costs.',
    explanation: 'It is higher under FIFO, because the average rate is pulled down by last month’s cheaper work.',
    choices: [
      'It is higher under FIFO',
      ['It is lower under FIFO', 'Thought that FIFO leaves the old costs in the closing stock.', 'The old units are taken to be finished first, so closing stock is at this month’s rates.', 'key'],
      ['It is the same under both', 'Thought the method affects only the finished units.', 'The rates differ whenever there is opening stock and costs have changed.'],
      ['It depends on the selling price', 'Brought in the selling price.', 'Work in progress is valued here at cost.'],
    ],
  },
  {
    conceptId: 'c8',
    difficulty: 'complex',
    text: 'Process I spends ₹ 90,000 and passes its whole output to Process II at a profit of 20% on the transfer price. At the month end Process II still has goods at ₹ 22,500 of this price, with no work done on them. How much profit is unrealised?',
    hints: ['The profit is a percentage of the price, not of cost.'],
    working: 'Each ₹ 100 of transfer price holds ₹ 20 of profit. ₹ 22,500 × 20% = ₹ 4,500.',
    explanation: 'The stock holds ₹ 4,500 of profit, and its cost to the business is ₹ 18,000.',
    choices: [
      ['₹ 3,750', 'Treated the 20% as profit on cost.', 'On cost it would be 20 parts in 120. Here it is 20 in 100.', 'key'],
      ['₹ 18,000', 'Gave the cost of the stock.', 'That is what the goods cost the business; the profit is the rest.'],
      ['₹ 22,500', 'Took the profit on everything passed on.', 'The transfer price is ₹ 1,12,500, and its whole profit is ₹ 22,500. Only the stock held counts.'],
      '₹ 4,500',
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

// ---------------------------------------------------------------- ladder

const ladder = [
  lessonLevel(T, 1, 'Lesson: what is lost and what is left in the tank'),
  cardsLevel(T, 2, 'Cards: losses, gains and equivalent units'),
  questionLevel(T, 3, 'recognition', 'Know the terms', 10, 0.8, {
    templateIds: ['C10.true-process-costing', 'C10.kind-of-loss', 'C10.abnormal-loss-or-gain-units', 'C10.true-equivalent-units', 'C10.tf-losses'],
    handwrittenIds: hwIds(T, 1),
  }),
  questionLevel(T, 4, 'practice', 'First figures', 10, 0.7, { kinds: ['mcq'], difficulty: ['easy'] }),
  questionLevel(T, 5, 'guided', 'Losses and gains, step by step', 8, 0.7, {
    templateIds: ['C10.unit-cost-with-scrap', 'C10.abnormal-loss-value', 'C10.abnormal-gain-value', 'C10.scrap-money-with-gain', 'C10.place-in-process-account', 'C10.true-normal-loss'],
    handwrittenIds: hwIds(T, 2),
  }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Equivalent units by both methods', 10, 0.7, {
    templateIds: ['C10.equivalent-units-no-opening', 'C10.fifo-equivalent-units', 'C10.average-equivalent-units', 'C10.fifo-or-average', 'C10.tf-fifo-and-average'],
    handwrittenIds: hwIds(T, 4, 5),
  }),
  questionLevel(T, 7, 'medium', 'From process to process', 10, 0.7, {
    templateIds: ['C10.output-after-two-processes', 'C10.unit-cost-second-process', 'C10.unrealised-profit-in-stock', 'C10.true-inter-process-profit', 'C10.transfer-price'],
  }),
  questionLevel(T, 8, 'complex', 'Harder questions', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 3, 6) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 150 }),
];

const glossary = [
  { term: 'Process costing', definition: 'Finding the cost of each process for a period and sharing it among the identical units that pass through.' },
  { term: 'Process account', definition: 'The ledger account of one process, with units and money on each side.' },
  { term: 'Normal loss', definition: 'Loss that is expected because of the nature of the process.' },
  { term: 'Abnormal loss', definition: 'Loss beyond the normal loss, from causes that could be avoided or were not expected.' },
  { term: 'Abnormal gain', definition: 'Good units above the expected output, because less was lost than normal.' },
  { term: 'Scrap value', definition: 'What lost material or units can be sold for.' },
  { term: 'Expected output', definition: 'Units put in less the normal loss.' },
  { term: 'Work in progress', definition: 'Units on which work has begun but is not finished at the end of the period.' },
  { term: 'Equivalent units', definition: 'The number of whole finished units that the work done on part-finished units stands for.' },
  { term: 'Conversion cost', definition: 'Labour and overheads: the cost of turning material into a product.' },
  { term: 'FIFO method', definition: 'Units begun first are taken to be finished first, so this period’s work and cost stand apart from last period’s.' },
  { term: 'Weighted average method', definition: 'Cost brought forward is mixed with the period’s cost, and all finished units take one rate.' },
  { term: 'Inter-process profit', definition: 'Profit a process adds when it charges its output to the next process.' },
  { term: 'Unrealised profit', definition: 'Inter-process profit inside goods that have not yet been sold outside the business.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P08',
    unitId: 'P08-M5',
    unitTitle: 'Methods of costing',
    title: 'Process costing: losses, gains and equivalent units',
    summary:
      'When process costing suits and how a process account is laid out; normal loss, abnormal loss and abnormal gain with their scrap value; goods passing through several processes; equivalent units and the valuation of work in progress by FIFO and weighted average; and the profit held in stocks when processes charge one another more than cost. Joint products and by-products are not covered here.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
