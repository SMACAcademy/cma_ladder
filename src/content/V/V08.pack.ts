/**
 * V08 Expected NPV and its standard deviation: the topic pack. Average and spread of an NPV for independent, fully
 * linked and mixed flows, joint chances along paths, risk for each rupee, chances from the normal curve, and limits.
 */
import { formatRupees } from '@/engine/math/money';
import { toDecimals } from '@/engine/math/round';
import { pvFactor } from '@/engine/finance/investment';
import { spreadIndependent, spreadLinked, todaysSpreads } from '@/engine/investment/npvSpread';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';
import { tailBelowNil } from './V08.drawing';

const T = 'V08';
const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const concepts: Concept[] = [
  { id: 'c1', title: 'Expected NPV', oneLiner: 'Average each year with its chances, then discount at the risk-free rate.', links: ['c2', 'c4'] },
  { id: 'c2', title: 'Independent years', oneLiner: 'Bring each yearly spread to today, add the squares, take the root.', links: ['c1', 'c3', 'c4'] },
  { id: 'c3', title: 'Years that move together', oneLiner: 'With a full link the discounted spreads add up. A given correlation lies in between.', links: ['c2', 'c4'] },
  { id: 'c4', title: 'Paths and mixed flows', oneLiner: 'Joint chance = chance of year 1 × conditional chance of year 2. Mixed flows: two parts, joined by squares.', links: ['c2', 'c3'] },
  { id: 'c5', title: 'Risk for each rupee of NPV', oneLiner: 'Coefficient of variation = standard deviation ÷ expected NPV.', links: ['c1', 'c6'] },
  { id: 'c6', title: 'Chances from the normal curve', oneLiner: 'z = (level − expected NPV) ÷ standard deviation. Then read the area on the right side of the level.', links: ['c5', 'c7'] },
  { id: 'c7', title: 'What the figures do not say', oneLiner: 'Rate, links, few paths, and the size of a bad result: what to check before you trust the spread.', links: ['c6', 'c1'] },
];

/** The flute works: ₹ lakh. */
export const [RF, OUTLAY] = [6, 40];
export const FLOWS = [20, 20, 20];
export const SPREADS = [4, 5, 6];
export const FACTORS = [1, 2, 3].map((n) => pvFactor(RF, n, 3));
export const MEAN = FLOWS.reduce((a, x, i) => a + x * (FACTORS[i] as number), 0) - OUTLAY;
export const TODAY = todaysSpreads(SPREADS, FACTORS);
export const OPEN = spreadIndependent(SPREADS, FACTORS);
export const LINKED = spreadLinked(SPREADS, FACTORS);
const r = (lakh: number) => formatRupees(Math.round(lakh * 1_00_000));
const f = (n: number) => toDecimals(FACTORS[n - 1] as number, 3);
const t = (n: number) => r(TODAY[n - 1] as number);

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c2',
    difficulty: 'easy',
    text: `In the example, the discounted spreads of the three years are ${t(1)}, ${t(2)} and ${t(3)}. Why is the spread of the NPV only ${r(OPEN)} if the years are independent?`,
    hints: ['What can happen after a poor year?'],
    working: 'Root of the sum of squares instead of the plain sum.',
    explanation: 'A poor year can be followed by a good one. Three poor years in a row are rare, so the total swings less than the sum of the single years.',
    choices: [
      ['Because independent years are discounted at a higher rate', 'Looked for the reason in the rate.', 'The same factors are used in both cases.'],
      'Because poor years can be made up by good ones',
      ['Because the average of the three years is taken', 'Took an average for a root of squares.', 'The average would be about ₹ 4,42,000. The spread of a sum is more than that.', 'key'],
      ['Because the spread of the last year does not count', 'Dropped a year.', 'All three years enter with their squares.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'medium',
    text: 'A table of areas counts **from the middle** of the curve. For z = 1.01 it shows 0.3438. The expected NPV lies 1.01 standard deviations above nil. How likely is a negative NPV?',
    hints: ['Half of the curve lies below the mean.'],
    working: '0.5 − 0.3438 = 0.1562.',
    explanation: '15.62%. The area of the table lies between nil and the mean. The tail below nil is the rest of the lower half.',
    choices: [
      ['34.38%', 'Stopped at the area of the table.', 'It lies between nil and the mean.', 'key'],
      ['84.38%', 'Gave the chance of a positive NPV.', 'It is one half plus the area.'],
      '15.62%',
      ['65.62%', 'Took the area from the whole curve.', 'Only the lower half counts here.'],
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**An average is not the whole story.**',
      'Two plans promise an NPV of ₹ 10 lakh on average. One ends between ₹ 8 lakh and ₹ 12 lakh. The other ends anywhere between a loss of ₹ 60 lakh and a gain of ₹ 80 lakh. A board has to know both the **expected NPV** and its **standard deviation**: the usual distance from the average.',
      '',
      '**Expected NPV.** Weigh the possible flows of each year with their chances. Discount these averages and take off the outlay.',
      '**Spread of one year.** Take the distance of each possible flow from the average of the year. Square it and weigh it with its chance. Add up and take the root. With two results this is the gap between them × √(chance of the one × chance of the other).',
      '**Rate.** Here the spread shows the risk. So the flows are discounted at the **risk-free rate**. A rate with a premium would count the risk twice. If a question names another rate for this method, use that one and say so.',
    ].join('\n'),
  },
  {
    type: 'example',
    title: 'Worked example: a flute works',
    md: [
      `Bansuri Reeds pays ${r(OUTLAY)} now and expects ${r(20)} a year for three years. The standard deviations of the yearly flows are ${r(4)}, ${r(5)} and ${r(6)}. In year 1, for example, the flow is ${r(28)} with a chance of 0.2 and ${r(18)} with a chance of 0.8: the average is ${r(20)}, the standard deviation ${r(10)} × √(0.2 × 0.8) = ${r(4)}. Factors at ${RF}%: ${f(1)}, ${f(2)}, ${f(3)}.`,
      '',
      `**1. Expected NPV.** ${r(20)} × (${f(1)} + ${f(2)} + ${f(3)}) − ${r(OUTLAY)} = **${r(MEAN)}**.`,
      `**2. Spreads in money of today.** ${r(4)} × ${f(1)} = ${t(1)}, ${r(5)} × ${f(2)} = ${t(2)}, ${r(6)} × ${f(3)} = ${t(3)}.`,
      `**3a. Independent years.** √(${t(1)}² + ${t(2)}² + ${t(3)}²) = **${r(OPEN)}**.`,
      `**3b. Years that move together fully.** ${t(1)} + ${t(2)} + ${t(3)} = **${r(LINKED)}**.`,
      '',
      `**4. Chance of a negative NPV.** Independent: ${r(MEAN)} ÷ ${r(OPEN)} = 1.75, so 0.5 − 0.4599 = **4.01%**. Linked: ${r(MEAN)} ÷ ${r(LINKED)} = 1.01, so 0.5 − 0.3438 = **15.62%**.`,
      '',
      'The same yearly figures give a chance of 4% or nearly 16%. It all depends on how the years hang together.',
    ].join('\n'),
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'table',
    table: {
      caption: 'How the years hang together',
      head: ['Link', 'Standard deviation of the NPV', 'Typical cause'],
      rows: [
        ['None', 'Root of the sum of squares', 'Weather, chance orders'],
        ['Full', 'Plain sum', 'One doubt behind all years, such as the size of the market'],
        ['Mixed', '√(independent part² + linked part²)', 'An open market and one large contract'],
        ['Correlation r, two years', '√(a² + b² + 2 r a b)', 'Years that partly go together'],
        ['Conditional chances', 'List all paths', 'Year 2 depends on year 1'],
      ],
    },
  },
  {
    type: 'steps',
    title: 'Conditional chances: the list of paths',
    steps: [
      { title: 'List every path', md: 'Two states a year over three years give 2 × 2 × 2 = 8 paths.' },
      { title: 'Joint chance of each path', md: 'Multiply along the path: 0.6 × 0.8 × 0.7 = 0.336. All joint chances add up to 1.' },
      { title: 'NPV of each path', md: 'Discount the flows of the path and take off the outlay.' },
      { title: 'Average and spread', md: 'Expected NPV = sum of chance × NPV. Then square the distances from it, weigh them with the chances, add up and take the root.' },
      { title: 'Chance of a loss', md: 'Add the joint chances of the paths below nil. This is exact. The normal curve would only come near it.' },
    ],
  },
  { type: 'diagram', svg: tailBelowNil(MEAN / LINKED, r(MEAN)), alt: `A normal curve with its mean at ${r(MEAN)}. Nil lies one standard deviation to the left of the mean. The tail to the left of nil is shaded and stands for a chance of nearly 16% of a negative NPV.` },
  {
    type: 'why',
    md: [
      '**Why divide by the standard deviation?**',
      'A distance of ₹ 10 lakh is large for a calm plan and small for a wild one. Divided by the standard deviation, it becomes **z**, and one table serves all plans.',
      '- **NPV below nil:** z = (0 − expected NPV) ÷ standard deviation.',
      '- **Index above 1.2:** the same as an NPV above 0.2 × outlay. Use this NPV as the level.',
      '- **Between two levels:** add the two areas from the middle if the mean lies between the levels. Otherwise subtract.',
      '- **Highest outlay for a wanted safety:** expected present value − z × standard deviation.',
      '',
      'See first **which side** is asked for, and whether the table counts from the middle or from the left.',
      '',
      '**Be careful.** The curve suits many small doubts. With four or eight paths, use the list. The coefficient of variation compares plans of different size, but says nothing if the expected NPV is near nil or below. And a small chance of a loss does not mean a small loss.',
    ].join('\n'),
  },
  { type: 'check', question: lessonQs[1] as Question },
];

const card = cardMaker(T);
const cards = [
  card('c1', 'Expected NPV', 'Sum of (expected flow of each year × its factor) − outlay. Weights are the chances.', `The flute works: ${r(MEAN)}.`, 'Taking the most likely flow instead of the average.'),
  card('c1', 'Discount rate when the spread is measured apart', 'The risk-free rate, since the standard deviation shows the risk.', '6% and not 14%.', 'Using a rate with a premium, and so counting risk twice.'),
  card('c2', 'Standard deviation of NPV: independent years', 'Root of the sum of (yearly standard deviation × factor)².', `√(${t(1)}² + ${t(2)}² + ${t(3)}²) = ${r(OPEN)}.`, 'Using the plain factor on the squared figure. A square needs the squared factor.'),
  card('c2', 'Standard deviation of the flow of one year', 'Root of the sum of chance × (flow − average of the year)². Two results: gap × √(chance × other chance).', '₹ 28 lakh (0.2) or ₹ 18 lakh (0.8): ₹ 10 lakh × 0.4 = ₹ 4 lakh.', 'Taking half the gap. This fits equal chances only.'),
  card('c2', 'Why is the spread of independent years small?', 'Good and poor years make up for each other.', 'Three poor years in a row are rare.', 'Adding the yearly spreads “to be careful”.'),
  card('c3', 'Standard deviation of NPV: years with a full link', 'Plain sum of (yearly standard deviation × factor).', `${t(1)} + ${t(2)} + ${t(3)} = ${r(LINKED)}.`, 'Leaving out the factors.'),
  card('c3', 'Two years with correlation r', '√(a² + b² + 2 r a b), with a and b in money of today.', 'a = 3, b = 4, r = 0.5: √(9 + 16 + 12) = 6.08.', 'Forgetting the 2, or the minus sign of a negative r.'),
  card('c4', 'Joint chance of a path', 'Chance of year 1 × conditional chance of year 2, and so on.', '0.6 × 0.8 = 0.48.', 'Using conditional chances as weights. Over all paths they add up to more than 1.'),
  card('c4', 'Mixed flows', 'Independent part by squares, linked part by a plain sum. Then join both: √(first² + second²).', '√(3² + 4²) = 5.', 'Adding the two parts.'),
  card('c4', 'Standard deviation from a list of paths', 'Root of the sum of joint chance × (NPV of the path − expected NPV)².', 'Works for any link between the years.', 'Treating all paths as equally likely.'),
  card('c5', 'Coefficient of variation of a project', 'Standard deviation of NPV ÷ expected NPV. Lower means less risk for each rupee.', '₹ 8 lakh ÷ ₹ 10 lakh = 0.80.', 'Using it when the expected NPV is near nil or negative.'),
  card('c6', 'Chance of a negative NPV', 'z = expected NPV ÷ standard deviation. Tail = 0.5 − area from the middle to z.', 'z = 1.75: 0.5 − 0.4599 = 4.01%.', 'Giving the area of the table as the answer.'),
  card('c6', 'Chance of a profitability index above a level', 'Turn the index into an NPV: (index − 1) × outlay. Then find the area to the right.', 'Index 1.2 on ₹ 50 lakh: NPV above ₹ 10 lakh.', 'Using nil as the level.'),
  card('c6', 'Chance of an NPV between two levels', 'Areas from the middle: add them if the mean lies between the levels, subtract them if not.', '0.3413 + 0.1915 = 53.28%.', 'Adding in every case.'),
  card('c6', 'Highest outlay for a wanted safety', 'Expected present value of inflows − z × standard deviation, with z for one tail.', '10%: z = 1.28. 5%: z = 1.645.', 'Dividing the chance over both tails.'),
  card('c7', 'Does a negative NPV mean that money is lost?', 'Not always. The plan earns less than the discount rate. It may still give the outlay back.', 'NPV −₹ 1 lakh at 6%: the return is below 6%.', 'Calling the chance of a negative NPV the chance of losing the outlay.'),
  card('c7', 'When is a list better than the normal curve?', 'If there are few paths, or one large doubt decides.', 'Four paths: add the chances of those below nil.', 'Fitting a curve to a yes-or-no question.'),
];

const written: WrittenQuestion[] = [
  {
    conceptId: 'c1',
    difficulty: 'easy',
    text: 'The chances of year 2 depend on year 1. A planner says: “So I cannot simply use the expected flow of year 2 for the expected NPV.” What is right?',
    hints: ['Averages and spreads behave differently.'],
    working: 'Expected flow of year 2 = sum of joint chance × flow. It is then discounted like any other flow.',
    explanation: 'The expected flow of year 2 can be used, if it is worked out with the joint chances. The link matters for the spread.',
    choices: [
      ['Right: with linked years there is no expected NPV', 'Took the link for a ban.', 'An average exists for any list of paths.'],
      'Wrong: the average is fine, if joint chances are its weights',
      ['Right: the expected flows of linked years must be added as squares', 'Mixed up mean and spread.', 'Averages are added as they are.', 'key'],
      ['Wrong: the average is fine, if the conditional chances are its weights', 'Skipped the chances of year 1.', 'Conditional chances add up to 1 after each result, not over all paths.'],
    ],
  },
  {
    conceptId: 'c3',
    difficulty: 'medium',
    text: 'Two yearly spreads in money of today are ₹ 3 lakh and ₹ 4 lakh. The team finds a standard deviation of the NPV of ₹ 7.5 lakh. How can one see at once that this is wrong?',
    hints: ['What is the highest value that any link can give?'],
    working: 'Correlation 1: 3 + 4 = 7. Correlation 0: 5. Correlation −1: 1.',
    explanation: 'Even with a full link the spread is only ₹ 7 lakh. A higher value cannot come out.',
    choices: [
      ['It must be ₹ 5 lakh, whatever the link between the years', 'Took independence for a law.', '₹ 5 lakh fits a correlation of nil only.', 'key'],
      ['It must lie between ₹ 3 lakh and ₹ 4 lakh', 'Took the spread of a sum for an average.', 'The sum of two flows can swing more than each of them.'],
      'It can be ₹ 7 lakh at most, with a full link',
      ['It can be ₹ 12 lakh at most, the product of the two', 'Multiplied the spreads.', 'A product of rupees is no spread in rupees.'],
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'complex',
    text: 'A plan has these paths: good–good (joint chance 0.42, NPV ₹ 20 lakh), good–poor (0.18, ₹ 5 lakh), poor–good (0.12, ₹ 2 lakh), poor–poor (0.28, −₹ 10 lakh). What are the chance of a negative NPV and the conditional chance of a poor year 2 after a poor year 1?',
    hints: ['The first is read off the list. For the second, divide by the chance of a poor year 1.'],
    working: 'Below nil: 0.28. Poor year 1: 0.12 + 0.28 = 0.40. 0.28 ÷ 0.40 = 0.70.',
    explanation: '28% and 70%. The joint chance is that of the whole path. The conditional one looks only at the cases with a poor year 1.',
    choices: [
      ['28% and 28%', 'Took the joint chance for the conditional one.', 'Of the 40 cases in 100 with a poor year 1, 28 have a poor year 2 as well.', 'key'],
      ['40% and 70%', 'Counted every path with a poor year 1 as a loss.', 'The path poor–good still ends at ₹ 2 lakh.'],
      ['70% and 28%', 'Exchanged the two chances.', 'The 28% is the chance of the whole path.'],
      '28% and 70%',
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'medium',
    text: 'A plan costs ₹ 80 lakh. The board asks for the chance of a profitability index of at least 1.15. Expected NPV ₹ 18 lakh, standard deviation ₹ 6 lakh. Which area of the normal curve gives the answer?',
    hints: ['Which NPV belongs to the index of 1.15?'],
    working: '0.15 × ₹ 80 lakh = ₹ 12 lakh. z = (12 − 18) ÷ 6 = −1.',
    explanation: 'All that lies to the right of z = −1. This is 0.5 + 0.3413 = 84.13%.',
    choices: [
      'The area to the right of z = −1',
      ['The area to the left of z = −1', 'Took the wrong side.', 'This is the chance of an index below 1.15.', 'key'],
      ['The area to the right of z = −3', 'Used nil as the level.', 'This is the chance of an index above 1.'],
      ['The area between z = −1 and the mean', 'Stopped at the mean.', 'All higher NPVs meet the wish of the board as well.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'complex',
    text: 'Plan J: expected NPV ₹ 20 lakh, standard deviation ₹ 10 lakh. Plan K: ₹ 50 lakh and ₹ 30 lakh. The firm can carry out only one. It could bear a loss of ₹ 20 lakh, but not more. What follows from the figures?',
    conventions: ['Take the NPVs as normally spread. Areas from the middle: z = 2.33: 0.4901; z = 4.00: 0.5000.'],
    hints: ['Find for each plan how far −₹ 20 lakh lies from the mean.'],
    working: 'CV: J 0.50, K 0.60. −₹ 20 lakh: J (−20 − 20) ÷ 10 = −4. K (−20 − 50) ÷ 30 = −2.33, a chance of about 1%.',
    explanation: 'K has a little more risk for each rupee, but adds ₹ 30 lakh more. A loss that the firm cannot bear has a chance of about 1%. The board must weigh this 1% against ₹ 30 lakh.',
    choices: [
      ['J must be taken, since its coefficient of variation is lower', 'Let one ratio decide.', 'The ratio does not show that K adds ₹ 30 lakh more.', 'key'],
      'K adds ₹ 30 lakh more, for a chance of about 1% of a loss that the firm cannot bear',
      ['K must be taken, since it can never lose more than ₹ 20 lakh', 'Took a small chance for none.', 'The chance is small, but it is there.'],
      ['Neither can be judged, since the two standard deviations differ', 'Asked for equal spreads.', 'Each plan is measured with its own spread.'],
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'medium',
    text: 'A plan has an outlay now, then the same expected inflow and the same standard deviation in every year. A report uses 13%, the firm’s rate for risky plans, for both the expected NPV and its standard deviation. The risk-free rate is 7%. The expected NPV is positive at both rates. What does the 13% do to the chance of a negative NPV?',
    hints: ['How do the mean and the spread change, and what happens to z?'],
    working: 'At 13% both the present values of the inflows and the spread are smaller. But the outlay is not discounted, so the expected NPV falls by a larger share than the spread.',
    explanation: 'The chance looks too high. The premium has cut the mean, and the spread counts the same risk again.',
    choices: [
      ['It looks too low, since a higher rate makes the spread smaller', 'Looked at the spread only.', 'The expected NPV falls by a larger share, since the outlay stays the same.', 'key'],
      ['It is right, since mean and spread use the same rate', 'Took an equal rate for a right one.', 'The premium in the rate counts the risk a first time, the spread a second time.'],
      'It looks too high, since the risk is counted twice',
      ['It cannot change, since the rate cancels out in z', 'Divided too quickly.', 'It would cancel only if there were no outlay and one common date.'],
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

const ladder = [
  lessonLevel(T, 1, 'Lesson: the average and its spread'),
  cardsLevel(T, 2, 'Cards: links, paths and areas'),
  questionLevel(T, 3, 'recognition', 'Know the kinds of flows', 10, 0.8, { templateIds: ['V08.which-way-to-the-spread', 'V08.match-spread-terms', 'V08.true-of-mean-and-spread', 'V08.least-risk-for-each-rupee-of-npv'] }),
  questionLevel(T, 4, 'practice', 'First figures', 10, 0.7, { kinds: ['mcq'], difficulty: ['easy'], handwrittenIds: hwIds(T, 1) }),
  questionLevel(T, 5, 'guided', 'Spread and curve, step by step', 8, 0.7, { templateIds: ['V08.spread-with-independent-years', 'V08.spread-from-good-and-poor-years', 'V08.spread-of-mixed-flows', 'V08.expected-npv-over-the-paths', 'V08.chance-of-a-negative-npv'], handwrittenIds: hwIds(T, 2) }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Chances from the curve', 10, 0.7, { templateIds: ['V08.chance-of-a-negative-npv', 'V08.chance-of-an-index-above-a-level', 'V08.spread-with-independent-years', 'V08.tf-reading-the-spread', 'V08.three-statements-on-linked-years'], handwrittenIds: hwIds(T, 4) }),
  questionLevel(T, 7, 'medium', 'Paths, parts and faults', 10, 0.7, { templateIds: ['V08.what-is-wrong-with-this-spread', 'V08.spread-from-good-and-poor-years', 'V08.expected-npv-over-the-paths', 'V08.spread-of-mixed-flows', 'V08.chance-of-an-index-above-a-level'], handwrittenIds: hwIds(T, 6) }),
  questionLevel(T, 8, 'complex', 'From yearly figures to a verdict', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 3, 5) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 210 }),
];

const glossary = [
  { term: 'Expected NPV', definition: 'The average of all possible NPVs, each weighed with its chance.' },
  { term: 'Standard deviation of the NPV', definition: 'The usual distance of the NPV from its average, in rupees. The square of it is the variance.' },
  { term: 'Independent flows', definition: 'Flows of which one tells nothing about the next.' },
  { term: 'Perfectly correlated flows', definition: 'Flows that lie above or below their averages together, by the same number of standard deviations.' },
  { term: 'Mixed flows', definition: 'Flows with one part that is independent from year to year and one part that is linked over all years.' },
  { term: 'Conditional probability', definition: 'The chance of an event once another one is known to have happened.' },
  { term: 'Joint probability', definition: 'The chance that several events happen together, such as a whole path through the years.' },
  { term: 'Coefficient of variation', definition: 'Standard deviation ÷ expected value: risk for each rupee of result.' },
  { term: 'Hillier model', definition: 'The method of finding the mean and the spread of an NPV from the means and spreads of its yearly flows, with independent, linked or mixed years.' },
  { term: 'z', definition: 'The distance of a level from the mean, counted in standard deviations.' },
  { term: 'Tail', definition: 'The part of a curve that lies beyond a level, away from the mean.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P14',
    unitId: 'P14-M2',
    unitTitle: 'Evaluation of risky proposals',
    title: 'Expected NPV and its standard deviation',
    summary: 'The average of an NPV and its spread for years that are independent, fully linked or mixed; joint and conditional chances along paths; the coefficient of variation; the normal curve for the chance of a negative NPV, of an index above a level or of an NPV between two levels; and what these figures leave out.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
