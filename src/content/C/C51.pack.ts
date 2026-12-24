/**
 * C51 Decisions under risk: expected values: the topic pack. Where probabilities come from; expected profit and expected
 * regret; what perfect information is worth; the stock to buy before demand is known; and the spread behind an average.
 */
import { evpi, expected, regrets, spread, stockPayoff, withPerfectInformation } from '@/engine/costing/decisions';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from './costing.helpers';

const T = 'C51';

const concepts: Concept[] = [
  { id: 'c1', title: 'Probabilities and their sources', oneLiner: 'From reasoning, records or judgement; multiply for “both”, add for “one or the other”.', links: ['c2'] },
  { id: 'c2', title: 'Expected value', oneLiner: 'Each result × its probability, added up: the average over many repetitions.', links: ['c1', 'c3', 'c6'] },
  { id: 'c3', title: 'Expected regret', oneLiner: 'The profit missed on average; the choice with the highest expected profit misses least.', links: ['c2', 'c4'] },
  { id: 'c4', title: 'The value of perfect information', oneLiner: 'Average profit if every event were known first, less the best expected profit without that knowledge.', links: ['c3', 'c5'] },
  { id: 'c5', title: 'Stock before demand is known', oneLiner: 'Buy one more while the chance of selling it is above loss ÷ (profit + loss).', links: ['c2', 'c4'] },
  { id: 'c6', title: 'Spread, attitude and limits', oneLiner: 'An average hides how far results lie apart; the standard deviation shows it, and people differ in what they accept.', links: ['c2'] },
];

// ---------------------------------------------------------------- the worked example

/** Malhar Bakery: trays of rolls at ₹ 30, sold at ₹ 60, left over ₹ 20. */
export const ROLLS = { price: 60, cost: 30, salvage: 20, demand: [40, 50, 60], p: [0.3, 0.5, 0.2] } as const;
const TABLE = ROLLS.demand.map((stock) => ROLLS.demand.map((demand) => stockPayoff({ price: ROLLS.price, cost: ROLLS.cost, salvage: ROLLS.salvage, stock, demand })));
const tidy = (x: number) => Math.round(x * 100) / 100;
export const RESULTS = {
  table: TABLE,
  expected: expected(TABLE, ROLLS.p).map(tidy),
  regret: expected(regrets(TABLE), ROLLS.p).map(tidy),
  known: tidy(withPerfectInformation(TABLE, ROLLS.p)),
  worth: tidy(evpi(TABLE, ROLLS.p)),
  deviation: TABLE.map((r) => tidy(spread(r, ROLLS.p).deviation)),
};
const inr = (x: number) => x.toLocaleString('en-IN');
const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c5',
    difficulty: 'medium',
    text: 'Malhar Bakery finds a buyer who takes all trays left over at ₹ 25 each. All else stays: cost ₹ 30, price ₹ 60, demand 40, 50 or 60 with 0.3, 0.5 and 0.2. How many trays should now be bought?',
    hints: ['Loss on a tray left over: ₹ 30 − ₹ 25.', 'Compare 5 ÷ (30 + 5) with the chance that demand is 60.'],
    working: 'Limit: 5 ÷ 35 = 14.3%. The trays from 51 to 60 are sold with a chance of 20%, which is above the limit.',
    explanation: 'Now 60. A tray left over costs only ₹ 5, so even a small chance of selling it is enough.',
    choices: [
      ['Still 50, as this is the most likely demand', 'Followed the most likely demand.', 'What counts is the chance of a sale against the limit of 14.3%.', 'key'],
      ['Only 40, as these are sold in any case', 'Avoided every loss.', 'Trays from 41 to 50 are sold with a chance of 70%.'],
      '60, as the last ten are likely enough to be sold',
      ['49, as this is the expected demand', 'Took the average demand as the order.', 'The best order depends on profit and loss for each tray as well.'],
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'easy',
    text: 'A weather service offers Malhar Bakery a forecast for ₹ 100 a day. The bakery believes that it would always name the right demand. What should it do, if perfect information is worth ₹ 90 a day?',
    hints: ['Compare the price with the gain.'],
    working: 'Gain ₹ 90 a day, price ₹ 100 a day.',
    explanation: 'Refuse. Even a forecast without any error lifts the average profit by only ₹ 90.',
    choices: [
      'Refuse, as the forecast costs more than it can bring',
      ['Accept, as the profit would rise to ₹ 1,470', 'Compared the price with the whole profit.', 'Of the ₹ 1,470 the bakery earns ₹ 1,380 without any forecast.', 'key'],
      ['Accept, as knowing the demand avoids every loss', 'Did not count what it costs.', 'What is saved is ₹ 90 on average, less than the price.'],
      ['Refuse, as no forecast can change the demand', 'Gave a wrong reason.', 'It does not change the demand, but it lets the bakery buy the right number.'],
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**When the chances are known**',
      'Suppose a game costs ₹ 20. One time out of four it pays ₹ 100, otherwise nothing. Would you play it a hundred times? About 25 wins bring ₹ 2,500, and the games cost ₹ 2,000. On average each game brings 0.25 × ₹ 100 − ₹ 20 = ₹ 5. This average is an **expected value**.',
      '',
      '**Where do probabilities come from?**',
      '- **Reasoning:** equal cases are counted, as with tokens in a bag.',
      '- **Records:** demand was 50 on 90 of 300 days, so its probability is 0.3.',
      '- **Judgement:** a person with experience states a figure. Test what happens if it is wrong.',
      '',
      '**Two rules for working with them.** If two events do not influence each other, the chance of **both** is the product. If they cannot come together, the chance of **one or the other** is the sum. If they can, take the chance of both off once: with 0.5 and 0.4 and both at 0.2, at least one comes with 0.5 + 0.4 − 0.2 = 0.7. All the events of a table add up to 1.',
    ].join('\n'),
  },
  {
    type: 'example',
    title: 'Worked example: how many trays?',
    md: [
      'Malhar Bakery buys trays of rolls at ₹ 30 every morning and sells them at ₹ 60. Trays left over go for ₹ 20. So a tray sold brings ₹ 30, and one left over loses ₹ 10. Demand is 40 trays (probability 0.3), 50 (0.5) or 60 (0.2).',
      '',
      'Take 50 bought and 40 asked for: 40 × ₹ 30 − 10 × ₹ 10 = ₹ 1,100. The other cells are found in the same way.',
      '',
      '**Expected profit of 50 trays:** 0.3 × 1,100 + 0.5 × 1,500 + 0.2 × 1,500 = **₹ 1,380**. This is the highest of the three, so buy 50 trays a day.',
      '',
      '**Shortcut.** One more tray pays if the chance of selling it is above loss ÷ (profit + loss) = 10 ÷ 40 = 25%. Trays 41 to 50 are sold with a chance of 0.7: buy them. Trays 51 to 60 are sold with 0.2: leave them.',
    ].join('\n'),
    table: {
      caption: 'Profit of the day (₹)',
      head: ['Bought', 'Demand 40 (0.3)', 'Demand 50 (0.5)', 'Demand 60 (0.2)', 'Expected profit'],
      rows: TABLE.map((r, i) => [String(ROLLS.demand[i]), ...r.map(inr), inr(RESULTS.expected[i] as number)]),
    },
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'steps',
    title: 'What would it be worth to know the demand?',
    steps: [
      { title: 'Average profit if demand were known', md: 'The bakery would buy exactly what is asked for: 0.3 × 1,200 + 0.5 × 1,500 + 0.2 × 1,800 = **₹ 1,470**.' },
      { title: 'Take off the best without that knowledge', md: '1,470 − 1,380 = **₹ 90** a day. This is the expected value of perfect information, EVPI for short.' },
      { title: 'Check by regret', md: 'With 50 trays the bakery misses 100, 0 or 300 (a tray too many costs ₹ 10, one too few ₹ 30). On average: 0.3 × 100 + 0.2 × 300 = **₹ 90**. The two always agree.' },
      { title: 'Use it as a ceiling', md: 'No forecast is worth more than ₹ 90 a day. One that is sometimes wrong is worth less.' },
    ],
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'why',
    md: [
      '**Why do we not simply buy the average demand?**',
      'The expected demand is 49 trays. Buying 49 would be right only if a tray too many hurt as much as a tray too few. Here a sale missed costs ₹ 30 and a tray left over only ₹ 10. So it pays to lean towards the larger number, and the best order is 50.',
      '',
      'With fish or newspapers it is often the other way round: little is gained by a sale, and all is lost on what is left over. Then the best order lies below the average demand.',
    ].join('\n'),
  },
  {
    type: 'text',
    md: [
      '**The spread behind the average**',
      `Expected profits of ₹ 1,380 for 50 trays and ₹ 1,360 for 60 look much alike. But the results differ: with 60 trays they run from ₹ 1,000 to ₹ 1,800. The **standard deviation** measures this. Take each distance from the expected profit, square it, weigh it by its probability, add, and take the root.`,
      '',
      '60 trays: 0.3 × 360² + 0.5 × 40² + 0.2 × 440² = 78,400, and its root is ₹ 280. For 50 trays it is about ₹ 183, and for 40 trays nil, as the profit is always ₹ 1,200.',
      '',
      'To compare plans of different size, divide the standard deviation by the expected profit: the **coefficient of variation**. For 60 trays it is 280 ÷ 1,360 = 20.6%.',
      '',
      '**People differ.** Whoever is **neutral** to risk follows the expected value. Whoever **avoids** risk gives up some of it for safety, as with every insurance. Whoever **seeks** risk pays for the chance of a great gain.',
    ].join('\n'),
  },
  {
    type: 'table',
    table: {
      caption: 'Which figure answers which question?',
      head: ['Question', 'Figure', 'Bakery'],
      rows: [
        ['What does a choice bring on average?', 'Expected profit: results × probabilities', '₹ 1,380 for 50 trays'],
        ['What is missed on average?', 'Expected regret', '₹ 90 for 50 trays'],
        ['What is a perfect forecast worth?', 'EVPI = smallest expected regret', '₹ 90 a day'],
        ['How likely must one more sale be?', 'Loss ÷ (profit + loss)', '25%'],
        ['How far do the results lie apart?', 'Standard deviation, coefficient of variation', '₹ 280 and 20.6% for 60 trays'],
      ],
    },
  },
  {
    type: 'text',
    md: [
      '**Take care**',
      '- **With costs, look for the lowest expected value.** Regret is then the cost less the lowest cost of the column.',
      '- **An expected value is an average.** The bakery never earns ₹ 1,380 on any single day.',
      '- **It suits repeated decisions.** For a single large one, ask first whether the worst result can be borne.',
      '- **Perfect information is not a perfect result.** Weak days still come, only prepared for.',
      '- **Regret is worked out before weighing**, down each column. Then the probabilities come in.',
      '- **The figures are only as good as the probabilities.** Try others, and see whether the choice changes.',
    ].join('\n'),
  },
];

// ---------------------------------------------------------------- cards

const card = cardMaker(T);

const cards = [
  card('c1', 'Probability from records', 'Cases in which the event came ÷ all cases.', '90 of 300 days: 0.3.', 'Using old records after conditions have changed.'),
  card('c1', 'Probability from judgement', 'A figure stated by a person with experience, where no records exist.', 'A new product is given a chance of 0.6.', 'Treating the figure as if it had been measured.'),
  card('c1', 'Both of two events', 'If they do not influence each other, multiply the probabilities.', '0.4 × 0.5 = 0.2.', 'Adding them.'),
  card('c1', 'One event or the other', 'Add the probabilities. If both can come together, take the chance of both off once.', 'Demand 50 or 60: 0.5 + 0.2 = 0.7.', 'Counting the cases of both twice.'),
  card('c2', 'Expected value', 'Each result × its probability, added up.', '0.3 × 1,100 + 0.7 × 1,500 = 1,380.', 'Taking the most likely result, or the plain average.'),
  card('c2', 'Expected cost', 'Each cost × its probability, added up. The choice with the lowest figure is best.', '0.7 × 90 + 0.3 × 160 = 111 beats a sure cost of 115.', 'Taking the highest figure, as for profits.'),
  card('c2', 'Expected value with two doubts', 'If they do not influence each other, multiply the two expected values.', 'Expected sales 7,000 × expected contribution ₹ 50.', 'Combining the most likely figure of each.'),
  card('c3', 'Expected regret', 'Regrets of a choice weighed by the probabilities. Also called expected opportunity loss.', '0.3 × 100 + 0.2 × 300 = 90.', 'Weighing before taking the difference to the best of the column.'),
  card('c3', 'Profit and regret together', 'For every choice, expected profit + expected regret gives the same total.', '1,380 + 90 = 1,360 + 110 = 1,470.', 'Expecting two different choices from the two measures.'),
  card('c4', 'Profit with perfect information', 'Best result of each event × its probability, added up.', '0.3 × 1,200 + 0.5 × 1,500 + 0.2 × 1,800 = 1,470.', 'Taking the highest result of the table.'),
  card('c4', 'EVPI', 'Expected profit with perfect information − highest expected profit without it.', '1,470 − 1,380 = 90.', 'Giving the 1,470 as the value.'),
  card('c4', 'Price of a forecast', 'EVPI is the ceiling. A forecast that is sometimes wrong is worth less.', 'Asked ₹ 100, worth at most ₹ 90: refuse.', 'Paying the full EVPI for a forecast with errors.'),
  card('c5', 'Profit and loss on a piece', 'Sold: price − cost. Left over: cost − what it still brings.', '₹ 60 − ₹ 30 = ₹ 30, and ₹ 30 − ₹ 20 = ₹ 10.', 'Counting the whole cost as lost.'),
  card('c5', 'When one more pays', 'Its chance of being sold must be above loss ÷ (profit + loss).', '10 ÷ 40 = 25%.', 'Dividing the profit by the sum.'),
  card('c5', 'Order and average demand', 'The best order lies above the average demand if a lost sale hurts more than a piece left over.', 'Average 49, best order 50.', 'Always ordering the average.'),
  card('c6', 'Standard deviation', 'Root of the weighed squares of the distances from the expected value.', 'Variance 78,400: deviation ₹ 280.', 'Forgetting the probabilities or the root.'),
  card('c6', 'Coefficient of variation', 'Standard deviation ÷ expected value. It compares plans of different size.', '280 ÷ 1,360 = 20.6%.', 'Comparing standard deviations of large and small plans.'),
  card('c6', 'Attitude to risk', 'Avoiding: gives up average for safety. Neutral: average only. Seeking: pays for the chance of a great gain.', 'Insurance is bought by those who avoid risk.', 'Calling the neutral person one who looks at the most likely result.'),
];

// ---------------------------------------------------------------- hand-written questions

const written: WrittenQuestion[] = [
  {
    conceptId: 'c1',
    difficulty: 'medium',
    text: 'A workshop has two saws that work independently. Each stands still on 20% of all days. On how many of 300 days can the workshop expect that **at least one** saw is working?',
    hints: ['When is no saw working? Find that probability first.'],
    working: 'Both stand still: 0.2 × 0.2 = 0.04. At least one works: 1 − 0.04 = 0.96. 0.96 × 300 = 288 days.',
    explanation: '288 days. Only on 12 days are both expected to stand still.',
    choices: [
      ['240 days', 'Took the figure for a single saw.', '80% of 300 days holds for one saw. With two, one can step in for the other.', 'key'],
      ['192 days', 'Took the days on which both work.', '0.8 × 0.8 × 300 = 192 leaves out the days with exactly one saw working.'],
      '288 days',
      ['180 days', 'Added the two chances of standing still.', 'That counts the days on which both stand still twice, and takes off days with one saw working.'],
    ],
  },
  {
    conceptId: 'c2',
    difficulty: 'complex',
    text: 'A tour firm earns ₹ 80,000 from a boat trip in fine weather and loses ₹ 40,000 in a storm. A sure land trip brings ₹ 44,000. From which probability of fine weather is the boat trip at least as good on average?',
    hints: ['Let p be the probability of fine weather. What does the boat trip bring on average?'],
    working: '80,000p − 40,000(1 − p) = 44,000, so 1,20,000p = 84,000 and p = 0.70.',
    explanation: 'From 70%. At this probability the boat trip also averages ₹ 44,000.',
    choices: [
      ['55%', 'Divided 44,000 by 80,000 and left out the loss.', 'In a storm the trip does not bring nil. It loses ₹ 40,000.', 'key'],
      '70%',
      ['33%', 'Found where the boat trip breaks even.', 'It has to reach the ₹ 44,000 of the land trip, not nil.'],
      ['30%', 'Gave the probability of a storm.', 'The question asks for fine weather.'],
    ],
  },
  {
    conceptId: 'c3',
    difficulty: 'complex',
    text: 'The expected regrets of plans A, B and C are ₹ 26,000, ₹ 14,000 and ₹ 31,000. Plan A has an expected profit of ₹ 48,000. Which plan is best, and what is its expected profit?',
    hints: ['For every plan, expected profit + expected regret is the same total.'],
    working: 'Total: 48,000 + 26,000 = 74,000. Plan B misses least: 74,000 − 14,000 = 60,000.',
    explanation: 'Plan B with ₹ 60,000. The value of perfect information is its expected regret, ₹ 14,000.',
    choices: [
      ['Plan C with ₹ 43,000', 'Took the greatest expected regret.', 'Regret is what is missed, so the smallest is best.', 'key'],
      ['Plan B with ₹ 74,000', 'Gave the total of profit and regret.', 'That would be earned only with perfect information.'],
      ['Plan B with ₹ 36,000', 'Took the difference of ₹ 12,000 off.', 'Plan B misses ₹ 12,000 less than A, so it earns that much more.'],
      'Plan B with ₹ 60,000',
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'medium',
    text: 'A paper seller pays ₹ 4 for each paper and sells it at ₹ 5. Papers left over are worth nothing. The number with the highest expected profit is to be bought. What chance of being sold must the last paper bought have?',
    hints: ['Profit ₹ 1 against loss ₹ 4.'],
    working: 'Loss ÷ (profit + loss) = 4 ÷ (1 + 4) = 80%.',
    explanation: 'At least 80%. As little is gained and much is lost, the order will be well below the average demand.',
    choices: [
      'At least 80%',
      ['At least 20%', 'Divided the profit by the sum.', 'A paper sold with a chance of only 20% loses ₹ 3 on average.', 'key'],
      ['At least 25%', 'Divided the profit by the loss.', 'At the limit, chance × ₹ 1 = (1 − chance) × ₹ 4.'],
      ['At least 50%', 'Took both results as equally weighty.', 'The loss on a paper left over is four times the profit on one sold.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'easy',
    text: 'A farmer pays ₹ 9,000 a year to insure a crop. In the long run the insurer pays back ₹ 7,000 a year on average. Is the farmer acting sensibly?',
    hints: ['What does the farmer get for the ₹ 2,000?'],
    working: 'Cost ₹ 9,000, expected payment ₹ 7,000: the farmer gives up ₹ 2,000 on average for safety.',
    explanation: 'Yes, if a lost harvest would be hard to bear. The farmer avoids risk and pays ₹ 2,000 a year for it.',
    choices: [
      ['No, as the insurer earns ₹ 2,000 on average', 'Looked at the average only.', 'The expected value takes no notice of how much a great loss would hurt.', 'key'],
      ['Yes, as the insurance has a positive expected value', 'Overlooked the premium.', 'On average it costs the farmer ₹ 2,000.'],
      ['No, as the farmer seeks risk by insuring', 'Turned the attitude round.', 'Insurance passes a risk on to somebody else.'],
      'Yes, if a lost harvest would be hard to bear',
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

// ---------------------------------------------------------------- ladder

const ladder = [
  lessonLevel(T, 1, 'Lesson: averages that guide decisions'),
  cardsLevel(T, 2, 'Cards: chance, average and spread'),
  questionLevel(T, 3, 'recognition', 'Know the measures', 10, 0.8, {
    templateIds: ['C51.where-the-probability-comes-from', 'C51.true-meaning-of-an-expected-value', 'C51.match-measures-of-risk', 'C51.tf-working-with-probabilities', 'C51.attitude-behind-a-choice'],
  }),
  questionLevel(T, 4, 'practice', 'First averages', 10, 0.7, { kinds: ['mcq'], difficulty: ['easy'], handwrittenIds: hwIds(T, 5) }),
  questionLevel(T, 5, 'guided', 'Expected values, step by step', 8, 0.7, {
    templateIds: ['C51.probability-from-the-records', 'C51.expected-profit-of-one-venture', 'C51.chance-of-one-event-or-the-other', 'C51.choice-with-the-highest-expected-profit', 'C51.choice-with-the-lowest-expected-cost', 'C51.average-profit-if-the-event-were-known'],
    handwrittenIds: hwIds(T, 1),
  }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Regret and information', 10, 0.7, {
    templateIds: ['C51.expected-regret-of-one-choice', 'C51.value-of-perfect-information', 'C51.three-statements-on-expected-regret', 'C51.choice-with-the-highest-expected-profit'],
  }),
  questionLevel(T, 7, 'medium', 'Stock and spread', 10, 0.7, {
    templateIds: ['C51.chance-that-justifies-one-more', 'C51.average-sales-with-a-limited-stock', 'C51.standard-deviation-of-a-profit', 'C51.least-risk-for-each-rupee-of-profit', 'C51.attitude-behind-a-choice'],
    handwrittenIds: hwIds(T, 4),
  }),
  questionLevel(T, 8, 'complex', 'Harder questions', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 2, 3) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 180 }),
];

const glossary = [
  { term: 'Decision under risk', definition: 'A decision whose possible events have known probabilities.' },
  { term: 'Probability', definition: 'A figure from 0 to 1 that says how likely an event is.' },
  { term: 'Joint probability', definition: 'The probability that two events happen together.' },
  { term: 'Expected value', definition: 'The average of all results, each weighed by its probability. For money it is also called expected monetary value (EMV).' },
  { term: 'Expected opportunity loss', definition: 'The regrets of a choice, weighed by the probabilities of the events.' },
  { term: 'Perfect information', definition: 'A forecast that always names the event which will come.' },
  { term: 'EVPI', definition: 'Expected value of perfect information: the most that any forecast can be worth.' },
  { term: 'Salvage value', definition: 'What a piece left unsold still brings.' },
  { term: 'Standard deviation', definition: 'A measure of how far results lie from their expected value: the root of the weighed squared distances.' },
  { term: 'Coefficient of variation', definition: 'The standard deviation as a percentage of the expected value.' },
  { term: 'Risk averse', definition: 'Ready to accept a lower expected value for a safer result.' },
  { term: 'Risk neutral', definition: 'Guided by the expected value alone.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P12',
    unitId: 'P12-M10',
    unitTitle: 'Decision theory',
    title: 'Decisions under risk: expected values',
    summary:
      'Where probabilities come from and how they are combined; expected profit and expected regret; the value of perfect information; how much to buy before demand is known; and the spread and the attitudes that an average hides.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
