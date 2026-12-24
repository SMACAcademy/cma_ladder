/**
 * T02 Demand forecasting: the topic pack. Foundation taught the simple survey methods, a three-year average and a line
 * over an odd number of years. Here: Delphi, weights and smoothing, an even number of years, seasonal relatives, and
 * how to judge a method by its errors.
 */
import { toDecimals } from '@/engine/math/round';
import { fitLine, forecastErrors, movingAverage, onLine, seasonalRelatives, smooth, weightedAverage } from '@/engine/operations/forecast';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';
import { lineChart } from './T02.drawing';

const T = 'T02';

const concepts: Concept[] = [
  { id: 'c1', title: 'What a forecast feeds, and how far', oneLiner: 'Every plan of supply starts from expected demand, over days, a year or many years.', links: ['c2', 'c3'] },
  { id: 'c2', title: 'Forecasts from people’s judgement', oneLiner: 'Ask experts in rounds, the sales staff by area, or the buyers themselves.', links: ['c1', 'c7'] },
  { id: 'c3', title: 'Moving and weighted averages', oneLiner: 'Average the latest periods, alike or with more weight on the newest.', links: ['c4', 'c7'] },
  { id: 'c4', title: 'Exponential smoothing', oneLiner: 'Correct the old forecast by a fixed share of its error.', links: ['c3', 'c7'] },
  { id: 'c5', title: 'Lines: trend and cause', oneLiner: 'Fit Y = a + bX to time, or to something that drives demand.', links: ['c6', 'c3'] },
  { id: 'c6', title: 'Parts of a series, and seasons', oneLiner: 'Trend, season, cycle and chance. A seasonal relative puts the season in or takes it out.', links: ['c5'] },
  { id: 'c7', title: 'How wrong was the forecast?', oneLiner: 'Average the errors without their signs for size, and with their signs for bias.', links: ['c3', 'c4'] },
];

// ---------------------------------------------------------------- worked figures

/** Monthly sales of a maker of school bags, January to June. */
export const BAGS = [520, 500, 560, 600, 580, 620];
export const JULY = {
  simple: movingAverage(BAGS, 3),
  weighted: weightedAverage(BAGS.slice(-3), [0.2, 0.3, 0.5]),
  smoothed: smooth(560, BAGS.slice(-1), 0.3)[1] as number,
};
/** The three-month average against the latest month, for April to June. */
export const TRIAL = {
  three: forecastErrors(BAGS.slice(3), [3, 4, 5].map((i) => movingAverage(BAGS.slice(0, i), 3))),
  last: forecastErrors(BAGS.slice(3), BAGS.slice(2, 5)),
};

/** Quarterly sales of a maker of blankets, 2023 to 2025. */
export const BLANKETS = [[152, 228, 212, 168], [158, 242, 218, 182], [170, 250, 230, 190]];
export const TOTALS = BLANKETS.map((y) => y.reduce((a, b) => a + b, 0));
export const LINE = fitLine([-1, 0, 1], TOTALS);
export const YEAR = onLine(LINE, 2);
export const RELATIVES = seasonalRelatives(BLANKETS).map((r) => Math.round(r * 1000) / 1000);
export const NEXT = RELATIVES.map((r) => Math.round((YEAR / 4) * r * 1000) / 1000);

const level = (t: number) => 200 + 2.5 * (t - 6.5);
const picture = lineChart({
  x: { from: 0.5, to: 16.5, ticks: [[2.5, '2023'], [6.5, '2024'], [10.5, '2025'], [14.5, '2026']], title: 'Quarters' },
  y: { from: 100, to: 300, ticks: [[100, '100'], [150, '150'], [200, '200'], [250, '250'], [300, '300']], title: 'Blankets sold (hundred)' },
  curves: [
    { points: BLANKETS.flat().map((v, i) => [i + 1, v] as const), thick: true, name: { text: 'Sales', at: [5.2, 262] } },
    { points: [[1, level(1)], [16, level(16)]], name: { text: 'Trend', at: [7.6, 218] } },
    { points: [[12, 190], ...NEXT.map((v, i) => [13 + i, v] as const)], dashed: true, name: { text: 'Forecast', at: [13, 276], anchor: 'start' } },
  ],
});

const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c4',
    difficulty: 'medium',
    text: 'The bag maker of the lesson sells 540 bags in July. The smoothed forecast for July was 578, with a constant of 0.3. What is the forecast for August?',
    conventions: ['Figures in the options are rounded to one decimal place.'],
    hints: ['Was the July forecast too high or too low, and by how much?'],
    working: 'Error: 540 − 578 = −38. Correction: 0.3 × −38 = −11.4. New forecast: 578 − 11.4 = 566.6.',
    explanation: '566.6 bags. July was weaker than expected, so the forecast goes down, but only by three tenths of the error.',
    choices: [
      ['551.4', 'Gave the constant to the old forecast.', '0.3 is the weight of the actual sales, and 0.7 stays with the old forecast.', 'key'],
      '566.6',
      ['589.4', 'Moved the forecast in the wrong direction.', 'Sales were below the forecast, so the next forecast must be lower.'],
      ['559.0', 'Took the average of forecast and sales.', 'That is right only for a constant of 0.5.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'medium',
    text: 'In the first quarter of 2026, the blanket maker of the lesson sells 184 hundred blankets, after 190 in the last quarter of 2025. The relatives are 0.80 for the first and 0.90 for the last quarter. Is business getting better or worse?',
    conventions: ['Figures without the season are rounded to whole hundreds.'],
    hints: ['Take the season out of both figures.'],
    working: '190 ÷ 0.90 = 211. 184 ÷ 0.80 = 230.',
    explanation: 'Better. Without the season, sales rose from about 211 to 230. The first quarter is always weak, and this one was good for a first quarter.',
    choices: [
      ['Worse: sales fell from 190 to 184', 'Compared figures that still hold the season.', 'A first quarter always sells less than a last quarter.', 'key'],
      ['Worse: without the season, sales fell from 171 to 147', 'Multiplied by the relatives.', 'The season is already in the figures. It must be divided out.'],
      ['Neither: different quarters cannot be compared', 'Gave up too soon.', 'Once the season is out, they can.'],
      'Better: without the season, sales rose from 211 to 230',
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const Q = ['Q1', 'Q2', 'Q3', 'Q4'];
const f = (n: number) => String(n);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**Everything starts with a guess about demand**',
      'A baker decides tonight how much dough to make for tomorrow. Too little, and customers go away. Too much, and bread is thrown out. Capacity, stock, staff, money and the choice of a site all rest on the same question: how much will be wanted?',
      '',
      '**How far ahead?**',
      '- **Short range,** days to a few weeks or months: overtime, loads of machines, transport, stock, sales quotas.',
      '- **Medium range,** some months to a year or so: budgets, seasonal staff, repairs, dividends.',
      '- **Long range,** several years: new plants, research, training, funds.',
      'The further ahead, the less certain. A forecast for a whole group is safer than one for a single item.',
      '',
      '**Asking people (qualitative methods)**',
      '- **Delphi method.** A coordinator asks experts for their estimates and reasons. They do not learn who said what. They see a summary, think again, and answer again, until the views are close. No loud voice can lead the group, but it takes time.',
      '- **Sales force composite.** All salespeople or area heads estimate their own areas, and the head office adds up. They know the market, but a low estimate makes an easy target.',
      '- **Consumer survey or panel.** The buyers say what they plan to buy. It works best with few buyers who plan ahead.',
      'Use them for new products, or when the past is a poor guide. Otherwise, start from figures.',
    ].join('\n'),
  },
  {
    type: 'steps',
    title: 'From past months to the next one',
    steps: [
      { title: 'The facts', md: `A firm sold ${BAGS.slice(0, 5).join(', ')} and ${BAGS[5]} school bags in January to June. What will July bring?` },
      { title: 'Simple moving average, three months', md: `(600 + 580 + 620) ÷ 3 = **${JULY.simple}**. Each new month pushes the oldest one out. More months make it smoother, and slower to follow a change. In Foundation, a moving average was set against the middle of its months, to show the trend. Here the same average is carried forward, as the forecast of the next month.` },
      { title: 'Weighted moving average', md: `With weights 0.5 for June, 0.3 for May and 0.2 for April: 310 + 174 + 120 = **${JULY.weighted}**. Weights that add to 1 need no division.` },
      { title: 'Exponential smoothing', md: `New forecast = old forecast + α × (actual − old forecast). The constant α (alpha) lies between 0 and 1. If June had been forecast at 560 and α is 0.3: 560 + 0.3 × (620 − 560) = **${JULY.smoothed}**. All older months live on in the old forecast. A high α follows fast, a low one stays calm.` },
      { title: 'Which one is better? Look at the errors', md: `Try each method on months you already know. For April to June, the three-month average was off by ${TRIAL.three.errors.map((e) => Math.round(Math.abs(e) * 10) / 10).join(', ')}, on average ${Math.round(TRIAL.three.mad * 10) / 10}. “Same as last month” was off by 40, 20 and 40, on average ${Math.round(TRIAL.last.mad * 10) / 10}. This average size is the **mean absolute deviation (MAD)**. The smaller one fits better.` },
      { title: 'Look at the signs too', md: 'The plain average of the errors is the **bias**. If nearly all errors have the same sign, the method misses something. A simple average, for example, always lags behind a rising trend.' },
    ],
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'text',
    md: [
      '**What moves demand**',
      'Past figures over time are a **time series**. Four things move it:',
      '- the **trend**, a rise or fall over many years,',
      '- the **season**, a pattern that comes back each year (or each week or day),',
      '- the **cycle**, waves of several years that follow the economy,',
      '- and **irregular** events such as a flood or a strike.',
      '',
      'The parts can be added up (Y = T + S + C + I) or multiplied (Y = T × S × C × I). Firms mostly multiply. The season is then a factor, the **seasonal relative**: 1.20 means 20% more than an average season.',
      '- To put the season **in**, multiply by the relative.',
      '- To take it **out**, divide by it.',
      '',
      '**The trend line.** Y = a + bX by least squares. Count X from the middle, so that ΣX = 0. Then a = ΣY ÷ n and b = ΣXY ÷ ΣX². With an **odd** number of years, X is … −1, 0, 1 …. With an **even** number, the middle lies between two years, and X is counted in half-years: … −3, −1, 1, 3 …. A year is then **two** steps.',
    ].join('\n'),
  },
  {
    type: 'example',
    title: 'Worked example: trend and seasons together',
    md: [
      'A maker of blankets wants a forecast for each quarter of 2026.',
      '',
      `**1. Trend of the yearly totals.** X = −1, 0, 1. a = ${TOTALS.join(' + ')}, divided by 3 = ${LINE.a}. b = (${TOTALS[2]} − ${TOTALS[0]}) ÷ 2 = ${LINE.b}. For 2026, X = 2: ${LINE.a} + 2 × ${LINE.b} = **${YEAR}** hundred.`,
      `**2. Seasonal relatives by simple averages.** Averages of the quarters: 160, 240, 220 and 180. Average of all twelve quarters: 200. Relatives: **${RELATIVES.map((x) => toDecimals(x, 2)).join(', ')}**. They add to 4.`,
      `**3. Put them together.** An average quarter of 2026 has ${YEAR} ÷ 4 = ${YEAR / 4}. The quarters: ${NEXT.join(', ')} hundred. They add to ${YEAR}.`,
      '',
      'With a strong trend, simple averages favour the later quarters a little. **Centred moving averages** avoid this: each quarter is compared with the average of the four quarters around it. As four is even, that average falls between two quarters, so the mean of two neighbouring averages is taken.',
    ].join('\n'),
    table: { caption: 'Blankets sold (hundred)', head: ['Year', ...Q, 'Total'], rows: BLANKETS.map((y, i) => [String(2023 + i), ...y.map(f), String(TOTALS[i])]) },
  },
  {
    type: 'diagram',
    svg: picture,
    alt: `Sales of blankets over the twelve quarters of 2023 to 2025 as a zigzag line around a slowly rising straight trend line. Each first quarter is lowest, each second quarter highest. A dashed line carries the pattern on through 2026: ${NEXT.join(', ')} hundred.`,
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'why',
    md: [
      '**Why divide by a relative and not take off a fixed number?**',
      'When a firm sells 1,000 fans a month, its summer peak may be 500 above the average. When it has grown to 10,000 a month, the peak will hardly be 500 again, but more like 5,000. The season grows with the business. A factor grows with it, and a fixed number does not. Only where the swing stays the same size, year after year, is the additive model the better one.',
    ].join('\n'),
  },
  {
    type: 'text',
    md: [
      '**Demand and its cause**',
      'Time is not a cause. If you know what drives demand, fit the line to that. This is **causal analysis** or **regression**: phones booked against sales staff at a fair, scooters against people in a town.',
      '',
      'When ΣX is not nil, use the full formulas: b = (nΣXY − ΣX·ΣY) ÷ (nΣX² − (ΣX)²) and a = (ΣY − bΣX) ÷ n.',
      '',
      '**Before you trust a line**',
      '- It holds for the range it was drawn from. Far outside it, nobody knows.',
      '- It assumes that the causes of the past go on. A new rival or a new law is not in the data.',
      '- Two things may move together by chance.',
      '- Compare each forecast with what happened, and change the method when the errors grow or lean to one side.',
      '',
      'So the best practice is a figure **and** a look at it by people who know the market.',
    ].join('\n'),
  },
];

// ---------------------------------------------------------------- cards

const card = cardMaker(T);
const cards = [
  card('c1', 'What does a demand forecast feed?', 'Plans of capacity, stock, staff, buying, transport and money. Supply can be matched only to demand that somebody has estimated.', 'Dough for tomorrow, a factory for 2035.', 'Taking the forecast for a sales target.'),
  card('c1', 'Short-, medium- and long-range forecasts', 'Short: days to a few weeks or months, for loads, overtime and stock. Medium: some months to a year or so, for budgets and seasonal staff. Long: several years, for plants and research.', 'Overtime next week; next year’s budget; a second works.', 'Choosing the range by the product and not by the decision.'),
  card('c1', 'Which forecast is safer: group or single item, near or far?', 'The group, as errors of the items partly cancel out. The near future, as less can change until then.', 'All ice cream together: 3% off. One flavour: 25% off.', 'Passing the accuracy of a total on to its parts.'),
  card('c2', 'Delphi method', 'Experts answer a coordinator in several rounds. They see a summary with reasons, but no names, and may change their views.', 'Need for a new treatment in ten years.', 'Letting the experts meet and argue.'),
  card('c2', 'Sales force composite', 'All salespeople or area heads estimate the sales of their own areas. The estimates are added up.', 'Nine area managers of a pump maker.', 'Setting targets from the estimates, which invites low ones.'),
  card('c2', 'Consumer survey', 'Buyers are asked what they plan to buy. It suits few buyers who plan ahead.', 'Sixty hotels and their need for mattresses.', 'Treating a stated plan as an order.'),
  card('c3', 'Simple moving average', 'Sum of the latest n periods ÷ n. Each new period pushes the oldest one out.', '(600 + 580 + 620) ÷ 3 = 600.', 'Averaging all periods in the table.'),
  card('c3', 'More or fewer periods in a moving average?', 'More periods: smoother, but slower to follow a change. Fewer periods: quicker, but thrown about by chance.', 'Twelve months for steady goods, three for lively ones.', 'Taking the longest average for the best.'),
  card('c3', 'Weighted moving average', 'Each period × its weight, added up. If the weights do not add to 1, divide by their sum. The latest period usually weighs most.', '0.5 × 620 + 0.3 × 580 + 0.2 × 600 = 604.', 'Giving the largest weight to the oldest period.'),
  card('c4', 'Exponential smoothing: the formula', 'New forecast = old forecast + α × (actual − old forecast). The same as α × actual + (1 − α) × old forecast.', '560 + 0.3 × (620 − 560) = 578.', 'Starting from the actual figure.'),
  card('c4', 'High or low smoothing constant?', 'High: follows a real change fast, but chance as well. Low: calm, but slow to follow.', 'α = 1 repeats the last actual figure.', 'Expecting a method that is both calm and quick.'),
  card('c5', 'Trend line over an even number of years', 'The middle lies between two years. Count X in half-years: … −3, −1, 1, 3 …. One year is two steps.', 'Six years: X runs from −5 to 5, and the next year has X = 7.', 'Adding 1 to X for the next year.'),
  card('c5', 'Trend line and causal line', 'Trend: Y against time. Causal: Y against something that drives demand. Both are fitted by least squares.', 'Scooters against years, or against population.', 'Using ΣXY ÷ ΣX² when ΣX is not nil.'),
  card('c6', 'Four parts of a time series', 'Trend, seasonal, cyclical and irregular movement. They are added up or multiplied.', 'Growth, Diwali, a slump, a flood.', 'Calling a wave of several years a season.'),
  card('c6', 'Seasonal relative', 'Average of the season ÷ average of all seasons. Multiply to put the season in, divide to take it out.', 'Average quarter 200, second quarter 240: relative 1.20.', 'Comparing the quarter with the whole year.'),
  card('c6', 'Centred moving average', 'With four quarters, an average falls between two of them. The mean of two neighbouring averages stands on a quarter.', 'Averages of 119.75 and 121.25: centred 120.5.', 'Setting a four-quarter average against its last quarter.'),
  card('c7', 'Mean absolute deviation', 'Average size of the errors, without their signs. The method with the smaller figure fits better.', 'Errors +5, −10 and +9: MAD 8.', 'Letting plus and minus cancel out.'),
  card('c7', 'Bias of a forecast', 'Average of the errors with their signs. If it is far from nil, forecasts are too high or too low as a rule.', 'Eight months, each above the forecast.', 'Hoping that such errors will cancel out later.'),
];

// ---------------------------------------------------------------- hand-written questions

const written: WrittenQuestion[] = [
  {
    conceptId: 'c2',
    difficulty: 'medium',
    text: 'A coordinator runs a Delphi study. After the first round, 9 of 12 experts expect about 40,000 sets a year. One expert expects 150,000 and gives a detailed reason. What should the coordinator do?',
    hints: ['What do the experts see between the rounds?'],
    working: 'The experts get a summary of the figures and of the reasons, without names, and answer again.',
    explanation: 'Send the reason to all without a name and ask again. The odd view may rest on something that the others do not know.',
    choices: [
      ['Drop the odd figure and report 40,000', 'Took the majority for the truth.', 'The rounds exist so that a good reason can move the others.', 'key'],
      ['Ask the expert to convince the others in a meeting', 'Gave up the hidden names.', 'Then the better speaker would win, and not the better reason.'],
      'Pass the reason on without a name, and ask all of them again',
      ['Take the average of the twelve figures as the result', 'Stopped after one round.', 'One round without feedback is a plain survey.'],
    ],
  },
  {
    conceptId: 'c3',
    difficulty: 'easy',
    text: 'For each of the last ten months, sales have grown by 20 units. The firm forecasts by a four-month simple moving average. By how many units will the forecast of the next month be too low?',
    conventions: ['Sales go on growing by 20 units a month.'],
    hints: ['Take the last four months as 100, 120, 140 and 160.'],
    working: 'Average of 100, 120, 140 and 160: 130. The next month brings 180. 180 − 130 = 50.',
    explanation: '50 units. The average stands in the middle of the four months, two and a half months before the month that is forecast: 2.5 × 20 = 50.',
    choices: [
      ['20', 'Took the lag as one month.', 'The average lies two and a half months back, not one.', 'key'],
      ['80', 'Took the lag as four months.', 'The oldest month is four months back. The average is nearer.'],
      '50',
      ['0, as the average follows the growth', 'Thought that an average follows a trend.', 'It holds past months only, and all of them were lower.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'medium',
    text: 'A trend line was fitted to the years 2020 to 2025, with X counted in half-years from the middle. It reads Y = 240 + 6X (thousand units). By how much do sales grow in a year, and what is the forecast for 2027?',
    hints: ['What is X for 2025?', 'How many steps are two years?'],
    working: '2025 has X = 5, 2026 has 7 and 2027 has 9. 240 + 6 × 9 = 294. A year is two steps: 2 × 6 = 12.',
    explanation: 'Growth is 12 thousand a year, and the forecast is 294 thousand. The slope of 6 belongs to half a year.',
    choices: [
      ['6 thousand a year, and 294 thousand', 'Took the slope for the growth of a year.', 'X moves by 2 from year to year, so growth is twice the slope.', 'key'],
      '12 thousand a year, and 294 thousand',
      ['12 thousand a year, and 282 thousand', 'Counted X as 7, which is 2026.', 'X is 5 for 2025, 7 for 2026 and 9 for 2027.'],
      ['6 thousand a year, and 282 thousand', 'Took the slope for a year, and X for 2026.', 'Growth is 12 thousand a year, and 2027 has X = 9.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'complex',
    text: 'A trainee works out four seasonal relatives by comparing each quarter with a centred moving average. They come to 0.76, 1.14, 1.33 and 0.77. How must they be adjusted before use?',
    conventions: ['Relatives are rounded to two decimal places.'],
    hints: ['What should the four relatives add up to?'],
    working: 'Sum: 0.76 + 1.14 + 1.33 + 0.77 = 4.00. The average is 1.',
    explanation: 'Not at all. They add to 4, so the average quarter stands at 1. If they had added to 4.10, each would have been multiplied by 4 ÷ 4.10.',
    choices: [
      ['Each must be divided by 4, so that they add to 1', 'Took relatives for shares of the year.', 'A relative compares a quarter with an average quarter, so the four add to 4.', 'key'],
      ['Each must be multiplied by 4 ÷ 4.10', 'Added them up wrongly.', 'The sum is 4.00, so the factor is 1.'],
      ['Q3 must be cut to 1.00, as no quarter can exceed the average', 'Misread a relative above 1.', 'Strong quarters lie above the average, and weak ones below.'],
      'Not at all, as they already add to 4',
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'complex',
    text: 'Over five months, the errors (actual less forecast) of method P are +12, +9, +11, +10 and +8. Those of method R are +14, −13, +12, −15 and +2. The planner can add a fixed correction to one method. What is the best choice?',
    hints: ['What would be left of the errors of P after a correction of 10?'],
    working: 'P: average +10. After adding 10 to each forecast, the errors are +2, −1, +1, 0 and −2, on average 1.2. R: average size 11.2, bias 0.',
    explanation: 'P with 10 added to each forecast. Its errors were nearly the same each time. A bias can be corrected, but the scatter of R cannot.',
    choices: [
      'P, with 10 units added to each forecast',
      ['R, as its errors add up to nil', 'Judged by the sum of the errors.', 'R is off by about 11 units each month, now up and now down. No fixed correction helps.', 'key'],
      ['P, with 10 units taken off each forecast', 'Corrected in the wrong direction.', 'Actual sales were above the forecasts, so these must go up.'],
      ['Either, as both are off by about 10 units a month', 'Looked at the size only.', 'The errors of P have one direction and can be removed.'],
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

// ---------------------------------------------------------------- ladder

const ladder = [
  lessonLevel(T, 1, 'Lesson: from judgement to seasons'),
  cardsLevel(T, 2, 'Cards: methods, formulas and errors'),
  questionLevel(T, 3, 'recognition', 'Methods and movements', 10, 0.8, {
    templateIds: ['T02.decision-for-a-range', 'T02.name-the-method', 'T02.name-the-movement', 'T02.terms-and-meanings', 'T02.true-purpose'],
  }),
  questionLevel(T, 4, 'practice', 'Averages and smoothing', 10, 0.7, {
    templateIds: ['T02.moving-average', 'T02.weighted-moving-average', 'T02.smoothing-one-step', 'T02.quarter-from-the-year'],
    handwrittenIds: hwIds(T, 2),
  }),
  questionLevel(T, 5, 'guided', 'Two steps at a time', 8, 0.7, {
    templateIds: ['T02.smoothing-two-steps', 'T02.sales-behind-an-average', 'T02.constant-behind-a-forecast', 'T02.mean-absolute-deviation'],
  }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Lines, seasons and judgement', 10, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['medium'], handwrittenIds: hwIds(T, 1, 3) }),
  questionLevel(T, 7, 'complex', 'Trend with season, and which method', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 4, 5) }),
  questionLevel(T, 8, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 9, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 180 }),
];

const glossary = [
  { term: 'Demand forecast', definition: 'An estimate of how much will be wanted in a coming period, made as a basis for plans.' },
  { term: 'Delphi method', definition: 'Forecasting by experts who answer in several rounds without knowing who said what.' },
  { term: 'Sales force composite', definition: 'The sum of the estimates that sales staff make for their own areas.' },
  { term: 'Time series', definition: 'Figures of one quantity for periods that follow each other.' },
  { term: 'Trend', definition: 'The rise or fall of a time series over many years.' },
  { term: 'Moving average', definition: 'The average of the latest few periods, worked out anew each time a period is added.' },
  { term: 'Weighted moving average', definition: 'A moving average in which some periods, mostly the latest, count more than others.' },
  { term: 'Exponential smoothing', definition: 'A method that corrects the last forecast by a fixed share of its error.' },
  { term: 'Smoothing constant (α)', definition: 'The share of the last error, between 0 and 1, that goes into the new forecast.' },
  { term: 'Seasonal relative', definition: 'The demand of a season divided by the demand of an average season; also called a seasonal index.' },
  { term: 'Centred moving average', definition: 'The mean of two neighbouring averages of an even number of periods, so that it belongs to one period.' },
  { term: 'Mean absolute deviation (MAD)', definition: 'The average size of forecast errors, without their signs.' },
  { term: 'Bias', definition: 'The average of forecast errors with their signs; it shows a lean to one side.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P09',
    unitId: 'P09-M2',
    unitTitle: 'Operations planning',
    title: 'Demand forecasting',
    summary:
      'Estimating demand by the judgement of experts, sales staff and buyers, by moving and weighted averages, exponential smoothing and least-squares lines, adding the season with seasonal relatives, and choosing a method by the size and the lean of its errors.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
