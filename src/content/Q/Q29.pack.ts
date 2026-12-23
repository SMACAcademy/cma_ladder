/**
 * Q29 Time series and moving averages: the topic pack (concepts, lesson, cards, hand-written
 * questions, ladder and glossary). Conventions: a moving average is placed against the middle of the
 * period it covers, an average over an even period is centred, weights run from the oldest year to
 * the latest, and the model (additive or multiplicative) is always named.
 */
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Card, Concept, LessonBlock, McqQuestion, OptionId, Question } from '../types';

const T = 'Q29';

const card = (n: number, conceptId: string, front: string, back: string, example: string, usualMistake: string): Card => ({
  id: `${T}.card-${String(n).padStart(2, '0')}`,
  conceptId,
  front,
  back,
  example,
  usualMistake,
});

interface OwnSpec {
  id: string;
  conceptId: string;
  difficulty: McqQuestion['difficulty'];
  text: string;
  conventions: string[];
  hints: string[];
  working: [string, string][];
  explanation: string;
  /** Options in display order a to d. */
  options: [string, string, string, string];
  answer: OptionId;
  /** Mistakes for the three wrong options, by option id; `key` marks the most important one. */
  errors: Partial<Record<OptionId, { mistake: string; why: string; key?: true }>>;
}

const IDS: OptionId[] = ['a', 'b', 'c', 'd'];

/** A question written by hand: id 'hw:Q29:01' for the topic, 'lesson:Q29:01' for a check inside the lesson. */
function own(s: OwnSpec): McqQuestion {
  return {
    id: s.id,
    templateId: s.id.split(':')[0] as string,
    topicId: T,
    conceptId: s.conceptId,
    kind: 'mcq',
    difficulty: s.difficulty,
    marks: 1,
    prompt: { text: s.text },
    conventions: s.conventions,
    hints: s.hints,
    working: s.working.map(([title, text]) => ({ title, text })),
    explanation: s.explanation,
    options: s.options.map((text, i) => ({ id: IDS[i] as OptionId, text })),
    answer: s.answer,
    errors: IDS.filter((id) => id !== s.answer).map((id) => {
      const e = s.errors[id];
      if (!e) throw new Error(`${s.id}: option ${id} has no mistake`);
      return e.key ? { value: id, mistake: e.mistake, why: e.why, key: true } : { value: id, mistake: e.mistake, why: e.why };
    }),
  };
}

// ---------------------------------------------------------------- concepts

const concepts: Concept[] = [
  { id: 'c1', title: 'Components of a time series', oneLiner: 'Trend, seasonal, cyclical and irregular movements together make up the figures recorded over time.', links: ['c2', 'c6'] },
  { id: 'c2', title: 'Additive and multiplicative models', oneLiner: 'Additive: Y = T + S + C + I with amounts. Multiplicative: Y = T × S × C × I with S, C and I as percentages.', links: ['c1', 'c6'] },
  { id: 'c3', title: 'Moving averages, odd period', oneLiner: 'Average each run of 3, 5 or 7 years and set the result against the middle year of the run.', links: ['c4', 'c6'] },
  { id: 'c4', title: 'Even period and centring', oneLiner: 'An even period has its middle between two years, so each pair of neighbouring averages is averaged once more.', links: ['c3'] },
  { id: 'c5', title: 'Weighted moving averages', oneLiner: 'Multiply each figure by its weight, usually larger for later years, and divide by the sum of the weights.', links: ['c3'] },
  { id: 'c6', title: 'Trend and short-term fluctuations', oneLiner: 'A moving average as long as the cycle gives the trend; what is left, Y − trend or Y ÷ trend, is the short-term fluctuation.', links: ['c3', 'c2'] },
];

// ---------------------------------------------------------------- lesson

const DP2 = 'Give the answer correct to two decimal places.';

const lessonChecks: McqQuestion[] = [
  own({
    id: 'lesson:Q29:01',
    conceptId: 'c1',
    difficulty: 'easy',
    text: 'A cinema hall is fuller in every school holiday season than in the weeks around it. Which component of a time series is this?',
    conventions: [],
    hints: ['Does the pattern come back within the year?'],
    working: [['Test', 'It returns at the same times every year, so it is seasonal.']],
    explanation: 'A pattern that repeats within each year is a seasonal variation.',
    options: ['Secular trend', 'Cyclical variation', 'Irregular variation', 'Seasonal variation'],
    answer: 'd',
    errors: {
      a: { mistake: 'Took a repeating rise for a long-term movement.', why: 'The trend moves in one direction over many years.' },
      b: { mistake: 'Took a pattern within the year for a business cycle.', why: 'Cyclical swings take more than a year.', key: true },
      c: { mistake: 'Took a regular pattern for a chance event.', why: 'School holidays come back every year at known times.' },
    },
  }),
  own({
    id: 'lesson:Q29:02',
    conceptId: 'c3',
    difficulty: 'easy',
    text: 'A nursery sold 14, 20, 17, 26 and 23 hundred saplings in the years 2018 to 2022. What is the 3-year moving average for 2020?',
    conventions: ['A moving average is placed against the middle year.', DP2],
    hints: ['2020 must have one year on each side.'],
    working: [['Years used', '2019, 2020 and 2021'], ['Average', '(20 + 17 + 26) ÷ 3 = 63 ÷ 3 = 21.00']],
    explanation: 'With 2020 in the middle the years are 2019 to 2021: 63 ÷ 3 = 21.',
    options: ['17.00', '21.00', '22.00', '23.00'],
    answer: 'b',
    errors: {
      a: { mistake: 'Averaged the three years that end in 2020.', why: 'That average belongs to 2019, the middle of 2018 to 2020.', key: true },
      c: { mistake: 'Averaged the three years that start in 2020.', why: 'That average belongs to 2021.' },
      d: { mistake: 'Left 2020 out and averaged 2019 and 2021 only.', why: 'The middle year is part of its own average.' },
    },
  }),
];

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**A raincoat shop looks back**',
      'Lakshmi has sold raincoats for fifteen years and has written down the sales of every month. The figures jump about, and at first they seem to say nothing.',
      '',
      'Looked at slowly, four stories appear. The town has grown, so sales have crept up over the years. Every July they leap and every January they sleep. In some stretches of years trade was brisk all over the district, in others it was dull. And one month a burst pipe ruined the stock and there was almost nothing to sell.',
      '',
      'Recorded figures are these four stories told at the same time. Studying a time series means telling them apart, and the first job is to find the slow story under the noise.',
    ].join('\n'),
  },
  {
    type: 'text',
    md: [
      '**Parts, models and averages**',
      '• **Trend (T)**: the slow movement in one direction over many years. **Seasonal (S)**: a pattern that repeats within each year. **Cyclical (C)**: swings of prosperity and depression that last more than a year. **Irregular (I)**: chance events.',
      '• **Additive model**: Y = T + S + C + I. All parts are amounts, and each acts on its own.',
      '• **Multiplicative model**: Y = T × S × C × I. The trend is an amount, the others are percentages, and the parts act on one another.',
      '• **Moving average**: average a run of years, drop the first year, take in the next and average again. Place each result against the middle of its run.',
      '• **Even period**: the middle falls between two years, so average each pair of neighbouring averages. This is centring.',
      '• **Weighted moving average**: Σ(weight × figure) ÷ Σ(weights). Later years usually get the larger weights.',
      '• **Short-term fluctuation**: with the moving average as the trend, it is Y − trend in the additive model and Y ÷ trend × 100 in the multiplicative model.',
    ].join('\n'),
  },
  { type: 'check', question: lessonChecks[0] as Question },
  {
    type: 'table',
    table: {
      caption: 'Yearly sales of a shop in ₹ lakh, with the 3-year moving average as the trend (additive model)',
      head: ['Year', 'Sales', '3-year total', 'Trend', 'Fluctuation'],
      rows: [
        ['2016', '12', '–', '–', '–'],
        ['2017', '18', '45', '15', '+3'],
        ['2018', '15', '54', '18', '−3'],
        ['2019', '21', '63', '21', '0'],
        ['2020', '27', '72', '24', '+3'],
        ['2021', '24', '81', '27', '−3'],
        ['2022', '30', '–', '–', '–'],
      ],
    },
  },
  {
    type: 'steps',
    title: 'Worked example: a centred 4-year average from the same sales',
    steps: [
      { title: 'First total', md: '2016 to 2019: 12 + 18 + 15 + 21 = 66, an average of 16.50. It falls between 2017 and 2018.' },
      { title: 'Second total', md: '2017 to 2020: 18 + 15 + 21 + 27 = 81, an average of 20.25. It falls between 2018 and 2019.' },
      { title: 'Centre them', md: '(16.50 + 20.25) ÷ 2 = 18.375, or 18.38, which now stands against 2018.' },
      { title: 'A shorter way', md: '(66 + 81) ÷ 8 = 18.375. The two totals hold eight figures.' },
    ],
  },
  {
    type: 'why',
    md: [
      '**Why the period should match the cycle**',
      'In the table, sales go up and down in a pattern three years long. Any three years in a row hold one good, one middling and one poor year, so their ups and downs cancel and only the slow rise is left: 15, 18, 21, 24, 27.',
      'An average over four years would hold a second good or poor year now and then, and would still wobble.',
      'There is a price to pay. The first and last years have no full run around them, so they get no trend value: a period of k years leaves k − 1 years without one, half of them at each end.',
    ].join('\n'),
  },
  { type: 'check', question: lessonChecks[1] as Question },
];

// ---------------------------------------------------------------- cards

const cards: Card[] = [
  card(1, 'c1', 'Time series', 'Figures recorded in order of time, usually at equal gaps: yearly, quarterly, monthly or daily.', 'Rainfall of a town for each year from 2005 to 2024 is a time series of 20 figures.', 'Calling any table a time series. Sales of 20 shops in one month are not one.'),
  card(2, 'c1', 'Trend and cycle', 'The trend moves in one direction over many years. A cycle swings up and down, each swing lasting more than a year.', 'Smartphone use rising for 15 years is trend; steel demand peaking every 7 years or so is cyclical.', 'Calling a rise of two or three years the trend. It may be half of a cycle.'),
  card(3, 'c1', 'Seasonal and irregular', 'Seasonal variation returns within every year. Irregular variation comes from chance events and has no pattern.', 'Woollens selling in December every year is seasonal; a 10-day strike is irregular.', 'Calling a yearly festival rush irregular because it is sudden. It comes back each year.'),
  card(4, 'c2', 'Additive model', 'Y = T + S + C + I. Each part is an amount in the unit of the data, with its own sign.', 'T = 300, S = +40, C = −15, I = +5: Y = 330.', 'Dropping the minus sign of a part, which gives 360.'),
  card(5, 'c2', 'Multiplicative model', 'Y = T × S × C × I, with S, C and I as percentages of what stands before them.', 'T = 400, S = 110%, C = 95%, I = 100%: 400 × 1.10 × 0.95 = 418.', 'Adding +10% and −5% to use 105%, which gives 420.'),
  card(6, 'c2', 'Finding a missing part', 'Additive: subtract the known parts from Y. Multiplicative: divide Y by the known parts.', 'Y = 270, T = 250, S = 120%, I = 100%: C = 270 ÷ 300 = 90%.', 'Subtracting percentages in the multiplicative model: 108 − 20 = 88.'),
  card(7, 'c3', 'Moving average, odd period', 'Average each run of k years and set the result against the middle year.', 'Figures 8, 11, 14 for 2018 to 2020: the 3-year average 11 goes against 2019.', 'Writing it against 2020, the last year of the run.'),
  card(8, 'c3', 'How many averages', 'n years give n − k + 1 moving averages of k years, and k − 1 years are left without one.', '15 years and a 5-year period: 11 averages; 4 years, two at each end, have none.', 'Answering n − k, one too few.'),
  card(9, 'c3', 'From one average to the next', 'Next total = old total − figure that leaves + figure that joins.', 'A 5-year average of 40 (total 200) drops 35 and takes in 50: 215 ÷ 5 = 43.', 'Keeping the oldest year and dividing by 6.'),
  card(10, 'c4', 'Why centring is needed', 'Four years have their middle between the 2nd and the 3rd, so a 4-year average stands against no single year.', '2015 to 2018 is centred between 2016 and 2017; 2016 to 2019 between 2017 and 2018. Their mean stands against 2017.', 'Placing the first average against 2017 at once.'),
  card(11, 'c4', 'Centred average in one step', 'Add the two neighbouring totals and divide by twice the period.', 'Four-year totals of 100 and 108: 208 ÷ 8 = 26.', 'Dividing 208 by 4, which gives 52, twice the answer.'),
  card(12, 'c5', 'Weighted moving average', 'Σ(weight × figure) ÷ Σ(weights). When the weights add up to 1, no division is left to do.', 'Weights 0.2, 0.3, 0.5 on 30, 40, 50: 6 + 12 + 25 = 43.', 'Dividing 43 by 3, although the weights already add up to 1.'),
  card(13, 'c5', 'Weights in a ratio', 'Divide the weighted total by the sum of the terms of the ratio.', 'Weights 1:2:3 on 30, 40, 50: (30 + 80 + 150) ÷ 6 = 43.33.', 'Dividing 260 by 3 years instead of by 6.'),
  card(14, 'c6', 'Short-term fluctuation', 'Additive: Y − trend. Multiplicative: Y ÷ trend × 100.', 'Y = 54, trend 60: −6, or 90%.', 'Writing trend − Y, which turns the sign round.'),
  card(15, 'c6', 'Choosing the period', 'Take the length of the cycle, counted from one peak to the next.', 'Peaks in 2004, 2009, 2014 and 2019: a 5-year moving average.', 'Counting both peak years, 2004 and 2009, and choosing 6.'),
];

// ---------------------------------------------------------------- hand-written questions

const handwritten: Question[] = [
  own({
    id: 'hw:Q29:01',
    conceptId: 'c1',
    difficulty: 'easy',
    text: 'A fishing port keeps only the total catch of each year, for the last thirty years. Which component of the series can these yearly totals not show?',
    conventions: [],
    hints: ['Which movement begins and ends inside a single year?'],
    working: [['Test', 'A yearly total adds up all the seasons of the year, so their ups and downs disappear in it.']],
    explanation: 'Seasonal variation happens within the year, and a yearly total holds the whole of it. Monthly or quarterly figures are needed to see it.',
    options: ['Secular trend', 'Cyclical variation', 'Seasonal variation', 'Irregular variation'],
    answer: 'c',
    errors: {
      a: { mistake: 'Took the trend to need monthly figures.', why: 'Thirty yearly figures show a slow movement in one direction very well.' },
      b: { mistake: 'Took swings of business to end within a year.', why: 'A cycle takes several years, so yearly figures can show it.', key: true },
      d: { mistake: 'Took chance events to vanish in a yearly total.', why: 'A bad enough cyclone still lowers the total of its year.' },
    },
  }),
  own({
    id: 'hw:Q29:02',
    conceptId: 'c2',
    difficulty: 'easy',
    text: 'In one quarter a hotel let 430 rooms. The trend value is 400 and the seasonal variation is +45, and there is no irregular variation. What is the cyclical variation?',
    conventions: ['Use the additive model.'],
    hints: ['430 = 400 + 45 + C'],
    working: [['Remainder', '430 − 400 − 45 = −15']],
    explanation: 'The season alone would have given 445 rooms; the 430 let are 15 fewer.',
    options: ['+75', '−15', '+30', '+15'],
    answer: 'b',
    errors: {
      a: { mistake: 'Added the seasonal variation to the gap of 30.', why: 'The seasonal 45 is already inside the 430, so it is taken away.', key: true },
      c: { mistake: 'Stopped at the gap between the figure and the trend.', why: 'The gap of 30 still holds the seasonal +45.' },
      d: { mistake: 'Dropped the minus sign.', why: '430 is below 445, so the cyclical part is negative.' },
    },
  }),
  own({
    id: 'hw:Q29:03',
    conceptId: 'c3',
    difficulty: 'medium',
    text: 'The 5-year moving averages of a series for 2013 and 2014 are 30 and 32. By how much is the figure for 2016 larger than the figure for 2011?',
    conventions: ['A moving average is placed against the middle year of its period.'],
    hints: ['The first average covers 2011 to 2015, the second 2012 to 2016.'],
    working: [['Totals', '5 × 30 = 150 and 5 × 32 = 160'], ['Difference', '160 − 150 = 10']],
    explanation: 'The two periods share 2012 to 2015, so the totals differ by the figure for 2016 less that for 2011: 10.',
    options: ['2', '5', '0.4', '10'],
    answer: 'd',
    errors: {
      a: { mistake: 'Gave the difference of the averages.', why: 'The change of 2 in the average is one fifth of the change in the total.', key: true },
      b: { mistake: 'Gave the number of years in the period.', why: 'The difference of the totals is 5 times 2.' },
      c: { mistake: 'Divided the difference of the averages by 5.', why: 'An average is a total divided by 5, so the difference is multiplied by 5.' },
    },
  }),
  own({
    id: 'hw:Q29:04',
    conceptId: 'c4',
    difficulty: 'medium',
    text: 'The 4-year averages of a series are 10.50 for 2012 to 2015 and 10.90 for 2013 to 2016. What centred average do they give, and against which year?',
    conventions: ['A centred moving average is the mean of two neighbouring moving averages, placed against the year between them.'],
    hints: ['The first average falls between 2013 and 2014, the second between 2014 and 2015.'],
    working: [['Average', '(10.50 + 10.90) ÷ 2 = 10.70'], ['Place', 'Midway between the two places: 2014']],
    explanation: 'The averages lie on either side of 2014, and their mean is 10.70.',
    options: ['10.70 against 2014', '10.70 against 2013', '10.50 against 2014', '21.40 against 2014'],
    answer: 'a',
    errors: {
      b: { mistake: 'Placed the result one year too early.', why: '2013 lies before both averages; the year between them is 2014.', key: true },
      c: { mistake: 'Used the first average without centring.', why: 'The first average belongs between 2013 and 2014.' },
      d: { mistake: 'Added the two averages and did not halve the sum.', why: 'A mean of two figures is their sum divided by 2.' },
    },
  }),
  own({
    id: 'hw:Q29:05',
    conceptId: 'c5',
    difficulty: 'medium',
    text: 'Sales rose from 40 to 50 and then to 60 in three years. With weights of 0.2, 0.3 and 0.5, how far above the simple mean is their weighted average?',
    conventions: ['The weights are given from the oldest year to the latest.'],
    hints: ['Find the two averages and compare them.'],
    working: [['Weighted average', '0.2 × 40 + 0.3 × 50 + 0.5 × 60 = 53'], ['Simple mean', '150 ÷ 3 = 50'], ['Gap', '53 − 50 = 3']],
    explanation: 'The latest and largest figure counts most, which lifts the weighted average to 53, or 3 above the simple mean.',
    options: ['53', '3', '10', '13'],
    answer: 'b',
    errors: {
      a: { mistake: 'Gave the weighted average itself.', why: 'The question asks how far it lies above the simple mean of 50.', key: true },
      c: { mistake: 'Compared the latest figure with the simple mean.', why: 'The latest figure has weight 0.5, not 1.' },
      d: { mistake: 'Compared the weighted average with the first figure.', why: 'The comparison is with the simple mean, 50.' },
    },
  }),
  own({
    id: 'hw:Q29:06',
    conceptId: 'c6',
    difficulty: 'complex',
    text: 'In one year a series stood at 230 when its trend value was 250. If the same relative fluctuation holds in a year whose trend value is 300, what figure is expected?',
    conventions: ['Use the multiplicative model, in which fluctuation = figure ÷ trend × 100.', DP2],
    hints: ['Find 230 as a percentage of 250.'],
    working: [['Fluctuation', '230 ÷ 250 × 100 = 92%'], ['Expected figure', '92% of 300 = 276.00']],
    explanation: 'The series stood at 92% of its trend, and 92% of 300 is 276.',
    options: ['280.00', '326.09', '276.00', '324.00'],
    answer: 'c',
    errors: {
      a: { mistake: 'Kept the gap of 20 from the first year.', why: 'That is the additive model; in the multiplicative model the percentage is kept, not the amount.', key: true },
      b: { mistake: 'Divided 300 by 92% instead of multiplying.', why: 'Dividing would give the trend from the figure, not the figure from the trend.' },
      d: { mistake: 'Placed the figure 8% above the trend.', why: '230 is below 250, so the expected figure is below 300.' },
    },
  }),
];

// ---------------------------------------------------------------- ladder

const hwIds = (...ns: number[]) => ns.map((n) => `hw:${T}:${String(n).padStart(2, '0')}`);

const ladder = [
  lessonLevel(T, 1, 'Lesson: a raincoat shop looks back'),
  cardsLevel(T, 2, 'Cards: parts, models and averages'),
  questionLevel(T, 3, 'recognition', 'Name it and place it', 10, 0.8, {
    kinds: ['mcq'],
    difficulty: ['easy'],
    templateIds: ['Q29.component-from-scene', 'Q29.where-an-average-is-placed', 'Q29.how-many-averages'],
    handwrittenIds: hwIds(1),
  }),
  questionLevel(T, 4, 'practice', 'First averages', 10, 0.7, { kinds: ['mcq'], difficulty: ['easy'], handwrittenIds: hwIds(2) }),
  questionLevel(T, 5, 'guided', 'Guided practice', 8, 0.7, { kinds: ['mcq'], difficulty: ['medium'], handwrittenIds: hwIds(3) }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Models and components', 10, 0.7, {
    kinds: ['mcq'],
    difficulty: ['medium'],
    templateIds: ['Q29.true-statement', 'Q29.additive-missing-part', 'Q29.multiplicative-value', 'Q29.fluctuation-from-table'],
  }),
  questionLevel(T, 7, 'medium', 'Moving averages', 10, 0.7, {
    kinds: ['mcq'],
    difficulty: ['medium'],
    templateIds: ['Q29.next-moving-average', 'Q29.centred-from-two-totals', 'Q29.weights-in-a-ratio', 'Q29.best-period'],
    handwrittenIds: hwIds(4, 5),
  }),
  questionLevel(T, 8, 'complex', 'Harder problems', 8, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(6) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq'], difficulty: ['easy', 'medium', 'complex'], handwrittenIds: hwIds(3, 6) }),
  questionLevel(T, 10, 'challenge', 'Challenge: exam pace', 20, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 60 }),
];

// ---------------------------------------------------------------- glossary

const glossary = [
  { term: 'Time series', definition: 'Figures recorded in order of time, usually at equal gaps.' },
  { term: 'Secular trend', definition: 'The smooth movement of a series in one direction over a long time.' },
  { term: 'Seasonal variation', definition: 'A pattern in a series that repeats itself within every year.' },
  { term: 'Cyclical variation', definition: 'Swings of a series lasting more than a year, tied to good and bad times in business.' },
  { term: 'Irregular variation', definition: 'Movements caused by chance events, with no pattern.' },
  { term: 'Additive model', definition: 'Y = T + S + C + I, with every part an amount that acts independently of the others.' },
  { term: 'Multiplicative model', definition: 'Y = T × S × C × I, with the trend an amount and the other parts percentages that act on one another.' },
  { term: 'Moving average', definition: 'A chain of averages, each over the same number of years, formed by dropping the oldest year and taking in the next.' },
  { term: 'Centring', definition: 'Averaging two neighbouring moving averages of an even period so that the result stands against a year.' },
  { term: 'Weighted moving average', definition: 'A moving average in which the figures count according to weights, usually larger for later years.' },
  { term: 'Short-term fluctuation', definition: 'What is left of a figure when its trend value is taken away (additive) or divided out (multiplicative).' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P03',
    unitId: 'P03-M8',
    unitTitle: 'Index numbers and time series',
    title: 'Time series and moving averages',
    summary:
      'The four components of a time series, the additive and multiplicative models, moving averages over odd and even periods with centring, weighted moving averages, choosing the period, and measuring the trend and the short-term fluctuations around it.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
