/** T01 sorting templates: functions of a business, parts of the system, goods and services, aims, areas of work, features and trends. */
import type { Template } from '../api';
import { classifyTemplate, item, pickTemplate } from '../C/costing.shared';

type Function3 = 'ops' | 'mkt' | 'fin' | 'staff';
const functions = classifyTemplate<Function3>({
  id: 'T01.which-function',
  conceptId: 'c1',
  difficulty: 'easy',
  cats: {
    ops: { label: 'Operations', means: 'Operations makes the goods or carries out the service.' },
    mkt: { label: 'Marketing', means: 'Marketing finds out what customers want and wins their orders.' },
    fin: { label: 'Finance', means: 'Finance raises money and watches over its use.' },
    staff: { label: 'Personnel', means: 'Personnel finds, trains and pays the people of the firm.' },
  },
  ask: 'To which function of the business does this work belong?',
  hints: ['Is it about making and delivering, about customers and orders, about money, or about the people who work there?'],
  items: [
    item('Deciding in which order five jobs go through a paint shop', 'ops', 'staff', 'The order of jobs is part of running the works.'),
    item('Planning how many nurses are on duty in each ward tonight', 'ops', 'staff', 'Fitting staff to the demand of each hour is part of carrying out the service.'),
    item('Keeping the looms of a mill oiled and in repair', 'ops', 'fin', 'Machines that run are the basis of output.'),
    item('Choosing the route of a delivery van', 'ops', 'mkt', 'Bringing the goods to the customer is a part of the service.'),
    item('Finding out which colours young buyers like', 'mkt', 'ops', 'This looks at the wishes of customers, before anything is made.'),
    item('Planning an advertisement for a new shampoo', 'mkt', 'fin', 'Its aim is to win customers.'),
    item('Calling on shops to take orders for the festive season', 'mkt', 'ops', 'Orders come first. Making and delivering follow.'),
    item('Asking a bank for a loan for a new boiler', 'fin', 'ops', 'The boiler serves the works, but raising the money is a task of finance.'),
    item('Deciding how much of the profit is paid out to the owners', 'fin', 'mkt', 'The use of profit is a question of money.'),
    item('Watching whether customers pay their bills in time', 'fin', 'mkt', 'The sale is made already. Now the money has to come in.'),
    item('Drawing up a pay scale for the whole firm', 'staff', 'fin', 'Pay is a matter of the people who work in the firm.'),
    item('Advertising a vacant post for an electrician', 'staff', 'mkt', 'The advertisement looks for a worker, and not for customers.'),
    item('Settling a dispute about leave between a clerk and the office', 'staff', 'ops', 'Leave is a matter between the firm and its people.'),
  ],
});

type Part = 'input' | 'change' | 'output' | 'control';
const system = classifyTemplate<Part>({
  id: 'T01.which-part-of-the-system',
  conceptId: 'c2',
  difficulty: 'easy',
  cats: {
    input: { label: 'Input', means: 'Inputs go into the system: material, people, money, machines, information.' },
    change: { label: 'Conversion', means: 'Conversion turns inputs into something that is worth more to the customer.' },
    output: { label: 'Output', means: 'Outputs are the goods and services that leave the system.' },
    control: { label: 'Feedback and control', means: 'Feedback compares results with the plan, so that something can be put right.' },
  },
  ask: 'Which part of an operating system is this?',
  hints: ['Does it go in, does it happen inside, does it come out, or does it look at the result and correct?'],
  items: [
    item('Milk that arrives at a dairy in the morning', 'input', 'output', 'The dairy has not done anything to it yet.'),
    item('The skill of the tailors in a workshop', 'input', 'change', 'Skill is brought in. The sewing itself is the conversion.'),
    item('Patients who enter a clinic', 'input', 'output', 'In services, people themselves may be what is worked on.'),
    item('The weather forecast that an airline buys each morning', 'input', 'control', 'It is information from outside that is used for the work.'),
    item('Baking dough at 220 degrees', 'change', 'output', 'Dough becomes bread in this step.'),
    item('Carrying passengers from Kochi to Pune', 'change', 'output', 'Here, the change is one of place.'),
    item('Teaching a class of thirty children', 'change', 'input', 'Here, the change happens in what the children know.'),
    item('Storing wine for three years until it is ripe', 'change', 'input', 'Time in the cellar makes the wine worth more.'),
    item('A repaired scooter that is handed back to its owner', 'output', 'change', 'The work is over, and the result leaves the workshop.'),
    item('Bread that leaves the bakery for the shops', 'output', 'input', 'For the bakery it is the end of the work. For the shops it is an input.'),
    item('A student who has passed the last examination of a college', 'output', 'control', 'The student leaves the system with new knowledge.'),
    item('Weighing each tenth packet and adjusting the filling machine', 'control', 'change', 'The result is measured, and the machine is put right.'),
    item('Reading the complaints of guests and changing the check-in', 'control', 'input', 'What guests say about the result leads to a correction.'),
    item('Comparing the units made this week with the plan', 'control', 'output', 'The comparison shows whether something has to be done.'),
  ],
});

const goodsServices = pickTemplate<'good' | 'service'>({
  id: 'T01.goods-or-services',
  conceptId: 'c3',
  difficulty: 'easy',
  cats: {
    good: { label: 'typical of goods', means: 'It is typical of goods.' },
    service: { label: 'typical of services', means: 'It is typical of services.' },
  },
  asks: {
    good: 'Which of these is typical of **making goods**, rather than of a service?',
    service: 'Which of these is typical of a **service**, rather than of making goods?',
  },
  hints: ['Think of a maker of steel pots and of a barber.'],
  items: [
    item('Output can be made in quiet months and stored', 'good', 'service', 'A steel pot can wait in a store. A haircut cannot.'),
    item('The buyer seldom sees where and how the work is done', 'good', 'service', 'Most pots are sold far from the works.'),
    item('Quality can be measured before the product reaches the buyer', 'good', 'service', 'Size and strength can be checked at the end of the line.'),
    item('Making and using take place at different times', 'good', 'service', 'A pot is made in June and used for twenty years.'),
    item('One large works can serve the whole country', 'good', 'service', 'Goods can travel to the customer.'),
    item('Pieces from the same line are hard to tell apart', 'good', 'service', 'Machines repeat the same work with little change.'),
    item('The customer takes part in the work', 'service', 'good', 'The barber needs the head of the customer.'),
    item('Capacity that is not used today is lost for good', 'service', 'good', 'An empty chair this morning cannot be sold tomorrow.'),
    item('Making and using happen at the same moment', 'service', 'good', 'The haircut is made while the customer receives it.'),
    item('The outlets must be near the customers', 'service', 'good', 'Few people travel far for a haircut.'),
    item('Much depends on the person who does the work', 'service', 'good', 'Work done by hand, face to face, varies from one person to another.'),
    item('The result cannot be touched or owned', 'service', 'good', 'What is bought is a treatment, and not a thing.'),
    item('Waiting times are a large part of the impression that is left', 'service', 'good', 'The customer is there and waits in person.'),
  ],
});

type Four = 'make' | 'supply' | 'move' | 'serve';
const fourFunctions = classifyTemplate<Four>({
  id: 'T01.which-of-four-operations',
  conceptId: 'c6',
  difficulty: 'easy',
  cats: {
    make: { label: 'Manufacture', means: 'In manufacture, something physical is made that has another form than its inputs.' },
    supply: { label: 'Supply', means: 'In supply, goods change their owner, but not their form.' },
    move: { label: 'Transport', means: 'In transport, somebody or something is moved to another place.' },
    serve: { label: 'Service', means: 'In service, somebody or something is treated or looked after.' },
  },
  ask: 'Operations can be sorted by what they mainly do. What is the main function here?',
  hints: ['What is different afterwards: the form of a thing, its owner, its place, or the state of a customer?'],
  items: [
    item('A works that turns sheet steel into cupboards', 'make', 'supply', 'The form of the steel has changed.'),
    item('A mill that grinds wheat into flour', 'make', 'serve', 'Flour is another thing than wheat.'),
    item('A builder who puts up a bridge', 'make', 'serve', 'Something physical is there that was not there before.'),
    item('A wholesaler who sells rice in sacks to shops', 'supply', 'move', 'The rice stays as it is. It gets a new owner.'),
    item('A petrol station', 'supply', 'serve', 'The petrol goes from one owner to another.'),
    item('A shop that sells school books', 'supply', 'make', 'The books are not changed. They are kept ready for buyers.'),
    item('An ambulance that brings patients to a clinic', 'move', 'serve', 'The main result is another place. Treatment comes later.'),
    item('A courier who brings parcels from Surat to Delhi', 'move', 'supply', 'The parcels do not belong to the courier at any time.'),
    item('A pipeline that carries gas over 900 km', 'move', 'supply', 'The gas is at another place afterwards.'),
    item('A metro line in a large city', 'move', 'serve', 'Passengers are at another place afterwards.'),
    item('A dentist', 'serve', 'make', 'The patient is treated. A filling is only a means.'),
    item('A laundry', 'serve', 'make', 'The shirts are looked after and go back to the same owner.'),
    item('A repair shop for telephones', 'serve', 'make', 'A thing that belongs to the customer is put right.'),
    item('A home for old people', 'serve', 'move', 'People are looked after.'),
  ],
});

type Area = 'place' | 'design' | 'plan' | 'care';
const areas = classifyTemplate<Area>({
  id: 'T01.which-area-of-operations',
  conceptId: 'c5',
  difficulty: 'easy',
  cats: {
    place: { label: 'Location and layout', means: 'This area settles where the works stands and how it is arranged inside.' },
    design: { label: 'Design of product and process', means: 'This area settles what is made and by which method.' },
    plan: { label: 'Production planning and control', means: 'This area settles how much is made, when and on which machine.' },
    care: { label: 'Quality and maintenance', means: 'This area keeps products free of faults and machines fit to run.' },
  },
  ask: 'To which area of operations management does this question belong?',
  hints: ['Is it about where, about what and how, about how much and when, or about staying free of faults?'],
  items: [
    item('Should the new works stand near the port or near the mines?', 'place', 'design', 'This is a question of site.'),
    item('Should the lathes stand in one hall, or along the way of the product?', 'place', 'plan', 'This is a question of layout.'),
    item('How wide must the gangways be for the fork-lift trucks?', 'place', 'care', 'Ways for material belong to the layout.'),
    item('Should the lid be screwed or pressed on?', 'design', 'plan', 'This is settled when the product is drawn.'),
    item('Is it better to cast this part or to print it in layers?', 'design', 'care', 'This is a choice between two processes.'),
    item('How many different handles should the range of doors have?', 'design', 'plan', 'The range of products is settled in their design.'),
    item('Which order goes on the press first on Monday?', 'plan', 'design', 'This is a question of sequence.'),
    item('How many coolers are to be made in March?', 'plan', 'design', 'This is a question of quantity and time.'),
    item('Is job 312 still on time, and what if it is not?', 'plan', 'care', 'Following up jobs is the control part of planning and control.'),
    item('How many pieces out of a lot have to be tested?', 'care', 'plan', 'Testing is a tool of quality.'),
    item('Why do three cups in a hundred have cracks?', 'care', 'design', 'The causes of faults are traced in quality work.'),
    item('Should bearings be changed every six months, or when they fail?', 'care', 'plan', 'This is a question of maintenance.'),
    item('How often must the boiler be looked at?', 'care', 'place', 'Regular checks belong to maintenance.'),
  ],
});

type Modern = 'edge' | 'serve' | 'clean' | 'small';
const features = classifyTemplate<Modern>({
  id: 'T01.which-modern-feature',
  conceptId: 'c7',
  difficulty: 'easy',
  cats: {
    edge: { label: 'Operations as a competitive advantage', means: 'Here, the way of working itself is what wins customers from rivals.' },
    serve: { label: 'Services go with the goods', means: 'Here, buyers get help and care around the product, and not only the product.' },
    clean: { label: 'Clean and pleasant works', means: 'Here, smoke, dirt and danger make way for tidy halls and care for people.' },
    small: { label: 'Small has become beautiful', means: 'Here, small plants and small batches stand up to large ones.' },
  },
  ask: 'Which feature of modern operations does this show?',
  hints: ['Is it about beating rivals, about help for the buyer, about the place of work, or about size?'],
  items: [
    item('A maker of spectacles delivers in two days, while its rivals take two weeks. This is why shops choose it.', 'edge', 'serve', 'Speed in the works brings the orders.'),
    item('A car maker wins buyers because its cars leave the line with hardly a fault.', 'edge', 'clean', 'What happens in the works decides about sales.'),
    item('The board asks the works manager to help to draw up the strategy, as low cost is the main weapon of the firm.', 'edge', 'small', 'The works is seen as a source of success, and not only as a cost.'),
    item('A maker of lifts watches each lift from afar and sends a fitter before it stops.', 'serve', 'edge', 'The buyer gets care for the lift, and not only the lift.'),
    item('A seller of pumps trains farmers and keeps spare parts for ten years.', 'serve', 'edge', 'Help after the sale is a part of what is bought.'),
    item('A maker of air conditioners sells “22 degrees all year” for a monthly fee, with repairs included.', 'serve', 'small', 'The machine is only a part of the offer.'),
    item('A steel works filters its gases, has planted 4,000 trees, and its halls are as bright as an office.', 'clean', 'edge', 'The dark works with a smoking chimney is a thing of the past here.'),
    item('Robots do the hot and heavy work at the furnace, and people watch from a cool room.', 'clean', 'small', 'Dangerous work is taken away from people.'),
    item('A tannery cleans its water, so that the village downstream can use the river again.', 'clean', 'serve', 'The works no longer harms the place around it.'),
    item('With cheap computers and flexible machines, a workshop of 20 people makes parts as cheaply as a giant.', 'small', 'edge', 'Size is no longer needed for low cost.'),
    item('A large firm splits its works into six units of 80 people, each with its own product.', 'small', 'clean', 'Small units are easier to steer.'),
    item('A mill for steel from scrap, near the town that needs it, makes money with a fiftieth of the usual output.', 'small', 'edge', 'A small plant near its customers can live well.'),
    item('A printer now earns money with runs of 50 copies, which used to be a loss.', 'small', 'serve', 'Quick set-ups make small batches pay.'),
  ],
});

type TrendA = 'tqm' | 'lean' | 'agile' | 'redo';
const trendsA = classifyTemplate<TrendA>({
  id: 'T01.which-trend-of-method',
  conceptId: 'c8',
  difficulty: 'easy',
  cats: {
    tqm: { label: 'Total quality management', means: 'Everybody in the firm works for quality, all the time, with the customer in view.' },
    lean: { label: 'Lean production', means: 'Whatever adds no value is cut out: stock, waiting, moves, faults.' },
    agile: { label: 'Agility', means: 'The firm can switch quickly to other products, numbers and wishes.' },
    redo: { label: 'Re-engineering', means: 'A process is thought through from a blank sheet, for a jump and not for a step.' },
  },
  ask: 'Which modern approach does this describe best?',
  hints: ['Look for the main idea: quality through everybody, no waste, quick change, or a fresh start.'],
  items: [
    item('Cleaners, clerks and engineers meet each week to ask what annoyed customers and how to stop it.', 'tqm', 'lean', 'Everybody takes part in work for quality.'),
    item('The aim is that no fault is passed on. Each worker treats the next one in the line as a customer.', 'tqm', 'agile', 'Quality is the task of each person, and not of an inspector at the end.'),
    item('Quality is improved in small steps year after year, led by the top management.', 'tqm', 'redo', 'Steady steps by all, led from the top, are its mark.'),
    item('A team walks through the hall and marks each spot where parts lie and wait. Half of this stock is gone after a month.', 'lean', 'tqm', 'Waiting stock is seen as waste.'),
    item('Parts arrive two hours before they are needed, and nothing is made without an order.', 'lean', 'agile', 'Work just in time keeps stock low.'),
    item('Each step is asked: would the customer pay for it? If not, it goes.', 'lean', 'redo', 'Only steps that add value are to stay.'),
    item('A garment maker brings a new design into the shops in twelve days and drops it as quickly.', 'agile', 'lean', 'Quick change with the market is the point.'),
    item('Workers can run five machines each, and a line changes from fans to heaters over night.', 'agile', 'tqm', 'Broad skills and quick changes make the firm flexible.'),
    item('When masks were suddenly needed, a maker of bags delivered them within a week.', 'agile', 'redo', 'The firm answered a surprise at once.'),
    item('An insurer throws out its old way with claims. Eleven desks become one, and the time falls from three weeks to a day.', 'redo', 'lean', 'The process is built anew, with a jump in results.'),
    item('The team is told: forget how we do it now. How would we do it if we started today?', 'redo', 'tqm', 'The blank sheet is its mark.'),
    item('Orders used to pass through seven departments. Now one team handles each from start to end, with new software and new jobs.', 'redo', 'agile', 'Work is arranged around the process, and not around departments.'),
  ],
});

type Want = 'spec' | 'cost' | 'time' | 'use';
const wants = classifyTemplate<Want>({
  id: 'T01.which-aim',
  conceptId: 'c4',
  difficulty: 'medium',
  cats: {
    spec: { label: 'Customer service: the right thing', means: 'This aspect is about what the customer gets, as it was asked for.' },
    cost: { label: 'Customer service: the right cost', means: 'This aspect is about what the customer has to pay.' },
    time: { label: 'Customer service: the right time', means: 'This aspect is about how long the customer waits, and how long the job lasts.' },
    use: { label: 'Good use of resources', means: 'This aim is about people, machines, material and space of the firm.' },
  },
  ask: 'Which aim of operations management is at stake **first of all**?',
  hints: ['Who notices it: the customer, or the firm itself? If the customer: is it the thing, the price or the wait?'],
  items: [
    item('A shirt was ordered with long sleeves, and one with short sleeves arrives.', 'spec', 'time', 'The customer does not get what was asked for.'),
    item('Tiles have to be flat to within half a millimetre. One box in ten is not.', 'spec', 'use', 'The goods miss what was agreed.'),
    item('A coach was booked with air-conditioning, and one without it turns up in time.', 'spec', 'time', 'The journey is made, but not in the way that was agreed.'),
    item('Guests praise the food but choose another place, as a meal is ₹ 200 cheaper there.', 'cost', 'spec', 'The price drives them away.'),
    item('A dealer can deliver at once, but the freight makes the machine too dear for the farmer.', 'cost', 'time', 'What the farmer has to pay in all is what counts here.'),
    item('Patients say that the treatment is good, but they cannot afford it.', 'cost', 'use', 'The cost to the patient is the problem.'),
    item('A sofa is promised for the wedding and comes a week later.', 'time', 'spec', 'The right thing comes at the wrong moment.'),
    item('Callers hang up after eleven minutes in the queue.', 'time', 'cost', 'The wait until the service begins is a part of it.'),
    item('A flight takes nine hours with two stops, where others need three.', 'time', 'spec', 'The duration of the journey matters as well as its start.'),
    item('Two of five ovens stand cold on most days.', 'use', 'cost', 'Capacity is paid for and not used.'),
    item('A fifth of the leather ends up in the bin after cutting.', 'use', 'spec', 'Material is lost inside the firm.'),
    item('Fitters walk four kilometres a day to fetch their tools.', 'use', 'time', 'Paid hours go by without work on the product.'),
    item('Half of the store holds goods that nobody has asked for in two years.', 'use', 'time', 'Space and money are tied up for nothing.'),
  ],
});

const serveOrUse = pickTemplate<'serve' | 'use' | 'both'>({
  id: 'T01.which-aim-gains',
  conceptId: 'c4',
  difficulty: 'medium',
  cats: {
    serve: { label: 'a gain for customers, at the price of idle resources', means: 'Customers gain, while resources stand idle more often.' },
    use: { label: 'a gain in the use of resources, at the price of service', means: 'Resources are used better, while customers get less.' },
    both: { label: 'a gain for both aims', means: 'Customers and the use of resources both gain.' },
  },
  asks: {
    serve: 'Which step serves customers better, but leaves resources **idle more often**?',
    use: 'Which step uses resources better, but gives customers a **poorer service**?',
    both: 'Which step helps customers **and** the use of resources at the same time?',
  },
  hints: ['Look at each step twice: once as a customer, and once as the owner of the machines.'],
  items: [
    item('A bank opens two more counters for the few busy hours of the day', 'serve', 'use', 'Queues get shorter, but the counters are empty for the rest of the day.'),
    item('A power company keeps a second turbine ready in case the first one fails', 'serve', 'both', 'Supply gets safer, and the second turbine stands still nearly all the time.'),
    item('A shop keeps each size and colour in stock, also those that are seldom asked for', 'serve', 'use', 'Buyers find what they want, and much of the stock does not move.'),
    item('A taxi firm buys more cabs, so that each caller is picked up within five minutes', 'serve', 'both', 'The wait gets shorter, and more cabs stand waiting.'),
    item('A clinic books three patients for the same minute, so that the doctor is never without work', 'use', 'serve', 'The doctor is always busy, and patients wait.'),
    item('A baker offers only three kinds of bread, so that the oven runs without a pause', 'use', 'both', 'The oven is used well, and buyers have less choice.'),
    item('A coach leaves only when the last seat is sold', 'use', 'serve', 'No seat is empty, and nobody knows when the journey starts.'),
    item('A works takes on orders only in lots of 1,000, to save changes of tools', 'use', 'both', 'Machines run longer, and buyers of small lots go away empty-handed.'),
    item('Tools are changed in ten minutes instead of three hours', 'both', 'use', 'Machines make goods for longer, and orders are ready sooner.'),
    item('A fault in the drawing is put right, so that no part has to be made twice', 'both', 'serve', 'No hours are wasted, and buyers get sound goods in time.'),
    item('Guests can book a table on the telephone, also for the quiet hours at a lower price', 'both', 'serve', 'Guests wait less, and tables are filled when they used to be empty.'),
    item('Machines are looked after on Sundays, and breakdowns in the week fall by half', 'both', 'use', 'Fewer hours are lost, and fewer orders are late.'),
  ],
});

type TrendB = 'green' | 'chain' | 'world' | 'people';
const trendsB = classifyTemplate<TrendB>({
  id: 'T01.which-trend-around-the-works',
  conceptId: 'c8',
  difficulty: 'medium',
  cats: {
    green: { label: 'Care for the environment', means: 'Waste, energy and harm to nature are kept low, from design to disposal.' },
    chain: { label: 'Supply chain management', means: 'All firms from raw material to the last buyer are planned as one chain.' },
    world: { label: 'Global markets', means: 'Rivals, buyers and sites all over the world set the measure.' },
    people: { label: 'Involvement of workers', means: 'People on the spot get more say, more skills and more responsibility.' },
  },
  ask: 'Which trend in operations management does this show **most clearly**?',
  hints: ['Is it about nature, about other firms in the chain, about the world market, or about the people in the works?'],
  items: [
    item('A maker of washing machines plans from the start how each part can be used again after fifteen years.', 'green', 'chain', 'Disposal is thought of in the design already.'),
    item('Heat from the kiln now warms the drying room, and less coal is burnt.', 'green', 'people', 'Less energy means less smoke.'),
    item('Paper takes the place of plastic film, although the machines had to be rebuilt.', 'green', 'world', 'The aim is less waste that stays for centuries.'),
    item('A shop sends its sales of each day to its maker of soap, who sends them on to the maker of the oil.', 'chain', 'people', 'Three firms work from the same figures.'),
    item('A maker of buses and its 60 suppliers draw up one plan, so that no link holds more stock than needed.', 'chain', 'world', 'The chain is steered as a whole.'),
    item('The buyer visits not only the supplier, but also the supplier of the supplier.', 'chain', 'green', 'The view goes along the chain, beyond the next link.'),
    item('A maker of tools in Rajkot loses an order to a firm in Vietnam and compares its cost with the best in the world.', 'world', 'chain', 'The next rival may be in another continent.'),
    item('A bus maker builds engines in Chennai, seats in Mexico and bodies in Hungary, and sells the buses on five continents.', 'world', 'chain', 'Each step is done where it can be done best.'),
    item('A maker of fans changes its motors, because voltage and safety rules differ in the 40 countries that it now sells to.', 'world', 'green', 'Selling all over the world sets new demands on the product.'),
    item('A crew plans its own shifts, checks its own work and may stop the line.', 'people', 'chain', 'Decisions move to those who do the work.'),
    item('Two thirds of all improvements last year came from the shop floor and were carried out by those who had the ideas.', 'people', 'green', 'The firm uses the heads of its people, and not only their hands.'),
    item('Three levels of supervisors are gone. Teams agree on their targets with the works manager.', 'people', 'world', 'Fewer levels and more responsibility go together.'),
  ],
});

const horizon = pickTemplate<'long' | 'middle' | 'day'>({
  id: 'T01.long-middle-or-daily',
  conceptId: 'c5',
  difficulty: 'medium',
  cats: {
    long: { label: 'a long-term decision', means: 'It binds the firm for years.' },
    middle: { label: 'a decision for the coming months', means: 'It is made for some months, within given buildings and machines.' },
    day: { label: 'a decision of the day', means: 'It is made for hours or days, within given plans.' },
  },
  asks: {
    long: 'Which of these decisions binds the firm for **many years**?',
    middle: 'Which of these decisions is typically made for the **coming months**, within the given plant?',
    day: 'Which of these decisions is made from **day to day**?',
  },
  hints: ['How hard is it to go back on the decision, and how soon does it have to be made again?'],
  items: [
    item('Building a second works in another state', 'long', 'middle', 'A building cannot be moved when demand changes.'),
    item('Giving up bottles of glass for good and buying a line for cartons', 'long', 'middle', 'The new line settles the process for years.'),
    item('Making gearboxes in the own works from now on, instead of buying them', 'long', 'day', 'Machines, people and knowledge have to be built up for it.'),
    item('Setting up the whole hall as a flow line', 'long', 'day', 'Moving heavy machines is dear and seldom done.'),
    item('Settling how much overtime is worked from October to December', 'middle', 'day', 'The plan of staff and hours is made for the season.'),
    item('Agreeing with a subcontractor on 500 units a month until the summer', 'middle', 'long', 'This meets the peak of a season within the given plant.'),
    item('Building up stock of raincoats before the rains', 'middle', 'long', 'This evens out the season.'),
    item('Taking on forty helpers for the sugar season', 'middle', 'day', 'The number of staff is fitted to some months of demand.'),
    item('Moving a fitter from line 2 to line 4, as somebody is ill', 'day', 'middle', 'Tomorrow it may be different again.'),
    item('Putting an urgent job in front of the queue', 'day', 'middle', 'The sequence is settled for hours.'),
    item('Sending a van out again for a parcel that was forgotten', 'day', 'long', 'It puts right a slip of the same day.'),
    item('Choosing the machine on which order 85 runs this afternoon', 'day', 'middle', 'Loading of machines is a matter of hours.'),
  ],
});

export const sortingTemplates = [functions, system, goodsServices, fourFunctions, areas, features, trendsA, wants, serveOrUse, trendsB, horizon] as Template[];
