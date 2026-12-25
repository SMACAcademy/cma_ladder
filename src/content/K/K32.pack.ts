/**
 * K32 Reconciling actual, standard and budgeted profit: the topic pack. Three profits side by side, last year as the
 * measure of this year, actual figures worked back from variances, and statements that do not agree with the books.
 */
import { formatRupees as r } from '@/engine/math/money';
import { yearOnYear } from '@/engine/strategic/yearOnYear';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';

const T = 'K32';

const concepts: Concept[] = [
  { id: 'c1', title: 'Budgeted, standard and actual profit', oneLiner: 'Volume lies between the first two. Prices and costs lie between the last two.', links: ['c4', 'c7'] },
  { id: 'c2', title: 'Last year as the measure', oneLiner: 'Take the price change out of the sales first. What is left shows the volume.', links: ['c3', 'c4'] },
  { id: 'c3', title: 'Costs of two years', oneLiner: 'Volume, price, usage: take them out of the change in cost one after another.', links: ['c2', 'c4'] },
  { id: 'c4', title: 'Reading the yearly statement', oneLiner: 'Selling prices, input prices, volume, usage and spending: each has another owner.', links: ['c1', 'c3'] },
  { id: 'c5', title: 'From variances back to actual figures', oneLiner: 'Take the variances out of an actual cost, and the standard cost gives the units.', links: ['c6', 'c7'] },
  { id: 'c6', title: 'Material bought, used and left', oneLiner: 'The price variance on receipt leads to what was bought, the usage variance to what was used.', links: ['c5', 'c7'] },
  { id: 'c7', title: 'When the statement does not agree', oneLiner: 'Look for stock, a wrong side, a line too many, a line too few, and items outside the standards.', links: ['c1', 'c6'] },
];

// ---------------------------------------------------------------- the worked examples

/** Falgu Looms, last year and this year. */
export const LOOMS = yearOnYear({
  sales: { last: 5_000_000, now: 6_600_000, change: 10 },
  variable: [
    { last: 2_000_000, now: 2_467_500, change: 5 },
    { last: 1_000_000, now: 1_377_000, change: 8 },
    { last: 500_000, now: 610_000, change: 0 },
  ],
  fixed: [{ last: 900_000, now: 1_012_000, change: 10 }],
});
const total = (xs: readonly number[]) => Math.round(xs.reduce((a, b) => a + b, 0));
export const [INPUT_PRICES, USAGE] = [total([...LOOMS.variable, ...LOOMS.fixed].map((l) => l.price)), total(LOOMS.variable.map((l) => l.usage))];

const n = (x: number) => r(Math.round(x)).replace('₹ ', '');
const col = (x: number) => (Math.round(x) === 0 ? 'Nil' : `${n(Math.abs(x))} ${x > 0 ? 'favourable' : 'adverse'}`);
const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c4',
    difficulty: 'medium',
    text: 'The profit of Falgu Looms has almost doubled. The works manager says: “This is the fruit of better work in the weaving shed.” What does the statement show?',
    hints: ['Which lines does the weaving shed decide?'],
    working: 'Usage and efficiency: material ₹ 50,000 favourable, labour ₹ 75,000 adverse, variable overheads ₹ 10,000 adverse.',
    explanation: 'The shed saved yarn but needed far more hours, and together it cost ₹ 35,000. The rise comes from selling prices and from volume.',
    choices: [
      ['The manager is right, as costs would have been higher at last year’s pace', 'Turned the labour line round.', 'At last year’s pace the wages would have been ₹ 75,000 lower, at last year’s rates.', 'key'],
      'Selling prices and volume brought it, and the shed cost ₹ 35,000 more',
      ['Lower prices of yarn and wages brought it', 'Took dearer inputs for a gain.', 'Input prices are ₹ 3,11,500 adverse.'],
      ['Nothing certain, as last year is not a standard', 'Gave up a fair measure.', 'Last year’s prices and use can serve as the standard, as long as the reader knows it.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'medium',
    text: 'In the example of the lost records, suppose the efficiency variance had been ₹ 10,000 favourable, and all else the same. How many units were made then?',
    hints: ['Were more or fewer hours worked than the standard allows?'],
    working: '₹ 2,00,000 + ₹ 10,000 = ₹ 2,10,000 standard cost. ÷ ₹ 50 = 4,200 hours. ÷ 4 = 1,050 units.',
    explanation: '1,050 units. A favourable variance is added to the actual cost on the way back to the standard cost.',
    choices: [
      ['950 units, as before', 'Paid no heed to the direction.', 'The same amount in the other direction gives another output.', 'key'],
      ['1,000 units, as 4,000 hours were worked', 'Took the hours worked for standard hours.', 'The efficiency variance is the gap between them.'],
      '1,050 units, as the output is worth 4,200 standard hours',
      ['1,110 units, as the wages paid are the starting point', 'Left the rate variance out.', 'First ₹ 12,000 of rate variance are taken off the wages of ₹ 2,12,000.'],
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**Three profits**',
      'You can lead a budgeted profit to the actual one line by line. In this topic the same tool answers new questions. It helps to see three profits:',
      '',
      '- **Budgeted profit**: planned units × standard profit a unit.',
      '- **Standard profit**: units really sold × standard profit a unit.',
      '- **Actual profit**: what the month brought.',
      '',
      'Between the first two only the **units and their mix** change. This is the sales margin volume variance. Between the last two lie the **sales price variance and all cost variances**. So a three-way table tells at a glance on which step the profit was won or lost.',
      '',
      '**Signs.** Favourable is added on the way from budget to actual, and adverse is taken off. On the way back, it is the other way round for profit and sales. For a **cost**, the way back from actual to standard adds a favourable variance.',
    ].join('\n'),
  },
  {
    type: 'example',
    title: 'Worked example: budget, standard and actual side by side',
    md: [
      'Betwa Kettles planned 1,000 kettles at ₹ 500, with material of ₹ 200, wages of ₹ 100, variable overheads of ₹ 40 and fixed overheads of ₹ 60 each. It made and sold 900. No stock was kept.',
      '',
      'The first step costs ₹ 10,000: 100 kettles × ₹ 100 profit. The second step costs ₹ 5,000. The fixed overheads hold two gaps: ₹ 3,000 more were spent than budgeted, and ₹ 6,000 were not absorbed, as 100 kettles were not made.',
    ].join('\n'),
    table: {
      caption: 'Three-way statement of a month (₹)',
      head: ['Line', 'Budget, 1,000 units', 'Standard, 900 units', 'Actual, 900 units', 'Standard to actual'],
      rows: [
        ['Sales', '5,00,000', '4,50,000', '4,59,000', '9,000 favourable'],
        ['Material', '2,00,000', '1,80,000', '1,86,000', '6,000 adverse'],
        ['Wages', '1,00,000', '90,000', '88,000', '2,000 favourable'],
        ['Variable overheads', '40,000', '36,000', '37,000', '1,000 adverse'],
        ['Fixed overheads', '60,000', '54,000', '63,000', '9,000 adverse'],
        ['Profit', '1,00,000', '90,000', '85,000', '5,000 adverse'],
      ],
    },
  },
  {
    type: 'example',
    title: 'Worked example: this year led back to last year',
    md: [
      'No standards? Then **last year can be the standard**. Falgu Looms knows its accounts of two years and how prices moved: selling prices rose by 10%, yarn by 5%, wage rates by 8%, and the prices of fixed services by 10%. The price of variable services stayed the same.',
      '',
      '**Volume.** Sales went from ₹ 50,00,000 to ₹ 66,00,000. At last year’s prices they are ₹ 66,00,000 ÷ 1.10 = ₹ 60,00,000, so the volume is **120%**.',
      '',
      '**Yarn.** Last year ₹ 20,00,000, this year ₹ 24,67,500. Allowed for 120%: ₹ 24,00,000. Used at last year’s prices: ₹ 24,67,500 ÷ 1.05 = ₹ 23,50,000. Usage: ₹ 50,000 favourable. Price: ₹ 1,17,500 adverse.',
      '',
      '**Wages** work in the same way. **Fixed costs** are not raised for the volume: they have only a price part and a spending part.',
      '',
      '**Volume and profit.** Last year’s contribution was ₹ 15,00,000. 20% of it is ₹ 3,00,000.',
    ].join('\n'),
    table: {
      caption: 'Falgu Looms: from last year’s profit to this year’s (₹)',
      head: ['Cause', 'Working', 'Effect'],
      rows: [
        ['Profit of last year', '50,00,000 − 44,00,000', n(LOOMS.profitLast)],
        ['Selling prices', '66,00,000 − 60,00,000', col(LOOMS.sales.price)],
        ['Volume', '20% of 15,00,000', col(LOOMS.volumeEffect)],
        ['Prices of inputs', 'Yarn 1,17,500, wages 1,02,000, fixed 92,000', col(INPUT_PRICES)],
        ['Usage and efficiency', 'Yarn 50,000 less, hours 75,000 and services 10,000 more', col(USAGE)],
        ['Spending on fixed services', '9,00,000 − 10,12,000 ÷ 1.10', col(LOOMS.fixed[0]!.spending)],
        ['Profit of this year', '66,00,000 − 54,66,500', n(LOOMS.profitNow)],
      ],
    },
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'steps',
    title: 'Worked example: records are lost, and the variances are left',
    steps: [
      { title: 'Write down what is known', md: 'Standard for a unit: 4 hours at ₹ 50, and 3 kg at ₹ 20. Wages paid: ₹ 2,12,000 for 4,000 hours. Variances: rate ₹ 12,000 adverse, efficiency ₹ 10,000 adverse, usage ₹ 3,000 adverse, material price on receipt ₹ 6,400 favourable, at ₹ 18 a kg.' },
      { title: 'Go back to the standard cost', md: '₹ 2,12,000 − ₹ 12,000 = ₹ 2,00,000: the hours worked at ₹ 50. ₹ 2,00,000 − ₹ 10,000 = ₹ 1,90,000: the standard cost of the output.' },
      { title: 'Find the units', md: '₹ 1,90,000 ÷ ₹ 50 = 3,800 standard hours. ÷ 4 = **950 units**. This is the key: now every standard figure is known.' },
      { title: 'Find the material', md: 'Used: 950 × 3 + ₹ 3,000 ÷ ₹ 20 = 3,000 kg. Bought: ₹ 6,400 ÷ ₹ 2 = 3,200 kg. So **200 kg** are left, if there was none at the start.' },
      { title: 'Prove it forward', md: '(3,800 − 4,000) × ₹ 50 = ₹ 10,000 adverse. (2,850 − 3,000) × ₹ 20 = ₹ 3,000 adverse. Both agree.' },
    ],
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'table',
    table: {
      caption: 'The statement and the books do not agree: where to look',
      head: ['Cause', 'Sign of it', 'What to do'],
      rows: [
        ['Price variance on receipt, material left', 'Gap = kilograms left × price difference', 'Explain it: the books take it when the material is used'],
        ['A variance on the wrong side', 'Gap = twice a variance', 'Move the line'],
        ['A variance left out', 'Gap = the variance itself', 'Add the line, for example idle time'],
        ['A gap counted twice', 'Gap = one line, such as usage beside mix and yield', 'Keep the total or its parts, not both'],
        ['Income or cost outside the standards', 'Interest, donations, sale of a machine', 'Show it after the operating profit'],
        ['Unsold goods at another value', 'Gap = difference of the stock values', 'State both values of the stock'],
      ],
    },
  },
  {
    type: 'why',
    md: [
      '**Why reconcile at all, if both profits are known?**',
      'A gap of ₹ 15,000 has no owner. A line “100 kettles fewer × ₹ 100” belongs to the sales office, and “₹ 6,000 more material” to the works or the buyer. The statement turns one gap into questions for people. That the end agrees with the books also proves that no gap was forgotten.',
      '',
      'Be careful with last year as the measure. It shows change, and not quality. If last year was wasteful, this year may look good and still be poor. And one price index for all sales is fair only if the mix of products stayed much the same.',
    ].join('\n'),
  },
];

// ---------------------------------------------------------------- cards

const card = cardMaker(T);

const cards = [
  card('c1', 'Standard profit', 'Units really sold × standard profit a unit. It lies between the budgeted and the actual profit.', '900 × ₹ 100 = ₹ 90,000, budget ₹ 1,00,000.', 'Using the planned units.'),
  card('c1', 'From standard to actual profit', 'Sales price variance and all cost variances, with the volume variance of fixed overheads in absorption costing.', '₹ 90,000 to ₹ 85,000: ₹ 5,000 adverse.', 'Putting the sales volume here as well.'),
  card('c1', 'A cost that is partly fixed, moved to the actual output', 'Fixed part as budgeted + variable part a unit × units made.', '₹ 60,000 + 900 × ₹ 40 = ₹ 96,000.', 'Changing the fixed part with the output.'),
  card('c2', 'This year’s sales at last year’s prices', 'Sales of this year ÷ (1 + price change).', '₹ 66,00,000 ÷ 1.10 = ₹ 60,00,000.', 'Taking 10% off ₹ 66,00,000.'),
  card('c2', 'Change in volume between two years', 'This year’s sales at last year’s prices ÷ last year’s sales.', '₹ 60,00,000 ÷ ₹ 50,00,000 = 120%.', 'Reading the volume from the sales value.'),
  card('c2', 'Sales price variance against last year', 'Sales of this year − the same sales at last year’s prices.', '₹ 66,00,000 − ₹ 60,00,000 = ₹ 6,00,000 favourable.', 'Working the 10% on last year’s sales.'),
  card('c3', 'Usage variance against last year', 'Last year’s cost × volume − this year’s cost at last year’s prices.', '₹ 24,00,000 − ₹ 23,50,000 = ₹ 50,000 favourable.', 'Leaving out the change in volume.'),
  card('c3', 'Price variance of a cost against last year', 'This year’s cost at last year’s prices − this year’s cost.', '₹ 23,50,000 − ₹ 24,67,500 = ₹ 1,17,500 adverse.', 'Working the percentage on last year’s cost.'),
  card('c3', 'Fixed costs of two years', 'Only a price part and a spending part. The volume does not move them.', '₹ 9,00,000 − ₹ 10,12,000 ÷ 1.10 = ₹ 20,000 adverse.', 'Allowing 20% more for 20% more output.'),
  card('c4', 'Effect of the volume on the profit', 'Last year’s contribution × change in volume.', '20% × ₹ 15,00,000 = ₹ 3,00,000.', 'Taking 20% of the profit, or of the sales.'),
  card('c4', 'Who answers for which line of the yearly statement', 'Selling price and volume: sales. Input prices: buyers and market. Usage and efficiency: the works.', 'Usage ₹ 35,000 adverse: ask the works.', 'Praising all for a higher profit.'),
  card('c5', 'Back from actual to standard cost', 'Actual cost + favourable variances − adverse variances.', '₹ 2,12,000 − ₹ 12,000 − ₹ 10,000 = ₹ 1,90,000.', 'Using the signs of the way to the actual profit.'),
  card('c5', 'Units from labour records', 'Standard cost of the output ÷ standard rate ÷ standard hours a unit.', '₹ 1,90,000 ÷ ₹ 50 ÷ 4 = 950 units.', 'Dividing the hours worked by the standard time.'),
  card('c5', 'Units from the fixed overhead volume variance', 'Budgeted units ± variance ÷ fixed overheads a unit.', '1,000 − ₹ 5,000 ÷ ₹ 100 = 950 units.', 'Using the expenditure variance.'),
  card('c6', 'Material bought, from the price variance on receipt', 'Price variance ÷ price difference a kilogram.', '₹ 6,400 ÷ ₹ 2 = 3,200 kg.', 'Taking it for the material used.'),
  card('c6', 'Material used, from the usage variance', 'Units × standard quantity, plus an adverse or less a favourable variance ÷ standard price.', '2,850 + ₹ 3,000 ÷ ₹ 20 = 3,000 kg.', 'Dividing by the price paid.'),
  card('c7', 'Gap when one line stands on the wrong side', 'Twice the amount of the line.', 'Gap ₹ 9,000: look for ₹ 4,500.', 'Looking for a line of ₹ 9,000.'),
  card('c7', 'Income and costs outside the standards', 'Interest, donations or a loss on an old machine come after the operating profit, in lines of their own.', 'Operating profit, + interest received, = profit in the books.', 'Hiding them in overhead expenditure.'),
];

// ---------------------------------------------------------------- hand-written questions

const written: WrittenQuestion[] = [
  {
    conceptId: 'c1',
    difficulty: 'easy',
    text: 'A firm budgeted a profit of ₹ 2,00,000. The standard profit on the units sold was ₹ 2,40,000, and the actual profit was ₹ 2,10,000. How should the month be read?',
    hints: ['Take the two steps one after the other.'],
    working: '₹ 2,00,000 to ₹ 2,40,000: ₹ 40,000 favourable. ₹ 2,40,000 to ₹ 2,10,000: ₹ 30,000 adverse.',
    explanation: 'More units were sold, and this should have brought ₹ 40,000 more. Prices or costs then took ₹ 30,000 of it away.',
    choices: [
      ['A good month in all respects, as the profit is ₹ 10,000 above the budget', 'Compared only the first and the last profit.', 'Between them lies a loss of ₹ 30,000 on prices and costs.', 'key'],
      ['Fewer units were sold, but at better prices', 'Read the steps the wrong way round.', 'The standard profit is above the budget, so more was sold.'],
      'The volume was good, but prices or costs were worse than standard',
      ['The standards are wrong, as the actual profit lies below the standard one', 'Blamed the yardstick at once.', 'A gap calls for a look at its lines first.'],
    ],
  },
  {
    conceptId: 'c3',
    difficulty: 'medium',
    text: 'Last year the wages of a firm were ₹ 20,00,000. This year they are ₹ 23,10,000. Wage rates rose by 5% and the output by 12%. How well were the hours used?',
    conventions: ['Last year is the standard. All wages follow the output.'],
    hints: ['Bring this year’s wages to last year’s rates.'],
    working: 'At last year’s rates: ₹ 23,10,000 ÷ 1.05 = ₹ 22,00,000. Allowed: ₹ 20,00,000 × 1.12 = ₹ 22,40,000.',
    explanation: 'The labour efficiency variance is ₹ 40,000 favourable. The rate variance is ₹ 1,10,000 adverse.',
    choices: [
      ['₹ 2,00,000 adverse, as wages at the old rates rose by this sum', 'Left out the larger output.', 'For 12% more output, ₹ 2,40,000 more were allowed.', 'key'],
      ['₹ 70,000 adverse, as ₹ 23,10,000 is above ₹ 22,40,000', 'Mixed rate and efficiency.', 'This is the whole labour cost variance. First take the dearer rates out.'],
      ['₹ 1,10,000 adverse, as rates rose by 5%', 'Gave the rate variance.', 'The question is about the use of the hours.'],
      '₹ 40,000 favourable, as the output should have taken more',
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'medium',
    text: 'Fixed overheads of a unit are ₹ 80 at standard. The expenditure variance was ₹ 6,000 adverse and the volume variance ₹ 16,000 favourable. The actual fixed overheads were ₹ 4,06,000. How many units were made?',
    hints: ['Which variance leads from actual to budgeted overheads?'],
    working: 'Budget: ₹ 4,06,000 − ₹ 6,000 = ₹ 4,00,000. Absorbed: ₹ 4,00,000 + ₹ 16,000 = ₹ 4,16,000. ÷ ₹ 80 = 5,200 units.',
    explanation: '5,200 units. The budget was 5,000 units, and the favourable volume variance stands for 200 more.',
    choices: [
      '5,200 units, 200 more than in the budget',
      ['5,075 units, from the actual overheads', 'Divided the money spent by the rate.', 'What was absorbed follows from the units, and not what was spent.', 'key'],
      ['4,800 units, 200 fewer than in the budget', 'Turned the volume variance round.', 'It is favourable, so more was made than planned.'],
      ['5,000 units, as in the budget', 'Stopped at the budget.', 'The volume variance shows that the output was another one.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'complex',
    text: 'A firm bought 5,000 kg at ₹ 42, against a standard price of ₹ 40, and used 4,200 kg. Its statement charges the price variance on receipt and ends at a profit of ₹ 1,20,000. The books charge the material used at the price paid. There was no stock at the start. What profit do the books show, if all else agrees?',
    hints: ['Which part of the price variance has not reached the books?'],
    working: 'Left: 5,000 − 4,200 = 800 kg. 800 × ₹ 2 = ₹ 1,600.',
    explanation: '₹ 1,21,600. The books carry the dearer price of 800 kg forward in the stock. When this material is used, the next month will bear the ₹ 1,600.',
    choices: [
      ['₹ 1,18,400, as the material was dearer', 'Went the wrong way.', 'The statement already bears the higher price of all 5,000 kg. The books bear less.', 'key'],
      '₹ 1,21,600, as 800 kg carry ₹ 1,600 forward',
      ['₹ 1,30,000, as the price variance is not in the books', 'Left out the whole price variance.', 'On the 4,200 kg used, the books bear it as well.'],
      ['₹ 1,28,400, as only the material used counts', 'Took the variance on the use for the gap.', 'This part is in both profits.'],
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'complex',
    text: 'A reconciliation ends ₹ 12,000 above the profit in the books. Its lines hold a material usage variance of ₹ 12,000 adverse, an idle time variance of ₹ 6,000 adverse and a sales price variance of ₹ 6,000 favourable. Exactly one line was put on the wrong side. Which one?',
    hints: ['What happens to the end if an adverse line is added?'],
    working: 'A line on the wrong side moves the end by twice its amount: ₹ 12,000 ÷ 2 = ₹ 6,000. The end is too high, so an adverse line was added.',
    explanation: 'The idle time variance. It should have been taken off, but was added.',
    choices: [
      ['Material usage', 'Looked for a line as large as the gap.', 'On the wrong side it would have moved the end by ₹ 24,000.', 'key'],
      ['Sales price', 'Found the amount, but not the direction.', 'A favourable line that is taken off makes the end too low.'],
      'Idle time',
      ['It cannot be found without the books', 'Gave up too early.', 'Size and direction of the gap are enough here.'],
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

// ---------------------------------------------------------------- ladder

const ladder = [
  lessonLevel(T, 1, 'Lesson: three profits and two years'),
  cardsLevel(T, 2, 'Cards: profits, years and the way back'),
  questionLevel(T, 3, 'recognition', 'Which step, which cause?', 10, 0.8, {
    templateIds: ['K32.between-which-two-profits', 'K32.true-two-years-compared', 'K32.why-the-end-differs-from-the-books'],
    handwrittenIds: hwIds(T, 1),
  }),
  questionLevel(T, 4, 'practice', 'First figures', 10, 0.7, { kinds: ['mcq'], difficulty: ['easy'] }),
  questionLevel(T, 5, 'guided', 'Step by step', 8, 0.7, {
    templateIds: ['K32.from-standard-to-actual-profit', 'K32.this-year-at-last-years-prices', 'K32.sales-price-variance-against-last-year', 'K32.usage-after-price-and-volume', 'K32.gap-between-statement-and-books'],
  }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Two years compared', 10, 0.7, {
    templateIds: ['K32.usage-after-price-and-volume', 'K32.wages-of-two-years-by-hours', 'K32.what-the-volume-did-to-the-profit', 'K32.true-two-years-compared'],
    handwrittenIds: hwIds(T, 2),
  }),
  questionLevel(T, 7, 'medium', 'Working back, and statements that differ', 10, 0.7, {
    templateIds: ['K32.true-working-back', 'K32.gap-between-statement-and-books', 'K32.why-the-end-differs-from-the-books', 'K32.tf-between-the-profits'],
    handwrittenIds: hwIds(T, 3),
  }),
  questionLevel(T, 8, 'complex', 'Harder questions', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 4, 5) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 180 }),
];

const glossary = [
  { term: 'Budgeted profit', definition: 'Planned units × standard profit a unit.' },
  { term: 'Standard profit', definition: 'Units really sold × standard profit a unit.' },
  { term: 'Actual profit', definition: 'The profit that the period really brought, as the books show it.' },
  { term: 'Profit reconciliation', definition: 'A statement that leads from one profit to another, with one line for each cause.' },
  { term: 'Three-way statement', definition: 'Sales and costs for budget, standard and actual side by side.' },
  { term: 'Price index', definition: 'A number that shows prices of one time in per cent of those of another time.' },
  { term: 'Sales at last year’s prices', definition: 'This year’s sales with the change in selling prices taken out. It measures the volume.' },
  { term: 'Volume effect', definition: 'What a change in units alone does to the profit: contribution × change in volume.' },
  { term: 'Price variance on receipt', definition: 'A material price variance worked on all that was bought, when it arrives.' },
  { term: 'Operating profit', definition: 'Profit of making and selling, before items such as interest received or donations.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P16',
    unitId: 'P16-M5',
    unitTitle: 'Evaluating performance',
    title: 'Reconciling actual, standard and budgeted profit',
    summary:
      'Budgeted, standard and actual profit side by side. A change in profit from last year led back to prices, volume, usage and spending. Lost figures worked back from variances, and what to do when a statement does not agree with the books.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
