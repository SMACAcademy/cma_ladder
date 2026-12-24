/**
 * K19 Decisions with probabilities: the topic pack. Several doubts at once, the chance of a target, reports that may be
 * wrong, the choice after a report, the size of a risk, the normal curve, and scenarios with their limits.
 */
import { formatRupees } from '@/engine/math/money';
import { toDecimals } from '@/engine/math/round';
import { chanceAtLeast, combine, meanOf, revise, varianceOfChances } from '@/engine/strategic/doubt';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';

const T = 'K19';
const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const concepts: Concept[] = [
  { id: 'c1', title: 'Several doubts at once', oneLiner: 'List every combination with its probability; doubts that hang together need their own chances.', links: ['c2', 'c7'] },
  { id: 'c2', title: 'The chance of reaching a target', oneLiner: 'Add up the probabilities of the cases that cover the cost or reach the profit wanted.', links: ['c1', 'c6'] },
  { id: 'c3', title: 'A report that may be wrong', oneLiner: 'A first estimate and a report together give a revised probability.', links: ['c4', 'c1'] },
  { id: 'c4', title: 'Deciding after the report', oneLiner: 'Compare the revised chance with the chance at which the choice turns.', links: ['c3', 'c7'] },
  { id: 'c5', title: 'How large is the risk?', oneLiner: 'Standard deviation and coefficient of variation, for one plan and for several together.', links: ['c2', 'c6'] },
  { id: 'c6', title: 'Using the normal curve', oneLiner: 'Count the distance from the mean in standard deviations and read off the chance.', links: ['c5', 'c2'] },
  { id: 'c7', title: 'Scenarios, attitude, limits', oneLiner: 'What happens if several things go wrong, and can this owner bear it?', links: ['c1', 'c4'] },
];

// ---------------------------------------------------------------- the worked example

/** Patang Kites: price 500, two variable costs, three demands, fixed cost 5,00,000. */
export const PRICE = 500;
export const FIXED = 5_00_000;
export const COST = [{ x: 300, p: 0.6 }, { x: 350, p: 0.4 }];
export const DEMAND = [{ x: 2000, p: 0.3 }, { x: 3000, p: 0.5 }, { x: 4000, p: 0.2 }];
export const CASES = combine([COST, DEMAND], ([c = 0, d = 0]) => d * (PRICE - c) - FIXED);
export const MEAN = Math.round(meanOf(CASES));
export const SAFE = Math.round(100 * chanceAtLeast(CASES, 0));
export const DEVIATION = Math.sqrt(varianceOfChances(CASES));
/** The season: good with 0.4; a good report on 75% of good and 20% of poor seasons. */
export const GOOD_REPORT = revise([0.4, 0.6], [0.75, 0.2]);
export const BAD_REPORT = revise([0.4, 0.6], [0.25, 0.8]);
const r = (x: number) => (x < 0 ? `−${formatRupees(-x)}` : formatRupees(x));
const p1 = (x: number) => toDecimals(100 * x, 1);

const hundred =
  '<svg viewBox="0 0 360 200" role="img" xmlns="http://www.w3.org/2000/svg"><g fill="none" stroke="currentColor" stroke-width="1.5"><rect x="8" y="82" width="76" height="34" rx="4"/><rect x="128" y="32" width="92" height="34" rx="4"/><rect x="128" y="132" width="92" height="34" rx="4"/><rect x="262" y="8" width="90" height="34" rx="4" stroke-width="2.5"/><rect x="262" y="54" width="90" height="34" rx="4"/><rect x="262" y="110" width="90" height="34" rx="4" stroke-width="2.5"/><rect x="262" y="156" width="90" height="34" rx="4"/><path d="M84 95L128 52M84 103L128 148M220 45L262 27M220 53L262 70M220 145L262 128M220 153L262 172"/></g><g fill="currentColor" font-size="11" text-anchor="middle"><text x="46" y="103">100 seasons</text><text x="174" y="53">40 good</text><text x="174" y="153">60 poor</text><text x="307" y="29">30 good report</text><text x="307" y="75">10 bad report</text><text x="307" y="131">12 good report</text><text x="307" y="177">48 bad report</text></g></svg>';

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c2',
    difficulty: 'medium',
    text: `The kite has an expected profit of ${r(MEAN)}. “So it is more likely to make a profit than a loss,” says the owner. Is this right?`,
    hints: ['Which of the six cases end above nil, and how likely are they?'],
    working: '0.30 + 0.12 + 0.08 = 0.50 for a profit, and 0.18 + 0.12 + 0.20 = 0.50 for a loss.',
    explanation: 'No. Profit and loss are equally likely. The average is above nil because the best case brings much.',
    choices: [
      ['Yes, since the expected profit is above nil', 'Took an average for a chance.', 'One large profit can lift the average while losses are frequent.', 'key'],
      ['Yes, since four of the six cases bring a profit', 'Counted wrongly.', 'Three cases bring a profit, and what matters is how likely they are.'],
      'No, both have a chance of 50%',
      ['No, a loss has a chance of 70%', 'Added a wrong set of cases.', 'The three cases with a loss have 0.18, 0.12 and 0.20.'],
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'medium',
    text: 'A good kite season would bring ₹ 3,00,000, a poor one a loss of ₹ 1,50,000. The weather office has just given a **bad** report. In the drawing, what is the chance of a good season now, and should the firm go ahead?',
    hints: ['Look only at the boxes with a bad report.'],
    working: '10 ÷ (10 + 48) = 17.2%. The choice turns at 1,50,000 ÷ 4,50,000 = 33.3%.',
    explanation: 'The chance is 17.2%, below 33.3%. The firm should stay at home this year.',
    choices: [
      ['25%, so it should not go ahead', 'Took the share of bad reports among good seasons.', 'Asked for is the share of good seasons among bad reports.', 'key'],
      '17.2%, so it should not go ahead',
      ['40%, so it should go ahead', 'Left out the report.', 'The report lowers the chance.'],
      ['17.2%, so it should go ahead, as ₹ 3 lakh is twice ₹ 1.5 lakh', 'Compared the sums without the chances.', 'A profit twice as large needs a chance above one third.'],
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**One doubt seldom comes alone**',
      'You plan a stall at a fair. Will it rain? Will onions be dear? Will the bus bring people? Each question has its own chance, and the stall earns well only if several answers fit together. One average for each question is not enough. You want to know: **how likely is it that I go home with a loss?**',
      '',
      'Earlier papers worked with one doubt and an **expected value**. Now several doubts come at once. Two rules help:',
      '- If the doubts do **not** influence each other, multiply their probabilities.',
      '- If they **hang together**, each case of the first doubt needs its own probabilities for the second. Dear petrol and few visitors often come on the same day.',
    ].join('\n'),
  },
  {
    type: 'example',
    title: 'Worked example: a giant kite',
    md: [
      'Patang Kites sells a giant kite at ₹ 500. The variable cost will be ₹ 300 (chance 0.6) or ₹ 350 (0.4). Demand will be 2,000 (0.3), 3,000 (0.5) or 4,000 (0.2). Fixed cost is ₹ 5,00,000. The two doubts do not influence each other.',
      '',
      `**Expected profit:** probability × profit of each case, added up, gives **${r(MEAN)}**.`,
      `**Chance of covering all cost:** 0.30 + 0.12 + 0.08 = **${SAFE}%**.`,
      `**Standard deviation:** about ${r(Math.round(DEVIATION))}, more than six times the expected profit.`,
      '',
      'On average the kite earns a little. In every second case it makes a loss. A board that accepts only plans with an 80% chance of covering their cost would say no.',
    ].join('\n'),
    table: {
      caption: 'Six cases',
      head: ['Variable cost', 'Demand', 'Probability', 'Profit (₹)'],
      rows: CASES.map((c, i) => [`₹ ${COST[Math.floor(i / 3)]?.x}`, (DEMAND[i % 3]?.x ?? 0).toLocaleString('en-IN'), toDecimals(c.p, 2), r(c.x).replace('₹ ', '')]),
    },
  },
  { type: 'check', question: lessonQs[0] as Question },
  { type: 'diagram', svg: hundred, alt: 'A hundred seasons. 40 are good and 60 are poor. Of the 40 good ones, 30 got a good report and 10 a bad one. Of the 60 poor ones, 12 got a good report and 48 a bad one.' },
  {
    type: 'why',
    md: [
      '**75% of the good seasons get a good report. Why is a good report not 75% safe?**',
      'Count the boxes in the drawing. The weather office gave a good report on 30 of the 40 good seasons. But it also gave one on 12 of the 60 poor ones. So there are 42 good reports, and 30 of them belong to good seasons: 30 ÷ 42 = ' + p1(GOOD_REPORT.after[0] ?? 0) + '%. After a bad report it is 10 ÷ 58 = ' + p1(BAD_REPORT.after[0] ?? 0) + '%.',
      '',
      'The chance before the report, 40%, is called **prior**. The one after it is called **posterior** or revised. If good cases are rare, even a careful report is often a false alarm. The rule behind the count is **Bayes’ rule**: this kind of case with this report ÷ all cases with this report.',
    ].join('\n'),
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'steps',
    title: 'From a report to a decision',
    steps: [
      { title: 'Find the turning point first', md: 'At which chance of a good end are both choices equal? (Loss + what the other way brings) ÷ (profit + loss).' },
      { title: 'Count 100 or 10,000 cases', md: 'Split them by the first estimate, then each part by the record of past reports.' },
      { title: 'Keep only the cases with this report', md: 'The good ones among them ÷ all of them = revised chance.' },
      { title: 'Compare', md: 'Above the turning point: go ahead. Below it: take the other way.' },
      { title: 'Ask whether the report could change anything', md: 'If both reports lead to the same choice, it was not worth its price.' },
    ],
  },
  {
    type: 'table',
    table: {
      caption: 'Which measure of risk?',
      head: ['Question', 'Measure'],
      rows: [
        ['How far do results spread?', 'Standard deviation, in rupees'],
        ['How much spread for each rupee of profit?', 'Coefficient of variation = standard deviation ÷ expected profit'],
        ['How risky are independent plans together?', 'Root of the sum of the squared standard deviations'],
        ['How likely is a loss, or a missed target?', 'Add up the cases, or use the normal curve'],
        ['What can the worst case do to us?', 'A scenario in which several things go wrong together'],
      ],
    },
  },
  {
    type: 'text',
    md: [
      '**The normal curve**',
      'If a figure swings evenly around its mean, the chance of passing a limit depends only on the distance from the mean, counted in standard deviations. This distance is called **z**. With a mean of 5,000 units, a standard deviation of 400 and a break-even point of 4,400, z = 600 ÷ 400 = 1.5. The table says 0.9332. So the chance of a loss is 6.68%. To be 93.32% safe with a price, add 1.5 standard deviations to the mean cost.',
      '',
      '**Limits.** Most probabilities are judgements. Test whether the choice changes if they are a little wrong. An expected value fits if the same choice comes up often. An owner who meets it once asks: can I bear the worst case? A **risk-averse** owner gives up some average profit for safety. With very many doubts, a computer can draw the figures thousands of times and count the losses. This is called **simulation**.',
    ].join('\n'),
  },
];

const card = cardMaker(T);
const cards = [
  card('c1', 'Joint probability', 'The chance that two events both happen. For independent events: multiply.', '0.6 × 0.5 = 0.30.', 'Adding the two.'),
  card('c1', 'Conditional probability', 'The chance of an event if another has happened.', 'High demand: 0.9 after a good year, 0.4 after a poor one.', 'Using one figure for both cases.'),
  card('c1', 'Average with a limit', 'If a plant can be full, average sales are below average demand.', '300 or 700 guests, 500 seats: 400 on average.', 'Putting average demand into the sum.'),
  card('c2', 'Chance of covering the cost', 'Add up the probabilities of all cases with a profit of nil or more.', '0.30 + 0.12 + 0.08 = 0.50.', 'Working with average costs.'),
  card('c2', 'Safety rule of a board', 'Accept only plans with, say, an 80% chance of breaking even. Among these take the best average.', '₹ 46 earns more, but only ₹ 40 passes.', 'Taking the safest plan instead of the best one that passes.'),
  card('c2', 'At least one', '1 − chance that none happens.', '1 − 0.6 × 0.7 × 0.5 = 0.79.', 'Adding the chances.'),
  card('c3', 'Prior probability', 'The chance before a report is known.', '40 of 100 seasons are good.', 'Forgetting it once the report is there.'),
  card('c3', 'Posterior probability', 'The chance after a report: cases of this kind with this report ÷ all cases with this report.', '30 ÷ (30 + 12) = 71.4%.', 'Taking the 75% of past good reports for it.'),
  card('c3', 'False alarm', 'A report of something that is not there. Frequent if the thing is rare.', '495 false against 95 true alarms.', 'Trusting an alarm that is “95% right”.'),
  card('c3', 'News from a sample', 'How likely is this sample from a good lot, and how likely from a bad one?', 'Two of five faulty: 0.3087 at 30%, 0.0214 at 5%.', 'Taking the share in the sample for the share in the lot.'),
  card('c4', 'Turning point of a choice', '(Loss + value of the other way) ÷ (profit + loss).', '1,50,000 ÷ 4,50,000 = 33.3%.', 'Using 50% as a hurdle.'),
  card('c4', 'When is a report worth something?', 'Only if at least one of its results would change the choice.', 'Good report: go. Bad report: stay.', 'Buying a report to be confirmed.'),
  card('c5', 'Standard deviation of a sum', 'Independent plans: root of the sum of the squares.', '√(3² + 4² + 12²) = 13.', 'Adding 3 + 4 + 12.'),
  card('c5', 'Coefficient of variation', 'Standard deviation ÷ expected value.', '₹ 9 lakh ÷ ₹ 30 lakh = 30%.', 'Using it when the expected value is close to nil.'),
  card('c5', 'Fixed cost and risk', 'It leaves the spread as it is and lowers the profit. So the coefficient rises.', '18% for demand, 23% for profit.', 'Taking it off the standard deviation.'),
  card('c6', 'z', 'Distance from the mean ÷ standard deviation.', '(5,000 − 4,400) ÷ 400 = 1.5.', 'Dividing by the mean.'),
  card('c6', 'Safe price', 'Mean cost + z × standard deviation.', '84.13% safe: add one standard deviation.', 'Quoting the mean cost, which is too low in half of the cases.'),
  card('c7', 'Scenario', 'A set of estimates that could come true together.', 'Weak market: fewer units and a lower price.', 'Changing one figure at a time. That is a sensitivity test.'),
  card('c7', 'Attitude to risk', 'Risk-averse: pays for safety. Risk-neutral: takes the best average. Risk seeking: goes for the top prize.', 'An owner whose whole money is at stake insures.', 'Calling a careful owner irrational.'),
  card('c7', 'Simulation', 'Draw all uncertain figures many times and count the results.', '10,000 runs, 1,240 with a loss: 12.4%.', 'Believing that many runs make poor estimates good.'),
];

const written: WrittenQuestion[] = [
  {
    conceptId: 'c1',
    difficulty: 'easy',
    text: 'Rain falls with a chance of 0.3. If it rains, the bus is late with a chance of 0.6, otherwise with 0.1. How likely is it that the bus is late?',
    hints: ['Late with rain, and late without rain.'],
    working: '0.3 × 0.6 + 0.7 × 0.1 = 0.18 + 0.07 = 0.25.',
    explanation: '0.25. More than two thirds of the late buses come on rainy days, although it seldom rains.',
    choices: [
      ['0.35', 'Averaged 0.6 and 0.1.', 'Dry days are more frequent than rainy ones.', 'key'],
      ['0.18', 'Left out the dry days.', 'The bus can be late without rain.'],
      '0.25',
      ['0.70', 'Added 0.6 and 0.1.', 'Each has to be weighed with its kind of day.'],
    ],
  },
  {
    conceptId: 'c2',
    difficulty: 'complex',
    text: 'A concert covers its cost if at least 900 tickets are sold in the hall **or** a sponsor joins. The chance of 900 tickets is 0.7 without a sponsor and 0.8 with one, since the sponsor advertises. A sponsor joins with a chance of 0.25. How likely is it that the cost is covered?',
    hints: ['What is the only way to miss it?'],
    working: 'It is missed without a sponsor and with fewer than 900 tickets: 0.75 × 0.3 = 0.225. 1 − 0.225 = 0.775.',
    explanation: '0.775. The 0.8 is not needed, since with a sponsor the cost is covered in any case.',
    choices: [
      ['0.725', 'Worked out the chance of 900 tickets.', '0.25 × 0.8 + 0.75 × 0.7. With a sponsor the cost is covered without them.', 'key'],
      ['0.950', 'Added 0.7 and 0.25.', 'Both together would be counted twice.'],
      ['0.200', 'Worked out the chance of sponsor and tickets together.', 'One of the two is enough.'],
      '0.775',
    ],
  },
  {
    conceptId: 'c3',
    difficulty: 'medium',
    text: 'A bank finds that 2% of its loans go bad. A new score marks 80% of the later bad loans as risky, but also 10% of the good ones. Of the loans that are marked as risky, what share will go bad?',
    conventions: ['Round to one decimal place.'],
    hints: ['Take 1,000 loans.'],
    working: 'Of 1,000 loans 20 go bad: 16 are marked. Of 980 good loans 98 are marked. 16 ÷ 114 = 14.0%.',
    explanation: '14.0%. The mark is a reason to look closer. It is no reason to refuse, since six of seven marked loans are good.',
    choices: [
      ['80.0%', 'Took the share of marks among bad loans.', 'Asked for is the share of bad loans among marks.', 'key'],
      '14.0%',
      ['88.9%', 'Left out that bad loans are rare.', '80 ÷ 90 would hold if half of all loans went bad.'],
      ['1.6%', 'Stopped at both together.', '16 of 1,000 are marked and bad. Now only the 114 marked ones count.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'medium',
    text: 'A dealer can put ₹ 10 lakh into one shop with an expected profit of ₹ 2 lakh and a standard deviation of ₹ 1.2 lakh. Or the dealer can put ₹ 2.5 lakh into each of four such shops in different towns, each with a quarter of the profit and of the deviation. The shops do not influence each other. What changes?',
    hints: ['Expected profits add up. What about the deviations?'],
    working: 'Each: profit ₹ 0.5 lakh, deviation ₹ 0.3 lakh. Four: profit ₹ 2 lakh, deviation √(4 × 0.3²) = ₹ 0.6 lakh.',
    explanation: 'The expected profit stays, and the deviation halves. Running four small shops may cost more, though.',
    choices: [
      ['Nothing: ₹ 2 lakh with a deviation of ₹ 1.2 lakh in both cases', 'Added the deviations.', 'Good and bad towns balance in part.', 'key'],
      ['The deviation falls to ₹ 0.3 lakh', 'Took the deviation of a single small shop.', 'Four of them carry more risk than one.'],
      ['The expected profit falls to ₹ 0.5 lakh', 'Took the profit of a single small shop.', 'There are four of them.'],
      'The deviation falls to ₹ 0.6 lakh, the profit stays',
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'complex',
    text: 'The yearly profit of a mill follows a normal curve with a mean of ₹ 30 lakh and a standard deviation of ₹ 20 lakh. A loan would add interest of ₹ 10 lakh a year and extra profit of ₹ 14 lakh a year before interest, both certain. How does the chance of a loss change?',
    conventions: ['Chance of lying below the mean + z standard deviations: 0.9332 for z = 1.5 and 0.9554 for z = 1.7.'],
    hints: ['Which figure moves, the mean or the deviation?'],
    working: 'Now: z = 30 ÷ 20 = 1.5, chance of a loss 6.68%. With the loan the mean is 30 + 14 − 10 = 34: z = 1.7, chance 4.46%.',
    explanation: 'It falls from 6.68% to 4.46%. Sums that are certain move the mean and leave the spread alone.',
    choices: [
      ['It stays at 6.68%, since the deviation stays', 'Looked at the deviation only.', 'The mean moves away from nil.', 'key'],
      ['It rises, since a loan always makes a firm riskier', 'Applied a rule of thumb.', 'Here the loan surely earns more than it costs. If the extra profit were uncertain, the risk could grow.'],
      'It falls from 6.68% to 4.46%',
      ['It falls from 93.32% to 4.46%', 'Mixed up two sides of the curve.', '93.32% is the chance of a profit without the loan.'],
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

const ladder = [
  lessonLevel(T, 1, 'Lesson: several doubts at once'),
  cardsLevel(T, 2, 'Cards: chances, reports, spreads'),
  questionLevel(T, 3, 'recognition', 'Know the tools', 10, 0.8, { templateIds: ['K19.tool-that-answers-the-question', 'K19.match-doubt-terms', 'K19.true-of-a-spread', 'K19.chance-of-winning-at-least-one-bid'] }),
  questionLevel(T, 4, 'practice', 'First joint chances', 10, 0.7, { kinds: ['mcq'], difficulty: ['easy'], handwrittenIds: hwIds(T, 1) }),
  questionLevel(T, 5, 'guided', 'Reports, delays and spreads', 8, 0.7, { templateIds: ['K19.chance-after-the-report', 'K19.expected-profit-with-a-penalty-for-delay', 'K19.risk-of-contracts-taken-together', 'K19.two-years-that-hang-together'], handwrittenIds: hwIds(T, 3) }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Curves and turning points', 10, 0.7, { templateIds: ['K19.chance-of-a-loss-on-the-normal-curve', 'K19.stock-for-a-wanted-safety', 'K19.how-sure-must-the-firm-be', 'K19.risk-for-each-rupee-of-two-doubts', 'K19.tf-scenarios-and-averages'], handwrittenIds: hwIds(T, 4) }),
  questionLevel(T, 7, 'medium', 'What an average hides', 10, 0.7, { templateIds: ['K19.what-the-average-hides', 'K19.three-statements-on-reports', 'K19.how-likely-may-the-bad-case-be', 'K19.chance-after-the-report', 'K19.expected-profit-with-a-penalty-for-delay'] }),
  questionLevel(T, 8, 'complex', 'Safety rules and samples', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 2, 5) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 210 }),
];

const glossary = [
  { term: 'Joint probability', definition: 'The chance that two or more events all happen.' },
  { term: 'Conditional probability', definition: 'The chance of an event if another event has happened.' },
  { term: 'Prior probability', definition: 'A chance estimated before a report or sample is known.' },
  { term: 'Posterior probability', definition: 'The chance after a report or sample has been taken into account. Also called revised probability.' },
  { term: 'Bayes’ rule', definition: 'The rule that turns a prior probability and a report into a posterior probability.' },
  { term: 'Coefficient of variation', definition: 'Standard deviation as a share of the expected value.' },
  { term: 'Normal curve', definition: 'A bell-shaped curve that is fixed by its mean and its standard deviation.' },
  { term: 'z', definition: 'The distance from the mean, counted in standard deviations.' },
  { term: 'Scenario', definition: 'A set of estimates that could come true together.' },
  { term: 'Simulation', definition: 'Drawing uncertain figures many times by their chances and counting the results.' },
  { term: 'Risk-averse', definition: 'Ready to give up some average profit for more safety.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P16',
    unitId: 'P16-M3',
    unitTitle: 'Decision making techniques',
    title: 'Decisions with probabilities',
    summary: 'Several doubts at once and doubts that hang together; the chance of covering all cost and safety rules; reports and samples that may be wrong; the choice after a report; standard deviation and coefficient of variation for one or several plans; the normal curve; scenarios, attitude to risk and limits.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
