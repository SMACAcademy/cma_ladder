/** T06 word templates: dependent demand, the inputs and outputs of material planning, true facts, and advice on both systems. */
import type { Template } from '../api';
import { twoMarks } from '../C/C10.shared';
import { classifyTemplate, err, fact, factTemplate, item, pickTemplate, sceneTemplate, statementsTemplate, tfTemplate, type Fact, type Scene } from '../C/costing.shared';

const demand = pickTemplate<'own' | 'derived'>({
  id: 'T06.which-demand',
  conceptId: 'c1',
  difficulty: 'easy',
  cats: {
    own: { label: 'independent demand', means: 'Independent demand comes from customers and has to be forecast.' },
    derived: { label: 'dependent demand', means: 'Dependent demand follows from the plan for another item and can be worked out.' },
  },
  asks: {
    derived: 'In which of these cases is the demand **dependent**?',
    own: 'In which of these cases is the demand **independent**?',
  },
  hints: ['Does somebody outside ask for the item, or does it follow from the plan for another item?'],
  items: [
    item('Tyres that a scooter works fits to its new scooters', 'derived', 'own', 'Two tyres go into each scooter that is planned.'),
    item('Flour in a biscuit works', 'derived', 'own', 'The recipe and the plan for biscuits tell how much is needed.'),
    item('Buttons in a shirt factory', 'derived', 'own', 'Each planned shirt takes a fixed number of buttons.'),
    item('Glass bottles in a juice plant', 'derived', 'own', 'Each planned litre of juice needs its bottles.'),
    item('Table legs in a furniture works', 'derived', 'own', 'The plan for tables sets the number of legs.'),
    item('Cartons in which a heater works packs its heaters', 'derived', 'own', 'Each heater that is made needs one carton.'),
    item('Motors that a maker of mixers builds into its mixers', 'derived', 'own', 'One motor goes into each planned mixer.'),
    item('Scooters sold to riders', 'own', 'derived', 'Riders decide how many are bought.'),
    item('Spare tyres sold over the counter of a scooter works', 'own', 'derived', 'Drivers buy them when their old ones are worn. The plan for new scooters does not tell when.'),
    item('Biscuits ordered by shops', 'own', 'derived', 'Shops order what their customers like to eat.'),
    item('Shirts asked for in a department store', 'own', 'derived', 'Taste, price and season decide, so this demand has to be forecast.'),
    item('Repair kits that farmers buy for their pumps', 'own', 'derived', 'Nobody inside the firm plans when a pump on a farm breaks down.'),
    item('Juice sold at railway stations', 'own', 'derived', 'Travellers decide, and a hot day changes the figure.'),
  ],
});

type Source = 'master' | 'bill' | 'stock' | 'output';
const inputs = classifyTemplate<Source>({
  id: 'T06.which-record',
  conceptId: 'c2',
  difficulty: 'easy',
  cats: {
    master: { label: 'Master production schedule', means: 'The master production schedule tells which finished products are due, how many, and in which week.' },
    bill: { label: 'Bill of materials', means: 'A bill of materials tells what goes into one unit of a product, level by level.' },
    stock: { label: 'Inventory records', means: 'Inventory records tell what is in stock and on order, and how long each item takes to come.' },
    output: { label: 'Result of the material plan', means: 'The results of the material plan are orders to buy or make, with their dates, and hints to change orders.' },
  },
  ask: 'Where is this found in material requirements planning (MRP)?',
  hints: ['Is it about finished products, about what goes into one unit, about the store, or is it what the plan brings out?'],
  items: [
    item('“250 tricycles are to be ready in week 18.”', 'master', 'output', 'A finished product, its number and its week.'),
    item('“Model A: 80 in week 5, none in week 6, 120 in week 7.”', 'master', 'stock', 'Finished products are listed week by week.'),
    item('“Week 30: 400 desks for the school board are to be ready.”', 'master', 'bill', 'It names the finished product, the number and the week. The whole planning starts from there.'),
    item('“Each table takes 4 legs, 1 top and 16 screws.”', 'bill', 'stock', 'What goes into one unit is told.'),
    item('“A wheel set stands one level below the tricycle and holds 20 spokes.”', 'bill', 'master', 'Levels and quantities make up the product tree.'),
    item('“A litre of paint takes 0.4 kg of pigment.”', 'bill', 'output', 'A recipe is a bill of materials as well.'),
    item('“Bin 14 holds 320 runners.”', 'stock', 'bill', 'The figure tells what is there.'),
    item('“The supplier of diodes needs three weeks.”', 'stock', 'output', 'The lead time is kept in the record of the item.'),
    item('“500 washers were ordered last week and will come on Monday.”', 'stock', 'output', 'Units on order from earlier weeks belong to the records.'),
    item('“Order 760 spokes in week 9, for use in week 12.”', 'output', 'stock', 'What to order, how much and when: this is what the plan is for.'),
    item('“Move the order for coils forward by a week.”', 'output', 'master', 'When something changes, the plan proposes new dates.'),
    item('“Start a lot of 180 drawers for the desks in week 4.”', 'output', 'bill', 'An order to the works’ own shop is a result of the plan.'),
  ],
});

const MRP_FACTS: Fact[] = [
  fact('Material requirements planning answers what is needed, how much, and when.', 'Material requirements planning answers which price to ask for a product.', 'The plan breaks the finished products down into parts and dates.'),
  fact('Wrong stock records lead to wrong orders in material planning.', 'Wrong stock records do no harm in material planning, as the computer corrects them.', 'The program takes each record for true. So stores are counted often.'),
  fact('The lead time of a part sets how early it has to be ordered.', 'The lead time of a part sets how many units have to be ordered.', 'The date of need less the lead time gives the date of the order.'),
  fact('Material planning works best for items with dependent demand.', 'Material planning works best for items that customers ask for without any pattern.', 'For parts, the need can be worked out from the plan of the product.'),
  fact('Units on order are counted when the net requirement is worked out.', 'Units on order are left out when the net requirement is worked out.', 'If they come in time, they cover a part of the need.'),
  fact('The parts of a product must be there when its assembly starts.', 'The parts of a product must be there when its assembly is finished.', 'So the week of release of the parent is the week of need of its parts.'),
  fact('A part that is used in many products gets one total requirement.', 'A part that is used in many products has to be ordered for each product apart.', 'The needs of all parents are added up week by week, which allows for larger orders.'),
  fact('Material planning can hold less stock than a fixed reorder level for the same part.', 'Material planning needs more stock than a fixed reorder level for the same part.', 'Parts come when they are needed, and not whenever the bin runs low.'),
  fact('A change of the master schedule changes the needs of all lower levels.', 'A change of the master schedule leaves the lower levels as they are.', 'Each level takes its needs from the one above it.'),
  fact('Lot sizes at an upper level make the needs below come in lumps.', 'Lot sizes at an upper level make the needs below perfectly even.', 'A lot of 200 drawers started in one week calls for all its runners in that week.'),
  fact('In a bill of materials, the finished product stands at level 0.', 'In a bill of materials, raw materials stand at level 0.', 'Counting starts at the top. The parts that go straight into the product are at level 1.'),
  fact('The simple form of material planning takes capacity for granted.', 'The simple form of material planning checks the hours of each machine first.', 'It works with dates and quantities. Whether the machines can do the work must be checked in a further step.'),
];

const SYSTEM_FACTS: Fact[] = [
  fact('Manufacturing resource planning (MRP II) links production with finance and sales.', 'Manufacturing resource planning (MRP II) covers the store alone.', 'All use the same plan and the same figures, in units and in rupees.'),
  fact('MRP II grew out of material requirements planning.', 'Material requirements planning grew out of MRP II.', 'First came the parts, then capacity and feedback, and later the plan for the whole firm.'),
  fact('A closed loop means that results from the shop floor flow back into the plan.', 'A closed loop means that no one may change the plan any more.', 'If a machine breaks down, the plan learns of it and is worked out again.'),
  fact('MRP II can answer “what if” questions.', 'MRP II can answer questions about the past only.', 'The effect of a new order on material, hours and cash can be tried out before anybody says yes.'),
  fact('Checking capacity shows whether the works can carry out the material plan.', 'Checking capacity shows whether customers will pay in time.', 'The hours of all planned orders are set against the hours of the machines.'),
  fact('If a machine is overloaded, the plan or the capacity has to be changed.', 'If a machine is overloaded, the bill of materials has to be changed.', 'Orders can be moved, overtime worked, or a job given to another firm.'),
  fact('MRP II turns the plan in units into a plan in rupees.', 'MRP II leaves all figures in rupees to a separate system.', 'With costs and prices added, purchases, wages and sales can be foreseen in money.'),
  fact('MRP II needs people in all departments who keep to the plan.', 'MRP II works by itself once the program is bought.', 'If one department goes its own way, the figures of all others go wrong.'),
  fact('ERP extends the idea of MRP II to more functions, such as staff and customers.', 'ERP is the older and smaller form of MRP II.', 'One database for the whole firm stands at the end of this development.'),
  fact('A sales manager can use MRP II to promise dates that can be kept.', 'A sales manager has no use for MRP II.', 'The plan shows which units are not yet promised to anyone.'),
  fact('An unrealistic master schedule spoils the plans of all departments.', 'An unrealistic master schedule is put right by MRP II without anybody noticing.', 'If more is planned than can be made, parts pile up and dates are missed everywhere.'),
  fact('Design changes must reach the bill of materials at once.', 'Design changes concern the drawing office and not the bill of materials.', 'Otherwise, the old parts are ordered, and the new ones are missing.'),
];

const USE_FACTS: Fact[] = [
  fact('Lower stocks and fewer missing parts are the main gains hoped for from MRP.', 'Higher selling prices are the main gain hoped for from MRP.', 'Parts come in the right number and in time for their use.'),
  fact('Introducing MRP takes time, training and money.', 'Introducing MRP takes no more than a day.', 'Bills and records have to be cleaned up, and people have to change their habits.'),
  fact('MRP is of little use for a firm that sells what it buys, unchanged.', 'MRP is most useful for a firm that sells what it buys, unchanged.', 'Without assembly, there are no levels of parts to plan.'),
  fact('MRP helps to give notice to suppliers of what will be needed in later weeks.', 'MRP keeps later needs secret from everybody, suppliers included.', 'The planned orders of coming weeks can be shown to them in good time.'),
  fact('Too frequent changes of the plan make work in the shop restless.', 'Frequent changes of the plan have no effect on the shop.', 'Many firms keep the next few weeks frozen for this reason.'),
  fact('Long lead times put in “to be safe” raise the stock.', 'Long lead times put in “to be safe” lower the stock.', 'Orders go out too early, and the parts wait in the store.'),
  fact('With MRP, safety stock is needed mainly for finished goods and spare parts.', 'With MRP, safety stock is needed mainly for sub-assemblies whose need can be worked out.', 'Uncertain is what customers will ask for. The need for parts follows from the plan.'),
  fact('MRP supposes that the lead times in its records are right.', 'MRP finds out the true lead times by itself.', 'If a supplier takes four weeks instead of two, the parts come too late, although the plan looks fine.'),
  fact('MRP shows early which orders have to be hurried or put off.', 'MRP tells about a missing part only when the machine stands still.', 'The planning table looks weeks ahead, so there is time to act.'),
  fact('MRP can plan both parts that are bought and parts that are made.', 'MRP can plan only parts that are bought.', 'For the plan, both have a need, a stock and a lead time.'),
  fact('With MRP, a planner must still judge what the program proposes.', 'With MRP, a planner has nothing left to judge.', 'The program does not know of a strike at a supplier or a friend who can help out.'),
  fact('MRP suits products made of many parts in lots.', 'MRP suits only products made of a single part.', 'The more levels and parts there are, the harder it is to plan them by hand.'),
];

const ADVICE: Scene[] = [
  {
    stem: 'A works keeps 400 motors in stock “to be safe”, but its mixers are made in lots of 400 every fifth week. Between the lots, no motor is used. What does material planning suggest?',
    correct: 'To let 400 motors arrive just before each lot',
    wrong: [err('To keep 800 motors, as two lots might follow', 'Raised a stock without a need.', 'The dates of the lots are known, so nothing has to be guessed.', true), err('To order 80 motors each week', 'Spread a need that comes in lumps.', 'The motors would wait up to four weeks for the lot.'), err('To use the average need of 80 a week as reorder level', 'Treated dependent demand like sales.', 'In most weeks the need is nil, and in one week it is 400.')],
    why: 'The need for motors follows from the plan for mixers. It comes in lumps, and its date is known.',
  },
  {
    stem: 'The computer shows 600 bearings in stock, and the plan orders none. In the store, only 450 are found. What is the lesson?',
    correct: 'Stock records must be checked often, as each plan rests on them',
    wrong: [err('The program works out net requirements wrongly', 'Blamed the sum instead of its figures.', 'The sum was right for 600 units.', true), err('A safety stock of 150 should be kept of all parts', 'Covered up the error with stock.', 'This costs money for each part and leaves the wrong records as they are.'), err('Bearings should be left out of the plan', 'Threw out the part instead of the error.', 'Then nobody would know when to order them.')],
    why: 'Net requirement = gross requirement less stock. If the stock is wrong, all orders below it are wrong as well.',
  },
  {
    stem: 'A plan shows that a lot of drawers should have been started last week. Which step is the most sensible first one?',
    correct: 'To see whether the time can be shortened, by overtime or split lots',
    wrong: [err('To enter a start date in the past and go on', 'Took a table for the real world.', 'Nobody can start a lot last week.', true), err('To strike the desks out of the master schedule at once', 'Gave up the customer first.', 'This is the last step, if nothing else helps.'), err('To order twice as many drawers', 'Answered a question of time with quantity.', 'The number is right. The time is missing.')],
    why: 'If the lead time is too short, the planner tries to speed up the work first. If this fails, the date of the product has to be moved.',
  },
  {
    stem: 'A firm has good plans for its material. Yet orders come late, as the paint shop has far more work than hours in some weeks. What is missing?',
    correct: 'A check of capacity against the planned orders',
    wrong: [err('A larger stock of paint', 'Took hours for material.', 'Paint is there. The hours of the shop are missing.', true), err('A bill of materials with more levels', 'Looked for the fault in the product tree.', 'The tree tells what is needed, and not whether there is time for it.'), err('Shorter lead times in the records', 'Wrote down what one would like to have.', 'The queue in front of the paint shop would not get shorter by that.')],
    why: 'Material and capacity have to fit. A closed loop sends the overload back to the planner, who moves orders or finds more hours.',
  },
  {
    stem: 'The sales manager accepts an order for 300 fans in week 6. The planner learns of it by chance in week 5. Which idea of MRP II was broken?',
    correct: 'All departments work with one common plan',
    wrong: [err('Each department makes the best plan for itself', 'Turned the idea round.', 'This is what happened here, and it went wrong.', true), err('Sales are not a part of the plan', 'Left out where the plan begins.', 'Orders and forecasts feed the master schedule.'), err('Orders have to be taken only for goods in stock', 'Set up a rule of its own.', 'Orders may be taken for what can be made in time.')],
    why: 'The order should have gone into the master schedule first. Then the plan would have shown whether week 6 can be kept.',
  },
  {
    stem: 'A bakery with 12 products and one level of ingredients thinks of a large MRP II system, as a car maker has one. What should it ask first?',
    correct: 'Whether the gain is worth the cost for so simple a product tree',
    wrong: [err('How soon it can be installed, as each firm needs one', 'Took a tool for a duty.', 'A sheet of paper may do for flour, sugar and yeast.', true), err('Whether bread can be made in more levels', 'Fitted the product to the system.', 'The system has to serve the bakery.'), err('Whether the car maker sells its old bills of materials', 'Mixed up the system with its data.', 'A bill of materials belongs to one product.')],
    why: 'MRP systems pay where many parts, levels and lots have to fit together. A simple firm may plan well with simple means.',
  },
  {
    stem: 'A planner changes the master schedule each day, also for the current week. The shop complains. What do many firms do about this?',
    correct: 'They freeze the plan for the next few weeks',
    wrong: [err('They plan only once a year', 'Went to the other extreme.', 'New orders would then wait for months.', true), err('They stop telling the shop about changes', 'Hid the problem.', 'The shop would go on making the wrong things.'), err('They keep all products in stock at all times', 'Paid for calm with a full store.', 'This gives up the gains of the plan.')],
    why: 'Inside the frozen weeks, only emergencies change the plan. Later weeks stay open for new orders.',
  },
  {
    stem: 'For a pump, 5 finished units are in stock. The planner takes no notice, as “the parts plan is about parts only”. What follows?',
    correct: 'Parts for 5 pumps are ordered that nobody needs now',
    wrong: [err('Nothing, as finished units do not matter for parts', 'Overlooked what is inside a finished unit.', 'Each pump in stock already holds all its parts.', true), err('5 parts too many are ordered in all', 'Counted a pump as one part.', 'Each pump holds many parts, and all of them are ordered in excess.'), err('5 pumps too few are made', 'Turned the effect round.', 'Ignoring stock leads to more output, not less.')],
    why: 'Stock is taken off at each level, from the top. An error at level 0 multiplies on its way down.',
  },
  {
    stem: 'Two products use the same circuit board. Product A needs 100 boards in week 4 and product B 150. The buyer sends two orders to the same supplier, each with a charge of ₹ 900. What would the material plan have shown?',
    correct: 'One need of 250 boards in week 4',
    wrong: [err('Two needs, as each product has its own bill', 'Stopped before adding up.', 'The bills are apart, but the board is one item with one requirement.', true), err('One need of 150 boards, as this is the larger one', 'Took the larger need for the total.', 'Both products need their boards.'), err('One need of 125 boards on average', 'Took an average.', 'Needs of the same week are added.')],
    why: 'The needs of all parents of a part are added up. One order saves ₹ 900 here, and perhaps earns a better price.',
  },
  {
    stem: 'A supplier has cut its delivery time from four weeks to one. The buyer is glad, but does not tell the planner. What will happen?',
    correct: 'Parts will arrive three weeks too early and wait in the store',
    wrong: [err('Parts will arrive three weeks too late', 'Turned the effect round.', 'The orders go out as before, and the goods come faster.', true), err('Nothing, as the plan notices it by itself', 'Expected too much of the program.', 'The program works with the lead time in its records.'), err('Too few parts will be ordered', 'Mixed up time and quantity.', 'The lead time sets the date, and not the number.')],
    why: 'The plan still counts back four weeks. A better lead time saves money only when it is put into the records.',
  },
  {
    stem: 'The managing director asks: “If we take this export order, how much cash will we need for material in May?” Which system can answer from its own data?',
    correct: 'MRP II, as it puts prices to the planned orders',
    wrong: [err('A reorder level system, as it knows the stock', 'Took a system that looks at one bin at a time.', 'It does not know which products are planned for May.', true), err('The bill of materials alone', 'Took one input for the whole system.', 'It has no dates, no stock and no prices to pay.'), err('None, as money is not a part of planning', 'Cut finance off.', 'Joining the plan in units with money is the point of MRP II.')],
    why: 'The order is put in as a trial. The system works out parts, dates and hours, and turns them into rupees for each month.',
  },
  {
    stem: 'A works planned 100 units of a part in each week and got 80 a week from the machine, for four weeks. The plan was never told. What is the state of the plan?',
    correct: 'It counts on 80 units that do not exist',
    wrong: [err('It is right, as a plan shows what should be', 'Took the wish for the fact.', 'Next month’s orders are worked out from a stock that is not there.', true), err('It is wrong by 20 units', 'Counted one week only.', 'The gap of 20 a week has gone on for four weeks.'), err('It has put itself right by now', 'Expected the loop to close without a report.', 'Someone has to report what was made.')],
    why: 'Four weeks × 20 units = 80. In a closed loop, actual output is reported, and the plan is corrected each week.',
  },
];

export const wordTemplates: Template[] = [
  ...([
    demand,
    inputs,
    factTemplate({ id: 'T06.true-material-planning', conceptId: 'c2', difficulty: 'medium', about: 'material requirements planning (MRP)', facts: MRP_FACTS, hints: ['Think of the way from the finished product down to the parts, and from the need back to the order.'] }),
    statementsTemplate({ id: 'T06.three-statements-systems', conceptId: 'c7', difficulty: 'complex', about: 'manufacturing resource planning', facts: SYSTEM_FACTS, hints: ['MRP looks at parts. What does MRP II add?'] }),
    sceneTemplate({ id: 'T06.advice-on-planning', conceptId: 'c7', difficulty: 'complex', scenes: ADVICE, hints: ['Which figure or which link of the plan is missing or wrong?'] }),
  ] as Template[]).map(twoMarks as (t: Template) => Template),
  tfTemplate({ id: 'T06.tf-gains-and-limits', conceptId: 'c7', difficulty: 'medium', facts: USE_FACTS, hints: ['A plan is as good as its records and its lead times.'] }) as unknown as Template,
];
