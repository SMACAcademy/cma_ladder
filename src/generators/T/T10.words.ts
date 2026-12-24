/** T10 word templates: the tasks of planning and control, its horizons, functions and papers, systems and kinds of control, scheduling, and the steps of an operations research study. */
import type { Template } from '../api';
import { classifyTemplate, fact, factTemplate, item, matchTemplate, sceneTemplate, statementsTemplate, tfTemplate, type Fact } from '../C/costing.shared';
import { PROGRESS_SCENES, SYSTEM_SCENES } from './T10.scenes';
import { twoMarks } from './T11.shared';

// ---------------------------------------------------------------- c1: what the department does

type Office = 'plan' | 'design' | 'sales' | 'method';
const whoseTask = classifyTemplate<Office>({
  id: 'T10.whose-task',
  conceptId: 'c1',
  difficulty: 'easy',
  cats: {
    plan: { label: 'Planning and control', means: 'This office turns orders into routes, dates and released work, and follows them up.' },
    design: { label: 'Design of products', means: 'This office decides what the product looks like and what it can do.' },
    sales: { label: 'Sales and marketing', means: 'This office wins customers and agrees on prices and terms with them.' },
    method: { label: 'Work study', means: 'This office finds the best method of a job and measures its time.' },
  },
  ask: 'Which office does this in a works with separate offices?',
  hints: ['Is it about the thing, the buyer, the way of doing one job, or the path and dates of orders?'],
  items: [
    item('An order for 300 gates has come in. Somebody finds out which materials and parts it will need, and by when.', 'plan', 'design', 'An order is broken down into needs and dates.'),
    item('A customer asks how far an order is. Somebody looks up the last finished operation and names a date.', 'plan', 'sales', 'Whoever keeps the records of progress can answer.'),
    item('Work tickets are prepared, so that the shop may begin with order 418 on Monday.', 'plan', 'method', 'Work is released by the office that plans it.'),
    item('A rush order arrives. Two other orders are moved to next week, and the new dates are passed on.', 'plan', 'sales', 'Plans are revised where all orders are in view.'),
    item('Before an order is accepted, somebody checks whether the shop can make it by the date wanted.', 'plan', 'sales', 'The office that knows load and capacity says whether a date is possible.'),
    item('Somebody lists the jigs and tools that must be ready before a lot of 500 brackets is started.', 'plan', 'design', 'Tools have to be there when the work is released.'),
    item('The foreman reports that lot 12 is two days behind, and somebody arranges for parts to be sent on by car.', 'plan', 'method', 'Reports are received and put right by follow-up.'),
    item('It is decided that the new lunch box gets a rounded lid and a clip on each side.', 'design', 'plan', 'Form and features of the product are fixed.'),
    item('Two plastics are compared for a bucket that has to stand strong sunlight for years.', 'design', 'method', 'The material is part of what the product is.'),
    item('A drawing is changed, so that a chair can be put together with four screws instead of nine.', 'design', 'method', 'The product itself is changed to be simpler.'),
    item('A discount for orders above 1,000 units is agreed with a chain of shops.', 'sales', 'plan', 'Prices and terms are a matter between firm and buyer.'),
    item('Before the festival, dealers are visited to win orders for lamps.', 'sales', 'plan', 'Orders have to be won before they can be planned.'),
    item('A price is quoted, and payment after 45 days is offered to a new customer.', 'sales', 'design', 'Price and credit are terms of sale.'),
    item('The packing of a lamp is watched, and two needless walks are struck out.', 'method', 'plan', 'The way of doing one job is improved.'),
    item('A standard time of 72 seconds is set for packing one lamp.', 'method', 'plan', 'The time is measured by one office and used by the other for its schedules.'),
    item('An observer looks in at random moments and finds that fitters wait for 20% of the day.', 'method', 'plan', 'Work sampling is a tool of work measurement.'),
  ],
});

const PPC_FACTS: Fact[] = [
  fact('Production planning and control brings materials, machines, people and dates together.', 'Production planning and control deals with the dates of purchases only.', 'It is often compared with the nerves of a body: it carries orders out and reports back.'),
  fact('Control is only possible when there is a plan.', 'Control can make up for having no plan.', 'To control is to compare what happens with what should happen.'),
  fact('A task of production planning and control is to tell sales whether a date can be kept.', 'A task of production planning and control is to fix the credit terms of a customer.', 'The planner knows load and capacity. Credit is a matter for sales and finance.'),
  fact('Production planning and control follows the work in process.', 'Production planning and control ends when the work begins.', 'The larger part of control happens while the orders are on the floor.'),
  fact('Good planning lowers the stock of half-finished goods.', 'Good planning calls for a growing stock of half-finished goods.', 'Work that is released in time and in order waits less between the machines.'),
  fact('The costing department gets help from production planning for its estimates.', 'The costing department has no use for the papers of production planning.', 'Routes and times of an order show which hours and materials it will take.'),
  fact('Plans have to be revised when rush orders or breakdowns upset them.', 'Plans have to stay as they are, whatever happens on the floor.', 'A plan that no longer fits the facts guides nobody.'),
  fact('Meeting delivery dates is one way in which production planning adds to profit.', 'Meeting delivery dates has no effect on profit.', 'Customers who are served in time come back, and rush work costs less.'),
  fact('Production planning asks what to make, how much, where and by when.', 'Production planning asks who should buy the product, and at what price.', 'Buyers and prices are questions of marketing.'),
  fact('Production planning and control needs reports from the shop floor.', 'Production planning and control needs reports only at the end of the year.', 'Without fresh reports, nobody sees that an order is falling behind.'),
  fact('Even use of people and machines is one aim of production planning and control.', 'Full use of each single machine is the only aim of production planning and control.', 'Machines that run without need only make stock. Dates, stock and cost count too.'),
];
const trueTasks = factTemplate({ id: 'T10.true-tasks-of-planning', conceptId: 'c1', difficulty: 'easy', about: 'production planning and control', facts: PPC_FACTS, hints: ['It plans the work, releases it, and watches it until it is done.'] });

// ---------------------------------------------------------------- c2: horizons

type Horizon = 'long' | 'middle' | 'short' | 'day';
const horizon = classifyTemplate<Horizon>({
  id: 'T10.name-the-horizon',
  conceptId: 'c2',
  difficulty: 'easy',
  cats: {
    long: { label: 'Long range: about seven years or more', means: 'Long-range planning deals with plants, their places and whole product lines.' },
    middle: { label: 'Middle range: two to five years', means: 'Middle-range planning deals with machines, capacity and layout.' },
    short: { label: 'Short range: some months to a year', means: 'Short-range planning deals with stock levels, wage budgets and the use of what is there.' },
    day: { label: 'Shop floor: this week or today', means: 'Shop floor planning deals with single orders, machines and hours.' },
  },
  ask: 'To which range of planning does this belong?',
  hints: ['How long does it take to carry the decision out, and for how long does it bind the firm?'],
  items: [
    item('Shall we build a second works in the south?', 'long', 'middle', 'A works stands for decades and takes years to build.'),
    item('Shall we still make petrol pumps in ten years, or only pumps with solar cells?', 'long', 'middle', 'The question is about the whole product line.'),
    item('Land beside a planned port is bought for a works that will be needed one day.', 'long', 'short', 'The choice of a place binds the firm for a very long time.'),
    item('A new family of products is to be developed from the first idea.', 'long', 'middle', 'Research, design and a new line of goods take many years.'),
    item('Two more presses will be needed in three years. Which kind, and from what money?', 'middle', 'long', 'Budgets for equipment look a few years ahead.'),
    item('The machines of hall 2 are to be placed anew, in step with growing sales until 2029.', 'middle', 'short', 'A new layout is planned for some years.'),
    item('Capacity shall grow by 30% within the existing works over the next four years.', 'middle', 'long', 'The works stays where it is, and its capacity grows.'),
    item('The paint shop is to be changed over to robots, step by step, in three years.', 'middle', 'day', 'Large equipment is budgeted for some years ahead.'),
    item('How much stock shall we build up from June to August for the festival season?', 'short', 'day', 'Stock for a season is planned some months ahead.'),
    item('The wage budget for the next financial year is drawn up.', 'short', 'middle', 'A wage budget covers a year.'),
    item('For the next six months, a second shift is set up.', 'short', 'middle', 'With the machines at hand, output is raised for some months.'),
    item('A contract for packing material is signed for the coming half-year.', 'short', 'day', 'The need of some months is bought in one go.'),
    item('Which of the four waiting jobs goes on the lathe next?', 'day', 'short', 'The order of jobs on a machine is settled from hour to hour.'),
    item('Tomorrow, one packer is ill. Who takes over the table?', 'day', 'short', 'People are assigned from day to day.'),
    item('Order 512 is to be welded on Wednesday and painted on Thursday.', 'day', 'short', 'Dates of a single order belong to the plan of the week.'),
    item('The oven is free from 2 p.m. Shall lot 7 go in, or lot 9?', 'day', 'short', 'It is a matter of hours.'),
  ],
});

const HORIZON_FACTS: Fact[] = [
  fact('The day-to-day work of production planning and control belongs mainly to the short range.', 'The day-to-day work of production planning and control belongs mainly to the long range.', 'It makes the best of the plant, people and materials that are there.'),
  fact('The place of a plant is a matter of long-range planning.', 'The place of a plant is a matter of short-range planning.', 'It binds the firm for decades.'),
  fact('Goals for stock are a matter of short-range planning.', 'Goals for stock are a matter of long-range planning.', 'Stock can be raised or lowered within months.'),
  fact('The budget for new machines is mainly a matter of planning for two to five years.', 'The budget for new machines is mainly a matter of planning from day to day.', 'Machines have to be chosen, paid for and installed.'),
  fact('Plans for a short range can be more exact than plans for a long range.', 'Plans for a long range can be more exact than plans for a short range.', 'Next week’s orders are known. Those of the year 2035 are not.'),
  fact('A short-range plan has to stay within the capacity that earlier decisions have left.', 'A short-range plan can always count on capacity that is not there yet.', 'A new hall cannot be put up for next month’s orders.'),
  fact('A master schedule says which products are to be finished in which week.', 'A master schedule says where the next plant should be built.', 'From it, the need for materials and the schedules of the shop floor are worked out.'),
  fact('The need for materials is worked out after the master schedule.', 'The need for materials is worked out before the master schedule.', 'First it must be known which products are due, and when. Then their parts can be counted.'),
];
const tfHorizons = tfTemplate({ id: 'T10.tf-horizons', conceptId: 'c2', difficulty: 'medium', facts: HORIZON_FACTS, hints: ['How long does the decision bind the firm?'] });

// ---------------------------------------------------------------- c3: functions and papers

type Step = 'route' | 'time' | 'release' | 'follow' | 'inspect';
const functions = classifyTemplate<Step>({
  id: 'T10.function-of-control',
  conceptId: 'c3',
  difficulty: 'medium',
  cats: {
    route: { label: 'Routing', means: 'Routing lays down the path and the operations of the work.' },
    time: { label: 'Scheduling', means: 'Scheduling fixes how much is done, and when each operation starts and ends.' },
    release: { label: 'Dispatching', means: 'Dispatching gives the orders that set the work going.' },
    follow: { label: 'Follow-up', means: 'Follow-up compares progress with the plan and removes what holds the work up.' },
    inspect: { label: 'Inspection', means: 'Inspection checks the quality of what has been made.' },
  },
  ask: 'Which function of production control is this?',
  hints: ['Is it about the path, the time, the go-ahead, the progress or the quality?'],
  items: [
    item('The planner lists for a hinge: cut, bend, drill, polish, and names the machine for each.', 'route', 'time', 'Operations and machines are laid down, but no dates yet.'),
    item('It is settled that the frame goes to the welding shop first, and to the paint shop only after that.', 'route', 'release', 'The path through the works is fixed.'),
    item('For a new shirt, somebody decides which operations are needed and at which tables they are done.', 'route', 'time', 'Without this path, no time could be planned.'),
    item('“Cutting on Monday from 8 to 12, sewing on Tuesday from 9”, says the plan.', 'time', 'release', 'Start and end of each operation are fixed.'),
    item('The planner puts 200 of the 600 units into each of the next three weeks.', 'time', 'route', 'Quantity and time are laid down.'),
    item('Counting back from the delivery date, somebody works out when the first operation must begin.', 'time', 'follow', 'Dates of the operations are found from the due date.'),
    item('The bars of all orders are drawn on a chart with the days across the top.', 'time', 'follow', 'The time table is put into a picture.'),
    item('On Monday at 7, the foreman gets the job cards and the slips for the material of order 77.', 'release', 'time', 'The papers go out, and work may begin.'),
    item('The tool store is told to hand the drill set for lot 5 to machine 3 now.', 'release', 'route', 'The orders are given that set the planned work going.'),
    item('A lot has left the lathe. A move ticket sends it on to the milling machine.', 'release', 'follow', 'The next step is set in motion by an order.'),
    item('A clerk goes round the hall each afternoon and writes down how many units each lot has reached.', 'follow', 'inspect', 'Progress is noted and reported back.'),
    item('A lot is four days late. Somebody finds out that a casting is missing, and presses the supplier.', 'follow', 'release', 'The cause of the delay is found and removed. This is also called expediting.'),
    item('A list shows for each order: planned 400, finished 340, gap 60.', 'follow', 'time', 'Plan and output are compared.'),
    item('Every evening, somebody marks on the chart how far the bars have really come.', 'follow', 'time', 'The chart was drawn by scheduling. The marks show the progress.'),
    item('Of each lot of 500 cups, 20 are looked at for cracks before the lot goes on.', 'inspect', 'follow', 'The question is how good the cups are, not how many there are.'),
    item('The first piece after each setting of the machine is measured before the rest is made.', 'inspect', 'release', 'The size is checked, so that no bad lot is made.'),
    item('Finished toys are pulled and shaken to see whether small parts come off.', 'inspect', 'follow', 'The product is tested for quality and safety.'),
    item('Cloth that arrives is held against the light before it goes to the cutters.', 'inspect', 'route', 'The quality of the material is checked before work is put into it.'),
  ],
});

type Paper = 'route' | 'job' | 'slip' | 'schedule' | 'report';
const paper = classifyTemplate<Paper>({
  id: 'T10.which-paper',
  conceptId: 'c3',
  difficulty: 'medium',
  cats: {
    route: { label: 'Route sheet', means: 'A route sheet lists the operations of a product in order, with the work centre for each.' },
    job: { label: 'Job card', means: 'A job card is issued for one operation or order, and the labour spent on it is booked there.' },
    slip: { label: 'Material requisition', means: 'A material requisition allows the store to hand out material.' },
    schedule: { label: 'Master schedule', means: 'A master schedule shows which products are due in which week.' },
    report: { label: 'Progress report', means: 'A progress report compares what is finished with what was planned.' },
  },
  ask: 'Which paper serves here?',
  hints: ['Path, labour, material, dates of products, or plan against output?'],
  items: [
    item('A new helper wants to know where the brackets go after drilling.', 'route', 'job', 'The path from work centre to work centre is written there.'),
    item('An engineer lists each operation of a valve and the machine on which it is done.', 'route', 'schedule', 'Operations in order, with their work centres.'),
    item('Before dates can be set, the planner needs all operations of the gate in their order.', 'route', 'schedule', 'Scheduling builds on the route.'),
    item('The wages office wants to know how many hours of labour went into order 77.', 'job', 'report', 'The hours of labour are booked on it.'),
    item('A turner notes start and end of the work on 40 shafts.', 'job', 'route', 'The labour of an operation is recorded there.'),
    item('Dispatching hands the welder a card that says what to do on lot 6, with room for the time taken.', 'job', 'slip', 'It gives the order to work and takes up the hours.'),
    item('The storekeeper will not hand out 50 kg of brass without a signed paper.', 'slip', 'job', 'The store gives out material only against such a paper.'),
    item('For lot 9, 200 m of cable are to be fetched from the store.', 'slip', 'route', 'The withdrawal of material needs an authority.'),
    item('The cost accountant wants to charge the timber to the right order.', 'slip', 'job', 'It names the material, the quantity and the order.'),
    item('The buyer asks how many cycles are to be finished in each of the next eight weeks.', 'schedule', 'report', 'Products and weeks are laid down in it.'),
    item('To work out how many wheels are needed and when, somebody first needs the weekly numbers of finished cycles.', 'schedule', 'slip', 'The need for parts is worked out from the finished products due.'),
    item('Sales asks for which week there is still room for 100 more fans.', 'schedule', 'route', 'The weeks and the products planned for them can be read there.'),
    item('The works manager wants to see each evening which orders are falling behind.', 'report', 'schedule', 'Plan and output are set side by side.'),
    item('“Order 31: planned 600, finished 480, reason: die broken.”', 'report', 'job', 'It shows the gap and its reason.'),
    item('Somebody has to decide where to put the overtime, and needs to know how large the gaps are.', 'report', 'schedule', 'The gaps between plan and output are listed.'),
  ],
});

const pairs = matchTemplate({
  id: 'T10.terms-and-meanings',
  conceptId: 'c3',
  difficulty: 'easy',
  intro: 'Match each term of production control with its meaning.',
  heads: ['Term', 'Meaning'],
  hints: ['Begin with the pair that you are sure of.'],
  pairs: [
    ['Routing', 'Fixing the path and the order of operations'],
    ['Scheduling', 'Fixing the starting and finishing times'],
    ['Loading', 'Setting the work against the capacity of each work centre'],
    ['Dispatching', 'Giving the orders that set the work going'],
    ['Expediting', 'Chasing work that is late'],
    ['Inspection', 'Checking the quality of what was made'],
    ['Route sheet', 'List of operations and work centres'],
    ['Job card', 'Paper on which labour is booked to an operation'],
    ['Z chart', 'Month, year so far and last twelve months in one picture'],
  ],
});

// ---------------------------------------------------------------- c4: continuous and intermittent

const SYSTEM_FACTS: Fact[] = [
  fact('Continuous production uses equipment that moves goods along a fixed path.', 'Continuous production uses equipment that moves goods along paths that change daily.', 'All units take the same way, so belts and pipes pay.'),
  fact('Intermittent production uses general machines that can do many kinds of work.', 'Intermittent production uses machines built for one product only.', 'The orders differ, so the machines have to suit many of them.'),
  fact('Intermittent production is planned order by order.', 'Intermittent production needs one route for all orders.', 'Each order may take another path and another time.'),
  fact('In continuous production, routes are settled when the plant is laid out.', 'In continuous production, routes are settled anew for each order.', 'The path is built into the line.'),
  fact('Continuous production suits standard goods in large numbers.', 'Continuous production suits single goods made to the wish of each buyer.', 'Only many like units pay for special machines and a fixed line.'),
  fact('Intermittent production calls for skilled people who can set up and run many jobs.', 'Intermittent production can do without skilled people.', 'What has to be done changes from order to order.'),
  fact('Intermittent production often goes with machines grouped by kind.', 'Intermittent production often goes with machines set in the order of one product.', 'That is the process layout. A line fits only one path.'),
  fact('In continuous production, planners watch the supply of materials and the rate of flow.', 'In continuous production, planners write a route sheet for each unit.', 'If a material runs out, the whole line stands still.'),
  fact('Goods of a continuous process are often made for stock.', 'Goods of a continuous process are only started when a buyer has signed.', 'Standard goods can be sold later, and the plant can run steadily.'),
  fact('Trolleys and forklifts suit intermittent production, as they can go anywhere.', 'Trolleys and forklifts suit continuous production, as its paths vary.', 'Paths vary where orders vary.'),
  fact('Half-finished work waits longer in intermittent production.', 'Half-finished work waits longer in continuous production.', 'Orders queue before the machines of a job shop. On a line, units move on at once.'),
];
const trueSystems = factTemplate({ id: 'T10.true-systems', conceptId: 'c4', difficulty: 'easy', about: 'continuous and intermittent production', facts: SYSTEM_FACTS, hints: ['Think of a cement works and of a repair shop.'] });
const systemScenes = sceneTemplate({ id: 'T10.advice-on-a-system', conceptId: 'c4', difficulty: 'complex', scenes: SYSTEM_SCENES, hints: ['How many units are alike, and do they take the same path?'] });

// ---------------------------------------------------------------- c5: six kinds of control

type Kind = 'block' | 'flow' | 'load' | 'order' | 'project' | 'batch';
const kind = classifyTemplate<Kind>({
  id: 'T10.kind-of-control',
  conceptId: 'c5',
  difficulty: 'medium',
  cats: {
    block: { label: 'Block control', means: 'Block control keeps blocks of like work apart from one another, as in textiles and printing.' },
    flow: { label: 'Flow control', means: 'Flow control watches the rate at which work enters and leaves a plant laid out for one path.' },
    load: { label: 'Load control', means: 'Load control plans the hours of a bottleneck machine.' },
    order: { label: 'Order control', means: 'Order control plans and follows each order of a job shop by itself.' },
    project: { label: 'Special project control', means: 'Special project control puts a few people in close contact with one large piece of work.' },
    batch: { label: 'Batch control', means: 'Batch control takes one mixture or lot through the plant as a whole, by its recipe.' },
  },
  ask: 'Which kind of production control fits best?',
  hints: ['One path, many orders, a lot by recipe, a single large work, a bottleneck, or lots that must not be mixed?'],
  items: [
    item('A shirt maker ties the pieces cut from one bale together, so that shades never mix.', 'block', 'batch', 'Work is kept apart in bundles that belong together.'),
    item('A printer of magazines keeps the folded sheets of each section apart until they are bound.', 'block', 'order', 'Sections must not be mixed up.'),
    item('In a weaving mill, each dye lot moves through the halls with its own mark.', 'block', 'load', 'The marked blocks stay separate from one another.'),
    item('An oil refinery watches how many barrels an hour go in and come out.', 'flow', 'batch', 'The path is built in. What is controlled is the rate.'),
    item('A maker of sheet glass runs one ribbon of glass day and night at a steady speed.', 'flow', 'load', 'Routing was done when the plant was laid out.'),
    item('In an ammonia plant, planners balance the supply of gas with the speed of the plant.', 'flow', 'batch', 'It is a continuous process with one path.'),
    item('All castings of a works wait for the same furnace, so its hours are planned first.', 'load', 'flow', 'One machine limits the whole works.'),
    item('Six kinds of bags are sewn quickly, but all of them need the only eyelet machine.', 'load', 'order', 'The machine that everything waits for is the one to plan.'),
    item('In a joinery, the wide sander decides how many doors leave the works in a week.', 'load', 'order', 'It is the bottleneck.'),
    item('A machine shop makes 12 shafts for one customer and 300 bushes for another, each to a drawing.', 'order', 'batch', 'Each order has its own quantity, route and date.'),
    item('A sign maker gets 30 orders a week, and no two are alike.', 'order', 'project', 'Work is planned from the individual orders.'),
    item('A tool room repairs dies for ten departments, each with a slip of its own.', 'order', 'load', 'Every slip is followed through the shop by itself.'),
    item('A hospital building is put up in two years.', 'project', 'order', 'It is one large work, done once, and closely followed by a team.'),
    item('A firm builds a bridge over a river.', 'project', 'load', 'Elaborate sets of forms for many orders would be of no use here.'),
    item('A theatre is rebuilt, and one engineer stays with the work from the first day to the last.', 'project', 'order', 'Close contact takes the place of papers.'),
    item('A sauce is cooked in kettles of 800 kg, by a recipe, one kettle after the other.', 'batch', 'flow', 'One lot is weighed out, cooked and recorded as a whole.'),
    item('An ice cream maker mixes a tank of mango, cleans it, and then mixes a tank of vanilla.', 'batch', 'flow', 'Lots follow one another, with cleaning in between.'),
    item('A bakery makes dough for 600 loaves at a time, and notes flour, time and heat for each lot.', 'batch', 'block', 'The lot moves and is recorded as one.'),
  ],
});

const KIND_FACTS: Fact[] = [
  fact('Order control is the usual kind in job shops.', 'Order control is the usual kind in oil refineries.', 'Where orders differ in quantity and route, each has to be planned.'),
  fact('Under flow control, routing is done once, when the plant is laid out.', 'Under flow control, routing is done for each order.', 'All work takes the same path, which is built into the plant.'),
  fact('Load control is found where one machine is the bottleneck.', 'Load control is found where no machine is ever full.', 'The hours of this machine decide the output of the whole.'),
  fact('Block control is found in textiles and in printing.', 'Block control is found mainly in the building of bridges.', 'Bundles and sections must be kept apart there.'),
  fact('Special project control does with few forms and much personal contact.', 'Special project control needs the largest set of printed forms.', 'A small team stays close to the one piece of work.'),
  fact('Batch control is common in making food.', 'Batch control is common in putting up office buildings.', 'Lots are made by recipe, one after the other.'),
  fact('A firm may use two kinds of control in two of its shops.', 'A firm must use the same kind of control in all its shops.', 'A dairy may pack milk in a flow and make sweets in batches.'),
  fact('Flow control watches how much work enters and leaves the plant in an hour.', 'Flow control watches the position of each customer’s order.', 'Within the plant, everything moves on by itself.'),
  fact('Volume and variety decide which kind of control fits.', 'The number of planners decides which kind of control fits.', 'One product in large numbers calls for something else than fifty small orders.'),
];
const trueKinds = factTemplate({ id: 'T10.true-kinds-of-control', conceptId: 'c5', difficulty: 'medium', about: 'kinds of production control', facts: KIND_FACTS, hints: ['What makes the work in a refinery, a tailor’s shop and on a bridge so different?'] });

// ---------------------------------------------------------------- c6: scheduling

type Principle = 'size' | 'even' | 'same' | 'first';
const principle = classifyTemplate<Principle>({
  id: 'T10.principle-of-scheduling',
  conceptId: 'c6',
  difficulty: 'medium',
  cats: {
    size: { label: 'Keep tasks small and about equal in size', means: 'Small and equal tasks fit into gaps and let orders overtake one another.' },
    even: { label: 'Load all work centres evenly', means: 'An even load avoids queues at one centre and idle hours at another.' },
    same: { label: 'Use work centres in the same order', means: 'The same order of centres, and like jobs together, save set-ups and confusion.' },
    first: { label: 'Settle the route before the times', means: 'Times can only be set for operations and machines that are known.' },
  },
  ask: 'Which rule of good scheduling does this follow?',
  hints: ['Look at what is changed: the size of the job, the load, the order of the centres, or the order of planning.'],
  items: [
    item('A printing job of 60 hours is cut into five parts, so that other orders can slip in between.', 'size', 'even', 'The long task is broken up into smaller ones.'),
    item('Lots of 2,000 and of 50 used to queue together. Now each large lot is split into lots of about 100.', 'size', 'same', 'The tasks become small and alike in size.'),
    item('One operation of 9 hours held up all others of 1 hour. It is divided into steps of about an hour.', 'size', 'even', 'Tasks of like size flow better.'),
    item('Gates for a whole month were one job at the welder. Now they are split into four jobs, and other orders can come in between.', 'size', 'even', 'The jobs are smaller, and other work need not wait so long.'),
    item('Lathe 1 has 70 hours of work, and lathe 2 has 30. The planner moves 20 hours over.', 'even', 'size', 'Both lathes now have 50 hours.'),
    item('Orders are released day by day, so that no week has twice the work of the next.', 'even', 'same', 'The load is spread evenly over time.'),
    item('The cheap machine was always full while the other stood idle. Now both get work.', 'even', 'size', 'Queues and idle time fall when the load is shared.'),
    item('Cutting has work for 12 days and sewing for 2. The planner first releases orders with little cutting.', 'even', 'first', 'The load of the two centres moves closer together.'),
    item('Five orders need a hole of 10 mm. They are drilled one after the other with one setting.', 'same', 'size', 'Jobs with the same set-up follow each other.'),
    item('Wherever possible, jobs go through saw, mill and drill in this order.', 'same', 'first', 'The centres are used in the same sequence.'),
    item('White paint is used before grey, and grey before black, week after week.', 'same', 'even', 'A steady order saves cleaning.'),
    item('Products are redesigned so that all of them pass the ovens after the presses, and none before.', 'same', 'even', 'One sequence for all makes the flow simple.'),
    item('No date is promised until it is known which machines the new valve has to pass.', 'first', 'same', 'Without operations and machines, times cannot be added up.'),
    item('The engineer first writes down operations and tools of the lamp. Then the planner sets the days.', 'first', 'size', 'The schedule is built on the route.'),
    item('A trainee has filled in dates, but does not know whether the part goes to the mill at all. The sheet comes back.', 'first', 'even', 'First the path, then the clock.'),
    item('For an order from abroad, the planner lists the operations and only then counts back from the sailing date.', 'first', 'same', 'The dates follow from the operations and their length.'),
  ],
});

const SCHEDULE_FACTS: Fact[] = [
  fact('Routing and scheduling depend on each other.', 'Routing and scheduling have nothing to do with each other.', 'Times need a route. And the best route is chosen with a look at times and load.'),
  fact('PERT and CPM are used for scheduling projects.', 'PERT and CPM are used for scheduling the flow of an oil refinery.', 'A project has many activities that depend on one another and are done once.'),
  fact('In a job shop, the route is fixed after the order has come in.', 'In a job shop, the route is fixed when the works is built.', 'Only then is it known what has to be made.'),
  fact('Splitting a long operation can help other orders to meet their dates.', 'Splitting a long operation always delays all other orders.', 'Short jobs no longer have to wait until the long one is over.'),
  fact('Jobs with the same setting are best done one after the other.', 'Jobs with the same setting are best spread over the week.', 'The machine is then set up only once.'),
  fact('An even load keeps both queues and idle time low.', 'An even load makes queues longer.', 'Where one machine is overloaded and another is idle, there is waiting at both.'),
  fact('In a shop with fewer workers than machines, the schedule follows the workers.', 'In a shop with fewer workers than machines, the schedule follows the machines.', 'What is scarce decides. Some machine will always be free there.'),
  fact('A schedule tries to balance short waiting, low stock and good use of machines.', 'A schedule can make waiting, stock and idle time vanish all at once.', 'These aims pull in different directions, so there is a trade-off.'),
];

// ---------------------------------------------------------------- c7: progress

const progressScenes = sceneTemplate({ id: 'T10.advice-on-late-orders', conceptId: 'c7', difficulty: 'complex', scenes: PROGRESS_SCENES, hints: ['Look for the cause first. Then ask what can still be changed.'] });
const Z_FACTS: Fact[] = [
  fact('The moving total of a Z chart covers the last twelve months.', 'The moving total of a Z chart covers the current month.', 'Each new month goes in, and the same month of last year goes out.'),
  fact('At the end of the year, the moving total equals the total of the year so far.', 'At the end of the year, the moving total is twice the total of the year so far.', 'Both lines then hold the same twelve months, and the picture looks like a Z.'),
  fact('A falling moving total means that the last month was below the same month of last year.', 'A falling moving total means that the last month was below the month before.', 'What goes in is compared with what leaves the total.'),
  fact('Follow-up looks for the reasons of a delay and helps to remove them.', 'Follow-up only files the reports of a delay.', 'Without action, the next report shows the same gap.'),
  fact('An order that is behind needs more units a day than were first planned.', 'An order that is behind needs the same units a day as were first planned.', 'The missing units have to be made as well, in the days that are left.'),
];

// ---------------------------------------------------------------- c8: operations research

type Or = 'formulate' | 'model' | 'solve' | 'test' | 'control' | 'use';
const orStep = classifyTemplate<Or>({
  id: 'T10.step-of-a-study',
  conceptId: 'c8',
  difficulty: 'medium',
  cats: {
    formulate: { label: 'Formulate the problem', means: 'Here the aim, the choices and the limits are found out and written down.' },
    model: { label: 'Build the model', means: 'Here aim and limits are put into symbols, equations or a network.' },
    solve: { label: 'Derive a solution', means: 'Here a method is used on the model to find the best values.' },
    test: { label: 'Validate the model', means: 'Here it is checked whether the model gives results that agree with reality.' },
    control: { label: 'Set controls on the solution', means: 'Here it is watched whether the data have changed so much that the solution no longer holds.' },
    use: { label: 'Implement the solution', means: 'Here the people on the spot are trained and the solution is put into practice.' },
  },
  ask: 'To which step of an operations research study does this belong?',
  conventions: ['The steps are: formulate, build the model, solve, validate, set controls, implement.'],
  hints: ['Is there a model yet? Is there a solution yet? Is it already in use?'],
  items: [
    item('The team asks the manager of a bakery what matters more: low cost or fresh bread at 6 a.m.', 'formulate', 'model', 'The aim is being found out.'),
    item('It is settled which decisions are free, and which limits of ovens and flour have to be kept.', 'formulate', 'model', 'Choices and limits are collected before anything is written in symbols.'),
    item('The team finds that the trouble is not the number of lorries but the late loading.', 'formulate', 'test', 'What the problem really is has to be clear first.'),
    item('The profit is written as 40x + 30y, and the hours as 2x + y ≤ 100.', 'model', 'solve', 'Aim and limit are turned into formulas.'),
    item('The jobs of a shutdown are drawn as a network of arrows.', 'model', 'formulate', 'A network is a model of the work.'),
    item('A table is set up with works as rows, shops as columns and the cost of each road in the cells.', 'model', 'solve', 'The problem gets the form of a transport table.'),
    item('With the simplex method, the best mix of three paints is found.', 'solve', 'model', 'A method is applied to a finished model.'),
    item('The team tries plan after plan by fixed rules until none is cheaper.', 'solve', 'test', 'Step by step, the rules lead to the best values.'),
    item('The best corner is read from the graph.', 'solve', 'use', 'The solution is taken from the model.'),
    item('The model is fed with last year’s figures, and its result is compared with what really happened.', 'test', 'solve', 'The model is checked against known facts.'),
    item('The planned waiting time is 4 minutes, and customers are timed to see whether it is near this.', 'test', 'control', 'If model and reality differ widely, the model must be mended.'),
    item('Before anyone relies on it, the team tests whether the model gives sensible answers for extreme cases.', 'test', 'use', 'Trust in a model has to be earned.'),
    item('It is agreed that the plan is worked out again if the price of milk moves by more than 5%.', 'control', 'test', 'Limits are set within which the solution holds.'),
    item('Each quarter, somebody looks up whether the costs in the solution are still right.', 'control', 'use', 'A solution goes out of date when its data do.'),
    item('Drivers are shown the new routes and told what to do when a road is closed.', 'use', 'control', 'The people who have to work with it are prepared.'),
    item('The new order quantities are used in all twelve stores from Monday.', 'use', 'solve', 'The solution is put into practice.'),
  ],
});

const OR_FACTS: Fact[] = [
  fact('Operations research gives managers advice based on figures. The decision stays with them.', 'Operations research takes the decision out of the hands of managers.', 'A model leaves things out. Somebody has to weigh what it does not contain.'),
  fact('Operations research works with teams from several subjects.', 'Operations research is a task for mathematicians only.', 'Engineers, accountants and people from the floor know what the model must contain.'),
  fact('An analytical method finds the answer directly with a formula or a graph.', 'An analytical method finds the answer by playing many days with random numbers.', 'The economic order quantity is an example. Playing with random numbers is simulation.'),
  fact('An iterative method improves a first solution step by step until it cannot be improved.', 'An iterative method stops at the first solution that is possible.', 'The simplex method and the transport method work like this.'),
  fact('Simulation helps where chance plays a part and no formula fits.', 'Simulation helps only where all figures are certain.', 'It imitates the process and watches what happens.'),
  fact('A model is a simplified picture of the real problem.', 'A model holds each detail of the real problem.', 'What does not matter for the decision is left out, or nobody could work with it.'),
  fact('A solution has to be worked out again when its data change much.', 'A solution stays the best one whatever happens to its data.', 'It was the best one for the prices, times and limits of its day.'),
  fact('Points that cannot be put into figures stay outside a model of operations research.', 'A model of operations research covers all points, even those that cannot be put into figures.', 'Trust, habits and good will have to be weighed by managers.'),
  fact('Queuing theory deals with waiting lines.', 'Queuing theory deals with the best place for a new works.', 'It weighs the cost of waiting against the cost of service.'),
  fact('Linear programming can find the best product mix under limits.', 'Linear programming can find the average waiting time in a queue.', 'It works with an aim and limits that are straight lines.'),
];
const trueOr = factTemplate({ id: 'T10.true-operations-research', conceptId: 'c8', difficulty: 'easy', about: 'operations research', facts: OR_FACTS, hints: ['It uses models to prepare a decision.'] });

const three = statementsTemplate({
  id: 'T10.three-statements-on-control',
  conceptId: 'c6',
  difficulty: 'complex',
  about: 'scheduling and follow-up',
  facts: [...SCHEDULE_FACTS, ...Z_FACTS],
  hints: ['Judge each statement by itself. What enters the total of twelve months, and what leaves it?'],
});
const tfScheduling = factTemplate({ id: 'T10.true-scheduling', conceptId: 'c6', difficulty: 'medium', about: 'scheduling', facts: SCHEDULE_FACTS, hints: ['What must be known before a time can be set? What is scarce?'] });

export const wordTemplates: Template[] = [
  ...[whoseTask, trueTasks, horizon, functions, paper, pairs, trueSystems, systemScenes, kind, trueKinds, principle, tfScheduling, progressScenes, orStep, trueOr, three].map((t) => twoMarks(t)),
  tfHorizons,
];
