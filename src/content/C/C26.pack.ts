/**
 * C26 Labour variances: the topic pack. Standard hours, labour cost variance, rate, efficiency, idle
 * time, mix of grades (gang composition), yield (sub-efficiency), causes, and reports that combine
 * material and labour.
 */
import { costVariances, revisedStandard } from '@/engine/costing/variances';
import { formatRupees as r } from '@/engine/math/money';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from './costing.helpers';

const T = 'C26';

const concepts: Concept[] = [
  { id: 'c1', title: 'Standard hours and labour cost variance', oneLiner: 'Turn the output into the hours it should have taken, cost them at standard rates, and compare with the wages paid.', links: ['c2', 'c3', 'c4'] },
  { id: 'c2', title: 'Labour rate variance', oneLiner: 'Hours paid × (standard rate − rate paid), idle hours included.', links: ['c1', 'c5'] },
  { id: 'c3', title: 'Labour efficiency variance', oneLiner: 'Standard rate × (standard hours for the output − hours worked).', links: ['c1', 'c4', 'c6'] },
  { id: 'c4', title: 'Idle time variance', oneLiner: 'Idle hours × standard rate. It is always adverse and is kept apart from the pace of work.', links: ['c2', 'c3'] },
  { id: 'c5', title: 'Mix of grades (gang composition)', oneLiner: 'The hours worked in the standard gang against the hours worked in the actual gang, at standard rates.', links: ['c3', 'c6'] },
  { id: 'c6', title: 'Labour yield (sub-efficiency)', oneLiner: 'The hours that the output should have taken against the hours worked, in the standard gang.', links: ['c3', 'c5'] },
  { id: 'c7', title: 'Causes and combined reports', oneLiner: 'One decision can move several variances of material and labour, so read them together.', links: ['c2', 'c3', 'c4'] },
];

// ---------------------------------------------------------------- the worked example

/** Kaveri Interiors: a painting gang, one week. */
const WEEK = 48;
const LOST = 3;
const PACE = 50;
export const PAINTED = 2150;
const NEED = PAINTED / PACE;
export const GRADES = [
  { name: 'Skilled', planned: 6, sent: 5, standardPrice: 120, actualPrice: 124 },
  { name: 'Helpers', planned: 4, sent: 5, standardPrice: 70, actualPrice: 68 },
] as const;
const lines = GRADES.map((g) => ({ standard: g.planned * NEED, standardPrice: g.standardPrice, actual: g.sent * WEEK, actualPrice: g.actualPrice, idle: g.sent * LOST }));
export const V = costVariances(lines);
export const REVISED = revisedStandard(lines).map(Math.round);

const n = (x: number) => r(x).replace('₹ ', '');
const way = (x: number) => `${r(Math.abs(x))} ${x > 0 ? 'favourable' : 'adverse'}`;
const plus = (xs: readonly number[]) => xs.reduce((a, b) => a + b, 0);
const ROWS = [
  { name: 'Hours paid × rate paid', hours: lines.map((l) => l.actual), rate: 'actualPrice' },
  { name: 'Hours paid × standard rate', hours: lines.map((l) => l.actual), rate: 'standardPrice' },
  { name: 'Hours worked × standard rate', hours: lines.map((l) => l.actual - l.idle), rate: 'standardPrice' },
  { name: 'Hours worked, in the standard gang × standard rate', hours: REVISED, rate: 'standardPrice' },
  { name: 'Standard hours for the output × standard rate', hours: lines.map((l) => l.standard), rate: 'standardPrice' },
] as const;
const each = ROWS.map((w) => GRADES.map((g, i) => (w.hours[i] as number) * g[w.rate]));
export const TOTALS = each.map(plus);

const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c4',
    difficulty: 'medium',
    text: 'The firm’s old reports did not show idle time apart. What labour efficiency variance would they have shown for this week?',
    hints: ['Compare the standard hours for the output with the hours paid.'],
    working: `At standard rates: standard hours ₹ 43,000, hours paid 240 × ₹ 120 + 240 × ₹ 70 = ₹ 45,600. That gives ₹ 2,600 adverse, which is ₹ 250 favourable and ₹ 2,850 adverse together.`,
    explanation: '₹ 2,600 adverse. The painters would have been blamed for a power cut, though their work in the 45 hours was a little better than standard.',
    choices: [
      ['₹ 250 favourable', 'Gave the efficiency variance without the idle time.', 'The old report did not split it off, so the idle hours stay in.', 'key'],
      ['₹ 3,100 adverse', 'Added the idle time to an adverse efficiency of ₹ 250.', 'The efficiency on hours worked is favourable, so it is set off.'],
      '₹ 2,600 adverse',
      ['₹ 3,080 adverse', 'Gave the whole labour cost variance.', 'The rate variance of ₹ 480 is not a part of efficiency.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'medium',
    text: 'The mix variance is ₹ 2,250 favourable, and the yield variance ₹ 2,000 adverse. What do they say about the gang that was sent?',
    hints: ['Which grade was partly replaced, and what happened to the output?'],
    working: 'One helper took the place of one skilled painter. The gang cost ₹ 50 an hour less for 45 hours, and its output was worth 2 gang hours less than the time worked.',
    explanation: 'The cheaper gang painted more slowly, and the saving was just a little larger than the loss: ₹ 250 in all.',
    choices: [
      'It was cheaper and slower, and still saved ₹ 250',
      ['It was cheaper and faster than the standard gang', 'Took both variances as savings.', 'The adverse yield shows that the output fell short.', 'key'],
      ['It was dearer and faster, and saved ₹ 250', 'Read both directions the wrong way.', 'A favourable mix means a cheaper gang.'],
      ['It was cheaper and slower, and cost ₹ 4,250 more', 'Added the amounts without their directions.', 'A favourable amount is set off against an adverse one.'],
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**Four kinds of hours**',
      'Kaveri Interiors sends a gang to paint an office block. The gang should be 6 skilled painters at ₹ 120 an hour and 4 helpers at ₹ 70, and should paint 50 square metres an hour. In one week 5 skilled painters at ₹ 124 and 5 helpers at ₹ 68 were sent. Each was paid for 48 hours. For 3 hours there was no power, and nobody could work. The gang painted 2,150 square metres.',
      '',
      'Labour variances work like those of material, with **hours for kilograms** and **rate for price**. The one new thing is that some hours are paid but not worked. So keep four figures apart:',
      '- **hours paid**: 240 for each grade;',
      '- **idle hours**: 15 for each grade, lost through no fault of the workers;',
      '- **hours worked**: 240 − 15 = 225 for each grade;',
      `- **standard hours for the output** (standard hours produced): 2,150 ÷ 50 = ${NEED} gang hours, that is, 258 skilled and 172 helper hours.`,
      '',
      'Standard hours measure output. If a department of 50 workers should make 20 units an hour, 800 units stand for 40 hours of the whole department, which is 2,000 standard hours. A workshop that makes beds and tables cannot add them up, but it can add the hours they should have taken.',
    ].join('\n'),
  },
  {
    type: 'example',
    title: 'Worked example: five totals, four variances',
    md: 'As with material, write a row of totals and change **one thing at a time**. The hours worked are 450. In the standard gang they would be 270 skilled and 180 helper hours.',
    table: {
      caption: 'From the wages paid to the standard cost',
      head: ['Total', 'Skilled (₹)', 'Helpers (₹)', 'Together (₹)', 'Change from the line above'],
      rows: ROWS.map((w, i) => [
        w.name,
        ...(each[i] as number[]).map(n),
        n(TOTALS[i] as number),
        i === 0 ? 'Start' : `${['Rate', 'Idle time', 'Mix', 'Yield'][i - 1]}: ${way([V.price, V.idle, V.mix, V.yield][i - 1] as number)}`,
      ]),
    },
  },
  {
    type: 'steps',
    title: 'The same variances by formula',
    steps: [
      { title: 'Labour cost variance', md: `Standard cost of the output − wages paid = ${r(TOTALS[4] as number)} − ${r(TOTALS[0] as number)} = **${way(V.cost)}**.` },
      { title: 'Rate variance', md: `Hours **paid** × (standard rate − rate paid): 240 × (₹ 120 − ₹ 124) = ₹ 960 adverse, and 240 × (₹ 70 − ₹ 68) = ₹ 480 favourable. Together **${way(V.price)}**.` },
      { title: 'Idle time variance', md: `Idle hours × standard rate of each grade: 15 × ₹ 120 + 15 × ₹ 70 = **${way(V.idle)}**. It can never be favourable.` },
      { title: 'Efficiency variance', md: `Standard rate × (standard hours − hours **worked**): (258 − 225) × ₹ 120 = ₹ 3,960 favourable, and (172 − 225) × ₹ 70 = ₹ 3,710 adverse. Together **${way(V.usage)}**. Rate, idle time and efficiency make up the cost variance.` },
      { title: 'Mix variance (gang composition)', md: `Standard rate × (hours worked in the standard gang − hours worked): (270 − 225) × ₹ 120 = ₹ 5,400 favourable, and (180 − 225) × ₹ 70 = ₹ 3,150 adverse. Together **${way(V.mix)}**.` },
      { title: 'Yield variance (sub-efficiency)', md: `(Standard gang hours for the output − gang hours worked) × cost of a standard gang hour: (43 − 45) × ₹ 1,000 = **${way(V.yield)}**. Mix and yield make up the efficiency variance.` },
    ],
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'text',
    md: [
      '**Which method does the question want?**',
      'Practice differs on idle time. This site keeps it **apart**: the rate variance is on hours paid, and efficiency, mix and yield are on hours worked. Some books leave idle time inside efficiency. Others work the mix on hours paid, and value the lost hours as if the standard gang had been sent. The total stays the same, but the parts change. So write a line on your method, and value the idle hours of each grade at **its own** standard rate.',
      '',
      'Only time lost **beyond** the standard is idle time. Rest, cleaning and setting up are allowed for in the standard time.',
      '',
      'Work out a mix variance only if one grade can stand in for another. For a driver and a clerk, stop at efficiency.',
    ].join('\n'),
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'table',
    table: {
      caption: 'Where to look for the cause',
      head: ['Variance', 'Common causes', 'First person to ask'],
      rows: [
        ['Rate', 'A general rise in pay, overtime at a higher rate, a new hire paid off the scale', 'The personnel department, or whoever ordered the overtime'],
        ['Idle time', 'No power, a breakdown, late material, missing instructions', 'Maintenance, stores or planning, and seldom the workers'],
        ['Efficiency or yield', 'Skill, training, supervision, poor material, worn tools', 'The foreman, and the buyer if the material was poor'],
        ['Mix', 'Absent workers, or grades changed on purpose', 'Whoever makes up the gangs'],
      ],
    },
  },
  {
    type: 'example',
    title: 'One report for material and labour',
    md: [
      'The paint for the same week was cheaper than standard, but thin, and needed a second coat in places. The firm sets the variances of material and labour side by side.',
      'Taken alone, the buyer’s saving of ₹ 5,200 looks good. But thin paint raised usage by ₹ 6,400, and it may also explain the slow work of the gang. The variances have **one cause** and must be judged together.',
    ].join('\n'),
    table: {
      caption: 'Cost report for the week',
      head: ['Variance', 'Material (₹)', 'Labour (₹)'],
      rows: [
        ['Price or rate', '5,200 favourable', `${n(-V.price)} adverse`],
        ['Idle time', 'Does not apply', `${n(-V.idle)} adverse`],
        ['Usage or efficiency', '6,400 adverse', `${n(V.usage)} favourable`],
        ['Cost variance', '1,200 adverse', `${n(-V.cost)} adverse`],
        ['Both together', 'With labour', `${n(1200 - V.cost)} adverse`],
      ],
    },
  },
  {
    type: 'why',
    md: [
      '**Why keep idle time apart?**',
      'A variance is of use only if somebody can act on it. The painters could do nothing about the power cut. If its cost is put into their efficiency, a week of good work looks like a week of slow work, and people learn to distrust the report. Meanwhile the real problem, a site without a generator, stays out of sight.',
      'The same thought explains every split in this topic. Rate goes to those who agree on pay, mix to those who make up the gangs, and yield to those who lead the work.',
    ].join('\n'),
  },
];

// ---------------------------------------------------------------- cards

const card = cardMaker(T);

const cards = [
  card('c1', 'Standard hours produced', 'Units made × standard time for each. It measures output in hours, so unlike goods can be added.', '300 chairs × 4 h + 100 tables × 9 h = 2,100 standard hours.', 'Taking the hours paid.'),
  card('c1', 'Labour cost variance', 'Standard cost of the actual output − wages paid. It equals rate + idle time + efficiency.', '₹ 43,000 − ₹ 46,080 = ₹ 3,080 adverse.', 'Using the hours for the planned output.'),
  card('c1', 'Hours paid, worked and idle', 'Hours paid = hours worked + idle hours.', '240 = 225 + 15.', 'Using one figure for all variances.'),
  card('c2', 'Labour rate variance', 'Hours paid × (standard rate − rate paid).', '240 × (₹ 120 − ₹ 124) = ₹ 960 adverse.', 'Leaving out the idle hours, which were paid too.'),
  card('c2', 'Common causes of a rate variance', 'A rise in pay, overtime at a higher rate, or workers paid off the scale of their grade.', 'Extra pay for night work on an urgent order.', 'Blaming it on slow work.'),
  card('c3', 'Labour efficiency variance', 'Standard rate × (standard hours for the output − hours worked). It equals mix + yield.', '(258 − 225) × ₹ 120 = ₹ 3,960 favourable.', 'Valuing the hours at the rate paid.'),
  card('c3', 'Does a poor efficiency variance mean poor workers?', 'Not by itself. Bad material, worn machines, weak supervision or an old standard may be the cause.', 'Thin paint needs a second coat.', 'Naming a person from the figure alone.'),
  card('c4', 'Idle time variance', 'Idle hours × standard rate. Always adverse.', '15 × ₹ 120 + 15 × ₹ 70 = ₹ 2,850 adverse.', 'Valuing it at the rate paid, or calling it favourable.'),
  card('c4', 'Which lost time counts as idle?', 'Only time beyond what the standard allows. Rest, cleaning and setting up are in the standard time.', 'A power cut counts; the tea break does not.', 'Adding normal breaks.'),
  card('c5', 'Labour mix (gang composition) variance', 'Standard rate × (hours worked in the standard gang − hours worked), for each grade.', '₹ 5,400 favourable and ₹ 3,150 adverse: ₹ 2,250 favourable.', 'Starting from the hours for the output.'),
  card('c5', 'When is there a mix variance?', 'Only if one grade can do the work of another, and the make-up of the gang changed.', 'A helper took the place of a painter.', 'Mixing drivers and clerks.'),
  card('c6', 'Labour yield (sub-efficiency) variance', '(Standard gang hours for the output − gang hours worked) × cost of a standard gang hour.', '(43 − 45) × ₹ 1,000 = ₹ 2,000 adverse.', 'Counting the idle hours as worked.'),
  card('c6', 'Yield worked from the output', '(Actual output − standard output of the hours worked) × standard labour cost of a unit.', '(2,150 − 2,250) × ₹ 20 = ₹ 2,000 adverse.', 'Using the hours paid for the standard output.'),
  card('c7', 'Do the parts add up?', 'Labour: rate + idle + mix + yield = cost variance. Then add material for the whole.', '−480 − 2,850 + 2,250 − 2,000 = −3,080.', 'Adding amounts without their directions.'),
  card('c7', 'One cause, several variances', 'Cheap material: price favourable, usage adverse, efficiency adverse. A cheap gang: mix favourable, yield adverse.', 'Compare the sum, not one figure.', 'Praising the buyer for the price alone.'),
];

// ---------------------------------------------------------------- hand-written questions

const written: WrittenQuestion[] = [
  {
    conceptId: 'c3',
    difficulty: 'easy',
    text: 'A press shop is allowed 2 hours for a panel. In a week it made 210 panels in 400 hours of work. Pay was as planned, and there was no idle time. Which labour variances does the shop have?',
    hints: ['How many hours do 210 panels stand for?'],
    working: 'Standard hours 210 × 2 = 420. Hours worked 400. Twenty hours were saved. The rate was at standard.',
    explanation: 'A favourable efficiency variance only. The output is worth 420 standard hours and took 400.',
    choices: [
      ['An adverse efficiency variance only', 'Read the direction the wrong way round.', 'Fewer hours were used than the output allows.', 'key'],
      ['A favourable rate variance only', 'Took saved time for lower pay.', 'The rate was as planned.'],
      'A favourable efficiency variance only',
      ['None, since pay was as planned', 'Looked at the rate alone.', 'The hours also differ from the standard.'],
    ],
  },
  {
    conceptId: 'c1',
    difficulty: 'medium',
    text: 'In May a workshop made more units than in April, with the same hours paid and the same pay. The standards did not change. What happened to its standard hours produced and to its labour cost variance?',
    hints: ['Which of the two figures in the variance depends on the units made?'],
    working: 'Standard hours = units × standard time, so they rose. The standard cost of the output rose with them, while the wages stayed the same.',
    explanation: 'Standard hours rose, and the variance became less adverse or more favourable.',
    choices: [
      'Standard hours rose, and the variance improved',
      ['Standard hours stayed the same, and so did the variance', 'Mixed up standard hours with hours paid.', 'Standard hours follow the output.', 'key'],
      ['Standard hours rose, and the variance became worse', 'Took more standard hours as more cost.', 'They raise the cost allowed, not the wages paid.'],
      ['Standard hours fell, and the variance improved', 'Took standard hours as the time spent.', 'More units stand for more standard hours.'],
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'medium',
    text: 'A crew is paid for 400 hours at the standard rate. Late steel cost it 30 hours, and its output is worth 385 standard hours. The foreman says: “We were 15 hours too slow.” What is a better way to put it?',
    hints: ['How many hours did the crew work?'],
    working: 'Hours worked: 400 − 30 = 370. The output is worth 385 hours, so 15 hours were gained in work and 30 were lost in waiting.',
    explanation: 'The crew was 15 hours ahead of standard while it worked. The loss of 30 hours belongs to those who brought the steel late.',
    choices: [
      ['The crew was 15 hours too slow, as the foreman says', 'Compared the output with the hours paid.', 'For 30 of those hours there was nothing to work on.', 'key'],
      ['The crew was 45 hours too slow', 'Added the wait to the gap.', 'The wait explains the gap. It does not add to it.'],
      ['The crew was exactly at standard', 'Set the wait off against the whole gap.', 'The wait was 30 hours, and the gap 15.'],
      'It worked 15 hours faster than standard and lost 30 hours in waiting',
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'complex',
    text: 'A contractor paid every grade its standard rate, yet the average pay an hour was above that of the standard gang. The report shows no rate variance. Is the report right?',
    hints: ['Can the average move although no grade’s rate moves?'],
    working: 'If more skilled workers are in the gang than planned, the average pay an hour rises, though each grade gets its standard rate.',
    explanation: 'Yes. The gang had more of the dearer grades, and this shows up as an adverse mix variance.',
    choices: [
      ['No, an adverse rate variance is missing', 'Took a higher average for higher rates.', 'The rate variance compares rates grade by grade.', 'key'],
      'Yes, the higher average shows up as an adverse mix variance',
      ['Yes, the higher average has no effect on cost', 'Thought that nothing changed.', 'A dearer gang costs more for the same hours.'],
      ['No, an idle time variance is missing', 'Looked for lost time.', 'Nothing here says that hours were lost.'],
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'complex',
    text: 'A report shows: material price ₹ 8,000 favourable, material usage ₹ 5,500 adverse, labour efficiency ₹ 4,000 adverse. All three come from a change to a cheaper cloth. The buyer asks for a bonus on the ₹ 8,000. What should the manager look at first?',
    hints: ['Add up all that the cheaper cloth did.'],
    working: '₹ 8,000 − ₹ 5,500 − ₹ 4,000 = ₹ 1,500 adverse.',
    explanation: 'The three together: the cheaper cloth cost the firm ₹ 1,500 more than it saved.',
    choices: [
      ['The price variance alone, since buying is the buyer’s job', 'Judged one variance by itself.', 'The same choice caused the other two.', 'key'],
      ['The efficiency variance, since the workers were slow', 'Blamed the workers for the cloth.', 'The time was lost because the cloth was harder to sew.'],
      'The three together, which show a loss of ₹ 1,500',
      ['Price and usage together, which show a gain of ₹ 2,500', 'Left out the effect on labour.', 'The extra hours came from the cloth as well.'],
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

// ---------------------------------------------------------------- ladder

const ladder = [
  lessonLevel(T, 1, 'Lesson: hours, rates and gangs'),
  cardsLevel(T, 2, 'Cards: the labour variances'),
  questionLevel(T, 3, 'recognition', 'Know the hours', 10, 0.8, {
    templateIds: ['C26.which-hours', 'C26.which-variance-shows-it', 'C26.true-idle-time', 'C26.tf-hours-and-idle-time'],
    handwrittenIds: hwIds(T, 1),
  }),
  questionLevel(T, 4, 'practice', 'First figures', 10, 0.7, { kinds: ['mcq'], difficulty: ['easy'] }),
  questionLevel(T, 5, 'guided', 'Rate, idle time and efficiency', 8, 0.7, {
    templateIds: ['C26.labour-rate-variance', 'C26.labour-efficiency-variance', 'C26.idle-time-variance', 'C26.efficiency-apart-from-idle-time'],
  }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Working back', 10, 0.7, {
    templateIds: ['C26.units-from-the-cost-variance', 'C26.wages-paid-worked-back', 'C26.efficiency-apart-from-idle-time', 'C26.true-rate-and-efficiency'],
    handwrittenIds: hwIds(T, 2, 3),
  }),
  questionLevel(T, 7, 'medium', 'Gangs and combined effects', 10, 0.7, {
    templateIds: ['C26.mix-of-two-grades', 'C26.yield-from-the-output', 'C26.true-gangs', 'C26.effect-of-another-material'],
  }),
  questionLevel(T, 8, 'complex', 'Harder questions', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 4, 5) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 180 }),
];

const glossary = [
  { term: 'Standard hours produced', definition: 'The time that the output made should have taken; output measured in hours.' },
  { term: 'Hours paid', definition: 'All the hours for which wages were paid, idle hours included.' },
  { term: 'Hours worked', definition: 'Hours paid less idle hours.' },
  { term: 'Idle time', definition: 'Paid time in which no work could be done, beyond what the standard allows.' },
  { term: 'Labour rate variance', definition: 'The effect of paying another rate than the standard one, on the hours paid.' },
  { term: 'Labour efficiency variance', definition: 'The effect of working faster or slower than standard, at the standard rate.' },
  { term: 'Gang', definition: 'A group of workers of several grades who do one job together.' },
  { term: 'Gang composition variance', definition: 'Another name for the labour mix variance: the effect of using other grades than planned.' },
  { term: 'Sub-efficiency variance', definition: 'Another name for the labour yield variance: hours worked against the hours the output should have taken, in the standard gang.' },
  { term: 'Gang hour', definition: 'One hour of work by the whole gang together.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P08',
    unitId: 'P08-M6',
    unitTitle: 'Cost accounting techniques',
    title: 'Labour variances',
    summary:
      'Why the wages for an output differ from standard: standard hours, the labour cost, rate, efficiency and idle time variances, the mix of grades in a gang (gang composition) and its yield (sub-efficiency), the causes behind them, and reports that set material and labour variances side by side.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
