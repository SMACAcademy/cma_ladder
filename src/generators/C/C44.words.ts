/** C44 word templates: forecast, budget, control (c1), why firms budget (c2), methods of forecasting (c3), the key factor (c4), people and stages (c5), the period (c6), essentials (c7), behaviour (c8). */
import type { Template } from '../api';
import { classifyTemplate, fact, factTemplate, item, matchTemplate, statementsTemplate, tfTemplate, type Fact } from './costing.shared';
import { twoMarks } from './C40.shared';

type Step = 'forecast' | 'budget' | 'control' | 'record';
const nameIt = classifyTemplate<Step>({
  id: 'C44.forecast-budget-or-control',
  conceptId: 'c1',
  difficulty: 'easy',
  cats: {
    forecast: { label: 'A forecast', means: 'This would be an estimate of what is likely to happen.' },
    budget: { label: 'A budget', means: 'This would be an approved plan of what a person or a firm is to achieve.' },
    control: { label: 'Budgetary control', means: 'This would be a comparison of results with the plan, followed by action.' },
    record: { label: 'A record of the past', means: 'This would only state what has already happened.' },
  },
  ask: 'What does this sentence describe?',
  hints: ['Is it about what may happen, what shall happen, what did happen, or what to do about a gap?'],
  items: [
    item('The weather office and past sales suggest that about 9,000 raincoats will be asked for.', 'forecast', 'budget', 'It says what is likely. Nobody has been told to achieve it.'),
    item('Traders expect the price of rubber to rise by a tenth before the summer.', 'forecast', 'record', 'It is an estimate of an event outside the firm.'),
    item('If the present trend goes on, the town will need twice as many buses in five years.', 'forecast', 'budget', 'It carries a trend forward and sets no task for anyone.'),
    item('The directors have approved a plan under which the south region is to sell 6,000 chairs by March.', 'budget', 'forecast', 'It is approved, has a figure and a date, and names who is to do it.'),
    item('The canteen may spend up to ₹ 40,000 a month, as laid down before the year began.', 'budget', 'control', 'It is a plan in money, fixed in advance for a period.'),
    item('The workshop is to use 12,000 labour hours in the next quarter, under the plan signed by its manager.', 'budget', 'forecast', 'A budget may be in hours as well as in rupees.'),
    item('Travel costs were compared with the plan, and the manager stopped trips that brought no orders.', 'control', 'record', 'A gap was found and acted on.'),
    item('Since sales were behind the plan in May, the committee moved two people to the weak region.', 'control', 'budget', 'The plan was compared with the result, and something was changed.'),
    item('Each month a report shows the gap between plan and result, and the person in charge explains it.', 'control', 'budget', 'Plans, comparison and responsibility come together here.'),
    item('Last year the bakery sold 48,000 loaves, as its ledger shows.', 'record', 'forecast', 'It states a fact. It may help in making a forecast.'),
    item('The books show that wages came to ₹ 3,10,000 in April.', 'record', 'control', 'It is only one half of a comparison, and no plan is named.'),
  ],
});

const WHY: Fact[] = [
  fact('A budget makes managers think about the year before it begins.', 'A budget saves managers from thinking about the year before it begins.', 'Planning ahead is one of its main gains.'),
  fact('Budgets help departments to fit their plans together.', 'Budgets allow each department to plan without regard to the others.', 'The works must know what the sales side plans to sell.'),
  fact('A budget tells each manager what is expected and how results will be judged.', 'A budget leaves open what is expected, so that managers feel free.', 'Clear duties are one of the reasons for budgeting.'),
  fact('With budgets, top managers can hand over decisions and still keep control.', 'With budgets, top managers have to take every decision themselves.', 'The plan sets limits within which others may decide.'),
  fact('Budgets help to put scarce resources to their best use.', 'Budgets help only firms that have more resources than they need.', 'Choices have to be made before the money is spent.'),
  fact('A budget may be in units, hours or kilograms as well as in rupees.', 'A budget must be in rupees, since it is a financial plan.', 'A labour budget may state hours, and a production budget units.'),
  fact('A budget is an internal document.', 'A budget is a part of the published accounts.', 'It serves the managers of the firm.'),
  fact('A budget can carry news of the firm’s plans to all its departments.', 'A budget should be kept from the departments, so that they are not disturbed.', 'It is a means of communication.'),
  fact('A budget can show that a policy will not work before money is spent on it.', 'A budget can show that a policy does not work only after the year is over.', 'Figures on paper test the policy in advance.'),
];
const why = factTemplate({
  id: 'C44.true-why-firms-budget',
  conceptId: 'c2',
  difficulty: 'easy',
  about: 'the reasons for making budgets',
  hints: ['Think of planning, fitting together, telling, judging and handing over.'],
  facts: WHY,
});

const objective = matchTemplate({
  id: 'C44.match-the-objective',
  conceptId: 'c2',
  difficulty: 'medium',
  intro: 'Match each use of a budget with the event in which it shows.',
  heads: ['Use', 'Event'],
  pairs: [
    ['Fitting plans together', 'The works make in June what the sales side plans to sell in July'],
    ['Telling people what is expected', 'Each branch head receives the target of the branch in writing'],
    ['Judging performance', 'The bonus of a manager rests on the result against the plan'],
    ['Best use of scarce means', 'Limited steel goes to the products that earn most from it'],
    ['Handing over decisions', 'A foreman may spend up to a set sum without asking'],
    ['Planning payments', 'A loan is arranged two months before the money runs short'],
  ],
  hints: ['Ask what would have gone wrong without the plan.'],
});

type Span = 'years' | 'year' | 'short' | 'rolling';
const period = classifyTemplate<Span>({
  id: 'C44.which-period-fits',
  conceptId: 'c6',
  difficulty: 'easy',
  cats: {
    years: { label: 'Several years', means: 'This suits plans whose results come slowly, such as new plant or research.' },
    year: { label: 'One year, split into months', means: 'This suits the ordinary running of a firm.' },
    short: { label: 'A few days or weeks', means: 'This suits matters that need a check at very short intervals.' },
    rolling: { label: 'Always the next twelve months', means: 'This suits a plan to which a new month is added whenever one has passed.' },
  },
  ask: 'Which budget period fits best?',
  hints: ['How soon do the results show, and how quickly do conditions change?'],
  items: [
    item('A power company plans three new stations, which take six years to build.', 'years', 'year', 'The period has to cover the time that the project takes.'),
    item('A maker of medicines plans research that may lead to a product after a long time.', 'years', 'rolling', 'A single year would show costs without any results.'),
    item('A shipping firm plans to replace its fleet, one ship after another.', 'years', 'year', 'Such spending has to be planned over the life of the project.'),
    item('A furniture maker with steady demand plans its sales, wages and overheads to match its yearly accounts.', 'year', 'rolling', 'The plan covers the accounting year and can be compared month by month.'),
    item('A school plans the salaries and running costs of its next session.', 'year', 'years', 'A session is the natural period, and months allow control.'),
    item('A tailoring firm needs one plan for the accounting year, with monthly figures for control.', 'year', 'short', 'The year gives the plan, and the months give the check.'),
    item('A trader who is short of money must know whether next Friday’s bills can be paid.', 'short', 'year', 'Cash may run out within days, although the year looks good.'),
    item('A bakery plans its flour and helpers for the festival days ahead.', 'short', 'year', 'The rush is over before a monthly figure would be ready.'),
    item('A firm in a fast-changing trade wants to look a full year ahead at the end of every month.', 'rolling', 'year', 'As one month ends, a new one is added at the far end.'),
    item('A maker of phones finds that its yearly plan is out of date by autumn, and wants a plan that never runs out.', 'rolling', 'years', 'The plan is renewed all the time and always reaches equally far.'),
  ],
});

const PERIOD: Fact[] = [
  fact('A budget for a season may be shorter than a year.', 'A budget has to cover a full year.', 'The period follows the business and the purpose.'),
  fact('Budgets for new plant usually cover more years than budgets for sales.', 'Budgets for new plant usually cover a shorter time than budgets for sales.', 'Building and using a plant takes years.'),
  fact('A yearly budget is split into months or quarters so that gaps are seen early.', 'A yearly budget is kept in one sum so that gaps are seen early.', 'At the end of the year it is too late to act.'),
  fact('Where demand changes quickly, a short budget period is safer.', 'Where demand changes quickly, a long budget period is safer.', 'Estimates far ahead soon lose their value.'),
  fact('A budget year that matches the accounting year makes comparison easier.', 'A budget year should differ from the accounting year, so that both can be checked.', 'The actual figures are then ready for the same period.'),
  fact('The time for which finance can be had may affect the budget period.', 'The time for which finance can be had has no bearing on the budget period.', 'A plan that cannot be paid for is of no use.'),
  fact('A rolling budget always looks equally far ahead.', 'A rolling budget looks less far ahead as the year goes on.', 'A new month is added whenever one has passed.'),
  fact('In a trade with a long cycle, the budget period should cover the cycle.', 'In a trade with a long cycle, the budget period should be shorter than one stage of it.', 'Otherwise costs and the sales that they bring fall into different budgets.'),
];
const periodFacts = factTemplate({
  id: 'C44.true-budget-period',
  conceptId: 'c6',
  difficulty: 'easy',
  about: 'the budget period',
  hints: ['Results, demand, trade cycle and accounts all have a say.'],
  facts: PERIOD,
});

const methods = matchTemplate({
  id: 'C44.match-the-forecasting-method',
  conceptId: 'c3',
  difficulty: 'medium',
  intro: 'Match each way of forecasting sales with what it rests on.',
  heads: ['Method', 'Rests on'],
  pairs: [
    ['Estimates of the sales staff', 'What the people who meet the buyers expect in their areas'],
    ['Trend of past years', 'The belief that the movement of earlier sales will go on'],
    ['Survey of buyers', 'What customers say they are going to buy'],
    ['Trial in one town', 'Real sales of a new product in a small area'],
    ['Link with another figure', 'A tie to something known earlier, such as houses being built'],
    ['Opinion of the top managers', 'The judgement of a few people with a wide view'],
  ],
  hints: ['Ask where the information comes from: from staff, buyers, records, a trial or experts.'],
});

const PEOPLE: Fact[] = [
  fact('The budget officer helps the departments and brings their budgets together.', 'The budget officer writes the budgets of all the departments alone.', 'The people who will carry out a budget should prepare it.'),
  fact('A budget centre is a part of the firm for which a separate budget is made.', 'A budget centre is the office in which all budgets are typed and filed.', 'A person is in charge of it and answers for its results.'),
  fact('The budget committee settles conflicts between the plans of departments.', 'The budget committee leaves conflicts between the plans to the departments.', 'Sales may plan more than the works can make.'),
  fact('The budget manual sets out who does what, on which form and by which date.', 'The budget manual sets out the sales and the profit of the coming year.', 'It holds the rules, and not the figures.'),
  fact('The heads of the main departments sit on the budget committee.', 'Only accountants sit on the budget committee.', 'The plans of all functions have to be fitted together.'),
  fact('An organisation chart helps, because each budget needs a person who answers for it.', 'An organisation chart is of no use in budgeting, because budgets are about money.', 'Without clear duties nobody can be asked about a gap.'),
  fact('The chief executive usually leads the budget committee.', 'The budget committee usually meets without the chief executive.', 'The budget needs the weight of the top behind it.'),
  fact('The head of a department proposes its budget, and the committee may ask for changes.', 'The head of a department first sees its budget when the year begins.', 'Taking part makes people feel bound by the plan.'),
];
const people = factTemplate({
  id: 'C44.true-who-does-what',
  conceptId: 'c5',
  difficulty: 'medium',
  about: 'the people and papers of the budget process',
  hints: ['Those who carry out a plan should help to make it. Others bring the plans together.'],
  facts: PEOPLE,
});

type Stage = 'aims' | 'draft' | 'fit' | 'follow';
const stage = classifyTemplate<Stage>({
  id: 'C44.stage-of-the-process',
  conceptId: 'c5',
  difficulty: 'complex',
  cats: {
    aims: { label: 'Aims, forecasts and key factor', means: 'This stage lays the ground before any department writes a budget.' },
    draft: { label: 'Drafts by the departments', means: 'At this stage each head puts the plans of one department into figures.' },
    fit: { label: 'Fitting together and approval', means: 'At this stage the drafts are compared, changed and made into one plan.' },
    follow: { label: 'Follow-up during the period', means: 'This stage compares results with the approved plan.' },
  },
  ask: 'The budget process runs through four stages: aims, forecasts and key factor; drafts by the departments; fitting together and approval; follow-up during the period. To which stage does this belong?',
  hints: ['Has the plan been drafted, and has it been approved?'],
  items: [
    item('The directors decide that the firm shall enter two new states next year.', 'aims', 'fit', 'A policy comes first, and the budgets put it into figures.'),
    item('It is found that skilled welders, and not orders, will limit next year’s output.', 'aims', 'draft', 'The limit must be known before a department can plan.'),
    item('The likely growth of the market is estimated from past sales and building permits.', 'aims', 'draft', 'A forecast is the ground on which the budgets stand.'),
    item('The head of transport works out how many trips and how much fuel the planned sales will need.', 'draft', 'follow', 'One department turns the plan of sales into its own figures.'),
    item('The head of personnel lists the hours and the pay for the number of units in the production plan.', 'draft', 'fit', 'This is the labour budget in the making.'),
    item('The works cannot make what the sales side plans to sell in May, so some of it is moved to April.', 'fit', 'draft', 'Two drafts are brought into line with each other.'),
    item('The planned profit is too low, and the committee sends the drafts back for a second look.', 'fit', 'follow', 'The plan is still being shaped. No actual figure is involved.'),
    item('The board adopts the budgeted income statement and balance sheet.', 'fit', 'aims', 'Approval turns the drafts into the plan for the year.'),
    item('In July the report shows overtime far above the plan, and the foreman gives the reason.', 'follow', 'fit', 'Results are compared with the approved plan.'),
    item('A new tax makes the plan useless from October, and the figures of the last months are revised.', 'follow', 'aims', 'The plan is reviewed while the period is running.'),
  ],
});

type Lack = 'top' | 'part' | 'real' | 'report';
const lacking = classifyTemplate<Lack>({
  id: 'C44.what-the-system-lacks',
  conceptId: 'c7',
  difficulty: 'medium',
  cats: {
    top: { label: 'Support from the top', means: 'This would be missing if the leaders of the firm did not care about the budget.' },
    part: { label: 'A part in making the plan', means: 'This would be missing if people were handed figures on which nobody had asked them.' },
    real: { label: 'Targets at the right level', means: 'This would be missing if nobody could meet the figures, or if they asked for no effort.' },
    report: { label: 'Prompt reports', means: 'This would be missing if results came too late to act on.' },
  },
  ask: 'Which condition of a good budget system is missing most clearly here?',
  hints: ['Look at who made the figures, who stands behind them, how hard they are and when results arrive.'],
  items: [
    item('The managing director never looks at the budget reports and approves any spending that is asked for.', 'top', 'report', 'If the head of the firm ignores the budget, everybody else will do so too.'),
    item('The owner calls the budget “a game for the accounts office” in a meeting of all managers.', 'top', 'part', 'People take a system as seriously as their leaders do.'),
    item('Directors break the travel budget every month and ask no one about it.', 'top', 'real', 'Rules that the top does not keep lose their force.'),
    item('Foremen find the figures for their shops on the notice board on the first day of the year.', 'part', 'report', 'They had no say in the plan, so they do not feel bound by it.'),
    item('The accounts office changes the sales plan of a region without a word to its manager.', 'part', 'top', 'A plan made by others is easily seen as the plan of others.'),
    item('Nurses who know the daily needs of the ward were not asked before its budget was cut.', 'part', 'real', 'Knowledge from the spot was left out.'),
    item('Output is to double with the same machines, which already run day and night.', 'real', 'part', 'Nobody can meet such a figure, and nobody will try.'),
    item('The sales plan is so low that it was passed in August, and the staff now take it easy.', 'real', 'top', 'A target should be within reach, but only with effort.'),
    item('The figures for April reach the foremen in September.', 'report', 'part', 'After five months nothing about April can be put right.'),
    item('Costs are compared with the budget once, after the year has ended.', 'report', 'top', 'Gaps should be seen while there is still time to act.'),
  ],
});

const BEHAVE: Fact[] = [
  fact('Goal congruence means that people serve the firm’s aims while they follow their own.', 'Goal congruence means that all departments have the same budget.', 'What is good for the manager should also be good for the firm.'),
  fact('Budget slack is a margin that managers hide in their figures to be on the safe side.', 'Budget slack is the time in which a department has no work.', 'Costs are put too high or sales too low, so that the target is easy.'),
  fact('Taking part in the plan can raise the will to reach it.', 'Taking part in the plan makes no difference to the will to reach it.', 'People feel bound by what they have helped to set.'),
  fact('Too much pressure to meet a budget may lead to wrong reports.', 'More pressure to meet a budget always leads to better reports.', 'People under pressure may hide costs or move them to other periods.'),
  fact('A budget that is cut if it is not spent invites waste at the end of the year.', 'A budget that is cut if it is not spent leads to savings at the end of the year.', 'Managers spend the rest so as not to lose it.'),
  fact('A manager should be judged on costs that the manager can influence.', 'A manager should be judged on all costs that show in the department.', 'To answer for what one cannot change is felt to be unfair.'),
  fact('A target that can be reached with effort motivates best.', 'A target that cannot be reached motivates best.', 'People give up on what seems impossible.'),
  fact('Budgets make up the plan. Budgetary control uses the plan to steer.', 'Budgets steer the firm. Budgetary control makes up the plan.', 'Control needs a comparison with results, and action.'),
  fact('Participative budgeting lets those who carry out a budget help to prepare it.', 'Participative budgeting means that the board sets the figures and hands them down.', 'The figures come from below and are fitted together above. Budgets handed down are called imposed.'),
  fact('Even where managers take part in the plan, somebody has to check their figures for slack.', 'Where managers take part in the plan, there can be no slack in their figures.', 'People who set their own targets may be tempted to set easy ones.'),
  fact('A firm that goes beyond budgeting steers by rolling forecasts and leaves more decisions to those close to the customers.', 'A firm that goes beyond budgeting fixes a stricter yearly budget and leaves more decisions to the head office.', 'It gives up the fixed yearly budget, so that it can react quickly when markets move.'),
  fact('A budget may be used as a basis for bargaining over scarce money.', 'A budget rules out any bargaining over scarce money.', 'Departments argue their case before the figures are approved.'),
];
const behave = factTemplate({
  id: 'C44.true-people-and-targets',
  conceptId: 'c8',
  difficulty: 'medium',
  about: 'how people behave under budgets',
  hints: ['Put yourself in the place of a manager who is judged by the budget.'],
  facts: BEHAVE,
});

type Wrong = 'slack' | 'goal' | 'spend' | 'blame';
const trouble = classifyTemplate<Wrong>({
  id: 'C44.what-went-wrong',
  conceptId: 'c8',
  difficulty: 'complex',
  cats: {
    slack: { label: 'Slack was built into the budget', means: 'This would be a figure that was set too easy on purpose.' },
    goal: { label: 'A department’s gain was the firm’s loss', means: 'This would be a step that helps one budget and harms the firm as a whole.' },
    spend: { label: 'Money was spent only to use up the budget', means: 'This would be spending without need, for fear of a smaller sum next year.' },
    blame: { label: 'A manager was judged on what others decide', means: 'This would be a cost charged to a person who cannot change it.' },
  },
  ask: 'What went wrong here?',
  hints: ['Look at when it happens: while the figure is set, during the year, or when results are judged.'],
  items: [
    item('A branch head expects sales of 9,000 units but writes 7,500 in the plan, to be sure of the bonus.', 'slack', 'goal', 'The figure was set low on purpose.'),
    item('A workshop asks for 5,200 hours, though its foreman knows that 4,600 are enough.', 'slack', 'spend', 'The extra hours are a cushion hidden in the plan.'),
    item('A manager puts repair costs at a fifth above any past year, because the committee always cuts the figure.', 'slack', 'spend', 'The estimate was raised before it was judged.'),
    item('To stay within the purchase budget, the buyer takes weak thread, and the looms stand still again and again.', 'goal', 'blame', 'One budget is met, and the firm loses far more in the works.'),
    item('The transport head saves a trip by sending goods late, and two large customers leave.', 'goal', 'spend', 'The saving of one department cost the firm its orders.'),
    item('A sales team meets its target by granting long credit to buyers who never pay.', 'goal', 'slack', 'The sales budget is met, and the money is lost.'),
    item('In March a department orders new curtains and three printers that nobody has asked for.', 'spend', 'goal', 'The rest of the money was used up before the year ended.'),
    item('An office pays in the last week for training that will never be held, as unspent sums are taken away.', 'spend', 'slack', 'The rule on unspent money led to the waste.'),
    item('A foreman loses a bonus because the head office raised the rent charged to the shop.', 'blame', 'goal', 'The foreman had no say in the rent.'),
    item('The head of the canteen has to explain a loss that came from a price freeze ordered by the directors.', 'blame', 'slack', 'The decision was taken by others.'),
  ],
});

const tf = tfTemplate({
  id: 'C44.tf-key-factor',
  conceptId: 'c4',
  difficulty: 'medium',
  hints: ['What stops the firm from doing more?'],
  facts: [
    fact('The key factor may change during the budget period.', 'The key factor stays the same during the budget period.', 'A shortage may end, and then something else sets the limit.'),
    fact('The budget of the key factor is prepared before the others.', 'The budget of the key factor is prepared after the others.', 'The other budgets have to fit within the limit.'),
    fact('Lack of skilled workers can be a key factor.', 'Only sales or material can be a key factor.', 'Anything that limits the work can be one: people, power, space or money.'),
    fact('A firm may take steps to remove its key factor, for example by an extra shift.', 'A firm has to accept its key factor and can do nothing about it.', 'Overtime, new suppliers or new machines may lift the limit.'),
    fact('If more can be made than sold, demand is the key factor.', 'If more can be made than sold, plant capacity is the key factor.', 'Demand is what holds the firm back.'),
    fact('The standard of activity for the coming year rests on past figures and on expected changes.', 'The standard of activity for the coming year is a copy of last year’s figure.', 'Known changes in the market and in the plant have to be taken in.'),
    fact('With several shortages, the one that allows the smallest output sets the plan.', 'With several shortages, the one that allows the largest output sets the plan.', 'No more can be made than the tightest limit allows.'),
    fact('To plan beyond the key factor makes a budget that cannot be met.', 'To plan beyond the key factor makes a budget that motivates.', 'The limit is real, whatever the paper says.'),
  ],
});

const statements = statementsTemplate({
  id: 'C44.three-statements-process',
  conceptId: 'c7',
  difficulty: 'complex',
  about: 'the budget process and the people in it',
  hints: ['Take each statement by itself.', 'Look for words such as “alone”, “only” and “always”.'],
  facts: [...PEOPLE, ...BEHAVE, ...PERIOD],
});

export const wordTemplates: Template[] = [...[nameIt, why, period, periodFacts, objective, methods, people, lacking, behave, stage, trouble, statements].map(twoMarks), twoMarks(tf)];
