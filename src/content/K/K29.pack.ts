/**
 * K29 Controllable variances, and the relevant cost approach: the topic pack. Who can control what, a basic standard with
 * a revision variance, and what a variance costs when material or hours are scarce, to spare or already paid for.
 */
import { formatRupees as r } from '@/engine/math/money';
import { costOfAScarceUnit, relevantUsage } from '@/engine/strategic/relevantVariance';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';

const T = 'K29';

const concepts: Concept[] = [
  { id: 'c1', title: 'Who can control it?', oneLiner: 'Send each variance to the person who can act on its cause, and in time.', links: ['c2', 'c6'] },
  { id: 'c2', title: 'A basic standard and its revision', oneLiner: 'Keep the old standard, and show the step to the current one as a revision variance.', links: ['c1'] },
  { id: 'c3', title: 'Scarce material', oneLiner: 'A wasted kilogram costs its price and the contribution that it would have earned.', links: ['c4', 'c6'] },
  { id: 'c4', title: 'Scarce hours', oneLiner: 'An hour lost where all work waits costs its wage and the sales of that hour.', links: ['c3', 'c5'] },
  { id: 'c5', title: 'Spare time and old stock', oneLiner: 'What was paid for in any case, and has no other use, costs nothing more.', links: ['c4', 'c6'] },
  { id: 'c6', title: 'Two reports, one result', oneLiner: 'The total stays the same. The relevant report shows where the money was lost.', links: ['c1', 'c3', 'c4'] },
];

// ---------------------------------------------------------------- the worked example

/** Sone Cookware, March: 4,000 kg of aluminium can be had, enough for 2,000 pans at 2 kg. */
const [PRICE, KG, STEEL, HOUR, OTHER] = [500, 2, 60, 80, 60];
export const CONTRIBUTION = PRICE - KG * STEEL - HOUR - OTHER;
const [PLANNED, MADE, USED, PAID, HOURS] = [2000, 1900, 4000, 63, 1960];
export const BUDGET = PLANNED * CONTRIBUTION;
export const ACTUAL = MADE * (PRICE - OTHER) - USED * PAID - HOURS * HOUR;
export const USAGE = relevantUsage({ standard: MADE * KG, actual: USED, standardPrice: STEEL, contribution: CONTRIBUTION, perUnit: KG });
export const [VOLUME, PRICE_VARIANCE, PACE] = [(MADE - PLANNED) * CONTRIBUTION, USED * (STEEL - PAID), (MADE - HOURS) * HOUR];
export const KILO = costOfAScarceUnit({ standardPrice: STEEL, contribution: CONTRIBUTION, perUnit: KG });

const n = (x: number) => r(x).replace('₹ ', '');
const way = (x: number) => `${r(Math.abs(x))} ${x > 0 ? 'favourable' : 'adverse'}`;
const col = (x: number) => (x === 0 ? 'Nil' : `${n(Math.abs(x))} ${x > 0 ? 'favourable' : 'adverse'}`);
const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c3',
    difficulty: 'medium',
    text: 'In April aluminium is no longer scarce, but orders are: Sone Cookware can sell only 1,900 pans. Again 200 kg too many are used. What does this waste cost now?',
    hints: ['Would more aluminium have led to more sales?'],
    working: 'More material can be bought at ₹ 60, and no pan more could be sold. 200 × ₹ 60 = ₹ 12,000.',
    explanation: 'Only ₹ 12,000. Demand holds the sales down now, so a wasted kilogram costs its price and nothing more. The missing 100 pans are a matter of demand.',
    choices: [
      ['₹ 36,000, as in March', 'Kept the relevant cost of March.', 'It rested on scarce material. That has changed.', 'key'],
      ['Nothing, as sales were lost for another reason', 'Let the price of the kilogram fall away too.', 'The 200 kg had to be bought.'],
      '₹ 12,000, as no sale was lost through the waste',
      ['₹ 24,000, as only the contribution counts', 'Took the wrong half.', 'The contribution was not lost through the waste, and the price was.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'medium',
    text: 'The polishers of Sone Cookware are paid by the month and have work for four days a week. Last week they took 30 hours longer than the standard, at ₹ 80 an hour. No pan was late. What should the controller say about the ₹ 2,400 adverse?',
    hints: ['What would the firm have saved, if the polishers had been quicker?'],
    working: 'Pay is the same with or without the 30 hours. No sale was lost, and no overtime was paid.',
    explanation: 'The firm lost nothing this week. The hours came out of paid time without work. The question for later is another one: does the firm need so many polishers?',
    choices: [
      ['It is the first loss to cure, as it stands in the books', 'Took the books for the money.', 'To cure it would save nothing at present.', 'key'],
      'It cost nothing extra: the hours were paid in any case',
      ['It cost more, as sales are lost in every idle hour', 'Took the polishers for the limiting factor.', 'They have time to spare, and no pan was late.'],
      ['It is a revision variance, for which nobody is asked', 'Mixed up two ideas.', 'The standard is not in doubt here.'],
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**A fair report**',
      'A report on variances should make somebody act. For that it needs three things: the right **person**, the right **time** and the right **sum**.',
      '',
      '**The right person.** A variance is **controllable** if a named person could have changed its cause. So the same variance may be controllable for one manager and not for another:',
      '- Price: the buyer. Use of material, hours and power: the works manager. Leases, size of plant and general pay: the board. Taxes, tariffs and world prices: nobody in the firm.',
      '- The longer the time that you look at, the more can be controlled. The rent of this month is fixed. The rent after the lease is not.',
      '- Some causes are shared. If weak material was also handled badly, the buyer and the works explain the variance together: **joint responsibility**.',
      '',
      '**The right time.** Hours and kilograms go to the foreman every day, and totals in rupees to the board every month. A late report finds a cause that nobody remembers.',
      '',
      '**A basic standard.** Some firms keep a **basic standard** for years, to compare the months. When conditions change, they set a **current standard** beside it. The step between them is the **revision variance**: (basic − current) × output made. It is taken out first, and the rest is controllable. You have met the same idea in Planning and operating variances. There the second standard is found afterwards. Here it is put into the books as soon as the conditions change.',
    ].join('\n'),
  },
  {
    type: 'example',
    title: 'Worked example: Sone Cookware in March',
    md: [
      `A pan sells for ₹ ${PRICE}. It takes ${KG} kg of aluminium at ₹ ${STEEL}, an hour of work at ₹ ${HOUR} and other variable costs of ₹ ${OTHER}. So it earns a contribution of ₹ ${CONTRIBUTION}. Only ${n(USED)} kg of aluminium can be had in a month, enough for ${n(PLANNED)} pans, and every pan can be sold.`,
      '',
      `In March all ${n(USED)} kg were used, at ₹ ${PAID} a kg, but only ${n(MADE)} pans came out. They took ${n(HOURS)} hours. Workers are hired by the hour.`,
      '',
      `**The usual report** values the ${n(USED - MADE * KG)} kg of waste at ₹ ${STEEL} and asks the sales office about ${n(PLANNED - MADE)} pans that were not sold.`,
      `**The relevant report** asks what a wasted kilogram costs. It was paid for: ₹ ${STEEL}. And it could have earned half of the contribution of a pan: ₹ ${CONTRIBUTION} ÷ ${KG} = ₹ ${CONTRIBUTION / KG}. Together ₹ ${KILO}.`,
    ].join('\n'),
    table: {
      caption: 'From budgeted to actual contribution (₹)',
      head: ['Line', 'Usual report', 'Relevant cost report'],
      rows: [
        ['Budgeted contribution', n(BUDGET), n(BUDGET)],
        ['Sales volume', col(VOLUME), 'Nil'],
        ['Material price', col(PRICE_VARIANCE), col(PRICE_VARIANCE)],
        ['Material usage', col(USAGE.usual), col(USAGE.relevant)],
        ['Labour efficiency', col(PACE), col(PACE)],
        ['Actual contribution', n(ACTUAL), n(ACTUAL)],
      ],
    },
  },
  {
    type: 'text',
    md: [
      '**What has changed?**',
      `Both reports end at the same ${r(ACTUAL)}. But the usual one sends the sales office to look for ${n(PLANNED - MADE)} pans, for which it had buyers. The relevant one shows ${way(USAGE.relevant)} where the loss was made: at the cutting table. If less waste saves ${r(-USAGE.relevant)} a month, a new cutting tool looks quite different than at ${r(-USAGE.usual)}.`,
      '',
      'Two rules keep the figures right:',
      '- **Do not count twice.** What goes into usage comes out of the sales volume variance.',
      '- **The price variance stays as it is.** No sale hangs on the price that was paid.',
    ].join('\n'),
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'table',
    table: {
      caption: 'What an hour or a kilogram too many really costs',
      head: ['Situation', 'Relevant cost', 'Example'],
      rows: [
        ['It limits the sales', 'Standard price + contribution lost with it', '2 hours at ₹ 90 each, contribution ₹ 300 a unit: ₹ 90 + ₹ 150 = ₹ 240 an hour'],
        ['More can be had at once', 'Standard price', 'Workers by the hour: ₹ 90'],
        ['Made up in overtime', 'Full overtime pay', '₹ 90 × 1.5 = ₹ 135'],
        ['Paid in any case, no work waits', 'Nothing extra', 'Monthly pay in a quiet month'],
        ['Old stock that will not be bought again', 'What it could still bring or save', 'Scrap value of ₹ 25 a kg'],
      ],
    },
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'steps',
    title: 'How to work a relevant cost report',
    steps: [
      { title: 'Find what limits the sales', md: 'Demand, a material, or the hours of one machine or grade. Only one of them does so at a time, as a rule.' },
      { title: 'Work out its contribution', md: 'Contribution of a product ÷ the kilograms or hours that it takes. You know this from Limiting factors and the best product mix.' },
      { title: 'Value the waste of the scarce input', md: '(Standard − actual) × (standard price + contribution of a unit of input). For hours, take in the idle ones.' },
      { title: 'Take the same units out of sales volume', md: 'What is left there comes from the sales office or from the market.' },
      { title: 'Value the rest by its situation', md: 'Look at spare time, overtime and old stock. Then rank the causes by what a cure would bring.' },
    ],
  },
  {
    type: 'why',
    md: [
      '**Why do the books not show this?**',
      'Standard costing was made to value stock and to watch over prices and quantities. It gives every hour the same value, its wage. But an hour at a machine for which all work waits decides how much the whole firm can sell, and an hour in a quiet shop decides nothing.',
      '',
      'So the usual variances may send people to the wrong place. A shop with time to spare is pressed to save hours that bring nothing, or to make more than the next shop can use. Keep the usual variances for the accounts, and use relevant costs when you choose what to cure first.',
    ].join('\n'),
  },
];

// ---------------------------------------------------------------- cards

const card = cardMaker(T);

const cards = [
  card('c1', 'Controllable variance', 'One whose cause a named person could have changed. It depends on the level of the manager and on the time.', 'Power used: the works. Power tariff: nobody in the firm.', 'Calling a cost controllable or not without naming for whom.'),
  card('c1', 'Joint responsibility', 'Two managers share a cause and explain the variance together.', 'Weak thread, and looms set too fast: buyer and works.', 'Pushing the variance to the department in whose books it stands.'),
  card('c1', 'A good report on variances', 'Prompt, to the person who can act, with the uncontrollable part shown apart, and in both directions.', 'Hours to the foreman each evening, rupees to the board each month.', 'An exact report that comes two months late.'),
  card('c2', 'Basic standard and current standard', 'Basic: kept unchanged for years, to compare. Current: fits the conditions of this period.', 'Basic ₹ 200, current ₹ 212 a unit.', 'Judging a manager by the basic standard.'),
  card('c2', 'Revision variance', '(Basic − current standard cost) × output made. It is not controllable and is shown by itself.', '(200 − 212) × 3,000 = ₹ 36,000 adverse.', 'Using the planned output.'),
  card('c2', 'Revision variance or planning variance?', 'Both lie between two standards. The current standard is put into the books when conditions change. The ex post standard is found after the period.', 'Pay agreement in May: current standard from May.', 'Taking either of them for the work of a manager.'),
  card('c3', 'What a wasted kilogram of scarce material costs', 'Standard price + contribution of a product ÷ kilograms for a product.', '₹ 60 + ₹ 240 ÷ 2 = ₹ 180.', 'Stopping at the price.'),
  card('c3', 'Usage variance at relevant cost', '(Standard − actual quantity) × (standard price + contribution of a kilogram).', '(3,800 − 4,000) × ₹ 180 = ₹ 36,000 adverse.', 'Leaving the same lost units in the sales volume variance.'),
  card('c3', 'Price variance of a scarce material', 'As usual: actual quantity × (standard − actual price).', '4,000 × (60 − 63) = ₹ 12,000 adverse.', 'Adding lost contribution to it.'),
  card('c4', 'An hour lost at the bottleneck', 'Wage + contribution of an hour. This holds for idle and for slow hours.', '₹ 90 + ₹ 300 ÷ 2 = ₹ 240.', 'Taking the idle time variance of the books for the loss.'),
  card('c4', 'A unit spoiled after the bottleneck', 'Costs its selling price less the costs that are not yet spent.', 'Price ₹ 500, finishing ₹ 40 still to come: ₹ 460.', 'Counting only the material.'),
  card('c4', 'Dearer workers at the bottleneck', 'Set the adverse rate variance on all hours against the saved hours at wage + contribution.', '200 × ₹ 20 = ₹ 4,000 more pay; 30 hours × ₹ 240 = ₹ 7,200 gained.', 'Valuing the saved hours at the wage only.'),
  card('c5', 'Slow work with time to spare', 'Hours that are paid in any case cost nothing extra. Overtime costs its full pay.', '50 hours too many, 30 of them spare: 20 × ₹ 135.', 'Taking the whole efficiency variance as money lost.'),
  card('c5', 'Waste of old stock', 'Costs what the stock could still bring or save, and not what it once cost.', 'Scrap value ₹ 25 a kg.', 'Using the purchase price, a sunk cost.'),
  card('c6', 'Usual and relevant report', 'Both lead from the same budgeted to the same actual contribution. Lost sales move from sales volume to the cause.', 'Volume 24,000 + usage 12,000 = usage 36,000.', 'Counting the lost sales twice.'),
  card('c6', 'Which stop should be cured first?', 'The one whose cure brings most: lost contribution at the bottleneck, overtime elsewhere, nothing where time is to spare.', '25 hours at ₹ 340 come before 120 hours at ₹ 60.', 'Ranking by hours × wage.'),
];

// ---------------------------------------------------------------- hand-written questions

const written: WrittenQuestion[] = [
  {
    conceptId: 'c1',
    difficulty: 'easy',
    text: 'The canteen of a works cost ₹ 60,000 more than allowed: ₹ 45,000 since the board made lunch free, and ₹ 15,000 since food was thrown away. How much should the canteen manager explain?',
    hints: ['Which of the two could the canteen manager have changed?'],
    working: 'Free lunch was decided by the board. Food thrown away is a matter of planning in the kitchen.',
    explanation: '₹ 15,000. The rest belongs to a decision of the board and is shown apart.',
    choices: [
      ['₹ 60,000, as it is the canteen’s budget', 'Went by the name on the budget.', 'The manager could not change the decision of the board.', 'key'],
      ['₹ 45,000, as it is the larger part', 'Went by size.', 'The larger part was decided at the top.'],
      ['Nothing, as canteens do not make goods', 'Took service departments out of control.', 'Waste of food can be controlled like any other waste.'],
      '₹ 15,000, for the food that was thrown away',
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'medium',
    text: 'A report at relevant cost shows ₹ 80,000 adverse for lost hours at the oven, including lost contribution. The same report still shows a sales volume variance of ₹ 50,000 adverse for the units that the oven did not bake. What is wrong?',
    hints: ['Can one lost unit appear in two lines?'],
    working: 'The ₹ 80,000 holds the wages and the contribution of the units that were not baked. The volume variance holds the same contribution.',
    explanation: 'The lost contribution is counted twice. The volume variance for these units has to go, or the report will not end at the actual contribution.',
    choices: [
      'The ₹ 50,000 is counted twice and has to be taken out of volume',
      ['The ₹ 80,000 should be shown at the wage only', 'Went back to the usual report for one line.', 'Then the loss at the oven would be hidden again.', 'key'],
      ['Nothing, as two departments are concerned', 'Took one loss for two.', 'The units were lost once, at the oven.'],
      ['The ₹ 50,000 should be added to the ₹ 80,000 in the oven line', 'Added a sum that is already there.', 'The ₹ 80,000 holds the contribution of these units.'],
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'medium',
    text: 'A dye house limits the sales of a mill. Its manager proudly reports a favourable maintenance cost variance of ₹ 20,000: the monthly service was skipped. In the next month the dye house stood still for 60 hours. An hour there is worth ₹ 1,100 with wages and lost contribution. What do you conclude?',
    hints: ['What did the stop cost?'],
    working: '60 × ₹ 1,100 = ₹ 66,000 lost, against ₹ 20,000 saved. If the stop came from the skipped service, the net loss is ₹ 46,000.',
    explanation: 'If the stop came from the skipped service, the saving cost the mill ₹ 46,000 net. At the place where all work waits, service is the last thing to save on.',
    choices: [
      ['The saving was good, and the stop is another matter', 'Read two months that belong together one by one.', 'A stop after a skipped service has to be looked at together with it.', 'key'],
      'If the two are linked, the saving cost ₹ 46,000 net',
      ['If the two are linked, the saving cost ₹ 66,000 net', 'Left out what was saved.', '₹ 20,000 of service was not paid.'],
      ['The mill lost only the wages of 60 hours', 'Valued the hours at the wage.', 'The dye house limits the sales.'],
    ],
  },
  {
    conceptId: 'c3',
    difficulty: 'complex',
    text: 'A scarce wood costs ₹ 100 a kg, and a table takes 5 kg and earns a contribution of ₹ 600. A new saw would save 80 kg a month and cost ₹ 12,000 a month in rent. By the usual variance it does not pay. Should it be hired?',
    hints: ['What is a saved kilogram worth?'],
    working: 'Usual: 80 × 100 = ₹ 8,000. Relevant: 80 × (100 + 600 ÷ 5) = 80 × 220 = ₹ 17,600.',
    explanation: 'Yes, as long as the wood is scarce and the tables can be sold: ₹ 17,600 against ₹ 12,000. If wood can be had freely again, the saw saves only ₹ 8,000.',
    choices: [
      ['No: it saves ₹ 8,000 and costs ₹ 12,000', 'Valued the wood at its price.', 'Each saved kilogram also makes a fifth of a table possible.', 'key'],
      ['No: it saves ₹ 9,600 and costs ₹ 12,000', 'Took the lost contribution without the price.', 'The saved kilogram has its price as well: the contribution is after paying for the wood.'],
      ['Yes: it saves ₹ 56,000 and costs ₹ 12,000', 'Gave each kilogram the contribution of a table.', 'A table takes 5 kg.'],
      'Yes, while the wood is scarce: it saves ₹ 17,600',
    ],
  },
  {
    conceptId: 'c2',
    difficulty: 'complex',
    text: 'The basic standard is ₹ 80 a unit and the current one ₹ 86. For 5,000 units the books show a total cost variance of ₹ 24,000 adverse against the basic standard. The works manager is asked to explain ₹ 24,000. What is fair?',
    hints: ['How much of it was to be expected after the revision?'],
    working: 'Revision variance: (80 − 86) × 5,000 = ₹ 30,000 adverse. Controllable: −24,000 + 30,000 = ₹ 6,000 favourable.',
    explanation: 'The revision explains ₹ 30,000 adverse. So the managers did better than the current standard by ₹ 6,000, and the question should be what went well.',
    choices: [
      ['Explain ₹ 24,000, as the basic standard is in the books', 'Judged by a standard that no longer fits.', 'The basic standard is kept to compare the months, not to judge people.', 'key'],
      ['Explain ₹ 54,000, with the revision added', 'Added the revision in the wrong direction.', 'The ₹ 24,000 already holds the revision.'],
      'Nothing adverse: the controllable part is ₹ 6,000 favourable',
      ['Explain ₹ 6,000 adverse, the part left over', 'Lost the direction.', 'The revision alone would have made it ₹ 30,000 adverse. It came to less.'],
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

// ---------------------------------------------------------------- ladder

const ladder = [
  lessonLevel(T, 1, 'Lesson: the right person and the right sum'),
  cardsLevel(T, 2, 'Cards: control and relevant cost'),
  questionLevel(T, 3, 'recognition', 'Who, and how much?', 10, 0.8, {
    templateIds: ['K29.who-can-control-it', 'K29.true-controllable', 'K29.what-does-it-really-cost', 'K29.match-the-term'],
    handwrittenIds: hwIds(T, 1),
  }),
  questionLevel(T, 4, 'practice', 'First figures', 10, 0.7, { kinds: ['mcq'], difficulty: ['easy'] }),
  questionLevel(T, 5, 'guided', 'Revision, kilograms and hours', 8, 0.7, {
    templateIds: ['K29.revision-variance', 'K29.what-a-wasted-kilogram-costs', 'K29.idle-hours-at-the-bottleneck', 'K29.controllable-total-of-a-manager', 'K29.usage-variance-at-its-true-cost'],
  }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Scarce, to spare, or paid anyway', 10, 0.7, {
    templateIds: ['K29.usage-variance-at-its-true-cost', 'K29.efficiency-variance-at-the-bottleneck', 'K29.extra-hours-with-time-to-spare', 'K29.what-does-it-really-cost', 'K29.true-relevant-cost'],
    handwrittenIds: hwIds(T, 2, 3),
  }),
  questionLevel(T, 7, 'medium', 'Fair reports', 10, 0.7, {
    templateIds: ['K29.what-is-left-after-the-revision', 'K29.controllable-total-of-a-manager', 'K29.match-the-term', 'K29.tf-reports-and-decisions', 'K29.true-relevant-cost'],
  }),
  questionLevel(T, 8, 'complex', 'Harder questions', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 4, 5) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 180 }),
];

const glossary = [
  { term: 'Controllable variance', definition: 'A variance whose cause a named person could have changed.' },
  { term: 'Uncontrollable variance', definition: 'A variance with a cause outside the reach of the person who is asked, such as a new tax.' },
  { term: 'Basic standard', definition: 'A standard kept unchanged for a long time, so that months and years can be compared.' },
  { term: 'Current standard', definition: 'A standard that fits the conditions of the present period.' },
  { term: 'Revision variance', definition: 'Basic standard cost less current standard cost, for the output that was made.' },
  { term: 'Responsibility centre', definition: 'A part of the firm whose head answers for its costs or results.' },
  { term: 'Joint responsibility', definition: 'The duty of two managers to explain one variance together.' },
  { term: 'Relevant cost of a variance', definition: 'What the firm would have saved or earned without the variance.' },
  { term: 'Opportunity cost', definition: 'What is given up when a scarce thing is used for one purpose and not for the next best one.' },
  { term: 'Bottleneck', definition: 'The machine, grade or department for which all work waits and which limits the sales.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P16',
    unitId: 'P16-M5',
    unitTitle: 'Evaluating performance',
    title: 'Controllable variances, and the relevant cost approach',
    summary:
      'Which manager can control which variance, basic and current standards with the revision variance, and variances at their relevant cost: scarce material, idle and slow hours at a bottleneck, spare time, overtime and old stock, with the usual and the relevant report side by side.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
