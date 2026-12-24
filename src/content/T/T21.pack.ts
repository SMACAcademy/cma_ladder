/**
 * T21 Productivity and its measurement: the topic pack. Production against productivity, one input and all inputs, index
 * numbers at constant prices, value added, lost hours and performance, machine and hand time, and ways to raise it.
 */
import { toDecimals } from '@/engine/math/round';
import { formatRupees as r } from '@/engine/math/money';
import { indexOf, pieceTime, totalIndex, valueOf } from '@/engine/operations/productivity';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';
import { indexPicture } from './T21.drawing';

const T = 'T21';

const concepts: Concept[] = [
  { id: 'c1', title: 'Production and productivity', oneLiner: 'Production is the output. Productivity is the output for each unit of input.', links: ['c2', 'c3'] },
  { id: 'c2', title: 'Productivity of one input', oneLiner: 'Output ÷ hours, material, capital or energy. Each ratio shows only one side.', links: ['c1', 'c4'] },
  { id: 'c3', title: 'The productivity index', oneLiner: '100 × productivity now ÷ productivity of the base year, at equal prices.', links: ['c1', 'c4'] },
  { id: 'c4', title: 'All inputs, and value added', oneLiner: 'Value of output ÷ value of all inputs, or value added for each rupee of wages.', links: ['c2', 'c3'] },
  { id: 'c5', title: 'Lost hours and performance', oneLiner: 'Presence × time at work × performance = share of the standard output that is reached.', links: ['c2', 'c7'] },
  { id: 'c6', title: 'Machine time and hand time', oneLiner: 'If only one part gets faster, the whole gains less. Divide the time by the new rate.', links: ['c5', 'c7'] },
  { id: 'c7', title: 'How to raise productivity', oneLiner: 'Measure, find the largest loss, change the method, and share the gain.', links: ['c5', 'c6'] },
];

// ---------------------------------------------------------------- worked figures

/** A bakery in two years: loaves, labour hours, kilograms of flour, and prices of the base year. */
export const BAKERY = {
  base: { loaves: 48_000, hours: 2400, flour: 16_000 },
  now: { loaves: 55_000, hours: 2500, flour: 20_000 },
  price: { loaf: 40, hour: 150, kilo: 50 },
} as const;
const { base, now, price } = BAKERY;
export const LABOUR = indexOf({ output: now.loaves, hours: now.hours }, { output: base.loaves, hours: base.hours });
export const FLOUR = indexOf({ output: now.loaves, hours: now.flour }, { output: base.loaves, hours: base.flour });
export const BOTH = totalIndex({ outputs: [now.loaves], inputs: [now.hours, now.flour] }, { outputs: [base.loaves], inputs: [base.hours, base.flour] }, { outputs: [price.loaf], inputs: [price.hour, price.kilo] });
const spent = (y: { hours: number; flour: number }) => valueOf([y.hours, y.flour], [price.hour, price.kilo]);

/** A joinery with twelve workers in one month. */
export const JOINERY = { workers: 12, days: 25, day: 8, absent: 20, idle: 240, stools: 900, each: 2 } as const;
export const ALL_HOURS = JOINERY.workers * JOINERY.days * JOINERY.day;
export const PRESENT = ALL_HOURS - JOINERY.absent * JOINERY.day;
export const WORKED = PRESENT - JOINERY.idle;
export const STANDARD = JOINERY.stools * JOINERY.each;

const n = (x: number) => r(x).replace('₹ ', '');
const one = (x: number) => toDecimals(Math.round(x * 10) / 10, 1);
const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c4',
    difficulty: 'medium',
    text: 'The baker says: “Each hour now gives 10% more loaves, so we have become more productive.” What do you answer?',
    hints: ['What happened to the flour?'],
    working: 'Labour 110.0, flour 91.7, both together 96.7.',
    explanation: 'The gain in labour is real, but more flour is used for each loaf. Flour costs much more than labour here, so both together have become less productive.',
    choices: [
      ['Right, as labour is what counts in a bakery', 'Took one input for all.', 'Flour costs more than twice as much as labour here.', 'key'],
      ['Wrong, as each hour gives fewer loaves than before', 'Misread the figures.', '20 loaves an hour rose to 22.'],
      'Only for labour, as the flour is used less well',
      ['Right, as more loaves are baked than in the base year', 'Took production for productivity.', 'The inputs have risen too.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'medium',
    text: 'In the example of the joinery, what would the firm gain most from: no idle hours, or a performance of 100%, with all else unchanged?',
    hints: ['Work out the standard hours of output in both cases.'],
    working: 'No idle hours: 2,240 × 90% = 2,016 standard hours. Performance of 100%: 2,000 × 100% = 2,000.',
    explanation: 'No idle hours give 2,016 standard hours, slightly more than the 2,000 from full performance. Idle time is mostly a matter of planning and not of the workers.',
    choices: [
      'No idle hours, with 2,016 standard hours in place of 1,800',
      ['A performance of 100%, with 2,400 standard hours in place of 1,800', 'Forgot the lost hours.', 'Only 2,000 hours are worked, so 100% gives 2,000 standard hours.', 'key'],
      ['Both alike, as each of the two rates is about 10 points short', 'Compared points of different rates.', 'Work out the hours: 2,016 against 2,000.'],
      ['Neither, as the 20 days of absence decide', 'Changed the question.', 'Absence costs 160 hours, idle time 240.'],
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**More loaves, or more loaves for each hour?**',
      '**Production** is the output of a period: 55,000 loaves. **Productivity** relates the output to what was used for it: 22 loaves for each hour of work.',
      '**Productivity = output ÷ input.** It rises if more comes out of the same input, or if the same output needs less.',
      'The two can move in different directions. A shop that takes on half as many people again and sews a fifth more has raised its production and lowered its labour productivity: 1.2 ÷ 1.5 = 0.8.',
      'Each input has its own ratio:',
      '- **Labour:** output ÷ hours worked, or ÷ workers.',
      '- **Material:** output ÷ kilograms or metres used.',
      '- **Capital:** value of output ÷ value of machines and buildings.',
      '- **Energy:** output ÷ units of electricity or fuel.',
      'Only good pieces count as output.',
    ].join('\n'),
  },
  {
    type: 'example',
    title: 'Worked example: a bakery in two years',
    md: [
      `**One input at a time.** Labour: ${n(base.loaves)} ÷ ${n(base.hours)} = 20 loaves an hour, and ${n(now.loaves)} ÷ ${n(now.hours)} = 22. Flour: ${n(base.loaves)} ÷ ${n(base.flour)} = 3 loaves a kilogram, and ${n(now.loaves)} ÷ ${n(now.flour)} = 2.75.`,
      '',
      `**Index** = 100 × this year ÷ base year. Labour: 100 × 22 ÷ 20 = **${one(LABOUR)}**. Flour: 100 × 2.75 ÷ 3 = **${one(FLOUR)}**.`,
      '',
      '**All inputs together.** Hours and kilograms cannot be added. So output and inputs are valued in rupees, and in both years at the **prices of the base year**. Otherwise a rise in prices would look like a change in productivity.',
      `- Base year: ${r(base.loaves * price.loaf)} ÷ (${r(base.hours * price.hour)} + ${r(base.flour * price.kilo)}) = ${toDecimals((base.loaves * price.loaf) / spent(base), 3)}`,
      `- This year: ${r(now.loaves * price.loaf)} ÷ (${r(now.hours * price.hour)} + ${r(now.flour * price.kilo)}) = ${toDecimals((now.loaves * price.loaf) / spent(now), 3)}`,
      `- Index: 100 × ${toDecimals((now.loaves * price.loaf) / spent(now), 3)} ÷ ${toDecimals((base.loaves * price.loaf) / spent(base), 3)} = **${one(BOTH)}**`,
      '',
      'Labour has become more productive, and the two inputs together less.',
    ].join('\n'),
    table: {
      head: ['Item', 'Price in the base year', 'Base year', 'This year'],
      rows: [
        ['Loaves baked', r(price.loaf), n(base.loaves), n(now.loaves)],
        ['Labour hours', r(price.hour), n(base.hours), n(now.hours)],
        ['Kilograms of flour', r(price.kilo), n(base.flour), n(now.flour)],
      ],
    },
  },
  {
    type: 'diagram',
    svg: indexPicture([{ name: 'Labour', value: LABOUR }, { name: 'Flour', value: FLOUR }, { name: 'Both', value: BOTH }]),
    alt: `Three bars beside a line at 100, the base year. Labour reaches ${one(LABOUR)} and is better. Flour is at ${one(FLOUR)} and worse. Both together are at ${one(BOTH)}, also worse.`,
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'why',
    md: [
      '**Why not simply sales for each worker?**',
      'Sales rise when prices rise. They also rise when a firm stops making its own parts and buys them ready made. In both cases nobody works better.',
      '**Value added** avoids the second trap: it is the output less everything bought from others, such as material, electricity and transport. A firm with sales of ₹ 20,00,000, purchases of ₹ 12,50,000 and wages of ₹ 3,00,000 adds ₹ 7,50,000, or **₹ 2.50 for each rupee of wages**.',
      'So before you trust a ratio, ask three things: what counts as output, what counts as input, and at which prices?',
    ].join('\n'),
  },
  {
    type: 'example',
    title: 'Worked example: where do the hours go?',
    md: [
      `A joinery employs ${JOINERY.workers} workers for ${JOINERY.days} days of ${JOINERY.day} hours. ${JOINERY.absent} working days were lost by absence, and people present stood idle for ${JOINERY.idle} hours. ${JOINERY.stools} stools were made, with a standard time of ${JOINERY.each} hours each.`,
      '',
      `**Hours employed:** ${JOINERY.workers} × ${JOINERY.days} × ${JOINERY.day} = ${n(ALL_HOURS)}. **Present:** ${n(ALL_HOURS)} − ${JOINERY.absent} × ${JOINERY.day} = ${n(PRESENT)}. **At work:** ${n(PRESENT)} − ${JOINERY.idle} = ${n(WORKED)}.`,
      `**Standard hours of the output:** ${JOINERY.stools} × ${JOINERY.each} = ${n(STANDARD)}.`,
      '',
      `**In the hours worked**, ${n(STANDARD)} ÷ ${n(WORKED)} = **${(100 * STANDARD) / WORKED}%** of the standard was reached. This is the performance of the workers, also called the **productive efficiency of labour**.`,
      `**Of all hours employed**, ${n(STANDARD)} ÷ ${n(ALL_HOURS)} = **${(100 * STANDARD) / ALL_HOURS}%** became output. This is what the firm gets for its wages, also called the **efficiency of utilisation of labour**.`,
      '',
      'The three rates of the table, multiplied, give 75% again. Rates that follow each other are multiplied, not added up.',
    ].join('\n'),
    table: {
      head: ['Rate', 'Working', 'Result'],
      rows: [
        ['Present', `${n(PRESENT)} ÷ ${n(ALL_HOURS)}`, `${one((100 * PRESENT) / ALL_HOURS)}%`],
        ['At work while present', `${n(WORKED)} ÷ ${n(PRESENT)}`, `${one((100 * WORKED) / PRESENT)}%`],
        ['Performance while at work', `${n(STANDARD)} ÷ ${n(WORKED)}`, `${one((100 * STANDARD) / WORKED)}%`],
      ],
    },
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'steps',
    title: 'What does a faster machine bring? A piece takes 20 minutes of the machine and then 10 of the operator',
    steps: [
      { title: 'Change only the time of the part that changes', md: `The machine now does 25% more work in the same time. Divide its time: 20 ÷ 1.25 = 16 minutes. The operator still needs 10.` },
      { title: 'Add up again', md: `${pieceTime(20, 10, { machine: 1.25 })} minutes in place of ${pieceTime(20, 10)}. Output rises to 30 ÷ 26 = 1.154, which is **15.4%** and not 25%.` },
      { title: 'Slower work is divided too', md: `An operator who does 20% less in the same time needs 10 ÷ 0.8 = **${pieceTime(0, 10, { hand: 0.8 })} minutes**, not 12.` },
    ],
  },
  {
    type: 'text',
    md: [
      '**What decides productivity, and how to raise it**',
      'Five sides work together:',
      '- **People:** skill, training, health, and the will to work.',
      '- **Material:** good quality, on time, with little waste.',
      '- **Machines and methods:** design, layout, maintenance, standard sizes, work study.',
      '- **Management:** planning, clear goals, trust, and an open ear for ideas.',
      '- **Surroundings:** roads, power supply, law and taxes, market, climate. A firm can hardly change these.',
      '',
      'Go step by step: **measure** each kind of work, look at the **whole** and find the bottleneck, collect **ideas** from workers and from other firms, set a **goal** within reach, support and **reward** those who help, and **show the result**.',
    ].join('\n'),
  },
];

// ---------------------------------------------------------------- cards

const card = cardMaker(T);

const cards = [
  card('c1', 'Productivity', 'Output ÷ the input used for it.', '55,000 loaves in 2,500 hours: 22 an hour.', 'Taking it for the total output.'),
  card('c1', 'Production rises, productivity falls: how?', 'The input rises faster than the output.', 'Hours + 50%, output + 20%: 1.2 ÷ 1.5 = 0.8.', 'Thinking that both always move together.'),
  card('c1', 'Output + 10%, hours − 12%: what happens to productivity?', 'Divide: 1.10 ÷ 0.88 = 1.25. It rises by 25%.', '110 pieces in 88 hours, before 100 in 100.', 'Adding up: 22%.'),
  card('c2', 'Labour productivity', 'Output ÷ labour hours, or ÷ workers.', '2,000 shirts in 1,000 hours: 2 an hour.', 'Forgetting to multiply by the number of workers.'),
  card('c2', 'Material productivity', 'Output ÷ material used.', '3 loaves from a kilogram of flour.', 'Counting rejected pieces as output.'),
  card('c2', 'Capital productivity', 'Value of output ÷ value of machines and buildings.', '₹ 60 lakh of output on ₹ 40 lakh: 1.5.', 'Forgetting that new robots can lower it while they raise labour productivity.'),
  card('c2', 'Labour cost of a piece', 'Pay for an hour ÷ output for an hour.', 'Pay + 16%, output + 16%: no change.', 'Thinking that higher pay always makes goods dearer.'),
  card('c3', 'Productivity index', '100 × productivity now ÷ productivity of the base year.', '100 × 22 ÷ 20 = 110.', 'Dividing the base year by this year.'),
  card('c3', 'From 120 to 126: by how much has productivity risen?', '6 ÷ 120 = 5%.', 'From 100 to 106 it would be 6%.', 'Taking points for per cent.'),
  card('c3', 'Why prices of the base year?', 'Otherwise dearer goods look like more output.', 'Sales + 8%, prices + 10%: output fell by about 2%.', 'Comparing sales in rupees of different years.'),
  card('c4', 'Total productivity', 'Value of output ÷ value of all inputs.', '₹ 22,00,000 ÷ ₹ 13,75,000 = 1.6.', 'Adding up the ratios of the single inputs.'),
  card('c4', 'Value added', 'Output − all that is bought from others.', '₹ 20,00,000 − ₹ 12,50,000 = ₹ 7,50,000.', 'Taking off the wages.'),
  card('c4', 'Value added ÷ wages, value added ÷ conversion cost', 'The first shows what a rupee of wages brings, the second what a rupee of wages and overhead brings.', '₹ 7,50,000 ÷ ₹ 3,00,000 = 2.5.', 'Using sales in place of value added.'),
  card('c5', 'Performance of a worker', '100 × standard time of the work done ÷ time worked on it.', '20 pieces of 15 minutes in 4 hours: 300 ÷ 240 = 125%.', 'Counting hours of other work.'),
  card('c5', 'Output lost by absence, waiting and slow work', 'Multiply the three rates that are left.', '93.3% × 89.3% × 90% = 75%.', 'Adding up the losses.'),
  card('c5', 'Productive efficiency of labour, or efficiency of its utilisation?', 'Both start from the standard hours of the output. Divide by the hours worked for the first, by all hours employed for the second.', '1,800 standard hours: ÷ 2,000 worked = 90%, ÷ 2,400 employed = 75%.', 'Leaving out absence and idle time in the second.'),
  card('c6', 'A machine does 25% more in the same time. Its time for a piece?', 'Old time ÷ 1.25.', '20 minutes become 16.', 'Taking off 25%: 15 minutes.'),
  card('c6', 'Somebody does 20% less in the same time. The time for a piece?', 'Old time ÷ 0.8.', '10 minutes become 12.5.', 'Adding 20%: 12 minutes.'),
  card('c7', 'First steps to higher productivity', 'Measure, look at the whole, find the largest loss, then change the method.', 'Carpenters wait an hour a day for wood: bring it in time.', 'Asking people to work faster.'),
];

// ---------------------------------------------------------------- hand-written questions

const written: WrittenQuestion[] = [
  {
    conceptId: 'c2',
    difficulty: 'easy',
    text: 'A sugar mill makes 105 kg of sugar from a tonne of cane, up from 100 kg. It needs as many workers and as much steam for a tonne of cane as before. Which productivity has risen?',
    hints: ['For which inputs does the same amount now give more sugar?'],
    working: 'The same cane, labour and steam give 105 kg in place of 100 kg.',
    explanation: 'All three have risen by 5%. More sugar comes out of the same cane, the same work and the same steam.',
    choices: [
      ['That of the cane only', 'Looked at the material alone.', 'The workers and the steam now give more sugar too.', 'key'],
      ['That of the steam only', 'Chose one of three.', 'The same is true for the cane and the workers.'],
      'That of cane, labour and steam',
      ['None, as no more cane is used', 'Mixed up input and output.', 'The output has risen for the same input.'],
    ],
  },
  {
    conceptId: 'c3',
    difficulty: 'medium',
    text: 'A works made goods worth ₹ 50,00,000 in 10,000 hours in the base year. This year it made goods worth ₹ 66,00,000 in 11,000 hours. Selling prices rose by 20%. What is the index of labour productivity at base prices?',
    hints: ['Value this year’s goods at the old prices first.'],
    working: '₹ 66,00,000 ÷ 1.2 = ₹ 55,00,000. ₹ 55,00,000 ÷ 11,000 = ₹ 500. Base year: ₹ 50,00,000 ÷ 10,000 = ₹ 500.',
    explanation: '100. Output and hours both rose by 10%. The rest of the rise in rupees is due to prices.',
    choices: [
      ['120', 'Left the rise in prices in the figure.', '₹ 600 for an hour are at the new prices.', 'key'],
      ['132', 'Compared the values only.', 'Prices and hours have changed as well.'],
      ['110', 'Took out the prices but not the additional hours.', 'Output rose by 10%, but so did the hours.'],
      '100',
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'medium',
    text: 'For a part, a machine runs 12 minutes and the operator works 12 minutes after it. A new machine is twice as fast. How much does the output for an hour rise?',
    hints: ['How long does a part take now?'],
    working: 'Before: 12 + 12 = 24 minutes. Now: 6 + 12 = 18 minutes. 24 ÷ 18 = 1.333.',
    explanation: 'By a third. Half of the time belongs to the operator and stays as it is.',
    choices: [
      ['It doubles', 'Applied the gain to the whole.', 'Only the 12 minutes of the machine are halved.', 'key'],
      ['By a half', 'Took half of the gain.', 'Work out the new time: 18 minutes in place of 24.'],
      ['By a quarter', 'Related the saving to the old time.', '6 ÷ 24 is the saving in time. The output rises by 24 ÷ 18 − 1.'],
      'By a third',
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'complex',
    text: 'A garment firm lets out its cutting to another firm for ₹ 4,00,000 a month. Its sales stay at ₹ 30,00,000 and its material at ₹ 14,00,000. Wages fall from ₹ 8,00,000 to ₹ 5,00,000. What happens to sales and to value added for each rupee of wages?',
    hints: ['What is bought from others before and after?'],
    working: 'Sales: 30 ÷ 8 = 3.75 and 30 ÷ 5 = 6.00. Value added: (30 − 14) ÷ 8 = 2.00 and (30 − 14 − 4) ÷ 5 = 2.40.',
    explanation: 'Sales for each rupee of wages rise by 60%, value added by only 20%. Much of the rise in the first ratio comes from work that others now do.',
    choices: [
      ['Both rise by 60%, as wages fall in both', 'Forgot the price of the cutting.', 'The ₹ 4,00,000 are bought from others and lower the value added.', 'key'],
      'Sales by 60% up, value added by 20% up',
      ['Sales by 60% up, value added by 20% down', 'Compared the value added without the wages.', 'It falls from ₹ 16,00,000 to ₹ 12,00,000, but wages fall more.'],
      ['Both stay as they are, as sales do not change', 'Looked at the upper figure only.', 'The wages below the line have fallen.'],
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'complex',
    text: 'In an office, a team handles 40 claims a day. Each claim waits two days at the desk of the head, who signs it in one minute. The firm considers four ways to shorten the total time for a claim. Which one is best to try first?',
    hints: ['Where does a claim spend most of its time?'],
    working: 'Signature: 40 claims × 1 minute = 40 minutes a day. The wait is two days.',
    explanation: 'Nearly all of the time is waiting for a signature that takes one minute. If staff may decide small claims themselves, these claims skip the two days at no cost.',
    choices: [
      ['Buy faster computers for the team', 'Sped up a step that is not the slow one.', 'The claims would reach the pile of the head sooner and wait there.', 'key'],
      ['Hire two more people for the team', 'Added input before the bottleneck.', 'More claims would wait for the same signature.'],
      'Let staff decide small claims without the head',
      ['Ask the head to sign in half a minute', 'Looked at the minute and not at the two days.', 'The signing takes no time. The waiting does.'],
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

// ---------------------------------------------------------------- ladder

const ladder = [
  lessonLevel(T, 1, 'Lesson: more, or more for each hour?'),
  cardsLevel(T, 2, 'Cards: ratios, indices and hours'),
  questionLevel(T, 3, 'recognition', 'Production and productivity', 10, 0.8, {
    templateIds: ['T21.production-or-productivity', 'T21.whose-productivity', 'T21.true-about-productivity'],
    handwrittenIds: hwIds(T, 1),
  }),
  questionLevel(T, 4, 'practice', 'First ratios', 8, 0.7, {
    templateIds: ['T21.output-for-a-labour-hour', 'T21.index-against-the-base-year', 'T21.performance-of-a-worker'],
  }),
  questionLevel(T, 5, 'guided', 'Index numbers', 8, 0.7, {
    templateIds: ['T21.output-and-hours-both-change', 'T21.index-without-the-rise-in-prices', 'T21.tf-index'],
    handwrittenIds: hwIds(T, 2),
  }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'All inputs, hours and machines', 10, 0.7, {
    templateIds: ['T21.productivity-of-all-inputs', 'T21.value-added-for-a-rupee-of-wages', 'T21.which-productivity-fell-most', 'T21.use-of-paid-or-worked-hours', 'T21.output-with-a-faster-machine', 'T21.match-the-ratios'],
    handwrittenIds: hwIds(T, 3),
  }),
  questionLevel(T, 7, 'medium', 'What would help?', 8, 0.7, {
    templateIds: ['T21.what-would-help', 'T21.true-about-raising-it'],
  }),
  questionLevel(T, 8, 'complex', 'Harder figures, and figures that mislead', 10, 0.7, {
    templateIds: ['T21.index-of-total-productivity', 'T21.output-due-to-higher-productivity', 'T21.rise-that-pays-for-higher-wages', 'T21.three-rates-in-one', 'T21.output-with-a-slower-operator', 'T21.figures-that-mislead', 'T21.three-statements-on-all-inputs'],
    handwrittenIds: hwIds(T, 4, 5),
  }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 210 }),
];

const glossary = [
  { term: 'Production', definition: 'The amount of goods or services made in a period.' },
  { term: 'Productivity', definition: 'Output divided by the input used for it.' },
  { term: 'Labour productivity', definition: 'Output for each hour or each worker.' },
  { term: 'Total productivity', definition: 'Value of the output divided by the value of all inputs.' },
  { term: 'Productivity index', definition: 'Productivity of a year as a percentage of that of the base year.' },
  { term: 'Base year', definition: 'The year with which others are compared. Its index is 100.' },
  { term: 'Value added', definition: 'Output less all that was bought from others.' },
  { term: 'Conversion cost', definition: 'The cost of turning material into goods, mainly wages and overhead.' },
  { term: 'Standard hours', definition: 'The time that the work done should have taken at the standard.' },
  { term: 'Performance', definition: 'Standard time of the work done as a percentage of the time worked on it.' },
  { term: 'Efficiency of utilisation of labour', definition: 'Standard hours of the output as a percentage of all hours employed.' },
  { term: 'Idle time', definition: 'Paid time in which people are present but cannot work.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P09',
    unitId: 'P09-M5',
    unitTitle: 'Productivity management and quality management',
    title: 'Productivity and its measurement',
    summary:
      'Production against productivity; labour, material, capital and energy productivity; the productivity index at base prices; all inputs together and value added; lost hours, performance and the use of paid time; machine and hand time; five sides that decide productivity and steps to raise it.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
