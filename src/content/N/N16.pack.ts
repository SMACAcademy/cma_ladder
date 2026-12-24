/**
 * N16 Business forecasting and time series: the topic pack. The averages, coded years and simple indices of T02, Q29 and
 * E24 are recalled in a line. New here: centring, amounts and indices that are levelled, four methods for the season,
 * changes of origin and unit, curves, and what is left when the season is out.
 */
import { centredAverages, fitLine, onLine } from '@/engine/operations/forecast';
import { halfAverages, linkChain, levelToNil } from '@/engine/operations/timeSeries';
import { toDecimals } from '@/engine/math/round';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';
import { trendAndSeason } from './N16.drawing';

const T = 'N16';

const concepts: Concept[] = [
  { id: 'c1', title: 'What a forecast is, and what it is not', oneLiner: 'Four kinds, six steps, and one weak point: the causes of the past must go on.', links: ['c2', 'c7'] },
  { id: 'c2', title: 'Four parts, added or multiplied', oneLiner: 'Trend, season, cycle and chance. Add a season that stays, multiply one that grows.', links: ['c1', 'c5', 'c6'] },
  { id: 'c3', title: 'The trend by averages', oneLiner: 'Two half averages give a quick line. Centred moving averages follow every bend.', links: ['c4', 'c5'] },
  { id: 'c4', title: 'The trend by an equation', oneLiner: 'Code the time, fit the line, and take care when the origin or the unit changes.', links: ['c3', 'c6'] },
  { id: 'c5', title: 'Four ways to the seasonal figures', oneLiner: 'Simple averages, moving averages, ratio to trend, link relatives. Then level them.', links: ['c2', 'c3', 'c6'] },
  { id: 'c6', title: 'Season out, season in', oneLiner: 'Take it out to see what really changed. Put it in to forecast a single quarter.', links: ['c5', 'c7'] },
  { id: 'c7', title: 'How wrong was the forecast?', oneLiner: 'Size without sign, in units or per cent. Then a reserve that fits it.', links: ['c1', 'c6'] },
];

// ---------------------------------------------------------------- worked figures

const NAMES = ['Apr – Jun', 'Jul – Sep', 'Oct – Dec', 'Jan – Mar'];
const YEARS = ['2023-24', '2024-25', '2025-26'];
const at = <X>(xs: readonly X[], i: number) => xs[i] as X;
const add = (xs: readonly number[]) => xs.reduce((a, b) => a + b, 0);
const sg = (n: number) => `${n < 0 ? '−' : '+'} ${Math.abs(n)}`;

/** Marutam Fans: ceiling fans sold in twelve quarters. */
export const FANS = [226, 190, 156, 236, 234, 206, 164, 260, 258, 206, 188, 284];
/** Centred averages of the third to the tenth quarter. */
export const CENTRED = centredAverages(FANS, 4).filter((x): x is number => x !== null);
export const DIFFERENCES = CENTRED.map((t, i) => at(FANS, i + 2) - t);
/** Average difference of each quarter of the year: every quarter has two of them. */
export const MEANS = [0, 1, 2, 3].map((q) => add(DIFFERENCES.filter((_, i) => (i + 2) % 4 === q)) / 2);
export const AMOUNTS = levelToNil(MEANS);
export const RISE = (at(CENTRED, 7) - at(CENTRED, 0)) / 7;
export const NEXT = [0, 1, 2, 3].map((q) => at(CENTRED, 7) + (3 + q) * RISE + at(AMOUNTS, q));
/** Yearly output in thousand units, coded in half-years. */
export const OUTPUT = [41, 42, 48, 54, 55, 60];
export const CODES = [-5, -3, -1, 1, 3, 5];
export const LINE = fitLine(CODES, OUTPUT);
export const HALVES = halfAverages(OUTPUT);
/** Average link relatives of the four quarters. */
export const LINKS = [90, 80, 75, 200];
export const CHAIN = linkChain(LINKS);

const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c5',
    difficulty: 'easy',
    text: 'The average differences of Marutam Fans add up to −4. What would happen to the forecast of a whole year if they were not corrected?',
    hints: ['A season moves sales within the year. May it change the total?'],
    working: 'Each quarter would be 1 fan too low, and the four quarters together 4 fans.',
    explanation: 'The year would be forecast 4 fans too low. A season only moves sales from one quarter to another, so its four amounts must add up to nil.',
    choices: [
      ['Nothing, as the quarters still lie in the right order', 'Looked at the order only.', 'The order is right, but each quarter carries 1 fan too few.', 'key'],
      ['Each quarter would be 4 fans too low', 'Put the whole sum on each quarter.', 'The 4 fans belong to the four quarters together, 1 to each.'],
      'The year would be 4 fans too low',
      ['The trend would fall by 4 fans in each quarter', 'Mixed up season and trend.', 'The trend comes from the averages. It does not change.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'medium',
    text: 'Marutam Fans sold 188 fans from October to December 2025 and 284 from January to March 2026. The owner is proud of a jump of 96 fans. How large is the rise without the season?',
    hints: ['The seasonal amounts are −50 and +35.'],
    working: '188 + 50 = 238 and 284 − 35 = 249. Rise: 11 fans.',
    explanation: '11 fans. 85 of the 96 fans come every year between these two quarters.',
    choices: [
      ['96 fans', 'Compared the sales as they stand.', 'The two quarters have different seasons: −50 and +35.', 'key'],
      ['181 fans', 'Used the seasonal amounts the wrong way round.', 'A weak quarter gets its 50 back, and a strong one gives its 35 away.'],
      ['4 fans, the usual rise of the trend', 'Gave the trend for the real change.', 'Without the season, chance is still in the figures. The change was larger than usual.'],
      '11 fans',
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**What kind of forecast is needed?**',
      '- **General business forecast:** the climate for all firms, such as prices, laws and politics.',
      '- **Demand and sales forecast:** what the market will want, and what the firm can sell of it.',
      '- **Accounting forecast:** the costs of the future, such as material, power and wages.',
      '- **Capital forecast:** the money that will be at hand from cash, credit, customers and investors.',
      '',
      '**The work:** state the decision, collect the data and check them, choose a method, work out the figure, look at it with judgement, and compare it later with what happened.',
      'Every forecast rests on one belief: **the causes of the past go on**. A new law, a strike or a new rival is not in old figures.',
      '',
      '**Four parts of a time series**',
      'Trend, season, cycle and chance are known from the time series topic of Paper 3. The season comes back **within a year**, the cycle takes several years.',
      '- **Additive:** sales = T + S + C + I. The season is an amount and stays the same: July always sells 50 more.',
      '- **Multiplicative:** sales = T × S × C × I. The season is a share: July always sells 20% more. This suits most growing firms.',
    ].join('\n'),
  },
  {
    type: 'example',
    title: 'Worked example: ceiling fans, quarter by quarter',
    md: [
      'Marutam Fans has sold about the same number of extra fans in each hot season. So the parts are added.',
      '',
      '**1. Average four quarters.** 226 + 190 + 156 + 236 = 808 lies between the second and the third quarter. The next sum is 190 + 156 + 236 + 234 = 816.',
      `**2. Centre.** An even number of periods has no middle one. So two neighbours are put together: (808 + 816) ÷ 8 = **${at(CENTRED, 0)}** belongs to the third quarter. The first two and the last two quarters stay empty.`,
      `**3. Difference.** Sales − trend: 156 − ${at(CENTRED, 0)} = ${sg(at(DIFFERENCES, 0))}.`,
      `**4. Average each quarter.** April to June: (${sg(at(DIFFERENCES, 2))} ${sg(at(DIFFERENCES, 6))}) ÷ 2 = ${sg(at(MEANS, 0))}. The four averages are ${MEANS.map(sg).join(', ')}. They add up to ${sg(add(MEANS))}.`,
      `**5. Level.** The sum must be nil, so each quarter gets 1 more: **${AMOUNTS.map(sg).join(', ')}**.`,
      `**6. Forecast.** The trend rises by (${at(CENTRED, 7)} − ${at(CENTRED, 0)}) ÷ 7 = ${RISE} a quarter. April to June 2026 lies **3** quarters after the last trend value: ${at(CENTRED, 7)} + 3 × ${RISE} + 30 = **${at(NEXT, 0)} fans**.`,
    ].join('\n'),
    table: {
      caption: 'Trend and season of ceiling fans',
      head: ['Year', 'Quarter', 'Sales', 'Trend', 'Sales − trend'],
      rows: FANS.map((s, i) => [at(YEARS, Math.floor(i / 4)), at(NAMES, i % 4), String(s), i < 2 || i > 9 ? '–' : String(at(CENTRED, i - 2)), i < 2 || i > 9 ? '–' : sg(at(DIFFERENCES, i - 2))]),
    },
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'diagram',
    svg: trendAndSeason(FANS, CENTRED, RISE, NEXT),
    alt: `A line of quarterly sales goes up and down around a trend that rises from ${at(CENTRED, 0)} to ${at(CENTRED, 7)} fans. The trend has no values for the first two and the last two quarters. It is carried on as a broken line, and the forecast swings around it: ${NEXT.join(', ')} fans.`,
  },
  {
    type: 'steps',
    title: 'A trend line, and what happens to it',
    steps: [
      { title: 'Code the time', md: `A works made ${OUTPUT.join(', ')} thousand taps in the six years from 2020-21 to 2025-26. With an even number, count in **half-years**: x = −5, −3, −1, 1, 3, 5. The codes add up to nil.` },
      { title: 'Fit the line', md: `a = 300 ÷ 6 = **${LINE.a}**. b = sum of x × y ÷ sum of x² = 140 ÷ 70 = **${LINE.b}**. This is the rise of **half** a year, so a year brings 4 thousand taps.` },
      { title: 'Forecast', md: `2027-28 has x = 9: 50 + 2 × 9 = **${onLine(LINE, 9)} thousand** taps.` },
      { title: 'Move the origin', md: 'The origin lies between 2022-23 and 2023-24. For the origin 2025-26 (x = 5), the constant becomes 50 + 2 × 5 = 60. With x in years: y = 60 + 4x. The line is the same, only its clock has changed.' },
      { title: 'From years to quarters', md: 'A quarter makes a fourth of a year, so the constant is divided by 4. The slope is divided by **16**: by 4 for the smaller output, and by 4 again for the shorter step. Around the middle of 2027-28, a quarter makes 68 ÷ 4 = 17 thousand taps, and each quarter 4 ÷ 16 = 0.25 thousand more than the last.' },
      { title: 'A quicker way', md: `**Semi-averages:** the first three years average ${toDecimals(HALVES.first, 2)}, the last three ${toDecimals(HALVES.second, 2)}. The rise is ${toDecimals(HALVES.second - HALVES.first, 2)} in 3 years. It is fast, but one odd year turns the line. With an odd number of years, the middle one is left out.` },
      { title: 'If it is not a line', md: 'Same rise in units: straight line. Same rise in **per cent**: exponential curve, log y = a + bx. The rise itself grows by a fixed amount: parabola, y = a + bx + cx².' },
    ],
  },
  {
    type: 'example',
    title: 'Four methods for the season',
    md: [
      'With shares instead of amounts, the seasonal figures are **indices**. Four quarters add up to 400, twelve months to 1,200. If they do not, multiply each by 400 ÷ their sum.',
      '- **Simple averages:** average of all first quarters ÷ average of all quarters. Quick, but growth within the year looks like a season.',
      '- **Moving averages** (ratio to moving average): sales ÷ centred average. It follows every bend and is used most, but both ends are lost.',
      '- **Ratio to trend:** sales ÷ value of a fitted line. Nothing is lost at the ends, but a poor line spoils the indices.',
      '- **Link relatives:** each quarter in per cent of the **quarter before**. The averages are then chained.',
      '',
      `**A chain.** Say the average links are ${LINKS.join(', ')}. Begin with 100. Then 100 × 80% = 80, 80 × 75% = 60 and 60 × 200% = 120. The next April to June is 120 × 90% = **${CHAIN.second}**, but it should be 100 again. The 8 too much are the trend. They come off in four equal steps of ${CHAIN.drift}: nothing from the first quarter, then 2, 4 and 6. In the end, the average is brought to 100.`,
    ].join('\n'),
    table: {
      caption: 'Seasonal indices by link relatives',
      head: ['Quarter', 'Average link', 'Chain', 'Corrected', 'Index'],
      rows: NAMES.map((n, i) => [n, String(at(LINKS, i)), String(at(CHAIN.chain, i)), String(at(CHAIN.corrected, i)), toDecimals(at(CHAIN.indices, i), 1)]),
    },
  },
  {
    type: 'text',
    md: [
      '**Season out**',
      'Two different quarters can be compared only without their season. Divide by the index, or take the amount off with its sign. What remains is trend, cycle and chance.',
      'If sales are in rupees, take **higher prices** out too, or a price rise looks like growth.',
      '',
      '**Season in**',
      'Forecast = trend × index, or trend + amount. Count the periods from the origin with care: most wrong forecasts are one quarter off.',
      '',
      '**How wrong was it?**',
      '- **Mean absolute deviation:** average error without signs, in units.',
      '- **Mean absolute percentage error:** average of |error| ÷ actual. It has no unit, so articles can be compared.',
      '- **Sum of the errors with signs:** far from nil means a lean to one side.',
      'A larger error needs a larger safety stock. And if all errors point the same way, no reserve helps: the method must change.',
    ].join('\n'),
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'why',
    md: [
      '**Why centre an average?**',
      'Four quarters from April to March have their middle on 1 October, between two quarters. A sales figure belongs to a whole quarter and has its middle in the middle of it. The two do not match by half a quarter.',
      'The mean of two neighbours moves the average by exactly this half. Its weights are 1, 2, 2, 2 and 1 out of 8, so each season still counts for a fourth, and the season stays out of the trend.',
    ].join('\n'),
  },
];

// ---------------------------------------------------------------- cards

const card = cardMaker(T);

const cards = [
  card('c1', 'General business forecast', 'It looks at the climate in which all firms work: prices, laws, politics, the state of trade.', 'What will new building rules do to the trade?', 'Taking it for a forecast of the firm’s own sales.'),
  card('c1', 'Capital forecast', 'The funds that will be at hand: cash, credit lines, receipts from customers, new investment.', 'Can the new dock be paid for in two years?', 'Mixing it up with a forecast of costs.'),
  card('c1', 'Forecast and target', 'A forecast says what is likely. A target says what is wanted.', 'Forecast 900, target 1,000: what will bring the other 100?', 'Raising the forecast until it equals the target.'),
  card('c1', 'Weak point of every forecast from past figures', 'It takes for granted that the causes of the past go on.', 'A strike that is announced for May.', 'Trusting the method against known facts.'),
  card('c2', 'When to add the season', 'When its size in units stays the same while the trend moves.', '+ 50 fans each summer.', 'Adding a season that grows with the firm.'),
  card('c2', 'When to multiply the season', 'When its share of the trend stays the same.', '120% each July.', 'Reading the index 120 as 120 units.'),
  card('c2', 'What is left without trend and season?', 'Cycle and chance: sales ÷ (trend × season).', '104%: 4% more than trend and season explain.', 'Calling all of it chance.'),
  card('c3', 'Semi-averages', 'The line runs through the averages of the two halves. Each average stands against the middle of its half.', 'Six years: the averages lie 3 years apart.', 'Counting a forecast from the last year.'),
  card('c3', 'Centring', 'The mean of two neighbouring averages of an even number of periods. It then belongs to one period.', '(808 + 816) ÷ 8 = 203.', 'Centring an average of three or five periods.'),
  card('c3', 'How many trend values do centred averages leave?', 'As many as there are periods, less the length of the average.', '12 quarters − 4 = 8.', 'Forgetting that both ends are lost.'),
  card('c4', 'Slope with an even number of years', 'It belongs to half a year, as the codes go in steps of 2.', 'b = 2 means 4 a year.', 'Forecasting with b for a whole year.'),
  card('c4', 'Moving the origin of a trend line', 'New constant = trend value of the new origin. The slope stays.', 'y = 50 + 2x, origin moved to x = 5: 60 + 2x.', 'Changing the slope as well.'),
  card('c4', 'From a yearly line to quarters', 'Constant ÷ 4, slope ÷ 16.', 'Yearly rise 4: each quarter 0.25 more than the last.', 'Dividing both by 4.'),
  card('c4', 'Which curve for the trend?', 'Same rise in units: line. Same rise in per cent: exponential. Rise that grows by a fixed amount: parabola.', '100, 120, 144: exponential.', 'Fitting a line because it is easy.'),
  card('c5', 'Levelling seasonal amounts', 'They must add up to nil. Take a fourth of their sum off each quarter.', 'Sum − 4: each quarter gets 1 more.', 'Correcting one quarter only.'),
  card('c5', 'Levelling seasonal indices', 'Four must add up to 400, twelve to 1,200. Multiply each by 400 ÷ sum.', 'Sum 392: × 400 ÷ 392.', 'Adding the gap to each index.'),
  card('c5', 'Ratio-to-trend method', 'Sales ÷ value of a fitted line, averaged for each quarter, then levelled.', 'No values are lost at the ends.', 'Using it when the trend bends.'),
  card('c5', 'Link relatives', 'Each quarter in per cent of the quarter before. The averages are chained and the drift is taken out.', 'Chain ends at 108: take off 2, 4 and 6.', 'Taking the link for the seasonal index.'),
  card('c5', 'Weak point of simple averages for the season', 'Growth within the year stays in the indices, so the last quarters look too strong.', '88, 96, 104, 112 for table salt.', 'Using them for a firm that grows fast.'),
  card('c6', 'Taking the season out', 'Multiplicative: divide by the index. Additive: take the amount off with its sign.', '188 − (−50) = 238.', 'Multiplying by the index.'),
  card('c6', 'Real growth between two quarters', 'Take out the season first, then the rise in prices. What is left is quantity.', 'Without the season + 15.5%, prices + 5%: quantity + 10%.', 'Taking 5% off 15.5%.'),
  card('c7', 'Mean absolute percentage error', 'Average of |actual − forecast| ÷ actual. It cannot be found if an actual figure is nil.', '20%, 12%, 4%, 20%: 14%.', 'Dividing by the forecast.'),
  card('c7', 'Errors that all point one way', 'The method leans. A reserve does not cure it: look for a new trend or season.', '− 6%, − 9%, − 13%.', 'Calling three equal signs bad luck.'),
];

// ---------------------------------------------------------------- hand-written questions

const written: WrittenQuestion[] = [
  {
    conceptId: 'c1',
    difficulty: 'easy',
    text: 'A maker of electric rickshaws was founded four months ago. Which way to its first sales forecast fits best?',
    hints: ['What does a moving average need?'],
    working: 'Four monthly figures show neither a trend nor a season. Buyers and people who know the trade can be asked.',
    explanation: 'With hardly any past figures, the firm must ask buyers and people who know the trade. Its own figures can check this later.',
    choices: [
      ['A twelve-month moving average of its sales', 'Chose a method that needs years of data.', 'The firm has only four months of figures.', 'key'],
      'A survey of buyers, together with the view of dealers',
      ['Seasonal indices by link relatives', 'Asked for a season after four months.', 'A season can be seen only over several years.'],
      ['No forecast until three years have passed', 'Put off what is needed now.', 'Material and staff must be planned from the first day.'],
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'medium',
    text: 'The trend of yearly sales is y = 300 + 8x, in tonnes. It was fitted to 2018-19 up to 2025-26, with x = −7, −5, … 5, 7. A clerk forecasts 2026-27 as 300 + 8 × 8 = 364 tonnes. What is right?',
    hints: ['In which steps do the codes go?'],
    working: 'The codes go in steps of 2, so 2026-27 has x = 9. 300 + 8 × 9 = 372.',
    explanation: '372 tonnes. The next code after 7 is 9, as a year is two half-years.',
    choices: [
      ['364 tonnes, as 8 comes after 7', 'Counted the codes in steps of 1.', 'From year to year, x goes up by 2.', 'key'],
      ['308 tonnes, as one more year brings 8', 'Started from the constant.', '300 is the trend in the middle of the series, not of its last year.'],
      '372 tonnes, as x is 9',
      ['436 tonnes, as x is 17', 'Doubled the wrong figure.', 'x = 17 belongs to 2030-31.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'complex',
    text: 'Seasonal indices from four years of moving averages add up to 412. The planner says that sales grew strongly, so a sum above 400 is right. What do you answer?',
    hints: ['Which part of the series holds the growth?'],
    working: 'If trend × index is used with a sum of 412, the four quarters come out 3% too high on average.',
    explanation: 'Growth belongs in the trend. The indices only share out the year, so they are multiplied by 400 ÷ 412.',
    choices: [
      ['The planner is right, as growth lifts all indices', 'Counted growth twice.', 'The moving average has risen with the sales, so growth is in the trend already.', 'key'],
      ['3 must be taken off each index', 'Corrected by an amount.', 'Indices are factors, so they are corrected in proportion. A strong quarter changes by more than a weak one.'],
      ['The strongest quarter must be cut by 12', 'Put the whole correction on one quarter.', 'Nothing shows that this quarter alone is too high.'],
      'Each index must be multiplied by 400 ÷ 412',
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'medium',
    text: 'The seasonal index of a resort is 160% in May and 80% in August. It had 640 guests in May and 360 in August of the same year. A headline says “Guests down by 44%”. What happened without the season?',
    hints: ['Divide each month by its index.'],
    working: '640 ÷ 160% = 400. 360 ÷ 80% = 450. Change: + 12.5%.',
    explanation: 'Business grew by 12.5%. August was weaker than May, but much stronger than an August usually is.',
    choices: [
      'Business grew by 12.5%',
      ['Business fell by 44%, as reported', 'Compared two months with different seasons.', 'August usually brings half as many guests as May. Here it brought more than half.', 'key'],
      ['Business grew by 6%', 'Took a fall of 50% for the season off the fall of 44%.', 'The two indices are factors. Each month is divided by its own.'],
      ['Business did not change', 'Expected the season to explain all of the fall.', 'With the season alone, August would have had 320 guests. It had 360.'],
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'complex',
    text: 'For three years, a ferry line has forecast its passengers with a trend and seasonal indices. A bridge opened in January. The forecasts for January to April were too high by 30%, 34%, 31% and 33%. The manager wants to double the safety margin. What is the best advice?',
    hints: ['Do these errors look like chance?'],
    working: 'All four errors have the same sign and about the same size, and there is a known cause.',
    explanation: 'The level of traffic has changed for good. The old trend must be replaced, starting from the months since January, and judgement must fill the gap until there are enough new figures.',
    choices: [
      ['Double the margin, as the errors are large', 'Answered a lean with a reserve.', 'A margin covers errors that go both ways. These all go one way.', 'key'],
      ['Keep the method, as three years fit well', 'Trusted the past against a known cause.', 'The bridge is not in the figures of those years.'],
      ['Lower the seasonal indices of January to April', 'Made the bridge a season.', 'The bridge will also take passengers from May to December.'],
      'Start a new trend from the level since January',
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

// ---------------------------------------------------------------- ladder

const ladder = [
  lessonLevel(T, 1, 'Lesson: fans, taps and four quarters'),
  cardsLevel(T, 2, 'Cards: trend, season and error'),
  questionLevel(T, 3, 'recognition', 'Kinds of forecast and shapes of a trend', 10, 0.8, {
    templateIds: ['N16.which-kind-of-forecast', 'N16.which-curve-for-the-trend', 'N16.how-many-trend-values', 'N16.true-about-forecasting'],
    handwrittenIds: hwIds(T, 1),
  }),
  questionLevel(T, 4, 'practice', 'One step at a time', 10, 0.7, {
    templateIds: ['N16.bring-the-indices-to-400', 'N16.bring-the-amounts-to-nil', 'N16.move-the-origin', 'N16.year-at-this-pace'],
    handwrittenIds: hwIds(T, 2),
  }),
  questionLevel(T, 5, 'guided', 'Trend and season together', 8, 0.7, {
    templateIds: ['N16.adding-or-multiplying', 'N16.what-season-and-trend-leave', 'N16.count-the-quarters', 'N16.tf-methods'],
  }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Methods, errors and what they say', 10, 0.7, {
    templateIds: ['N16.line-through-two-halves', 'N16.index-by-ratio-to-trend', 'N16.which-method-for-the-season', 'N16.average-error-in-per-cent', 'N16.what-do-the-figures-say', 'N16.match-the-terms'],
    handwrittenIds: hwIds(T, 4),
  }),
  questionLevel(T, 7, 'complex', 'Chains, quarters and stock for the peak', 10, 0.7, {
    templateIds: ['N16.trend-carried-past-the-averages', 'N16.quarter-from-a-yearly-line', 'N16.chain-of-link-relatives', 'N16.growth-behind-season-and-price', 'N16.output-for-the-season', 'N16.three-statements-on-series'],
    handwrittenIds: hwIds(T, 3, 5),
  }),
  questionLevel(T, 8, 'complex', 'Harder questions of all kinds', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'] }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 240 }),
];

const glossary = [
  { term: 'Time series', definition: 'Figures of the same thing, one for each period, in the order of time.' },
  { term: 'Trend', definition: 'The slow movement of a series over many years. Also called secular trend.' },
  { term: 'Seasonal movement', definition: 'A movement that comes back in the same part of every year.' },
  { term: 'Cyclical movement', definition: 'Waves around the trend that last longer than a year.' },
  { term: 'Irregular movement', definition: 'What accidents such as strikes and floods do to a series.' },
  { term: 'Centred moving average', definition: 'The mean of two neighbouring averages of an even number of periods.' },
  { term: 'Semi-averages', definition: 'A trend line through the averages of the two halves of a series.' },
  { term: 'Coded time', definition: 'Numbers for the periods that add up to nil, so that the line is easy to work out.' },
  { term: 'Seasonal index', definition: 'The usual level of a season in per cent of the average season.' },
  { term: 'Link relative', definition: 'A figure in per cent of the figure of the period before.' },
  { term: 'Ratio-to-trend method', definition: 'Seasonal indices from sales in per cent of the values of a fitted line.' },
  { term: 'Deseasonalised figure', definition: 'A figure from which the season has been taken out.' },
  { term: 'Exponential trend', definition: 'A trend that grows by the same percentage in each period.' },
  { term: 'Mean absolute percentage error', definition: 'The average size of the errors in per cent of the actual figures. Short: MAPE.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P16',
    unitId: 'P16-M14',
    unitTitle: 'Business forecasting: time series and regression',
    title: 'Business forecasting and time series',
    summary:
      'Kinds of business forecast and their limits; the four parts of a series, added or multiplied; the trend by half averages, centred averages and a line with coded time; seasonal figures by four methods; the season taken out and put in; and what the errors of a forecast tell a firm.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
