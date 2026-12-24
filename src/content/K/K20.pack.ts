/**
 * K20 Decision trees and the value of information: the topic pack. Working a tree back in money of today, two decisions
 * in time, sure news, reports that may be wrong, rights to grow, stop and wait, the risk profile, and turning points.
 */
import { toDecimals } from '@/engine/math/round';
import { bestBlind, knowing, reports, withReport } from '@/engine/strategic/planTree';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';

const T = 'K20';
const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const concepts: Concept[] = [
  { id: 'c1', title: 'Working a tree back', oneLiner: 'Average at circles, choose at squares, pay costs on the way, and bring all money to one date.', links: ['c2', 'c6'] },
  { id: 'c2', title: 'Two decisions in time', oneLiner: 'Settle the later choice first, for each case that can lead to it.', links: ['c1', 'c5'] },
  { id: 'c3', title: 'What sure news is worth', oneLiner: 'Average with the best choice in each case, less the best average without the news.', links: ['c4', 'c7'] },
  { id: 'c4', title: 'What a report is worth', oneLiner: 'Follow both reports through the tree with the best choice after each, then compare.', links: ['c3', 'c2'] },
  { id: 'c5', title: 'Rights to grow, stop or wait', oneLiner: 'A right need not be used, so it cuts off bad ends or adds good ones.', links: ['c2', 'c7'] },
  { id: 'c6', title: 'The risk profile of a plan', oneLiner: 'List all ends of the chosen plan with their chances, and look at the worst one.', links: ['c1', 'c7'] },
  { id: 'c7', title: 'Where the plan turns', oneLiner: 'Find the chance or price at which another first step gets better, and know what a tree leaves out.', links: ['c5', 'c6'] },
];

/** The ferry: results in ₹ lakh after all costs, for high and low demand. */
export const LARGE = { cost: 40, high: 90, low: 30 };
export const SMALL = { cost: 15, high: 40, low: 17, grow: 25, grown: 80 };
export const CHANCE = [0.5, 0.5];
export const PAY = [
  [LARGE.high - LARGE.cost, LARGE.low - LARGE.cost],
  [Math.max(SMALL.high, SMALL.grown - SMALL.grow) - SMALL.cost, SMALL.low - SMALL.cost],
];
export const STAY_SMALL = (SMALL.high + SMALL.low) / 2 - SMALL.cost;
export const AVERAGES = PAY.map((r) => ((r[0] ?? 0) + (r[1] ?? 0)) / 2);
export const BLIND = bestBlind(PAY, CHANCE);
export const SURE = knowing(PAY, CHANCE);
export const SAYS = [[0.8, 0.3], [0.2, 0.7]];
export const GUIDED = withReport(PAY, CHANCE, SAYS);
export const AFTER = reports(PAY, CHANCE, SAYS);
const L = (x: number) => `${x < 0 ? '−' : ''}₹ ${toDecimals(Math.abs(x), Number.isInteger(Math.round(x * 1e6) / 1e6) ? 0 : 1)} lakh`;

const tree =
  '<svg viewBox="0 0 360 236" role="img" xmlns="http://www.w3.org/2000/svg"><g fill="none" stroke="currentColor" stroke-width="1.5"><rect x="10" y="108" width="20" height="20" stroke-width="2.5"/><circle cx="120" cy="50" r="10"/><circle cx="120" cy="170" r="10"/><rect x="204" y="128" width="18" height="18" stroke-width="2.5"/><path d="M30 113L111 54M30 123L111 166M130 47L286 26M130 54L286 72M129 166L204 140M129 175L286 212M222 133L286 118M222 142L286 164"/></g><g fill="currentColor" font-size="11"><text x="22" y="72">Large boat</text><text x="22" y="90">pay 40</text><text x="18" y="158">Small boat</text><text x="18" y="176">pay 15</text><text x="172" y="28">high 0.5</text><text x="172" y="76">low 0.5</text><text x="136" y="142">high 0.5</text><text x="164" y="204">low 0.5</text><text x="226" y="112">grow, pay 25</text><text x="236" y="172">stay</text><text x="292" y="30">90</text><text x="292" y="76">30</text><text x="292" y="122">80</text><text x="292" y="168">40</text><text x="292" y="216">17</text></g></svg>';

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c2',
    difficulty: 'easy',
    text: 'Look at the drawing. The small boat has run for a year and demand is high. What is this square worth?',
    conventions: ['Amounts in ₹ lakh.'],
    hints: ['Grow for 25 and receive 80, or stay and receive 40?'],
    working: 'Grow: 80 − 25 = 55. Stay: 40. The better one is 55.',
    explanation: '₹ 55 lakh. The firm will grow, and the branch “stay” is crossed out.',
    choices: [
      ['₹ 80 lakh', 'Left out the cost of growing.', 'The second boat costs ₹ 25 lakh.', 'key'],
      '₹ 55 lakh',
      ['₹ 47.5 lakh', 'Averaged the two branches.', 'At a square the firm chooses. It does not toss a coin.'],
      ['₹ 40 lakh', 'Took the branch without a cost.', 'Growing brings ₹ 15 lakh more, even after its cost.'],
    ],
  },
  {
    conceptId: 'c3',
    difficulty: 'medium',
    text: `The ferry firm hears of a research house that is always right. Its price is ₹ 6 lakh. The best plan without news is worth ${L(BLIND)}, with sure news ${L(SURE)}. What should the firm do?`,
    hints: ['What does the news add?'],
    working: `${toDecimals(SURE, 0)} − ${toDecimals(BLIND, 0)} = ₹ ${toDecimals(SURE - BLIND, 0)} lakh, below ₹ 6 lakh.`,
    explanation: 'It should not buy the news. Even the full truth would add only ₹ 5 lakh.',
    choices: [
      [`Buy it, since ${L(SURE)} is more than ₹ 6 lakh`, 'Compared the price with the whole average.', 'Most of it is there without the news.', 'key'],
      ['Buy it, since news that is always right is worth any price', 'Set no ceiling.', 'It can only save what a wrong choice would cost.'],
      ['Ask for a second report first, to be sure', 'Asked for news about news.', 'Nothing can add more than the truth, and this adds ₹ 5 lakh.'],
      'Not buy it, since it adds only ₹ 5 lakh',
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**Do not decide everything today**',
      'You buy a first pair of running shoes. Would you buy ten pairs at once? You run for a month and then see. Firms do the same: they start small, watch, and decide again. A good plan therefore says what to do **now** and what to do **later in each case**. Such a plan is called a **strategy**.',
      '',
      'A decision tree shows both steps. A square stands for a choice of the firm, a circle for chance. You work from right to left:',
      '- At a circle: average of the ends, weighed with their chances.',
      '- At a square: the best branch, after paying its cost. The others are crossed out.',
      '- Money of different years is first brought to the same date with discount factors.',
    ].join('\n'),
  },
  { type: 'diagram', svg: tree, alt: 'A tree in lakh rupees. First square: large boat for 40, then high demand 90 or low demand 30, each with 0.5. Or small boat for 15: with high demand a second square, grow for 25 and receive 80, or stay and receive 40; with low demand 17.' },
  {
    type: 'example',
    title: 'Worked example: a ferry on the backwaters',
    md: [
      'Nauka Lines can buy a large boat, or a small one and perhaps a second one after a year. The drawing shows all receipts and costs in ₹ lakh. To keep the sums short, we leave out interest.',
      '',
      `**Later square:** grow 80 − 25 = 55, stay 40. So the firm grows.`,
      `**Large boat:** 0.5 × 90 + 0.5 × 30 − 40 = **${L(AVERAGES[0] ?? 0)}**.`,
      `**Small boat:** 0.5 × 55 + 0.5 × 17 − 15 = **${L(AVERAGES[1] ?? 0)}**.`,
      '',
      `Strategy: start small, and buy the second boat only if demand is high. Without the right to grow, the small boat would be worth only 0.5 × 40 + 0.5 × 17 − 15 = ${L(STAY_SMALL)}. So this right is worth ₹ ${toDecimals((AVERAGES[1] ?? 0) - STAY_SMALL, 1)} lakh. And it turns the choice.`,
    ].join('\n'),
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'why',
    md: [
      '**Why does news have a price limit?**',
      'Suppose somebody could tell the firm the demand today. With high demand it would buy the large boat (90 − 40 = 50), with low demand the small one (17 − 15 = 2). On average: 0.5 × 50 + 0.5 × 2 = ' + L(SURE) + '. Without news it has ' + L(BLIND) + '. The news adds **' + L(SURE - BLIND) + '** and no more. This is the **value of perfect information**.',
      '',
      'News cannot make demand high. It only saves the firm from a wrong choice. If the choice is the same in every case, news is worth nothing, however true it is.',
    ].join('\n'),
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'steps',
    title: 'What is a report worth that may be wrong?',
    steps: [
      { title: 'Take the record of the report', md: 'Here it was favourable in 80% of the cases with high demand and in 30% of those with low demand.' },
      { title: 'Follow the favourable report', md: 'High 0.5 × 0.8 = 0.40, low 0.5 × 0.3 = 0.15. Large boat: 0.40 × 50 − 0.15 × 10 = 18.5. Small boat: 0.40 × 40 + 0.15 × 2 = 16.3. Take the large one.' },
      { title: 'Follow the unfavourable report', md: 'High 0.10, low 0.35. Large: 0.10 × 50 − 0.35 × 10 = 1.5. Small: 0.10 × 40 + 0.35 × 2 = 4.7. Take the small one.' },
      { title: 'Add and compare', md: `18.5 + 4.7 = ${toDecimals(GUIDED, 1)}. Less ${toDecimals(BLIND, 0)} without a report: the report is worth **${L(GUIDED - BLIND)}** at most.` },
      { title: 'Set it against sure news', md: `${toDecimals(GUIDED - BLIND, 1)} ÷ ${toDecimals(SURE - BLIND, 0)} = 44%. This share is called the **efficiency** of the report.` },
    ],
  },
  {
    type: 'table',
    table: {
      caption: 'Rights and what they are worth',
      head: ['Right', 'Worth', 'Used when'],
      rows: [
        ['To grow', 'Chance of the good case × (gain from growing − its cost), in money of today', 'Demand is high'],
        ['To give up', 'Chance of the bad case × (sale − worth of going on)', 'Demand is low'],
        ['To wait', 'Worth of the plan that waits − worth of starting now', 'Much will be known soon'],
      ],
    },
  },
  {
    type: 'text',
    md: [
      '**Before you hand in the plan**',
      '- **Risk profile.** List all ends of the chosen plan with their chances. Can the firm bear the worst one? If not, take the best plan that it can bear.',
      '- **Turning point.** At which chance does another first step get better? If your estimate is near it, say so.',
      '- **Past money.** What is spent does not belong on a tree that is drawn today.',
      '- **Order of tests.** If two tests must be passed, work out both orders. A dear test that ends the matter often may come first.',
      '',
      '**Limits.** A tree knows only the choices and cases that somebody has drawn. Its chances are often judgements. Rivals react, and a circle cannot show this well. So the plan is looked at again when the first results are in.',
    ].join('\n'),
  },
];

const card = cardMaker(T);
const cards = [
  card('c1', 'Rolling back', 'Work from right to left: average at circles, best branch at squares.', '0.5 × 55 + 0.5 × 17 − 15 = 21.', 'Starting at the left.'),
  card('c1', 'Costs on a tree', 'Take a cost off where it is paid, in full.', 'The second boat costs 25 only on the branch “grow”.', 'Weighing a sum that is paid in every case.'),
  card('c1', 'Time on a tree', 'Multiply each sum by the factor of its year before branches are compared.', '₹ 10 lakh in year 2 at 10%: × 0.826.', 'Adding sums of different years.'),
  card('c2', 'Strategy', 'A choice for the first square and for each later one.', 'Start small; grow if demand is high, else stay.', 'Naming the first step only.'),
  card('c2', 'Later square', 'Settle it first, for each case that leads to it.', 'After high demand: 55 against 40.', 'Averaging the two branches.'),
  card('c2', 'Order of two tests', 'First cost + chance to pass × second cost. Compare both orders.', '5 + 0.3 × 4 = 6.2 against 4 + 0.9 × 5 = 8.5.', 'Always taking the cheaper test first.'),
  card('c3', 'Value of perfect information', 'Average with the best choice in each case − best average without news.', '26 − 21 = ₹ 5 lakh.', 'Giving the 26.'),
  card('c3', 'When is sure news worth nothing?', 'When one choice is best in every case.', 'The large boat better in high and in low demand.', 'Thinking that truth always has a price.'),
  card('c3', 'News on one of two doubts', 'Take the average of the doubt that stays open.', 'Cost becomes known, demand does not: use average demand.', 'Acting as if both were known.'),
  card('c4', 'Value of a report', 'Average with the best choice after each report − best average without it.', '23.2 − 21 = ₹ 2.2 lakh.', 'Forgetting the second part.'),
  card('c4', 'Efficiency of a report', 'Its worth ÷ worth of sure news.', '2.2 ÷ 5 = 44%.', 'Buying the most efficient report without a look at its fee.'),
  card('c4', 'Which report to buy?', 'The one with the most left after its fee.', 'Worth 2, fee 0.5 beats worth 4, fee 3.', 'Going by the fewest errors.'),
  card('c5', 'Right to grow', 'Chance of the good case × what growing adds, in money of today.', '0.5 × (55 − 40) = 7.5.', 'Paying for the growth in every case.'),
  card('c5', 'Right to give up', 'It replaces a poor end by a sale. Its worth is never below nil.', 'Sale 90 instead of 40 after a poor year.', 'Leaving the sale out, since nobody hopes for it.'),
  card('c5', 'Right to wait', 'Starting now must beat the plan that waits, not only nil.', 'Now ₹ 5 lakh, after the tender ₹ 20 lakh: wait.', 'Starting because the average is positive.'),
  card('c6', 'Risk profile', 'All ends of the chosen plan with their chances.', 'Small boat: 40 with 0.5 and 2 with 0.5.', 'Listing ends of branches that were crossed out.'),
  card('c6', 'Worst end', 'First strike out plans that could ruin the firm. Then compare averages.', 'Own money ₹ 15 lakh, worst end −25: out.', 'Trusting that the average holds the risk.'),
  card('c7', 'Turning point', 'The chance at which two first steps are equally good.', 'Pilot 4, main plant 16: from 25% on.', 'Reporting a small lead as a clear one.'),
  card('c7', 'Money already spent', 'It is the same on all branches, so it stays off the tree.', 'Only later receipts and costs count when a pilot shop is judged.', 'Going on “to save” it.'),
  card('c7', 'What a tree leaves out', 'Choices nobody thought of, rivals who react, chances that are only guessed.', 'A third way may beat both branches.', 'Taking the best of two for the best of all.'),
];

const written: WrittenQuestion[] = [
  {
    conceptId: 'c1',
    difficulty: 'easy',
    text: 'A stall brings ₹ 60,000 on a dry day and ₹ 10,000 on a wet one. Rent of ₹ 20,000 is paid in any case. A dry day has a chance of 0.7. What is the branch “Open the stall” worth?',
    hints: ['Average first. Then pay the rent.'],
    working: '0.7 × 60,000 + 0.3 × 10,000 = 45,000. 45,000 − 20,000 = ₹ 25,000.',
    explanation: '₹ 25,000. The rent does not depend on the weather, so it is not weighed.',
    choices: [
      ['₹ 45,000', 'Left out the rent.', 'It is paid in any case.', 'key'],
      ['₹ 31,000', 'Weighed the rent with 0.7.', 'It is due on wet days too.'],
      ['₹ 15,000', 'Gave both days the same weight.', 'Dry days are more likely.'],
      '₹ 25,000',
    ],
  },
  {
    conceptId: 'c2',
    difficulty: 'medium',
    text: 'After a pilot in one town, a tea chain can open 20 shops or stop. A good pilot (chance 0.6) makes the 20 shops worth ₹ 50 lakh, a poor one makes them worth −₹ 30 lakh. The pilot costs ₹ 5 lakh. Without a pilot the chain would open the 20 shops at once. How much does the pilot add?',
    hints: ['What is each of the two first steps worth?'],
    working: 'At once: 0.6 × 50 − 0.4 × 30 = 18. Pilot: 0.6 × 50 + 0.4 × 0 − 5 = 25. 25 − 18 = 7.',
    explanation: 'It adds ₹ 7 lakh. It avoids a loss of 0.4 × 30 = ₹ 12 lakh on average and costs ₹ 5 lakh.',
    choices: [
      '₹ 7 lakh',
      ['₹ 25 lakh', 'Gave the whole worth of the plan with a pilot.', '₹ 18 lakh would be there without it.', 'key'],
      ['₹ 12 lakh', 'Left out the cost of the pilot.', 'It costs ₹ 5 lakh.'],
      ['₹ 13 lakh', 'Opened the shops after a poor pilot too, and left out what the chain has without one.', '18 − 5 = 13 is the worth of a pilot that nobody listens to.'],
    ],
  },
  {
    conceptId: 'c3',
    difficulty: 'complex',
    text: 'A grower chooses between crops M and N. In a dry year M brings ₹ 9 lakh and N ₹ 4 lakh; in a wet year M brings ₹ 3 lakh and N ₹ 6 lakh. Both kinds of year are equally likely. A forecast that is always right costs ₹ 1 lakh, but it comes late, so that the harvest loses ₹ 0.8 lakh of its worth in any case. What should the grower do?',
    hints: ['What is the forecast worth, and what does it cost in all?'],
    working: 'M: 6 on average, N: 5. With the forecast: 0.5 × 9 + 0.5 × 6 = 7.5. Worth 1.5. Cost: 1 + 0.8 = 1.8.',
    explanation: 'Plant M without the forecast. It is worth ₹ 1.5 lakh and costs ₹ 1.8 lakh in all.',
    choices: [
      ['Buy the forecast: it is worth ₹ 1.5 lakh and costs ₹ 1 lakh', 'Left out the price of waiting.', 'The late start costs another ₹ 0.8 lakh.', 'key'],
      ['Buy the forecast: it is worth ₹ 2.5 lakh and costs ₹ 1.8 lakh', 'Compared with the weaker crop.', 'Without the forecast the grower would plant M.'],
      'Plant M at once: the forecast is worth ₹ 1.5 lakh and costs ₹ 1.8 lakh',
      ['Plant N at once: its results lie closer together', 'Chose by the spread alone.', 'M earns ₹ 1 lakh more on average, and even its poor year brings ₹ 3 lakh.'],
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'medium',
    text: 'A report was favourable in 60% of the cases that ended well and also in 60% of those that ended badly. What is it worth?',
    hints: ['Does a favourable report say anything about the end?'],
    working: 'The share of good cases among favourable reports is the same as among all cases.',
    explanation: 'Nothing. It says the same whatever is true, so no choice can hang on it.',
    choices: [
      ['60% of what sure news is worth', 'Took the 60% for the efficiency.', 'A report helps only if it tells good and bad cases apart.', 'key'],
      'Nothing at all',
      ['20% of what sure news is worth', 'Counted 60% as 10 points better than a coin, twice.', 'It is no better than a coin: it does not depend on the case.'],
      ['More than nothing, as 60% is above one half', 'Took more than half for good.', 'It is above one half in the bad cases too.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'complex',
    text: 'A machine is bought for ₹ 20 lakh. In a good market (0.6) it brings ₹ 36 lakh, in a poor one ₹ 6 lakh. The maker offers to take it back for ₹ 11 lakh as soon as the market is known, if the firm pays ₹ 1.5 lakh more today. Should the firm accept?',
    conventions: ['Ignore the time value of money.'],
    hints: ['In which case would the firm use the offer, and what would it gain?'],
    working: 'The right is used in a poor market: 11 − 6 = 5. 0.4 × 5 = 2. This is more than 1.5.',
    explanation: 'Yes. The right is worth ₹ 2 lakh and costs ₹ 1.5 lakh. The plan rises from ₹ 4 lakh to ₹ 4.5 lakh.',
    choices: [
      ['No: the machine loses ₹ 9 lakh if it is given back', 'Compared the sale with the past price.', 'What counts is ₹ 11 lakh against the ₹ 6 lakh from going on.', 'key'],
      ['Yes: the right is worth ₹ 4.4 lakh and costs ₹ 1.5 lakh', 'Weighed the whole sale.', 'By giving the machine back, the firm loses the ₹ 6 lakh.'],
      ['No: the right is worth ₹ 1.2 lakh and costs ₹ 1.5 lakh', 'Used a wrong chance and a wrong sum.', 'A poor market has 0.4, and the gain is ₹ 5 lakh.'],
      'Yes: the right is worth ₹ 2 lakh and costs ₹ 1.5 lakh',
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'medium',
    text: 'A tree ends with the plan “test, then build if the test is good, else stop”. The test costs ₹ 2 lakh and is good with 0.5. The building then brings ₹ 20 lakh (0.8) or loses ₹ 10 lakh (0.2). Which list is the risk profile?',
    conventions: ['Results in ₹ lakh, after the test.'],
    hints: ['How many ends does the chosen plan have?'],
    working: 'Good and success: 0.4, 20 − 2 = 18. Good and failure: 0.1, −10 − 2 = −12. Poor test: 0.5, −2.',
    explanation: '18 with 0.4, −12 with 0.1 and −2 with 0.5. The plan ends with a small loss in half of all cases.',
    choices: [
      ['20 with 0.4, −10 with 0.1, nil with 0.5', 'Left out the test.', 'Its ₹ 2 lakh is spent on every path.', 'key'],
      '18 with 0.4, −12 with 0.1, −2 with 0.5',
      ['18 with 0.8, −12 with 0.2', 'Took a good test for certain.', 'Half of the tests are poor, and then the firm stops.'],
      ['5 with 1.0', 'Gave the average.', 'A profile lists the ends. The average is one figure made from them.'],
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

const ladder = [
  lessonLevel(T, 1, 'Lesson: decide now, decide later'),
  cardsLevel(T, 2, 'Cards: trees, news, rights'),
  questionLevel(T, 3, 'recognition', 'Know the parts of a plan', 10, 0.8, { templateIds: ['K20.what-the-firm-has-bought', 'K20.match-terms-of-a-plan', 'K20.true-of-news', 'K20.how-near-a-report-comes-to-sure-news'] }),
  questionLevel(T, 4, 'practice', 'First trees', 10, 0.7, { kinds: ['mcq'], difficulty: ['easy'], handwrittenIds: hwIds(T, 1) }),
  questionLevel(T, 5, 'guided', 'Second tries and rights', 8, 0.7, { templateIds: ['K20.plan-with-a-second-try', 'K20.worth-of-the-right-to-grow', 'K20.news-about-one-of-two-doubts', 'K20.worth-of-a-report-from-its-record'], handwrittenIds: hwIds(T, 2) }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Ends, offers, reports', 10, 0.7, { templateIds: ['K20.chance-that-the-plan-reaches-its-aim', 'K20.offer-at-which-giving-up-is-right', 'K20.worth-of-a-report-from-its-record', 'K20.news-about-one-of-two-doubts', 'K20.tf-limits-of-a-tree'], handwrittenIds: hwIds(T, 4, 6) }),
  questionLevel(T, 7, 'medium', 'Trees with a fault', 10, 0.7, { templateIds: ['K20.what-is-wrong-with-this-tree', 'K20.three-statements-on-later-decisions', 'K20.worth-of-the-right-to-grow', 'K20.plan-with-a-second-try', 'K20.offer-at-which-giving-up-is-right'] }),
  questionLevel(T, 8, 'complex', 'First step, order and news', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 3, 5) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 210 }),
];

const glossary = [
  { term: 'Rolling back', definition: 'Working a tree from its ends to the first square.' },
  { term: 'Strategy', definition: 'A plan that names a choice for the first square and for every later one.' },
  { term: 'Value of perfect information', definition: 'What news that is always right adds to the best expected value. Also called the worth of sure news.' },
  { term: 'Value of a report', definition: 'What news that may be wrong adds to the best expected value, before its fee. Also called the value of sample or imperfect information.' },
  { term: 'Efficiency of a report', definition: 'The value of a report as a share of the value of perfect information.' },
  { term: 'Right to grow', definition: 'The chance to add capacity later if things go well.' },
  { term: 'Right to give up', definition: 'The chance to end a plan early and save or recover money.' },
  { term: 'Right to wait', definition: 'The chance to put off the start until more is known.' },
  { term: 'Risk profile', definition: 'The list of all ends of a chosen plan with their probabilities.' },
  { term: 'Pilot', definition: 'A small first run that shows how the large one may go.' },
  { term: 'Turning point', definition: 'The probability or amount at which two branches are equally good.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P16',
    unitId: 'P16-M3',
    unitTitle: 'Decision making techniques',
    title: 'Decision trees and the value of information',
    summary: 'Working a tree back in money of today; two decisions in time and the order of tests; what sure news is worth and what a report that may be wrong is worth; rights to grow, to give up and to wait; the risk profile of a plan; turning points and the limits of a tree.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
