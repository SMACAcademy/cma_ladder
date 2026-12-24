/**
 * C27 Budgets, budgetary control and flexible budgets: the topic pack. What a budget is and does, who runs the
 * system, the key factor, kinds of budget, fixed and flexible budgets, control ratios, zero-based and performance
 * budgeting, and budgetary control beside standard costing.
 */
import { toDecimals } from '@/engine/math/round';
import { allowance, controlRatios, splitCost, type CostLine } from '@/engine/costing/budget';
import { formatRupees as r } from '@/engine/math/money';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from './costing.helpers';

const T = 'C27';

const concepts: Concept[] = [
  { id: 'c1', title: 'Budget and budgetary control', oneLiner: 'A budget is a target set in advance for a period; budgetary control keeps comparing results with it and acts on the gap.', links: ['c2', 'c8'] },
  { id: 'c2', title: 'Who runs the budget', oneLiner: 'A manual, a committee, an officer and budget centres run the system, and managers may be given a say in their figures.', links: ['c1', 'c3'] },
  { id: 'c3', title: 'The key factor', oneLiner: 'Whatever limits the firm most is budgeted first, and every other budget is fitted to it.', links: ['c2', 'c4'] },
  { id: 'c4', title: 'Kinds of budget', oneLiner: 'Budgets are sorted by time, by function, and by capacity, which means fixed or flexible.', links: ['c3', 'c5'] },
  { id: 'c5', title: 'Costs at each level of activity', oneLiner: 'A flexible budget keeps fixed cost in total, moves variable cost with output and splits every mixed cost.', links: ['c4', 'c6'] },
  { id: 'c6', title: 'Results against the flexible budget', oneLiner: 'Actual cost is compared with what was allowed for the output reached, and ratios show how hours were used.', links: ['c5', 'c8'] },
  { id: 'c7', title: 'Zero-based and performance budgeting', oneLiner: 'One method makes every activity justify its cost afresh; the other ties money to the results it must bring.', links: ['c1', 'c4'] },
  { id: 'c8', title: 'Gains, limits and standard costing', oneLiner: 'Budgets plan totals for the whole firm, standards the cost of a unit, and both work only as well as people use them.', links: ['c1', 'c6'] },
];

// ---------------------------------------------------------------- the worked example

/** Ketaki Umbrellas, July 2026: planned 10,000 umbrellas, made 8,000. */
export const PLAN = { planned: 10_000, made: 8000, hoursEach: 0.5, worked: 4200 } as const;
export const POWER: CostLine = splitCost({ activity: 6000, cost: 50_000 }, { activity: 9000, cost: 65_000 });
const LINES: { name: string; line: CostLine; actual: number }[] = [
  { name: 'Material', line: { fixed: 0, variable: 60 }, actual: 4_96_000 },
  { name: 'Wages', line: { fixed: 0, variable: 25 }, actual: 2_04_000 },
  { name: 'Power', line: POWER, actual: 58_500 },
  { name: 'Rent and supervision', line: { fixed: 1_50_000, variable: 0 }, actual: 1_51_000 },
];
const add = (f: (x: (typeof LINES)[number]) => number) => LINES.reduce((s, x) => s + f(x), 0);
export const TOTAL = { fixed: add((x) => allowance(x.line, PLAN.planned)), flexed: add((x) => allowance(x.line, PLAN.made)), actual: add((x) => x.actual) };
export const RATIOS = controlRatios({ budgeted: PLAN.planned * PLAN.hoursEach, worked: PLAN.worked, standard: PLAN.made * PLAN.hoursEach });

const n = (x: number) => r(x).replace('₹ ', '');
const way = (x: number) => (x === 0 ? 'Nil' : `${n(Math.abs(x))} ${x > 0 ? 'F' : 'A'}`);
const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c5',
    difficulty: 'easy',
    text: 'In the worked example, what should the flexible budget allow for power in a month with 9,500 umbrellas?',
    hints: ['Power has a fixed part and a rate for each umbrella.'],
    working: `${r(POWER.fixed)} + 9,500 × ${r(POWER.variable)} = ${r(allowance(POWER, 9500))}.`,
    explanation: `${r(allowance(POWER, 9500))}. Only the part that moves with output is multiplied by the number of umbrellas.`,
    choices: [
      ['₹ 66,500', 'Took the whole cost at ₹ 7 an umbrella.', 'The ₹ 7 for each umbrella at 10,000 holds a share of the fixed ₹ 20,000.', 'key'],
      ['₹ 47,500', 'Left out the fixed part.', 'It is allowed at every output.'],
      '₹ 67,500',
      ['₹ 70,000', 'Kept the figure for 10,000 umbrellas.', 'With 500 fewer umbrellas, ₹ 2,500 less power is allowed.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'medium',
    text: `Output in July was 80% of the plan, but the efficiency ratio was above 95%. What was the main reason why so few umbrellas were made?`,
    hints: ['Activity ratio = capacity ratio × efficiency ratio.'],
    working: 'Capacity ratio: 4,200 ÷ 5,000 = 84%. Efficiency: 4,000 ÷ 4,200 = 95.24%. The larger shortfall lies in the hours worked.',
    explanation: 'Too few hours were worked: 84% of those planned. The pace of work was only a little below standard.',
    choices: [
      ['The workers were slow', 'Blamed the pace of work.', 'They took 4,200 hours for work worth 4,000, which is close to standard.', 'key'],
      ['Too much was spent on wages', 'Mixed up money with hours.', 'The three ratios compare hours. They say nothing about pay.'],
      ['The standard time was set too low', 'Doubted the standard without evidence.', 'A standard that is too low would show in a poor efficiency ratio.'],
      'Too few hours were worked',
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**A plan with a price on it**',
      'Ketaki Umbrellas wants to be ready for the rains. How many umbrellas can it sell? How much cloth must it buy, and when will the money be needed? The answers, written down in units and rupees **before** the season, make a **budget**. It is not the same as a **forecast**. A forecast says what will probably happen. A budget says what the firm means to achieve, and names the person who will see to it.',
      '',
      '**Budgeting** is the work of preparing budgets. **Budgetary control** goes further: set a budget for each part of the firm, compare the results with it all the time, find the reason for each gap, act, and revise the budget if conditions have really changed.',
      '',
      'A budget helps a firm to **plan** ahead, to **coordinate** its departments, to **communicate** what is wanted, and to **control** and judge results.',
    ].join('\n'),
  },
  {
    type: 'text',
    md: [
      '**Who runs it**',
      '- A **budget centre** is a part of the firm, such as a shop or a sales region, with its own budget and a manager who answers for it, the **budget holder**.',
      '- The **budget committee** is the chief executive with the heads of the main functions. It settles conflicts and fits the budgets together.',
      '- The **budget officer** (budget controller), often a cost accountant, gathers the figures and assists the committee.',
      '- The **budget manual** is the written guide: aims, duties, forms, dates and procedure.',
      '- The **budget period** is the time covered, often a year, cut into shorter control periods such as months.',
      '',
      'If allowances are fixed at the top, budgeting is **imposed** (top-down). If managers and staff help to set their own, it is **participative** (bottom-up). If a manager and a superior bargain over them, it is **negotiated**. People care more for a target they helped to set, but they may also ask for more than they need. So drafts are always reviewed.',
      '',
      '**Where to begin: the key factor.** Something always holds the firm back most: demand, machine hours, skilled people, a material or cash. This is the **key factor**, also called the principal budget factor or limiting factor. Its budget is prepared first. For most firms it is **sales**, so the usual order is sales, finished stock, production, then material, labour and overheads, then cash, and at the end the master budget.',
      '',
      '**Three ways to sort budgets**',
      '- By **time**: long-term (over a year, such as a new plant), short-term (up to a year) and current (weeks or months, for work now in hand).',
      '- By **function**: functional budgets for sales, production, purchases, labour, cash, capital expenditure and so on, and the **master budget** that sums them up.',
      '- By **capacity**: **fixed**, for one level of activity, and **flexible**, for any level.',
    ].join('\n'),
  },
  {
    type: 'steps',
    title: 'Preparing a flexible budget',
    steps: [
      { title: 'Sort the costs', md: 'Divide each cost by the units at two levels. The same amount per unit: **variable**. The same total: **fixed**. Neither: **semi-variable**.' },
      { title: 'Split the semi-variable ones', md: `Change in cost ÷ change in units gives the variable rate. Power was ${r(50_000)} for 6,000 umbrellas and ${r(65_000)} for 9,000: ${r(15_000)} ÷ 3,000 = ${r(POWER.variable)} each. The rest, ${r(50_000)} − 6,000 × ${r(POWER.variable)} = ${r(POWER.fixed)}, is fixed.` },
      { title: 'Changes from this year', md: 'For next year’s budget, multiply by each change: output 20% up is × 120/100, a price 5% up is × 105/100. **Productivity works the other way.** If an hour makes 5% more units, fewer hours are needed, so wages are × 100/105. A new machine adds a year’s depreciation to fixed cost.' },
      { title: 'Work out the allowance', md: 'Allowance = fixed part + units × variable rate. Do this for every cost at every level wanted.' },
      { title: 'Compare', md: 'Set the actual cost beside the allowance for the **units really made**. Lower is favourable (F), higher is adverse (A).' },
    ],
  },
  {
    type: 'example',
    title: 'Worked example: did Ketaki Umbrellas save money in July?',
    md: [
      `The firm planned ${n(PLAN.planned)} umbrellas and made ${n(PLAN.made)}. Material is budgeted at ₹ 60 and wages at ₹ 25 an umbrella; rent and supervision are ${r(1_50_000)} a month. The month cost ${r(TOTAL.actual)}, against a budget of ${r(TOTAL.fixed)}. That looks like a saving of ${r(TOTAL.fixed - TOTAL.actual)}.`,
      '',
      `But ${n(PLAN.made)} umbrellas should have cost only ${r(TOTAL.flexed)}. The firm **overspent by ${r(TOTAL.actual - TOTAL.flexed)}**, mostly on material. ${r(TOTAL.fixed - TOTAL.flexed)} of the budget was not needed at all, simply because 2,000 umbrellas were not made.`,
    ].join('\n'),
    table: {
      caption: 'Budget report for July 2026 (₹)',
      head: ['Cost', 'Fixed budget, 10,000 units', 'Flexible budget, 8,000 units', 'Actual, 8,000 units', 'Difference'],
      rows: [
        ...LINES.map((x) => [x.name, n(allowance(x.line, PLAN.planned)), n(allowance(x.line, PLAN.made)), n(x.actual), way(allowance(x.line, PLAN.made) - x.actual)]),
        ['Total', n(TOTAL.fixed), n(TOTAL.flexed), n(TOTAL.actual), way(TOTAL.flexed - TOTAL.actual)],
      ],
    },
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'why',
    md: [
      '**Why not just use the fixed budget?**',
      'A fixed budget is one set of figures for one planned level. It is quick to prepare and fits a firm whose activity hardly changes. But if output differs from the plan, it compares the cost of one volume with the cost of another. A slack month then looks thrifty and a busy one wasteful. A flexible budget first removes the effect of volume. What is left shows how well costs were controlled. It also gives the cost at each level, which helps with prices and tenders.',
    ].join('\n'),
  },
  {
    type: 'text',
    md: [
      '**Three control ratios**',
      `Hours tell the same story. At half an hour an umbrella, July was budgeted at 5,000 hours. The output was worth ${n(PLAN.made * PLAN.hoursEach)} standard hours, and ${n(PLAN.worked)} hours were worked.`,
      '',
      `- **Activity ratio** = standard hours of output ÷ budgeted hours = 4,000 ÷ 5,000 = **${toDecimals(RATIOS.activity, 0)}%**`,
      `- **Capacity ratio** = hours worked ÷ budgeted hours = 4,200 ÷ 5,000 = **${toDecimals(RATIOS.capacity, 0)}%**`,
      `- **Efficiency ratio** = standard hours of output ÷ hours worked = 4,000 ÷ 4,200 = **${toDecimals(RATIOS.efficiency, 2)}%**`,
      '',
      'Capacity ratio × efficiency ratio = activity ratio. The activity ratio is also called the production **volume ratio**.','','**Mind the base.** In the topic on employee cost, the volume and capacity ratios were measured on the hours **available**. In a budget the base is the hours **budgeted**. The efficiency ratio is the same in both. Use the base that the question names.',
    ].join('\n'),
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'table',
    table: {
      caption: 'What each budget starts from',
      head: ['Method', 'Starting point', 'Strong side', 'Weak side'],
      rows: [
        ['Incremental', 'Last year’s figures, plus or minus a change', 'Quick and simple', 'Old waste is carried on'],
        ['Zero-based (also priority-based)', 'Nothing: each activity is written up as a decision package, checked against the firm’s aims, compared with other ways, ranked by cost and benefit, and funded from the top', 'Ends work that is no longer needed; makes people think of cheaper ways', 'Slow and costly; ranking is partly opinion; staff may feel threatened'],
        ['Performance', 'The result wanted: functions are split into programmes and activities, each with a work target', 'Shows what money achieves, so it suits governments and public bodies', 'Many results are hard to measure'],
      ],
    },
  },
  {
    type: 'why',
    md: [
      '**Why start from zero?**',
      'A cost that is never questioned tends to stay for ever. Peter Pyhrr worked out zero-based budgeting at the firm Texas Instruments around 1970 to end this. The State of Georgia took it up, and the US government did so in 1977. When money is short, first fund what the law requires. Then go down the list by benefit for each rupee until the money is used.',
    ].join('\n'),
  },
  {
    type: 'why',
    md: [
      '**Why have both budgets and standards?**',
      '**Budgetary control and standard costing** both set a target first and then study the gap. They differ in reach. A **standard** is the cost of one unit, set mainly for production, and its variances are split into causes such as price and usage. A **budget** is a total for a period, set for every function, and it runs through to profit and financial position. It marks a level of spending that should not be passed. Standards are stated in quantities and money. Budgets end in money too, but many begin in units, hours or kilograms. (Where a comparison says that budgets are in money only, it means these final figures.) Each can be used without the other, though together they work best.',
      '',
      '**Gains:** lower cost and less waste, firmer policy, departments that work together, clear duties, steady review of each budget centre, and attention kept for the exceptions.',
      '',
      '**Limits:** the figures are estimates; the system takes time and money; it fails without the willing help of people; and a budget followed blindly can do harm. It guides managers but does not replace their judgement.',
    ].join('\n'),
  },
];

// ---------------------------------------------------------------- cards

const card = cardMaker(T);

const cards = [
  card('c1', 'Budget', 'A plan in quantities or money (or both), prepared before a definite period, to reach a stated aim.', '10,000 umbrellas in July at a cost of ₹ 10,70,000.', 'Calling last year’s results a budget.'),
  card('c1', 'Budget and forecast', 'A forecast says what is likely. A budget says what the firm means to achieve, and it serves control.', 'Forecast: heavy rains. Budget: sell 10,000 umbrellas.', 'Using a forecast to judge a manager.'),
  card('c1', 'Budgetary control: the steps', 'Set budgets for each part of the firm, compare results with them all the time, find reasons, act, and revise if conditions change.', 'Power is over budget, so a leak is found and mended.', 'Stopping when the budget is approved.'),
  card('c2', 'Budget manual', 'A written guide to the aims, duties, forms, dates and procedure of budgeting.', 'It shows that sales drafts are due by 15 January.', 'Thinking it is a summary of all the budgets.'),
  card('c2', 'Budget committee and budget officer', 'Committee: heads of the main functions, who fit the budgets together. Officer (or controller): the person who gathers figures and assists it.', 'The committee settles a clash between sales and works.', 'Leaving the whole budget to the accounts staff.'),
  card('c2', 'Budget centre', 'A part of the firm with its own budget and a manager who answers for it.', 'The paint shop, or the northern sales region.', 'Making one person answer for costs that another controls.'),
  card('c2', 'Imposed, participative and negotiated budgets', 'Imposed: set at the top. Participative: set with those who must meet it. Negotiated: settled between a manager and a superior.', 'Branch heads propose their own sales targets: participative.', 'Thinking that participative drafts need no review.'),
  card('c3', 'Key factor (principal budget factor)', 'What limits the activity of the firm most in the period. Its budget is prepared first.', 'Only 4,000 lenses can be had, so 4,000 cameras are planned.', 'Always starting with sales.'),
  card('c3', 'Order of budgets when sales are the key factor', 'Sales, finished stock, production, then material, labour and overheads, then cash, and at last the master budget.', 'Cloth to buy is known only after umbrellas to make.', 'Planning purchases before production.'),
  card('c4', 'Three ways to sort budgets', 'By time: long-term, short-term, current. By function: functional and master. By capacity: fixed and flexible.', 'A sales budget for one year is functional and short-term.', 'Treating the three groupings as one list.'),
  card('c4', 'Rolling budget', 'A budget that always covers the same length of time: as one month or quarter ends, another is added.', 'When April 2026 ends, April 2027 is added.', 'Confusing it with a flexible budget.'),
  card('c5', 'Fixed and flexible budget', 'Fixed: for one level of activity, not changed. Flexible: gives the cost allowed at any level reached.', 'Costs at 60%, 80% and 100% of capacity.', 'Thinking that a fixed budget holds only fixed costs.'),
  card('c5', 'Splitting a semi-variable cost', 'Variable rate = change in cost ÷ change in activity. Fixed part = total cost − variable part.', '₹ 50,000 at 6,000 units and ₹ 65,000 at 9,000: ₹ 5 a unit and ₹ 20,000 fixed.', 'Dividing the whole cost by the units.'),
  card('c5', 'Higher productivity in a wage budget', 'More units in an hour mean fewer hours. Divide by the rise: 10% more an hour is × 100/110.', '₹ 1,10,000 of wages for the same output becomes ₹ 1,00,000.', 'Multiplying by 110/100.'),
  card('c5', 'Cost per unit at another output', 'Variable cost per unit stays. Fixed cost per unit = total fixed cost ÷ new output.', '₹ 1,50,000 is ₹ 15 a unit for 10,000 units and ₹ 18.75 for 8,000.', 'Keeping the old fixed cost per unit.'),
  card('c6', 'Judging cost control', 'Actual cost against the flexible budget for the output reached.', '8,000 umbrellas: allowed ₹ 8,90,000, spent ₹ 9,09,500, so ₹ 19,500 adverse.', 'Comparing with the budget for the planned output.'),
  card('c6', 'Activity, capacity and efficiency ratios', 'Activity: standard hours of output ÷ budgeted hours. Capacity: hours worked ÷ budgeted hours. Efficiency: standard hours of output ÷ hours worked.', '84% × 95.24% = 80%.', 'Dividing by the hours worked in the activity ratio.'),
  card('c7', 'Zero-based budgeting', 'Every activity justifies its whole cost afresh, as a decision package that is ranked against the others.', 'A newsletter is dropped because nobody can justify it.', 'Thinking that the budget itself is nil.'),
  card('c7', 'Performance budgeting', 'Links money with the results it is to bring, programme by programme, with work targets and reports.', '40,000 vaccinations for the money granted.', 'Reporting only how much was spent.'),
  card('c8', 'Budgetary control and standard costing', 'Budget: totals for a period, all functions. Standard: cost of one unit, mainly production, with variances split by cause.', '10,000 units × ₹ 60 standard = ₹ 6,00,000 budget for material.', 'Thinking that one cannot exist without the other.'),
  card('c8', 'Limits of budgetary control', 'Figures are estimates, the system costs time and money, it needs willing people, and it must not be followed blindly.', 'A cheap repair is refused because the heading is used up.', 'Letting the budget replace judgement.'),
];

// ---------------------------------------------------------------- hand-written questions

const written: WrittenQuestion[] = [
  {
    conceptId: 'c3',
    difficulty: 'medium',
    text: 'A sweet maker can sell 60,000 boxes in the festival month. Its staff can pack 52,000, and it can get milk for 70,000. In the off season it can sell 20,000, with the same staff and milk. What is the key factor in each period?',
    hints: ['Take each period by itself.'],
    working: 'Festival month: the smallest of 60,000, 52,000 and 70,000 is packing. Off season: the smallest of 20,000, 52,000 and 70,000 is demand.',
    explanation: 'Packing labour in the festival month and demand in the off season. The key factor can change from one period to the next, so it is looked for afresh each time.',
    choices: [
      ['Demand in both periods', 'Took sales as the key factor out of habit.', 'In the festival month 60,000 boxes are wanted but only 52,000 can be packed.', 'key'],
      'Packing labour, then demand',
      ['Packing labour in both periods', 'Carried the limit of one period into the next.', 'In the off season the staff can pack more than can be sold.'],
      ['Milk, then demand', 'Took the largest figure of the festival month as the limit.', 'Milk for 70,000 boxes is more than the staff can pack.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'medium',
    text: 'At 60% of capacity a cost is ₹ 1,20,000. At 80% it is ₹ 1,60,000. A second cost is ₹ 90,000 at 60% and ₹ 1,10,000 at 80%. What will the two costs be at 100%?',
    conventions: ['Both costs go on behaving in the same way.'],
    hints: ['Divide each cost by the percentage. Does the rate stay the same?'],
    working: 'First cost: ₹ 2,000 for each 1% at both levels, so it is variable: ₹ 2,00,000. Second: ₹ 20,000 ÷ 20 = ₹ 1,000 for each 1% and ₹ 30,000 fixed: ₹ 1,30,000.',
    explanation: '₹ 2,00,000 and ₹ 1,30,000. The first is variable. The second is semi-variable and rises by the same ₹ 20,000 for each 20%.',
    choices: [
      ['₹ 2,00,000 and ₹ 1,37,500', 'Raised the second cost in proportion to capacity.', 'It has a fixed part of ₹ 30,000 that does not grow.', 'key'],
      ['₹ 2,00,000 and ₹ 1,10,000', 'Took the second cost as fixed.', 'It rose between 60% and 80%.'],
      ['₹ 1,60,000 and ₹ 1,30,000', 'Left the first cost at its last figure.', 'It is wholly variable.'],
      '₹ 2,00,000 and ₹ 1,30,000',
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'complex',
    text: 'A canteen budgeted ₹ 3,00,000 for 10,000 meals: ₹ 22 a meal for food and ₹ 80,000 fixed. It served 12,000 meals and spent ₹ 3,40,000. The owner wants to cut the manager’s bonus for overspending by ₹ 40,000. What does a flexible budget show?',
    hints: ['What may 12,000 meals cost?'],
    working: 'Allowance: 12,000 × ₹ 22 + ₹ 80,000 = ₹ 3,44,000. Spent ₹ 3,40,000: ₹ 4,000 favourable.',
    explanation: 'For 12,000 meals the budget allows ₹ 3,44,000, so the manager spent ₹ 4,000 less than allowed. The extra cost comes from 2,000 more meals.',
    choices: [
      ['Overspending of ₹ 40,000', 'Compared 12,000 meals with the budget for 10,000.', 'More meals need more food. Compare like with like.', 'key'],
      ['A saving of ₹ 20,000', 'Raised the fixed cost with the meals.', '₹ 3,00,000 × 1.2 = ₹ 3,60,000 treats the ₹ 80,000 as variable.'],
      'A saving of ₹ 4,000',
      ['Overspending of ₹ 4,000', 'Read the direction the wrong way round.', 'The amount spent is below the allowance.'],
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'complex',
    text: 'A firm goes over to zero-based budgeting. The head of research says, “My budget cannot start from nothing. We have a five-year project that is half finished.” What is the best reply?',
    hints: ['Does “zero” describe the money given or the starting point of the argument?'],
    working: 'Zero is where the reasoning starts. The project is described, costed and ranked like any other activity, and its benefit from now on may well justify its full cost.',
    explanation: 'The project will be judged on what it still costs and still promises. It may get all the money it asks for, but not merely because it had money last year.',
    choices: [
      'It must show why it is still worth its cost',
      ['Research gets no money in the first year', 'Took “zero” as the amount to be given.', 'Zero is the starting point of the review, not its result.', 'key'],
      ['Last year’s amount is safe; only extra money is reviewed', 'Described incremental budgeting.', 'Here the whole amount has to be justified.'],
      ['Projects that run for years are outside the method', 'Made an exception that the method does not have.', 'Any activity can be written up as a decision package.'],
    ],
  },
  {
    conceptId: 'c1',
    difficulty: 'easy',
    text: 'A trader writes on 1 April: “Experts expect prices of onions to double by October. I will buy 40 tonnes by June and spend at most ₹ 9,00,000.” Which part is a budget?',
    hints: ['Which part is a guess about events, and which is a decision?'],
    working: 'What the experts expect is a forecast. The plan to buy a set quantity within a set amount and time is a budget.',
    explanation: 'The second sentence: it sets a target in quantity, money and time. The first is a forecast on which the budget rests.',
    choices: [
      ['The first sentence', 'Took a forecast for a budget.', 'The trader cannot make prices double. It is only expected.', 'key'],
      ['Both sentences', 'Made no difference between expecting and planning.', 'Only the second is something the trader means to do.'],
      ['Neither, as no accounts have been prepared', 'Mixed up budgets with accounts.', 'A budget comes before the period and needs no accounts.'],
      'The second sentence',
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

// ---------------------------------------------------------------- ladder

const ladder = [
  lessonLevel(T, 1, 'Lesson: did we really save money?'),
  cardsLevel(T, 2, 'Cards: budgets and budgetary control'),
  questionLevel(T, 3, 'recognition', 'Know the terms', 10, 0.8, {
    templateIds: ['C27.purpose-of-a-budget', 'C27.who-or-what-is-it', 'C27.kind-of-budget', 'C27.way-of-budgeting', 'C27.tf-budgets-and-forecasts'],
    handwrittenIds: hwIds(T, 5),
  }),
  questionLevel(T, 4, 'practice', 'First questions', 10, 0.7, { kinds: ['mcq'], difficulty: ['easy'] }),
  questionLevel(T, 5, 'guided', 'Costs at another level, step by step', 8, 0.7, {
    templateIds: ['C27.total-cost-at-a-third-level', 'C27.cost-per-unit-at-another-output', 'C27.cost-against-its-allowance', 'C27.true-fixed-and-flexible', 'C27.wages-when-productivity-rises'],
    handwrittenIds: hwIds(T, 2),
  }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Organising the budget', 10, 0.7, {
    templateIds: ['C27.match-budget-terms', 'C27.which-budget-comes-first', 'C27.units-the-firm-can-plan-to-sell', 'C27.true-kinds-of-budget', 'C27.three-statements-setting-budgets'],
    handwrittenIds: hwIds(T, 1),
  }),
  questionLevel(T, 7, 'medium', 'Control, ratios and new methods', 10, 0.7, {
    templateIds: ['C27.control-ratio-from-a-budget', 'C27.cost-against-its-allowance', 'C27.true-zero-based-and-performance', 'C27.limit-of-budgetary-control', 'C27.tf-zero-based-and-performance'],
  }),
  questionLevel(T, 8, 'complex', 'Harder questions', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 3, 4) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 180 }),
];

const glossary = [
  { term: 'Budget', definition: 'A plan in units, money or both, made before a period begins, to reach a stated aim.' },
  { term: 'Forecast', definition: 'An estimate of what is likely to happen.' },
  { term: 'Budgetary control', definition: 'Setting budgets for the parts of a firm, comparing results with them, and acting on the differences.' },
  { term: 'Budget centre', definition: 'A part of the firm for which a separate budget is set and one manager answers.' },
  { term: 'Budget holder', definition: 'The manager who answers for keeping to a budget.' },
  { term: 'Budget committee', definition: 'The senior managers who review the draft budgets and fit them together.' },
  { term: 'Budget manual', definition: 'The written guide to the aims, duties, forms and dates of budgeting.' },
  { term: 'Budget period', definition: 'The length of time that a budget covers.' },
  { term: 'Key factor', definition: 'What limits the activity of the firm most; also called the principal budget factor.' },
  { term: 'Functional budget', definition: 'A budget for one function, such as sales, purchasing or cash.' },
  { term: 'Fixed budget', definition: 'A budget for one level of activity that is not changed when the level turns out otherwise.' },
  { term: 'Flexible budget', definition: 'A budget that gives the cost allowed at whatever level of activity is reached.' },
  { term: 'Budget allowance', definition: 'What a cost may come to for the activity reached: its fixed part plus activity × its variable rate.' },
  { term: 'Activity ratio', definition: 'Standard hours of the output as a percentage of the budgeted hours.' },
  { term: 'Zero-based budgeting', definition: 'Budgeting in which every activity must justify its whole cost afresh.' },
  { term: 'Decision package', definition: 'A paper that describes one activity with its cost and benefit, so that it can be ranked.' },
  { term: 'Performance budgeting', definition: 'Budgeting that links spending with the results it is to bring.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P08',
    unitId: 'P08-M6',
    unitTitle: 'Cost accounting techniques',
    title: 'Budgets, budgetary control and flexible budgets',
    summary:
      'What a budget is and how it differs from a forecast; the manual, committee, officer, centres and period; the key factor and the order of budgets; kinds by time, function and capacity; fixed and flexible budgets with semi-variable costs; results against the flexible budget and the control ratios; zero-based and performance budgeting; and the gains and limits of budgetary control beside standard costing.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
