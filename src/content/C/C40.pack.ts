/**
 * C40 Variable overhead variances: the topic pack. The standard rate and the overhead allowed, the cost,
 * expenditure and efficiency variances, the choice of basis, the link with labour hours, and causes.
 */
import { variableOverhead } from '@/engine/costing/overheadSales';
import { formatRupees as r } from '@/engine/math/money';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from './costing.helpers';

const T = 'C40';

const concepts: Concept[] = [
  { id: 'c1', title: 'Standard rate and overhead allowed', oneLiner: 'Budgeted variable overheads ÷ budgeted hours gives the rate; the rate × standard hours is what the output may cost.', links: ['c2', 'c5'] },
  { id: 'c2', title: 'Variable overhead cost variance', oneLiner: 'Overheads allowed for the output − overheads incurred.', links: ['c1', 'c3', 'c4'] },
  { id: 'c3', title: 'Expenditure variance', oneLiner: 'What the hours worked should have cost in variable overheads − what was spent.', links: ['c2', 'c4', 'c7'] },
  { id: 'c4', title: 'Efficiency variance', oneLiner: 'Hours saved or lost for the output, at the standard variable overhead rate.', links: ['c2', 'c3', 'c6'] },
  { id: 'c5', title: 'Units, labour hours or machine hours', oneLiner: 'The basis decides which variances can be found, and each kind of overhead may have its own.', links: ['c1', 'c4'] },
  { id: 'c6', title: 'The link with labour hours', oneLiner: 'The same hours lie behind labour efficiency and overhead efficiency, which helps in working back.', links: ['c4', 'c7'] },
  { id: 'c7', title: 'Causes and responsibility', oneLiner: 'Expenditure is about the cost of an hour, efficiency about the number of hours.', links: ['c3', 'c4'] },
];

// ---------------------------------------------------------------- the worked example

/** Sharavati Fans, one month. */
export const MONTH = { planned: 1000, made: 900, per: 4, budget: 60_000, worked: 3750, paid: 3800, spent: 59_100, wage: 90 } as const;
const rate = MONTH.budget / (MONTH.planned * MONTH.per);
const standard = MONTH.made * MONTH.per;
export const V = variableOverhead({ rate, standardHours: standard, hoursWorked: MONTH.worked, actual: MONTH.spent });
const n = (x: number) => r(x).replace('₹ ', '');
const way = (x: number) => `${r(Math.abs(x))} ${x > 0 ? 'favourable' : 'adverse'}`;
const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c3',
    difficulty: 'medium',
    text: 'The works manager of Sharavati Fans says: “We budgeted ₹ 60,000 and spent ₹ 59,100. We saved ₹ 900.” What is the best reply?',
    hints: ['For how many hours was the ₹ 60,000 meant?'],
    working: 'The ₹ 60,000 was for 4,000 hours. For the 3,750 hours worked, 3,750 × ₹ 15 = ₹ 56,250 was allowed. ₹ 59,100 was spent.',
    explanation: 'The shop overspent by ₹ 2,850. It worked fewer hours than planned, so it should have needed less.',
    choices: [
      ['It is right: ₹ 900 was saved', 'Compared the spending with a budget for other hours.', 'Variable overheads should fall when fewer hours are worked.', 'key'],
      'It overspent by ₹ 2,850 for the hours it worked',
      ['It overspent by ₹ 5,100 for the hours it worked', 'Used the standard hours for the output.', 'That is the whole cost variance, with the effect of slow work in it.'],
      ['It saved ₹ 2,250 by working fewer hours', 'Took the lost hours for hours saved.', 'The output should have taken 3,600 hours, and it took 150 more.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'medium',
    text: 'The standard wage at Sharavati Fans is ₹ 90 an hour. The month had 150 hours of slow work. What did they cost in wages and variable overheads together, at standard rates?',
    hints: ['Each lost hour brings two costs.'],
    working: '150 × ₹ 90 = ₹ 13,500 of wages and 150 × ₹ 15 = ₹ 2,250 of variable overheads.',
    explanation: '₹ 15,750. Labour efficiency and variable overhead efficiency come from the same 150 hours.',
    choices: [
      ['₹ 13,500', 'Stopped at the wages.', 'Power, oil and stores were used in those hours too.', 'key'],
      ['₹ 2,250', 'Stopped at the overheads.', 'The workers were paid for those hours too.'],
      ['₹ 11,250', 'Took one cost off the other.', 'Both are adverse, so they add up.'],
      '₹ 15,750',
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**Costs that follow the work**',
      'Power, cutting oil, small stores and the pay of helpers grow when a shop works more and shrink when it works less. These are its **variable overheads**. Nobody can say how much oil went into one ceiling fan, so they are charged through a rate that is fixed in advance:',
      '',
      '**standard rate = budgeted variable overheads ÷ budgeted hours**',
      '',
      `Sharavati Fans budgeted ${n(MONTH.planned)} fans at ${MONTH.per} hours each and variable overheads of ${r(MONTH.budget)}. That is ${n(MONTH.planned * MONTH.per)} hours, so the rate is **${r(rate)} an hour**, or ${r(rate * MONTH.per)} a fan. In the month it made ${n(MONTH.made)} fans in ${n(MONTH.worked)} hours and spent ${r(MONTH.spent)}.`,
      '',
      'Forget the ₹ 60,000 now. It was for another output. What is allowed for variable overheads always moves with the work: with the **output made**, or with the **hours worked**. The gap between these two allowances is what this topic is about.',
    ].join('\n'),
  },
  {
    type: 'example',
    title: 'Worked example: three totals, two variances',
    md: [
      `The output is worth ${n(MONTH.made)} × ${MONTH.per} = ${n(standard)} standard hours. Write three totals, one below the other, and read the changes.`,
      '',
      `The **expenditure variance** (also called the spending variance) says that each hour cost more than ${r(rate)}. The **efficiency variance** says that the fans took ${n(MONTH.worked - standard)} hours too many. Together they make the **cost variance**: ${r(standard * rate)} − ${r(MONTH.spent)} = ${way(V.cost)}.`,
    ].join('\n'),
    table: {
      caption: 'Variable overheads of the month',
      head: ['Total', 'Working', '₹', 'Change from the line above'],
      rows: [
        ['Overheads incurred', 'From the ledger', n(MONTH.spent), 'Start'],
        ['Allowed for the hours worked', `${n(MONTH.worked)} × ${r(rate)}`, n(MONTH.worked * rate), `Expenditure: ${way(V.expenditure)}`],
        ['Allowed for the output (absorbed)', `${n(standard)} × ${r(rate)}`, n(standard * rate), `Efficiency: ${way(V.efficiency)}`],
      ],
    },
  },
  {
    type: 'steps',
    title: 'The same by formula',
    steps: [
      { title: 'Cost variance', md: `(Standard hours for the output × standard rate) − actual overheads = ${way(V.cost)}.` },
      { title: 'Expenditure variance', md: `(Hours **worked** × standard rate) − actual overheads = ${r(MONTH.worked * rate)} − ${r(MONTH.spent)} = ${way(V.expenditure)}.` },
      { title: 'Efficiency variance', md: `(Standard hours for the output − hours **worked**) × standard rate = (${n(standard)} − ${n(MONTH.worked)}) × ${r(rate)} = ${way(V.efficiency)}.` },
      { title: 'Check', md: 'Expenditure + efficiency = cost variance. There is **no volume variance**: if fewer fans are made, less should be spent, and no fixed sum is left over.' },
    ],
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'text',
    md: [
      '**State your basis**',
      'Three things change the answer, so a careful question settles them, and a careful answer repeats them.',
      '- **Units or hours.** If a firm records only units, it can compare the allowance for the output with the amount spent, and no more. It then reports the whole gap as an expenditure variance. Some books define the expenditure variance on the output even when the hours are known. With Sharavati’s figures that would give ₹ 5,100 and leave no place for efficiency. Use the **hours worked** whenever they are given, and say so.',
      '- **Labour hours or machine hours.** Power follows machine hours, and helpers follow labour hours. A shop may use two rates. Work each kind on its own hours, then add the variances with their directions.',
      `- **Hours paid or worked.** The workers of Sharavati Fans were paid for ${n(MONTH.paid)} hours, but the shop stood still for ${MONTH.paid - MONTH.worked}. A machine at rest uses no power, so take the ${n(MONTH.worked)} hours worked. Idle time is a labour variance only.`,
      '',
      '**Unfinished work** counts too. If fans are half done at the end of the month, change them into complete units first, as in process costing: 40 fans that are 50% complete are worth 20.',
      '',
      '**Mixed overheads** must be split. Suppose a flexible budget allows ₹ 90,000 for 4,000 hours and ₹ 97,500 for 4,500. The rate is ₹ 7,500 ÷ 500 = ₹ 15, and ₹ 30,000 is fixed. Judge the two parts apart.',
    ].join('\n'),
  },
  {
    type: 'steps',
    title: 'Working back to a missing figure',
    steps: [
      { title: 'Find the hours worked', md: `Amount spent, corrected by the expenditure variance, gives the allowance for the hours: ${r(MONTH.spent)} − ${r(-V.expenditure)} = ${r(MONTH.worked * rate)}. Divide by ${r(rate)}: ${n(MONTH.worked)} hours.` },
      { title: 'Go through labour', md: `A labour efficiency variance of ₹ 13,500 adverse at ₹ ${MONTH.wage} an hour means 150 hours lost. At ${r(rate)} they give the overhead efficiency variance.` },
      { title: 'Use the efficiency ratio', md: `Standard hours ÷ hours worked = 3,600 ÷ 3,750 = 96%. So the variance is 4% of ${r(MONTH.worked * rate)}, adverse.` },
      { title: 'Use percentages of the budget', md: `Output was 90% of the plan, and hours 93.75%. The gap, 3.75% of ${r(MONTH.budget)}, is again ${way(V.efficiency)}.` },
    ],
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'table',
    table: {
      caption: 'Where to look for the cause',
      head: ['Variance', 'Common causes', 'First person to ask'],
      rows: [
        ['Expenditure: price of a service', 'A new power tariff, dearer oil or stores, overtime of helpers', 'The buyer or the accounts office; seldom the foreman'],
        ['Expenditure: use of a service', 'Leaks, lights and machines left running, careless use of stores', 'The foreman of the shop'],
        ['Efficiency', 'Slow or quick work, poor material, worn machines, a wrong standard time', 'Whoever answers for labour efficiency: the hours are the same'],
      ],
    },
  },
  {
    type: 'why',
    md: [
      '**Why does slow work show up in the overheads?**',
      'Because the rate is charged by the hour. If a fan takes longer, the lamps burn longer and the motor runs longer. The foreman who looks only at the wages of a lost hour sees ₹ 90. The firm has lost ₹ 105.',
      '',
      'The expenditure variance is kept apart for a different reason. The best of workers cannot stop a rise in the price of power. If the two were reported as one sum, a good month on the shop floor could look like a bad one.',
    ].join('\n'),
  },
];

// ---------------------------------------------------------------- cards

const card = cardMaker(T);

const cards = [
  card('c1', 'Standard variable overhead rate', 'Budgeted variable overheads ÷ budgeted hours (or units, or machine hours). It is set before the period.', '₹ 60,000 ÷ 4,000 hours = ₹ 15 an hour.', 'Dividing the actual overheads by the hours worked.'),
  card('c1', 'Variable overheads absorbed', 'Standard hours for the output made × standard rate. This is what the output should have cost.', '900 fans × 4 hours × ₹ 15 = ₹ 54,000.', 'Keeping the budget for the planned output.'),
  card('c2', 'Variable overhead cost variance', 'Overheads allowed for the output − overheads incurred. It equals expenditure + efficiency.', '₹ 54,000 − ₹ 59,100 = ₹ 5,100 adverse.', 'Comparing the amount spent with the original budget.'),
  card('c2', 'Why is there no volume variance here?', 'Variable overheads should rise and fall with output. If less is made, less is allowed, and nothing is left unrecovered.', '100 fans fewer: ₹ 6,000 less is allowed.', 'Looking for a volume variance as with fixed overheads.'),
  card('c3', 'Variable overhead expenditure variance', '(Hours worked × standard rate) − actual overheads. Also called the spending variance.', '3,750 × ₹ 15 − ₹ 59,100 = ₹ 2,850 adverse.', 'Using the budgeted hours or the standard hours.'),
  card('c3', 'Idle hours and variable overheads', 'If power and stores are used only during work, take the hours worked for both variances. Idle time is a labour variance.', 'Paid 3,800 hours, worked 3,750: use 3,750.', 'Allowing overheads for hours in which nothing ran.'),
  card('c4', 'Variable overhead efficiency variance', '(Standard hours for the output − hours worked) × standard rate.', '(3,600 − 3,750) × ₹ 15 = ₹ 2,250 adverse.', 'Valuing the hours at the rate really spent.'),
  card('c4', 'Overhead efficiency from the efficiency ratio', 'Hours worked × standard rate × (ratio − 100%). Below 100% it is adverse.', '3,750 × ₹ 15 × (96% − 100%) = ₹ 2,250 adverse.', 'Taking the percentage of the amount spent.'),
  card('c5', 'Variable overheads absorbed on units only', 'Allowance = units made × rate a unit. Without hours, the whole gap is reported as expenditure variance.', '900 × ₹ 60 − ₹ 59,100 = ₹ 5,100 adverse.', 'Naming an efficiency variance without any hours.'),
  card('c5', 'Two bases in one shop', 'Work each kind of overhead on its own hours and rate, then add the variances with their directions.', 'Power on machine hours, helpers on labour hours.', 'Adding machine hours and labour hours.'),
  card('c6', 'Labour efficiency and overhead efficiency', 'On the same hours they have the same direction. Overhead efficiency = labour efficiency ÷ standard wage × overhead rate.', '₹ 13,500 ÷ ₹ 90 × ₹ 15 = ₹ 2,250.', 'Thinking that one can be favourable while the other is adverse.'),
  card('c6', 'Hours worked from the expenditure variance', 'Allowance for the hours = amount spent + a favourable or − an adverse expenditure variance. Divide by the standard rate.', '(₹ 59,100 − ₹ 2,850) ÷ ₹ 15 = 3,750 hours.', 'Adding an adverse variance.'),
  card('c7', 'Causes of an expenditure variance', 'The price of power, oil, stores or helpers, or the quantity used in each hour.', 'A leak doubles the oil used in an hour.', 'Blaming slow workers for it.'),
  card('c7', 'Causes of an overhead efficiency variance', 'The causes of labour efficiency: skill, supervision, material, machines, or a wrong standard time.', 'Blunt tools: 150 hours lost.', 'Looking for the cause in the electricity bill.'),
];

// ---------------------------------------------------------------- hand-written questions

const written: WrittenQuestion[] = [
  {
    conceptId: 'c4',
    difficulty: 'easy',
    text: 'A tailoring shop needs 5% more hours than standard for its output. It spends exactly the standard rate of variable overheads on every hour it works. Which variable overhead variances does it have?',
    hints: ['Look at the cost of an hour, then at the number of hours.'],
    working: 'Cost of an hour: as planned, so no expenditure variance. Hours: more than the output should take, so efficiency is adverse.',
    explanation: 'Only an adverse efficiency variance, and the cost variance equals it.',
    choices: [
      ['An adverse expenditure variance only', 'Took more spending in total for a higher cost of an hour.', 'Expenditure compares spending with the allowance for the hours worked, and they agree.', 'key'],
      ['Adverse expenditure and adverse efficiency', 'Counted the extra hours twice.', 'Each hour cost what it should.'],
      'An adverse efficiency variance only',
      ['None, as the rate was at standard', 'Looked at the rate alone.', 'The output took too many hours.'],
    ],
  },
  {
    conceptId: 'c2',
    difficulty: 'medium',
    text: 'A mill made exactly the output it had budgeted, in exactly the budgeted hours. Its power bill was ₹ 8,000 above the budget, and all else was as planned. What does the variable overhead report show?',
    hints: ['Does the choice between budget, hours worked and output matter here?'],
    working: 'Budgeted hours, hours worked and standard hours are the same, so all three allowances are equal. Only the spending differs.',
    explanation: 'Expenditure ₹ 8,000 adverse, efficiency nil, cost ₹ 8,000 adverse. Only when output and hours follow the plan does the original budget serve as a yardstick.',
    choices: [
      ['Efficiency ₹ 8,000 adverse, expenditure nil', 'Put the higher bill down to the hours.', 'The hours were exactly those allowed.', 'key'],
      ['Expenditure and efficiency ₹ 4,000 adverse each', 'Shared the sum between the two.', 'Efficiency compares hours, and there is no gap.'],
      ['No variance, as output was on plan', 'Looked at the output alone.', 'More was spent than the output should have cost.'],
      'Expenditure ₹ 8,000 adverse, efficiency nil',
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'medium',
    text: 'In a machine shop one worker now looks after two machines in place of one. Machine hours for the output stay the same, and labour hours are halved. Power is the main variable overhead. Which basis gives a sensible variance for power, and why?',
    hints: ['Does the power used depend on the workers or on the machines?'],
    working: 'Power depends on the running of the machines. On labour hours, the report would show a large favourable efficiency variance and a large adverse expenditure variance, though nothing happened to the power.',
    explanation: 'Machine hours. The power used follows the running of the machines and not the number of people beside them.',
    choices: [
      ['Labour hours, as they have changed the most', 'Took the change itself as a reason.', 'The change in labour hours has no effect on the power used.', 'key'],
      'Machine hours, as power follows the running of machines',
      ['Units made, as they need no records of time', 'Chose the basis that is least work.', 'It hides whether the machines ran too long.'],
      ['Labour hours, as wages are the largest cost', 'Mixed up the size of a cost with its cause.', 'The basis should be what makes the overhead grow.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'complex',
    text: 'A report shows labour efficiency ₹ 24,000 adverse at a standard wage of ₹ 80 an hour, and variable overhead efficiency ₹ 6,000 favourable at ₹ 20 an hour. Both are based on the same labour hours. What follows?',
    hints: ['How many hours does each figure stand for?'],
    working: '₹ 24,000 ÷ ₹ 80 = 300 hours lost. ₹ 6,000 ÷ ₹ 20 = 300 hours, but shown as saved.',
    explanation: 'One of the two has the wrong direction. The same 300 hours cannot be both lost and saved.',
    choices: [
      ['The shop saved power although it worked slowly', 'Took the efficiency variance for a saving in spending.', 'Spending shows in the expenditure variance. Efficiency compares hours only.', 'key'],
      ['The net loss from slow work is ₹ 18,000', 'Set off two figures that cannot both be right.', 'Lost hours are adverse for both costs.'],
      'One of the two directions must be wrong',
      ['The standard overhead rate must be wrong', 'Looked for the fault in the rate.', 'Both figures give 300 hours, so the rates fit.'],
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'complex',
    text: 'To cut costs, a foreman stopped the weekly oiling of the machines. In the first month the variable overhead expenditure variance was ₹ 3,000 favourable. In the third month the machines ran slowly, and wages and variable overheads showed adverse efficiency variances of ₹ 9,500 in all. How should the first variance be read?',
    hints: ['Set the saving beside what it led to.'],
    working: 'Three months of saving at ₹ 3,000 each: ₹ 9,000. Loss in the third month alone: ₹ 9,500, and it may go on.',
    explanation: 'As a cost put off and not saved. A favourable variance has to be explained just like an adverse one.',
    choices: [
      'As a cost put off, which came back larger as lost hours',
      ['As a real saving, since it is favourable', 'Took favourable for good.', 'The saving is the cause of the later loss.', 'key'],
      ['As a sign that the standard rate is too high', 'Changed the standard to fit a bad habit.', 'The rate was right for machines that are cared for.'],
      ['As a matter for the workers, whose hours rose', 'Blamed those who had to use the dry machines.', 'The decision to stop the oiling was the foreman’s.'],
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

// ---------------------------------------------------------------- ladder

const ladder = [
  lessonLevel(T, 1, 'Lesson: overheads that follow the work'),
  cardsLevel(T, 2, 'Cards: variable overhead variances'),
  questionLevel(T, 3, 'recognition', 'Know the two variances', 10, 0.8, {
    templateIds: ['C40.which-variance-shows-it', 'C40.true-basics', 'C40.overhead-allowed-for-the-output', 'C40.tf-hours-and-overheads'],
    handwrittenIds: hwIds(T, 1),
  }),
  questionLevel(T, 4, 'practice', 'First figures', 10, 0.7, { kinds: ['mcq'], difficulty: ['easy'] }),
  questionLevel(T, 5, 'guided', 'Hours and ratios', 8, 0.7, {
    templateIds: ['C40.expenditure-variance', 'C40.expenditure-with-idle-time', 'C40.efficiency-variance', 'C40.efficiency-from-the-ratio'],
  }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Basis and products', 10, 0.7, {
    templateIds: ['C40.variance-on-units', 'C40.efficiency-of-two-products', 'C40.true-basis', 'C40.expenditure-with-idle-time'],
    handwrittenIds: hwIds(T, 2, 3),
  }),
  questionLevel(T, 7, 'medium', 'Labour hours and causes', 10, 0.7, {
    templateIds: ['C40.efficiency-from-labour', 'C40.true-causes', 'C40.tf-hours-and-overheads', 'C40.efficiency-from-the-ratio'],
  }),
  questionLevel(T, 8, 'complex', 'Harder questions', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 4, 5) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 180 }),
];

const glossary = [
  { term: 'Variable overheads', definition: 'Indirect costs that rise and fall with the work done, such as power for machines, oil and small stores.' },
  { term: 'Standard variable overhead rate', definition: 'Budgeted variable overheads for one hour, unit or machine hour, fixed before the period.' },
  { term: 'Overheads absorbed', definition: 'The overheads charged to the output at the standard rate; also called overheads recovered.' },
  { term: 'Variable overhead cost variance', definition: 'Overheads absorbed by the output less overheads incurred.' },
  { term: 'Variable overhead expenditure variance', definition: 'The allowance for the hours worked less the overheads incurred.' },
  { term: 'Spending variance', definition: 'Another name for the expenditure variance.' },
  { term: 'Variable overhead efficiency variance', definition: 'Hours saved or lost for the output, valued at the standard variable overhead rate.' },
  { term: 'Efficiency ratio', definition: 'Standard hours for the output as a percentage of the hours worked.' },
  { term: 'Basis of absorption', definition: 'The measure on which overheads are charged: units, labour hours or machine hours.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P12',
    unitId: 'P12-M6',
    unitTitle: 'Standard costing and variance analysis',
    title: 'Variable overhead variances',
    summary:
      'Why variable overheads differ from what the output should have cost: the standard rate, the cost, expenditure and efficiency variances, units against hours as a basis, idle time, unfinished work and mixed overheads, the link with labour hours, figures worked back, and causes.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
