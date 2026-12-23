/**
 * C25 Standard costing and material variances: the topic pack. Standard and estimated cost, kinds of
 * standard, setting them, control by exception with its uses and limits, and the material cost,
 * price, usage, mix and yield variances.
 */
import { costVariances, revisedStandard } from '@/engine/costing/variances';
import { formatRupees as r } from '@/engine/math/money';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from './costing.helpers';

const T = 'C25';

const concepts: Concept[] = [
  { id: 'c1', title: 'Standard, estimated and budgeted cost', oneLiner: 'A standard says what a unit should cost, an estimate what it will probably cost, and a budget what a period may spend.', links: ['c2', 'c3', 'c4'] },
  { id: 'c2', title: 'Kinds of standard', oneLiner: 'Ideal, attainable, current and basic standards differ in the waste they accept and in how long they last.', links: ['c1', 'c3'] },
  { id: 'c3', title: 'Setting standards', oneLiner: 'Fix a quantity and a price for each input, and allow for normal loss and for expected prices.', links: ['c2', 'c5'] },
  { id: 'c4', title: 'Management by exception', oneLiner: 'Only variances beyond a limit, adverse or favourable, are reported and studied.', links: ['c1', 'c5'] },
  { id: 'c5', title: 'Material cost and usage variances', oneLiner: 'Compare with the standard for the actual output. Usage is the quantity difference at the standard price.', links: ['c6', 'c7', 'c8'] },
  { id: 'c6', title: 'Material price variance', oneLiner: 'The difference in price on the quantity used, or on the quantity bought. State which.', links: ['c5'] },
  { id: 'c7', title: 'Material mix variance', oneLiner: 'The actual mix against the standard mix of the same total quantity, at standard prices.', links: ['c5', 'c8'] },
  { id: 'c8', title: 'Material yield variance', oneLiner: 'The total input used against the input that the output should have needed, in the standard mix.', links: ['c5', 'c7'] },
];

// ---------------------------------------------------------------- the worked example

/** Damodar Paints, May: 1,800 kg of primer from chalk and resin; a tenth of the input is lost. */
export const OUTPUT = 1800;
const NEED = OUTPUT / 0.9;
export const INPUTS = [
  { name: 'Chalk', share: 0.6, standardPrice: 20, actual: 1250, actualPrice: 21 },
  { name: 'Resin', share: 0.4, standardPrice: 50, actual: 850, actualPrice: 48 },
].map((i) => ({ ...i, standard: Math.round(NEED * i.share) }));
const lines = INPUTS.map(({ standard, standardPrice, actual, actualPrice }) => ({ standard, standardPrice, actual, actualPrice }));
export const V = costVariances(lines);
export const REVISED = revisedStandard(lines).map(Math.round);

const n = (x: number) => r(x).replace('₹ ', '');
const way = (x: number) => `${r(Math.abs(x))} ${x > 0 ? 'favourable' : 'adverse'}`;
const at = (qs: readonly number[], price: 'standardPrice' | 'actualPrice') => INPUTS.map((i, k) => (qs[k] as number) * i[price]);
const plus = (xs: readonly number[]) => xs.reduce((a, b) => a + b, 0);
const COLUMNS = [
  { name: 'Actual quantity × actual price', kg: INPUTS.map((i) => i.actual), price: 'actualPrice' },
  { name: 'Actual quantity × standard price', kg: INPUTS.map((i) => i.actual), price: 'standardPrice' },
  { name: 'Actual total in the standard mix × standard price', kg: REVISED, price: 'standardPrice' },
  { name: 'Standard quantity for the output × standard price', kg: INPUTS.map((i) => i.standard), price: 'standardPrice' },
] as const;
export const TOTALS = COLUMNS.map((c) => plus(at(c.kg, c.price)));

const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c6',
    difficulty: 'medium',
    text: 'In May, Damodar Paints bought 1,500 kg of chalk at ₹ 21 and used 1,250 kg. The standard price is ₹ 20. What is the price variance of chalk if it is taken when the chalk is received?',
    hints: ['Which quantity did the firm pay the extra rupee on?'],
    working: 'Taken at receipt, the variance covers all that was bought: 1,500 × (₹ 20 − ₹ 21) = ₹ 1,500 adverse.',
    explanation: '₹ 1,500 adverse. Of this, ₹ 250 belongs to chalk that is still in the store at standard price.',
    choices: [
      ['₹ 1,250 adverse', 'Worked on the quantity used.', 'That is the variance on use. Here it is taken on the whole purchase.', 'key'],
      '₹ 1,500 adverse',
      ['₹ 1,500 favourable', 'Read the direction the wrong way round.', 'The firm paid more than the standard, which is adverse.'],
      ['₹ 250 adverse', 'Worked on the chalk left in stock.', 'The price difference was met on every kilogram bought.'],
    ],
  },
  {
    conceptId: 'c8',
    difficulty: 'medium',
    text: 'The 2,100 kg used in May should have given 1,890 kg of primer, but gave 1,800 kg. 100 kg of the standard mix cost ₹ 3,200. A trainee values the 90 kg lost at ₹ 32 each and gets ₹ 2,880. What is wrong?',
    hints: ['₹ 3,200 pays for how many kilograms of primer?'],
    working: '₹ 3,200 of material gives 90 kg of primer, so a kilogram of primer costs ₹ 3,200 ÷ 90. For 90 kg lost, that is ₹ 3,200.',
    explanation: '₹ 32 is the cost of a kilogram of input. A kilogram of output costs more, as it carries the normal loss. The yield variance is ₹ 3,200 adverse.',
    choices: [
      ['The actual prices should be used', 'Took yield at the prices paid.', 'Price has its own variance. Yield is valued at standard prices.', 'key'],
      ['The loss is 300 kg and not 90 kg', 'Counted the normal loss as a variance.', 'A loss of 210 kg was expected from 2,100 kg.'],
      'Output was valued at the cost of input',
      ['Nothing: the yield variance is ₹ 2,880 adverse', 'Took a kilogram of input and of output as equal in cost.', 'The normal loss raises the cost of each kilogram that comes out.'],
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**What should it have cost?**',
      'Damodar Paints made 1,800 kg of wall primer in May, and the materials cost ₹ 67,050. Is that good or bad? Last month’s cost cannot say, for last month may have been wasteful too. The firm needs a figure fixed **before** the work: what 1,800 kg of primer **should** cost if the work is done well. This is a **standard cost**. The gap between it and the actual cost is a **variance**: **adverse** if the cost is above standard, **favourable** if it is below.',
      '',
      'Do not mix it up with two other figures:',
      '- an **estimated cost** says what a job will **probably** cost, with the usual waste. It helps to fix a price;',
      '- a **budget** is a plan of **totals** for a department and a period. It also covers sales, cash and buildings.',
      '',
      'Standard costing and budgetary control go well together. Units planned × standard cost gives the production budget. But each can be used without the other.',
    ].join('\n'),
  },
  {
    type: 'table',
    table: {
      caption: 'Four kinds of standard',
      head: ['Kind', 'What it assumes', 'Effect'],
      rows: [
        ['Ideal', 'Perfect work: no waste, no breakdown, no idle time', 'Nearly always adverse variances; people may give up'],
        ['Attainable', 'Efficient work, with normal loss and rest allowed for', 'Hard but possible, so best for control and for morale'],
        ['Current', 'Work as it is done today', 'Easy to meet; hides the waste of today'],
        ['Basic', 'The same figure kept for many years', 'Shows trends; no use for this month’s control'],
      ],
    },
  },
  {
    type: 'text',
    md: [
      '**Setting and using standards**',
      'Each input needs two figures. The **price** comes mostly from the buyers, who know contracts, discounts, freight and the way prices are moving. The **quantity** comes from technical staff and work study. If prices are rising, today’s price as the standard will soon give adverse variances. An average for the year, weighted by the quantities to be bought, is fairer. It gives favourable variances early in the year and adverse ones later.',
      '',
      '**Normal loss belongs in the standard.** If 10% of the input is always lost, 90 kg of output needs 100 kg of input, not 99 kg. Settle the quality of the material first, because better material may leave less waste. Let those who will answer for a standard take part in setting it.',
      '',
      '**Benefits.** A standard gives a measure of good work, a base for budgets and quotations, simpler stock records, and a reason to look for the best method. It also allows **management by exception**: a limit is set, such as 5% of standard, and only variances beyond it are studied, **favourable ones too**. A large saving may mean a loose standard or poor quality.',
      '',
      '**Limits.** Standards take time and money to set and to keep up to date. They fit repeated work better than single jobs, services or products that change often. Too hard a standard discourages. And people may stop at the standard when they could do better.',
    ].join('\n'),
  },
  {
    type: 'example',
    title: 'Worked example: four totals, five variances',
    md: [
      'The primer should be 60% chalk at ₹ 20 a kg and 40% resin at ₹ 50. A tenth of the input is normally lost. In May the firm used 1,250 kg of chalk bought at ₹ 21 and 850 kg of resin bought at ₹ 48.',
      '',
      `First find the **standard quantity for the actual output**: 1,800 ÷ 90% = ${n(NEED)} kg, that is, 1,200 kg of chalk and 800 kg of resin. Then split the 2,100 kg really used in the standard mix: 1,260 kg and 840 kg. Now work out four totals. Each line of the table changes one thing only.`,
    ].join('\n'),
    table: {
      caption: 'One change at a time',
      head: ['Total', 'Chalk (₹)', 'Resin (₹)', 'Together (₹)', 'Change from the line above'],
      rows: COLUMNS.map((c, i) => [
        c.name,
        ...at(c.kg, c.price).map(n),
        n(TOTALS[i] as number),
        i === 0 ? 'Start' : `${['Price', 'Mix', 'Yield'][i - 1]}: ${way([V.price, V.mix, V.yield][i - 1] as number)}`,
      ]),
    },
  },
  {
    type: 'steps',
    title: 'The same variances by formula, and one more',
    steps: [
      { title: 'Cost variance', md: `Standard cost of the output − actual cost = ${r(TOTALS[3] as number)} − ${r(TOTALS[0] as number)} = **${way(V.cost)}**. The standard cost is for the output made, not for the output planned.` },
      { title: 'Price variance', md: `Actual quantity × (standard price − actual price). Chalk 1,250 × (₹ 20 − ₹ 21) = ₹ 1,250 adverse; resin 850 × (₹ 50 − ₹ 48) = ₹ 1,700 favourable. Together **${way(V.price)}**.` },
      { title: 'Usage variance', md: `Standard price × (standard quantity − actual quantity). Chalk 50 kg too many × ₹ 20, resin 50 kg too many × ₹ 50. Together **${way(V.usage)}**. Price and usage make up the cost variance.` },
      { title: 'Mix variance', md: `Standard price × (actual total in the standard mix − actual quantity). Chalk 10 kg less × ₹ 20 = ₹ 200 favourable; resin 10 kg more × ₹ 50 = ₹ 500 adverse. Together **${way(V.mix)}**. The kilograms add up to nil, but the rupees do not.` },
      { title: 'Yield variance', md: `Standard price × (standard quantity − actual total in the standard mix): 100 kg too many at ₹ 32, the average price of the standard mix. **${way(V.yield)}**. Mix and yield make up the usage variance.` },
      { title: 'Price variance on purchase', md: 'Many firms take the price variance as soon as goods arrive, on **all that was bought**. The buyer hears of it early, and stock is kept at standard price. If purchases and use differ, the amount differs too, and a part of it belongs to stock. Taken on use, price and usage add up to the cost variance of the output, and with first in, first out each lot has its own difference. Read which way a question wants, and if it does not say, state your choice. This site always tells you.' },
    ],
  },
  { type: 'check', question: lessonQs[1] as Question },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'table',
    table: {
      caption: 'Where to look for the cause',
      head: ['Variance', 'Common causes', 'First person to ask'],
      rows: [
        ['Price', 'Market prices, lost discounts, rushed orders, another quality', 'The buyer, unless the whole market moved'],
        ['Usage', 'Careless work, poor material, worn machines, theft', 'The head of the department that used it'],
        ['Mix', 'A material was short, or a cheaper one was put in on purpose', 'The person who fixes the mix'],
        ['Yield', 'More or less loss in the process than normal', 'The head of the process'],
      ],
    },
  },
  {
    type: 'why',
    md: [
      '**Why value usage at the standard price?**',
      'To keep two questions apart. If the extra 50 kg of resin were valued at the ₹ 48 paid, a change in price would move the usage variance, and the process would be praised or blamed for the work of the buyer. At a fixed price, only the quantity can move it.',
      'Even so, one decision can move two variances. Cheap resin of poor quality gives a favourable price variance and an adverse yield. So read the variances together before you name a cause, and never name a person from the figures alone.',
    ].join('\n'),
  },
];

// ---------------------------------------------------------------- cards

const card = cardMaker(T);

const cards = [
  card('c1', 'Standard cost', 'What a unit should cost, fixed in advance for stated, efficient conditions of work.', '10 kg at ₹ 32 for 9 kg of primer.', 'Taking last year’s actual cost as the standard.'),
  card('c1', 'Standard and estimated cost', 'A standard says what the cost should be and serves control. An estimate says what it will probably be and serves pricing.', 'An estimate includes the usual spoiled sheets.', 'Using the two words for one thing.'),
  card('c1', 'Standard costing and budgetary control', 'Standards speak of a unit and of production cost. Budgets speak of totals for a period and cover the whole firm.', 'Units planned × standard cost = production budget.', 'Thinking that one cannot exist without the other.'),
  card('c2', 'Ideal and attainable standards', 'Ideal: no loss of any kind. Attainable: efficient work with normal loss allowed for.', 'An attainable standard can be met by steady, careful work.', 'Choosing the ideal standard to motivate people.'),
  card('c2', 'Current and basic standards', 'Current: work as it is today. Basic: unchanged for years, to show trends.', 'A cost shown as a percentage of a nine-year-old standard.', 'Controlling this month by a basic standard.'),
  card('c3', 'Standard quantity when input is lost', 'Output ÷ (1 − loss as a share of input).', '90 kg ÷ 90% = 100 kg.', 'Adding 10% to the output: 99 kg.'),
  card('c3', 'Standard price when prices are rising', 'An average for the period, weighted by the quantities to be bought.', '9,000 kg at ₹ 40 and 3,000 kg at ₹ 60: ₹ 45.', 'Taking the simple average, ₹ 50.'),
  card('c4', 'Management by exception', 'Only variances beyond a set limit are studied, adverse or favourable.', 'Limit 5%: a saving of 9% is reported.', 'Reporting only the overspending.'),
  card('c4', 'Limits of standard costing', 'It costs time, dates quickly, suits repeated work, and may discourage if the standard is too hard.', 'A repair shop has few repeated jobs.', 'Listing only the benefits.'),
  card('c5', 'Material cost variance', 'Standard cost of the actual output − actual cost. It equals price + usage.', '₹ 64,000 − ₹ 67,050 = ₹ 3,050 adverse.', 'Using the standard cost of the planned output.'),
  card('c5', 'Material usage variance', 'Standard price × (standard quantity for the output − actual quantity). It equals mix + yield.', '50 kg too many × ₹ 50 = ₹ 2,500 adverse.', 'Valuing the quantity at the price paid.'),
  card('c6', 'Material price variance', 'Actual quantity × (standard price − actual price).', '850 × (₹ 50 − ₹ 48) = ₹ 1,700 favourable.', 'Using the standard quantity.'),
  card('c6', 'Price variance: on use or on purchase?', 'On purchase, use the quantity bought. On use, use the quantity used. They agree only when the two quantities are the same.', '1,500 kg bought, 1,250 used, ₹ 1 dearer: ₹ 1,500 or ₹ 1,250 adverse.', 'Not saying which was chosen.'),
  card('c7', 'Material mix variance', 'Standard price × (actual total in the standard mix − actual quantity), added over the materials.', '₹ 200 favourable and ₹ 500 adverse: ₹ 300 adverse.', 'Comparing with the standard quantity for the output.'),
  card('c7', 'Can one material have a mix variance?', 'No. With one material, or with parts that cannot replace each other, stop at the usage variance.', 'A bicycle needs one frame, whatever its price.', 'Working out a mix for frames and wheels.'),
  card('c8', 'Material yield variance', '(Standard input for the output − actual input) × average standard price of the standard mix.', '(2,000 − 2,100) × ₹ 32 = ₹ 3,200 adverse.', 'Taking the normal loss as a variance.'),
  card('c8', 'Yield worked from the output', '(Actual output − standard output of the input) × standard material cost of a unit of output.', '(1,800 − 1,890) × ₹ 3,200 ÷ 90 = ₹ 3,200 adverse.', 'Valuing output at the cost of input.'),
];

// ---------------------------------------------------------------- hand-written questions

const written: WrittenQuestion[] = [
  {
    conceptId: 'c3',
    difficulty: 'easy',
    text: 'Prices of copper are expected to rise evenly through the year, and a firm buys the same quantity each month. It sets the average expected price of the year as its standard. If all goes as expected, what will the price variances look like?',
    hints: ['Compare the price in April with the average, and then the price in March.'],
    working: 'In the first half the price is below the average, so the variances are favourable. In the second half it is above, so they are adverse. Over the year they cancel.',
    explanation: 'Favourable first and adverse later, with no variance over the whole year. Nobody has bought well or badly: the pattern comes from the way the standard was set.',
    choices: [
      ['Adverse in every month', 'Took today’s price as the standard.', 'The standard is the average of the year, which lies above the early prices.', 'key'],
      ['Nil in every month', 'Thought that the standard follows the market from month to month.', 'The standard stays the same while the price rises.'],
      'Favourable at first, and adverse later',
      ['Adverse at first, and favourable later', 'Turned the pattern round.', 'The early prices are the lower ones.'],
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'medium',
    text: 'For three months the usage variance of cloth in a shirt factory has been favourable by 9% of standard. The limit for reports is 5%. Returns of shirts by shops have also gone up. What should the manager do first?',
    hints: ['Can a saving be bad news?'],
    working: 'The variance is beyond the limit, so it is an exception. Together with the returns, it may mean that seams or sizes have been cut short.',
    explanation: 'Find out how the cloth was saved. A favourable variance beyond the limit is studied like an adverse one, and here quality may have paid for it.',
    choices: [
      ['Nothing, since the variance is favourable', 'Took a favourable variance as good news in any case.', 'It is beyond the limit, and the returns point to a problem.', 'key'],
      ['Reward the cutters for the saving', 'Judged by one figure alone.', 'The saving may be the cause of the returns.'],
      ['Lower the standard quantity by 9%', 'Changed the standard before knowing the cause.', 'If quality was cut, the lower quantity would be wrong.'],
      'Find out how the cloth was saved',
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'medium',
    text: 'A firm budgeted 1,000 units but made 900. Material cost ₹ 46,000, and the standard is ₹ 50 a unit. The manager reports a favourable variance of ₹ 4,000. What is the material cost variance?',
    hints: ['How many units did the ₹ 46,000 pay for?'],
    working: 'Standard cost of 900 units: 900 × ₹ 50 = ₹ 45,000. Actual cost ₹ 46,000. The variance is ₹ 1,000 adverse.',
    explanation: '₹ 1,000 adverse. The manager compared the cost of 900 units with the standard for 1,000. Making fewer units is not a saving.',
    choices: [
      '₹ 1,000 adverse',
      ['₹ 4,000 favourable', 'Used the standard cost of the budgeted output.', 'The money was spent on 900 units, so the standard must be for 900.', 'key'],
      ['₹ 1,000 favourable', 'Read the direction the wrong way round.', 'The actual cost is above the standard.'],
      ['₹ 5,000 adverse', 'Took the standard cost of the units not made.', 'Units that were not made used no material.'],
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'complex',
    text: 'A sweet maker put in less ghee and more oil than the recipe says. The mix variance is ₹ 6,000 favourable, and the yield variance ₹ 7,500 adverse, because more sweets broke. Prices were at standard. What do the two say together?',
    hints: ['What did the change of mix cost or save in the end?'],
    working: 'Mix ₹ 6,000 favourable and yield ₹ 7,500 adverse give a usage variance of ₹ 1,500 adverse.',
    explanation: 'The cheaper mix lost more than it saved: ₹ 1,500 adverse in all. The two variances have one cause and must be read together.',
    choices: [
      ['The mix was a good choice, and the breakage is a separate matter', 'Read each variance by itself.', 'The breakage came from the change of mix.', 'key'],
      ['The two cancel, so the recipe makes no difference', 'Did not compare the amounts.', '₹ 7,500 is more than ₹ 6,000.'],
      'The cheaper mix cost ₹ 1,500 more than it saved',
      ['The usage variance is ₹ 13,500 adverse', 'Added the amounts without their directions.', 'A favourable variance is set off against an adverse one.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'complex',
    text: 'Material is bought in April and used in June. The buyer paid 8% too much. The firm takes the price variance on the quantity used. What is the main weakness of this?',
    hints: ['When will the manager hear of the high price?'],
    working: 'On use, the variance appears in June. In April and May nothing shows, and the buyer may go on paying too much.',
    explanation: 'The report comes too late to act on. Taking the variance at purchase shows it in April. On the other side, taking it on use lets price and usage add up to the cost variance of the output.',
    choices: [
      ['Price and usage will not add up to the cost variance', 'Gave the weakness of the other way.', 'On use, they do add up.', 'key'],
      'It shows the high price only in June',
      ['The production department gets the blame for the price', 'Mixed up the date with the person who answers for it.', 'It is still a price variance, whenever it is taken.'],
      ['The amount will be larger than if taken at purchase', 'Thought that the date changes the amount.', 'If all of it is used, both ways give the same amount.'],
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

// ---------------------------------------------------------------- ladder

const ladder = [
  lessonLevel(T, 1, 'Lesson: what should it have cost?'),
  cardsLevel(T, 2, 'Cards: standards and the five variances'),
  questionLevel(T, 3, 'recognition', 'Know the standards', 10, 0.8, {
    templateIds: ['C25.which-figure-is-meant', 'C25.kinds-of-standard', 'C25.tf-kinds-of-standard', 'C25.true-standards-budgets-estimates'],
    handwrittenIds: hwIds(T, 1),
  }),
  questionLevel(T, 4, 'practice', 'First figures', 10, 0.7, { kinds: ['mcq'], difficulty: ['easy'] }),
  questionLevel(T, 5, 'guided', 'Price and usage', 8, 0.7, {
    templateIds: ['C25.material-cost-variance', 'C25.material-usage-variance', 'C25.price-variance-on-use', 'C25.price-variance-on-purchase'],
  }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Setting standards and using them', 10, 0.7, {
    templateIds: ['C25.true-setting-standards', 'C25.true-uses-and-limits', 'C25.variances-to-report', 'C25.usage-of-two-materials', 'C25.amount-paid-worked-back', 'C25.quantity-used-worked-back'],
    handwrittenIds: hwIds(T, 2, 3),
  }),
  questionLevel(T, 7, 'medium', 'Mix and yield', 10, 0.7, {
    templateIds: ['C25.quantity-in-the-standard-mix', 'C25.mix-of-two-materials', 'C25.yield-from-the-loss', 'C25.which-variance-shows-it'],
  }),
  questionLevel(T, 8, 'complex', 'Harder questions', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 4, 5) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 180 }),
];

const glossary = [
  { term: 'Standard cost', definition: 'What a unit of output should cost, fixed in advance for stated conditions of work.' },
  { term: 'Variance', definition: 'The difference between a standard figure and the actual one.' },
  { term: 'Adverse', definition: 'Said of a variance that lowers profit: for a cost, actual above standard.' },
  { term: 'Favourable', definition: 'Said of a variance that raises profit: for a cost, actual below standard.' },
  { term: 'Attainable standard', definition: 'A standard for efficient work that allows for losses which cannot be avoided.' },
  { term: 'Ideal standard', definition: 'A standard for perfect work, with no loss or stop of any kind.' },
  { term: 'Basic standard', definition: 'A standard kept unchanged for years, used to show trends.' },
  { term: 'Management by exception', definition: 'Giving time only to results that differ from plan by more than a set limit.' },
  { term: 'Standard quantity', definition: 'The input that the actual output should have needed, normal loss included.' },
  { term: 'Revised standard quantity', definition: 'The total quantity actually used, split in the standard proportions.' },
  { term: 'Mix variance', definition: 'The part of the usage variance that comes from using materials in other proportions than planned.' },
  { term: 'Yield variance', definition: 'The part of the usage variance that comes from more or less output than the total input should give.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P08',
    unitId: 'P08-M6',
    unitTitle: 'Cost accounting techniques',
    title: 'Standard costing and material variances',
    summary:
      'What a unit should cost and why the actual cost differs: standard, estimated and budgeted costs, kinds of standard and how to set them, benefits and limits, management by exception, and the material cost, price, usage, mix and yield variances, with the price variance on use and on purchase.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
