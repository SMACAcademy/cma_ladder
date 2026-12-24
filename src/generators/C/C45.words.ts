/** C45 word templates: flexible budgets (c1, c2), functional and master budgets (c3 to c6), activity-based budgets (c7) and other systems (c8). */
import type { Template } from '../api';
import { classifyTemplate, fact, factTemplate, item, matchTemplate, statementsTemplate, tfTemplate, type Fact } from './costing.shared';
import { twoMarks } from './C40.shared';

type System = 'rolling' | 'zero' | 'activity' | 'programme';
const system = classifyTemplate<System>({
  id: 'C45.system-that-would-help',
  conceptId: 'c8',
  difficulty: 'easy',
  cats: {
    rolling: { label: 'A rolling budget', means: 'It helps when the plan grows old, or runs short, before the year is over.' },
    zero: { label: 'A zero-based budget', means: 'It helps when old activities go on although nobody has asked whether they are still needed.' },
    activity: { label: 'An activity-based budget', means: 'It helps when nobody sees what work causes the overheads.' },
    programme: { label: 'A programme budget', means: 'It helps when several departments serve one aim, and nobody sees its full cost.' },
  },
  ask: 'Which way of budgeting answers this problem most directly?',
  hints: ['Is the trouble the age of the plan, the need for the work, the cause of the cost, or an aim spread over departments?'],
  items: [
    item('Prices change so fast that the budget made in March is of no use by September.', 'rolling', 'zero', 'The plan has to be renewed during the year, so a new period is added each time one ends.'),
    item('In January the firm can see only three months ahead, because next year’s plan is not made until March.', 'rolling', 'programme', 'A rolling budget always looks equally far ahead.'),
    item('Managers think about the future once a year and then follow a plan that no longer fits.', 'rolling', 'activity', 'With a rolling budget, planning goes on all the time.'),
    item('Each year every office gets its old amount and 5% more, and some reports are printed that nobody reads.', 'zero', 'rolling', 'Each activity should have to show afresh that it is worth its cost.'),
    item('Money is short, and the trust wants to rank all its services before it gives a rupee to any of them.', 'zero', 'programme', 'Services are described, valued and ranked from nothing.'),
    item('A department still employs two clerks for a register that a computer has kept for years.', 'zero', 'activity', 'Nobody has asked whether the work is needed at all.'),
    item('Overheads have doubled although output has not changed. The firm now takes many small orders and sets up its machines all day long.', 'activity', 'zero', 'The cost follows the set-ups, and a budget by units cannot show that.'),
    item('The budget lists salaries, rent and postage. The manager wants to see what it costs to handle an order or a complaint.', 'activity', 'programme', 'Costs are planned for each piece of work and for what drives it.'),
    item('Purchasing costs are planned as 4% of the material bought, but they really depend on the number of orders.', 'activity', 'rolling', 'The plan should follow what drives the cost.'),
    item('Road safety is served by the police, the schools and the builders of roads. No one can say what the city spends on it.', 'programme', 'activity', 'The costs of one aim are brought together across departments.'),
    item('A state wants to compare two ways of reaching clean water for all, each of which runs over four years and through three offices.', 'programme', 'zero', 'Aims come first, then the programmes that serve them, with their costs and gains.'),
    item('The long-range aims of a university are in one report and its yearly budget in another, and the two have never met.', 'programme', 'rolling', 'A programme budget joins aims over several years with the money of each year.'),
  ],
});

type Level = 'outlay' | 'output' | 'outcome' | 'plan';
const outcome = classifyTemplate<Level>({
  id: 'C45.outlay-output-or-outcome',
  conceptId: 'c8',
  difficulty: 'easy',
  cats: {
    outlay: { label: 'Outlay', means: 'This would be the money that is provided for a scheme.' },
    output: { label: 'Output', means: 'This would be what the scheme directly makes or delivers, in units that can be counted.' },
    outcome: { label: 'Outcome', means: 'This would be the lasting change for people that follows from it.' },
    plan: { label: 'None of the three', means: 'This would be a rule or a step of the work, without money, product or effect.' },
  },
  ask: 'In an outcome budget, what is this?',
  hints: ['Money in, things delivered, or life made better?'],
  items: [
    item('₹ 12 crore set aside for new wells', 'outlay', 'output', 'It is money given to the scheme.'),
    item('A sum of ₹ 80 lakh for the training of nurses', 'outlay', 'output', 'It says what may be spent, and not what comes of it.'),
    item('₹ 3 crore granted for school meals', 'outlay', 'outcome', 'It is the amount provided.'),
    item('400 wells dug in the year', 'output', 'outcome', 'Wells can be counted. Whether people are healthier is a further question.'),
    item('1,200 nurses trained', 'output', 'outcome', 'It is the direct product of the scheme.'),
    item('90 km of village roads built', 'output', 'outlay', 'It is what the money has directly bought.'),
    item('5 lakh school meals served', 'output', 'outcome', 'Meals are delivered. Their effect on learning is the outcome.'),
    item('Far fewer children fall ill from bad water', 'outcome', 'output', 'It is the change for people at which the wells were aimed.'),
    item('More girls finish school since meals are served there', 'outcome', 'output', 'It is a lasting effect and not a thing delivered.'),
    item('Farmers get their crops to market in time and earn more', 'outcome', 'output', 'It is what the new roads have changed.'),
    item('Offers from builders are opened every Monday', 'plan', 'output', 'It is a step in the work of the office.'),
    item('The scheme is run by the district office', 'plan', 'outlay', 'It says who is in charge.'),
  ],
});

// ---------------------------------------------------------------- facts

const FLEX: Fact[] = [
  fact('To judge a month, the flexible budget is worked out for the output really reached.', 'To judge a month, the flexible budget is kept at the output first planned.', 'Budget and result must belong to the same number of units.'),
  fact('The step from the first budget to the flexed one shows the effect of activity.', 'The step from the first budget to the flexed one shows how well costs were kept down.', 'Prices and costs a unit are the same in both columns. Only the units differ.'),
  fact('The step from the flexed budget to the result shows the effect of prices and costs.', 'The step from the flexed budget to the result shows the effect of activity.', 'The units are the same in both columns.'),
  fact('A step cost is constant within a range and jumps at its end.', 'A step cost rises a little with every unit.', 'One supervisor is enough up to a point. Then a second one is needed.'),
  fact('If a cost jumps when a limit is passed, a little more output may bring less profit.', 'If a cost jumps when a limit is passed, more output still always brings more profit.', 'The first units above the limit have to pay for the step.'),
  fact('A firm with fixed costs loses more than one tenth of its budgeted profit if output falls by one tenth.', 'A firm with fixed costs loses exactly one tenth of its budgeted profit if output falls by one tenth.', 'Contribution falls by one tenth, but the fixed costs stay, so profit moves faster than output.'),
  fact('The flexed budget for fixed costs is the same as the first budget, if no step is passed.', 'The flexed budget for fixed costs moves in proportion to output.', 'They do not depend on output within the range.'),
  fact('A favourable cost variance against the first budget may only mean that less was made.', 'A favourable cost variance against the first budget proves that costs were well kept.', 'Fewer units need less material and labour.'),
  fact('The sales line is flexed at the budgeted price.', 'The sales line is flexed at the actual price.', 'The effect of a different price then shows in the flexible budget variance.'),
];

const FUNCTIONAL: Fact[] = [
  fact('The lowest balance of any month decides how much the firm has to be able to borrow.', 'The balance at the end of the year decides how much the firm has to be able to borrow.', 'Cash may run out in May although the year ends well.'),
  fact('Material to buy depends on units to be made, not on units to be sold.', 'Material to buy depends on units to be sold, not on units to be made.', 'The stock of finished goods may rise or fall between the two.'),
  fact('The master budget holds a budgeted income statement and a budgeted balance sheet.', 'The master budget holds the sales budget and nothing else.', 'It sums up all the functional budgets.'),
  fact('The master budget is approved after the functional budgets have been fitted together.', 'The master budget is approved before any functional budget is made.', 'It is their summary.'),
  fact('Finished goods in the budgeted balance sheet are valued at cost.', 'Finished goods in the budgeted balance sheet are valued at the selling price.', 'A profit arises only when goods are sold.'),
  fact('The cash budget and the budgeted balance sheet must show the same closing cash.', 'The cash budget and the budgeted balance sheet may show different closing cash.', 'Both rest on the same plans. A difference points to a slip.'),
  fact('A plant utilisation budget compares the hours needed with the hours the machines can give.', 'A plant utilisation budget lists the machines that are to be bought in the next ten years.', 'It shows in time where a department is overloaded or idle.'),
  fact('The capital expenditure budget usually covers several years.', 'The capital expenditure budget usually covers a single month.', 'Large machines and buildings take time to plan and to pay for.'),
  fact('A new machine changes the balance sheet, the cash budget and the depreciation.', 'A new machine changes the capital expenditure budget and no other.', 'The budgets hang together, so one decision shows in several of them.'),
  fact('The commission of agents is planned on the sales that the agents make.', 'The commission of agents is planned on all sales, whoever makes them.', 'Selling costs follow what causes them.'),
  fact('The selling cost budget follows from the sales budget.', 'The selling cost budget is made before the sales budget.', 'Commission and carriage depend on what is sold.'),
];

const SYSTEMS: Fact[] = [
  fact('A rolling budget takes more work than a yearly one.', 'A rolling budget takes less work than a yearly one.', 'The plan is made anew several times a year.'),
  fact('In a rolling budget the near months are often planned in more detail than the far ones.', 'In a rolling budget the far months are planned in more detail than the near ones.', 'Little is known about the far months, and they will be planned again.'),
  fact('Constant change of a rolling budget may unsettle managers.', 'A rolling budget gives managers one target that never changes.', 'The figures move with each revision.'),
  fact('An activity-based budget plans costs by what drives them, such as orders or set-ups.', 'An activity-based budget plans all overheads as a percentage of wages.', 'It shows which work causes the cost.'),
  fact('Activity-based budgets help to find work that adds nothing for the customer.', 'Activity-based budgets hide work that adds nothing for the customer.', 'Each activity is listed with its cost, so it can be questioned.'),
  fact('With option budgets, managers say what they would do if their money were cut by, say, 5%.', 'With option budgets, managers may choose whether to have a budget at all.', 'The options make them think about what matters most.'),
  fact('A programme budget starts from aims and then plans the programmes that serve them.', 'A programme budget starts from last year’s spending of each office.', 'It joins long-range aims with money.'),
  fact('A performance budget joins the money for an activity with the work to be done, in units.', 'A performance budget lists the money for salaries and stores, and leaves out the work to be done.', 'Kilometres of road mended or children taught can be compared with the target.'),
  fact('An outcome budget looks beyond things delivered to their effect on people.', 'An outcome budget looks only at whether the money was spent.', 'A road that nobody can use is an output without an outcome.'),
  fact('Zero-based budgeting for every activity every year takes a great deal of time.', 'Zero-based budgeting is chosen because it is the quickest way to a budget.', 'Many bodies therefore take a part of their activities in turn.'),
  fact('After a full zero-based review, a small change in activity can be budgeted from that base.', 'After a full zero-based review, the next budget may not use its figures.', 'The base has just been tested, so an adjustment is enough.'),
];

const functional = factTemplate({
  id: 'C45.true-functional-and-master',
  conceptId: 'c6',
  difficulty: 'easy',
  about: 'functional budgets and the master budget',
  hints: ['Follow the chain from sales to the balance sheet.'],
  facts: FUNCTIONAL,
});

const systems = factTemplate({
  id: 'C45.true-ways-of-budgeting',
  conceptId: 'c8',
  difficulty: 'medium',
  about: 'ways of budgeting',
  hints: ['Ask what each way starts from, and what it costs in time.'],
  facts: SYSTEMS,
});

const feeds = matchTemplate({
  id: 'C45.match-what-each-budget-supplies',
  conceptId: 'c6',
  difficulty: 'medium',
  intro: 'Match each functional budget with the line of the budgeted income statement or balance sheet that it supplies directly.',
  heads: ['Budget', 'Line'],
  pairs: [
    ['Sales budget', 'Turnover'],
    ['Cash budget', 'Bank balance at the end'],
    ['Capital expenditure budget', 'Additions to fixed assets'],
    ['Production cost budget', 'Cost of a unit used for finished stock'],
    ['Selling and distribution budget', 'Commission and carriage outwards'],
    ['Administration budget', 'Office salaries'],
    ['Material purchase budget', 'Kilograms and value of material in stock'],
  ],
  hints: ['Start with the lines that can come from one budget only.'],
});

const tf = tfTemplate({
  id: 'C45.tf-flexible-budget',
  conceptId: 'c1',
  difficulty: 'medium',
  hints: ['Keep three columns in mind: first budget, flexed budget, result.'],
  facts: FLEX,
});

const statements = statementsTemplate({
  id: 'C45.three-statements-budgets',
  conceptId: 'c7',
  difficulty: 'complex',
  about: 'flexible, functional and other budgets',
  hints: ['Take each statement by itself.', 'For figures, think of a small example.'],
  facts: [...FLEX, ...FUNCTIONAL, ...SYSTEMS],
});

export const wordTemplates: Template[] = [...[system, outcome, functional, systems, feeds, statements].map(twoMarks), twoMarks(tf)];
