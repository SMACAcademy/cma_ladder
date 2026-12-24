/**
 * C49 word templates: the idea of responsibility accounting (c1), kinds of centre (c2), controllable
 * cost (c3), reports and their levels (c4, c5), and how managers behave under the system (c7).
 */
import type { Template } from '../api';
import { twoMarks } from './C22.shared';
import { classifyTemplate, err, fact, factTemplate, item, pickTemplate, sceneTemplate, statementsTemplate, tfTemplate, type Fact, type Scene } from './costing.shared';

// ---------------------------------------------------------------- c1

const IDEA: Fact[] = [
  fact('Responsibility accounting reports costs and revenues by the person who answers for them.', 'Responsibility accounting reports costs and revenues by product only.', 'Product costing asks what was made. Responsibility accounting asks who decided.'),
  fact('A manager needs authority over a cost before being held responsible for it.', 'A manager may be held responsible for a cost over which nobody has given that manager any say.', 'Responsibility without authority is unfair and changes nothing.'),
  fact('Responsibility centres should follow the lines of authority in the organisation chart.', 'Responsibility centres should be drawn up without looking at the organisation chart.', 'Each report must reach the one person who can act on it.'),
  fact('Responsibility accounting compares planned figures with actual ones for each centre.', 'Responsibility accounting records actual cost only and has no need of budgets.', 'Without a plan nobody can say whether a result is good.'),
  fact('Authority passes down the organisation, and reports pass up.', 'Reports pass down the organisation, and authority passes up.', 'Managers delegate to those below them and then hear from them how things went.'),
  fact('The purpose of responsibility accounting is to help managers to control and improve, not to find somebody to blame.', 'The purpose of responsibility accounting is to find somebody to punish for each adverse variance.', 'People hide problems from a system that is used for blame.'),
  fact('Responsibility accounting suits firms large enough to be split into parts with managers of their own.', 'Responsibility accounting is of most use where the owner takes every decision.', 'With one decision maker there is nobody to delegate to.'),
  fact('Budgets work better when the managers who must meet them have helped to set them.', 'Managers should learn of their budgets only when the results are reported.', 'People try harder to reach a target that they have accepted as fair.'),
  fact('A responsibility centre may be as small as one machine or as large as a whole division.', 'A responsibility centre must be a whole department.', 'What matters is that somebody is in charge and that results can be measured.'),
  fact('Responsibility accounting is also called activity accounting or profitability accounting.', 'Responsibility accounting is another name for absorption costing.', 'The names point to what managers do and what they earn. The cost of a unit is a different question.'),
  fact('Of the four kinds of centre, an investment centre gives its manager the widest powers.', 'Of the four kinds of centre, a cost centre gives its manager the widest powers.', 'The head of an investment centre decides on sales, costs and capital. The head of a cost centre decides on costs only.'),
];
const idea = factTemplate({ id: 'C49.true-of-responsibility-accounting', conceptId: 'c1', difficulty: 'easy', about: 'responsibility accounting', facts: IDEA, hints: ['Think of the person who takes the decision.'] });
const ideaTf = tfTemplate({ id: 'C49.tf-responsibility-accounting', conceptId: 'c1', difficulty: 'easy', facts: IDEA, hints: ['Who decides, and who should hear about it?'] });

// ---------------------------------------------------------------- c2

const CENTRES = {
  cost: { label: 'Cost centre', means: 'The manager of a cost centre answers for cost only.' },
  revenue: { label: 'Revenue centre', means: 'The manager of a revenue centre answers for sales, and for little cost besides selling expenses.' },
  profit: { label: 'Profit centre', means: 'The manager of a profit centre answers for both revenue and cost.' },
  invest: { label: 'Investment centre', means: 'The manager of an investment centre answers for profit and also for the capital used to earn it.' },
};
const HEADS = [
  item('One who decides on hours, stores and repairs of a paint shop', 'cost', 'profit', 'Only cost is under this manager’s control.'),
  item('One who runs the laboratory that tests materials for all the factories', 'cost', 'revenue', 'The laboratory sells nothing. It is judged by its cost and its work.'),
  item('One who runs the payroll office of a hotel group', 'cost', 'invest', 'The office spends money but earns none.'),
  item('One who leads a sales team, sets discounts, and neither makes nor buys the goods', 'revenue', 'profit', 'The team brings in sales, but the cost of the goods is decided elsewhere.'),
  item('One who takes bookings for an airline and has a small budget for advertising', 'revenue', 'cost', 'The aim is revenue. Beside the advertising, this manager has no cost to control.'),
  item('One who raises gifts for a hospital and spends little on the work', 'revenue', 'invest', 'The result is measured by the money brought in.'),
  item('One who sets the menu, the prices and the staff of a restaurant in a building chosen by head office', 'profit', 'invest', 'Prices and costs are in this manager’s hands, but the investment is not.'),
  item('One who buys and sells for a shop, hires its staff and has no say in new equipment', 'profit', 'revenue', 'Sales and costs are both controlled here. Capital spending is not.'),
  item('One who runs a magazine: its price, its writers and its printing contract, but not its offices', 'profit', 'cost', 'Both revenue and cost depend on this manager.'),
  item('One who runs a cement company in the group and decides on prices, plants and the credit given to buyers', 'invest', 'profit', 'This manager also decides how much capital is tied up in plant and debtors.'),
  item('One who may open and close hotels for the group in the whole of the south', 'invest', 'profit', 'Opening and closing hotels means deciding on investment.'),
  item('One who controls sales, costs, stocks and new machines of a tractor division', 'invest', 'cost', 'Stocks and machines are capital, and the manager answers for them.'),
];
const heads = pickTemplate({
  id: 'C49.pick-the-manager',
  conceptId: 'c2',
  difficulty: 'medium',
  cats: CENTRES,
  items: HEADS,
  asks: { cost: 'Which of these managers heads a cost centre?', revenue: 'Which of these managers heads a revenue centre?', profit: 'Which of these managers heads a profit centre?', invest: 'Which of these managers heads an investment centre?' },
  hints: ['List what each manager can decide: cost, sales, or the money invested.'],
});

const measures = classifyTemplate({
  id: 'C49.how-to-judge-a-manager',
  conceptId: 'c2',
  difficulty: 'medium',
  cats: {
    cost: { label: 'Controllable cost against a budget flexed to actual output', means: 'This measure suits a manager who answers for cost only.' },
    revenue: { label: 'Revenue and selling expenses against budget', means: 'This measure suits a manager who answers for sales but not for the cost of the goods.' },
    profit: { label: 'Revenue less the costs that the manager controls', means: 'This measure suits a manager who controls both prices and costs, but not investment.' },
    invest: { label: 'Profit set against the capital employed in the centre', means: 'This measure suits a manager who also decides on investment.' },
  },
  ask: 'Which measure of performance suits this manager best?',
  hints: ['Judge the manager on everything that is the manager’s to decide, and on nothing else.'],
  items: [
    item('The head of a bottling hall fills whatever number of bottles the plan asks for, and decides on crews and cleaning.', 'cost', 'profit', 'Output is given and nothing is sold here, so only cost for that output can be judged.'),
    item('The head nurse of a hospital ward has a budget for nurses and supplies. The number of patients changes from month to month.', 'cost', 'revenue', 'The allowance should follow the number of patients, and the ward earns no revenue of its own.'),
    item('The leader of a sales region gets goods at a price fixed by the factory and may spend a set sum on travel and samples.', 'revenue', 'profit', 'The cost of goods is not in this person’s hands. Sales and selling expenses are.'),
    item('The head of ticket sales of a theatre chooses offers and advertisements but not the plays.', 'revenue', 'cost', 'The task is to fill the seats. The cost of the plays is decided by others.'),
    item('The manager of a bakery shop sets prices, orders flour and hires staff. The ovens are chosen by head office.', 'profit', 'invest', 'Both sides of profit are controlled, but not the capital in the ovens.'),
    item('The head of a training institute decides on fees, teachers and courses. The trust owns the building.', 'profit', 'revenue', 'Fees and costs are both under control, so profit after controllable cost is the fair measure.'),
    item('The head of a paper division decides on prices, output, stocks and new mills up to ₹ 50 crore.', 'invest', 'profit', 'More profit may have come only from more capital, so the two have to be compared.'),
    item('The head of the overseas company of a group borrows, invests and sets prices without asking the parent.', 'invest', 'profit', 'This person controls the capital as well as the profit.'),
  ],
});

// ---------------------------------------------------------------- c3

const whose = classifyTemplate({
  id: 'C49.who-answers-for-the-cost',
  conceptId: 'c3',
  difficulty: 'easy',
  cats: {
    foreman: { label: 'The foreman of the shop', means: 'The foreman decides how people, machines and material are used in the shop.' },
    buyer: { label: 'The purchase manager', means: 'The purchase manager chooses suppliers and agrees prices.' },
    sales: { label: 'The sales manager', means: 'The sales manager deals with orders, promises and customers.' },
    top: { label: 'The board of directors', means: 'The board decides on buildings, plant and the size of the firm.' },
  },
  ask: 'Who can best answer for this cost?',
  hints: ['Who took the decision that caused it?'],
  items: [
    item('Operators in the shop waited two hours because work had not been given out to them.', 'foreman', 'top', 'Giving out the work is the daily task of the foreman.'),
    item('More kilograms were used than the standard allows, though the material was sound.', 'foreman', 'buyer', 'Use of sound material depends on how the shop is run.'),
    item('Lights and machines in the shop were left on over a holiday.', 'foreman', 'top', 'The foreman is in charge of the shop at closing time.'),
    item('The price paid for a kilogram of copper was above that of other suppliers on the same day.', 'buyer', 'foreman', 'Price and supplier are chosen in the purchase office.'),
    item('A cheap lot of cloth tore on the machines and had to be thrown away.', 'buyer', 'foreman', 'The waste came from the quality that was bought, not from the way it was used.'),
    item('Freight by air was paid because an order for material had been placed too late.', 'buyer', 'sales', 'Placing orders in time is part of buying.'),
    item('Night work was needed for an order promised for the next morning.', 'sales', 'foreman', 'The promise to the customer caused the extra cost.'),
    item('Goods came back because a customer had been promised a colour that the firm does not make.', 'sales', 'buyer', 'The promise was made in selling.'),
    item('Bad debts arose from orders accepted from a buyer already known not to pay.', 'sales', 'top', 'Whoever accepts the order decides on the risk.'),
    item('Depreciation of a new plant that is twice as large as sales require.', 'top', 'foreman', 'The size of the plant is a decision on investment.'),
    item('The rent of an office tower taken for twenty years.', 'top', 'sales', 'A lease of this length is agreed at the top.'),
  ],
});

const CONTROL: Fact[] = [
  fact('Every cost is controllable at some level and over a long enough time.', 'Rent and depreciation cannot be controlled by anybody.', 'The board can end a lease or sell a plant. A foreman cannot.'),
  fact('A fixed cost can be controllable by the manager of a centre.', 'Controllable cost is another name for variable cost.', 'A manager may decide on training or repairs, which do not move with output.'),
  fact('A variable cost may be outside the control of the manager who uses the item.', 'Every variable cost is controllable by the manager who uses the item.', 'The price of power moves the cost per unit, and the user of the power does not set it.'),
  fact('A cost that belongs to one department alone may still be uncontrollable by its head.', 'A cost that belongs to one department alone is always controllable by its head.', 'The head’s own salary is an example. Somebody higher decides on it.'),
  fact('Two managers may share the control of one cost: one the price, the other the quantity.', 'Each cost must be controlled wholly by one manager.', 'Material cost is the usual case. That is why its variance is split in two.'),
  fact('A manager can be asked to answer for a cost that depends strongly, though not fully, on the manager’s own acts.', 'A manager answers for a cost only if nobody else can influence it at all.', 'Hardly any cost is under the full control of one person. A strong influence is enough.'),
  fact('Uncontrollable costs may be shown in a report, if they are kept apart from the others.', 'Uncontrollable costs must be added to the total by which the manager is judged.', 'They tell the manager what the centre costs in all, but are not part of the judgement.'),
  fact('A longer period makes more costs controllable.', 'The length of the period has no effect on whether a cost is controllable.', 'Contracts end, machines wear out and staff can be moved in time.'),
];
const control = factTemplate({ id: 'C49.true-of-controllable-cost', conceptId: 'c3', difficulty: 'medium', about: 'controllable and uncontrollable cost', facts: CONTROL, hints: ['Controllable by whom, and within what time?'] });

// ---------------------------------------------------------------- c4

const FAULTS: Scene[] = [
  {
    stem: 'A foreman gets this report: “Budget for 10,000 units ₹ 4,00,000; actual cost of 12,000 units ₹ 4,50,000; adverse ₹ 50,000.” Most of the cost is variable. What is the main fault?',
    correct: 'The budget was not adjusted to the 12,000 units that were made',
    wrong: [
      err('The report should show the profit earned on the 12,000 units', 'Asked a cost centre for profit.', 'The foreman does not sell anything.', true),
      err('The actual cost should be stated for 10,000 units', 'Adjusted the wrong side.', 'What was spent is a fact. The allowance has to follow the output.'),
      err('Nothing is wrong, because the budget was in fact exceeded', 'Compared two different outputs.', 'If all of it were variable, 12,000 units would be allowed ₹ 4,80,000.'),
    ],
    why: 'A foreman who makes more units must spend more on them. Only a flexed budget tells whether the money was well used.',
  },
  {
    stem: 'The report of a repair shop lists wages, spares, a share of the managing director’s salary and a share of factory rent, with one total variance. The head of the shop is asked to explain it. What should be changed first?',
    correct: 'Separate the costs that the head of the shop controls from the others',
    wrong: [
      err('Send the report to the managing director instead', 'Moved the report away from the person who can act.', 'The head of the shop controls wages and spares and should see them.', true),
      err('Replace the shares by a percentage of wages', 'Changed the basis of a cost that should not count.', 'No basis makes the shares controllable in the repair shop.'),
      err('Leave out the budget, since rent cannot be planned', 'Threw away the yardstick.', 'Rent is easy to plan. The trouble is that the shop does not decide on it.'),
    ],
    why: 'One total mixes good or bad work in the shop with decisions taken at the top. The head of the shop can explain only the first.',
  },
  {
    stem: 'A foreman gets the report for April on 28 June. It is complete and correct to the last rupee. What is the main weakness?',
    correct: 'It comes too late for the foreman to act on it',
    wrong: [
      err('It should have been checked by the auditors first', 'Asked for still more delay.', 'A report for control needs speed more than perfect accuracy.', true),
      err('It should have been sent to the board and not to the foreman', 'Chose the wrong reader.', 'The foreman is the one who can act on the costs of the shop.'),
      err('It should have covered a whole year', 'Asked for a longer period.', 'The person closest to the work needs figures often, even daily.'),
    ],
    why: 'By the end of June nobody remembers what went wrong in April, and it may have gone wrong in May as well. Good estimates in time beat exact figures too late.',
  },
  {
    stem: 'The board of a company with 40 shops gets 600 pages a month: every cost line of every shop. The directors have stopped reading them. What would help most?',
    correct: 'One page of totals, with the few shops that are far from budget',
    wrong: [
      err('The same pages, sent each week so that they are shorter', 'Kept the detail and raised the number of reports.', 'Directors need less detail and longer periods than foremen.', true),
      err('The same pages without the budget figures', 'Took out the useful part.', 'The comparison with budget tells where to look.'),
      err('No reports at all, since the foremen see their own', 'Cut the link between the levels.', 'The board has to know how the shops are doing as a whole.'),
    ],
    why: 'Detail falls as reports climb. Showing only the exceptions guides busy readers to what needs their attention.',
  },
  {
    stem: 'A foreman’s report shows “material adverse ₹ 12,000”. The shop used exactly the standard quantity, but the price of steel went up. What is wrong with the report?',
    correct: 'A price difference has been charged to a person who controls only usage',
    wrong: [
      err('Nothing, as the material was used in the foreman’s shop', 'Charged cost where it arose and not where it was decided.', 'The foreman used just what was allowed.', true),
      err('The variance should be favourable, as no material was wasted', 'Mixed up usage and price.', 'No waste gives no usage variance. It does not make one favourable.'),
      err('The standard price should be raised after each purchase', 'Changed the yardstick to fit the result.', 'Then nobody would ever see a price difference.'),
    ],
    why: 'Material cost has two parts with two managers. Price goes to the purchase office, or is shown as a change in the market.',
  },
  {
    stem: 'A report shows a favourable variance of ₹ 90,000 on repairs. The foreman is praised. Three months later two machines break down. What does the case show?',
    correct: 'A favourable variance needs a question too, as useful work may have been skipped',
    wrong: [
      err('Repairs should never have a budget, as breakdowns cannot be planned', 'Gave up on planning.', 'Regular care of machines can be planned, and its cost with it.', true),
      err('The foreman should have been given a smaller budget', 'Drew the opposite lesson.', 'The money was needed. It was not spent.'),
      err('Favourable variances should be left out of the reports', 'Hid the sign of the trouble.', 'The variance was the first hint that repairs had not been done.'),
    ],
    why: 'Spending less than planned is good only if the work was done. Reports should be read together with output, quality and repairs done.',
  },
  {
    stem: 'The head of a clinic is not an accountant. The monthly report speaks of “absorbed overheads” and “efficiency variance”, in rupees only. The head puts it away unread. What change serves best?',
    correct: 'Plain words, and hours and patients beside the rupees',
    wrong: [
      err('A course in accounting for the head of the clinic', 'Asked the reader to fit the report.', 'A report should be written so that its user can read it.', true),
      err('More decimal places, so that the figures can be trusted', 'Added detail that hides the message.', 'Exactness was not the problem.'),
      err('Sending the report to the accountant only', 'Took the report away from the one who can act.', 'The accountant cannot change how the clinic is run.'),
    ],
    why: 'People who run the work think in hours, patients and kilograms. Reports in such terms are read and used.',
  },
  {
    stem: 'A cutting shop saves cloth worth ₹ 20,000 by cutting faster. The sewing shop then needs ₹ 60,000 more in wages, as the edges are rough. Each report shows only its own shop. What does the case show?',
    correct: 'A centre can look good while the firm as a whole loses',
    wrong: [
      err('The head of the sewing shop has worked badly', 'Blamed the place where the cost was seen.', 'The rough edges came from the cutting shop.', true),
      err('The cutting shop should get a reward for the saving', 'Looked at one report only.', 'The firm lost ₹ 40,000 on the change.'),
      err('Both shops should be left without a budget', 'Threw the system away.', 'The reports need a link between the shops, such as a charge for rework.'),
    ],
    why: 'Centres depend on each other. Reports for each centre must be read together, and extra cost should go to the centre that caused it.',
  },
];
const faults = sceneTemplate({ id: 'C49.what-is-wrong-with-the-report', conceptId: 'c4', difficulty: 'complex', scenes: FAULTS, hints: ['Can the reader act on it, and is it fair to the reader?'] });

// ---------------------------------------------------------------- c5

const levels = classifyTemplate({
  id: 'C49.which-level-gets-the-report',
  conceptId: 'c5',
  difficulty: 'medium',
  cats: {
    foreman: { label: 'Foreman of one shop', means: 'A foreman needs frequent and detailed figures for one shop, many of them in hours and kilograms.' },
    works: { label: 'Works manager over all the shops', means: 'A works manager needs a line for each shop and the cost of the works office.' },
    md: { label: 'Managing director', means: 'A managing director needs one line for each function, with profit, once a month.' },
    sales: { label: 'Manager of a sales region', means: 'A regional sales manager needs sales, margins and selling expenses of the region.' },
  },
  ask: 'For whom is this report made?',
  hints: ['How much detail does it hold, and for how large a part of the firm?'],
  items: [
    item('Each morning: hours lost, kilograms used and units spoiled on the day before, machine by machine.', 'foreman', 'works', 'Only the person next to the machines can use such detail every day.'),
    item('Each week: wages, stores and power of the drilling shop against the allowance for its output.', 'foreman', 'works', 'It covers one shop and only costs that its head can change.'),
    item('Each month: one line for each of six shops, the works office, and total controllable cost against budget.', 'works', 'md', 'It adds up the reports of the shops for the person above them.'),
    item('Each month: total variances of the drilling, welding and paint shops, with notes on the two largest.', 'works', 'foreman', 'It compares several shops, so it goes to the person in charge of all of them.'),
    item('Each month: one line each for production, sales, finance and research, and profit against budget.', 'md', 'works', 'All functions meet only at the top.'),
    item('Each quarter: profit of the company against plan, with half a page on the largest differences.', 'md', 'sales', 'Little detail, long period and the whole company: this is a report for the top.'),
    item('Each week: orders won and lost in the northern states, discounts given and travel cost.', 'sales', 'md', 'It holds what the person selling in that area can act on.'),
    item('Each month: sales of every product in one region against its target, with samples and travel spent.', 'sales', 'works', 'It is about selling in one area.'),
  ],
});

// ---------------------------------------------------------------- c7

const PEOPLE: Scene[] = [
  {
    stem: 'The workshop of a museum agrees to build a stand for the events team for ₹ 5,00,000. Halfway through, the events team changes its mind about the design, and the work done again costs ₹ 60,000. Where should the ₹ 60,000 go?',
    correct: 'To the events team, whose change of mind caused it',
    wrong: [
      err('To the workshop, where the work was done again', 'Charged the place and not the cause.', 'The workshop had built what was agreed and could not avoid the extra work.', true),
      err('To general overhead, shared by all departments', 'Hid the cost where nobody will ask about it.', 'The events team would have no reason to settle its plans earlier next time.'),
      err('Half to each, so that both of them keep quiet', 'Split the cost without a reason.', 'The workshop did nothing to cause it.'),
    ],
    why: 'When the cost goes to its cause, the events team will settle its plans before the work starts. If it stays in the workshop, the same thing will happen again.',
  },
  {
    stem: 'The computer department is a free service in a firm. Other departments ask for far more work than it can do, and many of the reports it makes are never read. What is a sensible change?',
    correct: 'Charge users a rate, set beforehand, for each hour of work they ask for',
    wrong: [
      err('Share its cost among departments equally at the end of the year', 'Chose a charge that does not depend on use.', 'A department would still pay nothing extra for asking for more.', true),
      err('Charge users whatever the department has actually spent', 'Passed inefficiency on to the users.', 'Users would pay for overspending that they cannot control.'),
      err('Let the department refuse work without giving reasons', 'Dealt with the queue and not with its cause.', 'Useful work might be refused, and useless work done.'),
    ],
    why: 'A price makes users think about what they need. A rate set beforehand keeps the department’s own overspending in its own report.',
  },
  {
    stem: 'The head of a profit centre is judged on this year’s profit alone. In November the head stops staff training and puts off the repair of a roof. What is the danger?',
    correct: 'This year’s report looks better while later years pay for it',
    wrong: [
      err('None, since the costs were controllable by the head of the centre', 'Took “controllable” for “may be cut without harm”.', 'The right to decide does not make each decision wise.', true),
      err('The profit of this year will be too low', 'Turned the effect round.', 'Cutting the costs raises this year’s profit.'),
      err('The costs will be moved to another centre', 'Looked for a shift of cost between centres.', 'They are moved in time, not to another centre.'),
    ],
    why: 'A single measure over a short time invites managers to cut what pays off later. Measures of training, quality and condition of assets should stand beside profit.',
  },
  {
    stem: 'Division X can buy a part inside the firm from Division Y or outside at ₹ 5 less. Y has idle capacity, and its extra cost for the part is far below either price. X buys outside to improve its own result. What has gone wrong?',
    correct: 'The aim of the division and the aim of the firm have come apart',
    wrong: [
      err('Nothing, as each division should look after its own result', 'Forgot the firm as a whole.', 'The firm pays an outsider for what it could make for less.', true),
      err('Division X should not be allowed to choose where it buys', 'Went straight to taking the decision away.', 'A better price between the divisions would keep the freedom and mend the result.'),
      err('Division Y should raise its price to cover its idle capacity', 'Made the gap wider.', 'A higher price would send X outside more often.'),
    ],
    why: 'A good system makes the act that is best for the division also best for the firm. This is called goal congruence.',
  },
  {
    stem: 'A works manager cuts every budget request by 10%. The foremen have noticed, and now ask for 10% more than they need. What does this show?',
    correct: 'Budgets are being padded, because the foremen expect a blind cut',
    wrong: [
      err('The foremen now take part in setting budgets as they should', 'Took a game for participation.', 'True participation means an open talk about what the work needs.', true),
      err('The cut of 10% should be raised to 20%', 'Answered the game with more of it.', 'The foremen would then add 20% or more.'),
      err('Budgets for foremen serve no purpose', 'Gave up the tool for the way it was used.', 'The trouble lies in the blind cut and not in having a budget.'),
    ],
    why: 'Blind cuts teach people to add slack. Requests tied to planned output and activities can be discussed line by line.',
  },
  {
    stem: 'Two foremen share one repair crew. Its cost is split equally. One of them calls the crew for every small thing, the other hardly ever. What change would make the reports fairer?',
    correct: 'Charge each foreman for the hours of the crew that were used',
    wrong: [
      err('Charge both by the floor space of their shops', 'Changed one arbitrary basis for another.', 'Space does not measure how often the crew is called.', true),
      err('Leave the cost of the crew out of both reports', 'Took away the reason to use the crew with care.', 'The foremen decide how often to call it, so they should see the cost.'),
      err('Give the whole cost to the foreman of the larger shop', 'Went by size and not by use.', 'The larger shop may be the one that hardly calls the crew.'),
    ],
    why: 'A foreman can control the number of calls. A charge by use makes the cost controllable and visible.',
  },
  {
    stem: 'A responsibility report shows a large adverse variance in the dye house. The works manager writes: “Explain by tonight who is to blame.” What is the likely effect over time?',
    correct: 'People will hide problems and defend themselves, and learn little',
    wrong: [
      err('Variances will vanish, because everybody will take more care', 'Expected fear to improve work.', 'Fear improves the reports, not the work.', true),
      err('Reports will reach the works manager sooner', 'Expected bad news to travel faster.', 'People tend to hold back news for which they will be blamed.'),
      err('Nothing will change, as a report is only a set of figures', 'Forgot that people read and answer reports.', 'How reports are used shapes what people put into them.'),
    ],
    why: 'Reports are there to find causes and to help. The person in charge often knows the cause best and will share it if it is safe to do so.',
  },
  {
    stem: 'The head of a cost centre turns down a rush order that would earn the firm ₹ 2,00,000, because overtime of ₹ 30,000 would spoil the centre’s report. Which change deals with the cause?',
    correct: 'Charge the overtime of rush orders to the department that asks for them',
    wrong: [
      err('Forbid the head of a cost centre to turn down any order', 'Gave an order in place of mending the measure.', 'The report would still punish the centre for helping.', true),
      err('Make the centre bear the overtime out of its next budget', 'Kept the penalty and moved it in time.', 'The head would refuse such orders just the same.'),
      err('Stop reporting overtime in all the centres', 'Removed useful information.', 'Overtime from poor planning inside a centre should still be seen.'),
    ],
    why: 'The head acted sensibly under a poor measure. If the cost follows the request, the centre no longer loses by helping.',
  },
];
const people = sceneTemplate({ id: 'C49.how-managers-respond', conceptId: 'c7', difficulty: 'medium', scenes: PEOPLE, hints: ['What does the report reward, and is that good for the firm?'] });

const LIMITS: Fact[] = [
  fact('A centre can improve its own result in a way that harms the firm as a whole.', 'If each centre improves its own result, the firm as a whole always gains.', 'Centres depend on each other. A saving in one may cause a larger cost in the next.'),
  fact('Goal congruence means that what is good for the centre is also good for the firm.', 'Goal congruence means that all centres have the same budget.', 'It is about aims that point in the same direction.'),
  fact('Charging a service at a budgeted rate keeps overspending of the service department in its own report.', 'Charging a service at its actual cost keeps overspending in the report of the service department.', 'Actual cost would carry any waste to the users, who cannot control it.'),
  fact('Common costs shared among centres on a rough basis say little about how well a centre is managed.', 'Sharing all common costs among centres shows best how well each is managed.', 'The share changes with the basis, not with the work of the manager.'),
  fact('Quality, delivery and safety should be watched beside cost and profit.', 'If cost is within budget, nothing else needs to be reported.', 'Cost can be kept low by poor work that customers will notice later.'),
  fact('The system fits a firm run by functions; a firm run by processes that cross departments may need shared measures.', 'The system works best where nobody can say who is in charge of what.', 'Lines of authority are its base. Where teams from several departments share a process, one centre’s figure tells little.'),
  fact('Extra cost caused by another department should be charged to the department that caused it.', 'Extra cost always stays in the department where the work was done.', 'Otherwise the department that caused it has no reason to change.'),
  fact('Managers judged on one short-term figure may put off training and repairs.', 'Judging managers on one short-term figure protects spending on training and repairs.', 'Such spending lowers this year’s figure and helps only later.'),
];
const limits = statementsTemplate({ id: 'C49.statements-on-limits', conceptId: 'c7', difficulty: 'complex', about: 'responsibility centres and the way managers act', facts: LIMITS, hints: ['Would this lead a manager to do what is good for the firm?'] });

export const wordTemplates: Template[] = [idea, ideaTf, whose, heads, measures, control, levels, people, faults, limits].map((t) => twoMarks(t as Template) as Template);
