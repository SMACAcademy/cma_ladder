/**
 * C27 word templates: what a budget does (c1), who runs it (c2), the key factor (c3), kinds of budget (c4),
 * fixed and flexible budgets (c5), zero-based and performance budgets (c7), and gains, limits and standard costing (c8).
 */
import type { Template } from '../api';
import { twoMarks } from './C22.shared';
import { classifyTemplate, err, fact, factTemplate, item, matchTemplate, sceneTemplate, statementsTemplate, tfTemplate, type Fact, type Scene } from './costing.shared';

// ---------------------------------------------------------------- c1

const purposes = classifyTemplate({
  id: 'C27.purpose-of-a-budget',
  conceptId: 'c1',
  difficulty: 'easy',
  cats: {
    plan: { label: 'Planning', means: 'Planning looks ahead and settles what is to be done and what it needs.' },
    coordinate: { label: 'Coordination', means: 'Coordination makes the plans of different departments fit one another.' },
    communicate: { label: 'Communication', means: 'Communication tells each person what is expected.' },
    control: { label: 'Control', means: 'Control compares what happened with the plan and puts the gap right.' },
  },
  ask: 'Which purpose of budgeting does this show best?',
  hints: ['Is the firm looking ahead, fitting plans together, passing a plan on, or checking results?'],
  items: [
    item('In December a juice maker works out how many workers it will need for the summer rush.', 'plan', 'coordinate', 'It foresees a need and prepares for it before the season begins.'),
    item('While drawing up next year’s budget, a clinic sees that it must arrange money for a new scanner by October.', 'plan', 'communicate', 'Drawing up the budget made the clinic look ahead and prepare.'),
    item('A bus operator settles in March which routes to add in the coming year and what they will need.', 'plan', 'coordinate', 'It decides in advance what to do and what resources that takes.'),
    item('The works wanted to make 9,000 pumps, but sales could sell only 7,000. The two plans were brought into line.', 'coordinate', 'plan', 'Two departments’ plans did not fit, and the budget made them fit.'),
    item('A purchase plan is changed because the production plan now needs less steel.', 'coordinate', 'control', 'One department’s plan is matched to another’s before anything is spent.'),
    item('A hotel moves its painting work to a month when the bookings plan shows many empty rooms.', 'coordinate', 'plan', 'The plan of maintenance is made to suit the plan of bookings.'),
    item('Each branch head receives the approved figures and learns what the branch must achieve this year.', 'communicate', 'control', 'The budget carries the wishes of the top management to those who act on them.'),
    item('After reading the budget, a new store manager knows how much may be spent and by when.', 'communicate', 'plan', 'The budget tells the person what is expected.'),
    item('Every month the head of a print shop explains why ink cost more than the budget allowed.', 'control', 'communicate', 'Actual cost is set against the budget, and the gap is explained.'),
    item('Power cost runs 12% above the budget, so a leaking compressor is found and repaired.', 'control', 'plan', 'A gap between actual and budget led to action.'),
    item('A quarterly report lists the departments that overspent, and their heads propose what to do.', 'control', 'coordinate', 'Results are compared with the budget so that they can be put right.'),
  ],
});

const FORECASTS: Fact[] = [
  fact('A forecast says what is likely to happen; a budget says what the firm means to make happen.', 'A budget says what is likely to happen; a forecast says what the firm means to make happen.', 'A forecast is an estimate. A budget is a target that people accept.'),
  fact('A budget is drawn up before the period to which it applies.', 'A budget is drawn up from the actual results once the period is over.', 'It is a plan, so it has to come first. Accounts come afterwards.'),
  fact('A budget can be stated in units, hours or kilograms as well as in money.', 'A budget can be stated only in money.', 'A production budget is in units, and a labour budget often starts in hours.'),
  fact('A forecast may cover things that the firm cannot control, such as rainfall.', 'A forecast can cover only things that the firm controls.', 'It estimates events. A budget then plans the firm’s own action.'),
  fact('Budgetary control includes comparing actual results with the budget during the period.', 'Budgetary control ends when the budget has been approved.', 'A budget that is never compared with results controls nothing.'),
  fact('A forecast comes first, and the budget is built on it.', 'The budget comes first, and the forecast is built on it.', 'The firm needs to know what is likely before it decides what to aim at.'),
  fact('A budget may be revised when conditions change a great deal.', 'A budget may never be revised, whatever happens.', 'Revising the plan in changed circumstances is a part of budgetary control.'),
  fact('Budgets are linked with the managers who are responsible for meeting them.', 'Budgets are kept by the accountant, and no manager answers for them.', 'Control works through the people who can act.'),
  fact('A budget serves a stated aim and covers a definite period.', 'A budget needs neither an aim nor a period.', 'Without a period, nobody could tell when to compare it with results.'),
];
const forecast = factTemplate({ id: 'C27.true-budgets-and-forecasts', conceptId: 'c1', difficulty: 'easy', about: 'budgets, forecasts and budgetary control', facts: FORECASTS, hints: ['One is an estimate, the other a target.'] });
const forecastTf = tfTemplate({ id: 'C27.tf-budgets-and-forecasts', conceptId: 'c1', difficulty: 'easy', facts: FORECASTS, hints: ['Think of what comes before the period, and what is done during it.'] });

// ---------------------------------------------------------------- c2

const roles = classifyTemplate({
  id: 'C27.who-or-what-is-it',
  conceptId: 'c2',
  difficulty: 'easy',
  cats: {
    manual: { label: 'Budget manual', means: 'The manual is the written guide to forms, dates, duties and procedure.' },
    committee: { label: 'Budget committee', means: 'The committee is the group of senior people who fit the budgets together.' },
    officer: { label: 'Budget officer', means: 'The officer is the one person who assists the committee and collects the figures.' },
    centre: { label: 'Budget centre', means: 'A budget centre is a part of the firm with a budget and a manager of its own.' },
    period: { label: 'Budget period', means: 'The budget period is the length of time that a budget covers.' },
  },
  ask: 'Which part of the budget system is described?',
  hints: ['Is it a document, a group, a person, a part of the firm or a length of time?'],
  items: [
    item('A booklet at Pampa Products shows who fills in which form and by what date.', 'manual', 'officer', 'Forms, dates and duties are written down in the manual.'),
    item('A new manager looks up the steps for getting a budget approved in a written guide.', 'manual', 'committee', 'The manual describes the procedure for everyone who prepares a budget.'),
    item('A document sets out the aims of budgeting, a calendar of events and specimen forms.', 'manual', 'period', 'These are the usual contents of a budget manual.'),
    item('The managing director and the heads of sales, production and finance meet to settle conflicts between budgets.', 'committee', 'centre', 'It is a group in which every main function has a voice.'),
    item('A body on which each main function has a member reviews all the draft budgets together.', 'committee', 'officer', 'Fitting the drafts together is the work of the committee.'),
    item('A cost accountant gathers the draft budgets, checks them and sends reminders.', 'officer', 'committee', 'One person runs the daily work of budgeting for the committee.'),
    item('One member of staff serves as secretary to the group that approves budgets and gives managers advice.', 'officer', 'manual', 'This person assists the committee; the group itself approves.'),
    item('The paint shop has its own spending limit, and its supervisor answers for it.', 'centre', 'officer', 'A section with a budget and a responsible head is a budget centre.'),
    item('For control, a hospital is divided into wards, kitchen and laboratory, each with a budget of its own.', 'centre', 'committee', 'Each part is a centre for which a separate budget is set.'),
    item('A fashion house plans for six months at a time, because styles change quickly.', 'period', 'manual', 'It has chosen how long each budget is to cover.'),
    item('A power company covers ten years in its plant budget and twelve months in its cost budget.', 'period', 'centre', 'The two budgets differ in the length of time they cover.'),
  ],
});

const terms = matchTemplate({
  id: 'C27.match-budget-terms',
  conceptId: 'c2',
  difficulty: 'medium',
  intro: 'Match each term in budgeting with its meaning.',
  heads: ['Term', 'Meaning'],
  pairs: [
    ['Budget manual', 'Written rules, forms and dates for preparing budgets'],
    ['Budget committee', 'Senior people who bring the budgets into line'],
    ['Budget centre', 'A section of the firm with a budget of its own'],
    ['Budget period', 'The length of time a budget covers'],
    ['Key factor', 'What limits the activity of the firm in the period'],
    ['Imposed budgeting', 'Allowances are fixed at the top without asking managers'],
    ['Participative budgeting', 'Managers and staff help to set their own budgets'],
    ['Negotiated budgeting', 'Allowances are settled by talks between a manager and a superior'],
    ['Rolling budget', 'A new month or quarter is added as each one ends'],
    ['Master budget', 'A summary of all the budgets in one set of statements'],
  ],
  hints: ['Start with the terms that name people, then those that name a way of setting a budget.'],
});

const SETTING: Fact[] = [
  fact('In imposed budgeting, those who must keep to a budget have no say in it.', 'In imposed budgeting, those who must keep to a budget draft it themselves.', 'Allowances come down from the top. Drafting by the holders is participative budgeting.'),
  fact('Participative budgeting can make managers feel that the target is their own.', 'Participative budgeting makes managers feel that the target was forced on them.', 'People work harder for a target that they helped to set.'),
  fact('In negotiated budgeting, a manager and a superior settle the figure between them.', 'In negotiated budgeting, the figure is settled with suppliers and customers.', 'The talks take place inside the firm, between two levels of management.'),
  fact('A manager who prepares a budget may ask for more than is needed, to be on the safe side.', 'A manager who prepares a budget always asks for the least that is needed.', 'Spare room makes the target easy, so drafts are reviewed by superiors.'),
  fact('The purchase budget is best drafted by the head of purchasing.', 'The purchase budget is best drafted by the sales manager.', 'The person who will carry out a budget should draft it.'),
  fact('A budget is usually drafted by the manager who will have to carry it out.', 'A budget is usually drafted by someone who will have no part in carrying it out.', 'Those who act on a budget know the work and will answer for it.'),
  fact('The budget committee has members from the main functions of the firm.', 'The budget committee has members from the accounts department alone.', 'Budgets can be fitted together only if every function is heard.'),
  fact('A budget period is often a year, divided into months for control.', 'A budget period is often a year, and results are first compared when it ends.', 'Monthly control periods show a problem while something can still be done.'),
  fact('A rolling budget always looks the same length of time ahead.', 'A rolling budget looks a shorter time ahead as each month passes.', 'As one month ends, another is added at the far end.'),
];
const setting = statementsTemplate({ id: 'C27.three-statements-setting-budgets', conceptId: 'c2', difficulty: 'complex', about: 'the way budgets are organised and set', facts: SETTING, hints: ['Ask who has a say in the figure.'] });

// ---------------------------------------------------------------- c3

const scene = (stem: string, correct: string, wrong: Scene['wrong'], why: string): Scene => ({ stem, correct, wrong, why });
const FIRST = 'Which budget should be prepared first?';
const NEXT = 'Which budget should be prepared next?';
const order = sceneTemplate({
  id: 'C27.which-budget-comes-first',
  conceptId: 'c3',
  difficulty: 'medium',
  hints: ['What holds the firm back this year?', 'Which figure must be known before the others can be worked out?'],
  scenes: [
    scene(`A maker of umbrellas can produce far more than the market will take next year. ${FIRST}`, 'Sales budget', [err('Production budget', 'Started from what the works can make.', 'Output has to follow demand, because demand is what limits this firm.', true), err('Cash budget', 'Started from cash.', 'Receipts and payments can be planned only after sales and output.'), err('Purchase budget', 'Started from material.', 'What to buy depends on what is to be made.')], 'Demand limits the firm, so the plan of sales comes first and the others follow from it.'),
    scene(`A dairy can sell all the cheese it makes, but its ageing rooms are full. ${FIRST}`, 'Production budget', [err('Sales budget', 'Took sales as the key factor out of habit.', 'Demand is no limit here. The rooms are.', true), err('Labour budget', 'Started from labour.', 'Nothing says that workers are short.'), err('Cash budget', 'Started from cash.', 'Money is not what holds the dairy back.')], 'The rooms limit the output, so the firm first plans what it can make, and then what it can sell.'),
    scene(`Imported lenses are rationed, and a camera maker will get only 4,000 of them. ${FIRST}`, 'Material budget', [err('Sales budget', 'Took sales as the key factor out of habit.', 'The number of lenses decides how many cameras there will be to sell.', true), err('Budget of office costs', 'Started from a cost that depends on nothing here.', 'It decides no other budget.'), err('Labour budget', 'Started from labour.', 'The need for labour follows from the number of cameras.')], 'The lenses are the key factor, so the budget for them is settled first.'),
    scene(`Demand limits a toy maker. The sales budget and the plan of finished stock are ready. ${NEXT}`, 'Production budget', [err('Purchase budget', 'Skipped a step.', 'What to buy depends on what is to be made.', true), err('Cash budget', 'Went to the end of the chain.', 'It needs the costs that come from the production plan.'), err('Master budget', 'Went to the summary.', 'It brings together budgets that do not exist yet.')], 'Units to make = units to sell and to add to stock, so production comes next.'),
    scene(`The production budget of a furniture maker is ready. The buyer wants to plan the purchase of wood. ${NEXT}`, 'Material usage budget', [err('Material purchase budget', 'Skipped the quantity needed for production.', 'Purchases are the usage, adjusted for the change in stock of wood.', true), err('Cash budget', 'Went to payments first.', 'Payments follow from purchases.'), err('Sales budget', 'Went back a step.', 'Output has already been planned from sales.')], 'Usage comes first. Adding the closing stock of wood and taking off the opening stock then gives the purchases.'),
    scene(`Every functional budget of a firm, including capital spending and cash, has been agreed. ${NEXT}`, 'Master budget', [err('Production budget', 'Took a functional budget as the last step.', 'It is among those already agreed.', true), err('Sales budget', 'Went back to the start.', 'All the others were built on it.'), err('Selling cost budget', 'Took a functional budget as the last step.', 'It is among those already agreed.')], 'The master budget sums up all the others in a budgeted income statement and balance sheet.'),
    scene(`A small workshop has many orders, but only five trained welders, and no more can be found this year. ${FIRST}`, 'Labour budget', [err('Sales budget', 'Took sales as the key factor out of habit.', 'Orders are plentiful. Welding hours decide how many can be met.', true), err('Purchase budget', 'Started from material.', 'What to buy depends on the work that five welders can do.'), err('Cash budget', 'Started from cash.', 'Nothing says that money is short.')], 'Welding hours are the key factor, so they are planned first, and output and sales follow.'),
    scene(`A bakery chain could sell more, but lenders will allow it only ₹ 40,00,000 this year to spend. ${FIRST}`, 'Cash budget', [err('Sales budget', 'Took sales as the key factor out of habit.', 'The money that can be raised decides how much the chain can make and sell.', true), err('Production budget', 'Started from output.', 'Output has to be kept within the money at hand.'), err('Labour budget', 'Started from labour.', 'Nothing says that workers are short.')], 'Cash is the key factor here, so the other plans must be fitted to it.'),
  ],
});

// ---------------------------------------------------------------- c4

const kinds = classifyTemplate({
  id: 'C27.kind-of-budget',
  conceptId: 'c4',
  difficulty: 'easy',
  cats: {
    fixed: { label: 'Fixed budget', means: 'It is drawn up for one level of activity and stays as it is.' },
    flexible: { label: 'Flexible budget', means: 'It gives the cost allowed at whatever level of activity is reached.' },
    functional: { label: 'Functional budget', means: 'It covers one function, such as sales, purchasing or research.' },
    master: { label: 'Master budget', means: 'It sums up all the budgets in a budgeted income statement and balance sheet.' },
    long: { label: 'Long-term budget', means: 'It looks several years ahead, for example at buildings, new products or finance.' },
  },
  ask: 'Which kind of budget is this?',
  hints: ['Look at what the budget covers: one level or many, one function or all, one year or several.'],
  items: [
    item('A cost budget is prepared for 10,000 units and is not changed, although 8,500 units are made.', 'fixed', 'functional', 'It holds to one level of activity whatever happens.'),
    item('A firm plans its costs at 80% of capacity and keeps the same figures all year, busy or slack.', 'fixed', 'flexible', 'Only one level of activity is planned.'),
    item('A budget shows the cost of power, wages and material at 60%, 75% and 90% of capacity.', 'flexible', 'fixed', 'It covers a range of levels.'),
    item('After the month ends, the cost allowed is worked out again for the hours really worked.', 'flexible', 'fixed', 'The allowance moves with the activity reached.'),
    item('A budget lists only the advertising, travel and commission of the marketing team.', 'functional', 'master', 'It covers one function of the business.'),
    item('The head of research draws up a budget for laboratories and staff for the year.', 'functional', 'long', 'It covers research alone, and for one year.'),
    item('A planned income statement, balance sheet and cash summary are put before the directors for approval.', 'master', 'functional', 'It brings the whole plan of the firm together.'),
    item('One set of figures gathers the approved budgets of all departments.', 'master', 'fixed', 'A summary of every functional budget is the master budget.'),
    item('A cement firm plans the building of a new plant over the next six years.', 'long', 'functional', 'Large capital spending is planned for several years.'),
    item('Directors settle how the firm is to raise and use new finance up to 2032.', 'long', 'master', 'It looks well beyond one year.'),
  ],
});

const KINDS: Fact[] = [
  fact('A capital expenditure budget usually looks several years ahead.', 'A capital expenditure budget usually covers a few weeks.', 'Plants and buildings take years to plan, build and pay for.'),
  fact('A current budget covers a short time and deals with present operations.', 'A current budget covers many years and deals with new projects.', 'It is used for the work now in hand, often for some weeks or months.'),
  fact('A cash budget is a functional budget.', 'A cash budget is a summary of all the functional budgets.', 'It covers one function: receipts and payments. The master budget is the summary.'),
  fact('A sales budget, a purchase budget and a labour budget are functional budgets.', 'A sales budget, a purchase budget and a labour budget are kinds of flexible budget.', 'The three are named after the function they cover, not after levels of activity.'),
  fact('A master budget is normally built on one planned volume of sales and output.', 'A master budget normally gives figures for every possible volume of sales.', 'In this sense the master budget is a fixed budget.'),
  fact('Budgets sorted by capacity are either fixed or flexible.', 'Budgets sorted by capacity are either short-term or long-term.', 'Short-term and long-term is the grouping by time.'),
  fact('Budgets sorted by time include long-term, short-term and current budgets.', 'Budgets sorted by time include sales, production and cash budgets.', 'Sales, production and cash are functions.'),
  fact('A flexible budget is also called a variable or a sliding-scale budget.', 'A master budget is also called a variable or a sliding-scale budget.', 'The name fits a budget that moves with the level of activity.'),
  fact('One budget can be functional, short-term and fixed at the same time.', 'A functional budget cannot also be a short-term or a fixed budget.', 'Function, time and capacity are three separate ways of sorting.'),
];
const kindsTrue = factTemplate({ id: 'C27.true-kinds-of-budget', conceptId: 'c4', difficulty: 'medium', about: 'the kinds of budget', facts: KINDS, hints: ['Budgets are sorted in three ways: by time, by function and by capacity.'] });

// ---------------------------------------------------------------- c5

const FLEX: Fact[] = [
  fact('In a flexible budget, total fixed cost is the same at every level within the range.', 'In a flexible budget, fixed cost per unit is the same at every level within the range.', 'The total stays, so the share of each unit falls as more units are made.'),
  fact('If output is below plan, a fixed budget makes variable costs look well controlled.', 'If output is below plan, a fixed budget makes variable costs look badly controlled.', 'Fewer units use less material anyway. The saving is due to volume, not to care.'),
  fact('A cost whose amount per unit falls as output rises holds a fixed part.', 'A cost whose amount per unit falls as output rises is wholly variable.', 'A wholly variable cost is the same for each unit.'),
  fact('Semi-variable costs have to be split before a flexible budget can be prepared.', 'Semi-variable costs are left out when a flexible budget is prepared.', 'Only the variable part is to move with activity.'),
  fact('A flexible budget can be used with or without standard costing.', 'A flexible budget can be used only where there is standard costing.', 'It needs costs split by behaviour. Standards help but are not required.'),
  fact('A flexible budget helps in quoting for work at different levels of output.', 'A flexible budget cannot help in quoting, because its costs are not known.', 'It shows the cost at each level, and a price can be built on that.'),
  fact('A fixed budget suits a firm whose activity can be foreseen closely.', 'A fixed budget suits a firm whose activity changes with the weather.', 'If the level is as planned, one set of figures is enough.'),
  fact('Actual cost should be compared with the budget for the level of activity reached.', 'Actual cost should be compared with the budget for the level of activity planned.', 'Costs of two different volumes tell nothing about how well they were controlled.'),
  fact('The allowance for a cost is its fixed part plus activity × its variable rate.', 'The allowance for a cost is its total at the planned level × activity ÷ planned activity.', 'Scaling the whole total would treat the fixed part as if it moved with output.'),
];
const flex = factTemplate({ id: 'C27.true-fixed-and-flexible', conceptId: 'c5', difficulty: 'medium', about: 'fixed and flexible budgets', facts: FLEX, hints: ['Which costs move when output moves?'] });

// ---------------------------------------------------------------- c7

const ways = classifyTemplate({
  id: 'C27.way-of-budgeting',
  conceptId: 'c7',
  difficulty: 'easy',
  cats: {
    zero: { label: 'Zero-based budgeting', means: 'Every activity has to justify all of its cost afresh.' },
    increment: { label: 'Incremental budgeting', means: 'Last year’s figures are taken over and adjusted for expected changes.' },
    performance: { label: 'Performance budgeting', means: 'Money is linked with the results that it is to bring.' },
    rolling: { label: 'Rolling budgeting', means: 'The plan is extended by one period each time a period ends.' },
  },
  ask: 'Which way of budgeting is this?',
  hints: ['What is the starting point: last year, nothing at all, results to be achieved, or the end of the last month?'],
  items: [
    item('The travel cost of last year is raised by 6% for prices, and nobody asks whether the trips are needed.', 'increment', 'zero', 'Last year is the base, and only the change is considered.'),
    item('A college adds 4% to each heading of this year’s budget to get next year’s.', 'increment', 'performance', 'Old figures are carried on with a small change.'),
    item('Each department starts from a blank page and must show why any money should be given to it.', 'zero', 'increment', 'Nothing is granted just because it was granted before.'),
    item('Activities are written up as decision packages, ranked, and funded from the top of the list.', 'zero', 'performance', 'Decision packages and ranking are the marks of this method.'),
    item('A newsletter printed for 15 years is dropped, because nobody could justify its cost when asked.', 'zero', 'rolling', 'Old activities have to prove their worth like new ones.'),
    item('A health department is given money for 40,000 vaccinations and reports the number done each quarter.', 'performance', 'increment', 'The money is tied to work targets, and progress against them is reported.'),
    item('A public works budget sets out programmes, the kilometres of road to be laid and the cost of each.', 'performance', 'zero', 'Cost is set beside the physical results expected.'),
    item('A grant for schools states how many classrooms each lakh of rupees must provide.', 'performance', 'increment', 'Spending is judged by what it achieves.'),
    item('When April ends, a plan for the next April is added, so that the budget always covers 12 months.', 'rolling', 'increment', 'One month drops out and another comes in.'),
    item('At the end of each quarter a retailer adds a new quarter to its budget and looks again at the others.', 'rolling', 'zero', 'The budget never runs out, since a period is added as one ends.'),
  ],
});

const ZERO: Fact[] = [
  fact('Zero-based budgeting can end an activity that has outlived its use.', 'Zero-based budgeting protects activities that have been carried on for years.', 'Past spending is no reason for more spending under this method.'),
  fact('A decision package describes one activity, its cost and its benefit, so that it can be ranked.', 'A decision package is the list of all costs of the firm for last year.', 'The packages compete with one another for limited money.'),
  fact('Zero-based budgeting takes more time and paper than incremental budgeting.', 'Zero-based budgeting takes less time and paper than incremental budgeting.', 'Every activity has to be described, costed and ranked.'),
  fact('Ranking activities may depend on personal judgement.', 'Ranking activities is free from personal judgement.', 'Benefits are often hard to measure, so opinions come in.'),
  fact('An incremental budget can carry past waste into the new year.', 'An incremental budget removes past waste before the new year begins.', 'It starts from last year’s figures, waste included.'),
  fact('Performance budgeting is widely used by governments and public bodies.', 'Performance budgeting is meant only for private firms that aim at profit.', 'Public money has no profit to judge it by, so it is judged by results.'),
  fact('Performance budgeting sets work targets for each programme.', 'Performance budgeting sets spending limits and leaves out targets of work.', 'Physical targets show what the money has achieved.'),
  fact('Staff may feel threatened when their activity has to be justified afresh.', 'Staff feel safer when their activity has to be justified afresh.', 'The activity may be ended, and this can hurt morale.'),
  fact('Zero-based budgeting was developed in a private firm before governments took it up.', 'Zero-based budgeting was developed for governments and cannot be used by private firms.', 'Peter Pyhrr worked it out at Texas Instruments around 1970. The State of Georgia and later the US government followed.'),
  fact('Cheaper ways of doing an activity are considered in a zero-based budget.', 'A zero-based budget leaves open only two choices: last year’s way or none.', 'Looking at other ways of reaching the same end is one of its steps.'),
];
const zeroTrue = factTemplate({ id: 'C27.true-zero-based-and-performance', conceptId: 'c7', difficulty: 'medium', about: 'zero-based, incremental and performance budgeting', facts: ZERO, hints: ['What does each method take as its starting point?'] });
const zeroTf = tfTemplate({ id: 'C27.tf-zero-based-and-performance', conceptId: 'c7', difficulty: 'medium', facts: ZERO, hints: ['Does past spending count as a reason?'] });

// ---------------------------------------------------------------- c8

const limits = classifyTemplate({
  id: 'C27.limit-of-budgetary-control',
  conceptId: 'c8',
  difficulty: 'medium',
  cats: {
    estimate: { label: 'It rests on estimates, which may prove wrong', means: 'The figures were estimates about the future, and events went another way.' },
    people: { label: 'It fails without the willing help of people', means: 'The system needs managers and staff who accept it.' },
    cost: { label: 'It takes much time and money to run', means: 'Preparing, comparing and revising budgets has a cost of its own.' },
    rigid: { label: 'It may be followed too rigidly', means: 'A budget is a guide, and good sense must still be used.' },
  },
  ask: 'Which limit of budgetary control does this show best?',
  hints: ['Is the trouble in the figures, in the people, in the effort, or in the way the budget is used?'],
  items: [
    item('A budget assumed steel at ₹ 60 a kg. A trade ban sent the price to ₹ 95 within a month.', 'estimate', 'rigid', 'The forecast behind the budget did not come true.'),
    item('Sales were planned from a survey, and a rival’s new model made the survey useless.', 'estimate', 'people', 'The plan was only as good as the forecast.'),
    item('A year of poor rain cut farm incomes, and a tractor maker’s sales plan was missed by half.', 'estimate', 'cost', 'The future cannot be known exactly.'),
    item('Supervisors see the budget as a stick to beat them with, and hide their real figures.', 'people', 'rigid', 'Without trust and cooperation the reports are of no use.'),
    item('Department heads were never told what the budget was for, and they ignore the monthly reports.', 'people', 'estimate', 'Those who must act on it do not support it.'),
    item('A firm of 12 people keeps three clerks busy with budget forms.', 'cost', 'people', 'The effort is out of proportion to the size of the firm.'),
    item('Costs change so often that the budget is redrafted every few weeks, and the staff work late to do it.', 'cost', 'estimate', 'Frequent revision makes the system dear to run.'),
    item('A clerk turns down a cheap repair because the heading is used up, and the machine then breaks down.', 'rigid', 'cost', 'The budget was obeyed when good sense called for another course.'),
    item('In March a department buys goods it does not need, so as not to lose the unspent money.', 'rigid', 'people', 'Keeping to the figure became more important than the good of the firm.'),
    item('A salesperson refuses a large order because the budget for travel has run out.', 'rigid', 'estimate', 'The limit was treated as a law, and profit was lost.'),
  ],
});

const STANDARDS: Fact[] = [
  fact('Budgets are set for all functions, while standards are set mainly for production.', 'Standards are set for all functions, while budgets are set mainly for production.', 'There is a budget for cash or research, but seldom a standard cost.'),
  fact('A budget looks at the total for a period, and a standard at the cost of one unit.', 'A budget looks at the cost of one unit, and a standard at the total for a period.', 'Units planned × standard cost gives the total for the budget.'),
  fact('Budgetary control can be used in a firm that has no standard costs.', 'Budgetary control can be used only in a firm that has standard costs.', 'Budgets can be built on estimates or past costs.'),
  fact('A budget usually marks the level that cost should not exceed.', 'A budget usually states the actual cost of the year before.', 'It is a limit set in advance. A standard says what cost should be for efficient work.'),
  fact('Both methods fix a target first and then compare actual results with it.', 'Only standard costing compares actual results with a target.', 'This comparison is what makes both of them means of control.'),
  fact('Budgets draw on the financial accounts and cover profit and financial position.', 'Budgets cover the cost of making goods and leave out profit and financial position.', 'The master budget ends in an income statement and a balance sheet.'),
  fact('Standard costing splits a variance into its causes, such as price and usage.', 'Budgetary control always splits a variance into price and usage.', 'A budget report shows the gap in total. Finer analysis needs standards.'),
  fact('Budgetary control lets managers look first at the results that are far from plan.', 'Budgetary control makes managers study every result with equal care.', 'Large gaps are picked out: this is management by exception.'),
  fact('Budgetary control helps to put standard costing in place.', 'Budgetary control makes standard costing needless.', 'The habit of planning and comparing is common to both, and each supports the other.'),
];
const standards = statementsTemplate({ id: 'C27.three-statements-standards-and-budgets', conceptId: 'c8', difficulty: 'complex', about: 'budgetary control and standard costing', facts: STANDARDS, hints: ['Units or totals? Production or the whole firm?'] });

export const wordTemplates: Template[] = [
  ...[purposes, forecast, roles, terms, setting, order, kinds, kindsTrue, flex, ways, zeroTrue, limits, standards].map(twoMarks),
  twoMarks(forecastTf),
  twoMarks(zeroTf),
];
