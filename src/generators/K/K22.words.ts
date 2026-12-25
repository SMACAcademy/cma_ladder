/** K22 word templates: budgets from drivers (c1 to c3), customers (c4, c5), who answers for a cost (c6) and goals that move (c7). */
import type { Template } from '../api';
import { classifyTemplate, err, fact, factTemplate, item, matchTemplate, sceneTemplate, statementsTemplate, tfTemplate, type Fact, type Scene } from '../C/costing.shared';
import { twoMarks } from './K22.shared';

type Level = 'order' | 'customer' | 'channel' | 'firm';
const levels = classifyTemplate<Level>({
  id: 'K22.level-of-a-customer-cost',
  conceptId: 'c4',
  difficulty: 'easy',
  cats: {
    order: { label: 'Cost of a single order', means: 'It arises each time that an order comes in, and ends if one order fewer comes.' },
    customer: { label: 'Cost of keeping one customer', means: 'It goes on as long as this customer is served, however many orders come.' },
    channel: { label: 'Cost of a whole sales channel', means: 'It ends only if the firm gives up this way of selling.' },
    firm: { label: 'Cost of the firm as a whole', means: 'No customer and no channel causes it, so it should not be charged to them.' },
  },
  ask: 'At which level does this cost arise?',
  hints: ['What would have to stop so that the cost ends: an order, a customer, a way of selling, or the firm?'],
  items: [
    item('Paper, box and label for each parcel that is sent out', 'order', 'customer', 'One parcel fewer saves one box.'),
    item('The fee of the bank for each payment that a customer makes', 'order', 'channel', 'It is due once for each payment.'),
    item('The drive to a shop to bring goods that it wants within the hour', 'order', 'customer', 'Each such wish causes one drive.'),
    item('A monthly visit by a sales adviser to one large buyer', 'customer', 'order', 'The visit is made even in a month without an order.'),
    item('A special price list and a contact person for one hotel chain', 'customer', 'channel', 'Both would end only if the chain left.'),
    item('Stock held in reserve for a single buyer under a contract', 'customer', 'order', 'It is held as long as the contract runs.'),
    item('The yearly check of how safe the credit of one buyer is', 'customer', 'firm', 'It is made for this one buyer.'),
    item('The catalogue that is printed for all small shops', 'channel', 'customer', 'One shop fewer does not make the catalogue cheaper.'),
    item('The team that keeps the web shop running', 'channel', 'firm', 'It would not be needed if the firm did not sell online.'),
    item('Rent of a stand at the yearly fair for wholesale buyers', 'channel', 'customer', 'The fair serves all wholesale buyers together.'),
    item('The pay of the finance director', 'firm', 'channel', 'It is the same whoever buys.'),
    item('The fee for the yearly audit', 'firm', 'customer', 'No group of buyers causes the audit.'),
    item('Rent of the head office', 'firm', 'channel', 'It goes on whatever is sold, and in whatever way.'),
  ],
});

type Who = 'sales' | 'buying' | 'planning' | 'team';
const whom = classifyTemplate<Who>({
  id: 'K22.whom-to-ask-about-the-overrun',
  conceptId: 'c6',
  difficulty: 'medium',
  cats: {
    sales: { label: 'The sales office', means: 'It decides what is promised to customers, and on which terms.' },
    buying: { label: 'The purchase office', means: 'It decides which supplier is chosen, at what quality and price.' },
    planning: { label: 'The production planners', means: 'They decide on lots, their order and the dates in the works.' },
    team: { label: 'The team that does the activity', means: 'It decides how the work is done and what each piece of it costs.' },
  },
  ask: 'An activity has cost more than its budget. Whom should the director ask first?',
  hints: ['Did the activity happen more often, or did each piece of it cost more? Who decided on that?'],
  items: [
    item('Forty more set-ups than planned, since rush orders were promised to new buyers at any time.', 'sales', 'planning', 'The promise to the buyers brought the set-ups.'),
    item('Twice as many invoices, as customers were allowed to split each order into small parts.', 'sales', 'team', 'The terms of sale brought the invoices.'),
    item('More returns to handle: buyers had been told that the lamps would work outdoors, and they do not.', 'sales', 'buying', 'The goods were sold with a promise that they could not keep.'),
    item('More inspections at goods inward, because a cheaper source of bolts was taken that has many faults.', 'buying', 'team', 'The choice of the source made the inspections necessary.'),
    item('More hours of the unloading crew, as flour now comes in sacks and not by tank lorry.', 'buying', 'planning', 'The way of delivery was agreed when the flour was bought.'),
    item('More payments to handle, since each part is now ordered from another trader.', 'buying', 'sales', 'The number of traders is a decision of those who buy.'),
    item('More set-ups than planned for the same orders, as red and white jobs were run in turn.', 'planning', 'sales', 'The order of the jobs in the works caused the set-ups.'),
    item('More moves to and from the store, since lots were started long before the next machine was free.', 'planning', 'team', 'The dates of the lots made the moves necessary.'),
    item('Overtime at the kiln, as all large lots were put into the last week of the month.', 'planning', 'sales', 'An even plan would have needed no overtime.'),
    item('The number of set-ups is as planned, but each took 50 minutes and not 40.', 'team', 'planning', 'The number is right, and the way of working is not.'),
    item('The inspectors used twice the usual amount of test fluid for each piece.', 'team', 'buying', 'The use for each piece lies with those who test.'),
    item('The packing team made as many parcels as planned but spoilt a tenth of the boxes.', 'team', 'sales', 'The work itself was done with too much waste.'),
  ],
});

const terms = matchTemplate({
  id: 'K22.match-the-term',
  conceptId: 'c1',
  difficulty: 'easy',
  intro: 'Match each term with its meaning.',
  heads: ['Term', 'Meaning'],
  pairs: [
    ['Activity based budgeting', 'Planning cost from the activities that next year’s output needs'],
    ['Incremental budgeting', 'Taking last year’s figures and adding a percentage'],
    ['Flexed activity budget', 'What the driver units that really occurred should have cost'],
    ['Stepped cost', 'Cost that stays the same until one more person or machine is needed'],
    ['Committed cost', 'Cost of people and equipment that is fixed before the year begins'],
    ['Flexible cost', 'Cost that moves with each unit of the driver'],
    ['Responsibility centre', 'A part of the firm with one person who answers for its results'],
    ['Controllable cost', 'Cost that a certain manager can influence in the period'],
    ['Whale curve', 'Profits of customers added up, from the best to the worst'],
    ['Cost to serve', 'Cost of orders, visits, deliveries and care for one customer'],
    ['Benchmark', 'A standard to compare with, set inside or outside the firm'],
    ['Trend', 'How the measure of a process moves over several periods'],
  ],
  hints: ['Look for the word in the meaning that fits only one term.'],
});

const BUDGET: Fact[] = [
  fact('An activity based budget begins with the output planned and works back to the resources needed.', 'An activity based budget begins with last year’s cost and adds a percentage for prices.', 'The plan decides how often each activity is needed, and that decides the people and the money.'),
  fact('Last year’s waste does not enter an activity based budget by itself.', 'Last year’s waste enters an activity based budget by itself, as it does in any other budget.', 'Each activity has to be needed for the plan, or it gets no money.'),
  fact('The main steps are to name the drivers, to estimate their number and to estimate the cost of each unit.', 'The main steps are to name the departments, to share out the total and to cut each share.', 'The money follows from the number of driver units and the cost of each.'),
  fact('The budget shows where more is bought than the plan needs.', 'The budget hides where more is bought than the plan needs.', 'Hours needed stand beside hours paid for, and the difference is spare capacity.'),
  fact('Two products with the same planned units may need very different sums for setting up.', 'Two products with the same planned units need the same sum for setting up.', 'What counts is the number of lots.'),
  fact('Departments can see from the budget why they get their money: for a certain number of jobs.', 'Departments can see from the budget only how much they get, not what for.', 'Each sum is tied to an activity and to its driver.'),
  fact('A rise in the stock of finished goods adds to the set-ups in the budget.', 'A rise in the stock of finished goods leaves the set-ups in the budget as they are.', 'Goods for the stock must be made too.'),
  fact('An activity based budget takes more work than an old budget with a percentage added.', 'An activity based budget takes less work than an old budget with a percentage added.', 'Drivers have to be counted and times measured. The gain lies in better decisions.'),
  fact('The aims of the firm can be led down to single activities, such as days from order to delivery.', 'The aims of the firm cannot be linked to single activities, since these are too small.', 'An aim of quick service becomes a goal for picking, packing and sending.'),
  fact('Work without value should be taken out of the plan before the money is worked out.', 'Work without value should be given a budget like all other work, to be fair to each team.', 'Money for needless work would keep it alive for one more year.'),
  fact('If lots are halved, the budget for set-ups rises even if not one unit more is sold.', 'If lots are halved, the budget for set-ups stays the same as long as sales do not change.', 'Twice as many lots need twice as many set-ups.'),
  fact('If posts are needed only in part, the budget should say what the free hours can be used for.', 'If posts are needed only in part, the budget should show only the part that is used.', 'The whole pay has to be met, so the free hours should be known.'),
];
const budgets = factTemplate({ id: 'K22.true-budgets-from-drivers', conceptId: 'c1', difficulty: 'easy', about: 'budgets that are built from activities', facts: BUDGET, hints: ['The budget runs from the output to the activities, and from there to the resources.'] });

const FLEX: Fact[] = [
  fact('A set-up team should be judged on the budget for the set-ups that it really made.', 'A set-up team should be judged on the budget for the set-ups that were planned.', 'The number of set-ups is mostly decided by others.'),
  fact('When an activity budget is flexed, the pay of yearly staff stays the same within their capacity.', 'When an activity budget is flexed, the pay of yearly staff moves with the number of jobs.', 'Only cost that follows each job moves with the driver.'),
  fact('If output rises and lots grow, the flexed budget for set-ups may even fall.', 'If output rises, the flexed budget for set-ups always rises.', 'The number of lots counts. 12,000 units in lots of 600 need fewer than 10,000 in lots of 400.'),
  fact('Beyond the capacity of the present staff, the flexed budget takes a step up.', 'Beyond the capacity of the present staff, the flexed budget goes on at the same pay.', 'More work than the staff can do needs overtime or another person.'),
  fact('One team that spends less than its budget may cause more cost in the next.', 'One team that spends less than its budget always helps the whole firm.', 'A hurried inspection saves minutes and lets faults pass to the buyer.'),
  fact('Overtime for a few hours can be cheaper than a post, although its hourly pay is higher.', 'Overtime is always dearer than a post, since its hourly pay is higher.', 'A post is paid for the whole year, busy or not.'),
  fact('Spare hours in one team do not lower the budget of another, unless its people can do that work.', 'Spare hours in one team can always be set off against missing hours in another.', 'A free clerk cannot take over the work of a crane driver.'),
  fact('To save a post by larger lots, the lots must grow until a whole post is free.', 'To save a post by larger lots, any growth of the lots is enough.', 'Up to that point there are fewer set-ups but just as many people.'),
  fact('A budget for a single level of work says little about what another level should cost.', 'A budget for a single level of work can be used for any other level without change.', 'It has to be flexed on the driver of each activity.'),
  fact('The number of driver units and the cost of each should be reported in separate lines.', 'The number of driver units and the cost of each should be reported in a single sum.', 'Often one person answers for the number and another for the cost of each.'),
  fact('If posts were given up in the plan and people stay all the same, the actual cost will exceed the budget.', 'If posts were given up in the plan, the actual cost falls by itself.', 'The plan holds only if somebody acts on it.'),
  fact('More hours than the plan needs may be kept on purpose, for a season or a new product.', 'More hours than the plan needs are always a mistake in the budget.', 'The reason and the date should stand in the budget.'),
];
const flexStatements = statementsTemplate({ id: 'K22.three-statements-stepped-cost', conceptId: 'c2', difficulty: 'complex', about: 'budgets for activities, with people who are paid by the year', facts: FLEX, hints: ['Which part of the cost moves with each job, and which moves in steps?'] });
const flexFacts = factTemplate({ id: 'K22.true-flexing-a-budget', conceptId: 'c3', difficulty: 'medium', about: 'comparing what was spent with the budget of an activity', facts: FLEX, hints: ['Who decides how often the work is done?'] });

const CUSTOMERS: Fact[] = [
  fact('The largest customer may be the one on whom the firm loses most.', 'The largest customer is always the one that earns most.', 'Large buyers often get high discounts and ask for much service.'),
  fact('The curve of added-up profits rises above the total and then falls back to it.', 'The curve of added-up profits rises up to the last customer in every firm.', 'It falls as soon as customers with a loss are added.'),
  fact('A loss on a customer at full rates does not show what the firm would save without this customer.', 'A loss on a customer at full rates shows what the firm would gain without this customer.', 'The rates hold pay and rent that go on after the customer has left.'),
  fact('Two customers together may free a post that neither would free alone.', 'What two customers would save by leaving is always the sum of what each would save alone.', 'Posts are given up as a whole, so the hours have to be added first.'),
  fact('A new customer may be worth keeping although the first year shows a loss.', 'A new customer with a loss in the first year should be given up.', 'The cost of winning a customer comes at the start, and the gain over the years.'),
  fact('A charge for small orders can help even if hardly anybody pays it.', 'A charge for small orders helps only if many customers pay it.', 'If customers join their orders, the work falls away.'),
  fact('Discounts belong in the ranking, since they lower what a customer brings.', 'Discounts should be left out of the ranking, as they are not a cost.', 'Two buyers of the same goods may pay very different prices.'),
  fact('The cost of the head office should be kept out of the ranking of customers.', 'The cost of the head office should be spread over all customers by sales, to make the ranking complete.', 'No customer causes it, and the spread would push down large buyers.'),
  fact('A profitable customer who costs little to serve deserves care, as rivals would like to have it.', 'A profitable customer who costs little to serve needs no attention.', 'It is the loss of such a customer that hurts most.'),
  fact('A small customer who gives new ideas or a good name may be kept in spite of a loss.', 'A small customer with a loss has no value for a firm of any kind.', 'The value should be named, so that it is a decision and not a habit.'),
  fact('Rates by driver show a customer why a certain wish has its price.', 'Rates by driver should be hidden from customers, as they cannot change what they cost.', 'A buyer who knows that a rush order costs ₹ 900 may order a day earlier.'),
  fact('Customers with equal sales and equal margins can differ widely in profit.', 'Customers with equal sales and equal margins bring equal profits.', 'One sends 10 orders a year, and another 400.'),
];
const customers = statementsTemplate({ id: 'K22.three-statements-customers', conceptId: 'c4', difficulty: 'complex', about: 'the profit from customers', facts: CUSTOMERS, hints: ['Keep apart what a customer uses and what would end without it.'] });

const ANSWER: Fact[] = [
  fact('Responsibility accounting reports to each person the costs on which this person decides.', 'Responsibility accounting reports to each person all costs that arise in the same building.', 'The rent goes to the person who signs the lease, not to those who work there.'),
  fact('Its four elements are: assign responsibility, set measures, judge performance and give rewards.', 'Its four elements are: collect costs, spread them, cut them and close the books.', 'It links people, measures and rewards. Collecting costs is only the start.'),
  fact('With activity based responsibility, a team answers for a process that may cross several departments.', 'With activity based responsibility, each department answers only for its own spending.', 'An order runs through sales, stores and transport, and the buyer sees only the whole.'),
  fact('The scrap from faulty steel belongs in the report of those who bought the steel.', 'The scrap from faulty steel belongs in the report of those who run the machine.', 'The people at the machine could not prevent it.'),
  fact('Reports for activities use measures of time and quality beside those of cost.', 'Reports for activities use measures of cost only, so that they can be added up.', 'Hours to delivery and faults per hundred cannot be added, but they tell what the customer notices.'),
  fact('A manager who may be blamed for others’ costs will spend time on excuses.', 'A manager who may be blamed for others’ costs will look for the cause with more care.', 'Fair reports save the search for somebody to blame.'),
  fact('Two offices may share the responsibility for one activity: one for its number and one for its rate.', 'Each activity can have only one office that answers for all of its cost.', 'Sales may bring rush orders, while the team decides how long a set-up takes.'),
  fact('A cost that nobody in the department can change may be shown, but apart from the others.', 'A cost that nobody in the department can change must be part of its bonus.', 'It informs, and it should not count in the judgement.'),
  fact('The higher a manager stands, the more costs this manager can control.', 'The lower a manager stands, the more costs this manager can control.', 'A board can end a lease, and a foreman cannot.'),
  fact('Charging offices for the activities that they ask for makes them ask for less.', 'Charging offices for the activities that they ask for changes nothing, as the firm pays in any case.', 'Service that seems free is asked for without much thought.'),
  fact('Rewards should follow measures that the person can influence.', 'Rewards should follow the profit of the whole firm for everybody, whatever their work.', 'A storekeeper cannot see any link between the shelf and the profit of the firm.'),
  fact('Measures for one office should not push cost to another.', 'Measures for one office may push cost to another, as long as its own figure improves.', 'Cheap parts please the buyer and cost the works more in inspections.'),
];
const answerTf = tfTemplate({ id: 'K22.tf-who-answers', conceptId: 'c6', difficulty: 'medium', facts: ANSWER, hints: ['Who can do something about the cost?'] });

const MOVING: Fact[] = [
  fact('In a firm that improves all the time, last year’s best figure is this year’s starting point.', 'In a firm that improves all the time, a standard once set by engineers stays for good.', 'The trend counts more than keeping to a fixed standard.'),
  fact('A cut of 10% in each of two quarters lowers the cost of a job by 19%, not by 20%.', 'A cut of 10% in each of two quarters lowers the cost of a job by 20%.', 'The second cut is taken from a smaller figure: 0.9 × 0.9 = 0.81.'),
  fact('The people who do the work should help to set the goals for it.', 'The people who do the work should not know the goals before the year is over.', 'They know what can be changed, and they have to change it.'),
  fact('A goal for each step may be reached while the whole process gets slower.', 'If each step reaches its goal, the whole process is always at its best.', 'Files may be handled quickly at each desk and wait for days between them.'),
  fact('A trend over several months tells more than one month against a standard.', 'One month against a standard tells more than a trend over several months.', 'Single months hold chance. The trend shows whether the process gets better.'),
  fact('Improvement that is already in the budget is not a reason for a bonus by itself.', 'Improvement that is already in the budget should be paid as an extra success.', 'The budget expects it. The reward is for reaching or beating this goal.'),
  fact('Goals that move too fast make people hide problems.', 'The faster the goals move, the more openly people speak of problems.', 'Whoever cannot reach a goal in any case will protect the figures.'),
  fact('Figures on days, faults and repeat calls can be shown to a team each day.', 'Figures on days, faults and repeat calls are of use only once a year, with the accounts.', 'A team can act at once on what it sees at once.'),
  fact('A benchmark from another firm shows what is possible, not how to get there.', 'A benchmark from another firm shows how the work has to be changed.', 'The way has to be found in one’s own process.'),
  fact('A team that saves time needs a use for it, or the budget will not fall.', 'A team that saves time lowers the cost of the firm at once.', 'Its pay is the same until posts or hours are used elsewhere.'),
  fact('One measure alone invites people to reach it at the expense of another.', 'One measure alone keeps people from playing with figures.', 'Calls can be made short by not solving the problem of the caller.'),
  fact('It helps to review drivers and rates each year, as methods change.', 'Drivers and rates should stay as they are, so that years can be compared.', 'A driver that no longer causes the work leads people the wrong way.'),
];
const moving = factTemplate({ id: 'K22.true-goals-that-move', conceptId: 'c7', difficulty: 'medium', about: 'goals and measures for activities', facts: MOVING, hints: ['What would a team do if it were judged in this way?'] });

const SCENES: Scene[] = [
  {
    stem: 'A wholesaler loses ₹ 60,000 a year on a chain of tea shops at full rates. The chain sends 400 orders a year of ₹ 700 each, and each of its shops orders alone. It buys nothing elsewhere and would accept new terms. What should the firm do first?',
    correct: 'Agree with the chain on one joint order a week',
    wrong: [
      err('Give up the chain, as each order costs more than it brings', 'Ended what could be mended.', 'The loss comes from the number of orders, and the chain is ready to change it.', true),
      err('Raise all prices by the loss, spread over every customer', 'Let good customers pay for the work that others cause.', 'They may leave for a rival.'),
      err('Leave all as it is, as the sales of the chain are large', 'Looked at sales only.', 'Sales do not show the work behind them.'),
    ],
    why: 'The cause of the loss is the number of small orders. One order a week takes it away and keeps the sales.',
  },
  {
    stem: 'The purchase head has found sheet steel for ₹ 3,00,000 a year less. Since then the works reports ₹ 4,20,000 more for inspections and stopped machines, and the works manager has lost a bonus. The purchase head has won one. What should change?',
    correct: 'The cost that the new steel causes should be set against the saving in the report of the buyer',
    wrong: [
      err('The works manager should get back the bonus, and nothing else needs to change in the reports', 'Cured one result of the fault.', 'The firm would go on losing ₹ 1,20,000 a year.', true),
      err('The works should do fewer inspections until the cost is within its budget again', 'Cut the work and left the cause.', 'Faulty steel would then reach the customer.'),
      err('Both bonuses should be tied to the number of tonnes, so that both gain from more steel', 'Chose a measure without a link to the problem.', 'More steel of this kind would make the loss larger.'),
    ],
    why: 'The firm loses 4,20,000 − 3,00,000 = ₹ 1,20,000. The person who chose the steel has to see both sides of the choice.',
  },
  {
    stem: 'Next year’s plan needs 1,650 hours of the stores crew. A person works 1,600 hours. The budget asks for two people. The director wants to approve one. A person costs ₹ 3,00,000 and overtime ₹ 260 an hour. What is the best answer?',
    correct: 'Approve one person and 50 hours of overtime',
    wrong: [
      err('Approve two people, as one cannot do the plan', 'Rounded up without a look at overtime.', 'The second person would cost ₹ 3,00,000 for 50 hours of work.', true),
      err('Approve one person and ask for faster work', 'Left 50 hours open.', 'Hope is no plan. The hours cost only ₹ 13,000 in overtime.'),
      err('Approve no people and use overtime for all', 'Took overtime for the whole year.', '1,650 hours in overtime would cost ₹ 4,29,000.'),
    ],
    why: '50 × ₹ 260 = ₹ 13,000 against ₹ 3,00,000 for a second person. Rounding up is right only if there is no overtime.',
  },
  {
    stem: 'A maker of paints ranks 200 customers. The best 60 bring 150% of the profit. The sales head says: “Without the 90 at the end, we would earn 150% of today’s profit.” What is wrong with this?',
    correct: 'Much of the cost charged to the 90 is pay and rent that would go on without them',
    wrong: [
      err('Nothing, as the curve proves that the best 60 customers earn the whole of this sum', 'Read the curve as a forecast.', 'It divides today’s cost. It does not show what would change.', true),
      err('The best 60 customers could not go on buying if the other 140 were no longer served', 'Saw a link that is not there.', 'The customers do not depend on each other.'),
      err('The percentage must be wrong, as no group can bring more than all customers together', 'Forgot the customers with a loss.', 'Losses at the end pull the sum down to 100%.'),
    ],
    why: 'The curve shows where to look. To see what a farewell brings, ask which costs would end.',
  },
  {
    stem: 'The head of repairs has kept to the budget by sending each job back to the end of the queue if a part was missing. Machines now stand still twice as long. The budget for repairs is praised, and the works is blamed for late orders. What should be measured?',
    correct: 'Hours from the call to the running machine, beside the cost of repairs',
    wrong: [
      err('The cost of repairs alone, but every week and not every month', 'Measured the wrong thing more often.', 'The harm lies in the time that machines stand still.', true),
      err('The number of jobs that each repairer closes in a day', 'Rewarded quick jobs.', 'The team would take the easy jobs first, and the hard ones would wait.'),
      err('The late orders of the works, as this is where the loss shows', 'Judged the wrong team.', 'The works cannot bring parts to the repairers.'),
    ],
    why: 'What the works needs is a running machine. A measure of time puts the need of the user beside the cost of the team.',
  },
  {
    stem: 'A firm charges its offices nothing for the computer service, which costs ₹ 40,00,000 a year. Each office asks for new reports every week, and the service wants four more people. What would help most?',
    correct: 'Charge each office at a budgeted rate for the hours that its wishes take',
    wrong: [
      err('Refuse all new reports until the end of the year', 'Stopped useful and useless wishes alike.', 'Some reports may be worth far more than they cost.', true),
      err('Hire the four people, as the wishes show the need', 'Took free wishes for real needs.', 'What costs nothing is asked for without limit.'),
      err('Spread the ₹ 40,00,000 over the offices by their staff', 'Charged without a link to the use.', 'An office that asks for less would pay the same.'),
    ],
    why: 'A rate for the hours lets each office weigh a report against its cost. The service answers for its hourly rate, and the offices for the hours.',
  },
  {
    stem: 'A dairy takes last year’s budget for cleaning, ₹ 18,00,000, and adds 6%. Next year it will make 5 kinds of yoghurt and not 12, in much longer runs. The kettles are cleaned after each run. What is the main fault of this budget?',
    correct: 'It ignores that there will be far fewer runs, and so fewer cleanings',
    wrong: [
      err('It ignores that prices may rise by more than 6%', 'Looked at the price only.', 'The number of cleanings changes far more than the price.', true),
      err('It should add the 6% to the cost of each kind of yoghurt', 'Moved the same error to the products.', 'The sum itself no longer fits the plan.'),
      err('It should be based on the litres that are made', 'Chose a base that does not drive the work.', 'Kettles are cleaned after each run, whatever its size.'),
    ],
    why: 'The driver is the number of runs. A budget from the plan starts there, and last year’s figure does not matter.',
  },
  {
    stem: 'A bank finds that clients who bank by phone cost twice as much as those who use the app. It wants to charge ₹ 50 for each phone call. Many callers are old people who have been with the bank for decades, with large deposits. What should be done before the charge comes?',
    correct: 'Rank these clients by what they bring and cost in all, and offer help with the app',
    wrong: [
      err('Bring in the charge at once, as each call costs money and all clients should be treated alike', 'Looked at one cost and not at the whole client.', 'Their deposits may earn far more than the calls cost.', true),
      err('Close the phone service, as the app does the same work for half the cost of a phone call', 'Counted cost and forgot the clients.', 'Clients who cannot use the app would leave with their deposits.'),
      err('Keep all as it is, since old clients should never be asked to change anything', 'Made a rule in place of a decision.', 'Many of them may be glad to be shown the app.'),
    ],
    why: 'Cost to serve is one side. A client is judged by all that it brings and costs, and a friendly change saves calls without a loss.',
  },
  {
    stem: 'The budget for goods inward was set for 2,000 lorries. 2,600 came, and the section spent 15% more than its budget. All its cost but one tenth moves with the lorries. The head of the section is asked to explain the “poor cost control”. What is the fair answer?',
    correct: 'For 2,600 lorries the budget would have been higher than what was spent',
    wrong: [
      err('Each overrun has to be explained by the head of the section', 'Compared with a budget for other work.', 'A budget for 2,000 lorries says nothing about 2,600.', true),
      err('The budget was too low, so it should be raised by 15% next year', 'Carried the error on.', 'Next year’s budget should follow the lorries expected then.'),
      err('An overrun of 15% is small enough to be left alone in any case', 'Judged by the size only.', 'It is not an overrun at all, once the work is counted.'),
    ],
    why: 'Lorries rose by 30%, so the budget should rise by about 27%. The section spent less than its work allowed.',
  },
  {
    stem: 'A furniture maker gives a bonus to each department that spends less than its budget. The dispatch team has begun to send lorries only when they are full. Freight has fallen by ₹ 2,00,000. Three hotel customers, worth ₹ 9,00,000 a year in contribution, complain about late goods. What is the best step?',
    correct: 'Add on-time delivery to the goals of the dispatch team, and agree delivery days with the hotels',
    wrong: [
      err('Keep the bonus as it is, since the saving in freight is certain and the complaints are not', 'Weighed a sure small sum against a large risk.', 'The contribution of the hotels is more than four times the saving.', true),
      err('Move the hotels to a rival and keep the saving, as they ask for more service than others', 'Gave up good customers for a small saving.', 'They bring ₹ 9,00,000 a year.'),
      err('Let the sales office pay the bonus, so that it can calm the hotels in its own way', 'Moved money and left the cause.', 'The goods would still be late.'),
    ],
    why: 'The team did what it was paid for. A second goal brings in what the customer needs, and fixed days let lorries be filled as well.',
  },
  {
    stem: 'A cable maker is asked by its largest buyer for daily deliveries in place of weekly ones, “at no extra charge between partners”. A delivery costs ₹ 1,200 in freight. The buyer brings ₹ 5,00,000 a year after all costs so far. The works runs on 300 days a year. What should the firm answer?',
    correct: 'Show the cost of about 250 more deliveries, and offer two a week or a charge',
    wrong: [
      err('Agree, as a buyer who brings ₹ 5,00,000 should not be refused anything', 'Did not count the cost.', '250 × ₹ 1,200 = ₹ 3,00,000, more than half of what the buyer brings.', true),
      err('Refuse and give no reason, as terms once agreed should never be changed', 'Closed the door on a good buyer.', 'Openness about the cost may lead to a way that suits both.'),
      err('Agree, and raise the prices of the smaller buyers to make up for it', 'Made others pay.', 'They would carry a cost that they do not cause.'),
    ],
    why: 'With the cost of a delivery on the table, both sides can choose. The buyer may find that two a week are enough.',
  },
  {
    stem: 'Each branch of a repair chain plans its own posts and rounds up. Three branches in one town need 1.2, 1.3 and 1.4 mechanics, and each employs two. Mechanics can work in any branch, and the branches lie ten minutes apart. What does a budget from activities suggest?',
    correct: 'Plan the three branches together: they need 3.9 mechanics, so four are enough',
    wrong: [
      err('Keep six mechanics, as no branch can work with a part of a person', 'Rounded in each branch.', 'The people can be shared, so the hours are added first.', true),
      err('Keep three mechanics, one in each branch, and let customers wait', 'Rounded down.', 'Three can do less than four fifths of the work.'),
      err('Keep five mechanics, as this is the middle between six and four', 'Split the difference.', 'The plan needs 3.9, and four can do it.'),
    ],
    why: '1.2 + 1.3 + 1.4 = 3.9. Sharing people saves two posts. The walk between branches must fit into the 0.1 that is left, or a little overtime is planned.',
  },
];
const scenes = sceneTemplate({ id: 'K22.advice-on-customers-and-reports', conceptId: 'c5', difficulty: 'complex', scenes: SCENES, hints: ['What causes the cost, and who can change it?'] });

export const wordTemplates: Template[] = [...[levels, terms, budgets, whom, flexFacts, moving, scenes, flexStatements, customers].map(twoMarks), twoMarks(answerTf)];
