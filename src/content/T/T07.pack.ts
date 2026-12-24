/**
 * T07 Economic batch quantity: the topic pack. Two costs that pull apart, the plain formula, batches that come in
 * day by day, the rhythm of the runs, cheaper set-ups, and the limits that the formula does not know.
 */
import { bestRun, runPlan } from '@/engine/operations/runs';
import { formatRupees } from '@/engine/math/money';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';
import { lineChart } from './T02.drawing';

const T = 'T07';

const concepts: Concept[] = [
  { id: 'c1', title: 'Two costs that pull apart', oneLiner: 'Large batches save set-ups, small batches save stock.', links: ['c2', 'c6'] },
  { id: 'c2', title: 'The plain formula', oneLiner: 'The root of 2 × demand × set-up cost ÷ holding cost.', links: ['c1', 'c3'] },
  { id: 'c3', title: 'Batches that come in day by day', oneLiner: 'What is sold during the run never reaches the store.', links: ['c2', 'c5'] },
  { id: 'c4', title: 'The rhythm of the runs', oneLiner: 'How long a batch takes, how long it lasts, and when the machine is free.', links: ['c3', 'c5'] },
  { id: 'c5', title: 'Highest stock and the next start', oneLiner: 'Stock climbs during the run and falls after it.', links: ['c3', 'c4'] },
  { id: 'c6', title: 'When the figures change', oneLiner: 'The batch moves with the square root, and cheap set-ups make it small.', links: ['c1', 'c7'] },
  { id: 'c7', title: 'Limits in practice', oneLiner: 'Shelf life, room, machine hours and rebates may overrule the formula.', links: ['c2', 'c6'] },
];

// ---------------------------------------------------------------- worked figures: a maker of enamel mugs

const n = (x: number) => x.toLocaleString('en-IN');
const rs = (x: number) => formatRupees(x);

export const PLAIN = { use: 90, days: 300, setUp: 2400, hold: 10 };
export const MACHINE = { ...PLAIN, make: 250 };
export const YEAR = PLAIN.use * PLAIN.days;
export const FIRST = bestRun(PLAIN);
export const SIZES = [1800, 3600, 7200];
export const COSTS = SIZES.map((s) => runPlan(PLAIN, s));
export const SECOND = bestRun(MACHINE);
export const RHYTHM = runPlan(MACHINE, SECOND);
export const OLD_SIZE = runPlan(MACHINE, FIRST);
export const CLAMP = 600;
export const THIRD = bestRun({ ...MACHINE, setUp: CLAMP });
export const CHEAP = runPlan({ ...MACHINE, setUp: CLAMP }, THIRD);

const range = (from: number, to: number, by: number) => Array.from({ length: Math.floor((to - from) / by) + 1 }, (_, i) => from + i * by);
const xs = range(1200, 8000, 200);
const k = 1000;
const costs = lineChart({
  x: { from: 0, to: 8000, ticks: [[0, '0'], [1800, '1,800'], [3600, '3,600'], [7200, '7,200']], title: 'Mugs in a batch' },
  y: { from: 0, to: 60, ticks: [[0, '0'], [20, '20'], [40, '40'], [60, '60']], title: 'Cost of a year (₹ thousand)' },
  curves: [
    { points: xs.map((s) => [s, runPlan(PLAIN, s).total / k]), thick: true, name: { text: 'both together', at: [2300, 45] } },
    { points: xs.map((s) => [s, runPlan(PLAIN, s).setUp / k]), name: { text: 'set-ups', at: [6500, 13] } },
    { points: [[0, 0], [8000, 40]], dashed: true, name: { text: 'stock', at: [6500, 27] } },
  ],
  dots: [[FIRST, COSTS[1]!.total / k]],
});
const teeth = lineChart({
  x: { from: 0, to: 100, ticks: [[0, '0'], [18, '18'], [50, '50'], [68, '68'], [100, '100']], title: 'Working day' },
  y: { from: 0, to: 3600, ticks: [[0, '0'], [1000, '1,000'], [2000, '2,000'], [3000, '3,000']], title: 'Mugs in the store' },
  curves: [
    { points: [[0, 0], [RHYTHM.making, RHYTHM.highest], [RHYTHM.cycle, 0], [RHYTHM.cycle + RHYTHM.making, RHYTHM.highest], [2 * RHYTHM.cycle, 0]], thick: true, name: { text: 'run', at: [1, 2300] } },
    { points: [[0, 0], [0, 0]], name: { text: 'machine free', at: [31, 2100] } },
  ],
});

const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c1',
    difficulty: 'medium',
    text: `In the table, batches of 1,800 and of 7,200 mugs cost the same. A buyer suggests 4,500, half-way between them. Is this the cheapest size?`,
    hints: ['Look at the size in the table where the two costs are equal.'],
    working: `At 4,500: 6 × ${rs(2400)} + 2,250 × ${rs(10)} = ${rs(36_900)}. At ${n(FIRST)}: ${rs(36_000)}.`,
    explanation: `No. The cheapest size is ${n(FIRST)}: twice the one and half the other. But 4,500 costs only ${rs(900)} more, as the curve is flat near its lowest point.`,
    choices: [
      ['Yes, as the lowest point lies in the middle', 'Took the curve for one with two equal sides.', 'On the left, it is much steeper.', 'key'],
      `No, but it costs only ${rs(900)} a year more`,
      ['No, it costs far more than either of them', 'Expected the cost to rise between two equal points.', 'The curve dips between them.'],
      ['Yes, as set-ups and stock then cost the same', 'Did not check the two costs.', `Set-ups cost ${rs(14_400)} there, and stock ${rs(22_500)}.`],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'medium',
    text: 'The store of the mug maker has room for 3,000 mugs. Can the firm work with batches of 4,500 on the machine that makes 250 a day?',
    hints: ['How many mugs are in the store when the run ends?'],
    working: 'Highest stock: (250 − 90) × 18 = 2,880.',
    explanation: 'Yes. During the 18 days of the run, 1,620 mugs are sold. Only 2,880 have to find room.',
    choices: [
      ['No, as 4,500 mugs do not fit into the store', 'Took the batch for the stock.', 'A part of the batch is sold while the rest is being made.', 'key'],
      ['Yes, as the average stock is only 1,440', 'Reached the right word for a wrong reason.', 'The room has to do for the highest stock, not for the average.'],
      'Yes, as the stock never goes beyond 2,880',
      ['Only if two runs follow each other', 'Made it worse.', 'Then 5,760 mugs would have to be stored.'],
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**Why not make one unit at a time?**',
      'You fry pakoras for guests. Heating the oil takes ten minutes, whether you fry five or fifty. So you do not heat it for each pakora. But if you fry five hundred, most of them get cold and soft. Somewhere in between lies a good number.',
      '',
      'A works that makes several goods on one machine has the same choice.',
      '- **Set-up cost** comes once for each batch: changing tools, cleaning, trial pieces, output lost while the machine stands still.',
      '- **Holding cost** comes for each unit in stock: interest on the money tied up, space, insurance, spoilage.',
      '',
      'Large batches save set-ups. Small batches save stock. The **economic batch quantity** (EBQ) is the size at which both together cost least.',
      '',
      '**The plain formula**',
      '**EBQ = √(2 × demand of a year × cost of a set-up ÷ cost of holding a unit for a year)**',
      '',
      'It supposes even demand and a batch that comes into the store all at once. It is the sister of the economic order quantity: the set-up takes the place of the order. Other books call it economic lot size, economic production quantity or economic run length.',
    ].join('\n'),
  },
  {
    type: 'example',
    title: 'Worked example: three sizes for a maker of enamel mugs',
    md: [
      `A firm sells ${PLAIN.use} mugs on each of ${PLAIN.days} working days, so **${n(YEAR)}** a year. A set-up costs ${rs(PLAIN.setUp)}. Holding a mug costs ${rs(PLAIN.hold)} a year. At first, take it that a batch comes in all at once.`,
      '',
      `EBQ = √(2 × ${n(YEAR)} × ${n(PLAIN.setUp)} ÷ ${PLAIN.hold}) = √${n(FIRST * FIRST)} = **${n(FIRST)} mugs**.`,
      '',
      `The table shows it. On average, half a batch is in stock. At ${n(FIRST)} mugs, both costs are **equal**. Half and twice this size cost a quarter more.`,
    ].join('\n'),
    table: {
      head: ['Batch', 'Runs a year', 'Set-ups', 'Stock', 'Together'],
      rows: SIZES.map((s, i) => [n(s), String(COSTS[i]!.runs), rs(COSTS[i]!.setUp), rs(COSTS[i]!.hold), rs(COSTS[i]!.total)]),
    },
  },
  {
    type: 'diagram',
    svg: costs,
    alt: `Cost of a year against the size of the batch. The curve of set-ups falls, the line of stock rises. Together they form a bowl with its lowest point at ${n(FIRST)} mugs, just above the point where the two lines cross. The bowl is steep on the left and flat on the right.`,
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'steps',
    title: 'The mugs come in day by day',
    steps: [
      { title: 'What stays in the store', md: `The machine makes ${MACHINE.make} mugs a day. In the same time, ${MACHINE.use} are sold. So only 1 − ${MACHINE.use} ÷ ${MACHINE.make} = **0.64** of the output goes into stock.` },
      { title: 'The new formula', md: `Holding cost is multiplied by this share: √(2 × ${n(YEAR)} × ${n(PLAIN.setUp)} ÷ (${PLAIN.hold} × 0.64)) = **${n(SECOND)} mugs**. Less stock from the same batch means that larger batches pay.` },
      { title: 'The rhythm', md: `Making a batch takes ${n(SECOND)} ÷ ${MACHINE.make} = **${RHYTHM.making} days**. It lasts for ${n(SECOND)} ÷ ${MACHINE.use} = **${RHYTHM.cycle} days**. For ${RHYTHM.free} days, the machine is free for other goods.` },
      { title: 'The highest stock', md: `(${MACHINE.make} − ${MACHINE.use}) × ${RHYTHM.making} = **${n(RHYTHM.highest)} mugs**. The average is half of it, ${n(RHYTHM.highest / 2)}.` },
      { title: 'The cost', md: `${RHYTHM.runs} set-ups cost ${rs(RHYTHM.setUp)}, and stock ${n(RHYTHM.highest / 2)} × ${rs(PLAIN.hold)} = ${rs(RHYTHM.hold)}. Together **${rs(RHYTHM.total)}**. Batches of ${n(FIRST)} would cost ${rs(OLD_SIZE.total)} on this machine.` },
    ],
  },
  {
    type: 'diagram',
    svg: teeth,
    alt: `Mugs in the store over 100 working days. From day 0 to day ${RHYTHM.making} the stock climbs to ${n(RHYTHM.highest)}. Then it falls evenly to nil on day ${RHYTHM.cycle}, when the next run begins. The second tooth looks the same.`,
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'text',
    md: [
      '**When the figures change**',
      `All figures stand under a square root. Four times the demand only doubles the batch. If a new clamp cuts the set-up cost from ${rs(PLAIN.setUp)} to ${rs(CLAMP)}, a quarter, the batch falls to a half: ${n(THIRD)} mugs. The yearly cost falls to a half as well, from ${rs(RHYTHM.total)} to ${rs(CHEAP.total)}. This is why many firms work hard on short set-ups.`,
      '',
      '**What the formula does not know**',
      '- **Shelf life:** a batch must be sold before it spoils.',
      '- **Room and money:** the highest stock must fit into the store and the budget. Below the EBQ, cost falls as the batch grows. So the largest batch allowed is the best.',
      '- **Machine hours:** each product has its own EBQ, but all share one machine. Add up the hours for making and for set-ups.',
      '- **Rebates on material:** if large lots are cheaper to buy, compare the totals with the material in them.',
      '- **Whole runs:** if the EBQ gives 5.4 runs a year, compare 5 and 6 by cost.',
      '- **Uneven demand:** plan week by week instead.',
      '',
      'Small batches have a value of their own: faults show up sooner, and each customer waits for a shorter time.',
    ].join('\n'),
  },
  {
    type: 'why',
    md: [
      '**Why is the best size found where the two costs are equal?**',
      'Set-up cost is halved when the batch is doubled, and holding cost is doubled. Suppose that set-ups cost 100 and stock 60. Make the batch a little larger, by 1%. Set-ups fall by about 1, stock rises by about 0.6. It pays. Go on until both are equal. Then a further step saves just as much on one side as it costs on the other, and it is time to stop.',
    ].join('\n'),
  },
];

// ---------------------------------------------------------------- cards

const card = cardMaker(T);
const cards = [
  card('c1', 'Economic batch quantity (EBQ)', 'The number of units in a production run at which set-ups and stock together cost least in a year.', '3,600 mugs in each batch.', 'Taking the size at which set-ups alone cost least.'),
  card('c1', 'Set-up cost', 'What it costs to get the machine ready for a batch, whatever its size: fitters, trial pieces, lost output.', '₹ 2,400 for each batch of mugs.', 'Counting the fixed salary of a fitter who is paid anyway.'),
  card('c1', 'Holding cost', 'What a unit in stock costs for a year: interest, space, insurance, spoilage.', '₹ 10 a mug a year.', 'Charging rent for a hall that costs the same when it is empty.'),
  card('c2', 'Formula for the EBQ, batch in at once', '√(2 × yearly demand × cost of a set-up ÷ yearly holding cost of a unit).', '√(2 × 27,000 × 2,400 ÷ 10) = 3,600.', 'Demand of a month with holding cost of a year.'),
  card('c2', 'Test for the right batch size', 'Set-up cost of the year = holding cost of the year.', '₹ 18,000 and ₹ 18,000.', 'Comparing one set-up with a year of holding.'),
  card('c2', 'Set-up cost at which a given batch is the best one', 'Batch² × holding cost ÷ (2 × demand).', '3,600² × 10 ÷ 54,000 = ₹ 2,400.', 'Forgetting that half a batch is in stock on average.'),
  card('c3', 'Share of the output that goes into stock', '1 − demand of a day ÷ output of a day.', '1 − 90 ÷ 250 = 0.64.', 'Using demand ÷ output itself.'),
  card('c3', 'EBQ when goods come in day by day', '√(2 × demand × set-up cost ÷ (holding cost × (1 − demand ÷ output of a day))).', '√(2 × 27,000 × 2,400 ÷ (10 × 0.64)) = 4,500.', 'Expecting a smaller batch than with the plain formula.'),
  card('c4', 'Days that a run takes', 'Batch ÷ output of a day.', '4,500 ÷ 250 = 18 days.', 'Dividing by the demand.'),
  card('c4', 'Days from one start to the next', 'Batch ÷ demand of a day.', '4,500 ÷ 90 = 50 days.', 'Using 365 days when demand is given for working days.'),
  card('c4', 'Days without a run', 'Days that the batch lasts − days of making it.', '50 − 18 = 32 days for other goods.', 'Adding the two.'),
  card('c5', 'Highest stock of a run', '(Output of a day − demand of a day) × days of the run.', '(250 − 90) × 18 = 2,880.', 'Taking the full batch of 4,500.'),
  card('c5', 'When to start getting ready', 'When the stock has fallen to demand of a day × days of preparation, plus safety stock.', '90 × 2 + 100 = 280.', 'Waiting until the store is empty.'),
  card('c6', 'Set-up cost falls to a quarter', 'The batch and the least yearly cost both fall to a half.', '₹ 2,400 to ₹ 600: 4,500 to 2,250 mugs.', 'Cutting the batch to a quarter.'),
  card('c6', 'Cost of a batch that is twice or half the best size', 'A quarter more than the least cost.', '₹ 45,000 instead of ₹ 36,000.', 'Expecting twice the cost.'),
  card('c7', 'The EBQ is larger than the limit of store or shelf life', 'Take the largest batch that the limit allows.', 'EBQ 3,600, room for 3,000: 3,000.', 'Going half-way between the two.'),
  card('c7', 'Several products on one machine', 'Add hours for making and hours for set-ups. If they do not fit, batches must grow or set-ups get shorter.', '1,021 + 332 hours against 1,200.', 'Working out each batch by itself and stopping there.'),
];

// ---------------------------------------------------------------- hand-written questions

const written: WrittenQuestion[] = [
  {
    conceptId: 'c1',
    difficulty: 'easy',
    text: 'A printer of wedding cards makes larger batches than last year. Demand is the same. What happens to the costs of the year?',
    hints: ['How often is the press set up? How long do cards wait?'],
    working: 'Fewer batches: less for set-ups. Larger batches: more stock.',
    explanation: 'Set-ups cost less and stock costs more. Whether this is good depends on which side of the EBQ the firm was before.',
    choices: [
      ['Both costs fall, as larger batches are cheaper', 'Looked at the set-ups only.', 'Cards wait longer in the store.', 'key'],
      ['Both costs rise, as more cards are printed', 'Mixed up batch and yearly output.', 'The same number is printed in fewer batches.'],
      'Set-ups cost less, and stock costs more',
      ['Set-ups cost more, and stock costs less', 'Turned the effect round.', 'This would follow from smaller batches.'],
    ],
  },
  {
    conceptId: 'c3',
    difficulty: 'medium',
    text: 'A machine makes 240 lids a day. Demand is 180 a day. The plain formula gives a batch of 2,000. What is the right batch, if the lids go into the store each evening?',
    hints: ['Which share of the output stays in the store? Take its root.'],
    working: '1 − 180 ÷ 240 = 0.25. √0.25 = 0.5. 2,000 ÷ 0.5 = 4,000.',
    explanation: '4,000 lids. Only a quarter of the output piles up, so stock is cheap, and long runs pay.',
    choices: [
      ['8,000 lids', 'Divided by 0.25 without taking the root.', 'The share stands under the square root.', 'key'],
      '4,000 lids',
      ['1,000 lids', 'Multiplied by 0.5.', 'The share stands below the line, so the batch grows.'],
      ['2,309 lids', 'Used the share of 0.75 that is sold.', 'What counts is the part that is stored.'],
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'medium',
    text: 'One machine makes two goods, P and Q. A batch of P lasts for 40 days and takes 15 days to make. A batch of Q lasts for 40 days and takes 22 days. Each set-up takes one day. Does the plan work?',
    hints: ['What has to fit into 40 days?'],
    working: '15 + 22 + 2 × 1 = 39 days.',
    explanation: 'Yes, with one day to spare in each round of 40 days. If the machine breaks down for two days, a product may run out.',
    choices: [
      ['No, as each product needs its own machine', 'Overlooked the free days between runs.', 'While P is sold from stock, Q can be made.', 'key'],
      ['Yes, with 3 days to spare', 'Forgot the set-ups.', 'Two days are needed for them.'],
      'Yes, with 1 day to spare',
      ['Yes, with 43 days to spare', 'Gave each product 40 days of its own.', 'Both share the same 40 days.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'complex',
    text: 'With the EBQ, set-ups and stock cost ₹ 80,000 a year. A new device costs ₹ 60,000 and cuts the cost of each set-up to a quarter. How soon does it pay for itself, if the batch is adjusted?',
    hints: ['The least cost moves with the square root of the set-up cost.'],
    working: 'New cost: ₹ 80,000 × √¼ = ₹ 40,000. Saving ₹ 40,000 a year. 60,000 ÷ 40,000 = 1.5.',
    explanation: 'After one and a half years. The saving comes in equal parts from set-ups and from stock.',
    choices: [
      ['After one year', 'Cut the whole cost to a quarter: a saving of ₹ 60,000.', 'Only the root of the quarter counts: a half.', 'key'],
      ['After two years', 'Kept the old batch: a saving of three quarters of ₹ 40,000.', 'With a smaller batch, stock gets cheaper too.'],
      ['Never, as stock does not get cheaper', 'Overlooked the smaller batch.', 'Half the batch means half the stock.'],
      'After one and a half years',
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'complex',
    text: 'The EBQ is 1,000 units. Set-ups and stock then cost ₹ 20,000 a year. For lots of 2,000, the supplier of the material gives a rebate of ₹ 0.40 a unit. Holding a unit costs the same as before. Yearly demand is 15,000 units. Should the batch be doubled?',
    hints: ['What do set-ups and stock cost at twice the best size?'],
    working: 'At 2,000: ₹ 10,000 × ½ + ₹ 10,000 × 2 = ₹ 25,000, so ₹ 5,000 more. Rebate: 15,000 × ₹ 0.40 = ₹ 6,000.',
    explanation: 'Yes, it saves ₹ 1,000 a year. The rebate is a third cost that changes with the batch, and the formula alone does not see it.',
    choices: [
      ['No, as the EBQ is the cheapest size', 'Left out the material.', 'The formula compares set-ups and stock only.', 'key'],
      ['No, as set-ups and stock cost ₹ 20,000 more', 'Doubled the whole cost.', 'Stock costs twice as much, set-ups half as much.'],
      ['Yes, it saves ₹ 6,000 a year', 'Forgot the extra cost of the larger batch.', '₹ 5,000 of the rebate is eaten up.'],
      'Yes, it saves ₹ 1,000 a year',
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

// ---------------------------------------------------------------- ladder

const ladder = [
  lessonLevel(T, 1, 'Lesson: how many at a time?'),
  cardsLevel(T, 2, 'Cards: formulas and rhythm'),
  questionLevel(T, 3, 'recognition', 'What moves the batch, and what breaks the formula', 10, 0.8, {
    templateIds: ['T07.what-moves-the-batch', 'T07.which-assumption-fails', 'T07.true-gradual-receipt'],
    handwrittenIds: hwIds(T, 1),
  }),
  questionLevel(T, 4, 'practice', 'One step at a time', 10, 0.7, {
    templateIds: ['T07.batch-from-monthly-figures', 'T07.days-between-runs', 'T07.highest-stock-of-a-run'],
  }),
  questionLevel(T, 5, 'guided', 'Runs, stock and changes', 8, 0.7, {
    templateIds: ['T07.batch-with-gradual-receipt', 'T07.days-the-machine-is-free', 'T07.stock-at-which-to-start', 'T07.batch-after-a-change', 'T07.set-up-cost-behind-a-batch'],
  }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Batches on a machine', 10, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['medium'], handwrittenIds: hwIds(T, 2, 3) }),
  questionLevel(T, 7, 'complex', 'Costs, savings and limits', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 4, 5) }),
  questionLevel(T, 8, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 9, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 180 }),
];

const glossary = [
  { term: 'Batch', definition: 'A number of equal units made in one go after a single set-up; also called a lot.' },
  { term: 'Economic batch quantity', definition: 'The batch at which set-ups and stock together cost least; EBQ for short. Other names: economic lot size, economic manufacturing or production quantity, economic run length.' },
  { term: 'Set-up', definition: 'Getting a machine ready for another product: tools, cleaning, trial pieces.' },
  { term: 'Holding cost', definition: 'What it costs to keep a unit in stock for a span of time; also called carrying cost.' },
  { term: 'Gradual receipt', definition: 'Goods that go into the store day by day while the batch is being made.' },
  { term: 'Production run', definition: 'The time in which a machine makes one batch.' },
  { term: 'Cycle', definition: 'The time from the start of a run to the start of the next run of the same product.' },
  { term: 'Highest stock', definition: 'The stock at the end of a run, before it is used up again.' },
  { term: 'Safety stock', definition: 'Units kept back for the case that demand or time runs higher than planned.' },
  { term: 'Shelf life', definition: 'The time for which a product may be kept before it spoils or may no longer be sold.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P09',
    unitId: 'P09-M2',
    unitTitle: 'Operations planning',
    title: 'Economic batch quantity',
    summary:
      'How many units to make at a time: set-up cost against holding cost, batches that come in day by day, the rhythm of the runs and the highest stock, the worth of cheaper set-ups, and limits of store, shelf life and machine.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
