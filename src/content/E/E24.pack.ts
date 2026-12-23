/**
 * E24 Demand forecasting: the topic pack. Conventions: a three-year moving average forecasts the next year from
 * the three years before it; the least-squares line is Y = a + bX with X = 0 at the middle of an odd
 * number of years, so a = ΣY ÷ n and b = ΣXY ÷ ΣX². All figures are invented.
 */
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Card, Concept, Difficulty, LessonBlock, McqQuestion, OptionId } from '../types';

const T = 'E24';

const card = (n: number, conceptId: string, front: string, back: string, example: string, usualMistake: string): Card => ({
  id: `${T}.card.${String(n).padStart(2, '0')}`,
  conceptId,
  front,
  back,
  example,
  usualMistake,
});

/** The right option is a bare text; a wrong one carries its mistake and the reason. */
type Option = string | readonly [text: string, mistake: string, why: string, key?: 'key'];

function mcq(id: string, conceptId: string, difficulty: Difficulty, text: string, options: readonly Option[], hint: string, working: string, explanation: string, conventions: string[] = []): McqQuestion {
  const letters: OptionId[] = ['a', 'b', 'c', 'd'];
  const right = options.findIndex((o) => typeof o === 'string');
  return {
    id,
    templateId: id.startsWith('hw') ? 'hw' : 'lesson',
    topicId: T,
    conceptId,
    kind: 'mcq',
    difficulty,
    marks: 1,
    prompt: { text },
    conventions,
    hints: [hint],
    working: [{ title: 'Working', text: working }],
    explanation,
    options: options.map((o, i) => ({ id: letters[i] as OptionId, text: typeof o === 'string' ? o : o[0] })),
    answer: letters[right] as OptionId,
    errors: options.flatMap((o, i) =>
      typeof o === 'string' ? [] : [{ value: letters[i] as OptionId, mistake: o[1], why: o[2], ...(o[3] === 'key' ? { key: true as const } : {}) }],
    ),
  };
}
const hw = (n: number) => `hw:${T}:${String(n).padStart(2, '0')}`;

const concepts: Concept[] = [
  { id: 'c1', title: 'What a demand forecast is for', oneLiner: 'An estimate of future demand on stated assumptions, made so that output, stock, staff and finance can be planned.', links: ['c2', 'c7'] },
  { id: 'c2', title: 'Short run and long run', oneLiner: 'A short-run forecast helps to use present capacity well; a long-run forecast helps to decide on capacity itself.', links: ['c1', 'c5'] },
  { id: 'c3', title: 'Survey methods', oneLiner: 'Ask those who know: the buyers, the firm’s own sales staff, or outside specialists.', links: ['c4', 'c7'] },
  { id: 'c4', title: 'Controlled experiments', oneLiner: 'Change one factor in a test market, keep a similar market unchanged, and compare real sales.', links: ['c3', 'c7'] },
  { id: 'c5', title: 'Moving averages and simple trends', oneLiner: 'Project past sales: average the latest years, add the usual yearly rise, or apply a steady growth rate.', links: ['c6', 'c2'] },
  { id: 'c6', title: 'The least-squares line', oneLiner: 'Y = a + bX: with X = 0 at the middle year, a is average sales and b is the yearly rise.', links: ['c5'] },
  { id: 'c7', title: 'Choosing a method; new products', oneLiner: 'Weigh past data, time, cost, accuracy and use; a new product has no past sales, so other evidence must stand in.', links: ['c3', 'c4'] },
];

const lessonChecks = [
  mcq(
    'lesson:E24:01', 'c5', 'easy',
    'Sales of a lamp were 400, 460, 520 and 610 units in 2022, 2023, 2024 and 2025. What is the three-year moving average forecast for 2026?',
    [
      ['497.5 units', 'Averaged all four years.', 'Only the latest three years are used.', 'key'],
      ['610 units', 'Repeated the latest year.', 'The method averages three years.'],
      '530 units',
      ['460 units', 'Averaged the first three years.', 'The oldest year has dropped out of the average for 2026.'],
    ],
    'Which three years come just before 2026?',
    '(460 + 520 + 610) ÷ 3 = 1,590 ÷ 3 = 530 units',
    'The three years before 2026 are 2023, 2024 and 2025, and their average is 530 units.',
    ['The forecast is the simple average of the three years just before the forecast year.'],
  ),
  mcq(
    'lesson:E24:02', 'c3', 'easy',
    'A pump maker has only eight customers, all factories that plan their purchases a year ahead. Which is the simplest reliable way to forecast next year’s demand?',
    [
      'Ask all eight customers for their plans',
      ['Fit a trend to national sales of pumps', 'Used a wide total for eight known buyers.', 'National sales say little about what these eight factories will order.', 'key'],
      ['Sell at three prices in three towns', 'Used a test for consumer goods.', 'The buyers are eight factories, not shoppers spread over towns.'],
      ['Ask a sample of the general public', 'Asked people who do not buy the product.', 'Only the eight factories buy these pumps.'],
    ],
    'Who decides how many pumps will be bought?',
    'Few buyers + plans already made = ask the buyers.',
    'With few buyers who already have plans, a survey of buyers’ intentions is cheap and dependable.',
  ),
];

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**Deciding before the orders arrive**',
      'Sunrise Umbrellas of Alappuzha must buy cloth in March for umbrellas that will be sold in June. In March nobody knows how many people will buy. The firm still has to choose a number. A **demand forecast** is that number, worked out with care: an estimate of future demand based on evidence and on stated assumptions.',
      '',
      'It guides output, stock, staffing, finance and price. It lowers the risk of a wrong decision. It does not remove the risk, so the forecast is compared with actual sales and revised.',
      '',
      '**How far ahead?** A **short-run** forecast takes the plant as fixed and helps to use it well: monthly output, seasonal stock, working capital. A **long-run** forecast looks years ahead and helps to decide the plant itself: a new factory, long-term funds, training of staff, a new line of business.',
    ].join('\n'),
  },
  {
    type: 'table',
    table: {
      caption: 'The methods and what each rests on',
      head: ['Method', 'Evidence used', 'Suits', 'Weak point'],
      rows: [
        ['Survey of buyers’ intentions', 'What buyers say they will buy', 'Few buyers who plan ahead', 'People do not always do what they say'],
        ['Collective opinion of sales staff', 'Estimates by staff for their own areas', 'Firms with a field sales force', 'Staff may shade figures that affect their targets'],
        ['Expert opinion', 'Judgement of specialists', 'Little data or little time', 'Rests on personal judgement'],
        ['Controlled experiment', 'Real sales in a test market', 'Effect of a price, pack or advertisement', 'Slow, costly, seen by rivals'],
        ['Statistical methods', 'Past figures: averages, trend lines, relations', 'Products with a steady record', 'Assumes the past pattern will go on'],
      ],
    },
  },
  {
    type: 'why',
    md: [
      '**Why keep one town unchanged in a market test?**',
      'Suppose a new pack is tried in one town and sales rise by 30%. It is tempting to credit the pack with all of it. But if sales in a similar town with the old pack rose by 8% in the same weeks, that much would have come anyway, perhaps from the season. Only the other 22% can be put down to the pack. The unchanged town shows what would have happened without the change.',
    ].join('\n'),
  },
  { type: 'check', question: lessonChecks[1] as McqQuestion },
  {
    type: 'steps',
    title: 'Worked example: a least-squares forecast',
    steps: [
      { title: 'The facts', md: 'Sunrise Umbrellas sold 200, 220, 260, 270 and 300 (hundred) umbrellas in 2021 to 2025. Forecast 2026.' },
      { title: 'Number the years', md: 'Put X = 0 at the middle year, 2023. Then X is −2, −1, 0, 1, 2 and ΣX² = 4 + 1 + 0 + 1 + 4 = 10.' },
      { title: 'Average level, a', md: 'ΣY = 1,250, so a = 1,250 ÷ 5 = 250.' },
      { title: 'Yearly rise, b', md: 'ΣXY = (−2 × 200) + (−1 × 220) + 0 + (1 × 270) + (2 × 300) = 250, so b = 250 ÷ 10 = 25.' },
      { title: 'Read the line', md: '2026 is X = 3: Y = 250 + 25 × 3 = 325 (hundred) umbrellas.' },
      { title: 'The slips', md: 'Dividing ΣXY by 5 makes b = 50 and the forecast 400. Taking X = 1 for 2026 gives 275. Taking X = 6 gives 400 as well.' },
    ],
  },
  { type: 'check', question: lessonChecks[0] as McqQuestion },
  {
    type: 'text',
    md: [
      '**When there is no past: new products**',
      'A new product has no sales record, so something else must stand in. The firm can start from the older product it grew out of; from the market of the product it may replace; from the way similar goods spread after their launch; from questions put to likely buyers; from a trial in a small market; or from dealers who know the customers.',
      '',
      '**Choosing a method.** Ask five things: Is there a past record, and will its pattern hold? How soon is the answer needed? What will it cost? How exact must it be? Who will use it, and for what? The best method is the one that is good enough for the decision at a sensible cost.',
    ].join('\n'),
  },
];

const cards: Card[] = [
  card(1, 'c1', 'Demand forecasting', 'Estimating the future demand for a product, on stated assumptions, so that decisions can be taken before the sales happen.', 'A raincoat maker estimates in April that 12,000 coats will sell in July, and buys cloth for them.', 'Treating the forecast as a promise or as a sales target.'),
  card(2, 'c1', 'Uses of a demand forecast', 'Planning output and stock, buying materials, arranging finance, hiring and training staff, setting prices and deciding on expansion.', 'Expected sales of 5,000 fans in May tell the firm how many motors to order in March.', 'Making the forecast after output has already been fixed.'),
  card(3, 'c2', 'Short-run demand forecast', 'Looks up to about a year ahead and takes the plant as fixed. It serves production schedules, seasonal stock, working capital and short-term sales targets.', 'A bakery forecasts next week’s demand for buns to plan its shifts.', 'Using it to decide the size of a new factory.'),
  card(4, 'c2', 'Long-run demand forecast', 'Looks several years ahead. It serves decisions that change capacity: new plant, long-term finance, training of staff and new lines of business.', 'A cement firm estimates demand ten years ahead before it buys land for a plant.', 'Expecting it to be as exact as a forecast for next month.'),
  card(5, 'c3', 'Survey of buyers’ intentions', 'Likely buyers, all of them or a sample, are asked what they plan to buy. It suits a product with a few large buyers who plan ahead.', 'Of 500 households asked, 100 say yes: 20%. In a town of 30,000 households that points to 6,000 buyers.', 'Forgetting that people may not do what they say.'),
  card(6, 'c3', 'Collective opinion method', 'The firm’s salespeople estimate sales for their own areas, and the estimates are checked and added up.', 'Estimates of 400, 300 and 500 units from three areas give 1,200 units before any correction.', 'Ignoring that staff may give low figures to keep their targets easy.'),
  card(7, 'c3', 'Expert opinion method', 'Specialists on the market give their judgement. In the round-by-round form (the Delphi method) they reply separately, see a summary and then revise.', 'Four specialists first say 8,000 to 14,000 units; after a summary the range narrows to 10,000 to 12,000.', 'Mixing it up with the opinion of the firm’s own sales staff.'),
  card(8, 'c4', 'Controlled experiment in demand forecasting', 'One factor, such as price, is changed in a test market while the others are held steady. The change in actual sales is recorded.', 'A soap is sold at ₹ 30, ₹ 35 and ₹ 40 in three similar towns.', 'Changing price, pack and advertising together, so that no effect can be singled out.'),
  card(9, 'c4', 'The unchanged town in a market test', 'A similar town where nothing is changed shows what would have happened anyway. Effect of the trial = rise in the test town − rise in the unchanged town.', 'Sales rise 25% with a new pack and 7% without it, so the pack accounts for 18%.', 'Crediting the trial with the whole rise in the test town.'),
  card(10, 'c5', 'Moving average forecast', 'The simple average of the latest few periods is the forecast for the next. As a new period comes in, the oldest drops out.', 'Sales of 300, 330 and 360 units in the latest three years give a forecast of 330 units.', 'Averaging every year on record.'),
  card(11, 'c5', 'Forecast from the average yearly rise', 'Average rise = (last year − first year) ÷ number of yearly steps between them. Add it to the last year for each year ahead.', 'From 500 to 620 units over five years is four steps of 30. Two years ahead: 620 + 60 = 680 units.', 'Dividing by the number of years instead of the number of steps.'),
  card(12, 'c5', 'Forecast from a steady growth rate', 'Each year’s growth is worked on the sales of the year before, so the yearly rise itself gets larger.', '10,000 units growing at 10% a year become 11,000 and then 12,100 units.', 'Adding 10% of the first year each time and getting 12,000.'),
  card(13, 'c6', 'Least-squares trend line', 'The straight line Y = a + bX that keeps the sum of the squared gaps between actual and trend figures as small as possible.', 'Y = 250 + 25X means average sales of 250 units in the middle year and a rise of 25 units a year.', 'Joining only the first and last years and calling it least squares.'),
  card(14, 'c6', 'Finding a and b for an odd number of years', 'Put X = 0 at the middle year. Then a = ΣY ÷ n and b = ΣXY ÷ ΣX². For five years ΣX² = 10.', 'ΣY = 1,250 and ΣXY = 250 give a = 250 and b = 25.', 'Dividing ΣXY by n.'),
  card(15, 'c6', 'X for the forecast year', 'Count X from the middle year where X = 0. With data for five years, the next year has X = 3.', 'Data for 2021 to 2025: 2023 is 0, so 2026 is 3 and 2027 is 4.', 'Taking X = 1 for the first year after the data.'),
  card(16, 'c7', 'What decides the choice of forecasting method', 'Past data and whether their pattern will hold, the time available, the cost, the accuracy needed and the use to be made of the forecast.', 'With 15 years of steady salt sales, a trend line is cheap and good enough.', 'Choosing the costliest method because it sounds the most exact.'),
  card(17, 'c7', 'Forecasting demand for a new product', 'There are no past sales, so use the older product it grew from, the product it may replace, the growth pattern of similar goods, likely buyers, a sample market or dealers.', 'A bamboo chair is judged by the share of the plastic chair market it could win.', 'Trying to fit a trend line to sales that do not exist.'),
];

const handwritten = [
  mcq(
    hw(1), 'c1', 'easy', 'Why does a firm need a demand forecast **before** it fixes its output?',
    [
      ['Because the law requires it', 'Took a management tool for a legal duty.', 'A forecast is made because it helps planning, not because a law asks for it.'],
      'Because materials and labour are committed before the goods are sold',
      ['Because the forecast guarantees that the output will sell', 'Took an estimate for a guarantee.', 'The estimate can prove wrong; it only makes the plan better informed.', 'key'],
      ['Because past sales are not known until then', 'Mixed up the past with the future.', 'Past sales are already known. The unknown is future demand.'],
    ],
    'What must be bought or booked first?', 'Production comes before sales, so its size rests on an estimate.', 'Output takes time and money, and both are committed before the buyers arrive, so the firm must estimate demand first.',
  ),
  mcq(
    hw(2), 'c5', 'medium', 'Sales rose from 1,200 units in 2020 to 1,500 units in 2025. If the average yearly rise continues, what are the forecast sales for 2027?',
    [
      ['1,600 units', 'Divided the rise by 6, the number of years counted.', '2020 to 2025 has five yearly steps, so the rise is 300 ÷ 5 = 60 a year.', 'key'],
      ['1,560 units', 'Added one year’s rise only.', '2027 is two years after 2025.'],
      ['1,800 units', 'Added the whole rise of 300 once more.', 'The rise of 300 took five years.'],
      '1,620 units',
    ],
    'How many steps are there from 2020 to 2025?', '(1,500 − 1,200) ÷ 5 = 60 a year; 1,500 + 2 × 60 = 1,620 units', 'Five steps share a rise of 300 units, which is 60 a year; two more steps give 1,620 units.',
    ['The average yearly rise is added to the sales of the last year for each year ahead.'],
  ),
  mcq(
    hw(3), 'c4', 'medium', 'A juice maker cuts the price in Surat and, in the same month, doubles its advertising there. Sales rise by 40%. What can it conclude about the price cut?',
    [
      'It cannot say how much of the rise came from the price cut',
      ['The price cut raised sales by 40%', 'Gave the price cut credit for everything.', 'The advertising changed as well, so the rise may be due to either or both.', 'key'],
      ['The price cut raised sales by 20%', 'Split the rise equally without evidence.', 'Nothing shows that the two changes had equal effects.'],
      ['The price cut had no effect', 'Gave all the credit to the advertising.', 'There is no evidence for that either.'],
    ],
    'How many things changed?', 'Two factors changed together, so their effects are mixed.', 'An experiment is controlled only if one factor changes. Here two changed, so the effect of the price cut cannot be separated.',
  ),
  mcq(
    hw(4), 'c6', 'complex', 'For five years of sales, 2021 to 2025, ΣY = 3,000 units and ΣXY = 400, with X = 0 at 2023. What does the least-squares line forecast for 2027?',
    [
      ['680 units', 'Took X = 2 for 2027, counting from 2025.', 'X is counted from 2023, so 2027 has X = 4.', 'key'],
      ['920 units', 'Divided ΣXY by 5 to get b = 80.', 'b = ΣXY ÷ ΣX², and ΣX² is 10.'],
      '760 units',
      ['600 units', 'Gave a, the average, as the forecast.', 'The trend of 40 units a year must be added.'],
    ],
    'ΣX² = 10 for five years. What is X for 2027?', 'a = 3,000 ÷ 5 = 600; b = 400 ÷ 10 = 40; Y = 600 + 40 × 4 = 760 units', 'The line is Y = 600 + 40X. In 2027 X is 4, so the forecast is 760 units.',
    ['Y = a + bX, a = ΣY ÷ n, b = ΣXY ÷ ΣX², X in years.'],
  ),
  mcq(
    hw(5), 'c7', 'complex', 'A firm plans a solar cooker, a product new to its market. It argues: “Gas stoves meet the same need. If one household in fifty changes over, we shall sell 4,000.” What is it doing?',
    [
      ['Extending the past trend of cooker sales', 'Assumed a sales record that does not exist.', 'The cooker is new to the market, so there is no trend to extend.', 'key'],
      ['Selling in a sample market first', 'Mixed up an argument with a trial.', 'Nothing has been offered for sale yet.'],
      ['Asking dealers for their views', 'Brought in a source that is not used here.', 'No dealer has been asked.'],
      'Estimating the share of a rival product’s market it can take',
    ],
    'Which product’s users is the firm counting?', '4,000 is one-fiftieth of the 2,00,000 households that use gas stoves.', 'The firm judges the new product as a replacement for the gas stove and estimates the share it can win.',
  ),
];

const ladder = [
  lessonLevel(T, 1, 'Lesson: a number before the orders arrive'),
  cardsLevel(T, 2, 'Cards: methods and formulas'),
  questionLevel(T, 3, 'recognition', 'Name the method', 8, 0.8, { templateIds: ['E24.purpose', 'E24.run', 'E24.method', 'E24.experiment-facts'], handwrittenIds: [hw(1)] }),
  questionLevel(T, 4, 'practice', 'First steps', 8, 0.7, { kinds: ['mcq'], difficulty: ['easy'] }),
  questionLevel(T, 5, 'guided', 'Figures with hints', 8, 0.7, { templateIds: ['E24.moving-average', 'E24.trend', 'E24.growth', 'E24.ls-slope', 'E24.ls-forecast'], handwrittenIds: [hw(2)] }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Surveys, tests and trends', 10, 0.7, { kinds: ['mcq'], difficulty: ['medium'], handwrittenIds: [hw(3)] }),
  questionLevel(T, 7, 'complex', 'Harder problems', 8, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: [hw(4), hw(5)] }),
  questionLevel(T, 8, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 9, 'challenge', 'Challenge: exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 72 }),
];

const glossary = [
  { term: 'Demand forecast', definition: 'An estimate of the quantity that will be demanded in a future period, on stated assumptions.' },
  { term: 'Sales target', definition: 'The sales that management wants the staff to reach; an aim, not an estimate.' },
  { term: 'Sample', definition: 'A small group chosen to stand for the whole market.' },
  { term: 'Delphi method', definition: 'Expert opinion taken in rounds: separate replies, a summary to all, then revised replies.' },
  { term: 'Test market', definition: 'A town or area in which a product or a change is tried before it is used everywhere.' },
  { term: 'Time series', definition: 'Figures of one thing, such as sales, recorded at regular intervals.' },
  { term: 'Trend', definition: 'The general direction of a series over a long period, leaving aside ups and downs.' },
  { term: 'Moving average', definition: 'An average of a fixed number of the latest periods, worked out afresh as each new period comes in.' },
  { term: 'Least-squares line', definition: 'The straight line that makes the total of the squared gaps from the actual figures as small as possible.' },
  { term: 'Projection', definition: 'Carrying a past pattern forward into the future.' },
  { term: 'Forecast error', definition: 'Actual demand less the demand that was forecast.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P04',
    unitId: 'P04-M1',
    unitTitle: 'Basic concepts',
    title: 'Demand forecasting',
    summary: 'Why firms estimate demand in advance, short-run and long-run forecasts, surveys, market tests, moving averages and the least-squares line, and how to choose a method for an old or a new product.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
