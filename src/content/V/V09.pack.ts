/**
 * V09 Decision trees for projects: the topic pack. Trees over several years in money of today, joint and conditional
 * chances, giving up, growing, the risk that a tree shows, the first step, plans in stages, and the limits of a tree.
 */
import { formatRupees } from '@/engine/math/money';
import { toDecimals } from '@/engine/math/round';
import { pvFactor } from '@/engine/finance/investment';
import { cash, chance, choice, treeEnds, worthToday, type Step } from '@/engine/investment/projectTree';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';
import { treeWithWayOut } from './V09.drawing';

const T = 'V09';
const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const concepts: Concept[] = [
  { id: 'c1', title: 'Paths and dates', oneLiner: 'A path is one line of flows. Each flow takes the factor of its own year.', links: ['c2', 'c3'] },
  { id: 'c2', title: 'Expected NPV of a tree', oneLiner: 'Work back from right to left, or weigh the NPV of each end. Both give the same.', links: ['c1', 'c6'] },
  { id: 'c3', title: 'Joint and conditional chances', oneLiner: 'Multiply along the path. At a later square use the chances that hold by then.', links: ['c1', 'c4'] },
  { id: 'c4', title: 'The choice to give up', oneLiner: 'Sell if the price beats the worth of going on, both at one date. Past money stays out.', links: ['c3', 'c5'] },
  { id: 'c5', title: 'The choice to grow', oneLiner: 'Grow if the extra flow is worth more than the cost of growth. It is used on good branches only.', links: ['c4', 'c7'] },
  { id: 'c6', title: 'Risk read from the tree', oneLiner: 'List the ends of the best plan: chance of a loss, worst end, spread.', links: ['c2', 'c7'] },
  { id: 'c7', title: 'First step, stages and limits', oneLiner: 'A plan says what to do now and in each later case. It is as good as its chances.', links: ['c5', 'c6'] },
];

/** The tents: ₹ lakh. */
export const RATE = 10;
export const FACTORS = [1, 2].map((n) => pvFactor(RATE, n, 3));
const [F1 = NaN, F2 = NaN] = FACTORS;
const [PAY, GOOD, POOR, HIGH, LOW, SALE] = [43, 30, 10, 40, 10, 18];
const [P, G, B] = [0.6, 0.8, 0.2];
const second = (q: number): Step => chance([q, cash(2, HIGH)], [1 - q, cash(2, LOW)]);
const held: Step = cash(0, -PAY, chance([P, cash(1, GOOD, second(G))], [1 - P, cash(1, POOR, second(B))]));
const plan: Step = cash(0, -PAY, chance([P, cash(1, GOOD, second(G))], [1 - P, cash(1, POOR, choice(['sell', cash(1, SALE)], ['go on', second(B)]))]));
export const WITHOUT = worthToday(held, FACTORS);
export const WITH = worthToday(plan, FACTORS);
export const ENDS = treeEnds(plan, FACTORS);
export const HELD_ENDS = treeEnds(held, FACTORS);
export const SPREAD = Math.sqrt(ENDS.reduce((a, e) => a + e.p * (e.x - WITH) ** 2, 0));
export const HELD_SPREAD = Math.sqrt(HELD_ENDS.reduce((a, e) => a + e.p * (e.x - WITHOUT) ** 2, 0));
/** Growth after a good year 1: 15 lakh, then 65 or 18 instead of 40 or 10. */
export const GROWTH = (G * (65 - HIGH) + (1 - G) * (18 - LOW)) * F2 - 15 * F1;

const r = (lakh: number) => { const v = Math.round(lakh * 1_00_000); return v < 0 ? `−${formatRupees(-v)}` : formatRupees(v); };
const L = (x: number, dp = 1) => `${x < 0 ? '−' : ''}${toDecimals(Math.abs(x), dp)}`;
const f1 = toDecimals(F1, 3);
const f2 = toDecimals(F2, 3);
const on = (G2: number) => G2 * HIGH + (1 - G2) * LOW;
const end = (i: number) => L((ENDS[i] as { x: number }).x);
const heldEnd = (i: number) => L((HELD_ENDS[i] as { x: number }).x);

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c4',
    difficulty: 'easy',
    text: `In the example, the tents bring ${r(POOR)} in a poor year 1. Why does this sum play no part in the choice between selling and going on?`,
    hints: ['What changes this sum: the choice, or nothing?'],
    working: `It is on both ways: ${L(POOR * F1, 2)} + ${L(SALE * F1, 2)} with a sale, ${L(POOR * F1, 2)} + ${L(on(B) * F2, 2)} without one.`,
    explanation: 'It has come in before the choice, and it is the same for both ways. It still belongs in the NPV of the path.',
    choices: [
      ['Because a poor flow is too small to matter', 'Judged by size.', 'A large flow of year 1 would play no part either.', 'key'],
      ['Because it belongs to the buyer of the tents', 'Gave the flow away.', 'It came in before the sale and stays with the firm.'],
      'Because it is the same for both ways',
      ['Because flows of year 1 are never part of an NPV', 'Cut too much.', 'It counts in the NPV, but not in the choice.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'medium',
    text: `The tree of the example has the ends ${end(0)} (0.48), ${end(1)} (0.12) and ${end(2)} (0.40), in ₹ lakh. The end ${heldEnd(3)} also stands in the drawing. How likely is a negative NPV if the firm follows its best plan?`,
    hints: ['Which ends lie behind the crossed branch?'],
    working: '0.12 + 0.40 = 0.52.',
    explanation: '0.52. The two ends behind “go on” are never reached, since the firm sells after a poor year 1.',
    choices: [
      '0.52',
      ['0.84', 'Counted a way that is not taken as well.', 'After a poor year 1 the firm sells. It cannot also go on.', 'key'],
      ['0.40', 'Left out the poor year 2 after a good year 1.', `This end lies at ${end(1)}, below nil as well.`],
      ['0.48', 'Gave the chance of the good end.', 'This is the chance of a positive NPV.'],
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const drawing = treeWithWayOut({
  pay: `Pay ${PAY}`,
  good: `Good ${P}: ${GOOD}`,
  poor: `Poor ${toDecimals(1 - P, 1)}: ${POOR}`,
  up: [`${G}: ${HIGH}`, `${toDecimals(1 - G, 1)}: ${LOW}`],
  sell: `Sell: ${SALE}`,
  on: [`${B}: ${HIGH}`, `${toDecimals(1 - B, 1)}: ${LOW}`],
  ends: [end(0), end(1), end(2), heldEnd(2), heldEnd(3)],
  note: '₹ lakh. Crossed out: the way not taken.',
});

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**A project is not one decision.**',
      'A firm starts, sees the first year, and decides again: go on, give up, or grow. A plain expected NPV forgets these later choices. A tree shows them.',
      '',
      '- A **circle** is chance. Its worth is the average of what follows, weighed with the chances.',
      '- A **square** is a choice of the firm. Its worth is the best way, after its own cost.',
      '- Work from right to left.',
      '',
      `**The money comes in different years.** Bring each sum straight to today with the factor of **its own year**. Then all sums on the tree can be added and compared. A sale at the end of year 1 takes the factor of year 1. The flow of year 2 takes the factor of year 2.`,
      '',
      '**The rate.** Use the rate that the question names. It should pay for waiting, and for such risk as the branches do not show.',
    ].join('\n'),
  },
  {
    type: 'diagram',
    svg: drawing,
    alt: `A tree in lakh rupees. Pay ${PAY} today. Year 1 is good with 0.6 and brings ${GOOD}, or poor with 0.4 and brings ${POOR}. After a good year 1, year 2 brings ${HIGH} with 0.8 or ${LOW} with 0.2. After a poor year 1 there is a square: sell for ${SALE}, or go on with ${HIGH} at 0.2 or ${LOW} at 0.8. Going on is crossed out. The NPVs of the ends are ${end(0)}, ${end(1)}, and ${end(2)} with the sale, and ${heldEnd(2)} and ${heldEnd(3)} behind the crossed way.`,
  },
  {
    type: 'example',
    title: 'Worked example: tents by the river',
    md: [
      `Saryu Tents can open a camp for ${r(PAY)}. The drawing shows the flows and chances. Factors at ${RATE}%: ${f1} and ${f2}. After a poor year 1 the camp can be sold for ${r(SALE)}. All figures below are in ₹ lakh.`,
      '',
      `**1. The square after a poor year 1.** Sell: ${SALE} × ${f1} = ${L(SALE * F1, 3)}. Go on: (0.2 × ${HIGH} + 0.8 × ${LOW}) × ${f2} = ${L(on(B) * F2, 3)}. So **sell**.`,
      `**2. Good branch.** ${GOOD} × ${f1} + (0.8 × ${HIGH} + 0.2 × ${LOW}) × ${f2} = ${L(GOOD * F1 + on(G) * F2, 3)}.`,
      `**3. Poor branch.** ${POOR} × ${f1} + ${L(SALE * F1, 3)} = ${L((POOR + SALE) * F1, 3)}.`,
      `**4. Expected NPV.** 0.6 × ${L(GOOD * F1 + on(G) * F2, 3)} + 0.4 × ${L((POOR + SALE) * F1, 3)} − ${PAY} = **${L(WITH, 4)}**, or ${r(WITH)}.`,
      '',
      `Without the way out it would be ${L(WITHOUT, 4)}, or ${r(WITHOUT)}. The right to sell adds ${r(WITH - WITHOUT)} and turns a “no” into a narrow “yes”.`,
    ].join('\n'),
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'steps',
    title: 'Growing, and testing first',
    steps: [
      { title: 'Compare extra with extra', md: `After a good year 1 the camp could add huts for 15. Year 2 would bring 65 or 18 instead of ${HIGH} or ${LOW}. Extra flow: 0.8 × 25 + 0.2 × 8 = 21.6.` },
      { title: 'Bring both to today', md: `21.6 × ${f2} − 15 × ${f1} = ${L(GROWTH, 4)}. So the firm grows after a good year 1.` },
      { title: 'Weigh with the chance', md: `Growth happens in 6 of 10 cases: 0.6 × ${L(GROWTH, 4)} = ${L(P * GROWTH, 4)}. The expected NPV rises to ${L(WITH + P * GROWTH, 4)}.` },
      { title: 'Do the same with stages', md: 'A trial costs a small sum in every case. The large sum is paid only after a success. So take off the trial in full, and weigh the main step with the chance of success.' },
      { title: 'Find the turning point', md: 'Set the two ways equal and solve for the chance or the price. Then ask on which side of this point the true figure lies.' },
    ],
  },
  {
    type: 'table',
    table: {
      caption: 'Two kinds of chances',
      head: ['Chance', 'Example', 'Used for'],
      rows: [
        ['Conditional: once year 1 is known', 'Good year 2 after a good year 1: 0.8', 'The later square and circle'],
        ['Joint: seen from today', 'Good and good: 0.6 × 0.8 = 0.48', 'Weights of the ends'],
        ['Back again', '0.48 ÷ 0.6 = 0.8', 'If a question gives joint chances'],
      ],
    },
  },
  {
    type: 'why',
    md: [
      '**Why list the ends as well?**',
      `The average of ${L(WITH, 2)} hides that the camp ends below nil in 52 of 100 cases. List the ends of the **best plan** with their joint chances. Then read off:`,
      '- the chance of a loss: add the chances of all ends below nil,',
      `- the worst end: ${end(2)} here, against ${heldEnd(3)} without the sale,`,
      `- the standard deviation: ${L(SPREAD, 1)} here, against ${L(HELD_SPREAD, 1)} without the sale.`,
      '',
      'A way out cuts the poor ends: more on average, and less spread. Growth lifts the good ends: more on average, but more spread.',
      '',
      '**Limits.** Paths double with every year. Chances are often judgements. A later choice counts only if the firm can and will make it. And a rate with a premium for a doubt that the branches already show counts this doubt twice. The topic Real options shows how such rights are valued without a tree of guesses.',
    ].join('\n'),
  },
  { type: 'check', question: lessonQs[1] as Question },
];

const card = cardMaker(T);
const cards = [
  card('c1', 'Which factor does a flow on a tree take?', 'The factor of the year in which it comes, wherever it stands on the tree.', `Sale at the end of year 1: ${SALE} × ${f1}.`, 'Using the factor of the last year for the whole path.'),
  card('c1', 'NPV of one path', 'All flows of the path × their factors − outlay. No chances.', `Good and good: ${end(0)}.`, 'Multiplying by the chance too early.'),
  card('c2', 'Expected NPV of a tree: way one', 'Work back from right to left. Average at circles, best way at squares.', `Tents: ${L(WITH, 4)}.`, 'Averaging at a square.'),
  card('c2', 'Expected NPV of a tree: way two', 'Sum of joint chance × NPV over all ends of the best plan.', `0.48 × ${end(0)} + 0.12 × (${end(1)}) + 0.40 × (${end(2)}).`, 'Counting ends behind a branch that is crossed out.'),
  card('c3', 'Joint chance of a path', 'Product of all chances along the path.', '0.6 × 0.8 = 0.48.', 'Adding the chances.'),
  card('c3', 'From joint back to conditional', 'Joint chance ÷ chance of the first step.', '0.12 ÷ 0.40 = 0.30.', 'Using joint chances at the later square.'),
  card('c3', 'Quick test for the chances of a tree', 'At each circle they add up to 1. The joint chances of all ends add up to 1 as well.', '0.48 + 0.12 + 0.40 = 1.', 'Going on with a tree that fails the test.'),
  card('c4', 'When is it right to give up?', 'If the sale price beats the worth of going on, both at the same date.', `${L(SALE * F1, 3)} against ${L(on(B) * F2, 3)}: sell.`, 'Comparing the price with the outlay.'),
  card('c4', 'What does a way out add today?', 'Chance of using it × (sale − worth of going on), in money of today.', `0.4 × (${L(SALE * F1, 3)} − ${L(on(B) * F2, 3)}) = ${L(WITH - WITHOUT, 4)}.`, 'Taking the whole sale price.'),
  card('c4', 'Best year to give up', 'For each year: flows up to then + sale value of that year, all discounted, − outlay. Take the highest.', 'Often earlier than the end of the life.', 'Forgetting that the sale value falls while the firm waits.'),
  card('c5', 'When is it right to grow?', 'If the extra flow is worth more today than the cost of growth.', `21.6 × ${f2} against 15 × ${f1}: grow.`, 'Counting the whole later flow and not only the extra part.'),
  card('c5', 'How does growth enter the expected NPV?', 'Gain from growth × chance that the firm grows.', `0.6 × ${L(GROWTH, 4)} = ${L(P * GROWTH, 4)}.`, 'Taking the cost off in every case.'),
  card('c6', 'Chance of a loss from a tree', 'Joint chances of all ends below nil, on the best plan.', '0.12 + 0.40 = 0.52.', 'Dividing the number of poor ends by the number of ends.'),
  card('c6', 'What does a way out do to risk?', 'It lifts the worst end that is reached and lowers the spread.', `Worst end ${end(2)} instead of ${heldEnd(3)}.`, 'Thinking that it makes the good ends better.'),
  card('c7', 'Expected NPV of a plan with a trial', 'Chance of success × worth of the main step today − cost of the trial.', '0.5 × 20 − 4 = 6.', 'Weighing the cost of the trial as well.'),
  card('c7', 'What does a decision tree not tell?', 'Whether its chances are right, which choices were forgotten, and what the owners can bear.', 'Test the doubtful chance and look at the worst end.', 'Taking the highest average for the end of the talk.'),
];

const written: WrittenQuestion[] = [
  {
    conceptId: 'c1',
    difficulty: 'easy',
    text: 'On a tree, a flow of ₹ 20 lakh at the end of year 3 has a joint chance of 0.3. The factor of year 3 is 0.7. What does it add to the expected NPV?',
    hints: ['Two things make this flow smaller today.'],
    working: '20 × 0.7 × 0.3 = 4.2.',
    explanation: '₹ 4.2 lakh. The factor stands for the time, the chance for the doubt. Both are used once.',
    choices: [
      ['₹ 14 lakh', 'Left out the chance.', 'The flow comes in 3 of 10 cases only.'],
      ['₹ 6 lakh', 'Left out the factor.', 'The flow comes in three years.', 'key'],
      '₹ 4.2 lakh',
      ['₹ 12.6 lakh', 'Multiplied the chance by the three years.', 'A joint chance already covers the whole path.'],
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'medium',
    text: 'At the end of year 1 a firm can sell a plant for ₹ 25 lakh. Going on brings ₹ 14 lakh at the end of year 2 and ₹ 14 lakh at the end of year 3. The rate is 10%, with factors of 0.909 for one year and 0.826 for two years. What should it do, seen from the end of year 1?',
    hints: ['How far away are the two flows from the end of year 1?'],
    working: '14 × 0.909 + 14 × 0.826 = 12.726 + 11.564 = 24.29.',
    explanation: 'Sell. Going on is worth ₹ 24.29 lakh at the end of year 1, a little less than the price.',
    choices: [
      ['Go on, since ₹ 28 lakh is more than ₹ 25 lakh', 'Did not discount.', 'The two flows come one and two years later.', 'key'],
      'Sell, since going on is worth only ₹ 24.29 lakh',
      ['Go on, since the plant earns money in each year', 'Looked at the flows only.', 'A price above their worth is a gain.'],
      ['Sell, since going on is worth only ₹ 12.73 lakh', 'Left out year 3.', 'With both flows it is ₹ 24.29 lakh.'],
    ],
  },
  {
    conceptId: 'c3',
    difficulty: 'medium',
    text: 'A question says: “Year 1 is good with 0.5. The chance that both years are good is 0.35. The chance of a poor year 1 and a good year 2 is 0.10.” The firm stands at the end of a poor year 1. Which chance of a good year 2 does it use at the square?',
    hints: ['Is 0.10 seen from the start or from the end of year 1?'],
    working: '0.10 ÷ 0.50 = 0.20.',
    explanation: '0.20. Of 100 cases, 50 have a poor year 1. In 10 of these, year 2 is good.',
    choices: [
      ['0.10', 'Used the joint chance.', 'It counts from the start, when year 1 was still open.', 'key'],
      ['0.45', 'Gave the chance of a good year 2 seen from the start.', 'The cases with a good year 1 have dropped out.'],
      ['0.70', 'Took the chance after a good year 1.', '0.35 ÷ 0.5 belongs to the other branch.'],
      '0.20',
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'complex',
    text: 'Growth costs ₹ 30 lakh at the end of year 1. It brings ₹ 60 lakh more in year 2 if demand is high, and nothing more if it is low. Factors: 0.9 for year 1, 0.8 for year 2. The marketing team says: “A high demand has a chance of about 0.6, surely between 0.5 and 0.7.” What should the board conclude?',
    hints: ['From which chance on does growth pay?'],
    working: 'Cost today: 30 × 0.9 = 27. Gain today if demand is high: 60 × 0.8 = 48. Turning point: 27 ÷ 48 = 0.5625.',
    explanation: 'The turning point is 0.5625. It lies within the range of the team. So the choice is open until the chance is known better.',
    choices: [
      ['Growth pays for the whole range, since the turning point is 0.50', 'Did not discount.', '30 ÷ 60 compares sums of two different years.', 'key'],
      'Growth pays at 0.6, but the verdict turns within the range',
      ['Growth does not pay for any chance in the range', 'Took the turning point too high.', 'At 0.6: 0.6 × 48 − 27 = ₹ 1.8 lakh above nil.'],
      ['Growth pays at 0.6, and so the range does not matter', 'Stopped at one figure.', 'At 0.5: 0.5 × 48 − 27 = ₹ 3 lakh below nil.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'complex',
    text: 'A plan ends at ₹ 40 lakh (0.5) or −₹ 30 lakh (0.5). A firm offer to buy the plant would turn the poor end into −₹ 10 lakh. The buyer asks for a fee of ₹ 4 lakh today. What does the offer do, after the fee, to the average and to the distance between the two ends?',
    hints: ['Take the fee off both ends.'],
    working: 'Before: average 5, distance 70. After: ends 36 and −14, average 11, distance 50.',
    explanation: 'The average rises by ₹ 6 lakh and the distance falls by ₹ 20 lakh. The fee moves both ends down by the same sum, so it does not change the distance.',
    choices: [
      'The average rises by ₹ 6 lakh, and the distance falls by ₹ 20 lakh',
      ['The average rises by ₹ 10 lakh, and the distance falls by ₹ 20 lakh', 'Left out the fee.', 'It is paid today in every case.', 'key'],
      ['The average rises by ₹ 6 lakh, and the distance falls by ₹ 16 lakh', 'Charged the fee on one end only.', 'Both ends move down by ₹ 4 lakh.'],
      ['The average rises by ₹ 16 lakh, and the distance falls by ₹ 20 lakh', 'Took the poor end for certain.', 'The gain of ₹ 20 lakh comes in half of the cases.'],
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'medium',
    text: 'In an exam answer, a tree is drawn well and ends with the words: “Expected NPV ₹ 6.2 lakh.” What should be added for full marks?',
    hints: ['What does a board want to read?'],
    working: 'First step, each later step, the assumption that matters.',
    explanation: 'The answer must state the plan: what to do now and what to do in each later case. One line on the risk and on the doubtful chance completes it.',
    choices: [
      ['The expected NPV with more decimals', 'Polished the figure.', 'A board does not decide with decimals.'],
      ['The definition of a decision tree', 'Went back to theory.', 'The question asks for advice on this plan.'],
      ['The average of all ends without their chances', 'Added a figure without meaning.', 'The ends are not equally likely.', 'key'],
      'The advice: what to do now, and what to do later in each case',
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

const ladder = [
  lessonLevel(T, 1, 'Lesson: a tree over years'),
  cardsLevel(T, 2, 'Cards: dates, chances and choices'),
  questionLevel(T, 3, 'recognition', 'What belongs where', 10, 0.8, { templateIds: ['V09.what-counts-at-the-later-square', 'V09.match-question-and-step', 'V09.true-of-trees-over-several-years', 'V09.chance-of-a-path-through-three-years'] }),
  questionLevel(T, 4, 'practice', 'First figures', 10, 0.7, { kinds: ['mcq'], difficulty: ['easy'], handwrittenIds: hwIds(T, 1) }),
  questionLevel(T, 5, 'guided', 'From the later square to today', 8, 0.7, { templateIds: ['V09.sell-or-go-on-after-a-poor-year', 'V09.expected-npv-with-a-way-out', 'V09.what-the-way-out-adds-today', 'V09.conditional-chance-from-joint-chances'], handwrittenIds: hwIds(T, 2) }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Give up or grow', 10, 0.7, { templateIds: ['V09.expected-npv-with-a-way-out', 'V09.what-the-way-out-adds-today', 'V09.expected-npv-with-room-to-grow', 'V09.three-statements-on-ways-out-and-growth'], handwrittenIds: hwIds(T, 2) }),
  questionLevel(T, 7, 'medium', 'Chances, losses and faults', 10, 0.7, { templateIds: ['V09.conditional-chance-from-joint-chances', 'V09.chance-of-a-negative-npv-in-the-tree', 'V09.what-is-wrong-with-this-project-tree', 'V09.tf-what-a-tree-can-show'], handwrittenIds: hwIds(T, 3, 6) }),
  questionLevel(T, 8, 'complex', 'Whole trees and turning points', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 4, 5) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 210 }),
];

const glossary = [
  { term: 'Path', definition: 'One line through a tree from its start to one end, with one result at each circle.' },
  { term: 'End of a tree', definition: 'The last point of a path. It carries the NPV of this path and its joint chance.' },
  { term: 'Joint chance', definition: 'The chance that all steps of a path happen, seen from the start.' },
  { term: 'Conditional chance', definition: 'The chance of a result once the result of the year before is known.' },
  { term: 'Way out', definition: 'A choice to end a project early, by selling it or closing it. It is also called abandonment.' },
  { term: 'Worth of going on', definition: 'What the later flows of a project are worth at the date of a choice.' },
  { term: 'Growth', definition: 'A choice to put more money into a project after good results. It is also called expansion.' },
  { term: 'Plan in stages', definition: 'A project in which each step is paid only if the step before has gone well.' },
  { term: 'Turning point', definition: 'The chance or price at which two ways are worth the same.' },
  { term: 'Worst end', definition: 'The lowest NPV that the chosen plan can lead to.' },
  { term: 'Working back', definition: 'Finding the worth of a tree from its ends to its start: averages at circles, the best way at squares.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P14',
    unitId: 'P14-M2',
    unitTitle: 'Evaluation of risky proposals',
    title: 'Decision trees for projects',
    summary: 'Trees that run over several years in money of today: the NPV of a path, the expected NPV, joint and conditional chances, the choice to give up or to grow after the first results, the best year to sell, plans in stages, the chance of a loss and the spread read from the ends, turning points, and the limits of a tree.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
