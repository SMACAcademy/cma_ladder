/** K31 word templates: which ratio moves (c4), names (c1), standards and budgets (c7), the plan for a profit (c5), reading ratios (c4), levers (c6). */
import type { Template } from '../api';
import { classifyTemplate, err, fact, factTemplate, item, matchTemplate, sceneTemplate, statementsTemplate, tfTemplate, type Fact, type Scene } from '../C/costing.shared';
import { twoMarks } from './K27.shared';

// ---------------------------------------------------------------- which ratio shows it (c4)

type Ratio = 'efficiency' | 'capacity' | 'calendar' | 'usage';
const whichRatio = classifyTemplate<Ratio>({
  id: 'K31.which-ratio-shows-it',
  conceptId: 'c4',
  difficulty: 'easy',
  cats: {
    efficiency: { label: 'Efficiency ratio', means: 'It compares the standard hours of the output with the hours worked.' },
    capacity: { label: 'Capacity ratio', means: 'It compares the hours worked with the hours budgeted for the days worked.' },
    calendar: { label: 'Calendar ratio', means: 'It compares the days worked with the days in the budget.' },
    usage: { label: 'Capacity usage ratio', means: 'It compares the hours in the budget with the most hours that the plant could run.' },
  },
  ask: 'Besides the activity ratio, which ratio shows this?',
  conventions: ['The capacity ratio is worked on the hours budgeted for the days really worked.'],
  hints: ['Was it the pace, the hours of a day, the number of days, or the budget itself?'],
  items: [
    item('New operators need more time for each unit than the standard allows.', 'efficiency', 'capacity', 'The hours are worked, but they bring less output.'),
    item('A better cutting tool lets each unit be made in less than the standard time.', 'efficiency', 'capacity', 'The same output needs fewer hours.'),
    item('Units had to be made again, and only good units count as output.', 'efficiency', 'capacity', 'Hours were worked without any output that counts.'),
    item('Orders were short, so one line stood still for a week in which the works were open.', 'capacity', 'calendar', 'The days were worked, but fewer hours were run on them.'),
    item('A machine broke down, and its operators were sent home for the rest of each day.', 'capacity', 'efficiency', 'Hours that had been budgeted were not worked. The pace of the others did not change.'),
    item('To finish a rush order, two hours of overtime were worked each day.', 'capacity', 'calendar', 'More hours were worked on the same days.'),
    item('Many people were absent through illness, and the rest worked at the usual pace.', 'capacity', 'efficiency', 'Hours were missing on days on which the works were open.'),
    item('The state declared two further public holidays, and the works were closed on them.', 'calendar', 'capacity', 'There were fewer working days than in the budget.'),
    item('The works were open on one Sunday more than the budget had foreseen.', 'calendar', 'capacity', 'There was one working day more.'),
    item('The day of an election was declared a holiday after the budget had been made, and the works did not open.', 'calendar', 'capacity', 'One working day of the budget was missing.'),
    item('The board budgets for one shift, although the machines could run in three.', 'usage', 'capacity', 'The budget itself leaves two thirds of the possible hours unused.'),
    item('Next year’s budget plans to run four new machines, bought to use the hall better, for half of the possible time only.', 'usage', 'efficiency', 'The most hours possible rise more than the hours in the budget.'),
    item('The budget for the slack season was set at 60% of what the plant can run.', 'usage', 'calendar', 'It is a decision in the budget, and not an event of the month.'),
  ],
});

// ---------------------------------------------------------------- names (c1)

const match = matchTemplate({
  id: 'K31.match-the-ratios',
  conceptId: 'c1',
  difficulty: 'medium',
  intro: 'Match each ratio with the way in which it is worked. Each is × 100.',
  heads: ['Ratio', 'Worked as'],
  pairs: [
    ['Efficiency ratio', 'Standard hours of the output ÷ hours worked'],
    ['Activity ratio', 'Standard hours of the output ÷ budgeted hours'],
    ['Capacity utilisation ratio', 'Hours worked ÷ budgeted hours'],
    ['Capacity usage ratio', 'Budgeted hours ÷ most hours possible'],
    ['Calendar ratio', 'Days worked ÷ days in the budget'],
    ['Idle time ratio', 'Idle hours ÷ budgeted hours'],
    ['Cost ratio', 'Actual cost ÷ standard cost of the output'],
  ],
  hints: ['The base of a ratio stands after the division sign. What is each one measured against?'],
});

const RATIOS: Fact[] = [
  fact('The activity ratio is the efficiency ratio × the capacity ratio, if the days were those of the budget.', 'The activity ratio is the efficiency ratio + the capacity ratio − 100%, if the days were those of the budget.', 'Hours worked cancel out when the two ratios are multiplied.'),
  fact('An activity ratio of 100% can hide a poor efficiency ratio.', 'An activity ratio of 100% proves that the efficiency ratio is 100% as well.', 'More hours than budgeted can make up for a slow pace.'),
  fact('The efficiency ratio can be high in a month in which the plant stood still for days.', 'The efficiency ratio is always low in a month in which the plant stood still for days.', 'It looks only at the hours that were worked.'),
  fact('The fixed overhead volume variance is budgeted overheads × (activity ratio − 100%).', 'The fixed overhead volume variance is budgeted overheads × (efficiency ratio − 100%).', 'Overheads are absorbed on the standard hours of the output, and the activity ratio compares them with the budget.'),
  fact('A calendar, capacity or efficiency ratio below 100% goes with an adverse variance of fixed overheads.', 'A calendar, capacity or efficiency ratio below 100% goes with a favourable variance of fixed overheads.', 'Fewer hours or less output than the base absorb less than the base.'),
  fact('To find one efficiency ratio for two shops, their hours have to be added first.', 'To find one efficiency ratio for two shops, their ratios have to be added and divided by two.', 'A shop with more hours counts for more.'),
  fact('The efficiency ratio of a firm can fall although each shop has become quicker.', 'If each shop has become quicker, the efficiency ratio of the firm must rise.', 'Hours may have moved to the shop with the lower ratio.'),
  fact('Ratios make months of different size comparable.', 'Ratios are of use only if all months have the same number of hours.', 'They are free of rupees and of the size of the month.'),
  fact('The capacity usage ratio tells how much of the plant the budget wants to use.', 'The capacity usage ratio tells how fast people worked.', 'It compares budgeted hours with the most hours possible.'),
  fact('An efficiency ratio far above 100% month after month is a reason to look at the standard time.', 'An efficiency ratio far above 100% month after month proves that the standard time is right.', 'A standard that is much too loose makes everybody look quick.'),
  fact('With the cost ratio, stock at standard cost can be brought to actual cost.', 'With the capacity ratio, stock at standard cost can be brought to actual cost.', 'The cost ratio compares actual and standard cost of the output.'),
  fact('If the calendar ratio is shown apart, capacity is worked on the hours of the days worked.', 'If the calendar ratio is shown apart, capacity is worked on the hours of all days in the budget.', 'If not, the lost days would count twice.'),
];

// ---------------------------------------------------------------- standards and budgets (c7)

type System = 'standard' | 'budget' | 'both' | 'neither';
const whose = classifyTemplate<System>({
  id: 'K31.standard-costing-or-budgetary-control',
  conceptId: 'c7',
  difficulty: 'easy',
  cats: {
    standard: { label: 'Standard costing only', means: 'Standard costing sets what one unit should take and cost, and splits the gap by cause.' },
    budget: { label: 'Budgetary control only', means: 'Budgetary control sets totals for a period, for every part of the firm.' },
    both: { label: 'Both systems', means: 'Both set figures in advance, compare the results with them and act on the gaps.' },
    neither: { label: 'Neither system', means: 'This is for work that sets no figure in advance or compares nothing.' },
  },
  ask: 'To which system does this belong?',
  hints: ['Is it about one unit, or about the total of a period?', 'Is anything set in advance?'],
  items: [
    item('It says how many kilograms and hours one unit should take.', 'standard', 'budget', 'What one unit needs is laid down in a standard.'),
    item('It splits a gap in wages into rate and efficiency.', 'standard', 'both', 'This needs a standard rate and standard hours for the output.'),
    item('It values stock at a cost set in advance, so that prices need not be traced for each issue.', 'standard', 'both', 'Stock at standard cost is a use of the standard for a unit.'),
    item('It plans the money for research and for new machines.', 'budget', 'both', 'Research and capital spending are planned in totals, and no unit of output carries a standard for them.'),
    item('It plans receipts and payments for each month.', 'budget', 'both', 'This is a cash budget. A standard says nothing about when money comes and goes.'),
    item('It gives each department head a limit for spending in the year.', 'budget', 'standard', 'A budget is a sum for a period that a head answers for.'),
    item('It can run in a school or an office that makes no units at all.', 'budget', 'both', 'Totals can be planned everywhere. Standards need work that repeats.'),
    item('It fixes figures in advance and compares the results with them.', 'both', 'budget', 'This is the common ground of the two systems.'),
    item('It draws the eye of the managers to large gaps, and leaves small ones alone.', 'both', 'standard', 'Management by exception can be used with budgets and with standards.'),
    item('It makes somebody answer for each gap between plan and result.', 'both', 'budget', 'Gaps are of use only if they have an owner, in either system.'),
    item('It adds up the cost of an order from job tickets after the work is done, and stops there.', 'neither', 'standard', 'This is historical costing. Nothing was set in advance.'),
    item('It records what was sold last month, without a plan to compare it with.', 'neither', 'budget', 'A record alone controls nothing.'),
    item('It prepares the published accounts from the vouchers of the year.', 'neither', 'both', 'Published accounts look back and hold no targets.'),
  ],
});

const SYSTEMS: Fact[] = [
  fact('A budget sets totals for a period, and a standard sets the cost of one unit.', 'A budget sets the cost of one unit, and a standard sets totals for a period.', 'This is why budgets are built with the help of standards.'),
  fact('Budgetary control can be run without standard costing.', 'Budgetary control cannot be run without standard costing.', 'Totals can be planned from past figures too, though with less precision.'),
  fact('Budgets cover all parts of a firm, such as selling, research and cash.', 'Budgets cover only the costs of production.', 'Standard costing is the narrower system, as it looks at costs of units.'),
  fact('A standard cost is a target for the cost of work done at a stated efficiency.', 'A standard cost is the average cost of the last few years.', 'It is set from a study of what the work should take.'),
  fact('With standards, the budget can be flexed to the output that was made.', 'With standards, the budget must stay as it was, whatever output was made.', 'Standard cost of a unit × units made gives the cost allowed.'),
  fact('Standard costing suits work that repeats more than single orders to the wish of a customer.', 'Standard costing suits single orders to the wish of a customer more than work that repeats.', 'A standard is worth its cost only if it is used often.'),
  fact('A standard that is out of date can do more harm than good.', 'A standard that is out of date still gives useful variances.', 'Its variances mix old errors of the standard with the work of the month.'),
  fact('Standards that nobody can reach discourage people.', 'Standards that nobody can reach bring out the best in people.', 'If failure is certain, people stop trying.'),
  fact('A budget may be changed when conditions change in the year, while a standard is kept for longer.', 'A standard may be changed every month, while a budget can never be changed.', 'Standards need a steady base, so that months can be compared.'),
  fact('A budget by itself does not bring a profit.', 'A firm that has a budget is safe from losses.', 'Someone has to act on the gaps. A budget can even give a false feeling of safety.'),
  fact('Standard costing can save clerical work, as issues and stock are recorded at one price.', 'Standard costing always needs more clerical work, as each issue is priced at its own cost.', 'Only quantities have to be recorded for each issue.'),
  fact('Both systems need prompt reports to be of use.', 'Only budgetary control needs prompt reports, as standards look at the past.', 'A gap that is reported months later can no longer be put right.'),
];
const systems = factTemplate({
  id: 'K31.true-standards-and-budgets',
  conceptId: 'c7',
  difficulty: 'easy',
  about: 'standard costing and budgetary control',
  hints: ['One system thinks in units, the other in totals of a period.'],
  facts: SYSTEMS,
});

// ---------------------------------------------------------------- planning a profit (c5)

const PLANNING: Fact[] = [
  fact('Profit planning starts from the profit that is wanted and asks what must happen to reach it.', 'Profit planning starts from last year’s costs and takes the profit that is left.', 'The goal is set first. The plan is then built to meet it.'),
  fact('The profit goal should fit the capital that is tied up in the firm.', 'The profit goal should be the same for all firms of a trade.', 'Owners compare the profit with what their capital could earn elsewhere.'),
  fact('After the goal has been set, the expected sales are the next step.', 'After the goal has been set, the wages of the year are the next step.', 'Sales decide how much is made, and most costs follow from that.'),
  fact('If the first plan misses the goal, the plan is worked again with other prices, volumes or costs.', 'If the first plan misses the goal, the figures of the budget are raised until it fits.', 'A gap is closed by actions, and not by hopeful figures.'),
  fact('A profit goal that the plant and the market cannot support is of no use.', 'A profit goal should always lie beyond what plant and market can support.', 'People give up a target that they know to be out of reach.'),
  fact('Budgets turn the profit plan into tasks for each department.', 'Budgets are written first, and the profit plan is a summary of them.', 'The plan says where to go, and the budgets say who does what.'),
  fact('Standards help profit planning, as they give the cost of any planned output.', 'Standards are of no use for profit planning, as they look only at the past.', 'Standard cost × planned units is the first draft of the cost budget.'),
  fact('Profit control compares the results with the plan during the year.', 'Profit control compares the results with the plan once, after the year has ended.', 'Only gaps that are seen early can still be closed.'),
  fact('Spending on research or training that may be cut is an open choice in the plan.', 'Spending on research or training cannot be touched in the plan.', 'It is discretionary cost. But a cut today may harm the profit of later years.'),
  fact('A plan needs money for stock and debtors as well as a profit.', 'A plan with a good profit never lacks money.', 'More sales tie up more working capital before customers pay.'),
  fact('A profit goal after tax has to be turned into a profit before tax for the plan.', 'A profit goal after tax can be used in the plan as it is.', 'Budgets of sales and cost lead to a profit before tax.'),
  fact('A new firm can take the costs of like firms as a first estimate.', 'A new firm cannot plan a profit, as it has no past figures.', 'Figures of the trade, offers of suppliers and studies of the work can take the place of a past.'),
];
const planning = factTemplate({
  id: 'K31.true-profit-planning',
  conceptId: 'c5',
  difficulty: 'medium',
  about: 'planning and controlling a profit',
  hints: ['What is the starting point, and what follows from it?'],
  facts: PLANNING,
});

// ---------------------------------------------------------------- reading the ratios (c4)

const READING: Scene[] = [
  {
    stem: 'A works reports an efficiency ratio of 112% and a capacity ratio of 75%. Its manager asks for ten more workers, “as my people are at their limit”. What should the board do first?',
    correct: 'Find out why a quarter of the budgeted hours was not worked',
    wrong: [err('Hire the ten workers, as the pace is already above the standard', 'Read the pace as a lack of people.', 'Hours that had been budgeted were not worked. More people would add to them.', true), err('Raise the pace further, so that the capacity ratio reaches 100%', 'Expected the pace to fill the hours.', 'A quicker pace needs even fewer hours for the same output.'), err('Do nothing, as the two ratios together are above 100%', 'Did not multiply the ratios.', '112% × 75% = 84%. The output is well below the budget.')],
    why: 'People work faster than the standard, but only three quarters of the budgeted hours were worked. Orders, material or machines may be missing.',
  },
  {
    stem: 'In May and in June a works reached an activity ratio of 100%. In May capacity and efficiency were 100% as well. In June capacity was 125% and efficiency 80%. Overtime is paid at a higher rate. What can be said?',
    correct: 'June brought the same output as May, but at a higher cost',
    wrong: [err('Both months were equally good, as the activity ratio is the same', 'Stopped at the activity ratio.', 'It shows the output against the budget, and not what the output took.', true), err('June was better, as a quarter more hours were worked', 'Took more hours for a success.', 'The hours brought no more output than in May.'), err('June brought less output than May, as the pace was lower', 'Looked at the efficiency ratio alone.', '125% × 80% = 100%. The output was the same.')],
    why: 'A quarter more hours were needed for the same standard hours of output, and overtime costs more an hour.',
  },
  {
    stem: 'For eight months the packing shop has shown an efficiency ratio of about 140%, while all other shops lie near 100%. The bonus of the shop follows the ratio. What should be looked at first?',
    correct: 'Whether the standard time of the packing shop is too loose',
    wrong: [err('Whether the other shops can be given the methods of the packing shop', 'Took the ratio for a proven pace.', 'First it must be clear that the pace is real.', true), err('Whether the packing shop can be left with half of its people', 'Drew a large step from one ratio.', 'If the standard is loose, the shop may need all its people.'), err('Whether the bonus of the packing shop should be raised', 'Trusted the measure.', 'A loose standard may have led to a bonus that was not earned.')],
    why: 'One shop so far above all others for so long points to the yardstick. A new study of the work will show it.',
  },
  {
    stem: 'The output of a month was 8% below the budget. The calendar ratio was 92%, and both the capacity ratio on the days worked and the efficiency ratio were 100%. The board wants to know who is to blame. What is the answer?',
    correct: 'Nobody in the works, as the whole gap comes from missing days',
    wrong: [err('The operators, as 8% of the output is missing', 'Looked at the output alone.', 'Their pace was exactly the standard.', true), err('The planning office of the works, as machines stood idle', 'Took lost days for lost hours.', 'On the days worked all budgeted hours were used.'), err('The sales office, as orders must have been missing', 'Guessed a cause that the ratios do not show.', 'A lack of orders would lower the capacity ratio of the days worked.')],
    why: 'The three ratios multiply to 92%, and only the calendar ratio differs from 100%.',
  },
  {
    stem: 'The capacity ratio of a works fell from 100% to 85% after its largest customer had left. The efficiency ratio stayed at 100%. Who should explain the capacity variance to the board?',
    correct: 'The sales office, as the works had no orders for these hours',
    wrong: [err('The works manager, as capacity variances arise in the works', 'Went by the place and not by the cause.', 'The machines and people were ready. Orders were missing.', true), err('The buying office, as fewer goods were bought', 'Took an effect for the cause.', 'Less was bought because less was needed.'), err('Nobody, as an efficiency ratio of 100% leaves nothing to explain', 'Looked at one ratio only.', 'Fifteen per cent of the hours were not used, and the overheads go on.')],
    why: 'A ratio shows where a gap appears. Who answers for it depends on the cause, and here a customer was lost.',
  },
  {
    stem: 'A works has had an activity ratio of 108% for three months, and its manager expects praise. In the same time the finished goods in the store have doubled. What do you tell the board?',
    correct: 'More was made than customers bought, so the high ratio is no gain yet',
    wrong: [err('The works did well, as fixed overheads were absorbed beyond the budget', 'Took absorbed overheads for a profit.', 'The overheads lie in goods that nobody has bought.', true), err('The sales office did well, as the output rose above the plan', 'Took output for sales.', 'The growing store shows that sales did not follow.'), err('The standard time must be wrong, as no works can pass 100%', 'Took 100% for a limit.', 'More hours or a better pace can lead beyond the budget.')],
    why: 'The activity ratio looks at output, and not at sales. The rise of the store shows that a part of the output waits for a buyer.',
  },
  {
    stem: 'A plant shows a capacity usage ratio of 60% and a capacity utilisation ratio of 100%. A director says that the plant is fully used. What is right?',
    correct: 'The budget was met, but by plan two fifths of the possible hours stay idle',
    wrong: [err('The director is right, as the hours worked reached 100%', 'Took the budget for the limit of the plant.', '100% is measured against the budget, which uses only 60% of the possible hours.', true), err('The plant worked only 60% of the hours in its budget', 'Exchanged the two ratios.', 'The hours worked are compared with the budget in the utilisation ratio, and that is 100%.'), err('The operators lost two fifths of their time', 'Read a planned gap as lost time.', 'The budget never asked for these hours.')],
    why: 'Usage compares the budget with the most hours possible. Utilisation compares the hours worked with the budget.',
  },
  {
    stem: 'A works took on a new product with many short runs. Its efficiency ratio fell from 100% to 90%. The standard times cover the running of the machines, but not their setting. What should be done before people are blamed?',
    correct: 'Put a time for setting into the standard and work the ratio again',
    wrong: [err('Compare the ratio with that of another works', 'Looked outside for a cause that lies in the standard.', 'The other works may have long runs, or standards with setting time.', true), err('Make longer runs than are ordered, so that the ratio recovers', 'Served the ratio and not the firm.', 'Goods that nobody ordered would fill the store.'), err('Lower all standard times by a tenth, so that people try harder', 'Made the standard still harder to meet.', 'The standard is missing work that has to be done.')],
    why: 'Each short run needs a setting, and the standard gives no time for it. So a part of the fall comes from the yardstick.',
  },
  {
    stem: 'The efficiency ratio of a shop rose from 95% to 108%. In the same month the rejects, which are counted as output, doubled. What should happen before the shop is praised?',
    correct: 'The ratio should be worked again on good units only',
    wrong: [err('The standard hours of a unit should be cut to those now needed', 'Built a new standard on hurried work.', 'If quality was lost, this pace is no fair standard.', true), err('Nothing, as rejects have no link with the pace', 'Left out the price of the pace.', 'Hurried work often shows in rejects.'), err('The rejects should be charged to the store', 'Moved the cost to people who did not cause it.', 'The shop made the units.')],
    why: 'Units that must be thrown away or made again are no output. On good units the ratio may not have risen at all.',
  },
  {
    stem: 'A plant with budgeted fixed overheads of ₹ 10,00,000 spent exactly this sum. Its activity ratio was 90%. A manager says: “We kept to the budget, so there is no variance.” What is right?',
    correct: 'Spending was as planned, but ₹ 1,00,000 of overheads was not absorbed',
    wrong: [err('The manager is right, as budget and spending agree', 'Looked at the expenditure variance alone.', 'The output carried only 90% of the overheads.', true), err('Overheads of ₹ 1,00,000 were wasted by careless spending', 'Took a volume variance for spending.', 'Not a rupee more than budgeted was spent.'), err('Overheads of ₹ 1,00,000 were saved, as less was made', 'Turned the direction round.', 'Fixed overheads do not fall with the output.')],
    why: 'The expenditure variance is nil. The volume variance is 10% of the budget, adverse, as less was made than planned.',
  },
  {
    stem: 'A firm has two shops. In both of them the efficiency ratio was the same in July as in June, but the ratio of the firm fell from 100% to 98%. How can this be?',
    correct: 'A larger part of the hours was worked in the shop with the lower ratio',
    wrong: [err('It cannot be, so one of the ratios must be wrong', 'Took the joint ratio for a plain average.', 'The joint ratio is weighted by the hours worked.', true), err('The budgeted hours of the firm have been raised', 'Brought the budget into the efficiency ratio.', 'Budgeted hours play no part in it.'), err('People in both shops have become slower', 'Took the joint ratio for the pace of each shop.', 'Each shop has kept its ratio.')],
    why: 'The joint ratio is all standard hours ÷ all hours worked. If hours move to the slower shop, it falls without any change in pace.',
  },
  {
    stem: 'The idle time ratio of a works rose from 2% to 10%, as the town had power cuts. The efficiency ratio, on the hours worked, stayed at 100%. The works manager is told to train the operators. What do you think?',
    correct: 'Training does not help, as the pace is right and only the power fails',
    wrong: [err('Training is right, as ten hours in a hundred were lost', 'Took idle time for a slow pace.', 'The operators could not work while the power was off.', true), err('The idle hours should be hidden in the efficiency ratio', 'Mixed two causes in one figure.', 'Then nobody would see that the power is the problem.'), err('The standard time should be raised by a tenth', 'Built the power cuts into the standard.', 'The time that a unit needs has not changed.')],
    why: 'Efficiency is unchanged. A generator, or shifts at hours with power, would go to the cause.',
  },
];
const reading = sceneTemplate({ id: 'K31.what-the-ratios-tell', conceptId: 'c4', difficulty: 'complex', scenes: READING, hints: ['Multiply the ratios, and then ask which of them moved.'] });

const statements = statementsTemplate({
  id: 'K31.three-statements-ratios-and-plans',
  conceptId: 'c7',
  difficulty: 'complex',
  about: 'control ratios, budgets and standards',
  hints: ['Take each statement by itself, with a small example.'],
  facts: [...RATIOS, ...SYSTEMS, ...PLANNING],
});

const tf = tfTemplate({
  id: 'K31.tf-closing-a-gap',
  conceptId: 'c6',
  difficulty: 'medium',
  hints: ['Which figure does the action change: price, units, variable cost or fixed cost?'],
  facts: [
    fact('A price rise that loses a few buyers can still raise the profit.', 'A price rise that loses buyers always lowers the profit.', 'Each unit that is left brings more. This may outweigh the units that are lost.'),
    fact('A campaign has to bring more contribution than it costs.', 'A campaign has to bring more sales value than it costs.', 'The further units have variable costs as well.'),
    fact('If more units need a hired machine, the hire belongs in the plan.', 'If more units need a hired machine, the hire is left out of the plan, as it is a fixed cost.', 'It would not be spent without the further units.'),
    fact('The gains of two measures cannot always be added.', 'The gains of two measures can always be added.', 'A saving a unit is worth less if a higher price has reduced the units.'),
    fact('With pay by the hour, a better efficiency ratio lowers the wages of a given output.', 'With pay by the hour, a better efficiency ratio raises the wages of a given output.', 'Fewer hours are needed and paid.'),
    fact('If people get a fixed monthly salary, a better efficiency ratio alone saves no wages.', 'If people get a fixed monthly salary, a better efficiency ratio lowers the wages at once.', 'The salary is paid anyway. The gain comes only if the free hours are used or fewer people are needed.'),
    fact('A plan that rests on an efficiency ratio above 100% needs good reasons.', 'A plan should always rest on an efficiency ratio above 100%, so that people try harder.', 'The profit in the plan would then depend on a pace that the standard does not expect.'),
    fact('Cutting the budget for repairs may close the gap this year and open a larger one next year.', 'Cutting the budget for repairs closes a gap for good.', 'Machines that are not cared for break down later.'),
    fact('The need for more units should be checked against the capacity of the plant.', 'The need for more units has to be checked only against the wishes of the board.', 'Beyond a limit there are further costs, or the units cannot be made at all.'),
    fact('If fixed cost falls by ₹ 1,00,000, profit rises by the same sum at any output.', 'If fixed cost falls by ₹ 1,00,000, profit rises only if more is sold.', 'Fixed cost does not depend on the units.'),
    fact('A lower price can close a gap only if enough further units are sold and can be made.', 'A lower price always closes a gap, as more is sold.', 'Each unit brings less, so the further units must make up for it.'),
    fact('It is better to state the gap openly than to raise the sales forecast until the plan fits.', 'It is better to raise the sales forecast until the plan fits than to show a gap.', 'Stock, people and loans would be planned for sales that never come.'),
  ],
});

export const wordTemplates: Template[] = [...[whichRatio, whose, systems, match, planning, reading, statements].map(twoMarks), twoMarks(tf)];
