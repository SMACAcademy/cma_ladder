/**
 * C37 Replace, expand, shut down: the topic pack. It goes on from Paper 8 to the yearly cost of a machine,
 * the right year to replace it, three ways to raise output, what an expansion must earn, plans that may
 * not come off, and closing for a time.
 */
import { formatRupees as r } from '@/engine/math/money';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from './costing.helpers';

const T = 'C37';

const concepts: Concept[] = [
  { id: 'c1', title: 'What changes from plan to plan', oneLiner: 'Count what stops, what starts and what is given up, in every part of the firm.', links: ['c2', 'c4', 'c7'] },
  { id: 'c2', title: 'Replace now, later or not at all', oneLiner: 'Compare the cost of one more year with the old machine and of a year with the new one.', links: ['c1', 'c3'] },
  { id: 'c3', title: 'Ranges of several methods', oneLiner: 'Each method is cheapest over a range of output, and some are never the cheapest.', links: ['c2', 'c4'] },
  { id: 'c4', title: 'Three ways to raise output', oneLiner: 'Subcontract, run a second shift or build: from low to high fixed cost.', links: ['c3', 'c5'] },
  { id: 'c5', title: 'What an expansion must earn', oneLiner: 'Its own fixed cost, a return on the money put in, and any price cut on present units.', links: ['c4', 'c6'] },
  { id: 'c6', title: 'Several plans, and what may go wrong', oneLiner: 'Take the highest profit, not the highest sales, and test the plan with fewer sales.', links: ['c5', 'c8'] },
  { id: 'c7', title: 'Closing for a time', oneLiner: 'Set the contribution lost and the cost of closing against the fixed cost that stops.', links: ['c1', 'c8'] },
  { id: 'c8', title: 'Beyond the figures', oneLiner: 'Workers, customers, rivals and the state of the plant can turn a close choice.', links: ['c6', 'c7'] },
];

// ---------------------------------------------------------------- the worked examples

/** Anjani Biscuits: the old oven in two coming years, and a year with a new one. */
export const OLD = [
  { running: 140_000, repair: 20_000, from: 60_000, to: 45_000 },
  { running: 145_000, repair: 45_000, from: 45_000, to: 35_000 },
] as const;
export const yearOfOld = (o: (typeof OLD)[number]): number => o.running + o.repair + o.from - o.to;
export const NEW_OVEN = { price: 500_000, end: 100_000, life: 8, interest: 10, running: 85_000 } as const;
export const YEAR_OF_NEW = (NEW_OVEN.price - NEW_OVEN.end) / NEW_OVEN.life + (NEW_OVEN.price * NEW_OVEN.interest) / 100 + NEW_OVEN.running;

/** Extra boxes at a price of 120: contribution of a box, and the fixed cost of each way for a year. */
export const WAYS = [
  { name: 'Subcontract', each: 120 - 100, fixed: 0 },
  { name: 'Second shift', each: 120 - 88, fixed: 42_000 },
  { name: 'New line', each: 120 - 76, fixed: 114_000 },
] as const;
export const gain = (w: (typeof WAYS)[number], boxes: number): number => boxes * w.each - w.fixed;

/** A slump of four months. */
export const SLUMP = { months: 4, units: 1500, each: 30, fixed: 90_000, goes: 35_000, once: 60_000 } as const;
export const LOSS = {
  open: SLUMP.months * (SLUMP.fixed - SLUMP.units * SLUMP.each),
  closed: SLUMP.months * SLUMP.goes + SLUMP.once,
} as const;

/** Monthly units below which it costs less to close for the slump. */
export const SHUT_DOWN = (SLUMP.fixed - SLUMP.goes - SLUMP.once / SLUMP.months) / SLUMP.each;

const n = (x: number) => (x < 0 ? `(${r(-x).replace('₹ ', '')})` : r(x).replace('₹ ', ''));
const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c2',
    difficulty: 'medium',
    text: 'The books of Anjani Biscuits show the old oven at ₹ 1,10,000, though it would fetch only ₹ 60,000. The accountant wants to add the ₹ 50,000 of loss to the cost of the new oven. What would be right?',
    hints: ['Can either choice bring back the ₹ 50,000?'],
    working: 'The price of the old oven was paid years ago. The fall in its value is the same whether the oven is kept or sold.',
    explanation: 'Leave the loss out. The choice depends on what can still change: sale values, repairs, running costs and the price of the new oven.',
    choices: [
      ['Add it, since it appears only when the oven is sold', 'Took an entry in the books for a cost.', 'Selling makes the loss visible. It does not cause it.', 'key'],
      ['Add half of it, as the old oven has run half its life', 'Shared out a past cost.', 'No part of it depends on the choice.'],
      'Leave it out, since no choice can change it now',
      ['Add it to the cost of keeping the old oven instead', 'Moved a past cost to the other side.', 'It belongs to neither side.'],
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'medium',
    text: 'Anjani Biscuits now expects orders for 5,000 extra boxes in a good year and 3,000 in a poor one. Up to 3,500 boxes subcontracting earns the most, and from 3,500 to 6,000 the second shift does. What follows?',
    hints: ['Find each figure in the ranges.'],
    working: '5,000 boxes: second shift 1,18,000, subcontract 1,00,000. 3,000 boxes: second shift 54,000, subcontract 60,000.',
    explanation: 'The best way depends on the year. The second shift gains ₹ 18,000 more in a good year and ₹ 6,000 less in a poor one.',
    choices: [
      'The second shift gains ₹ 18,000 in a good year and loses ₹ 6,000 in a poor one, against subcontracting',
      ['The new line is best, since it has the highest contribution on each of the boxes sold in either year', 'Looked at contribution per box only.', 'It earns more than the second shift only above 6,000 boxes.', 'key'],
      ['Subcontracting is best in both years, since it brings no fixed cost that has to be paid', 'Looked at fixed cost only.', 'At 5,000 boxes the second shift earns ₹ 18,000 more.'],
      ['The second shift is best in both years, since 4,000 boxes are the average of the two', 'Judged both years by their average.', 'At 3,000 boxes subcontracting earns more.'],
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**One method for three big questions**',
      'Should an old machine go? Should the plant grow? Should it close for a time? The questions look different, but the method is the same:',
      '1. **List the plans**, and always include “go on as now”.',
      '2. For each plan, write down only what **differs**: costs that stop, costs that start, income gained and income given up.',
      '3. Compare the plans for the **same period and the same output**.',
      '4. Ask what happens if the hopes do not come true, and what the figures leave out.',
      '',
      'In short choices, fixed cost is often the same in all plans. Here it is not. A new line, a second shift or a closure **changes** fixed cost, so contribution alone cannot decide.',
    ].join('\n'),
  },
  {
    type: 'example',
    title: 'Worked example: when should the oven go?',
    md: [
      'Anjani Biscuits can buy a new oven for ₹ 5,00,000. It lasts 8 years and can be sold for ₹ 1,00,000 at the end. Interest is 10% a year on the price, and running it costs ₹ 85,000 a year. A year with it costs:',
      `₹ 50,000 of depreciation + ₹ 50,000 of interest + ₹ 85,000 = **${r(YEAR_OF_NEW)}**.`,
      '',
      'The old oven can be sold for ₹ 60,000 today, ₹ 45,000 in one year and ₹ 35,000 in two. Its repairs grow. The fall in its sale value is a real cost of waiting. Interest on that sale value is left out here.',
      '',
      'A question says how interest is to be charged. For a machine or a plant that is bought for many years, it is usually charged on the full price, as here. For small tools and dies it is often left out, and the question then says so.',
      '',
      `Next year the old oven costs ${r(yearOfOld(OLD[0]))}, less than the new one. In the year after, it costs ${r(yearOfOld(OLD[1]))}, which is more. So the firm should **keep it for one year and then replace it**.`,
    ].join('\n'),
    table: {
      caption: 'Cost of the old oven, year by year (₹)',
      head: ['Year', 'Running', 'Repair', 'Fall in sale value', 'Cost of the year', 'A year with the new oven'],
      rows: OLD.map((o, i) => [['First', 'Second'][i] as string, n(o.running), n(o.repair), n(o.from - o.to), n(yearOfOld(o)), n(YEAR_OF_NEW)]),
    },
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'example',
    title: 'Worked example: three ways to make more',
    md: [
      'The firm is full, and shops want more biscuits at ₹ 120 a box. It can:',
      '- **subcontract** at ₹ 100 a box;',
      '- run a **second shift** at a variable cost of ₹ 88 a box, with ₹ 42,000 a year for a supervisor and lighting;',
      '- put in a **new line** at ₹ 76 a box, with ₹ 1,14,000 a year for depreciation, interest and staff.',
      '',
      'Subcontracting and the second shift earn the same at ₹ 42,000 ÷ ₹ 12 = 3,500 boxes. The second shift and the new line earn the same at ₹ 72,000 ÷ ₹ 12 = 6,000 boxes. So each way has its **range**.',
    ].join('\n'),
    table: {
      caption: 'Extra profit for a year (₹)',
      head: ['Extra boxes', ...WAYS.map((w) => w.name), 'Best way'],
      rows: [2000, 4000, 8000].map((b) => {
        const g = WAYS.map((w) => gain(w, b));
        return [n(b), ...g.map(n), (WAYS[g.indexOf(Math.max(...g))] as (typeof WAYS)[number]).name];
      }),
    },
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'steps',
    title: 'Before you say yes to an expansion',
    steps: [
      { title: 'What must it earn?', md: 'A plant that costs ₹ 8,00,000 and adds ₹ 1,00,000 a year to fixed cost should also earn a return, say 15%, or ₹ 1,20,000. With a contribution of 40% of sales, it needs extra sales of ₹ 2,20,000 ÷ 40% = ₹ 5,50,000 a year.' },
      { title: 'Does the price have to fall?', md: 'To sell more, a firm often cuts its price, and the cut falls on **all** units. With 10,000 units and a cut of ₹ 5, it loses ₹ 50,000 before one more unit is sold.' },
      { title: 'What if only half the sales come?', md: 'The price cut and the fixed cost stay in full. So half the extra sales do not mean half the gain. They may mean a loss. Work out the plan at a lower figure too.' },
      { title: 'Which plan is best of several?', md: 'Put the extra contribution of each plan beside its extra fixed cost. The plan with the most sales is often one step too far: its last units cost more to win than they bring.' },
    ],
  },
  {
    type: 'example',
    title: 'Worked example: close for the slump?',
    md: [
      'Another works of the firm expects a slump of four months. It could sell 1,500 units a month with a contribution of ₹ 30 each. Fixed cost is ₹ 90,000 a month, and ₹ 35,000 of it goes on when the works are closed. Closing and opening again cost ₹ 60,000.',
      '',
      `Working on loses **${r(LOSS.open)}**, and closing costs **${r(LOSS.closed)}**. The works should stay open.`,
      '',
      'Closing saves ₹ 55,000 − ₹ 45,000 = ₹ 10,000 in each month. It would take **six months** to win back the ₹ 60,000. The longer the slump, the stronger the case for closing.',
      '',
      `The **shut-down point** gives the same answer in units. Spread the cost of closing and opening over the slump: ₹ 60,000 ÷ 4 = ₹ 15,000 a month. Closing then saves a net ₹ 55,000 − ₹ 15,000 = ₹ 40,000 a month, and ₹ 40,000 ÷ ₹ 30 is about ${n(Math.round(SHUT_DOWN))} units. The works expect to sell ${n(SLUMP.units)} units, which is more, so they work on. For the point in rupees of sales, divide by the P/V ratio.`,
    ].join('\n'),
    table: {
      caption: 'Four months, open or closed (₹)',
      head: ['Item', 'Work on', 'Close'],
      rows: [
        ['Fixed cost', n(SLUMP.months * SLUMP.fixed), n(SLUMP.months * SLUMP.goes)],
        ['Closing and opening again', 'Nil', n(SLUMP.once)],
        ['Less: Contribution', n(SLUMP.months * SLUMP.units * SLUMP.each), 'Nil'],
        ['Loss', n(LOSS.open), n(LOSS.closed)],
      ],
    },
  },
  {
    type: 'why',
    md: [
      '**Why does the fall in sale value count, but not the book value?**',
      'Ask what the firm would have in its hands under each choice. Sell today, and it has ₹ 60,000. Sell in a year, and it has ₹ 45,000. The ₹ 15,000 between them depends on the choice, so it is a cost of waiting. The book value is ₹ 1,10,000 under both choices. It tells what was paid and how it was spread, and nothing that can still be changed.',
      'The same test sorts every item in this topic. Rent under a long lease is paid whether the works run or not, so it drops out. A supervisor hired only for a second shift is a “fixed” cost, but it comes with the plan, so it stays in. **The name of a cost does not matter. Whether it changes does.**',
      'Figures that are close call for judgement. A closure may lose trained workers and the place on the shop shelf. If two plans differ by a few thousand rupees, such points decide.',
    ].join('\n'),
  },
];

// ---------------------------------------------------------------- cards

const card = cardMaker(T);

const cards = [
  card('c1', 'What belongs in a comparison of plans', 'Costs that stop, costs that start, income gained and income given up, in the whole firm.', 'Closing a branch: also the customers whom the main shop loses.', 'Counting a share of head office cost as saved.'),
  card('c1', 'When does a fixed cost count?', 'When it changes with the plan, such as a supervisor hired for a second shift.', 'A new line adds depreciation, interest and staff.', 'Leaving it out because it is called fixed.'),
  card('c2', 'Cost of a machine for a year', '(Price − sale value at the end) ÷ life + interest + running cost.', '₹ 50,000 + ₹ 50,000 + ₹ 85,000 = ₹ 1,85,000.', 'Comparing prices when the lives differ.'),
  card('c2', 'Cost of keeping an old machine one more year', 'Running cost + repair + fall in its sale value over the year.', '₹ 1,40,000 + ₹ 20,000 + ₹ 15,000 = ₹ 1,75,000.', 'Using the fall in book value.'),
  card('c2', 'When to replace', 'When a further year with the old machine costs more than a year with the new one.', '₹ 2,00,000 against ₹ 1,85,000: replace.', 'Waiting until the book value is nil.'),
  card('c3', 'Output at which two methods cost the same', 'The extra fixed cost ÷ what it saves on each unit.', '₹ 72,000 ÷ ₹ 12 = 6,000 boxes.', 'Dividing by one variable cost and not by the difference.'),
  card('c3', 'Is the middle method ever the cheapest?', 'Only if it overtakes the first before the third overtakes it.', 'Equal points at 3,000 and 5,500: cheapest between them.', 'Assuming that each method must have a range.'),
  card('c4', 'Three ways to raise output', 'Subcontract for small needs, second shift for middling ones, new plant for large and lasting ones.', 'Up to 3,500 boxes, up to 6,000, and beyond.', 'Choosing by cost per unit without the fixed cost.'),
  card('c4', 'Extra cost of a second shift', 'Extra wage per unit, and supervision, lighting and the like. The normal wage is paid in every plan.', '₹ 50 a unit raised by 30%: ₹ 15 counts.', 'Charging the whole wage to the shift.'),
  card('c5', 'Extra sales that an expansion needs', '(Extra fixed cost + return wanted) ÷ P/V ratio.', '₹ 2,20,000 ÷ 40% = ₹ 5,50,000.', 'Leaving out the return on the money put in.'),
  card('c5', 'Units to keep the same profit after a price cut', '(Old contribution + extra fixed cost) ÷ new contribution per unit.', '₹ 4,41,000 ÷ ₹ 25 = 17,640 units.', 'Applying the cut to the extra units only.'),
  card('c6', 'Half the extra sales, half the gain?', 'No. The price cut and the new fixed cost stay in full.', 'A gain of ₹ 8,00,000 may turn into a loss.', 'Halving the gain.'),
  card('c6', 'How to choose among several plans', 'Extra contribution less extra fixed cost for each. Take the highest.', 'Three vans may earn more than four.', 'Taking the plan with the highest sales.'),
  card('c7', 'Total cost of closing for a time', 'Fixed cost that goes on + cost of closing + cost of opening again.', '4 × ₹ 35,000 + ₹ 60,000 = ₹ 2,00,000.', 'Taking it that a closed factory costs nothing.'),
  card('c7', 'Months of closure that pay back its cost', 'Cost of closing and opening ÷ (fixed cost saved − contribution lost) in a month.', '₹ 60,000 ÷ ₹ 10,000 = 6 months.', 'Leaving out the contribution lost.'),
  card('c7', 'Shut-down point with a cost of closing', '(Fixed cost saved in a month − cost of closing and opening ÷ months) ÷ contribution per unit. For sales in rupees, divide by the P/V ratio.', '(₹ 55,000 − ₹ 15,000) ÷ ₹ 30 = about 1,333 units a month.', 'Adding the cost of closing to the saving.'),
  card('c8', 'Four points beyond the figures', 'Workers and skills, customers, the state of the plant, and what rivals will do.', 'Trained staff may not come back after a closure.', 'Stopping at a small difference in figures.'),
];

// ---------------------------------------------------------------- hand-written questions

const written: WrittenQuestion[] = [
  {
    conceptId: 'c3',
    difficulty: 'easy',
    text: 'A firm compares three machines. Machine M has the lowest fixed cost, and Machine L has the lowest variable cost per unit. The firm will make a very large output for many years. Which one is likely to be the cheapest?',
    hints: ['Over how many units is the fixed cost spread?'],
    working: 'At a very large output the saving on each unit is multiplied many times and outweighs a higher fixed cost.',
    explanation: 'Machine L. The larger the output, the more a low variable cost counts.',
    choices: [
      'Machine L, as its saving counts on every unit',
      ['Machine M, as its fixed cost is the lowest', 'Thought of a small output.', 'At a large output the fixed cost per unit is small in any case.', 'key'],
      ['The third machine, as it lies between the two', 'Took the middle as the safest.', 'Beyond the last point of equal cost, the lowest variable cost wins.'],
      ['All three, as output does not change the choice', 'Left out the effect of output.', 'Each machine has its own range of output.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'medium',
    text: 'A plan would bring extra contribution of ₹ 3,00,000 a year and add ₹ 2,40,000 to fixed cost, before interest. It needs ₹ 9,00,000 of the owner’s own money, which now earns 8% in a bank. Should the owner go ahead on these figures?',
    hints: ['What does the owner give up by using the money?'],
    working: 'Gain: ₹ 3,00,000 − ₹ 2,40,000 = ₹ 60,000. Interest given up: 8% of ₹ 9,00,000 = ₹ 72,000.',
    explanation: 'No. The plan earns ₹ 60,000 on money that now earns ₹ 72,000. The owner would be ₹ 12,000 a year worse off.',
    choices: [
      ['Yes, as the plan adds ₹ 60,000 to profit', 'Left out the interest given up.', 'The money would no longer earn ₹ 72,000 in the bank.', 'key'],
      ['Yes, as no interest is paid on own money', 'Took own money as free.', 'It has an opportunity cost.'],
      'No, as the money earns ₹ 12,000 more now',
      ['No, as ₹ 9,00,000 cannot be earned in a year', 'Asked for the whole sum back in a year.', 'The money is put in for many years.'],
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'medium',
    text: 'A works loses ₹ 25,000 a month when open. When closed, it costs ₹ 22,000 a month, and closing and opening again cost ₹ 24,000. How long must a slump last before closing becomes the better choice?',
    hints: ['What does closing save in each month?'],
    working: 'Saved in a month: ₹ 25,000 − ₹ 22,000 = ₹ 3,000. ₹ 24,000 ÷ ₹ 3,000 = 8 months.',
    explanation: 'More than 8 months. Until then, the ₹ 24,000 is not won back.',
    choices: [
      ['About one month, as ₹ 24,000 is less than ₹ 25,000', 'Compared the cost of closing with a month’s loss.', 'Most of that loss goes on when the works are closed.', 'key'],
      ['It is better at once, as ₹ 22,000 is less than ₹ 25,000', 'Left out the cost of closing and opening again.', 'That ₹ 24,000 has to be won back first.'],
      ['It is never better, as closing costs money as well', 'Took any cost of closing as too much.', 'Each month saves ₹ 3,000, so a long slump would justify it.'],
      'More than 8 months, at a saving of ₹ 3,000 a month',
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'complex',
    text: 'Plan A adds ₹ 5,00,000 to profit if sales are good and takes ₹ 3,00,000 from it if they are poor. Plan B adds ₹ 2,00,000 or ₹ 50,000. The firm has little cash and a loan to repay. No one can say how likely good sales are. Which statement is the soundest?',
    hints: ['What would a poor year under Plan A do to this firm?'],
    working: 'A has the better best case and the far worse poor case. B adds to profit in both.',
    explanation: 'Plan B may suit this firm, since it gains in both cases, and a loss of ₹ 3,00,000 could be more than it can bear.',
    choices: [
      ['Plan A is best, since ₹ 5,00,000 is the highest figure of the four', 'Looked at the best case only.', 'The same plan may take ₹ 3,00,000 from the profit.', 'key'],
      'Plan B may suit the firm, since it gains even in a poor year',
      ['The plans are equal, since their two results add up to about the same', 'Added results that cannot both happen.', 'Only one of them will come, and the firm has to live with it.'],
      ['Neither plan is sound, since the likely sales are not known', 'Asked for certainty.', 'Plan B gains whichever case comes.'],
    ],
  },
  {
    conceptId: 'c8',
    difficulty: 'complex',
    text: 'By the figures, a dairy would lose ₹ 4,00,000 in the year if it stays open and ₹ 3,90,000 if it closes. Farmers who bring the milk would sign with a rival within a week of closing. What does this add to the choice?',
    hints: ['What would the dairy need on the day it opens again?'],
    working: 'The closure saves ₹ 10,000. But without farmers the dairy could not start again, or would have to pay more for milk.',
    explanation: 'It speaks for staying open. The loss of the farmers is a cost of closing that the figures leave out, and the gap is only ₹ 10,000.',
    choices: [
      ['Nothing, since the figures show that closing is cheaper', 'Stopped at the figures.', 'They leave out a result of closing that may cost far more.', 'key'],
      ['It speaks for closing, since the milk will no longer cost anything', 'Counted a saving that is there already.', 'Milk is a variable cost and is left out of the closed dairy’s figures.'],
      'It speaks for staying open, since the gap is small and the harm lasting',
      ['It speaks for closing, since the rival will bear the loss instead', 'Turned the effect round.', 'The rival gains the farmers. The dairy has lost them.'],
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

// ---------------------------------------------------------------- ladder

const ladder = [
  lessonLevel(T, 1, 'Lesson: one method for three questions'),
  cardsLevel(T, 2, 'Cards: replace, expand, close'),
  questionLevel(T, 3, 'recognition', 'What changes with the plan?', 10, 0.8, {
    templateIds: ['C37.effect-of-closing-on-a-cost', 'C37.point-beyond-the-figures', 'C37.true-choosing-a-plan', 'C37.tf-replacing'],
    handwrittenIds: hwIds(T, 1),
  }),
  questionLevel(T, 4, 'practice', 'First figures', 10, 0.7, { kinds: ['mcq'], difficulty: ['easy'] }),
  questionLevel(T, 5, 'guided', 'Machines and extra units', 8, 0.7, {
    templateIds: ['C37.yearly-cost-of-a-machine', 'C37.keep-a-machine-one-more-year', 'C37.gain-from-subcontracted-units', 'C37.units-at-which-own-plant-pays'],
  }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Expand, or choose among plans', 10, 0.7, {
    templateIds: ['C37.extra-sales-an-expansion-needs', 'C37.units-to-keep-the-same-profit', 'C37.best-of-four-plans', 'C37.true-methods-and-ranges'],
    handwrittenIds: hwIds(T, 2),
  }),
  questionLevel(T, 7, 'medium', 'Close or carry on', 10, 0.7, {
    templateIds: ['C37.cost-of-a-closed-factory', 'C37.monthly-sales-below-which-closing-pays', 'C37.smallest-loss-of-three-choices', 'C37.effect-of-closing-on-a-cost'],
    handwrittenIds: hwIds(T, 3),
  }),
  questionLevel(T, 8, 'complex', 'Harder questions', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 4, 5) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 180 }),
];

const glossary = [
  { term: 'Differential cost', definition: 'The difference in total cost between two plans.' },
  { term: 'Sunk cost', definition: 'A cost already paid, which no choice can change, such as the book value of an old machine.' },
  { term: 'Sale value', definition: 'What a machine could be sold for at a given time; also called its realisable or scrap value.' },
  { term: 'Yearly cost of a machine', definition: 'Depreciation, interest and running cost for one year.' },
  { term: 'Point of equal cost', definition: 'The output at which two methods cost the same in all; also called the cost indifference point.' },
  { term: 'Subcontracting', definition: 'Having goods made by another firm to meet orders beyond one’s own capacity.' },
  { term: 'Second shift', definition: 'Running the same plant for a further set of hours in the day.' },
  { term: 'Expansion', definition: 'Adding plant or space so that more can be made.' },
  { term: 'Shut-down point', definition: 'The level of sales below which it costs less to close for a time than to work on.' },
  { term: 'Shut-down cost', definition: 'Fixed cost that goes on while the works are closed, such as rent. Some questions add the cost of closing and opening again.' },
  { term: 'Cost of closing', definition: 'What is paid only because the works close and open again, such as pay for workers sent home.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P12',
    unitId: 'P12-M4',
    unitTitle: 'Marginal costing in short-term decisions',
    title: 'Replace, expand, shut down: choosing between plans',
    summary:
      'Finding the right year to replace a machine, the range of output that suits each method, whether to subcontract, run a second shift or build, what an expansion must earn, how a plan stands up if sales disappoint, and when it pays to close for a time.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
