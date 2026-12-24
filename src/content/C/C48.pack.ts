/**
 * C48 The learning curve: the topic pack. The cumulative average time model by doubling and by its index, the time
 * and cost of later units, the rate from past records, and where the curve holds.
 */
import { averageTime, extraTime, learningFactor, learningIndex, totalTime } from '@/engine/costing/learning';
import { formatRupees as r } from '@/engine/math/money';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from './costing.helpers';

const T = 'C48';

const concepts: Concept[] = [
  { id: 'c1', title: 'What the learning curve says', oneLiner: 'Each time the total made doubles, the average time of all units so far falls to a fixed percentage.', links: ['c2', 'c7'] },
  { id: 'c2', title: 'Average and total time by doubling', oneLiner: 'Multiply the average by the learning rate at each doubling, then by the number of units.', links: ['c1', 'c3'] },
  { id: 'c3', title: 'Hours for the units that come next', oneLiner: 'Total for all units less total for those already made: never the average of all units.', links: ['c2', 'c5'] },
  { id: 'c4', title: 'The formula and its index', oneLiner: 'y = a × x to the power b, with b = log of the rate ÷ log of 2, works for any number of units.', links: ['c2'] },
  { id: 'c5', title: 'Costs and prices', oneLiner: 'Wages and hourly overhead follow the hours; material and fixed cost do not.', links: ['c3', 'c6'] },
  { id: 'c6', title: 'Finding the rate, planning ahead', oneLiner: 'Compare cumulative averages at two points a doubling apart, then project the next order.', links: ['c4', 'c5'] },
  { id: 'c7', title: 'Where the curve holds', oneLiner: 'New, repeated hand work by the same people; not machine-paced work, long breaks or old products.', links: ['c1'] },
];

// ---------------------------------------------------------------- the worked example

/** Nauka Boats: the first boat took 1,000 hours, and an 80% curve holds. */
export const BOAT = { first: 1000, rate: 80, material: 1_50_000, perHour: 250 };
const round = (x: number) => Math.round(x * 1e6) / 1e6;
export const curve = (x: number) => ({ average: round(averageTime(BOAT.first, x, BOAT.rate)), total: round(totalTime(BOAT.first, x, BOAT.rate)) });
/** Two boats are made; two more are ordered. */
export const NEXT = (() => {
  const hours = round(extraTime(BOAT.first, 2, 2, BOAT.rate));
  return { hours, cost: 2 * BOAT.material + hours * BOAT.perHour, byAverage: 2 * BOAT.material + 2 * curve(4).average * BOAT.perHour };
})();
export const INDEX = learningIndex(BOAT.rate);
const n = (x: number) => x.toLocaleString('en-IN');
const f3 = Math.round(learningFactor(3, BOAT.rate) * 1000) / 1000;
const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });
const MODEL = 'Cumulative average time model.';

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c2',
    difficulty: 'easy',
    text: 'Suppose the boat builders learnt more slowly, on a 90% curve. The first boat again takes 1,000 hours. How many hours would the first four boats take together?',
    conventions: [MODEL],
    hints: ['From 1 to 4 there are two doublings.'],
    working: 'Average 1,000 × 90% × 90% = 810 hours. Total 4 × 810 = 3,240 hours.',
    explanation: '3,240 hours, against 2,560 on the 80% curve. A higher percentage means slower learning.',
    choices: [
      ['3,600 hours', 'Lowered the average once only.', 'The number doubles twice: 1 to 2, and 2 to 4.', 'key'],
      '3,240 hours',
      ['2,916 hours', 'Counted three doublings.', '1 to 2 and 2 to 4 are two.'],
      ['810 hours', 'Stopped at the average.', 'Four boats take four times the average.'],
    ],
  },
  {
    conceptId: 'c3',
    difficulty: 'medium',
    text: 'Nauka Boats has now made four boats. The customer orders four more. How many hours should be planned for these four?',
    conventions: [MODEL, 'First boat 1,000 hours, 80% curve.'],
    hints: ['What is the total for eight boats?'],
    working: 'Total for 8: 8 × 512 = 4,096. Total for 4: 2,560. Difference: 1,536 hours.',
    explanation: '1,536 hours, or 384 for each boat. That is well below the average of 512 for all eight.',
    choices: [
      ['2,048 hours', 'Used 4 × the average of all eight boats.', 'The average of 512 hours contains the slow first boats.', 'key'],
      ['2,560 hours', 'Planned the same hours as for the first four.', 'The same people go on learning.'],
      '1,536 hours',
      ['4,096 hours', 'Gave the total for all eight boats.', 'Four of them are finished.'],
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**The first one is always the hardest**',
      'Think of the first time you put together a cupboard from a box of parts. You read every line, search for screws and take something apart again. The second cupboard goes faster, the fourth faster still. Firms that make something new by hand see the same, and the pattern is so regular that it can be used for planning. It was first described in the 1930s for the building of aircraft.',
      '',
      '**The learning curve, cumulative average time model:**',
      '',
      '**Whenever the total number of units made doubles, the average time per unit of all units made so far falls to a fixed percentage of what it was.**',
      '',
      'This percentage is the **learning rate**. On an 80% curve the average falls to 80%, and so by 20%, at each doubling. Note three things:',
      '- It is the **average of all units so far** that falls to 80%, not the time of the latest unit.',
      '- The step is a **doubling**, not one more unit.',
      '- A **lower** percentage means **faster** learning. 100% means none at all. The rate must stay above 50%: at 50% two units would take no longer than the first alone.',
    ].join('\n'),
  },
  {
    type: 'example',
    title: 'Worked example: Nauka Boats',
    md: [
      'The first boat of a new type takes 1,000 hours. An 80% curve holds.',
      '',
      `Two boats have been made. What will two more cost, if each needs material of ${r(BOAT.material)}, and wages with hourly overhead come to ${r(BOAT.perHour)} an hour?`,
      '',
      `**Hours for boats 3 and 4:** ${n(curve(4).total)} − ${n(curve(2).total)} = **${n(NEXT.hours)} hours**.`,
      '',
      `**Cost:** 2 × ${r(BOAT.material)} + ${n(NEXT.hours)} × ${r(BOAT.perHour)} = **${r(NEXT.cost)}**.`,
      '',
      `With the average of 640 hours the cost would come to ${r(NEXT.byAverage)}. That is too high, because the average still contains the slow first two boats.`,
    ].join('\n'),
    table: {
      caption: 'Boats made on an 80% curve (hours)',
      head: ['Boats so far', 'Average for each', 'Total', 'Extra since the line above'],
      rows: [1, 2, 4, 8].map((x, i) => [String(x), n(curve(x).average), n(curve(x).total), n(curve(x).total - (i === 0 ? 0 : curve(x / 2).total))]),
    },
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'why',
    md: [
      '**Why does the second boat take 600 hours and not 800?**',
      'On an 80% curve the average of two boats is 800 hours. Together they take 1,600. The first took 1,000, so 600 are left for the second. The time of the next unit always falls faster than the average, just as one very good mark lifts your average by only a little.',
      '',
      'Some firms use another model, the **unit time model**. There the time of the last unit, not the average, falls to 80% at a doubling, and the second boat would take 800 hours. Always read which one is meant. This topic uses the cumulative average, as most courses do.',
    ].join('\n'),
  },
  {
    type: 'text',
    md: [
      '**Between the doublings: the formula**',
      '**y = a × x to the power b**',
      '- y is the average time for the first x units (or lots), and a is the time of the first.',
      '- b is the **index**: log of the learning rate ÷ log of 2. For 80%: −0.0969 ÷ 0.3010 = **−0.322**. It is negative, because the time falls.',
      '',
      `For three boats: 3 to the power −0.322 is ${f3}, so the average is ${n(Math.round(1000 * f3))} hours and the total ${n(Math.round(3000 * f3))}. In an examination the log values are printed in the question.`,
      '',
      '**With logs:** log of y = log of a + b × log of x. For three boats: 3 − 0.322 × 0.4771 = 2.8464, and the antilog of 2.8464 is 702.',
      '',
      '**Units 31 to 40** of a series: total for 40 less total for 30. Each total needs its own factor, 30 to the power b and 40 to the power b.',
      '',
      '**One unit alone.** The time of boat 4 is the total for 4 less the total for 3. If learning stops there, every later boat takes just as long. This is the **steady state**.',
      '',
      '**Lots.** If the first lot has 10 pieces, count in lots: 40 pieces are x = 4.',
    ].join('\n'),
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'table',
    table: {
      caption: 'What learning does to the cost of a unit',
      head: ['Cost', 'As more units are made', 'Reason'],
      rows: [
        ['Wages by the hour', 'Falls with learning', 'Fewer hours'],
        ['Variable overhead by the labour hour', 'Falls with learning', 'It follows the hours'],
        ['Material', 'Stays the same', 'Each unit needs its full material'],
        ['Wages at a fixed piece rate', 'Stays the same', 'The gain goes to the workers'],
        ['Fixed cost', 'Falls for each unit, but not through learning', 'The same sum is shared by more units'],
      ],
    },
  },
  {
    type: 'text',
    md: [
      '**Finding the rate.** Take the averages at two points a doubling apart. If 10 units took 1,000 hours and the first 20 took 1,700 in all, the averages are 100 and 85: an 85% curve. Do not compare the second ten (700 hours) with the first ten.',
      '',
      '**What firms use it for:** quoting for repeat orders, planning staff and delivery dates, standards for new products, cash plans, and the choice between making and buying.',
      '',
      '**Where it holds:** new and complex work, much of it by hand, repeated by the same people without long breaks.',
      '',
      '**Where it does not:** work paced by machines; products made for years; workers who leave; long gaps. In real life the rate may also change on the way, and nobody knows it for certain before the first units are finished. A saving that comes from a better machine or cheaper material is not learning.',
      '',
      'The **experience curve** carries the thought over from labour hours to the total cost of a product: selling, design and purchasing improve with practice too.',
    ].join('\n'),
  },
];

// ---------------------------------------------------------------- cards

const card = cardMaker(T);

const cards = [
  card('c1', 'Learning curve (cumulative average time)', 'Whenever the total made doubles, the average time of all units so far falls to a fixed percentage.', '80%: 1,000 hours for one, 800 on average for two, 640 for four.', 'Lowering the time at every unit.'),
  card('c1', 'Learning rate', 'The percentage to which the average falls at a doubling. The lower it is, the faster people learn.', '70% is faster than 90%.', 'Reading 90% as better learning.'),
  card('c1', 'Learning rate of 100%', 'No learning: every unit takes the time of the first.', 'A line paced by machines.', 'Taking 100% as perfect learning.'),
  card('c2', 'Average time by doubling', 'First time × rate, once for each doubling.', '8 units are 3 doublings: 1,000 × 0.8 × 0.8 × 0.8 = 512.', 'Counting 8 units as 8 steps.'),
  card('c2', 'Total time', 'Average time × number of units. It grows by twice the rate at each doubling.', '8 × 512 = 4,096 hours.', 'Giving the average when the total is asked.'),
  card('c3', 'Hours of a repeat order', 'Total for all units − total for the units already made.', 'Boats 3 and 4: 2,560 − 1,600 = 960.', 'New units × average of all units.'),
  card('c3', 'Time of a single unit', 'Total for x units − total for x − 1 units.', 'Second boat: 1,600 − 1,000 = 600.', 'Taking the average as the time of the last unit.'),
  card('c3', 'Steady state', 'The point where learning ends. Every later unit takes the time of the last unit made while learning.', 'Learning ends at unit 8: the next 10 take 10 × the time of unit 8.', 'Using the average of the first 8.'),
  card('c4', 'Formula of the curve', 'y = a × x to the power b: average time for the first x units.', '1,000 × 0.702 = 702 for three units.', 'Reading y as the total.'),
  card('c4', 'Learning index b', 'Log of the learning rate ÷ log of 2. It is negative.', '80%: −0.0969 ÷ 0.3010 = −0.322.', 'Dividing the other way round.'),
  card('c4', 'Counting in lots', 'If a is the time of the first lot, x counts lots, not pieces.', 'First lot 10 pieces: 40 pieces are x = 4.', 'Putting x = 40.'),
  card('c4', 'A stretch between two numbers', 'Total for the higher number − total for the lower number, each with its own factor.', 'Units 31 to 40: total for 40 − total for 30.', 'Ten units × the average of all 40.'),
  card('c5', 'Costs that learning lowers', 'Wages by the hour and overhead that varies with labour hours.', '960 hours × ₹ 250.', 'Lowering material by the learning rate.'),
  card('c5', 'Fixed cost for each unit', 'It falls as output grows, but this is spreading and not learning.', 'Rent of ₹ 80,000 over 4, then 8 boats.', 'Counting it as a gain from learning.'),
  card('c6', 'Rate from two averages', 'Average at twice the number ÷ average at the number.', '85 ÷ 100 = 85%.', 'Comparing the second lot with the first.'),
  card('c6', 'Rate from the second unit', 'Half of (100% + time of the second unit as a percentage of the first).', 'Second unit 60%: rate 80%.', 'Taking 60% as the rate.'),
  card('c7', 'Where the curve holds', 'New, complex hand work, repeated by the same people without long breaks.', 'Boats, instruments, installations.', 'Using it for a bottling line.'),
  card('c7', 'Several new teams', 'Each team climbs the curve by itself, so the order needs more hours than with one team.', 'Two teams of four boats: 2 × 2,560, not 4,096.', 'Counting all boats on one curve.'),
];

// ---------------------------------------------------------------- hand-written questions

const written: WrittenQuestion[] = [
  {
    conceptId: 'c4',
    difficulty: 'easy',
    text: 'The log of 0.9 is −0.0458, and the log of 2 is 0.3010. What is the index of a 90% learning curve?',
    conventions: [MODEL, 'Round to three decimals.'],
    hints: ['Which log goes on top?'],
    working: '−0.0458 ÷ 0.3010 = −0.152',
    explanation: 'The index is −0.152. It is closer to nil than the −0.322 of an 80% curve, because learning is slower.',
    choices: [
      ['0.152', 'Lost the minus sign.', 'A positive index would make the time grow with each unit.', 'key'],
      ['−6.572', 'Divided the other way round.', 'The log of the learning rate goes on top.'],
      ['−0.347', 'Subtracted the logs.', 'The two logs are divided.'],
      '−0.152',
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'complex',
    text: 'A firm can buy a part for ₹ 2,150 a piece for the next 400 pieces. It has made one lot of 100 pieces itself: labour ₹ 1,20,000, material ₹ 1,00,000. An 80% curve holds. Should it make the next 400 pieces or buy them?',
    conventions: ['Cumulative average time model, counted in lots of 100.', 'Labour cost per hour does not change. For five lots, the average time is 0.596 × the time of the first lot.', 'No other cost differs.'],
    hints: ['Labour for five lots, less labour for the first.', 'Material does not learn.'],
    working: 'Labour for 5 lots: 5 × 0.596 × ₹ 1,20,000 = ₹ 3,57,600. For the next 4: ₹ 3,57,600 − ₹ 1,20,000 = ₹ 2,37,600. Material 4 × ₹ 1,00,000 = ₹ 4,00,000. Making costs ₹ 6,37,600, or ₹ 1,594 a piece. Buying costs ₹ 8,60,000.',
    explanation: 'Make: the 400 pieces cost ₹ 6,37,600, and buying them ₹ 8,60,000. The cost of ₹ 2,200 for the first lot is out of date.',
    choices: [
      ['Buy, as making costs ₹ 2,200 a piece', 'Used the cost of the first lot.', 'Labour falls as the workers learn. The first lot does not show the cost of the next ones.', 'key'],
      ['Make, at a cost of ₹ 1,715 a piece', 'Used the average of all five lots for labour.', 'The first lot is already paid for. Labour for the next four lots is ₹ 594 a piece.'],
      'Make, at a cost of ₹ 1,594 a piece',
      ['Make, at a cost of ₹ 1,960 a piece', 'Lowered labour to 80% once only.', 'From one lot to five there are more than two doublings.'],
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'medium',
    text: 'A firm built 4 lifts in 2023 and then none for three years. In 2026 the same type is ordered again, and hardly any of the fitters are still there. A clerk plans the hours for lifts 5 to 8 on the old curve. What is the best comment?',
    hints: ['Who has learnt, and who will do the work?'],
    working: 'The new fitters have not built this lift. They start near the beginning of the curve.',
    explanation: 'The plan is too low. The hours will be closer to those of lifts 1 to 4.',
    choices: [
      ['The plan is right, as the firm has built four already', 'Took the skill as belonging to the firm.', 'It went away with the fitters and faded in three years.', 'key'],
      'The plan is too low, as most of the learning is lost',
      ['The plan is too high, as tools have improved since', 'Mixed learning with better equipment.', 'Nothing is said about tools, and the curve is about people.'],
      ['The plan is right if the learning rate is 80%', 'Looked at the rate only.', 'The rate does not help if the count has to begin again.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'complex',
    text: 'The first lot of a product took 500 hours. Six fitters each work 160 hours a month. An 80% curve holds. How many lots will they have finished after two months?',
    conventions: [MODEL, 'All hours go into this product. Count finished lots only.', 'The average time for seven lots is 0.534 × the time of the first lot.'],
    hints: ['How many hours do they have in two months?', 'Try 4, 7 and 8 lots.'],
    working: 'Hours available: 6 × 160 × 2 = 1,920. Total for 7 lots: 7 × 500 × 0.534 = 1,869. Total for 8 lots: 8 × 500 × 0.512 = 2,048.',
    explanation: 'Seven lots. They need 1,869 hours, and eight would need 2,048, more than the 1,920 available.',
    choices: [
      ['Three lots', 'Divided 1,920 by the 500 hours of the first lot.', 'Later lots take fewer hours. Four lots need only 1,280.', 'key'],
      ['Four lots', 'Divided 1,920 by 400, the average time of the first two lots.', 'The average goes on falling after the second lot.'],
      'Seven lots',
      ['Eight lots', 'Rounded up.', 'Eight lots need 2,048 hours, and only 1,920 are available.'],
    ],
  },
  {
    conceptId: 'c1',
    difficulty: 'medium',
    text: 'Two workshops start the same new product, each with 200 hours for the first unit. Workshop P learns on a 75% curve, Workshop Q on a 90% curve. What can be said when each has made four units?',
    conventions: [MODEL],
    hints: ['Work out the totals for four units.'],
    working: 'P: 4 × 200 × 0.5625 = 450 hours. Q: 4 × 200 × 0.81 = 648 hours.',
    explanation: 'P has used 450 hours and Q 648, so P has saved 198 hours against Q.',
    choices: [
      ['Q has used fewer hours, as 90% is the better rate', 'Read a higher rate as faster learning.', 'The average falls to 90% in Q, but to 75% in P.', 'key'],
      ['Both have used the same hours, as the first unit was equal', 'Looked at the first unit only.', 'From the second unit on, P is faster.'],
      ['P has used 600 hours, and Q 720', 'Lowered the average once only.', 'Four units are two doublings.'],
      'P has used 450 hours, and Q 648',
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

// ---------------------------------------------------------------- ladder

const ladder = [
  lessonLevel(T, 1, 'Lesson: why the second boat is quicker'),
  cardsLevel(T, 2, 'Cards: rates, averages and totals'),
  questionLevel(T, 3, 'recognition', 'Know the curve', 10, 0.8, {
    templateIds: ['C48.true-learning-curve', 'C48.true-index-of-the-curve', 'C48.why-does-this-cost-per-unit-move', 'C48.match-learning-words', 'C48.tf-learning-curve'],
  }),
  questionLevel(T, 4, 'practice', 'First steps down the curve', 10, 0.7, { kinds: ['mcq'], difficulty: ['easy'], handwrittenIds: hwIds(T, 1) }),
  questionLevel(T, 5, 'guided', 'Repeat orders, step by step', 8, 0.7, {
    templateIds: ['C48.total-time-for-an-order', 'C48.hours-of-a-repeat-order', 'C48.total-time-from-the-index', 'C48.labour-and-overhead-of-more-units'],
    handwrittenIds: hwIds(T, 5),
  }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Hours, index and rate', 10, 0.7, {
    templateIds: ['C48.hours-of-a-repeat-order', 'C48.total-time-from-the-index', 'C48.rate-from-the-second-unit', 'C48.rate-from-two-averages', 'C48.units-until-a-target-average'],
  }),
  questionLevel(T, 7, 'medium', 'Costs, uses and limits', 10, 0.7, {
    templateIds: ['C48.labour-and-overhead-of-more-units', 'C48.where-does-learning-hold', 'C48.three-statements-on-its-use', 'C48.match-learning-words', 'C48.what-goes-wrong-with-the-curve'],
    handwrittenIds: hwIds(T, 3),
  }),
  questionLevel(T, 8, 'complex', 'Harder questions', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 2, 4) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 180 }),
];

const glossary = [
  { term: 'Learning curve', definition: 'The regular fall in labour time per unit as workers repeat a new task.' },
  { term: 'Learning rate', definition: 'The percentage to which the average time falls when the total number made doubles. It lies above 50%, and 100% means no learning.' },
  { term: 'Cumulative average time', definition: 'Total time for all units made so far, divided by their number.' },
  { term: 'Doubling', definition: 'The step from any number of units to twice that number, such as 10 to 20.' },
  { term: 'Incremental time', definition: 'The extra time that further units need: the difference between two totals.' },
  { term: 'Learning index', definition: 'The log of the learning rate divided by the log of 2; the power b in the formula of the curve.' },
  { term: 'Steady state', definition: 'The stage at which learning has ended and every unit takes the same time.' },
  { term: 'Unit time model', definition: 'Another form of the curve, in which the time of the last unit falls to the rate at each doubling.' },
  { term: 'Experience curve', definition: 'The learning curve carried over from labour hours to the whole cost of a product.' },
  { term: 'Repeat order', definition: 'A further order for a product that the same workers have made before.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P12',
    unitId: 'P12-M8',
    unitTitle: 'Divisional performance measurement',
    title: 'The learning curve',
    summary:
      'Why labour time falls when a new job is repeated; the cumulative average time model by doubling and by formula, with its index; the hours and cost of a repeat order; the learning rate from past records; and the work for which the curve holds or fails.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
