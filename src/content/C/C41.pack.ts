/**
 * C41 Fixed overhead variances: the topic pack. The standard rate and overheads absorbed, the cost, expenditure
 * and volume variances, volume split into efficiency, capacity and calendar, hours or units, names, and causes.
 */
import { fixedOverhead } from '@/engine/costing/overheadSales';
import { formatRupees as r } from '@/engine/math/money';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from './costing.helpers';

const T = 'C41';

const concepts: Concept[] = [
  { id: 'c1', title: 'Standard rate, budgeted and absorbed', oneLiner: 'A fixed sum is turned into a rate for one level of output, and the output made absorbs overheads at that rate.', links: ['c2', 'c3'] },
  { id: 'c2', title: 'Expenditure variance', oneLiner: 'Budgeted fixed overheads − fixed overheads incurred, whatever the output.', links: ['c1', 'c3'] },
  { id: 'c3', title: 'Volume variance', oneLiner: 'Overheads absorbed by the output − budgeted overheads.', links: ['c1', 'c4', 'c5'] },
  { id: 'c4', title: 'Efficiency variance', oneLiner: 'Standard hours for the output − hours worked, at the fixed rate.', links: ['c3', 'c5'] },
  { id: 'c5', title: 'Capacity variance', oneLiner: 'Hours worked − budgeted hours, at the fixed rate.', links: ['c3', 'c4', 'c6'] },
  { id: 'c6', title: 'Calendar variance and revised hours', oneLiner: 'The effect of more or fewer working days, taken out of the capacity variance.', links: ['c5'] },
  { id: 'c7', title: 'Units or hours, ratios and names', oneLiner: 'Both bases give the same volume variance, and the control ratios say the same in percentages.', links: ['c3', 'c4', 'c5'] },
  { id: 'c8', title: 'Causes and what they mean', oneLiner: 'Expenditure is about rupees spent; volume is about how well the plant was used.', links: ['c2', 'c3'] },
];

// ---------------------------------------------------------------- the worked example

/** Malnad Toys, one month: 30 workers, 8 hours a day. */
export const MONTH = { workers: 30, shift: 8, days: 25, open: 24, per: 3, budget: 2_40_000, made: 1870, worked: 5500, spent: 2_46_000 } as const;
const hours = MONTH.workers * MONTH.shift * MONTH.days;
const possible = MONTH.workers * MONTH.shift * MONTH.open;
const rate = MONTH.budget / hours;
const standard = MONTH.made * MONTH.per;
export const V = fixedOverhead({ rate, budgetedHours: hours, possibleHours: possible, standardHours: standard, hoursWorked: MONTH.worked, actual: MONTH.spent });
const n = (x: number) => r(x).replace('₹ ', '');
const way = (x: number) => `${r(Math.abs(x))} ${x > 0 ? 'favourable' : 'adverse'}`;
const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c3',
    difficulty: 'medium',
    text: 'Suppose Malnad Toys had made 2,000 toys and spent ₹ 2,46,000. Which fixed overhead variances would be left?',
    hints: ['How much would 2,000 toys absorb?'],
    working: '2,000 toys × ₹ 120 = ₹ 2,40,000 absorbed, which is the budget. Spending is ₹ 6,000 above it.',
    explanation: 'Volume is nil, because the output is as budgeted. Expenditure, and so the cost variance, is ₹ 6,000 adverse.',
    choices: [
      ['None, as the output is on budget', 'Looked at the output alone.', 'More was spent than budgeted, and output has no effect on that.', 'key'],
      ['Volume ₹ 6,000 adverse, expenditure nil', 'Put the extra spending into volume.', 'Volume compares absorbed with budgeted overheads. Spending plays no part in it.'],
      'Expenditure ₹ 6,000 adverse, volume nil',
      ['Expenditure ₹ 6,000 favourable, volume nil', 'Read the direction the wrong way round.', 'More was spent than budgeted, which is adverse.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'medium',
    text: 'The manager of Malnad Toys did not cause the extra holiday. For how much of the adverse volume variance of ₹ 15,600 should the manager be asked to explain lost working hours?',
    hints: ['Which part of the lost hours has to do with the 24 days on which the plant was open?'],
    working: 'In 24 days 5,760 hours were due and 5,500 were worked. 260 hours × ₹ 40 = ₹ 10,400.',
    explanation: '₹ 10,400, the capacity variance. The calendar variance of ₹ 9,600 comes from the holiday, and efficiency was favourable.',
    choices: [
      ['₹ 15,600', 'Took the whole volume variance.', 'It also holds the holiday and the good pace of work.', 'key'],
      ['₹ 20,000', 'Compared the hours worked with 25 days.', 'One day of 240 hours was a holiday.'],
      ['₹ 9,600', 'Took the calendar variance.', 'That is the very part that the manager could not help.'],
      '₹ 10,400',
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**A fixed sum behind a rate**',
      `Rent, salaries, insurance and depreciation do not ask how many toys are made. Yet each toy has to bear a share of them, so the sum is divided by the output, or the hours, of the budget. Malnad Toys has ${MONTH.workers} workers who work ${MONTH.shift} hours a day. For a month of ${MONTH.days} days it budgeted ${n(hours)} hours, ${n(hours / MONTH.per)} toys at ${MONTH.per} hours each, and fixed overheads of ${r(MONTH.budget)}.`,
      '',
      `**standard rate = budgeted fixed overheads ÷ budgeted hours** = ${r(MONTH.budget)} ÷ ${n(hours)} = **${r(rate)} an hour**, or ${r(rate * MONTH.per)} a toy.`,
      '',
      `This rate is right for one output only. Every toy that is made takes ${r(rate * MONTH.per)} of the overheads with it: they are **absorbed**, or recovered. If fewer toys are made, a part of the rent finds no toy to carry it. That is the new idea in this topic. Variable overheads have nothing like it.`,
    ].join('\n'),
  },
  {
    type: 'example',
    title: 'Worked example: from the amount spent to the amount absorbed',
    md: [
      `In the month a new holiday was declared, so the plant was open for ${MONTH.open} days. ${n(MONTH.worked)} hours were worked, ${n(MONTH.made)} toys were made, and ${r(MONTH.spent)} was spent. The output is worth ${n(MONTH.made)} × ${MONTH.per} = ${n(standard)} standard hours.`,
      '',
      'Write five totals, one below the other. Each step down is one variance: **favourable if the total grows**, adverse if it falls.',
    ].join('\n'),
    table: {
      caption: 'Fixed overheads of the month',
      head: ['Total', 'Working', '₹', 'Change from the line above'],
      rows: [
        ['1. Incurred', 'From the ledger', n(MONTH.spent), 'Start'],
        ['2. Budgeted', `${n(hours)} × ${r(rate)}`, n(V.budget), `Expenditure: ${way(V.expenditure)}`],
        ['3. Budgeted for the days worked', `${n(possible)} × ${r(rate)}`, n(possible * rate), `Calendar: ${way(V.calendar)}`],
        ['4. For the hours worked', `${n(MONTH.worked)} × ${r(rate)}`, n(MONTH.worked * rate), `Capacity: ${way(V.capacity)}`],
        ['5. Absorbed by the output', `${n(standard)} × ${r(rate)}`, n(V.absorbed), `Efficiency: ${way(V.efficiency)}`],
      ],
    },
  },
  {
    type: 'steps',
    title: 'The same by formula',
    steps: [
      { title: 'Cost variance (line 5 − line 1)', md: `Overheads absorbed − overheads incurred = ${r(V.absorbed)} − ${r(MONTH.spent)} = **${way(V.cost)}**. It is the under-absorption of the month.` },
      { title: 'Expenditure variance (2 − 1)', md: `Budgeted − incurred = **${way(V.expenditure)}**. The output has no say in it.` },
      { title: 'Volume variance (5 − 2)', md: `Absorbed − budgeted = ${r(V.absorbed)} − ${r(V.budget)} = **${way(V.volume)}**. What was spent has no say in it.` },
      { title: 'Efficiency variance (5 − 4)', md: `(Standard hours for the output − hours worked) × rate = (${n(standard)} − ${n(MONTH.worked)}) × ${r(rate)} = ${way(V.efficiency)}.` },
      { title: 'Capacity variance (4 − 3)', md: `(Hours worked − hours budgeted for the days worked) × rate = (${n(MONTH.worked)} − ${n(possible)}) × ${r(rate)} = ${way(V.capacity)}.` },
      { title: 'Calendar variance (3 − 2)', md: `(${MONTH.open} days − ${MONTH.days} days) × ${MONTH.workers * MONTH.shift} hours × ${r(rate)} = ${way(V.calendar)}.` },
      { title: 'Two checks', md: 'Efficiency + capacity + calendar = volume. Expenditure + volume = cost.' },
    ],
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'text',
    md: [
      '**State your basis**',
      'The same words are used for different sums, so say what you compare.',
      `- **With or without a calendar variance.** If the change in days is not shown apart, capacity is measured against the ${n(hours)} hours of the budget: (${n(MONTH.worked)} − ${n(hours)}) × ${r(rate)} = ₹ 20,000 adverse. That is capacity and calendar in one. Never report ₹ 20,000 **and** a calendar variance: the holiday would be counted twice.`,
      `- **Hours or units.** On units, volume is (${n(MONTH.made)} − 2,000) × ${r(rate * MONTH.per)} = ${way(V.volume)}, as before. Hours are needed only to split it. On units, efficiency compares the output with what the hours worked should have yielded.`,
      '- **Names.** The expenditure variance is also called the budget or spending variance. The cost variance is the over- or under-absorption. The capacity variance is also called the idle capacity variance, and what is left of it when the calendar is shown apart the revised capacity variance.',
      '- **A part of a year.** If the budget is for a year, bring overheads and output to the period first. State whether it is a twelfth, or a number of weeks or days.',
      '',
      '**The control ratios say the same**',
      `Efficiency ratio: ${n(standard)} ÷ ${n(MONTH.worked)} = 102%. Activity ratio: ${n(standard)} ÷ ${n(hours)} = 93.5%. So 6.5% of ${r(MONTH.budget)} was not absorbed: ${way(V.volume)}. The activity ratio − 100%, times the budget, is always the volume variance.`,
    ].join('\n'),
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'steps',
    title: 'Working back to a missing figure',
    steps: [
      { title: 'Output', md: `Incurred + a favourable or − an adverse cost variance = absorbed: ${r(MONTH.spent)} − ${r(-V.cost)} = ${r(V.absorbed)}. Divide by ${r(rate * MONTH.per)}: ${n(MONTH.made)} toys.` },
      { title: 'Budget', md: `Incurred, moved by the expenditure variance: ${r(MONTH.spent)} − ${r(-V.expenditure)} = ${r(V.budget)}.` },
      { title: 'A missing variance', md: 'Use the two checks. If four of the six are known in the right places, the others follow.' },
      { title: 'Hours', md: `Each variance ÷ the rate is a number of hours. ${way(V.efficiency)} ÷ ${r(rate)} is 110 hours saved.` },
    ],
  },
  {
    type: 'table',
    table: {
      caption: 'Where to look for the cause',
      head: ['Variance', 'Common causes', 'First person to ask'],
      rows: [
        ['Expenditure', 'A rise in rent, salaries or insurance; repairs put off or brought forward', 'Whoever signs for the cost; often the head office'],
        ['Efficiency', 'Skill, methods, material and machines, or a wrong standard time', 'Whoever answers for labour efficiency'],
        ['Capacity', 'Lack of orders, breakdowns, no power, a strike, overtime', 'Sales, maintenance or the works manager, by cause'],
        ['Calendar', 'Holidays that were added, moved or cancelled', 'Nobody: it is reported and left alone'],
      ],
    },
  },
  {
    type: 'why',
    md: [
      '**Has a firm with an adverse volume variance lost that money?**',
      `Not in cash. The rent would have been ${r(MONTH.budget)} with 1,870 toys or with 2,000. The volume variance says that the plant was **used less than planned**, and puts a figure on it so that somebody asks why.`,
      '',
      'It is not a measure of lost profit either. A toy that is not made and sold loses its contribution, which may be more or less than its share of the rent. A volume variance can also be made to look good by filling the store with toys that nobody has ordered. Read it beside the order book.',
    ].join('\n'),
  },
];

// ---------------------------------------------------------------- cards

const card = cardMaker(T);

const cards = [
  card('c1', 'Standard fixed overhead rate', 'Budgeted fixed overheads ÷ budgeted hours (or budgeted units). It is right for one level of output only.', '₹ 2,40,000 ÷ 6,000 hours = ₹ 40 an hour.', 'Dividing the overheads incurred by the hours worked.'),
  card('c1', 'Fixed overheads absorbed', 'Standard hours for the output made × standard rate, or units made × rate a unit. Also called overheads recovered.', '1,870 toys × 3 hours × ₹ 40 = ₹ 2,24,400.', 'Using the hours worked.'),
  card('c1', 'Fixed overhead cost variance', 'Overheads absorbed − overheads incurred. It is the over- or under-absorption, and equals expenditure + volume.', '₹ 2,24,400 − ₹ 2,46,000 = ₹ 21,600 adverse.', 'Comparing budget and actual: that is only a part of it.'),
  card('c2', 'Fixed overhead expenditure variance', 'Budgeted fixed overheads − fixed overheads incurred. Also called the budget or spending variance.', '₹ 2,40,000 − ₹ 2,46,000 = ₹ 6,000 adverse.', 'Changing the budget for the hours worked, as with variable overheads.'),
  card('c2', 'Fixed and variable overheads: the allowance', 'Variable: hours worked × rate. Fixed: the budget, whatever the hours.', 'A slack month brings less power cost but the same rent.', 'Using one rule for both.'),
  card('c3', 'Fixed overhead volume variance', 'Overheads absorbed − budgeted overheads, or (output − budgeted output) × rate a unit.', '(1,870 − 2,000) × ₹ 120 = ₹ 15,600 adverse.', 'Bringing the amount spent into it.'),
  card('c3', 'Why volume variances arise', 'The rate shares a fixed sum over the budgeted output. At another output the shares do not add up to the sum.', '130 toys fewer leave 130 × ₹ 120 without a carrier.', 'Taking it for money spent.'),
  card('c4', 'Fixed overhead efficiency variance', '(Standard hours for the output − hours worked) × standard rate.', '(5,610 − 5,500) × ₹ 40 = ₹ 4,400 favourable.', 'Using the budgeted hours.'),
  card('c5', 'Fixed overhead capacity variance', '(Hours worked − budgeted hours) × standard rate. More hours than budgeted are favourable.', 'With 25 days: (5,500 − 6,000) × ₹ 40 = ₹ 20,000 adverse.', 'Calling extra hours adverse because labour hours cost money.'),
  card('c5', 'Slow running or standing still?', 'A machine that stands still loses capacity. A machine that runs slowly loses efficiency.', 'Breakdown: capacity. Blunt tool: efficiency.', 'Counting slow hours as capacity lost.'),
  card('c6', 'Calendar variance', '(Days worked − budgeted days) × hours a day × standard rate.', '(24 − 25) × 240 × ₹ 40 = ₹ 9,600 adverse.', 'Dividing the budget by the days really worked.'),
  card('c6', 'Capacity when the calendar is shown apart', 'Compare the hours worked with the hours budgeted for the days really worked (the revised budgeted hours).', '(5,500 − 5,760) × ₹ 40 = ₹ 10,400 adverse.', 'Keeping the first budgeted hours, so that the holiday counts twice.'),
  card('c7', 'Volume variance from the activity ratio', 'Budgeted overheads × (activity ratio − 100%). Activity = capacity ratio × efficiency ratio.', '₹ 2,40,000 × (93.5% − 100%) = ₹ 15,600 adverse.', 'Using the capacity ratio alone.'),
  card('c7', 'The two sums that must agree', 'Efficiency + capacity + calendar = volume. Expenditure + volume = cost.', '4,400 − 10,400 − 9,600 = − 15,600.', 'Adding all six variances.'),
  card('c8', 'Who answers for a capacity variance?', 'It depends on the cause: sales for a lack of orders, maintenance for breakdowns, nobody in the plant for a power cut in the town.', 'Three weeks with one shift, as orders were short.', 'Sending every adverse volume variance to the foreman.'),
];

// ---------------------------------------------------------------- hand-written questions

const written: WrittenQuestion[] = [
  {
    conceptId: 'c8',
    difficulty: 'easy',
    text: 'A pump factory made more pumps than budgeted and spent exactly the budgeted fixed overheads. What does its fixed overhead report show?',
    hints: ['Take spending first, then output.'],
    working: 'Spending equals the budget: no expenditure variance. More pumps absorb more than the budget: volume is favourable.',
    explanation: 'Expenditure nil, volume favourable, and so the cost variance is favourable too: overheads are over-absorbed.',
    choices: [
      ['Expenditure favourable, volume nil', 'Expected more output to change the allowance for spending.', 'The allowance for fixed overheads is the budget, whatever the output.', 'key'],
      'Expenditure nil, volume favourable',
      ['Expenditure nil, volume adverse', 'Took more output for more cost.', 'More units carry the same fixed sum.'],
      ['No variance of any kind', 'Looked at the spending alone.', 'The output absorbed more than was spent.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'medium',
    text: 'A plant worked more hours than budgeted and still made exactly the budgeted output. It had the budgeted number of working days. Which statement about its volume variance is right?',
    hints: ['What is volume when output equals the budget?', 'Two parts that add up to nil must have opposite directions.'],
    working: 'Output as budgeted: volume is nil. More hours: capacity is favourable. The output needed fewer hours than were worked: efficiency is adverse by the same amount.',
    explanation: 'Volume is nil because a favourable capacity variance and an adverse efficiency variance cancel. A nil total may hide two things that deserve a question.',
    choices: [
      ['It is favourable, since more hours were worked', 'Took the hours for the output.', 'Overheads are absorbed by output. Extra hours alone absorb nothing.', 'key'],
      ['It is nil, and so are capacity and efficiency', 'Took a nil total for nil parts.', 'The extra hours show in both parts, with opposite directions.'],
      ['It is adverse, since the extra hours cost wages', 'Mixed in the cost of labour.', 'Wages have variances of their own.'],
      'It is nil: capacity is favourable and efficiency adverse',
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'medium',
    text: 'Two trainees work out the volume variance of a biscuit factory. One uses tins and a rate a tin. The other uses standard hours and a rate an hour. Both rates come from the same budget. What should they find?',
    hints: ['How is the rate a tin linked with the rate an hour?'],
    working: 'Rate a tin = hours a tin × rate an hour. So (tins made − tins budgeted) × rate a tin is the same sum as the gap in standard hours × the rate an hour.',
    explanation: 'The same amount. The basis matters only when volume is split, as this needs the hours worked.',
    choices: [
      'The same amount on both bases',
      ['More on hours, since hours were lost as well', 'Mixed up standard hours with hours worked.', 'Standard hours follow the tins made. Lost hours do not enter the volume variance.', 'key'],
      ['More on tins, since the rate a tin is larger', 'Looked at the rate and not at the number.', 'There are more hours than tins, by the same factor.'],
      ['Two amounts whose difference is the efficiency variance', 'Gave the difference a meaning.', 'There is no difference: efficiency is a part of both.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'complex',
    text: 'A report on a dairy plant shows these fixed overhead variances: efficiency ₹ 3,000 favourable, capacity ₹ 14,000 adverse, calendar ₹ 8,000 adverse and volume ₹ 11,000 adverse. The volume variance is known to be right. What is the most likely mistake?',
    hints: ['Add up the parts.', 'By how much are they out, and which figure has that size?'],
    working: '3,000 − 14,000 − 8,000 = − 19,000, not − 11,000. The parts are out by ₹ 8,000, the calendar variance. Capacity was measured against the original budgeted hours, so it holds the lost days already.',
    explanation: 'The lost days are counted twice. With the calendar shown apart, capacity should be ₹ 6,000 adverse.',
    choices: [
      ['The efficiency variance should be adverse', 'Changed a direction without testing it.', 'Then the parts would add up to ₹ 25,000 adverse, further away than before.'],
      ['The expenditure variance has been left out', 'Looked for spending inside volume.', 'Expenditure is not a part of the volume variance.', 'key'],
      'Capacity still includes the days that were lost',
      ['The calendar variance should be favourable', 'Changed the direction to close the gap.', 'It would give ₹ 3,000 adverse, which is not the volume variance.'],
    ],
  },
  {
    conceptId: 'c8',
    difficulty: 'complex',
    text: 'In the last month of the year a manager lets the plant run at full speed, although the store is full and orders are falling. The fixed overhead volume variance turns ₹ 60,000 favourable. What should the owner make of it?',
    hints: ['Did the firm spend less, or earn more?', 'Where are the overheads that the extra units absorbed?'],
    working: 'The rent and the salaries are as before. ₹ 60,000 of them was charged to units that lie in the store, so it is carried into the next year as part of the stock.',
    explanation: 'Nothing has been earned yet. The variance shows a well-used plant, but the goods may stay unsold.',
    choices: [
      ['₹ 60,000 less was spent on fixed overheads', 'Took absorption for a saving.', 'Spending shows in the expenditure variance, and it did not change.', 'key'],
      'Overheads were moved into stock, and nothing is earned yet',
      ['₹ 60,000 of cash was gained by using the plant fully', 'Took a book figure for cash.', 'Making goods for stock costs cash for material and wages.'],
      ['The standard rate must have been set too high', 'Looked for a fault in the standard.', 'The rate rests on the budget. The output was simply higher.'],
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

// ---------------------------------------------------------------- ladder

const ladder = [
  lessonLevel(T, 1, 'Lesson: a fixed sum behind a rate'),
  cardsLevel(T, 2, 'Cards: fixed overhead variances'),
  questionLevel(T, 3, 'recognition', 'Which variance is it?', 10, 0.8, {
    templateIds: ['C41.which-variance-shows-it', 'C41.true-names-and-sums', 'C41.match-the-totals', 'C41.tf-expenditure-and-capacity'],
    handwrittenIds: hwIds(T, 1),
  }),
  questionLevel(T, 4, 'practice', 'Six variances, one at a time', 10, 0.7, { kinds: ['mcq'], difficulty: ['easy'] }),
  questionLevel(T, 5, 'guided', 'Capacity and the calendar', 8, 0.7, {
    templateIds: ['C41.capacity-variance', 'C41.calendar-variance', 'C41.capacity-apart-from-the-calendar', 'C41.capacity-from-a-log'],
  }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Volume and its parts', 10, 0.7, {
    templateIds: ['C41.volume-for-a-part-of-the-year', 'C41.true-volume', 'C41.efficiency-in-units', 'C41.capacity-from-a-log'],
    handwrittenIds: hwIds(T, 2),
  }),
  questionLevel(T, 7, 'medium', 'Units, ratios and causes', 10, 0.7, {
    templateIds: ['C41.volume-from-two-ratios', 'C41.efficiency-in-units', 'C41.true-causes', 'C41.tf-expenditure-and-capacity'],
    handwrittenIds: hwIds(T, 3),
  }),
  questionLevel(T, 8, 'complex', 'Harder questions', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 4, 5) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 180 }),
];

const glossary = [
  { term: 'Fixed overheads', definition: 'Indirect costs that stay the same in total when output changes within the usual range, such as rent and salaries.' },
  { term: 'Standard fixed overhead rate', definition: 'Budgeted fixed overheads divided by the budgeted hours or the budgeted units.' },
  { term: 'Fixed overhead cost variance', definition: 'Overheads absorbed by the output less overheads incurred: the over- or under-absorption.' },
  { term: 'Fixed overhead expenditure variance', definition: 'Budgeted fixed overheads less overheads incurred; also called the budget variance.' },
  { term: 'Fixed overhead volume variance', definition: 'Overheads absorbed by the output less budgeted overheads.' },
  { term: 'Fixed overhead efficiency variance', definition: 'The part of volume that comes from more or less output from the hours worked.' },
  { term: 'Capacity variance', definition: 'The part of volume that comes from working more or fewer hours than budgeted.' },
  { term: 'Calendar variance', definition: 'The part of volume that comes from more or fewer working days than budgeted.' },
  { term: 'Revised budgeted hours', definition: 'The hours budgeted for the number of days that were really worked.' },
  { term: 'Activity ratio', definition: 'Standard hours for the output as a percentage of the budgeted hours; also called the volume ratio.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P12',
    unitId: 'P12-M6',
    unitTitle: 'Standard costing and variance analysis',
    title: 'Fixed overhead variances',
    summary:
      'Why fixed overheads are over- or under-absorbed: the standard rate, the cost, expenditure and volume variances, volume split into efficiency, capacity and calendar, hours against units as a basis, the control ratios, figures worked back, and causes.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
