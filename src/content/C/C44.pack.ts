/**
 * C44 Forecasts, budgets and the budget process: the topic pack. From a sales forecast to a target, the reasons for
 * budgets, the key factor, people and papers, the budget period, conditions of success and behaviour. One example.
 */
import { formatRupees as r } from '@/engine/math/money';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from './costing.helpers';

const T = 'C44';

const concepts: Concept[] = [
  { id: 'c1', title: 'Forecast, budget and budgetary control', oneLiner: 'What may happen, what we mean to achieve, and how we steer towards it.', links: ['c2', 'c3'] },
  { id: 'c2', title: 'Why firms make budgets', oneLiner: 'To plan, to fit plans together, to tell, to judge and to hand over.', links: ['c1', 'c7'] },
  { id: 'c3', title: 'Forecasting sales', oneLiner: 'Trend, seasons, staff, buyers, trials: each method has its weak side.', links: ['c1', 'c4'] },
  { id: 'c4', title: 'The key factor and the level of activity', oneLiner: 'The tightest limit is budgeted first, and it may change in the year.', links: ['c3', 'c5'] },
  { id: 'c5', title: 'People, papers and stages', oneLiner: 'Heads draft, the officer helps, the committee fits together and approves.', links: ['c4', 'c7'] },
  { id: 'c6', title: 'The budget period', oneLiner: 'As long as the business needs, split into parts short enough for control.', links: ['c5'] },
  { id: 'c7', title: 'What makes budgeting work', oneLiner: 'Support from the top, a part in the plan, fair targets and prompt reports.', links: ['c2', 'c8'] },
  { id: 'c8', title: 'How people behave under budgets', oneLiner: 'Slack, year-end spending and narrow targets can turn a budget against the firm.', links: ['c7'] },
];

// ---------------------------------------------------------------- the worked example

export const LAST = 20_000;
export const GROWTH = 10;
/** Usual share of each quarter, in per cent. */
export const SHARES = [10, 15, 40, 35] as const;
export const PLAN = { contribution: 150, fixed: 2_400_000, profit: 1_200_000, cotton: 8000, perQuilt: 4 } as const;
export const FORECAST = (LAST * (100 + GROWTH)) / 100;
export const TARGET = (PLAN.fixed + PLAN.profit) / PLAN.contribution;
const n = (x: number) => r(x).replace('₹ ', '');
const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c1',
    difficulty: 'medium',
    text: 'The forecast of Vindhya Quilts is 22,000 quilts and its budget is 24,000. The sales manager asks which of the two figures is wrong. What is the best reply?',
    hints: ['What is each of the two figures for?'],
    working: 'The forecast says what is likely without special effort. The budget says what the firm means to reach, and holds the steps that lead there.',
    explanation: 'Neither. The two answer different questions, and the gap of 2,000 quilts shows how much has to be done.',
    choices: [
      ['The budget, as it must be equal to the forecast', 'Took a budget for a copy of the forecast.', 'A budget may go beyond it, if there is a plan for the difference.', 'key'],
      ['The forecast, as it should have shown the target', 'Turned a wish into a forecast.', 'A forecast that is bent to please is of no use.'],
      'Neither, as the gap shows what has to be done',
      ['Both, and their average should be used', 'Mixed the two figures.', 'A figure of 23,000 is neither what is likely nor what is wanted.'],
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'medium',
    text: 'In the first quarter Vindhya Quilts could sell 2,400 quilts, but only 8,000 kg of cotton can be had, and a quilt takes 4 kg. The machines can make 6,000. What should be budgeted first for this quarter?',
    hints: ['How many quilts does each of the three limits allow?'],
    working: 'Cotton allows 8,000 ÷ 4 = 2,000 quilts, demand 2,400 and the machines 6,000. The smallest figure rules.',
    explanation: 'The use of cotton. It allows only 2,000 quilts, so sales and output have to follow it.',
    choices: [
      ['Sales, as sales always come first', 'Held on to the usual order.', 'Sales come first only when demand is the limit.', 'key'],
      'The use of cotton, as it allows the fewest quilts',
      ['The machines, as they cost the most', 'Went by cost and not by the limit.', 'They allow 6,000 quilts and hold nothing back.'],
      ['Cash, as every purchase needs money', 'Took a budget that follows from the others.', 'Nothing here says that money is short.'],
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**From a guess to a promise**',
      `Vindhya Quilts sold ${n(LAST)} quilts last year. How many will it sell next year? The honest answer is a **forecast**: what is likely, if nothing special is done. How many does it **want** to sell, who will see to it, and with what money? That is a **budget**: a plan in figures, approved before the period begins. And when the months go by, somebody compares results with the plan and acts on the gaps. That is **budgetary control**.`,
      '',
      'Paper 8 showed what these words mean. Here the question is how a good budget comes about, and why some budgets fail although every sum in them is right.',
      '',
      '**Why take the trouble?**',
      '- Managers have to **think ahead** and put aims into figures.',
      '- Plans are **fitted together**: the works make what the sales side can sell.',
      '- Everybody **knows** what is expected, and results can be judged fairly.',
      '- Scarce money, material and time go where they do most good.',
      '- The top can **hand over** decisions, because the plan sets the limits.',
    ].join('\n'),
  },
  {
    type: 'table',
    table: {
      caption: 'Forecast and budget',
      head: ['Point', 'Forecast', 'Budget'],
      rows: [
        ['Question', 'What is likely to happen?', 'What do we mean to achieve?'],
        ['Subject', 'Also events outside the firm, such as rain or prices', 'Only what the firm itself does'],
        ['Duty', 'Binds nobody', 'Names who is to do it'],
        ['Order', 'Comes first', 'Rests on forecasts'],
        ['Later use', 'Is renewed when news comes in', 'Is compared with results, and gaps are explained'],
      ],
    },
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'example',
    title: 'Worked example: from forecast to target',
    md: [
      `**Year.** Sales have grown by about ${GROWTH}% a year: ${n(LAST)} × 110% = **${n(FORECAST)} quilts**.`,
      '**Quarters.** Few people buy quilts in summer, so each quarter gets its usual share and not a fourth.',
      `**Target.** The directors want a profit of ${r(PLAN.profit)}. Fixed costs are ${r(PLAN.fixed)} and a quilt brings a contribution of ${r(PLAN.contribution)}. Needed: ${r(PLAN.fixed + PLAN.profit)} ÷ ${r(PLAN.contribution)} = **${n(TARGET)} quilts**.`,
      `**Gap.** ${n(TARGET)} − ${n(FORECAST)} = ${n(TARGET - FORECAST)} quilts. A sales budget of ${n(TARGET)} is honest only if it says how they will be sold, for example through a new dealer, and what that costs.`,
    ].join('\n\n'),
    table: {
      caption: 'Forecast by quarters',
      head: ['Quarter', 'Usual share', 'Forecast (quilts)'],
      rows: [...SHARES.map((s, i) => [['April to June', 'July to September', 'October to December', 'January to March'][i] as string, `${s}%`, n((FORECAST * s) / 100)]), ['Year', '100%', n(FORECAST)]],
    },
  },
  {
    type: 'steps',
    title: 'The budget process',
    steps: [
      { title: 'Aims', md: 'The directors say where the firm shall go: growth, profit, new markets.' },
      { title: 'Forecasts', md: 'Sales are estimated from several sides: the **trend** of past years, the **sales staff** (corrected for those who always hope too much), a **survey** of buyers, a **trial** in one town, or a **link** with another figure, such as weddings. No method is safe, so two are better than one.' },
      { title: 'Key factor', md: `What holds the firm back? For most firms it is demand. In the first quarter Vindhya Quilts gets only ${n(PLAN.cotton)} kg of cotton at ${PLAN.perQuilt} kg a quilt, so cotton is the limit then, and demand later. The limit fixes the **level of activity** on which all budgets rest.` },
      { title: 'Drafts', md: 'The head of each budget centre puts the plans of that part of the firm into figures. The **budget officer** helps with forms, dates and past figures, but does not write the budgets.' },
      { title: 'Fitting together', md: 'The **budget committee**, made up of the heads of departments under the chief executive, compares the drafts, settles conflicts and sends back what does not fit.' },
      { title: 'Approval', md: 'The drafts become one plan, the master budget, and the board adopts it before the year begins.' },
      { title: 'Follow-up', md: 'Prompt reports show the gaps. Managers explain and act. If the ground has shifted, the plan is revised.' },
    ],
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'text',
    md: [
      '**How long is a budget period?**',
      'It depends on the business. Plans for new plant or research cover several years. Sales and costs are usually planned for the accounting year and split into months. Cash may need weeks. A long trade cycle asks for a long period, and quickly changing demand for a short one. A **rolling budget** adds a new month whenever one has passed, so it always looks equally far ahead.',
      '',
      '**What makes it work?**',
      '- The **top** takes the budget seriously and keeps to it.',
      '- Those who carry out a budget **take part** in making it. This is **participative** budgeting, from the bottom up. The opposite is an **imposed** budget, which comes down from the top.',
      '- Duties are clear. An organisation chart shows who answers for what, and a **budget manual** sets out rules, forms and dates.',
      '- Targets can be reached, but only with effort.',
      '- Reports come soon enough to act on, and show the large gaps first. They follow above all the **critical success factors**, the few things that must go right if the firm is to do well.',
      '- Where there are standard costs, budgets are built on them.',
    ].join('\n'),
  },
  {
    type: 'text',
    md: [
      '**How budgets go wrong**',
      'People are judged by budgets, so they protect themselves.',
      '- **Slack.** A manager plans costs too high or sales too low, to have an easy target.',
      '- **Year-end spending.** If unspent money is taken away, it is spent, needed or not.',
      '- **Narrow targets.** A buyer keeps the purchase budget with poor cotton, and the works pay for it.',
      '- **Unfair blame.** A foreman has to answer for a rent that the head office has set.',
      '',
      'The cure is **goal congruence**: rules under which a manager who does well personally also does well for the firm. Taking part, fair targets, and judging people only on what they control all help. But taking part has a risk of its own: those who write their own targets can hide slack in them, so the committee has to ask questions.',
      '',
      'Some firms go further, **beyond budgeting**. They give up the fixed yearly budget, steer by rolling forecasts, and let the people close to the customers decide more.',
    ].join('\n'),
  },
  {
    type: 'why',
    md: [
      '**Why not simply add 10% to last year?**',
      'It is quick, and many firms do it. But last year’s figures hold last year’s waste, and the 10% goes on top of it. It also says nothing about whether cotton, machines and money are enough for the new level. The worth of a budget lies less in the final sheet than in the questions that people have to answer on the way.',
    ].join('\n'),
  },
];

// ---------------------------------------------------------------- cards

const card = cardMaker(T);

const cards = [
  card('c1', 'Forecast or budget?', 'A forecast says what is likely and binds nobody. A budget says what the firm means to achieve and who will see to it.', 'Likely: 22,000 quilts. Planned: 24,000.', 'Bending the forecast until it fits the wish.'),
  card('c1', 'Budget and budgetary control', 'The budget is the plan. Budgetary control compares results with it, asks for reasons and acts.', 'Sales behind plan in May: two people move to the weak region.', 'Thinking that control ends with a report.'),
  card('c1', 'The gap between forecast and target', '(Fixed costs + wanted profit) ÷ contribution a unit − units forecast.', '₹ 36,00,000 ÷ ₹ 150 − 22,000 = 2,000 quilts.', 'Leaving out the fixed costs.'),
  card('c2', 'Five reasons for budgets', 'Think ahead, fit plans together, tell people what is expected, judge results, and hand over decisions.', 'The works make in June what will be sold in July.', 'Seeing only a means to cut costs.'),
  card('c2', 'Must a budget be in rupees?', 'No. It may be in units, hours or kilograms, and often is before it is turned into money.', 'Labour budget: 12,000 hours.', 'Leaving out plans that have no price yet.'),
  card('c3', 'Forecast for a season', 'Last year × (100% + growth) × usual share of the season.', '20,000 × 110% × 40% = 8,800 quilts.', 'Giving every quarter one fourth.'),
  card('c3', 'Estimates of the sales staff', 'They know the buyers, but may be too hopeful, or too careful if a bonus hangs on the plan. Correct them by past experience.', 'Estimate 5,000, usually 90% reached: 4,500.', 'Adding the estimates as they stand.'),
  card('c3', 'Forecast error', 'Difference between forecast and actual, as a percentage of the base that is stated.', 'Forecast 2,400, actual 2,500: 100 ÷ 2,500 = 4% of actual sales.', 'Not saying on which figure the percentage is taken.'),
  card('c3', 'Forecasting a new product', 'There is no past to go by. Ask buyers, or sell it in one town first.', 'A light quilt is tried in Indore for two months.', 'Using the trend of a different product.'),
  card('c4', 'Key factor', 'The factor that limits what the firm can do. Its budget is made first.', 'Cotton for 2,000 quilts, buyers for 2,400: cotton.', 'Always starting with sales.'),
  card('c4', 'Can the key factor change?', 'Yes. When one limit is lifted, the next tightest takes its place. Plan each part of the year by its own limit.', 'Cotton in the first quarter, demand after that.', 'Using one limit for the whole year.'),
  card('c5', 'Who does what?', 'Heads of budget centres draft. The budget officer helps and brings together. The committee fits together, and the board approves.', 'The officer sends the forms, and not the figures.', 'Letting the accounts office write all the budgets.'),
  card('c5', 'Budget manual', 'The written rules of the process: duties, forms, dates, codes and reports.', 'Drafts are due on 15 January, on form B2.', 'Taking it for the budget itself.'),
  card('c6', 'What fixes the budget period?', 'Kind of business and of budget, pattern of demand, length of the trade cycle, the accounting year, finance and the need for control.', 'New plant: five years. Cash: weeks.', 'Saying that it must be one year.'),
  card('c6', 'Rolling budget', 'When a month has passed, a new one is added at the end. The plan always looks equally far ahead.', 'At the end of April, next April is added.', 'Taking it for a budget by months.'),
  card('c7', 'Conditions of good budgeting', 'Support from the top, a part in the plan, clear duties, fair targets, prompt reports, a link with standard costs.', 'April’s report arrives in the first week of May.', 'Trusting that correct sums are enough.'),
  card('c7', 'Critical success factors', 'The few things that must go right if the firm is to do well. Reports should follow them first.', 'A courier firm: parcels on time, parcels lost.', 'Reporting on everything with equal weight.'),
  card('c8', 'Participative or imposed?', 'Participative: those who carry out the budget help to make it. Imposed: it comes down from the top.', 'Branch heads draft, and the committee asks questions.', 'Thinking that taking part removes slack.'),
  card('c8', 'Beyond budgeting', 'No fixed yearly budget. Rolling forecasts guide the firm, and those close to the customers decide more.', 'A bank gives its branches the decision on small loans.', 'Taking it for a firm without plans.'),
  card('c8', 'Budget slack', 'A cushion hidden in the plan: costs too high or sales too low.', 'Expected 9,000, planned 7,500.', 'Praising the manager for beating the plan.'),
  card('c8', 'Goal congruence', 'What is good for the manager is also good for the firm.', 'The buyer is judged by price **and** waste.', 'Judging each department by one figure only.'),
];

// ---------------------------------------------------------------- hand-written questions

const written: WrittenQuestion[] = [
  {
    conceptId: 'c5',
    difficulty: 'easy',
    text: 'The new budget officer of a firm writes the budgets of all departments in a week, “to save the heads the trouble”. What is wrong with that?',
    hints: ['Who has to live with the figures, and who knows the work?'],
    working: 'Budgets are to be drafted by those who carry them out. The officer supplies forms, dates and past figures and puts the drafts together.',
    explanation: 'The heads know the work, and they will not feel bound by figures on which they had no say.',
    choices: [
      ['Nothing, as writing budgets is the task of the officer', 'Took the officer for the writer of the budgets.', 'The officer runs the process and does not write the plans.', 'key'],
      ['Budgets should be written by the board', 'Moved the task to the top.', 'The board sets the aims and approves the plan.'],
      'The heads know the work and will not feel bound',
      ['A week is too short for the sums', 'Saw only the time.', 'With more time the plans would still be those of an outsider.'],
    ],
  },
  {
    conceptId: 'c3',
    difficulty: 'medium',
    text: 'A sales manager is paid a bonus for every unit sold above the budget. The firm uses the manager’s own estimate as the budget. In which direction is the estimate likely to be wrong, and what helps?',
    hints: ['Which figure makes the bonus easy to earn?'],
    working: 'A low budget brings a high bonus. The estimate will tend to be too low, so it should be compared with past sales, a trend or a survey.',
    explanation: 'It is likely to be too low. A second source, such as the trend, shows how much is hidden.',
    choices: [
      ['Too high, and the figure should be cut by a tenth', 'Thought only of hopeful sellers.', 'Here a high figure would cost the manager the bonus.', 'key'],
      'Too low, and it should be compared with a second source',
      ['In neither, as the manager knows the market best', 'Took knowledge for honesty.', 'The bonus gives a reason to hide some of that knowledge.'],
      ['Too low, and the manager should no longer be asked', 'Gave up the best source.', 'The manager’s knowledge is needed. It only has to be checked.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'medium',
    text: 'A maker of school uniforms has its rush in May and June. The budget for the year is ₹ 60,00,000 of sales, and for control each month is given ₹ 5,00,000. In August the manager is blamed for sales of ₹ 2,00,000. What should be changed first?',
    hints: ['Is ₹ 5,00,000 a fair target for August?'],
    working: '₹ 60,00,000 ÷ 12 = ₹ 5,00,000 ignores the seasons. August may be a normal month with ₹ 2,00,000.',
    explanation: 'The split of the year. Each month should get its usual share, and only then does a gap mean anything.',
    choices: [
      ['The manager, who missed the target by 60%', 'Trusted the target without a look at it.', 'August is a quiet month for uniforms, so ₹ 5,00,000 was never a fair target.', 'key'],
      ['The budget for the year, which is too high', 'Changed the total in place of the split.', 'One quiet month does not show that the year will fail.'],
      ['The budget period, which should be five years', 'Took a longer period for a cure.', 'The seasons would be hidden even more.'],
      'The split of the year, which ignores the seasons',
    ],
  },
  {
    conceptId: 'c8',
    difficulty: 'complex',
    text: 'The purchase budget of a firm is met: ₹ 40,000 was saved with cheaper leather. In the same month the works lost ₹ 65,000 through waste and slow work on it. The buyer is praised, and the works manager is asked to explain. Which change to the system would help most?',
    hints: ['Why was the cheap leather a good choice for the buyer?'],
    working: 'Saved 40,000, lost 65,000: the firm is worse off by ₹ 25,000. The buyer is judged by the price alone and so had a reason to do it.',
    explanation: 'Judge the buyer by the waste as well as by the price. Then what is good for the buyer is also good for the firm.',
    choices: [
      ['A tighter usage budget for the works', 'Pressed the wrong department.', 'The works did not choose the leather.', 'key'],
      'A buyer’s target that counts waste as well as price',
      ['A higher purchase budget for the buyer', 'Thought that more money leads to better leather.', 'The buyer would still be praised for the lowest price.'],
      ['An end to budgets for both departments', 'Threw out the plan with the fault.', 'The target was too narrow. The idea of a plan was not wrong.'],
    ],
  },
  {
    conceptId: 'c1',
    difficulty: 'complex',
    text: 'In October a firm sees that it will sell 18,000 units this year and not the 20,000 in its budget. What should it do with the two figures?',
    hints: ['Which figure helps to order material for November, and which one helps to judge the year?'],
    working: 'The new forecast of 18,000 guides purchases, staff and cash from now on. The budget of 20,000 stays as the measure, and the gap of 2,000 has to be explained.',
    explanation: 'It keeps both. The forecast is for steering in the months that are left, and the budget for judging what became of the plan.',
    choices: [
      ['Replace the budget by 18,000, so that the gap goes away', 'Removed the measure.', 'Then nobody would ask why 2,000 units were lost.', 'key'],
      ['Buy material for 20,000, as the budget has been approved', 'Followed the plan against better knowledge.', 'The goods would lie in the store.'],
      'Act on 18,000 and explain the gap against 20,000',
      ['Wait until March, as a budget is for a whole year', 'Took the end of the year for the time to act.', 'By then nothing can be changed.'],
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'medium',
    text: 'The directors of a courier firm receive a budget report of 80 pages every month and hardly read it. Customers leave because parcels arrive late, which the report mentions only near its end. What should the firm do first?',
    hints: ['Which few things decide whether this firm does well?'],
    working: 'Customers stay if parcels arrive in time and in one piece. Such critical success factors belong on the first page, with the large gaps. The rest can follow for those who need it.',
    explanation: 'Name the few things that must go right, and report on them first. They are the critical success factors.',
    choices: [
      ['Send the same report to more of its managers', 'Spread the paper wider.', 'More readers do not make 80 pages easier to use.', 'key'],
      ['Leave late parcels out, as they are not in rupees', 'Took a budget report for a list of amounts.', 'Late parcels cost the firm its customers. They matter most here.'],
      'Report first on the few things that must go right',
      ['Prepare the same report only once in a year', 'Cut the number of reports and not their length.', 'Then late parcels would come to light even later.'],
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

// ---------------------------------------------------------------- ladder

const ladder = [
  lessonLevel(T, 1, 'Lesson: from a guess to a promise'),
  cardsLevel(T, 2, 'Cards: words of the budget process'),
  questionLevel(T, 3, 'recognition', 'Name it', 10, 0.8, {
    templateIds: ['C44.forecast-budget-or-control', 'C44.true-why-firms-budget', 'C44.which-period-fits', 'C44.tf-key-factor'],
    handwrittenIds: hwIds(T, 1),
  }),
  questionLevel(T, 4, 'practice', 'First steps', 10, 0.7, { kinds: ['mcq'], difficulty: ['easy'] }),
  questionLevel(T, 5, 'guided', 'Forecasts in figures', 8, 0.7, {
    templateIds: ['C44.forecast-of-a-quarter', 'C44.size-of-a-forecast-error', 'C44.estimates-of-the-sales-staff', 'C44.forecast-from-the-average-rise'],
  }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Methods, people and period', 10, 0.7, {
    templateIds: ['C44.match-the-objective', 'C44.match-the-forecasting-method', 'C44.true-who-does-what', 'C44.true-budget-period', 'C44.tf-key-factor'],
    handwrittenIds: hwIds(T, 2, 3),
  }),
  questionLevel(T, 7, 'medium', 'What makes it work', 10, 0.7, {
    templateIds: ['C44.what-the-system-lacks', 'C44.true-people-and-targets', 'C44.estimates-of-the-sales-staff'],
    handwrittenIds: hwIds(T, 6),
  }),
  questionLevel(T, 8, 'complex', 'Harder questions', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 4, 5) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 180 }),
];

const glossary = [
  { term: 'Sales forecast', definition: 'An estimate of the sales that are likely, if nothing special is done.' },
  { term: 'Budget', definition: 'A plan in figures for a coming period, approved in advance, with a person to answer for it.' },
  { term: 'Budgetary control', definition: 'Steering by budgets: results are compared with the plan, and gaps lead to action.' },
  { term: 'Forecast error', definition: 'The difference between what was forecast and what happened.' },
  { term: 'Key factor', definition: 'The factor that limits the activity of a firm in a period; also called limiting or principal budget factor.' },
  { term: 'Budget centre', definition: 'A part of the firm with a budget of its own and a person in charge.' },
  { term: 'Budget committee', definition: 'The heads of departments who fit the drafts together, usually led by the chief executive.' },
  { term: 'Budget officer', definition: 'The person who runs the budget process and helps the departments, without writing their plans.' },
  { term: 'Budget manual', definition: 'The written rules of the budget process: duties, forms and dates.' },
  { term: 'Rolling budget', definition: 'A budget to which a new month or quarter is added whenever one has passed; also called continuous budget.' },
  { term: 'Participative budgeting', definition: 'Budgeting in which those who carry out a budget help to prepare it; also called bottom-up budgeting.' },
  { term: 'Imposed budget', definition: 'A budget that is set at the top and handed down; also called top-down budget.' },
  { term: 'Critical success factors', definition: 'The few things that must go right if a firm is to do well.' },
  { term: 'Beyond budgeting', definition: 'Steering a firm by rolling forecasts and local decisions, without a fixed yearly budget.' },
  { term: 'Budget slack', definition: 'A margin hidden in a budget to make the target easy.' },
  { term: 'Goal congruence', definition: 'The state in which managers, by following their own aims, also serve those of the firm.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P12',
    unitId: 'P12-M7',
    unitTitle: 'Forecasting, budgeting and budgetary control',
    title: 'Forecasts, budgets and the budget process',
    summary:
      'How a forecast becomes a budget: reasons for budgeting, ways to forecast sales, the gap up to a target, the key factor and its changes, people and stages of the process, the budget period, conditions of success, and how people behave when they are judged by a budget.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
