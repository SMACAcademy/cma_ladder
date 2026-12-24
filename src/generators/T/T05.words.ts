/** T05 word templates: levels of planning, ways to meet a peak, pure and mixed plans, costs that differ, and advice in cases. */
import type { Template } from '../api';
import { twoMarks } from '../C/C10.shared';
import { classifyTemplate, err, fact, factTemplate, item, sceneTemplate, statementsTemplate, tfTemplate, type Fact, type Scene } from '../C/costing.shared';

type Level = 'long' | 'aggregate' | 'master' | 'daily';
const levels = classifyTemplate<Level>({
  id: 'T05.which-level-of-planning',
  conceptId: 'c1',
  difficulty: 'easy',
  cats: {
    long: { label: 'Long-range planning', means: 'Long-range planning settles buildings, plants and product lines for years ahead.' },
    aggregate: { label: 'Aggregate planning', means: 'Aggregate planning settles output, staff and stock in total for each month or quarter of about a year.' },
    master: { label: 'Master production schedule', means: 'A master production schedule names each product and the week in which it is to be ready.' },
    daily: { label: 'Daily scheduling', means: 'Daily scheduling gives each machine and each person the jobs of the day.' },
  },
  ask: 'To which level of planning does this decision belong?',
  hints: ['How far ahead does it look, and does it speak of totals or of single products and jobs?'],
  items: [
    item('A cement firm decides to build a second kiln, which will be ready in three years.', 'long', 'aggregate', 'A new plant binds the firm for many years.'),
    item('A maker of lifts decides to leave the market for goods lifts within five years.', 'long', 'master', 'Giving up a product line is a question of years.'),
    item('A bottler buys land for a works in another state.', 'long', 'aggregate', 'Land and buildings are fixed long before output is planned.'),
    item('A maker of fans settles how many fans of all sizes together to make in each month of next year.', 'aggregate', 'master', 'The plan speaks of all fans together, month by month.'),
    item('A paint works plans to build up stock from January to March for the season of house painting.', 'aggregate', 'daily', 'Stock is used to level output over the seasons of a year.'),
    item('A garment works decides to take on 80 helpers from August to October.', 'aggregate', 'long', 'The size of the staff is fitted to the season, within the year.'),
    item('A tyre firm plans its output for the next four quarters in tonnes of rubber.', 'aggregate', 'long', 'One common measure stands for all sizes of tyres.'),
    item('A bicycle works lists 400 red ladies’ cycles for week 14 and 250 black ones for week 15.', 'master', 'aggregate', 'Single models get their numbers and weeks.'),
    item('A maker of heaters splits the 9,000 heaters of November into models and weeks.', 'master', 'aggregate', 'The total of the month is broken down to single products.'),
    item('A furniture works promises a customer 60 desks of model K for the third week of May, after a look at its list.', 'master', 'daily', 'The list shows which product is due in which week, so promises can be made from it.'),
    item('A foreman gives lathe 3 the shafts first and the bushes after lunch.', 'daily', 'master', 'Jobs are put in order on one machine for one day.'),
    item('A hospital fixes at seven in the morning which operation takes place in which theatre and when.', 'daily', 'aggregate', 'Rooms and people get their work for the day.'),
    item('A printer moves an urgent job to the front of tomorrow’s queue on press 2.', 'daily', 'master', 'The order of the jobs on one press is changed.'),
  ],
});

type Way = 'time' | 'stock' | 'crew' | 'outside';
const ways = classifyTemplate<Way>({
  id: 'T05.which-way-to-meet-a-peak',
  conceptId: 'c3',
  difficulty: 'easy',
  cats: {
    time: { label: 'Other working hours', means: 'The same people work longer or shorter hours, at a higher rate for overtime or with idle hours in quiet times.' },
    stock: { label: 'Stock built up earlier', means: 'Goods are made in quiet months and kept for the busy ones.' },
    crew: { label: 'More or fewer workers', means: 'The number of people is changed, by hiring, by lay-off or by staff for a season.' },
    outside: { label: 'Work given to other firms', means: 'A subcontractor makes a part of the goods for the firm.' },
  },
  ask: 'Which way of meeting changes in demand does the firm use?',
  hints: ['What changes: the hours, the store, the staff list or the place of work?'],
  items: [
    item('In October, the lamp works runs two hours longer each day with its usual staff.', 'time', 'crew', 'The staff stays the same, and the day gets longer.'),
    item('In a slack month, a tyre works sends nobody away, but closes at three in the afternoon.', 'time', 'crew', 'Hours fall, while all people stay on the list.'),
    item('The staff of a sweet maker comes in on four Sundays before the festival, at double pay.', 'time', 'crew', 'Extra days of the same people are overtime.'),
    item('A maker of umbrellas works evenly all winter and fills its store for June.', 'stock', 'time', 'Goods made early wait in the store for the season.'),
    item('A fan maker ends March with 12,000 fans on hand, just before the heat begins.', 'stock', 'outside', 'Stock from quiet months serves the peak.'),
    item('A firework maker produces from January on for a festival in autumn.', 'stock', 'crew', 'Nine months of output are stored for a few weeks of sale.'),
    item('A woollen mill hires 60 people in July and lets them go in December.', 'crew', 'time', 'The number of workers follows the season.'),
    item('A post office takes on students for the three weeks before the New Year.', 'crew', 'outside', 'People are added for a short time. They work for the post office itself.'),
    item('A call centre doubles its staff list for the weeks of a big sale.', 'crew', 'stock', 'Calls cannot be stored, so more people have to answer them.'),
    item('A school-bag maker gives 5,000 bags to a neighbouring works, which sews them to its pattern.', 'outside', 'crew', 'Another firm makes the goods with its own staff.'),
    item('In the season, a caterer lets a second kitchen across the street cook a third of the meals for a fixed price.', 'outside', 'time', 'The second kitchen is another business and is paid by the meal.'),
    item('A heater maker buys finished casings from a rival for two months, as its own press is fully booked.', 'outside', 'stock', 'Work that it usually does itself is done elsewhere.'),
  ],
});

type Kind = 'change' | 'hold' | 'short' | 'same';
const costs = classifyTemplate<Kind>({
  id: 'T05.which-cost-of-a-plan',
  conceptId: 'c6',
  difficulty: 'easy',
  cats: {
    change: { label: 'Cost of changing the rate of output', means: 'A cost of changing the rate arises when a works makes more or less than in the period before.' },
    hold: { label: 'Cost of holding stock', means: 'A cost of holding stock arises as long as goods wait in the store.' },
    short: { label: 'Cost of a shortage', means: 'A cost of a shortage arises when customers cannot be served in time.' },
    same: { label: 'The same in every plan', means: 'Such a cost does not depend on the plan, so it can be left out when plans for the same output are compared.' },
  },
  ask: 'A firm compares production plans that make the same number of units in the year. Which kind of cost is this?',
  hints: ['When does this cost arise: when output changes, when goods wait, when customers wait, or in any case?'],
  items: [
    item('The cost of finding and training new people for a busier month', 'change', 'same', 'New people are needed because output goes up.'),
    item('Payments to workers who are laid off after the season', 'change', 'hold', 'They are due because output goes down.'),
    item('The cost of a second shift that has to be set up in June: new foremen and a night guard', 'change', 'hold', 'A higher rate of output brings it about.'),
    item('Interest on the money tied up in finished goods', 'hold', 'same', 'Goods that wait bind money, and money costs interest.'),
    item('Rent for a hall in which finished heaters wait for winter', 'hold', 'change', 'Without stock, the hall would not be needed.'),
    item('Insurance and spoilage of goods in the store', 'hold', 'short', 'Both grow with the stock.'),
    item('A discount for customers who must wait two months', 'short', 'hold', 'The firm pays for being late.'),
    item('Profit on orders that go to a rival because the store is empty', 'short', 'change', 'Lost sales are the price of a store that is empty.'),
    item('Express freight for orders that are already late', 'short', 'change', 'Freight by air is paid because goods were not ready in time.'),
    item('Rent of the factory building under a contract for ten years', 'same', 'hold', 'The building is paid for under every plan.'),
    item('Raw material, bought at the same price all year', 'same', 'hold', 'All plans use the same quantity at the same price.'),
    item('The salary of the works manager', 'same', 'change', 'The manager is there under every plan.'),
  ],
});

const AGGREGATE_FACTS: Fact[] = [
  fact('Aggregate planning looks about 3 to 12 months ahead.', 'Aggregate planning looks five to ten years ahead.', 'It fits output to the swings of a year, with the plant that is there.'),
  fact('An aggregate plan speaks of one common unit for many products, such as tonnes or hours.', 'An aggregate plan gives the number of each single model and colour.', 'Models, sizes and colours are left to the master production schedule.'),
  fact('An aggregate plan takes the buildings and large machines as given.', 'An aggregate plan decides mainly about new buildings.', 'What can be changed within a year is hours, people, stock and the use of other firms.'),
  fact('An aggregate plan is broken down later into a master production schedule.', 'An aggregate plan is made after the master production schedule and out of it.', 'The total for a month comes first, then the split into products and weeks.'),
  fact('An aggregate plan starts from a forecast of the demand in each period.', 'An aggregate plan can do without any forecast of demand.', 'Without the expected demand, nobody could say how much output, staff or stock is needed.'),
  fact('An aggregate plan should be looked at again when the forecast changes.', 'An aggregate plan stays as it is until the end of the year, come what may.', 'New orders and new facts arrive each month, so many firms roll the plan forward.'),
  fact('Hours of work can serve as the common unit if products are very different.', 'Aggregate planning is impossible if a firm makes more than one product.', 'A small and a large pump cannot be added, but the hours that they take can.'),
  fact('An aggregate plan needs the consent of sales, finance and staff managers.', 'An aggregate plan concerns nobody but the works manager.', 'Stock needs money, new workers have to be found, and sales must know what can be promised.'),
  fact('An aggregate plan aims at meeting demand at the lowest cost over the whole horizon.', 'An aggregate plan aims at the lowest cost in each single month, taken by itself.', 'A dear month can be worth its cost if it saves more in later ones.'),
  fact('The total capacity of a plan can be right although a single machine is overloaded.', 'If the total capacity of a plan is right, no single machine can be overloaded.', 'Totals hide the bottleneck, so a check of the main machines follows.'),
  fact('In an aggregate plan, the staff of a period can be changed within limits.', 'In an aggregate plan, the number of workers is fixed by the size of the building.', 'Within a year, people can be hired, moved or asked to work longer.'),
  fact('Aggregate planning suits services too, for example the staff of a hospital.', 'Aggregate planning is of use only where goods can be stored.', 'A service cannot hold stock, but hours and people can still be fitted to demand.'),
];

const WAY_FACTS: Fact[] = [
  fact('Stock can level output only for goods that keep.', 'Stock can level the output of any firm, services included.', 'Fresh bread and haircuts cannot be made in January for June.'),
  fact('Overtime raises output fast, but its limit is soon reached.', 'Overtime can raise output without any limit.', 'Law and tired people set bounds to longer hours.'),
  fact('A subcontractor needs supervision, as the firm still answers for quality.', 'A subcontractor frees the firm from any concern about quality.', 'The customer blames the name on the product, whoever made it.'),
  fact('Frequent hiring and lay-off can hurt skill and morale.', 'Frequent hiring and lay-off cost nothing but the wages.', 'New people have to be found and trained, and those who fear for their place seldom give their best.'),
  fact('Prices and advertising can shift demand from busy to quiet months.', 'Demand has to be taken as it comes, as a firm has no means to shift it.', 'Hotels sell rooms at a lower price out of season for this reason.'),
  fact('Letting customers wait works only if they are willing to wait.', 'Letting customers wait costs a firm nothing.', 'Buyers of a special machine may wait for months, but buyers of an umbrella go next door.'),
  fact('Idle hours are paid when staff is kept through a quiet month.', 'Staff kept through a quiet month costs nothing until there is work again.', 'Monthly wages run on, whether there is work or not.'),
  fact('Products with opposite seasons help to keep the staff busy all year.', 'Products with opposite seasons make the swings of a works larger.', 'A firm with heaters for winter and coolers for summer needs fewer changes.'),
  fact('An hour of overtime is paid at a higher rate than a regular hour.', 'An hour of overtime is cheaper than a regular hour, as no new worker is needed.', 'The law asks for a higher rate, and output often falls when people are tired.'),
  fact('Part-time staff can cover peaks that last for a few hours or days.', 'Part-time staff can be used only if demand is even all year.', 'Shops and canteens call them in for the busy hours.'),
  fact('Goods in stock bind money until they are sold.', 'Goods in stock bring in interest until they are sold.', 'Material and wages have been paid already, while the buyer has paid nothing.'),
  fact('Giving work to a subcontractor can teach a rival the trade.', 'Giving work to a subcontractor keeps all know-how inside the firm.', 'The other firm learns how the product is made, and perhaps who buys it.'),
];

const MIX_FACTS: Fact[] = [
  fact('A mixed plan uses two or more ways of meeting demand together.', 'A mixed plan makes two or more products on one line.', 'The word speaks of the ways, such as some stock and some overtime.'),
  fact('A level plan keeps output even and lets stock swing.', 'A level plan keeps stock even and lets output swing.', 'Output is the part that is level. The store gives and takes.'),
  fact('A plan that follows demand holds little or no stock.', 'A plan that follows demand needs a very large store.', 'Goods are made in the period in which they are sold.'),
  fact('Services often have to follow demand.', 'Services can easily follow a level plan with stock.', 'A bus seat or a hospital bed that is empty today cannot be kept for tomorrow.'),
  fact('A mixed plan is often cheaper than a pure one.', 'A mixed plan is dearer than any pure plan, as it adds up the costs of both.', 'It can use the first and cheapest units of each way and leave the dear ones.'),
  fact('Under a level plan, workers have steady employment.', 'Under a level plan, workers are hired and laid off each quarter.', 'The same output in each period needs the same people.'),
  fact('A pure plan changes only one thing to meet the swings of demand.', 'A pure plan is a plan for pure goods such as chemicals.', 'Either stock alone or output alone takes up the swings.'),
  fact('With high storage cost and cheap hiring, following demand tends to win.', 'With high storage cost and cheap hiring, level output tends to win.', 'Level output needs much stock, which is dear in this case.'),
  fact('With dear changes of output and cheap storage, level output tends to win.', 'With dear changes of output and cheap storage, following demand tends to win.', 'The level plan changes output once at most and leans on the store.'),
  fact('Even demand makes the level plan and the plan that follows demand alike.', 'Even demand makes the level plan far dearer than the plan that follows demand.', 'If demand is the same in each period, both plans make the same quantity.'),
  fact('Level output of 10 units a day gives different totals in months of different length.', 'Level output of 10 units a day gives the same total in each month.', 'A month of 22 working days turns out 220 units, and one of 18 days 180.'),
  fact('A steady floor of own output with bought units on top is a mixed plan.', 'A steady floor of own output with bought units on top is a pure level plan.', 'Two ways are used: even output of the works, and a subcontractor for the swings.'),
];

const ADVICE: Scene[] = [
  {
    stem: 'A maker of fresh sweets has a sharp peak before a festival. The manager wants level output all year, with stock for the peak. What is the objection?',
    correct: 'Sweets do not keep, so stock cannot carry the peak',
    wrong: [err('Level output needs more workers at the peak than now', 'Turned the plan round.', 'Level output needs the same staff in every month.', true), err('Level output is suited to services only', 'Exchanged goods and services.', 'Services cannot be stocked at all, so they suit it least.'), err('There is none, as level output is the cheapest plan', 'Went by a general rule.', 'What is cheapest depends on the product and its costs.')],
    why: 'Stock works only for goods that keep. Longer hours, helpers for some weeks or other kitchens are the ways left here.',
  },
  {
    stem: 'Two plans make the same 40,000 units in a year with the same staff costs for each unit. One adds the material cost of ₹ 60 a unit to the comparison, the other leaves it out. Does this change the choice?',
    correct: 'No, as it adds the same ₹ 24 lakh to both plans',
    wrong: [err('Yes, material is by far the largest cost', 'Went by size.', 'Only a difference between the plans can change the choice.', true), err('Yes, as the plans hold different amounts of stock', 'Mixed up material cost and holding cost.', 'The cost of holding stock is counted apart, at its own rate.'), err('No, as material is a fixed cost', 'Gave a wrong reason.', 'Material varies with output. It is the same here because output is.')],
    why: 'Costs that are equal in all plans cancel out. Changes of output, stock, shortages and extra prices decide.',
  },
  {
    stem: 'Overtime costs ₹ 40 more for a unit. Making the unit in the month before and storing it costs ₹ 15 a month. Overtime is needed in June, and April has free hours. May has none. What is cheaper?',
    correct: 'To make it in April, as two months of storing cost ₹ 30',
    wrong: [err('Overtime, as goods made in April cost money for storing', 'Stopped before comparing.', 'Storing costs ₹ 30 and overtime ₹ 40.', true), err('Overtime, as three months of storing cost ₹ 45', 'Counted April, May and June.', 'From April to June, the unit waits for two months.'), err('Both cost the same', 'Did not work out the cost of storing.', 'It is ₹ 30 against ₹ 40.')],
    why: 'A unit may be made early as long as storing costs less than the extra price of overtime: here for up to two months.',
  },
  {
    stem: 'Under a level plan, stock at the end of the four quarters would be 300, −200, 100 and 0. Customers of this firm do not wait. What should the planner do?',
    correct: 'Start the year with 200 units more, or make more in the first half',
    wrong: [err('Nothing, as the year ends with neither surplus nor shortage', 'Looked at the end of the year only.', 'In the second quarter, 200 customers would leave with empty hands.', true), err('Make 200 units more in the third quarter', 'Came one quarter too late.', 'The shortage is in the second quarter, and customers do not wait.'), err('Cut output by 50 units in each quarter', 'Went in the wrong direction.', 'That would make the shortage larger.')],
    why: 'A plan must work in each period and not only in total. 200 more units at the start lift all the closing stocks by 200.',
  },
  {
    stem: 'A hotel at the seaside is full from November to February and half empty for the rest of the year. Which answer attacks the swing itself?',
    correct: 'Lower prices and wedding offers in the quiet months',
    wrong: [err('More rooms, so that all guests of January find a bed', 'Built for the peak.', 'Then even more rooms would stand empty from March on.', true), err('Rooms kept in stock from March for January', 'Treated a service like goods.', 'A night that is not sold is lost.'), err('More hours of cleaning in January', 'Fitted staff to the peak.', 'This serves the swing, but does not make it smaller.')],
    why: 'Some firms can shift demand instead of supply. Services do so often, as they cannot use stock.',
  },
  {
    stem: 'A plan says that the works needs 7.4 workers in one month and 8.3 in the next, with 7 people employed now. Hiring is dear. What is the sensible reading?',
    correct: 'One or two hires, with some overtime for the rest',
    wrong: [err('Hire 0.4 of a worker now and 0.9 next month', 'Read the figures by the letter.', 'People come whole, unless part-time staff can be found.', true), err('Hire 8 workers, as each figure is rounded up', 'Added needs instead of comparing them with the staff.', 'Seven people are there already.'), err('Hire nobody, as decimals show that the plan is wrong', 'Took a decimal for a mistake.', 'Hours needed divided by hours a worker gives seldom comes out even.')],
    why: 'The figure shows the work to be done. Whole people and some extra hours are fitted to it. This is a mixed plan.',
  },
  {
    stem: 'A maker of steel furniture has two plans with nearly the same cost. Plan 1 hires and lays off 40 skilled welders twice a year. Plan 2 keeps them all year and holds stock. What speaks for plan 2 beyond the figures?',
    correct: 'Skilled welders who are let go may not come back',
    wrong: [err('Plan 2 needs less money tied up in stock', 'Exchanged the two plans.', 'Plan 2 is the one that holds stock.', true), err('Plan 2 follows demand more closely', 'Exchanged the two plans.', 'Following demand means changing the staff, as plan 1 does.'), err('Nothing, as only costs count in planning', 'Left out what has no price tag.', 'Skill, morale and the good name of an employer count too.')],
    why: 'If the figures are close, points that are hard to price decide: skill, morale, quality and the ability to answer a sudden order.',
  },
  {
    stem: 'A cooler works makes 1,000 units a month at a level rate. Its forecast for May was 1,800 units. In April it becomes clear that the summer is cold and May will bring only 1,200. What should happen to the plan?',
    correct: 'It should be worked out again with the new forecast',
    wrong: [err('It stays, as a plan loses its worth if it is changed', 'Took a plan for a promise.', 'Going on would fill the store with coolers for a year.', true), err('Output of May is raised to 1,800, as was planned to be sold', 'Followed the old forecast.', 'Sales would still be 1,200.'), err('The works closes until the store is empty', 'Overdid the change.', 'Demand is lower, but not nil.')],
    why: 'A plan is as good as its forecast. Many firms plan 12 months ahead and renew the plan each month.',
  },
  {
    stem: 'A subcontractor asks ₹ 30 a unit more than the works’ own regular cost. The firm would otherwise have to hire people for one month at ₹ 6,000 each, all told, for hiring and lay-off. One person makes 150 units in the month. What is cheaper?',
    correct: 'The subcontractor, as hiring costs ₹ 40 a unit here',
    wrong: [err('Hiring, as ₹ 6,000 is paid only once', 'Did not spread the cost over the units.', '₹ 6,000 ÷ 150 units = ₹ 40 a unit.', true), err('Hiring, as own work saves ₹ 30 a unit', 'Left out the cost of hiring and lay-off.', 'Own work costs ₹ 40 a unit more in this case.'), err('Both cost the same', 'Guessed.', 'It is ₹ 30 against ₹ 40 a unit.')],
    why: 'For a single month, the cost of hiring falls on few units. For two months or more, it would be ₹ 20 or less, and hiring would win.',
  },
  {
    stem: 'A firm makes tables and chairs. It wants one figure of planned output for each month. A table takes 6 hours and a chair 2 hours. What should the aggregate plan be drawn up in?',
    correct: 'Hours of work',
    wrong: [err('Pieces, with a chair counted like a table', 'Added unlike things.', '1,000 pieces may be 2,000 or 6,000 hours of work.', true), err('Two plans, as unlike goods can never be planned together', 'Gave up the common unit.', 'Both use the same people, so one plan is needed for them.'), err('Tables only, as they are the larger product', 'Left out a part of the work.', 'Chairs need hours as well.')],
    why: 'Hours can be added, and they are what staff and overtime are planned in.',
  },
  {
    stem: 'A works follows demand. Each rise costs ₹ 20 a unit and each cut ₹ 10. The sales manager says: “Demand of 900, 1,100, 900 and 1,100 is almost even, so changes cost next to nothing.” Output before was 900. What does it cost?',
    correct: '₹ 10,000, as output goes up twice and down once',
    wrong: [err('Nothing, as the average stays at 1,000', 'Looked at the average.', 'Each step up and each step down costs money.', true), err('₹ 4,000, as output ends 200 units higher', 'Compared the end with the beginning.', 'On the way, output rises twice by 200 and falls once by 200.'), err('₹ 8,000, as cuts are free', 'Left out the cut.', 'The cut of 200 units costs ₹ 2,000.')],
    why: 'Up: 2 × 200 × ₹ 20 = ₹ 8,000. Down: 200 × ₹ 10 = ₹ 2,000. Small swings that come often cost much.',
  },
  {
    stem: 'A works could hold stock at ₹ 5 a unit a month, or let customers wait at a cost of ₹ 25 a unit a month. The planner shifts output so that 100 units are delivered a month late, which saves 300 units of stock for one month. Is this wise?',
    correct: 'No, as ₹ 2,500 is spent to save ₹ 1,500',
    wrong: [err('Yes, as three times as many units are saved as are late', 'Counted units, not rupees.', 'A late unit costs five times as much as one in stock.', true), err('Yes, as ₹ 7,500 is saved for ₹ 500', 'Exchanged the two rates.', 'Holding costs ₹ 5 and waiting ₹ 25.'), err('No, as customers may never wait', 'Made a rule of it.', 'Waiting can be the cheaper way at other rates.')],
    why: '100 × ₹ 25 = ₹ 2,500 against 300 × ₹ 5 = ₹ 1,500. It would pay only if more than 500 units of stock were saved.',
  },
];

export const wordTemplates: Template[] = [
  ...([
    levels,
    ways,
    costs,
    factTemplate({ id: 'T05.true-aggregate-plan', conceptId: 'c1', difficulty: 'medium', about: 'aggregate planning', facts: AGGREGATE_FACTS, hints: ['It is about totals for the months of a year, with the plant that is there.'] }),
    statementsTemplate({ id: 'T05.three-statements-ways', conceptId: 'c3', difficulty: 'complex', about: 'ways to meet changes in demand', facts: WAY_FACTS, hints: ['Ask for each way what it costs and where it stops working.'] }),
    sceneTemplate({ id: 'T05.advice-on-a-plan', conceptId: 'c6', difficulty: 'complex', scenes: ADVICE, hints: ['Which costs or facts differ between the ways open to the firm?'] }),
  ] as Template[]).map(twoMarks as (t: Template) => Template),
  tfTemplate({ id: 'T05.tf-pure-and-mixed', conceptId: 'c2', difficulty: 'medium', facts: MIX_FACTS, hints: ['What stays even in the plan, and what takes up the swings?'] }) as unknown as Template,
];
