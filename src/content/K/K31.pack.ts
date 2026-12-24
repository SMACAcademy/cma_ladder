/**
 * K31 Activity ratios, budgets and profit planning: the topic pack. Ratios that multiply together, their meaning in
 * rupees, a yearly plan with a goal and a gap, and what budgets and standards each do for it.
 */
import { fixedOverhead } from '@/engine/costing/overheadSales';
import { formatRupees as r } from '@/engine/math/money';
import { hourRatios, jointEfficiency } from '@/engine/strategic/hourRatios';
import { costAtEfficiency, planProfit, unitsForGoal } from '@/engine/strategic/profitPlan';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';

const T = 'K31';

const concepts: Concept[] = [
  { id: 'c1', title: 'Three ratios that multiply', oneLiner: 'Activity = capacity × efficiency, with the calendar as a third factor.', links: ['c2', 'c3'] },
  { id: 'c2', title: 'Days, plant and idle hours', oneLiner: 'Calendar, usage and idle time ratios tell which hours were missing, and when that was decided.', links: ['c1', 'c4'] },
  { id: 'c3', title: 'From ratios to rupees', oneLiner: 'Each ratio stands for a part of the volume variance, and for people and hours needed.', links: ['c1', 'c4'] },
  { id: 'c4', title: 'What a ratio hides', oneLiner: 'The same activity ratio can have three causes, and one ratio for two shops can mislead.', links: ['c2', 'c3'] },
  { id: 'c5', title: 'A plan that starts from the goal', oneLiner: 'Profit goal, sales, costs, and then the gap.', links: ['c6', 'c7'] },
  { id: 'c6', title: 'Closing the gap', oneLiner: 'Price, volume, cost and pace: work each one out, then work them out together.', links: ['c5', 'c3'] },
  { id: 'c7', title: 'Budgets and standards', oneLiner: 'Budgets steer totals of a period, standards the cost of a unit. A plan needs both.', links: ['c5', 'c4'] },
];

// ---------------------------------------------------------------- the worked examples

/** Tapovan Toys, June: one day lost, some hours not worked, and a good pace. Fixed overheads of ₹ 80 an hour. */
const HOURS = { maximum: 12_500, budgeted: 10_000, possible: 9600, worked: 9120, standard: 9576 };
export const JUNE = hourRatios(HOURS);
export const JUNE_RUPEES = fixedOverhead({ rate: 80, budgetedHours: HOURS.budgeted, possibleHours: HOURS.possible, hoursWorked: HOURS.worked, standardHours: HOURS.standard, actual: 800_000 });

/** Two shops in two months: both quicker, and the firm slower. */
export const [BEFORE, AFTER] = [
  jointEfficiency([{ worked: 6000, standard: 6600 }, { worked: 2000, standard: 1600 }]),
  jointEfficiency([{ worked: 3000, standard: 3360 }, { worked: 5000, standard: 4150 }]),
];

/** The plan of a maker of lunch boxes, with a goal of 18% on ₹ 50,00,000. */
const PLAN = { units: 20_000, price: 250, variable: 170, fixed: 1_000_000 };
export const GOAL = 900_000;
export const PLANNED = planProfit(PLAN);
export const DEARER = planProfit({ ...PLAN, price: 270, units: 19_000 });
export const UNITS_NEEDED = unitsForGoal(PLAN, GOAL);
/** ₹ 45 of the variable cost are wages at an efficiency ratio of 90%. */
export const WAGE_AT_100 = costAtEfficiency(45, 90, 100);
export const QUICKER = planProfit({ ...PLAN, variable: PLAN.variable - 45 + WAGE_AT_100 });

const n = (x: number) => r(x).replace('₹ ', '');
const col = (x: number) => `${n(Math.abs(x))} ${x > 0 ? 'favourable' : 'adverse'}`;
const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c4',
    difficulty: 'medium',
    text: 'In July the works of Tapovan Toys has an activity ratio of 96% again, the calendar as planned, a capacity ratio of 120% and an efficiency ratio of 80%. What has changed since June?',
    hints: ['Both months have almost the same output. What did it take?'],
    working: 'June: 96% × 95% × 105% = 95.76%. July: 120% × 80% = 96%. The output is nearly the same.',
    explanation: 'In June a good pace made up for a part of the missing hours. In July many more hours were worked at a slow pace. If they were overtime, July was much dearer, although the activity ratio hides it.',
    choices: [
      ['Nothing of weight, as the activity ratio is the same', 'Stopped at the product of the ratios.', 'The same product can come from quite different factors.', 'key'],
      'Many more hours were needed for the same output, as the pace fell',
      ['The output rose by a fifth, as the capacity ratio is 120%', 'Took hours for output.', 'The output is measured by the activity ratio, and that is 96%.'],
      ['The plant lost more days than in June', 'Looked for a cause in the calendar.', 'The calendar was as planned in July.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'medium',
    text: 'In the plan for lunch boxes, how much does the better pace (from 90% to 100%) save if only 19,000 boxes are sold?',
    hints: ['What is saved on one box?'],
    working: 'Wages a box: ₹ 45 × 90 ÷ 100 = ₹ 40.50, so ₹ 4.50 less. 19,000 × ₹ 4.50 = ₹ 85,500.',
    explanation: 'The saving of ₹ 90,000 belongs to 20,000 boxes. With fewer boxes there are fewer hours to save. This is why two measures must be worked out together and not simply added.',
    choices: [
      ['₹ 90,000, as before', 'Kept the saving of the first plan.', 'It was worked out for 20,000 boxes.', 'key'],
      ['₹ 94,737, as the saving is spread over fewer boxes', 'Took the saving for a fixed sum.', 'It arises on each box that is made.'],
      ['₹ 4,500, a tenth of the wages of a thousand boxes', 'Worked on the boxes that were lost.', 'The saving is made on the boxes that are still sold.'],
      '₹ 85,500, as each box saves ₹ 4.50',
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**Four counts of hours**',
      'You met three control ratios in the topic on budgets, budgetary control and flexible budgets. Now we take them apart, multiply them and put rupees on them. All of them compare counts of hours:',
      '',
      '- the **most hours possible**, if the plant ran as long as it can',
      '- the **budgeted hours**, and the part of them that belongs to the days really worked',
      '- the **hours worked**',
      '- the **standard hours** of the output: units made × standard time',
      '',
      'Go down this list step by step, and each step is a ratio (× 100):',
      '- **Capacity usage ratio** = budgeted hours ÷ most hours possible. It is decided when the budget is made.',
      '- **Calendar ratio** = days worked ÷ days in the budget.',
      '- **Capacity ratio** (capacity utilisation) = hours worked ÷ budgeted hours of the days worked.',
      '- **Efficiency ratio** = standard hours ÷ hours worked.',
      '',
      '**Activity ratio** = standard hours ÷ budgeted hours = calendar × capacity × efficiency.',
      '',
      'If a question gives no days, capacity is hours worked ÷ all budgeted hours, and activity = capacity × efficiency. The **idle time ratio** is idle hours ÷ budgeted hours. Some firms take it on hours paid, so state the base.',
    ].join('\n'),
  },
  {
    type: 'example',
    title: 'Worked example: one month in ratios and in rupees',
    md: [
      'Tapovan Toys could run 12,500 hours in June. The budget holds 10,000 hours on 25 days, with fixed overheads of ₹ 8,00,000 (₹ 80 an hour). One day was a new holiday, so 9,600 hours were left. 9,120 were worked. The output is worth 9,576 standard hours. Overheads were spent as budgeted.',
      '',
      `Capacity usage: 10,000 ÷ 12,500 = ${JUNE.usage}%. Activity: 9,576 ÷ 10,000 = ${JUNE.activity}%, and this is 96% × 95% × 105%.`,
      '',
      `In rupees: ₹ 8,00,000 × (95.76% − 100%) = ₹ 33,920 adverse. The table shows who brought which part.`,
    ].join('\n'),
    table: {
      head: ['Step', 'Hours', 'Ratio', 'Fixed overhead variance (₹)'],
      rows: [
        ['Budget to days worked', '10,000 to 9,600', `Calendar ${JUNE.calendar}%`, col(JUNE_RUPEES.calendar)],
        ['Days to hours worked', '9,600 to 9,120', `Capacity ${JUNE.capacity}%`, col(JUNE_RUPEES.capacity)],
        ['Hours worked to output', '9,120 to 9,576', `Efficiency ${JUNE.efficiency}%`, col(JUNE_RUPEES.efficiency)],
        ['All', '10,000 to 9,576', `Activity ${JUNE.activity}%`, col(JUNE_RUPEES.volume)],
      ],
    },
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'example',
    title: 'Worked example: two quicker shops, one slower firm',
    md: [
      'The board of a maker of doors sees that the efficiency ratio of the firm fell from 102.5% to 93.88%. It wants to cut the bonus in both shops. Look at the shops first.',
      '',
      '**Both shops became quicker.** But hours moved from the shop with the high ratio to the one with the low ratio. A joint ratio is all standard hours ÷ all hours worked. It is never the plain average, and it also moves when the hours move.',
    ].join('\n'),
    table: {
      head: ['Shop', 'Hours worked', 'Standard hours', 'Efficiency ratio'],
      rows: [
        ['Sawing, May', '6,000', '6,600', '110%'], ['Fitting, May', '2,000', '1,600', '80%'], ['Firm, May', '8,000', '8,200', '102.5%'],
        ['Sawing, June', '3,000', '3,360', '112%'], ['Fitting, June', '5,000', '4,150', '83%'], ['Firm, June', '8,000', '7,510', '93.88%'],
      ],
    },
  },
  {
    type: 'steps',
    title: 'How to plan a profit',
    steps: [
      { title: 'Set the goal', md: 'Owners’ capital × the return they want. If the return is after tax, divide by (1 − tax rate). Then add interest. Example: 18% on ₹ 50,00,000 = ₹ 9,00,000, before tax.' },
      { title: 'Estimate the sales', md: 'Units and prices that the market will take, and that the plant can make.' },
      { title: 'Estimate the costs', md: 'Standard cost × units for the variable part, and budgets for the fixed part. Mark the spending that can be chosen freely, such as research, training or advertising. It is called **discretionary cost**.' },
      { title: 'Find the gap', md: `20,000 lunch boxes × (₹ 250 − ₹ 170) − ₹ 10,00,000 = ${r(PLANNED)}. The gap is ${r(GOAL - PLANNED)}.` },
      { title: 'Work out each measure, and then the chosen ones together', md: `Price ₹ 270 with 5% fewer boxes: ${r(DEARER)}, so the gap is closed. Volume alone: ${n(UNITS_NEEDED)} boxes are needed. Can the plant make them? Pace from 90% to 100%: wages of ₹ 45 a box fall to ₹ 40.50, and the profit rises to ${r(QUICKER)}.` },
      { title: 'Turn the plan into budgets, and follow it', md: 'Each department gets its part. Compare monthly, so that a new gap is seen while it can still be closed. This is **profit control**.' },
    ],
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'table',
    table: {
      caption: 'Two systems that serve one plan',
      head: ['Point', 'Budgetary control', 'Standard costing'],
      rows: [
        ['Thinks in', 'Totals for a period', 'Cost of one unit'],
        ['Covers', 'All parts of the firm: sales, cash, research, capital spending', 'Mainly costs of work that repeats'],
        ['Rests on', 'Forecasts and plans', 'A study of what the work should take'],
        ['Shows', 'Whether a department kept to its sum', 'Why a cost differs: price, usage, rate, pace'],
        ['Can stand alone?', 'Yes, also without standards', 'Yes, but without budgets there is no plan for the whole firm'],
        ['Weak where', 'Estimates are poor, or people treat the budget as a sum that must be spent', 'Products and methods change often, or standards are old or out of reach'],
        ['Common to both', 'Figures set in advance, comparison, prompt reports', 'Someone who answers for each gap'],
      ],
    },
  },
  {
    type: 'why',
    md: [
      '**Why ratios as well as variances?**',
      'A variance of ₹ 40,000 says little if you do not know the size of the month. A ratio of 95% can be compared with last month, with another shop or with another firm. So ratios show a **trend**, and variances show what it costs.',
      '',
      'But a ratio never tells the cause. A capacity ratio of 80% may come from missing orders, broken machines or absent people. Three departments would have to act. So read the ratios first, then ask what happened, and only then ask who should do something.',
    ].join('\n'),
  },
];

// ---------------------------------------------------------------- cards

const card = cardMaker(T);

const cards = [
  card('c1', 'Activity ratio', 'Standard hours of the output ÷ budgeted hours × 100. It is calendar × capacity × efficiency.', '96% × 95% × 105% = 95.76%.', 'Adding the gaps from 100%.'),
  card('c1', 'Efficiency ratio', 'Standard hours of the output ÷ hours worked × 100. It measures the pace.', '9,576 ÷ 9,120 = 105%.', 'Dividing by the budgeted hours.'),
  card('c1', 'Capacity ratio, or capacity utilisation ratio', 'Hours worked ÷ budgeted hours × 100. If the calendar is shown apart, take the budgeted hours of the days worked.', '9,120 ÷ 9,600 = 95%.', 'Counting lost days twice.'),
  card('c2', 'Calendar ratio', 'Days worked ÷ days in the budget × 100.', '24 ÷ 25 = 96%.', 'Blaming the works for a public holiday.'),
  card('c2', 'Capacity usage ratio', 'Budgeted hours ÷ most hours possible × 100. It shows how much of the plant the budget wants to use.', '10,000 ÷ 12,500 = 80%.', 'Reading it as a result of the month.'),
  card('c2', 'Idle time ratio', 'Idle hours ÷ budgeted hours × 100. Some firms use the hours paid as the base, so state it.', '500 ÷ 10,000 = 5%.', 'Hiding idle time in the efficiency ratio.'),
  card('c3', 'Volume variance from the activity ratio', 'Budgeted fixed overheads × (activity ratio − 100%).', '₹ 8,00,000 × (95.76% − 100%) = ₹ 33,920 adverse.', 'Using the efficiency ratio.'),
  card('c3', 'Base of each ratio in rupees', 'Calendar: the budget. Capacity: the budget × calendar ratio. Efficiency: that × capacity ratio.', '5% of ₹ 7,68,000 = ₹ 38,400 for capacity.', 'Taking each percentage on the whole budget.'),
  card('c3', 'People needed for an order', 'Standard hours ÷ efficiency ratio ÷ share of paid hours that is worked ÷ hours of one person.', '3,600 ÷ 90% ÷ 80% = 5,000 paid hours.', 'Multiplying by the ratios.'),
  card('c3', 'Cost ratio', 'Actual cost ÷ standard cost of the output. It brings stock from standard to actual cost.', 'Ratio 105%: ₹ 2,00,000 becomes ₹ 2,10,000.', 'Charging all variances to the stock.'),
  card('c4', 'One efficiency ratio for several shops', 'All standard hours ÷ all hours worked. It moves with the pace and with the split of the hours.', 'Both shops quicker, firm 102.5% to 93.88%.', 'Taking the plain average.'),
  card('c4', 'Efficiency far above 100% for months', 'Check the standard time first. Then ask whether only good units are counted.', '140% in one shop, 100% in all others.', 'Paying a bonus on a loose standard.'),
  card('c5', 'Steps of profit planning', 'Goal, expected sales, costs, planned profit, gap, measures, budgets, control.', 'Goal ₹ 9,00,000, plan ₹ 6,00,000: gap ₹ 3,00,000.', 'Starting from last year’s costs.'),
  card('c5', 'Profit goal from a return after tax', 'Capital × return ÷ (1 − tax rate). Add interest for the profit before interest and tax.', '₹ 9,00,000 ÷ 75% = ₹ 12,00,000.', 'Adding the tax rate on top of the profit after tax.'),
  card('c6', 'Wages at another efficiency ratio', 'Wages × old ratio ÷ new ratio, if people are paid by the hour.', '₹ 45 × 90 ÷ 100 = ₹ 40.50.', 'Cutting wages by the points gained.'),
  card('c6', 'Two measures at once', 'Work out the plan anew with both changes. Gains cannot simply be added.', '₹ 4.50 a box on 19,000 boxes, not on 20,000.', 'Adding the gains worked out one by one.'),
  card('c7', 'Budget or standard?', 'A budget is a total for a period and covers the whole firm. A standard is the cost of one unit.', 'Cash for May: budget. 2 kg a unit: standard.', 'Taking the two words for one thing.'),
  card('c7', 'Limits of standard costing', 'Standards are dear to set, grow old, and discourage people if they are out of reach. They suit work that repeats.', 'A repair shop has few standard jobs.', 'Keeping a standard because it is there.'),
];

// ---------------------------------------------------------------- hand-written questions

const written: WrittenQuestion[] = [
  {
    conceptId: 'c1',
    difficulty: 'easy',
    text: 'A works had budgeted 5,000 hours. It worked 4,500 hours and made goods worth 4,950 standard hours. Which set of ratios is right?',
    conventions: ['The number of days was that of the budget.'],
    hints: ['Which two counts does each ratio compare?'],
    working: 'Capacity 4,500 ÷ 5,000 = 90%. Efficiency 4,950 ÷ 4,500 = 110%. Activity 4,950 ÷ 5,000 = 99%.',
    explanation: 'Capacity 90%, efficiency 110%, activity 99%. As a check, 90% × 110% = 99%.',
    choices: [
      ['Capacity 90%, efficiency 110%, activity 100%', 'Added the two ratios and took off 100.', 'The ratios multiply: 90% × 110% = 99%.', 'key'],
      ['Capacity 99%, efficiency 110%, activity 90%', 'Exchanged capacity and activity.', 'Capacity compares hours worked with the budget. Activity compares output with the budget.'],
      'Capacity 90%, efficiency 110%, activity 99%',
      ['Capacity 111.11%, efficiency 90.91%, activity 101.01%', 'Turned all the divisions round.', 'The budget is the base of capacity and activity, and hours worked the base of efficiency.'],
    ],
  },
  {
    conceptId: 'c2',
    difficulty: 'medium',
    text: 'A plant can run 20,000 hours a month. Its budget is for 12,000 hours, and it worked all of them at the standard pace. The board is glad about a capacity ratio, an efficiency ratio and an activity ratio of 100% each. What should it still ask?',
    hints: ['Against what are the three ratios measured?'],
    working: 'Capacity usage ratio: 12,000 ÷ 20,000 = 60%.',
    explanation: 'All three ratios use the budget as their yardstick. The budget itself leaves 40% of the plant idle. So the board should ask whether there is work for these hours, or whether a part of the plant could be let or sold.',
    choices: [
      ['Why 8,000 hours were lost in the month', 'Took planned idleness for a loss of the month.', 'The budget never held these hours.', 'key'],
      'Whether there is profitable work for the 40% that the budget leaves idle',
      ['How the pace could be raised to use the 8,000 hours', 'Expected a better pace to fill the plant.', 'A better pace needs fewer hours for the same output. Orders would fill the plant.'],
      ['Nothing, as no ratio can be better than 100%', 'Took 100% for the best that is possible.', 'It only says that the month was like the budget.'],
    ],
  },
  {
    conceptId: 'c3',
    difficulty: 'medium',
    text: 'A works has budgeted fixed overheads of ₹ 10,00,000. The calendar ratio of a month is 90%, the capacity ratio on the days worked 100% and the efficiency ratio 110%. What are the calendar and the efficiency variance?',
    hints: ['On which sum does the efficiency ratio work?'],
    working: 'Calendar: 10% of ₹ 10,00,000 = ₹ 1,00,000 adverse. Overheads of the hours worked: ₹ 9,00,000. Efficiency: 10% of ₹ 9,00,000 = ₹ 90,000 favourable.',
    explanation: 'The good pace could work only on the 90% of the hours that were left. So ₹ 90,000 come back, and ₹ 10,000 are missing in all: the activity ratio is 99%.',
    choices: [
      ['₹ 1,00,000 adverse and ₹ 1,00,000 favourable', 'Took both percentages on the whole budget.', 'The efficiency ratio is measured on the hours worked.', 'key'],
      ['₹ 90,000 adverse and ₹ 1,10,000 favourable', 'Took the ratios themselves for the variances.', 'The gap from 100% counts.'],
      ['₹ 1,00,000 favourable and ₹ 90,000 adverse', 'Turned the directions round.', 'Fewer days absorb less, and a better pace absorbs more.'],
      '₹ 1,00,000 adverse and ₹ 90,000 favourable',
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'complex',
    text: 'A plan of 10,000 units at ₹ 100, with a variable cost of ₹ 60 and fixed cost of ₹ 3,00,000, misses the goal of ₹ 1,60,000. The sales head offers to spend ₹ 50,000 on advertising, which should bring 2,000 further units. The plant can make 11,500 units. A supplier would make the rest for ₹ 85 each. What does the offer bring?',
    hints: ['How many of the further units can the plant make itself?'],
    working: 'Own units: 1,500 × ₹ 40 = ₹ 60,000. Bought units: 500 × ₹ 15 = ₹ 7,500. Less ₹ 50,000. Net ₹ 17,500. The plan shows ₹ 1,00,000.',
    explanation: 'It brings ₹ 17,500, far less than the gap of ₹ 60,000. The limit of the plant takes away most of the gain on the last 500 units.',
    choices: [
      ['₹ 30,000, as each of the 2,000 units brings ₹ 40', 'Forgot the limit of the plant.', '500 of the units must be bought at ₹ 85.', 'key'],
      '₹ 17,500, and most of the gap stays open',
      ['₹ 67,500, and the gap is closed', 'Left out the cost of advertising.', 'The ₹ 50,000 are spent only for these units.'],
      ['₹ 10,000, as the 500 units above the limit cannot be sold', 'Gave up the bought units.', 'They still bring ₹ 15 each.'],
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'complex',
    text: 'A firm that repairs old clocks has no two jobs alike. An adviser proposes standard costing for every job and no budgets, “as standards give the finer control”. What is the best answer?',
    hints: ['When is a standard worth the work of setting it?'],
    working: 'Standards rest on work that repeats. Budgets for a period can be set in any firm.',
    explanation: 'A standard for a job that comes once costs more than it brings. Budgets for wages, parts, rent and cash, and an estimate for each larger job, suit this firm better.',
    choices: [
      ['The adviser is right, as standards split each gap by cause', 'Looked at the gain and not at the work.', 'A new standard for each job would be used only once.', 'key'],
      ['Neither system suits a firm without a product of its own', 'Took budgets for a tool of factories only.', 'Spending and cash can be planned in any firm.'],
      'Budgets for the period suit it better, as its jobs do not repeat',
      ['Both are needed, as budgets cannot be made without standards', 'Tied the two systems together.', 'Budgetary control can also run without standards.'],
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

// ---------------------------------------------------------------- ladder

const ladder = [
  lessonLevel(T, 1, 'Lesson: from hours to a profit plan'),
  cardsLevel(T, 2, 'Cards: ratios, plans and budgets'),
  questionLevel(T, 3, 'recognition', 'Which ratio, which system?', 10, 0.8, {
    templateIds: ['K31.which-ratio-shows-it', 'K31.standard-costing-or-budgetary-control', 'K31.true-standards-and-budgets', 'K31.match-the-ratios'],
    handwrittenIds: hwIds(T, 1),
  }),
  questionLevel(T, 4, 'practice', 'First figures', 10, 0.7, { kinds: ['mcq'], difficulty: ['easy'] }),
  questionLevel(T, 5, 'guided', 'Ratios step by step', 8, 0.7, {
    templateIds: ['K31.efficiency-behind-the-activity', 'K31.calendar-ratio-of-the-month', 'K31.units-of-the-second-product', 'K31.wages-with-idle-time', 'K31.one-ratio-of-three-in-rupees'],
  }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Hours, wages and stock', 10, 0.7, {
    templateIds: ['K31.units-of-the-second-product', 'K31.wages-with-idle-time', 'K31.stock-by-the-cost-ratio', 'K31.match-the-ratios'],
    handwrittenIds: hwIds(T, 2, 3),
  }),
  questionLevel(T, 7, 'medium', 'A plan and its gap', 10, 0.7, {
    templateIds: ['K31.units-for-the-goal-beyond-a-limit', 'K31.price-that-reaches-the-goal', 'K31.true-profit-planning', 'K31.tf-closing-a-gap'],
  }),
  questionLevel(T, 8, 'complex', 'Harder questions', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 4, 5) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 180 }),
];

const glossary = [
  { term: 'Standard hour', definition: 'The amount of work that should be done in one hour. It measures different products in one unit.' },
  { term: 'Activity ratio', definition: 'Standard hours of the output ÷ budgeted hours, in per cent.' },
  { term: 'Capacity utilisation ratio', definition: 'Hours worked ÷ budgeted hours, in per cent. Often just called the capacity ratio.' },
  { term: 'Capacity usage ratio', definition: 'Budgeted hours ÷ the most hours possible, in per cent.' },
  { term: 'Calendar ratio', definition: 'Days worked ÷ days in the budget, in per cent.' },
  { term: 'Efficiency ratio', definition: 'Standard hours of the output ÷ hours worked, in per cent.' },
  { term: 'Idle time ratio', definition: 'Idle hours ÷ budgeted hours, in per cent, unless another base is stated.' },
  { term: 'Cost ratio', definition: 'Actual cost ÷ standard cost of the output. It turns values at standard cost into actual cost.' },
  { term: 'Profit planning', definition: 'Setting a profit goal and working out the sales, prices and costs that lead to it.' },
  { term: 'Profit control', definition: 'Comparing the profit with the plan during the year, and acting on the gap.' },
  { term: 'Discretionary cost', definition: 'Spending that managers can choose, such as research, training or advertising.' },
  { term: 'Budget centre', definition: 'A part of the firm with a budget of its own and one person who answers for it.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P16',
    unitId: 'P16-M5',
    unitTitle: 'Evaluating performance',
    title: 'Activity ratios, budgets and profit planning',
    summary:
      'Calendar, capacity, efficiency and activity ratios that multiply together, what each of them costs in rupees and what they hide. A yearly plan that starts from the profit wanted, the measures that close its gap, and what budgets and standards each do for it.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
