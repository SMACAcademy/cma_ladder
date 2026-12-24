/**
 * D08 Analytics and model building: the topic pack, a theory topic with figures. Four kinds of analytics, the steps of
 * describing, the search for reasons, forecasts and how good they are, recommendations, and better models against better data.
 */
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';

const T = 'D08';

const concepts: Concept[] = [
  { id: 'c1', title: 'Four kinds of analytics', oneLiner: 'What happened, why, what may come, what to do.', links: ['c2', 'c3', 'c4', 'c6'] },
  { id: 'c2', title: 'Descriptive analytics', oneLiner: 'Measures, sources, preparation, analysis, presentation.', links: ['c1', 'c3'] },
  { id: 'c3', title: 'Diagnostic analytics', oneLiner: 'Drill down to the source, and tell a link from a cause.', links: ['c2', 'c4'] },
  { id: 'c4', title: 'Predictive analytics', oneLiner: 'Estimate what may come from patterns of the past.', links: ['c3', 'c5'] },
  { id: 'c5', title: 'How good is a model?', oneLiner: 'Errors without signs, accuracy, and the bad cases that were found.', links: ['c4', 'c7'] },
  { id: 'c6', title: 'Prescriptive analytics', oneLiner: 'Compare actions under a goal and limits, and recommend one.', links: ['c4', 'c1'] },
  { id: 'c7', title: 'Better models or better data', oneLiner: 'Model-driven work improves the method, data-driven work what goes in.', links: ['c5', 'c4'] },
];

// ---------------------------------------------------------------- the worked example

/** Loaves sold by a bakery. The forecast for January was 500, and α is 0.4. */
export const ALPHA = 0.4;
export const SOLD = [550, 480, 514, 528] as const;
export const forecasts = SOLD.reduce<number[]>((f, x) => [...f, (f.at(-1) ?? 0) + ALPHA * (x - (f.at(-1) ?? 0))], [500]).map((x) => Math.round(x * 100) / 100);
export const misses = SOLD.map((x, i) => Math.round((x - (forecasts[i] ?? 0)) * 100) / 100);
export const mae = misses.reduce((s, e) => s + Math.abs(e), 0) / misses.length;
/** Profit at the three prices that the bakery compares, with a cost of 20 for each loaf. */
export const PRICES = [{ price: 30, units: 600 }, { price: 35, units: 520 }, { price: 40, units: 360 }] as const;
export const profits = PRICES.map((p) => (p.price - 20) * p.units);

const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c1',
    difficulty: 'easy',
    text: 'A report says, “Returns rose by 12% in March, mostly shoes of size 9. The supplier had changed the mould in February.” Which two kinds of analytics are at work?',
    hints: ['Which part tells what happened, and which part why?'],
    working: '“Rose by 12% in March”: what happened, so descriptive. “The supplier had changed the mould”: why, so diagnostic.',
    explanation: 'Descriptive (returns rose by 12%) and diagnostic (the reason was looked for and probably found in the mould).',
    choices: [
      ['Predictive and prescriptive', 'Chose the two that look ahead.', 'The report neither forecasts nor recommends.', 'key'],
      'Descriptive and diagnostic',
      ['Descriptive and predictive', 'Took a reason for a forecast.', 'Nothing is said about the future.'],
      ['Diagnostic and prescriptive', 'Took a reason for a recommendation.', 'The report does not say what should be done.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'medium',
    text: 'Of 1,000 loans, 30 turn out badly. A “model” simply calls each loan good. How accurate is it, and what is it worth?',
    hints: ['How many of its 1,000 calls are right? How many bad loans does it find?'],
    working: 'Right calls: 970 of 1,000 = 97%. Bad loans found: 0 of 30.',
    explanation: 'It is 97% accurate and finds none of the 30 bad loans, so it is worth nothing to the bank.',
    choices: [
      ['97% accurate, so it is an excellent model', 'Trusted the accuracy alone.', 'It does not find a single bad loan, and that was its task.', 'key'],
      ['3% accurate, since 30 loans are bad', 'Turned the figure round.', 'It is wrong in 3% of cases and right in 97%.'],
      '97% accurate, yet worthless: it finds no bad loan',
      ['0% accurate, since it finds no bad loan', 'Mixed up two measures.', 'It calls 970 good loans rightly.'],
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'table',
    table: {
      caption: 'Four kinds of analytics',
      head: ['Kind', 'Question', 'Usual methods', 'Strong and weak sides'],
      rows: [
        ['Descriptive', 'What has happened?', 'Totals, averages, changes, charts', 'Quick and simple. Gives neither reasons nor forecasts'],
        ['Diagnostic', 'Why did it happen?', 'Drilling down, finding links, regression', 'Finds causes. A link can be mistaken for a cause'],
        ['Predictive', 'What may happen?', 'Trends, regression, programs that learn', 'Helps to plan. Needs much past data, and is never certain'],
        ['Prescriptive', 'What should we do?', 'Comparing actions under a goal and limits', 'Leads to action. Most demanding, and rests on the forecasts'],
      ],
    },
  },
  {
    type: 'text',
    md: [
      '**Descriptive: five steps**',
      '- Decide the **measures** that show whether a goal is reached. All must mean the same by them.',
      '- **Identify the data** needed, and where they are.',
      '- **Collect and prepare** them. This often takes the most time.',
      '- **Analyse** them with totals, averages and patterns.',
      '- **Present** the results so that people without training understand them.',
      '',
      '**Diagnostic: look for the source**',
      '**Drill down** from the total to its parts. If total sales rose by ₹ 100 lakh and one region brought ₹ 60 lakh, it accounts for 60% of the rise, whatever its size. The part with the largest fall in per cent is often a small one that explains little.',
      '',
      'When two things move together, ask four questions. Could a **third cause** move both? Has the **mix** changed? Is it mere **chance** after many tries? Did the cause come **before** the effect? The answer may lie outside the firm’s own data.',
    ].join('\n'),
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'example',
    title: 'Worked example: a bakery looks ahead',
    md: [
      `**Forecast.** A bakery uses **exponential smoothing** with α = ${ALPHA}: new forecast = α × last actual figure + (1 − α) × last forecast. January was forecast at 500 loaves a day, and ${SOLD[0]} were sold. February: ${ALPHA} × ${SOLD[0]} + 0.6 × 500 = **${forecasts[1]}**.`,
      '',
      `**How good is it?** The errors without their signs are ${misses.map((e) => Math.abs(e)).join(', ')}. Their average, the **mean absolute error**, is **${mae}** loaves. For May the forecast is ${forecasts[4]}.`,
      '',
      `**What to do?** A loaf costs ₹ 20. At ₹ 30, ₹ 35 and ₹ 40, sales of ${PRICES.map((p) => p.units).join(', ')} loaves are expected. Profit: ₹ ${profits.map((p) => p.toLocaleString('en-IN')).join(', ₹ ')}. The model recommends ₹ 35. The forecasts were predictive; choosing the best action is prescriptive.`,
    ].join('\n'),
    table: {
      caption: 'Loaves sold each day, on average',
      head: ['Month', 'Forecast', 'Actual', 'Error'],
      rows: ['January', 'February', 'March', 'April'].map((m, i) => [m, String(forecasts[i]), String(SOLD[i]), String(misses[i]).replace('-', '−')]),
    },
  },
  {
    type: 'text',
    md: [
      '**Predictive: a word on methods**',
      'Foundation Paper 3 covered trends, moving averages and regression lines. Two things come on top. If a quarter usually reaches 120% of the trend, multiply the trend value by 120%. And a high α makes smoothing follow the latest figures faster.',
      '',
      '**Classification** forecasts a class, such as “will pay late”. **Regression** forecasts a figure.',
      '',
      '**How is a model built?**',
      '- Settle the question, and gather cases whose outcome is known.',
      '- Clean them, and choose the features that may matter.',
      '- Split the cases. The model learns from the **training data**. The **test data** are kept back.',
      '- Let the model learn, and then try it on the test data.',
      '- Use it, watch its errors, and teach it anew when conditions change.',
      '',
      'A model that does well on the training data and badly on the test data has learnt chance details: **overfitting**. One that does badly on both is too simple: **underfitting**.',
      '',
      '**Is the model any good?** Judge it by the test data.',
      '- For figures: the **mean absolute error**. With their signs, errors would cancel.',
      '- For classes: **accuracy** is the share of all cases called rightly. If bad cases are rare, accuracy alone misleads. **Recall** is the share of the bad cases that was found. **Precision** is the share of the cases called bad that really are bad.',
      '',
      'A table of what the model said against what really happened is called a **confusion matrix**. Suppose that 100 loans of 1,000 are bad. The model finds 60 of them, and also calls 20 good loans bad. Accuracy: (60 + 880) ÷ 1,000 = 94%. Recall: 60 ÷ 100 = 60%. Precision: 60 ÷ 80 = 75%.',
      '',
      '**Prescriptive: goal, limits, forecasts**',
      'A recommendation needs a **goal** (highest profit, shortest way), the **limits** (hours, cash) and a forecast for each action. A route planner is an everyday example. People should be able to overrule it.',
      '',
      '**Better models or better data?**',
      '**Model-driven** work improves the method. **Data-driven** work improves the data: fewer errors, missing groups added, clear rules on who looks after them. They should go hand in hand, but the data are often neglected. No model makes up for bad data.',
    ].join('\n'),
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'why',
    md: [
      '**Why not go straight to “what should we do”?**',
      'Because each question rests on the one before it. You cannot recommend an action without knowing what each action would bring. You cannot foresee that without knowing what drives the result. And you cannot find the driver without a true picture of what has happened.',
      '',
      'Most firms get much of their benefit from the first two steps done well. A clever recommendation on top of wrong monthly figures is worse than none, because it looks so sure of itself.',
    ].join('\n'),
  },
];

// ---------------------------------------------------------------- cards

const card = cardMaker(T);

const cards = [
  card('c1', 'Four kinds of analytics', 'Descriptive: what happened? Diagnostic: why? Predictive: what may come? Prescriptive: what to do?', 'Sales fell; a rival opened; they may fall again; lower the price.', 'Mixing up “what may come” and “what to do”.'),
  card('c1', 'Which kind is the simplest, and which the most demanding?', 'Descriptive is the simplest, prescriptive the most demanding.', 'Averages, against a plan for a thousand routes.', 'Starting with the last one.'),
  card('c2', 'Five steps of descriptive analytics', 'Measures, sources, preparation, analysis, presentation.', '“Days to deliver”, from the dispatch system.', 'Calculating before the measure has been agreed.'),
  card('c2', 'What does descriptive analytics not give?', 'Neither reasons nor forecasts.', 'A yearly report shows a fall and not its cause.', 'Reading next year’s sales from it.'),
  card('c3', 'Drill down', 'Go from a total to its parts, to find where a change comes from.', 'Profit, region, product, week.', 'Stopping at the part with the largest percentage.'),
  card('c3', 'Share in a rise', 'Rise of the part ÷ rise of the total.', '60 of 100 lakh: 60%.', 'Giving the growth of the part itself.'),
  card('c3', 'Four checks before you call it a cause', 'Third cause, changed mix, chance, order in time.', 'Umbrellas and accidents: rain.', '“They move together, so one causes the other.”'),
  card('c4', 'Exponential smoothing', 'New forecast = α × last actual figure + (1 − α) × last forecast.', '0.4 × 550 + 0.6 × 500 = 520.', 'Exchanging the two weights.'),
  card('c4', 'Trend with a season', 'Trend value × the seasonal percentage.', '400 × 120% = 480.', 'Leaving the season out.'),
  card('c4', 'Classification or regression?', 'Classification forecasts a class, regression a figure.', '“Will leave”; ₹ 42 lakh.', 'Exchanging the two.'),
  card('c5', 'Mean absolute error', 'The average size of the errors, without their signs.', 'Errors 10, −10: the average is 10, not 0.', 'Letting errors cancel.'),
  card('c5', 'Accuracy', 'Cases called rightly ÷ all cases.', '825 of 1,000: 82.5%.', 'Trusting it alone when bad cases are rare.'),
  card('c5', 'Recall', 'Bad cases found ÷ all that are really bad.', '60 of 100: 60%.', 'Dividing by all that were called bad.'),
  card('c5', 'Precision', 'Bad cases found ÷ all that were called bad.', '60 of 80: 75%.', 'Dividing by all that are really bad.'),
  card('c5', 'Overfitting or underfitting?', 'Overfitting: good on the training data, poor on the test data. Underfitting: poor on both.', '99% and 61%; 58% and 57%.', 'Looking at the training data only.'),
  card('c5', 'How is a model tested fairly?', 'On cases that it has not seen while it learnt.', 'Keep a part of the data back.', 'Testing on copies of the examples.'),
  card('c6', 'What does a recommendation need?', 'A goal, the limits, and a forecast for each action.', 'Highest profit, 300 machine hours, units at each price.', 'Going by the highest sales value.'),
  card('c6', 'Everyday example of prescriptive analytics', 'A route planner that recommends a way, given traffic and closed roads.', '“Turn left: 12 minutes faster.”', 'Naming a sales report.'),
  card('c7', 'Model-driven or data-driven?', 'Model-driven: improve the method. Data-driven: improve the data.', 'More layers; corrected labels.', 'Believing that a strong model makes up for bad data.'),
  card('c7', 'When must a model be taught anew?', 'When conditions change, so that old patterns no longer hold.', 'A new tax changes all prices.', 'Waiting until the world fits the model.'),
];

// ---------------------------------------------------------------- hand-written questions

const written: WrittenQuestion[] = [
  {
    conceptId: 'c2',
    difficulty: 'easy',
    text: 'Two branches report “customers served”. One counts bills, the other counts people who come through the door. Head office adds the figures up. Which step of descriptive analytics was done badly?',
    hints: ['Do the two figures mean the same?'],
    working: 'The first step settles the measures. Both branches must mean the same by “customers served”.',
    explanation: 'The first one: the measure was not settled in the same way for all branches, so the total means nothing.',
    choices: [
      ['Presenting the results', 'Named the last step.', 'The best chart cannot mend a total of unlike things.', 'key'],
      ['Collecting the data', 'Blamed the collecting.', 'Each branch collected properly what it understood.'],
      'Deciding the measures',
      ['Analysing the data', 'Blamed the adding up.', 'The sum is right, but the things added are unlike.'],
    ],
  },
  {
    conceptId: 'c3',
    difficulty: 'medium',
    text: 'Total cost rose by ₹ 80 lakh. Material rose from 400 to 440, wages from 100 to 130, and power from 20 to 30 (all in ₹ lakh). A trainee says, “Power is the main reason, since it rose by 50%.” What is right?',
    hints: ['How many of the 80 lakh does each kind of cost bring?'],
    working: 'Material: 40 ÷ 80 = 50%. Wages: 30 ÷ 80 = 37.5%. Power: 10 ÷ 80 = 12.5%.',
    explanation: 'Material brings ₹ 40 lakh, half of the rise. Power brings only ₹ 10 lakh, or 12.5%, however fast it grew.',
    choices: [
      ['The trainee is right, since 50% is the fastest growth', 'Took growth for contribution.', 'Fifty per cent of a small amount is still a small amount.', 'key'],
      ['Wages are the main reason, with a rise of 30%', 'Compared growth rates again.', 'Wages bring 30 of the 80 lakh, less than material.'],
      ['All three matter alike, since all of them rose', 'Did not weigh the parts.', 'They bring 40, 30 and 10 lakh.'],
      'Material is the main reason, with half of the rise',
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'medium',
    text: 'A shop forecasts by exponential smoothing. The forecast for June was 300, and 360 were sold. The new forecast for July is 318. Which α does the shop use?',
    hints: ['By what part of the error did the forecast move?'],
    working: 'Error: 360 − 300 = 60. Move: 318 − 300 = 18. α = 18 ÷ 60 = 0.3.',
    explanation: 'The forecast moved by 18 of the 60 by which it had been wrong: α = 0.3.',
    choices: [
      ['0.7', 'Gave the weight of the old forecast.', 'α is the weight of the actual figure: 0.3 × 360 + 0.7 × 300 = 318.', 'key'],
      '0.3',
      ['0.6', 'Took the error of 60 for the weight.', 'The error is 60 units. α is the part of it by which the forecast moves.'],
      ['0.06', 'Took the growth of the forecast for α.', '18 ÷ 300 is by how much the forecast rose, not the share of the error.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'complex',
    text: 'A model recommends making 500 shirts of kind A, as each brings ₹ 90, and none of kind B, which brings ₹ 60. A needs 3 machine hours each and B needs 1 hour. There are 600 hours. What did the model’s maker forget?',
    hints: ['How many of each can be made in 600 hours?'],
    working: '500 of A would need 1,500 hours. In 600 hours: 200 of A bring ₹ 18,000; 600 of B bring ₹ 36,000.',
    explanation: 'The limit of 600 hours. For each hour, A brings ₹ 30 and B ₹ 60, so B comes first if it can be sold.',
    choices: [
      ['The forecast, since A may bring less than ₹ 90', 'Named a general risk.', 'The plan fails already with ₹ 90, as there are not enough hours.', 'key'],
      ['Nothing, since A brings more for each shirt', 'Went by profit for each shirt.', 'What is scarce is hours, and an hour brings more with B.'],
      'The limit: 500 of A would need 1,500 hours',
      ['The goal, since a firm need not earn a profit', 'Doubted the goal.', 'The goal is stated clearly enough. The hours are missing.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'complex',
    text: 'Model A finds 90 of 100 bad loans, and wrongly calls 300 good loans bad. Model B finds 60 of 100, and wrongly calls 20 good loans bad. A missed bad loan costs ₹ 1,00,000. A good loan refused costs ₹ 5,000. Which model costs less?',
    hints: ['Work out the cost of missed loans and of refused loans for each model.'],
    working: 'A: 10 × 1,00,000 + 300 × 5,000 = 10,00,000 + 15,00,000 = ₹ 25,00,000. B: 40 × 1,00,000 + 20 × 5,000 = 40,00,000 + 1,00,000 = ₹ 41,00,000.',
    explanation: 'Model A, with ₹ 25,00,000 against ₹ 41,00,000, although it makes many more wrong calls.',
    choices: [
      ['Model B, as it makes 60 wrong calls against 310', 'Counted the wrong calls alike.', 'A missed bad loan costs twenty times as much as a good one refused.', 'key'],
      ['Both alike, since each has a weak side', 'Did not work out the cost.', 'The costs are ₹ 25,00,000 and ₹ 41,00,000.'],
      ['Neither can be judged without the accuracy', 'Asked for another measure.', 'Accuracy counts both kinds of error alike, and here they cost very different amounts.'],
      'Model A, with ₹ 25,00,000 against ₹ 41,00,000',
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

// ---------------------------------------------------------------- ladder

const ladder = [
  lessonLevel(T, 1, 'Lesson: from what happened to what to do'),
  cardsLevel(T, 2, 'Cards: four kinds, forecasts and tests'),
  questionLevel(T, 3, 'recognition', 'Know the four kinds', 10, 0.8, {
    templateIds: ['D08.which-kind-of-analytics', 'D08.true-of-the-four-kinds', 'D08.tf-the-four-kinds', 'D08.which-kind-uses-this-method', 'D08.better-model-or-better-data'],
    handwrittenIds: hwIds(T, 1),
  }),
  questionLevel(T, 4, 'practice', 'Steps, methods and sources', 10, 0.7, { templateIds: ['D08.which-step-of-describing', 'D08.true-of-describing', 'D08.which-kind-uses-this-method', 'D08.better-model-or-better-data', 'D08.where-does-the-fall-come-from'] }),
  questionLevel(T, 5, 'guided', 'Explain and forecast', 10, 0.7, { templateIds: ['D08.share-in-the-rise', 'D08.next-forecast-by-smoothing', 'D08.price-that-the-model-recommends'] }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Figures of analytics', 10, 0.7, {
    templateIds: ['D08.next-forecast-by-smoothing', 'D08.mean-absolute-error', 'D08.accuracy-of-a-model', 'D08.share-in-the-rise'],
    handwrittenIds: hwIds(T, 2, 3),
  }),
  questionLevel(T, 7, 'medium', 'Forecasts and advice', 10, 0.7, { templateIds: ['D08.true-of-forecasts', 'D08.true-of-recommendations', 'D08.price-that-the-model-recommends', 'D08.where-does-the-fall-come-from'] }),
  questionLevel(T, 8, 'complex', 'Harder questions', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 4, 5) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 180 }),
];

const glossary = [
  { term: 'Descriptive analytics', definition: 'Analysis that sums up what has happened.' },
  { term: 'Diagnostic analytics', definition: 'Analysis that looks for the reason why something happened.' },
  { term: 'Predictive analytics', definition: 'Analysis that estimates what may happen.' },
  { term: 'Prescriptive analytics', definition: 'Analysis that compares actions and recommends one.' },
  { term: 'Drill down', definition: 'To go from a total to its parts, to find where a change comes from.' },
  { term: 'Exponential smoothing', definition: 'A forecast that moves by a fixed share, α, of its last error towards the last actual figure.' },
  { term: 'Seasonal percentage', definition: 'What a season usually reaches, in per cent of the trend.' },
  { term: 'Mean absolute error', definition: 'The average size of the errors of a forecast, without regard to their signs.' },
  { term: 'Accuracy', definition: 'The share of all cases that a model calls rightly.' },
  { term: 'Recall', definition: 'The share of the cases that are really bad which a model has found.' },
  { term: 'Precision', definition: 'The share of the cases called bad by a model that are really bad.' },
  { term: 'Confusion matrix', definition: 'A table that sets what a model said against what really happened.' },
  { term: 'Training data', definition: 'The cases from which a model learns.' },
  { term: 'Test data', definition: 'Cases kept back while a model learns, to see how it does on new ones.' },
  { term: 'Classification', definition: 'Forecasting a class, such as “will pay late”.' },
  { term: 'Regression', definition: 'Forecasting a figure from other figures with which it is linked.' },
  { term: 'Model-driven work', definition: 'Improving results by a better method, with the data as they are.' },
  { term: 'Data-driven work', definition: 'Improving results by better data, with the method as it is.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P11',
    unitId: 'P11-M11',
    unitTitle: 'Data analysis and modelling',
    title: 'Analytics and model building',
    summary:
      'Descriptive, diagnostic, predictive and prescriptive analytics with their steps, methods and limits; drilling down, link against cause, exponential smoothing and seasons, mean absolute error, accuracy and bad cases found, and better models against better data.',
    theory: true,
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
