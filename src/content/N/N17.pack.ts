/**
 * N17 Regression and other forecasting models: the topic pack. Lines of one cause, smoothing by one step and the mean
 * absolute deviation are known from Papers 3 and 9. New here: two causes, what a fit does not prove, the memory of
 * smoothing, models judged by their errors on new cases and by what the errors cost, and input–output analysis.
 */
import { smooth } from '@/engine/operations/forecast';
import { deviationSums, fitTwo, onPlane, shareExplained, smoothingWeights, twoIndustries } from '@/engine/operations/multiRegression';
import { toDecimals } from '@/engine/math/round';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';
import { twoConstants } from './N17.drawing';

const T = 'N17';

const concepts: Concept[] = [
  { id: 'c1', title: 'A line and what it leaves over', oneLiner: 'Constant, slope and residual: what the line says, and how far each case lies from it.', links: ['c2', 'c3'] },
  { id: 'c2', title: 'Two causes in one equation', oneLiner: 'Each slope holds while the other cause stays the same.', links: ['c1', 'c3', 'c4'] },
  { id: 'c3', title: 'How good is the fit, and what it hides', oneLiner: 'r² shows how close the points lie. It proves no cause and no future.', links: ['c1', 'c4', 'c6'] },
  { id: 'c4', title: 'Forecasts outside the data', oneLiner: 'The equation knows only the values that it has seen.', links: ['c2', 'c3'] },
  { id: 'c5', title: 'What exponential smoothing remembers', oneLiner: 'Each month leaves a fixed share of all that was known before.', links: ['c6'] },
  { id: 'c6', title: 'Which model earns its place?', oneLiner: 'Test on new months, then ask what each kind of error costs.', links: ['c3', 'c5'] },
  { id: 'c7', title: 'Other ways to a forecast', oneLiner: 'Input and output of industries, series that lead, older cases, and people who know.', links: ['c5', 'c6'] },
];

// ---------------------------------------------------------------- worked figures

const at = <X>(xs: readonly X[], i: number) => xs[i] as X;
const add = (xs: readonly number[]) => xs.reduce((a, b) => a + b, 0);
const sg = (n: number) => (n === 0 ? '0' : `${n < 0 ? '−' : '+'} ${Math.abs(n)}`);

/** Vipasha Repairs: age of the machine in years, parts to change, and hours of six repair jobs. */
export const AGE = [2, 4, 5, 7, 8, 10];
export const PARTS = [1, 3, 2, 5, 3, 4];
export const HOURS = [37, 46, 56, 78, 66, 89];
export const SUMS = deviationSums(AGE, PARTS, HOURS);
const fit = fitTwo(AGE, PARTS, HOURS);
const tidy = (n: number) => Math.round(n * 1e9) / 1e9;
export const PLANE = { b0: tidy(fit.b0), b1: tidy(fit.b1), b2: tidy(fit.b2) };
export const FITTED = AGE.map((x, i) => onPlane(PLANE, x, at(PARTS, i)));
export const RESIDUALS = HOURS.map((y, i) => y - at(FITTED, i));
export const SHARE = shareExplained(HOURS, FITTED);
/** Sales that jump from 100 to 140 in month 3. */
export const JUMP = [100, 100, 140, 140, 140, 140, 140, 140];
export const QUICK = smooth(100, JUMP.slice(0, 7), 0.5);
export const SLOW = smooth(100, JUMP.slice(0, 7), 0.2);
export const WEIGHTS = smoothingWeights(0.4, 4);
/** Two models over five days: sales less forecast. */
export const ERRORS_A = [6, -4, 5, 7, -2];
export const ERRORS_B = [-9, -6, 1, -8, -6];
/** Coal and steel: needs for ₹ 1 of output, and final demand in ₹ crore. */
export const NEEDS = [[0.1, 0.3], [0.2, 0.4]] as const;
export const OUTPUTS = twoIndustries(NEEDS, [90, 140]).map(tidy) as [number, number];

const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c2',
    difficulty: 'easy',
    text: 'Vipasha Repairs is asked for a price for a machine that is 6 years old and needs 4 new parts. How many hours does the equation of the example give?',
    hints: ['Constant, then years, then parts.'],
    working: '20 + 5 × 6 + 4 × 4 = 66.',
    explanation: '66 hours. Both values lie within the data, so the forecast has some ground under it.',
    choices: [
      ['46 hours', 'Left out the constant.', 'Each job takes 20 hours before age and parts are counted.', 'key'],
      '66 hours',
      ['64 hours', 'Exchanged years and parts.', '5 hours belong to a year and 4 hours to a part.'],
      ['50 hours', 'Left out the parts.', 'Four parts add 16 hours.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'medium',
    text: 'In the flower shop of the lesson, a missing bunch now costs only ₹ 20, because buyers take another one. A bunch that is left over still costs ₹ 30. Which model is better now?',
    hints: ['A has 18 missing and 6 left over, B has 1 missing and 29 left over.'],
    working: 'A: 18 × ₹ 20 + 6 × ₹ 30 = ₹ 540. B: 1 × ₹ 20 + 29 × ₹ 30 = ₹ 890.',
    explanation: 'Model A, with ₹ 540 against ₹ 890. The forecasts are the same as before. Only the cost of being wrong has changed.',
    choices: [
      ['Model B, as it was better before', 'Kept the old answer for new costs.', 'Model B leaves many bunches over, and these are now the dearer mistake.', 'key'],
      ['Both alike, as the forecasts have not changed', 'Looked at the forecasts and not at the cost.', 'The same errors cost different amounts now.'],
      'Model A, with ₹ 540 against ₹ 890',
      ['Neither, as both models make errors', 'Asked for a model without errors.', 'Every model errs. The firm must choose the cheaper one.'],
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**From one cause to two**',
      'The regression topic of Paper 3 fitted a line y = a + bx by least squares. The **constant** a is the height at x = 0, and the **slope** b is the change of y for one step of x.',
      'A **residual** is what the line leaves over: actual figure − figure of the line. All residuals add up to nil, and the line runs through the point of the two averages. So a = average of y − b × average of x.',
      '',
      'Most results have more than one cause. With two, the equation is',
      '**y = b₀ + b₁x₁ + b₂x₂**',
      '**b₁ is the effect of one more x₁ while x₂ stays the same.** This is the point of the whole method.',
      '',
      'With all figures as deviations from their averages:',
      '- b₁ = (Σx₂² × Σx₁y − Σx₁x₂ × Σx₂y) ÷ (Σx₁² × Σx₂² − (Σx₁x₂)²)',
      '- b₂ = (Σx₁² × Σx₂y − Σx₁x₂ × Σx₁y) ÷ the same figure',
      '- b₀ = average of y − b₁ × average of x₁ − b₂ × average of x₂',
    ].join('\n'),
  },
  {
    type: 'example',
    title: 'Worked example: hours of a repair job',
    md: [
      'Vipasha Repairs wants to know the hours of a job before it names a price. It looks at the age of the machine in years (x₁) and the parts to be changed (x₂).',
      '',
      `**1. Averages.** Age 6 years, parts 3, hours ${add(HOURS) / 6}.`,
      `**2. Sums of the deviations.** Σx₁² = ${SUMS.s11}, Σx₂² = ${SUMS.s22}, Σx₁x₂ = ${SUMS.s12}, Σx₁y = ${SUMS.s1y}, Σx₂y = ${SUMS.s2y}.`,
      `**3. Slopes.** Below: 42 × 10 − 15² = 195. b₁ = (10 × 270 − 15 × 115) ÷ 195 = 975 ÷ 195 = **${PLANE.b1}**. b₂ = (42 × 115 − 15 × 270) ÷ 195 = 780 ÷ 195 = **${PLANE.b2}**.`,
      `**4. Constant.** 62 − 5 × 6 − 4 × 3 = **${PLANE.b0}**.`,
      '',
      '**y = 20 + 5x₁ + 4x₂**: 20 hours for any job, 5 more for each year of age, 4 more for each part.',
      `Age alone would have got a slope of 270 ÷ 42 = ${toDecimals(270 / 42, 2)}. Old machines also need more parts, and age would have been charged for them.`,
      '',
      `**5. Fit.** The squared residuals add up to ${SHARE.left}, the squared distances of the hours from their average to ${SHARE.total.toLocaleString('en-IN')}. **r² = 1 − ${SHARE.left} ÷ ${SHARE.total.toLocaleString('en-IN')} = ${toDecimals(100 * SHARE.share, 1)}%.** The equation explains this share of the variation.`,
      '',
      '**6. Outside the data.** The six machines were 2 to 10 years old. For one of 25 years, the equation gives a figure too, but nothing stands behind it. This is **extrapolation**. Test **each** cause on its own range. And ask whether its value is known in time: next month’s rain may explain next month’s sales, but nobody has it today.',
    ].join('\n'),
    table: {
      caption: 'Six repair jobs',
      head: ['Job', 'Age', 'Parts', 'Hours', 'By the equation', 'Residual'],
      rows: HOURS.map((y, i) => [String(i + 1), String(at(AGE, i)), String(at(PARTS, i)), String(y), String(at(FITTED, i)), sg(at(RESIDUALS, i))]),
    },
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'why',
    md: [
      '**Why does a high r² prove so little?**',
      '- **No cause.** Two things that both grow over the years fit well without any link. A third thing may move both. The arrow may even point the other way.',
      '- **No good forecast.** r² never falls when a cause is added, even a useless one. A model with many causes and few cases learns chance by heart: **over-fitting**. A model that is too simple misses the pattern in old and new cases: **under-fitting**.',
      '- **No safe single slope.** If two causes move closely together (**multicollinearity**), the model cannot tell which one does the work. Its forecasts can still be good.',
      '- **No right shape.** Look at the residuals. Plus, minus, plus along the line means that the true link is bent.',
    ].join('\n'),
  },
  {
    type: 'diagram',
    svg: twoConstants(JUMP, QUICK, SLOW),
    alt: `Sales jump from 100 to 140 units in month 3 and stay there. The forecast with the constant 0.5 reaches ${QUICK.slice(3).map((v) => toDecimals(v, 1)).join(', ')} in months 4 to 8. With the constant 0.2, it reaches only ${SLOW.slice(3).map((v) => toDecimals(v, 1)).join(', ')}.`,
  },
  {
    type: 'steps',
    title: 'What does exponential smoothing remember?',
    steps: [
      { title: 'One step', md: 'New forecast = old forecast + constant × (actual − old forecast). You know this from Paper 9.' },
      { title: 'Many steps', md: `With the constant 0.4, the latest month has a weight of 40%. Each older one has 60% of the next: ${WEIGHTS.weights.map((w) => `${toDecimals(100 * w, 2)}%`).join(', ')}. In general: **constant × (1 − constant)ᵏ** for a month that lies k months further back.` },
      { title: 'The first forecast', md: `After four months, it still has 0.6⁴ = ${toDecimals(100 * WEIGHTS.start, 2)}% of the weight. With a small constant, a poor start is felt for long.` },
      { title: 'Quick or calm', md: 'The picture shows a real jump. A large constant follows quickly, but it also follows every accident. A small one stays calm, but it comes late.' },
      { title: 'A steady rise', md: 'If sales rise by 12 units each month, simple smoothing ends up too low in every month. The gap settles at rise ÷ constant: with 0.4, 12 ÷ 0.4 = **30 units**. It needs a correction for the trend.' },
      { title: 'Choosing the constant', md: 'Try several values on past months and take the one with the smallest errors. Then test it on months that were not used for the choice.' },
    ],
  },
  {
    type: 'example',
    title: 'Worked example: which model for the flowers?',
    md: [
      'A flower shop buys as many bunches as a model forecasts. A missing bunch loses a margin of ₹ 70. A bunch that is left over costs ₹ 30.',
      '',
      `**In units**, A looks better: its errors add up to ${add(ERRORS_A.map(Math.abs))}, those of B to ${add(ERRORS_B.map(Math.abs))}. The squares say the same: ${add(ERRORS_A.map((e) => e * e))} against ${add(ERRORS_B.map((e) => e * e))}.`,
      '**In rupees**, a plus is a missing bunch and a minus one that is left over.',
      '- A: 18 × ₹ 70 + 6 × ₹ 30 = **₹ 1,440**',
      '- B: 1 × ₹ 70 + 29 × ₹ 30 = **₹ 940**',
      '',
      'B is wrong by more, but on the cheaper side. For this shop, B is the better model. Better still would be A with a few bunches added each day.',
      '',
      '**Three measures**',
      '- **Mean absolute error:** all units count alike.',
      '- **Mean squared error:** one large miss counts for more than several small ones.',
      '- **Cost of the errors:** what the firm really loses. Use it if you know the costs.',
      'Compare models on months that **none** of them has seen.',
    ].join('\n'),
    table: {
      caption: 'Sales less forecast, in bunches',
      head: ['Day', 'Model A', 'Model B'],
      rows: ERRORS_A.map((e, i) => [String(i + 1), sg(e), sg(at(ERRORS_B, i))]),
    },
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'text',
    md: [
      '**Other ways to a forecast**',
      `- **Input–output model:** each industry needs goods of the others. The need for one rupee of output is a **technical coefficient**. Say ₹ 1 of coal takes ₹ 0.10 of coal and ₹ 0.20 of steel, and ₹ 1 of steel takes ₹ 0.30 of coal and ₹ 0.40 of steel. Buyers outside want coal for ₹ 90 crore and steel for ₹ 140 crore: C = 0.1C + 0.3S + 90 and S = 0.2C + 0.4S + 140. This gives C = **₹ ${OUTPUTS[0]} crore** and S = **₹ ${OUTPUTS[1]} crore**. The model takes it for granted that the coefficients stay the same at any output.`,
      '- **Indicators** (the barometric method): a **leading** series turns before yours, such as building permits before cement. A **concurrent** one moves at the same time. A **lagging** one comes later and only confirms.',
      '- **Historical analogy:** the course of an older, similar product stands in for missing figures.',
      '- **Executive opinion:** the heads of the firm agree on a figure. It is quick, but one strong voice can decide.',
      '- **Survey** and **Delphi method:** buyers or experts are asked, as you know from Paper 9.',
      '',
      '**Which one?** Look at the data at hand, the time ahead, what an error costs, and what the forecast itself may cost. A cheap screw needs smoothing. A new works needs causes, scenarios and judgement.',
    ].join('\n'),
  },
  {
    type: 'why',
    md: [
      '**Why does a model that fits best often forecast worst?**',
      'Every past figure is made of a pattern and of chance. The pattern comes back, but chance does not.',
      'The more numbers a model may choose, the more of the chance it can copy. In old months, this looks like skill. In new months, the copied chance is just another error. That is why a model must be tested on months that it has not seen.',
    ].join('\n'),
  },
];

// ---------------------------------------------------------------- cards

const card = cardMaker(T);

const cards = [
  card('c1', 'Residual', 'Actual figure less the figure of the line. All residuals of a least-squares line add up to nil.', '46 hours against 52 by the equation: − 6.', 'Taking the actual figure off the fitted one.'),
  card('c1', 'Constant from the averages', 'a = average of y − slope × average of x. The line runs through the point of the averages.', '62 − 5 × 6 − 4 × 3 = 20 with two causes.', 'Forgetting that a negative slope is added back.'),
  card('c2', 'Meaning of a slope with two causes', 'The change of y for one more step of this cause while the other one stays the same.', '5 hours for each year of age, with the same number of parts.', 'Reading it as the effect whatever the other cause does.'),
  card('c2', 'Why does a slope change if a second cause comes in?', 'Alone, a cause also carries the effect of others that move with it.', 'Age alone 6.43, with parts 5.', 'Calling the slope of one cause the true one.'),
  card('c2', 'What stands below in both slopes?', 'Σx₁² × Σx₂² − (Σx₁x₂)², in deviations from the averages.', '42 × 10 − 15² = 195.', 'Leaving out the square of the shared sum.'),
  card('c3', 'Coefficient of determination', 'r² = 1 − squared residuals ÷ squared distances from the average. The share of the variation that the model explains.', '1 − 108 ÷ 1,918 = 94.4%.', 'Reading it as the share of right forecasts.'),
  card('c3', 'Can r² fall when a cause is added?', 'No. Even a useless cause cannot lower it, so a small rise proves nothing.', '0.81 → 0.82 with the cars in the street.', 'Adding causes until r² looks good.'),
  card('c3', 'Over-fitting', 'The model has learnt chance by heart: small errors in old cases, large ones in new cases.', 'Eleven causes for fourteen days.', 'Choosing the model with the best fit to the past.'),
  card('c3', 'Under-fitting', 'The model is too simple and misses the pattern even in the old cases.', 'A flat line for sales with a strong season.', 'Expecting more data to cure it.'),
  card('c3', 'Multicollinearity', 'Two causes move closely together, so their single effects cannot be told apart.', 'Area and number of rooms.', 'Throwing away forecasts that are still good.'),
  card('c3', 'A close fit and a cause', 'A fit never shows a cause. Look for time, a third cause, the other direction and luck.', 'Fire engines and damage.', 'Changing one figure to change the other.'),
  card('c4', 'Extrapolation', 'Using the equation for values outside the data. Each cause has its own range.', 'Machines of 2 to 10 years, and a job on one of 25 years.', 'Testing only one of two causes.'),
  card('c4', 'What must be known before a cause can serve a forecast?', 'Its own value in the future period.', 'Planned advertising is known. Next month’s rain is not.', 'Using a cause that is known only afterwards.'),
  card('c5', 'Weight of an old month in smoothing', 'Constant × (1 − constant)ᵏ for a month k months before the latest one.', '0.4 × 0.6² = 14.4%.', 'Leaving out the first factor.'),
  card('c5', 'Large or small smoothing constant?', 'Large: quick, but nervous. Small: calm, but late.', 'A jump of the level calls for a large one.', 'Taking a large one because it sounds better.'),
  card('c5', 'Gap of simple smoothing behind a steady rise', 'Rise in a period ÷ constant.', '12 ÷ 0.4 = 30 units.', 'Expecting the gap to close by itself.'),
  card('c6', 'Mean squared error', 'Average of the squared errors. Large misses weigh more.', '+ 1, − 4, − 12, − 4, − 5: 202 ÷ 5 = 40.4.', 'Squaring the sum of the errors.'),
  card('c6', 'Test on new cases', 'Fit on one part of the data and compare models on the other part.', '30 months to fit, 6 to test.', 'Comparing models by the months they were made from.'),
  card('c6', 'Forecast errors with unequal costs', 'Multiply missing and left-over units by their own costs. The cheaper model need not have the smaller errors.', '1 missing at ₹ 70 and 29 left over at ₹ 30: ₹ 940.', 'Choosing by units alone.'),
  card('c7', 'Technical coefficient', 'What an industry needs from another for one rupee of its own output.', '₹ 0.30 of coal for ₹ 1 of steel.', 'Reading the table along the wrong side.'),
  card('c7', 'Equation of one industry in an input–output model', 'Output = what all industries take of it + final demand.', 'C = 0.1C + 0.3S + 90.', 'Forgetting that an industry also uses its own goods.'),
  card('c7', 'Leading, concurrent and lagging indicators', 'They turn before, together with or after the series that is forecast.', 'Building permits lead the sales of cement.', 'Using a lagging one as a warning.'),
  card('c7', 'Historical analogy', 'A forecast from the course of an older, similar product or event.', 'A new watch that sells like the first phone.', 'Overlooking what is different this time.'),
];

// ---------------------------------------------------------------- hand-written questions

const written: WrittenQuestion[] = [
  {
    conceptId: 'c2',
    difficulty: 'medium',
    text: 'For a tea stall, cups sold depend on the temperature (x₁) and on the trains that stop (x₂): y = 500 − 10x₁ + 25x₂. Tomorrow will be 4 degrees warmer than today, and 2 more trains will stop. How does the forecast change?',
    hints: ['The constant is the same on both days.'],
    working: '−10 × 4 + 25 × 2 = −40 + 50 = + 10.',
    explanation: 'It goes up by 10 cups. The warmer day takes 40, and the trains bring 50.',
    choices: [
      ['It goes up by 90 cups', 'Took both effects as plus.', 'Each degree lowers sales by 10 cups.', 'key'],
      ['It goes up by 510 cups', 'Added the constant to a change.', 'The 500 cups are in both forecasts, so they cancel out.'],
      'It goes up by 10 cups',
      ['It goes down by 80 cups', 'Exchanged the two causes.', 'The 4 belongs to the degrees and the 2 to the trains.'],
    ],
  },
  {
    conceptId: 'c3',
    difficulty: 'easy',
    text: 'A model of monthly power cost has r² = 0.90. What does this say?',
    hints: ['A share of what?'],
    working: 'r² is the explained share of the variation of the cost around its average.',
    explanation: 'The causes in the model account for 90% of the variation of the cost in these months. The other 10% have other reasons.',
    choices: [
      ['90% of all months were forecast without an error', 'Took the share for a rate of success.', 'Hardly any month is forecast exactly. The share belongs to the variation.', 'key'],
      ['The causes make up 90% of the power bill', 'Took the share for a part of the cost.', 'r² is about how the bill changes, and not about its amount.'],
      ['There is a chance of 90% that the next bill is right', 'Took the share for a chance.', 'r² looks back at the data. It gives no chance for the future.'],
      'The causes explain 90% of the variation of the cost',
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'complex',
    text: 'Sales of a chemist have stood at about 400 packs a day for years and only go up and down by chance. In one week of flu, they were 900. From the next week on, they were back at 400. A clerk had raised the smoothing constant to 0.8 during the flu. What will the forecasts do after it?',
    hints: ['What weight does the week of flu have right after it?'],
    working: 'New forecast = 0.8 × 900 + 0.2 × old forecast. The flu week has a weight of 80%.',
    explanation: 'The first forecast after the flu is far too high, as it takes 80% from a week that will not come back. For sales that only jump by chance, a small constant is right.',
    choices: [
      ['They stay near 400, as 400 is the usual level', 'Expected the method to know the usual level.', 'With 0.8, the method nearly forgets everything except the latest week.', 'key'],
      ['They stay near 900 for good', 'Expected no way back.', 'Each new week of 400 pulls the forecast down again, and quickly with 0.8.'],
      'The first one is far too high, then they fall quickly',
      ['They fall below 400 to make up for the flu', 'Expected a balance.', 'Smoothed forecasts lie between the old forecast and the actual figure. They never go below both.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'complex',
    text: 'A blood bank must forecast the units it needs. A unit that is left over costs ₹ 1,500. A missing unit can cost a life. Model A has a mean error near nil, with misses on both sides of up to 12 units. Model B is on average 8 units too high and never too low by more than 1. Which advice is best?',
    hints: ['Do errors in both directions cost the same?'],
    working: 'A is short in many weeks. B is hardly ever short, and its surplus costs about 8 × ₹ 1,500 = ₹ 12,000 a week.',
    explanation: 'Take B, or A with a fixed reserve on top. Errors in the two directions have very different costs.',
    choices: [
      ['Take A, as its errors cancel out', 'Judged by the average with signs.', 'A surplus of one week does not help a patient in another week.', 'key'],
      'Take B, or add a reserve of about 12 units to A',
      ['Take neither, and order last week’s use again', 'Gave up both models without a reason.', 'Last week’s use can be too low by any amount.'],
      ['Take the average of A and B each week', 'Mixed two models to be on the safe side.', 'The mean could still be short by several units in some weeks.'],
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'medium',
    text: 'In an input–output table, ₹ 1 of cars takes ₹ 0.25 of steel. The final demand for cars goes up by ₹ 400 crore. Cars need no cars as an input, and no other industry buys cars. By how much does the output of steel rise?',
    hints: ['Does the making of steel itself need anything that needs steel?'],
    working: 'Directly: 0.25 × ₹ 400 crore = ₹ 100 crore. More steel needs coal, power and machines, and these need steel again.',
    explanation: 'By more than ₹ 100 crore. The first round is ₹ 100 crore, and the inputs for this steel bring further rounds. If nothing that steel needs took any steel, it would be exactly ₹ 100 crore, but that hardly happens.',
    choices: [
      ['By exactly ₹ 100 crore in any case', 'Stopped after the first round.', 'Making this steel takes goods that themselves need steel.', 'key'],
      ['By ₹ 400 crore, as steel follows cars', 'Took the whole rise for steel.', 'Only a fourth of each rupee is steel.'],
      ['By ₹ 1,600 crore, as 400 ÷ 0.25', 'Divided by the coefficient.', 'The coefficient is the steel in one rupee of cars, so it is multiplied.'],
      'By ₹ 100 crore and usually somewhat more',
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

// ---------------------------------------------------------------- ladder

const ladder = [
  lessonLevel(T, 1, 'Lesson: repairs, a jump and some flowers'),
  cardsLevel(T, 2, 'Cards: fit, memory and errors'),
  questionLevel(T, 3, 'recognition', 'Methods, signs and simple lines', 10, 0.8, {
    templateIds: ['N17.which-method-is-at-work', 'N17.does-it-lead-or-lag', 'N17.left-over-of-one-case', 'N17.true-about-smoothing'],
    handwrittenIds: hwIds(T, 2),
  }),
  questionLevel(T, 4, 'practice', 'One equation at a time', 10, 0.7, {
    templateIds: ['N17.constant-from-the-averages', 'N17.forecast-from-two-causes', 'N17.what-one-coefficient-says', 'N17.output-that-others-need'],
    handwrittenIds: hwIds(T, 1),
  }),
  questionLevel(T, 5, 'guided', 'How good, and how far?', 8, 0.7, {
    templateIds: ['N17.share-that-is-explained', 'N17.which-plan-lies-outside-the-data', 'N17.where-the-line-gives-nothing', 'N17.tf-models'],
  }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Faults, memory and tests', 10, 0.7, {
    templateIds: ['N17.what-is-wrong-with-the-model', 'N17.what-a-good-fit-does-not-prove', 'N17.weight-of-an-old-month', 'N17.mean-of-the-squared-errors', 'N17.which-model-to-keep', 'N17.match-the-terms'],
    handwrittenIds: hwIds(T, 5),
  }),
  questionLevel(T, 7, 'complex', 'Choosing a model and feeding industries', 10, 0.7, {
    templateIds: ['N17.slope-with-a-second-cause', 'N17.two-clerks-two-starts', 'N17.behind-a-steady-rise', 'N17.two-measures-two-models', 'N17.cheapest-model-for-the-stock', 'N17.two-industries-that-feed-each-other', 'N17.three-statements-on-models'],
    handwrittenIds: hwIds(T, 3, 4),
  }),
  questionLevel(T, 8, 'complex', 'Harder questions of all kinds', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'] }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 240 }),
];

const glossary = [
  { term: 'Residual', definition: 'The actual figure less the figure that the fitted line or equation gives.' },
  { term: 'Multiple regression', definition: 'A regression that explains one result by two or more causes.' },
  { term: 'Coefficient of determination', definition: 'The share of the variation that a regression explains. Written r².' },
  { term: 'Over-fitting', definition: 'The fault of a model that has learnt the chance of its old cases by heart.' },
  { term: 'Under-fitting', definition: 'The fault of a model that is too simple for the pattern in its data.' },
  { term: 'Multicollinearity', definition: 'Two or more causes in a model that move closely together.' },
  { term: 'Extrapolation', definition: 'The use of a model for values outside the data from which it was made.' },
  { term: 'Smoothing constant', definition: 'The weight that exponential smoothing gives to the latest figure. Often written α.' },
  { term: 'Mean squared error', definition: 'The average of the squared forecast errors. Short: MSE.' },
  { term: 'Input–output model', definition: 'A table of what each industry needs from the others, used to work out the output of all of them.' },
  { term: 'Technical coefficient', definition: 'The input that an industry needs from another for one rupee of its output.' },
  { term: 'Leading indicator', definition: 'A series that turns some time before the one that is to be forecast.' },
  { term: 'Historical analogy', definition: 'A forecast from the course of an older, similar product or event.' },
  { term: 'Executive opinion', definition: 'A forecast on which the heads of a firm agree from their experience.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P16',
    unitId: 'P16-M14',
    unitTitle: 'Business forecasting: time series and regression',
    title: 'Regression and other forecasting models',
    summary:
      'A line and its residuals; two causes in one equation; what a good fit shows and what it hides; forecasts outside the data; what exponential smoothing remembers; models compared on new months and by the cost of their errors; and input–output models, indicators and judgement.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
