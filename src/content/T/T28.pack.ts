/**
 * T28 Replacement of machines: the topic pack. Why things are replaced; the average yearly cost of a machine that wears
 * out and its best age, without and with interest; items that fail suddenly, replaced one by one or in groups.
 */
import { toDecimals } from '@/engine/math/round';
import { formatRupees as r } from '@/engine/math/money';
import { averagesWithInterest, cheapest, costOneByOne, costsInGroups, factorTable, failures, meanLife, yearlyAverages, type Wear } from '@/engine/operations/replacement';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';
import { averagePicture } from './T28.drawing';

const T = 'T28';

const concepts: Concept[] = [
  { id: 'c1', title: 'Why things are replaced', oneLiner: 'Slow wear, sudden failure, a better kind on the market, or a need that has outgrown the machine.', links: ['c2', 'c5'] },
  { id: 'c2', title: 'Two costs that pull apart', oneLiner: 'A longer life spreads the price over more years, but running costs grow with age.', links: ['c1', 'c3'] },
  { id: 'c3', title: 'The best age', oneLiner: 'Replace when the next year would cost more than the average so far.', links: ['c2', 'c4'] },
  { id: 'c4', title: 'The best age with interest', oneLiner: 'Present value of all costs ÷ sum of the factors. Take the lowest.', links: ['c3'] },
  { id: 'c5', title: 'Sudden failure and average life', oneLiner: 'Weigh each month with the share that fails in it. Number ÷ average life fails in a month.', links: ['c1', 'c6'] },
  { id: 'c6', title: 'Failures month by month', oneLiner: 'Replacements can fail too. Follow each group by its own age.', links: ['c5', 'c7'] },
  { id: 'c7', title: 'Replacing in groups', oneLiner: 'One group replacement and all single failures up to the next, divided by the months.', links: ['c6', 'c8'] },
  { id: 'c8', title: 'Group or one by one', oneLiner: 'Compare the best group plan with number × price ÷ average life.', links: ['c5', 'c7'] },
];

// ---------------------------------------------------------------- worked figures

/** A delivery van, kept for one to six years. */
export const VAN: Wear = {
  price: 400_000,
  running: [40_000, 50_000, 65_000, 85_000, 115_000, 150_000],
  resale: [300_000, 230_000, 180_000, 145_000, 120_000, 105_000],
};
export const VAN_ROWS = yearlyAverages(VAN);
export const VAN_BEST = cheapest(VAN_ROWS);
export const FACTORS = factorTable(10, 6);
export const VAN_WORTH = averagesWithInterest(VAN, FACTORS, 'end');

/** 1,600 lamps of a hall. */
export const LAMPS = { count: 1600, chances: [0.1, 0.1, 0.3, 0.5], each: 30, together: 8 } as const;
export const LIFE = meanLife(LAMPS.chances);
export const FAIL = failures(LAMPS.count, LAMPS.chances, { whole: true });
export const SINGLE = costOneByOne(LAMPS.count, LAMPS.chances, LAMPS.each);
export const GROUPS = costsInGroups(LAMPS.count, LAMPS.chances, LAMPS.each, LAMPS.together, { whole: true });
export const BEST_GROUP = cheapest(GROUPS);

const n = (x: number) => r(Math.round(x)).replace('₹ ', '');
const row = (i: number) => VAN_ROWS[i] as (typeof VAN_ROWS)[number];
const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c3',
    difficulty: 'medium',
    text: `The van of the example is now 4 years old, and its average is ${r(row(3).average)} a year. The driver says: “Its fifth year would cost ${r(row(4).ofYear)}, and its first year cost just as much. So one more year does no harm.” What is right?`,
    hints: ['What would a new van cost for a year on average, if it is also kept for 4 years?'],
    working: `Fifth year: ₹ 1,15,000 + ₹ 25,000 = ${r(row(4).ofYear)}. A new van kept for 4 years costs ${r(row(3).average)} a year.`,
    explanation: `The year should be compared with the average of ${r(row(3).average)}. It lies above it, so the van should go now.`,
    choices: [
      ['It may stay, as the fifth year costs no more than the first', 'Compared one year with one other year.', 'The first year is dear for every new van. The measure is the lowest average.', 'key'],
      ['It may stay, as the average over 5 years is still below the first', 'Compared the new average with that of year 1.', `The average would rise from ${r(row(3).average)} to ${r(row(4).average)}.`],
      'It should go, as that year costs more than the average up to now',
      ['It should go, as the running cost has gone up every single year', 'Took any rise as a reason.', 'Running costs rise from the first year on. That alone does not say when to stop.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'medium',
    text: `In the hall of the example, ${n(FAIL[0] as number)} lamps are replaced after month 1. How many of these ${n(FAIL[0] as number)} are expected to fail at the end of month 3?`,
    hints: ['How old are they at the end of month 3?'],
    working: 'They were put in at the end of month 1, so at the end of month 3 they are 2 months old. 160 × 10% = 16.',
    explanation: '16. They are at the end of their second month, and 10% of new lamps fail in the second month.',
    choices: [
      ['48, as 30% of the lamps fail in month 3', 'Went by the calendar and not by the age.', 'The share of 30% is for lamps that are three months old.', 'key'],
      '16, as they are then in their second month',
      ['None, as they are still quite new', 'Expected new lamps to last.', '10% fail in the first month of life, and 10% in the second.'],
      ['32, as 20% fail in the first two months', 'Counted their first month too.', 'Those that failed in their first month were replaced at the end of month 2.'],
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**When does a thing have to go?**',
      'A lorry and a lamp both end as scrap, but not in the same way. There are four reasons for replacing something:',
      '- **It wears out little by little.** Each year it needs more fuel and repairs, or its work gets worse.',
      '- **It fails suddenly.** A lamp or a fuse works fully until the moment it stops.',
      '- **It is out of date.** It works as before, but a newer kind does the same for less. This is **obsolescence**.',
      '- **It is too small.** The orders have outgrown it.',
      '',
      'Slow wear leads to one question: **at what age** should the machine go? Sudden failure leads to another: replace **one by one** when they fail, or **all together** before most of them do?',
    ].join('\n'),
  },
  {
    type: 'example',
    title: 'Worked example: how long to keep a van',
    md: [
      `A van costs ${r(VAN.price)}. Its running costs rise each year, and its resale value falls. The firm will always need a van of this kind. For how many years should it keep each one?`,
      '',
      'Add up what the van costs until it is sold: the **loss in value** (price less resale value) and **all running costs** so far. Divide by the years. Interest is left out for now.',
    ].join('\n'),
    table: {
      caption: 'The van, sold after 1 to 6 years (₹)',
      head: ['Years', 'Running cost of the year', 'Resale value', 'Loss in value', 'Running costs so far', 'Total', 'Average for a year'],
      rows: VAN_ROWS.map((x, i) => [String(x.year), n(VAN.running[i] as number), n(VAN.resale[i] as number), n(x.fall), n(x.runningTotal), n(x.total), x === VAN_BEST ? `**${n(x.average)}**` : n(x.average)]),
    },
  },
  {
    type: 'diagram',
    svg: averagePicture(VAN),
    alt: `Three curves over one to six years, in thousands of rupees. The price lost for each year falls from 100 to about 49. The running costs for each year rise from 40 to about 84. Their sum, the average cost, falls from 140 to its lowest point of about 124 in year 4 and then rises to 133.`,
  },
  {
    type: 'steps',
    title: 'The quick test: look only at the next year',
    steps: [
      { title: 'Cost of the next year alone', md: `Its running cost and the fall in resale value during it. For the fifth year: ₹ 1,15,000 + (₹ 1,45,000 − ₹ 1,20,000) = **${r(row(4).ofYear)}**.` },
      { title: 'Compare it with the average so far', md: `After 4 years the average is ${r(row(3).average)}. The fifth year is dearer, so it would pull the average up. **Replace at the end of year 4.**` },
      { title: 'If there is a better kind', md: 'Compare each coming year of the old machine with the **lowest average of the better kind**. What the old one has cost up to now is past. It may still be right to keep it for a year or two.' },
    ],
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'example',
    title: 'Worked example: the van with interest at 10%',
    md: [
      'A rupee paid in five years weighs less than a rupee paid today. So each sum is multiplied by the **present value factor** of its date. Here the price is paid now, and running costs are paid at the end of each year.',
      '',
      `Kept for one year: ₹ 4,00,000 + ₹ 40,000 × 0.909 − ₹ 3,00,000 × 0.909 = ${r(Math.round((VAN_WORTH[0] as (typeof VAN_WORTH)[number]).worth))}.`,
      '',
      'More years always cost more in all. To compare them, divide by the **sum of the factors**, not by the number of years. This gives the equal yearly sum that is worth just as much. The lowest one shows the best age.',
      '',
      `It is still 4 years here, but 5 years are now almost as good. Interest makes the late, rising costs lighter and leaves the price as it is. So it never speaks for an earlier change here, and often for a later one.`,
      '',
      'Read the dates in the question. If running costs are paid at the **start** of each year, the first one has the factor 1, the second the factor of year 1, and so on. The same factors are then added up for the divisor. The resale still comes at the end.',
    ].join('\n'),
    table: {
      caption: 'The van at 10% (₹)',
      head: ['Years', 'Factor', 'Present value of all costs less resale', 'Sum of the factors', 'Equal yearly cost'],
      rows: VAN_WORTH.map((x, i) => [String(x.year), toDecimals(FACTORS[i] as number, 3), n(x.worth), toDecimals(x.factors, 3), x === cheapest(VAN_WORTH) ? `**${n(x.average)}**` : n(x.average)]),
    },
  },
  {
    type: 'example',
    title: 'Worked example: the lamps of a hall',
    md: [
      `A hall has ${n(LAMPS.count)} lamps. Of new lamps, 10% fail in the first month, 10% in the second, 30% in the third and 50% in the fourth. A lamp replaced singly costs ${r(LAMPS.each)}, with the worker’s visit. If all are replaced on one day, each costs ${r(LAMPS.together)}. Failures are taken at the end of the month.`,
      '',
      `**One by one.** Average life: 1 × 0.1 + 2 × 0.1 + 3 × 0.3 + 4 × 0.5 = **${toDecimals(LIFE, 1)} months**. In the long run ${n(LAMPS.count)} ÷ ${toDecimals(LIFE, 1)} = 500 lamps fail in a month. Cost: 500 × ${r(LAMPS.each)} = **${r(SINGLE)} a month**.`,
      '',
      '**Failures after a fresh start.** Follow each group of lamps by its own age:',
      `- Month 1: 1,600 × 0.1 = ${n(FAIL[0] as number)}`,
      `- Month 2: 1,600 × 0.1 + 160 × 0.1 = ${n(FAIL[1] as number)}`,
      `- Month 3: 1,600 × 0.3 + 160 × 0.1 + 176 × 0.1 = ${n(FAIL[2] as number)}`,
      `- Month 4: 1,600 × 0.5 + 160 × 0.3 + 176 × 0.1 + 514 × 0.1 = ${n(FAIL[3] as number)}`,
      '',
      `**In groups.** Each plan pays for one group replacement, 1,600 × ${r(LAMPS.together)} = ${r(LAMPS.count * LAMPS.together)}, and for all single failures up to then.`,
      '',
      `Every ${BEST_GROUP.every} months is best. It costs ${r(BEST_GROUP.average)} a month and saves ${r(SINGLE - BEST_GROUP.average)} against replacing one by one.`,
    ].join('\n'),
    table: {
      caption: 'Replacing all lamps together (₹)',
      head: ['Every … months', 'Single failures', 'Their cost', 'With the group', 'For a month'],
      rows: GROUPS.map((g) => [String(g.every), n(g.failed), n(g.failed * LAMPS.each), n(g.total), g === BEST_GROUP ? `**${n(g.average)}**` : n(g.average)]),
    },
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'why',
    md: [
      '**Why throw away lamps that still work?**',
      `At the end of month 2, most of the ${n(LAMPS.count)} lamps are still good. It looks like waste to replace them. But they are about to enter the months in which 30% and 50% fail, and each of these failures would cost ${r(LAMPS.each)}. A new lamp in the group costs ${r(LAMPS.together)}.`,
      'So group replacement needs **two things**. An item must cost much less in the group than singly. And older items must fail more often than new ones. If age made no difference, a new lamp would be no safer than the old one, and replacing it would gain nothing.',
      '',
      '**Before you begin: what the question must tell you**',
      '- Is the resale value the same at any age, or does it fall? If it is fixed, only running costs change from year to year.',
      '- Is there interest? Are running costs paid at the start or at the end of a year?',
      '- When do failures count, at the end of the month or in its middle? The middle makes the average life half a month shorter.',
      '- Are those that fail in the last month before a group replacement replaced singly as well? The usual answer, and ours, is yes.',
      '- Does the price of a failure hold all that it causes: the part, the visit, the lost output?',
      '',
      'At last, look beyond the figures. If the plant stops every second month for cleaning, a change at that moment may be worth more than a small saving on paper.',
    ].join('\n'),
  },
];

// ---------------------------------------------------------------- cards

const card = cardMaker(T);

const cards = [
  card('c1', 'Four reasons for replacing a machine or part', 'Slow wear, sudden failure, a better kind on the market (obsolescence), or a need that has outgrown it.', 'A sound typesetting machine gives way to a computer: obsolescence.', 'Calling every old machine worn out.'),
  card('c1', 'Slow wear and sudden failure: which question does each raise?', 'Slow wear: at what age to replace. Sudden failure: one by one or in groups.', 'A lorry and a street lamp.', 'Looking for a best age by repair costs for lamps, which are never repaired.'),
  card('c2', 'Average yearly cost of a machine (no interest)', '(Price − resale value + all running costs so far) ÷ years kept.', '(₹ 2,55,000 + ₹ 2,40,000) ÷ 4 = ₹ 1,23,750.', 'Leaving out the resale value.'),
  card('c2', 'Why does the average yearly cost first fall and then rise?', 'A longer life spreads the loss in value over more years. Then the rising running costs outweigh this.', 'A van: ₹ 1,40,000 after 1 year, ₹ 1,23,750 after 4, ₹ 1,33,333 after 6.', 'Thinking that the longest life is always the cheapest.'),
  card('c3', 'Cost of one more year with a machine', 'Running cost of that year + fall in resale value during it.', '₹ 1,15,000 + ₹ 25,000 = ₹ 1,40,000.', 'Counting only the running cost.'),
  card('c3', 'When to replace a machine by the same kind', 'When the next year would cost more than the average so far.', 'Average ₹ 1,23,750, next year ₹ 1,40,000: replace now.', 'Comparing the next year with the year before.'),
  card('c3', 'When to replace a machine by a better kind', 'When a coming year with the old one costs more than the lowest yearly average of the better kind.', 'Next year ₹ 90,000, better kind ₹ 1,05,000: keep the old one for now.', 'Using the average of the old machine since its purchase.'),
  card('c4', 'Average yearly cost of a machine with interest', '(Price + present value of running costs − present value of the resale) ÷ sum of the factors.', 'Costs of ₹ 4,85,495 over 4 years at 10%: ÷ 3.169 = about ₹ 1,53,201.', 'Dividing by the number of years.'),
  card('c4', 'Factors for running costs paid at the start of each year', '1 for the first year, then the factor of year 1 for the second year, and so on.', 'At 10%, three years: 1 + 0.909 + 0.826 = 2.735.', 'Discounting the payment that is made today.'),
  card('c4', 'What does interest do to the best age of a machine?', 'It often moves it later. The price is paid at once, and the rising upkeep comes late and weighs less.', 'At 0% year 4 is clearly best for a van. At 10% year 5 is almost as good.', 'Expecting an earlier change because money costs something.'),
  card('c5', 'Average life of items that fail suddenly', 'Add up: month × share of new items that fails in it.', '1 × 0.1 + 2 × 0.1 + 3 × 0.3 + 4 × 0.5 = 3.2 months.', 'Averaging the months without their shares.'),
  card('c5', 'Monthly cost of replacing items one by one', 'Number of items ÷ average life × cost of a single replacement.', '1,600 ÷ 3.2 × ₹ 30 = ₹ 15,000.', 'Dividing by the longest life.'),
  card('c5', 'Share failing in a month, from a list of survivors', '(Working at the start of the month − working at its end) ÷ all new items.', '1,000 new, 800 after month 2, 700 after month 3: 10% fail in month 3.', 'Dividing by those that worked at the start of the month.'),
  card('c6', 'Failures in the second month after a fresh start', 'Number × share of month 2 + failures of month 1 × share of month 1.', '1,600 × 0.1 + 160 × 0.1 = 176.', 'Forgetting that replacements can fail too.'),
  card('c6', 'Which share does a replacement take?', 'The share of its own month of life, not of the calendar month.', 'Put in after month 1, it is in its second month of life in month 3.', 'Giving all items the share of the calendar month.'),
  card('c7', 'Monthly cost of a group plan', '(All items × group price + single failures up to then × single price) ÷ months.', '(₹ 12,800 + 336 × ₹ 30) ÷ 2 = ₹ 11,440.', 'Leaving out the single failures in between.'),
  card('c7', 'Two conditions for group replacement to pay', 'An item costs less in the group than singly, and older items fail more often than new ones.', 'Lamps under a high roof, for which a tower must be hired.', 'Replacing early although age makes no difference.'),
  card('c8', 'How to choose between group and single replacement', 'Find the lowest monthly cost of all group plans. Compare it with the monthly cost of replacing one by one.', '₹ 11,440 against ₹ 15,000: every two months in a group.', 'Comparing the cost of a whole interval with one month.'),
  card('c8', 'Highest price at which a group plan still pays', '(Months × monthly cost one by one − cost of single failures) ÷ number of items.', '(2 × ₹ 15,000 − ₹ 10,080) ÷ 1,600 = ₹ 12.45.', 'Forgetting the single failures that remain.'),
];

// ---------------------------------------------------------------- hand-written questions

const written: WrittenQuestion[] = [
  {
    conceptId: 'c1',
    difficulty: 'easy',
    text: 'Sharda Stationers has a copier that works as it did when it was new. A rival’s new kind makes the same copies for half the cost of toner. What describes the state of Sharda’s copier?',
    hints: ['Has anything changed in the copier itself?'],
    working: 'The copier works as before, so it is not worn. A better kind has come on the market.',
    explanation: 'It has gone out of date. Whether it should go now depends on the cost of a coming year with each of the two.',
    choices: [
      ['It is worn out, as it costs more to run than a new one', 'Took a dearer machine for a worn one.', 'Its own costs have not risen. The new kind is cheaper.', 'key'],
      ['It has failed, as nobody would choose it any more', 'Mixed up failure and a poor comparison.', 'The copier still works fully.'],
      'It is out of date, as a better kind can be had',
      ['It is too small, as the shop needs more copies', 'Added a fact that is not given.', 'Nothing is said about more copies.'],
    ],
  },
  {
    conceptId: 'c2',
    difficulty: 'medium',
    text: 'The running cost of a machine is ₹ 30,000 in every year, whatever its age. Its price is ₹ 1,00,000, and its scrap is always worth ₹ 10,000. It can work for up to 12 years. After how many years should it be replaced? Leave out interest.',
    hints: ['Which part of the yearly cost changes with the number of years?'],
    working: 'Average = ₹ 90,000 ÷ years + ₹ 30,000. 6 years: ₹ 45,000. 12 years: ₹ 37,500.',
    explanation: 'After 12 years. Nothing gets dearer with age, so the loss of ₹ 90,000 should be spread over as many years as possible.',
    choices: [
      ['After 3 years, when running costs have reached ₹ 90,000', 'Looked for the point at which two totals are equal.', 'Equal totals do not make the average lowest. It falls as long as the machine works.', 'key'],
      ['After 6 years, the middle of its life', 'Took the middle as a safe choice.', 'After 6 years the average is ₹ 45,000. After 12 years it is ₹ 37,500.'],
      ['After 1 year, before any wear can begin', 'Expected wear where there is none.', 'One year would cost ₹ 1,20,000.'],
      'After 12 years, when it can work no longer',
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'medium',
    text: 'At 10%, the present value of all costs of a pump, less its resale, is ₹ 1,73,600 for 2 years and ₹ 2,36,170 for 3 years. The factors are 0.909, 0.826 and 0.751. All running costs are paid at the end of the year. Which life is better?',
    hints: ['What do you divide each present value by?'],
    working: '2 years: ₹ 1,73,600 ÷ 1.735 = ₹ 1,00,058. 3 years: ₹ 2,36,170 ÷ 2.486 = ₹ 95,000.',
    explanation: '3 years, as an equal yearly cost of ₹ 95,000 is less than ₹ 1,00,058.',
    choices: [
      ['2 years, as the present value is lower by ₹ 62,570', 'Compared totals for different lengths of time.', 'The lower total pays for only two years of work.', 'key'],
      '3 years, as the equal yearly cost is ₹ 95,000',
      ['3 years, as the yearly cost is ₹ 78,723', 'Divided by the number of years.', 'With interest, the divisor is the sum of the factors, 2.486.'],
      ['Both alike, as interest is the same for both', 'Took one rate for equal costs.', 'The equal yearly costs differ by about ₹ 5,000.'],
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'complex',
    text: 'A works replaces all its 500 filters every 3 months in a group. An engineer proposes every 2 months, as “only 40 filters fail singly in 2 months, but 130 in 3 months”. A filter costs ₹ 20 in the group and ₹ 80 singly. Is the proposal sound?',
    hints: ['Work out the monthly cost of both plans.'],
    working: 'Every 2 months: (₹ 10,000 + 40 × ₹ 80) ÷ 2 = ₹ 6,600. Every 3 months: (₹ 10,000 + 130 × ₹ 80) ÷ 3 = ₹ 6,800.',
    explanation: 'Yes, but the gain is only ₹ 200 a month. Fewer single failures are not enough as a reason. The group must also be paid more often.',
    choices: [
      ['Yes, and it saves ₹ 7,200 a month on single failures', 'Compared the failures alone, and as if they fell in one month.', '90 fewer failures save ₹ 7,200 in unequal periods, and the group is paid more often.', 'key'],
      ['No, as the group must then be paid six times a year', 'Counted only the extra group replacements.', 'The six group replacements cost more, but the saving on single failures is a little larger.'],
      'Yes, but it saves only ₹ 200 a month in all',
      ['No, as it costs ₹ 200 a month more in all', 'Exchanged the two results.', '₹ 6,600 is the cost of the proposal, ₹ 6,800 that of the present plan.'],
    ],
  },
  {
    conceptId: 'c8',
    difficulty: 'complex',
    text: 'Of new seals, 50% fail in month 1 and 50% in month 2. A single replacement costs ₹ 12, one in the group ₹ 9. There are 300 seals, and failures are taken at the end of a month. The choice is between single replacement and a group replacement every month. What is best?',
    hints: ['Find the average life for the first plan. What does the group plan pay in its one month?'],
    working: 'Average life 1.5 months: 200 fail in a month, 200 × ₹ 12 = ₹ 2,400. Group: 300 × ₹ 9 + 150 × ₹ 12 = ₹ 4,500.',
    explanation: 'One by one, at ₹ 2,400 a month. The group price is too close to the single price, and half of the seals fail before the group replacement.',
    choices: [
      ['The group, as ₹ 9 is less than ₹ 12 for each seal', 'Compared prices and not plans.', 'The group replaces 300 seals each month, and 150 more fail singly.', 'key'],
      'One by one, as it costs ₹ 2,400 against ₹ 4,500',
      ['The group, as it costs ₹ 2,700 against ₹ 3,600', 'Left out single failures in one plan and replaced all seals in the other.', 'The group plan has 150 single failures too. One by one, only 200 are replaced in a month.'],
      ['One by one, as it costs ₹ 1,800 against ₹ 2,700', 'Took the 150 failures of the first month for every month.', 'In the long run 300 ÷ 1.5 = 200 fail in a month.'],
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

// ---------------------------------------------------------------- ladder

const ladder = [
  lessonLevel(T, 1, 'Lesson: when does a thing have to go?'),
  cardsLevel(T, 2, 'Cards: best age, average life, group plans'),
  questionLevel(T, 3, 'recognition', 'Reasons, and what age does to costs', 10, 0.8, {
    templateIds: ['T28.name-the-cause', 'T28.what-a-longer-life-does', 'T28.true-about-causes'],
    handwrittenIds: hwIds(T, 1),
  }),
  questionLevel(T, 4, 'practice', 'First figures', 10, 0.7, {
    templateIds: ['T28.average-yearly-cost', 'T28.cost-of-one-year-alone', 'T28.average-life', 'T28.chance-from-survivors'],
  }),
  questionLevel(T, 5, 'guided', 'The best age', 8, 0.7, {
    templateIds: ['T28.average-after-one-more-year', 'T28.best-year-to-replace', 'T28.tf-best-age'],
    handwrittenIds: hwIds(T, 2),
  }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'With interest', 8, 0.7, {
    templateIds: ['T28.present-value-of-costs', 'T28.best-year-with-interest', 'T28.equal-yearly-cost-with-interest'],
    handwrittenIds: hwIds(T, 3),
  }),
  questionLevel(T, 7, 'medium', 'Sudden failure', 10, 0.7, {
    templateIds: ['T28.cost-of-replacing-one-by-one', 'T28.failures-in-the-second-month', 'T28.monthly-cost-of-a-group-plan', 'T28.true-about-group-replacement'],
  }),
  questionLevel(T, 8, 'complex', 'Group or one by one?', 10, 0.7, {
    templateIds: ['T28.failures-in-the-third-month', 'T28.best-group-interval', 'T28.saving-by-group-replacement', 'T28.highest-price-for-the-group', 'T28.advice-on-replacement'],
    handwrittenIds: hwIds(T, 4, 5),
  }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 210 }),
];

const glossary = [
  { term: 'Replacement problem', definition: 'The choice of when, and in what way, a machine or part should give way to a new one.' },
  { term: 'Wear', definition: 'The slow loss of quality with use and time, seen in rising running costs or poorer work.' },
  { term: 'Obsolescence', definition: 'Being out of date because a better or cheaper kind can be had.' },
  { term: 'Resale value', definition: 'What a machine could be sold for at a given age; scrap value if it can only be broken up.' },
  { term: 'Average yearly cost', definition: 'The loss in value and all running costs so far, divided by the years.' },
  { term: 'Best age (economic life)', definition: 'The number of years that gives the lowest average yearly cost.' },
  { term: 'Present value factor', definition: 'What one rupee paid at a later date is worth today at a given rate of interest.' },
  { term: 'Equal yearly cost', definition: 'The same sum in each year whose present value equals that of all costs of the machine.' },
  { term: 'Average life', definition: 'The mean time for which new items work: each month weighed with the share that fails in it.' },
  { term: 'Single replacement', definition: 'Replacing each item only when it has failed.' },
  { term: 'Group replacement', definition: 'Replacing all items together at fixed intervals, also those that still work.' },
  { term: 'Interval', definition: 'The time from one group replacement to the next.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P09',
    unitId: 'P09-M7',
    unitTitle: 'Economics of maintenance and spares management',
    title: 'Replacement of machines',
    summary:
      'Why machines and parts are replaced; the average yearly cost of a machine that wears out and the best age to replace it, without and with interest; items that fail suddenly, their average life and failures month by month, and the choice between single and group replacement.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
