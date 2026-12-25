/** T09 word templates: what shapes a process, five types of process, making to stock or to order, the focus of a plant, and automation. */
import type { Template } from '../api';
import { classifyTemplate, fact, factTemplate, item, matchTemplate, sceneTemplate, statementsTemplate, tfTemplate, type Fact } from '../C/costing.shared';
import { CHOICE_SCENES, FIT_SCENES } from './T09.scenes';
import { twoMarks } from './T11.shared';

// ---------------------------------------------------------------- c1: what shapes a process

type Shape = 'variety' | 'volume' | 'auto' | 'buy';
const shape = classifyTemplate<Shape>({
  id: 'T09.question-of-process-design',
  conceptId: 'c1',
  difficulty: 'easy',
  cats: {
    variety: { label: 'How different the goods are (variety)', means: 'Variety is about the number of kinds and how far each buyer’s wish is followed.' },
    volume: { label: 'How many are made (volume)', means: 'Volume is about quantities and the size of lots.' },
    auto: { label: 'People or machines (automation)', means: 'Automation is about how much of the work machines do by themselves.' },
    buy: { label: 'Inside or outside the firm (make or buy)', means: 'Make or buy is about which steps the firm does itself.' },
  },
  ask: 'Which question of process design is being answered?',
  hints: ['Kinds, numbers, people against machines, or inside against outside?'],
  items: [
    item('Every sofa may be ordered in 200 cloths.', 'variety', 'volume', 'It is about how many kinds are offered.'),
    item('Only one shape of brick is made, and no wish of a buyer is followed.', 'variety', 'volume', 'The goods are fully standard.'),
    item('Each wedding card is printed with names, colours and a text of its own.', 'variety', 'auto', 'Each order differs from the others.'),
    item('The bakery cuts its range from 30 kinds of bread to 8.', 'variety', 'volume', 'The number of kinds changes.'),
    item('The plant is laid out for 9,000 tyres a day.', 'volume', 'auto', 'A quantity is settled.'),
    item('Paint is made in lots of 2,000 litres.', 'volume', 'variety', 'The size of a lot is laid down.'),
    item('Instead of 40 lamps a week, 4,000 are now to leave the works.', 'volume', 'variety', 'The number of units grows.'),
    item('Sales expects orders for single pieces only, never for more than five.', 'volume', 'variety', 'The quantity of an order is described.'),
    item('Robots weld the frames, and one person watches six of them.', 'auto', 'buy', 'Machines do the work by themselves.'),
    item('The sweets are filled by hand, as wages are low and shapes are delicate.', 'auto', 'variety', 'People do the work, and there is a reason for it.'),
    item('Workers put the sheet in, and the press does the rest: half automatic.', 'auto', 'volume', 'The work is shared between person and machine.'),
    item('The firm weighs 30 packers against one packing machine.', 'auto', 'buy', 'People are compared with a machine.'),
    item('The cloth is dyed by another firm, as a dye house of its own would stand idle half the time.', 'buy', 'auto', 'A step is given to somebody else.'),
    item('Tyres are bought, while frame and saddle are made in the works.', 'buy', 'variety', 'It is settled which parts come from outside.'),
    item('The hospital has its linen washed by a laundry in the town.', 'buy', 'auto', 'A service is bought and not done by the hospital.'),
    item('After trouble with a supplier, the works makes its own boxes again.', 'buy', 'volume', 'A step comes back into the firm.'),
  ],
});

const PROCESS_FACTS: Fact[] = [
  fact('Volume and variety are the two main points that decide the type of process.', 'The age of the firm is the main point that decides the type of process.', 'Many like units call for something else than a few different ones.'),
  fact('Process design settles how a product is made.', 'Process design settles what price a product is sold for.', 'It chooses steps, machines, people and their order.'),
  fact('An automatic process usually has a high fixed cost and a low cost for each unit.', 'An automatic process usually has a low fixed cost and a high cost for each unit.', 'The machine has to be paid for, but it saves labour on each unit.'),
  fact('General machines can do many kinds of work.', 'General machines can make one product only.', 'They suit goods that differ. Special machines are made for one task.'),
  fact('Making and buying can be mixed within one product.', 'A firm must either make or buy all parts of a product.', 'A cycle maker may weld the frames and buy the tyres.'),
  fact('Product design and process design should be done together.', 'Process design should begin only after the first product has been sold.', 'What is drawn must be possible to make at a fair cost.'),
  fact('A process that suits a firm today may no longer suit it when volume has grown.', 'A process that suits a firm today will suit it at any volume.', 'With volume, special machines and a line begin to pay.'),
  fact('Services have processes that can be designed.', 'Only factories have processes that can be designed.', 'A bank loan, a blood test and a meal pass through steps like goods in a works.'),
  fact('More automation can improve quality as well as cost.', 'More automation can change the cost only.', 'Machines repeat a movement in the same way each time.'),
  fact('The skills of the people at hand influence the choice of a process.', 'The skills of the people at hand have no influence on the choice of a process.', 'A job shop cannot run without skilled people.'),
];
const trueDesign = factTemplate({ id: 'T09.true-process-design', conceptId: 'c1', difficulty: 'easy', about: 'process design', facts: PROCESS_FACTS, hints: ['Think of the number of units, the number of kinds, and what a machine costs when it stands still.'] });

// ---------------------------------------------------------------- c2: five types

type Type = 'job' | 'batch' | 'line' | 'flow' | 'project';
const TYPES = {
  job: { label: 'Job shop', means: 'A job shop makes few units of many kinds on general machines with skilled people.' },
  batch: { label: 'Batch process', means: 'A batch process makes lots of some kinds, one lot after the other.' },
  line: { label: 'Repetitive (assembly line)', means: 'A repetitive process passes many like units from station to station.' },
  flow: { label: 'Continuous process', means: 'A continuous process makes one uniform product around the clock.' },
  project: { label: 'Project', means: 'A project is one large task with many linked activities, done once.' },
} as const;
const HINT = 'How many units are alike? Can single units be told apart at all?';
const type = classifyTemplate<Type>({
  id: 'T09.type-of-process',
  conceptId: 'c2',
  difficulty: 'easy',
  cats: TYPES,
  ask: 'Which type of process is this?',
  hints: [HINT],
  items: [
    item('A blacksmith makes grills, gates and hooks as customers draw them.', 'job', 'batch', 'Each order is different and small.'),
    item('A shop repairs motors of all makes. Each takes its own path through the hall.', 'job', 'project', 'Many different small jobs, with general tools.'),
    item('A tool room makes single dies for other firms.', 'job', 'project', 'One-of-a-kind pieces come one after another, on the same general machines.'),
    item('In a dental laboratory, each crown is shaped for one patient.', 'job', 'batch', 'No piece is like another.'),
    item('A printer runs off 3,000 copies of one book and then 5,000 of the next.', 'batch', 'line', 'Lots of different books follow one another.'),
    item('Ice cream is made in tanks: first mango, then chocolate, with cleaning in between.', 'batch', 'flow', 'One lot after another, some kinds at middle volume.'),
    item('Paint of 25 shades is mixed in kettles of 1,000 litres.', 'batch', 'flow', 'A moderate number of kinds, each in a lot.'),
    item('A bakery bakes 400 buns, then 300 rolls, in the same oven.', 'batch', 'job', 'Repeated lots of a few kinds.'),
    item('Every 50 seconds, a car leaves the last of 180 stations.', 'line', 'flow', 'Like units pass one station after another.'),
    item('Washing machines move past 40 people, and each of them fits the same part all day.', 'line', 'batch', 'Repeated work on many like units.'),
    item('Phones are put together at stations in a fixed order, 9,000 of one model a day.', 'line', 'job', 'High volume of a standard product, in single units.'),
    item('In a canteen, trays pass five counters, where the same meal is put together 2,000 times.', 'line', 'batch', 'The same steps for each tray.'),
    item('A refinery turns crude oil into petrol day and night.', 'flow', 'batch', 'A uniform product flows without a stop.'),
    item('A plant makes cement around the clock, 340 days a year.', 'flow', 'line', 'There are no single units, only a stream.'),
    item('Sugar is boiled and dried without a break for the whole season.', 'flow', 'batch', 'One product, very high volume, and hardly any variety.'),
    item('Paper runs through the machine as an endless sheet.', 'flow', 'line', 'The product is a stream, and is cut only at the end.'),
    item('A dam is built over six years.', 'project', 'job', 'One large task with many linked activities.'),
    item('A firm develops a new vaccine with a team of 60 people.', 'project', 'batch', 'It is done once, takes long and needs many different steps.'),
    item('A ship is built in a dock, and it takes two years.', 'project', 'line', 'It is a single, very large product at a fixed place.'),
    item('A hotel of 200 rooms is built and handed over with its keys.', 'project', 'job', 'It ends when the hotel is handed over.'),
  ],
});

const demand = classifyTemplate<Type>({
  id: 'T09.process-for-a-demand',
  conceptId: 'c7',
  difficulty: 'medium',
  cats: TYPES,
  ask: 'Which type of process fits this demand best?',
  hints: ['Look at two figures: how many kinds, and how many units of each.'],
  items: [
    item('Some 900 orders a year, hardly two alike, with 1 to 10 pieces each.', 'job', 'batch', 'Very high variety with very low volume.'),
    item('Spare parts for old tractors, each made to a worn sample that the farmer brings.', 'job', 'batch', 'Single pieces that all differ.'),
    item('Ladies’ blouses, each cut to the measures of one buyer.', 'job', 'line', 'Each piece is different.'),
    item('Signs for shops: 25 a week, each with a size and text of its own.', 'job', 'project', 'Many small and different orders.'),
    item('Eighteen kinds of biscuits, each sold in some tonnes a month.', 'batch', 'flow', 'Moderate variety and moderate volume, in lots.'),
    item('Six kinds of school notebooks, about 20,000 of each a month, on the same machines.', 'batch', 'line', 'Some kinds share the machines, lot by lot.'),
    item('Forty medicines, each made two or three times a year in a kettle of 500 kg.', 'batch', 'flow', 'Each medicine is made in lots, with cleaning in between.'),
    item('Twelve patterns of floor tiles, each ordered in some thousands of square metres.', 'batch', 'job', 'Repeated lots of a limited number of kinds.'),
    item('One model of scooter in four colours, 1,200 a day.', 'line', 'flow', 'Large numbers of a nearly standard product in single units.'),
    item('Two models of ceiling fan, 3 lakh of each a year.', 'line', 'batch', 'High volume and little variety.'),
    item('A standard lunch of five items, packed 30,000 times each morning.', 'line', 'flow', 'The same steps are repeated for each box.'),
    item('One type of school desk, 700 a day for a contract of three years.', 'line', 'job', 'Steady high volume of one product.'),
    item('One grade of fertiliser, 1,500 tonnes a day.', 'flow', 'line', 'A single uniform product in very large volume.'),
    item('Drinking water for a city of 20 lakh people.', 'flow', 'batch', 'One product, day and night.'),
    item('Flour of one quality for bread makers all over the country, 24 hours a day.', 'flow', 'batch', 'No variety and a constant stream.'),
    item('One metro station under a river, to be opened in four years.', 'project', 'job', 'A single task of great size.'),
    item('One new computer system for the railways, with 300 linked activities.', 'project', 'batch', 'Done once, with many activities that depend on one another.'),
    item('One stadium with 60,000 seats for the games in 2031.', 'project', 'flow', 'One large product at a fixed place and to a date.'),
  ],
});

const TYPE_FACTS: Fact[] = [
  fact('A job shop needs skilled people and flexible machines.', 'A job shop needs little skill and special machines.', 'The work changes from order to order.'),
  fact('A continuous process usually runs around the clock.', 'A continuous process usually stops each evening.', 'Stops are costly, and the high fixed cost is spread over more output.'),
  fact('Batches are used for a moderate number of kinds in moderate volume.', 'Batches are used for one single product in the highest volume.', 'Between two lots, the machines are changed over.'),
  fact('On an assembly line, there is little work in process.', 'On an assembly line, there is more work in process than in a job shop.', 'Units pass from station to station without waiting in piles.'),
  fact('Unit cost at high volume is lower on a line than in a job shop.', 'Unit cost at high volume is lower in a job shop than on a line.', 'Special equipment and repeated work bring it down.'),
  fact('A project has a beginning and an end.', 'A project has no planned end.', 'It is over when its aim is reached, for example when a bridge is opened.'),
  fact('Flexibility falls from the job shop towards the continuous process.', 'Flexibility rises from the job shop towards the continuous process.', 'Equipment becomes more and more special.'),
  fact('Developing a new product is a project.', 'Developing a new product is a continuous process.', 'It is done once, with many activities that depend on each other.'),
  fact('A continuous process needs much capital.', 'A continuous process needs hardly any capital.', 'Plants for steel, paper or petrol cost very large sums before the first unit is made.'),
];
const trueTypes = factTemplate({ id: 'T09.true-types-of-process', conceptId: 'c2', difficulty: 'medium', about: 'types of process', facts: TYPE_FACTS, hints: ['Line them up: job shop, batch, line, continuous. What rises, and what falls?'] });

const features = matchTemplate({
  id: 'T09.types-and-examples',
  conceptId: 'c2',
  difficulty: 'easy',
  intro: 'Match each kind of work with what marks it.',
  heads: ['Kind of work', 'Mark'],
  hints: ['Ask what lies ready before the order comes, or how the goods pass through the works.'],
  pairs: [
    ['Continuous process', 'One product flows day and night, without single units'],
    ['Assembly line', 'Many like units pass fixed stations one after another'],
    ['Batch process', 'Lots of several kinds follow one another on the same equipment'],
    ['Job shop', 'Many small orders, each on a path of its own'],
    ['Project', 'One large task, done once, with a start and an end'],
    ['Make to stock', 'Goods are finished before anybody orders them'],
    ['Assemble to order', 'Ready parts are joined once the order has come'],
    ['Make to order', 'The design is ready, and making begins with the order'],
    ['Engineer to order', 'Even the design begins with the order'],
  ],
});

// ---------------------------------------------------------------- c3: to stock or to order

type Point = 'stock' | 'assemble' | 'make' | 'engineer';
const point = classifyTemplate<Point>({
  id: 'T09.to-stock-or-to-order',
  conceptId: 'c3',
  difficulty: 'easy',
  cats: {
    stock: { label: 'Make to stock', means: 'Goods made to stock are finished before any buyer orders them.' },
    assemble: { label: 'Assemble to order', means: 'With assembly to order, parts are ready, and are put together when an order comes.' },
    make: { label: 'Make to order', means: 'With making to order, a known design is made only after the order has come.' },
    engineer: { label: 'Engineer to order', means: 'With engineering to order, even the design begins only with the order.' },
  },
  ask: 'Which way of meeting demand is this?',
  hints: ['How much is ready when the order comes: the goods, the parts, the design, or nothing?'],
  items: [
    item('Toothbrushes are made by forecast and lie in shops before anyone asks for them.', 'stock', 'assemble', 'The finished goods wait for the buyer.'),
    item('A firm fills its stores with fans from January on, and sells them in summer.', 'stock', 'make', 'The fans are finished long before they are sold.'),
    item('Shirts in five sizes hang in the shop, ready to be taken along.', 'stock', 'make', 'The buyer takes finished goods.'),
    item('Bulbs leave the line for the store, whatever orders are in hand.', 'stock', 'assemble', 'A forecast starts the work, and not an order.'),
    item('Computers are put together within a day from ready parts, as the buyer has chosen.', 'assemble', 'make', 'Parts are in stock. Only the assembly waits for the order.'),
    item('A pizza shop has dough, sauce and toppings ready, and bakes what is ordered.', 'assemble', 'stock', 'Prepared parts are combined after the order.'),
    item('Kitchens are combined from ready cupboards and doors after the customer has signed.', 'assemble', 'engineer', 'Standard blocks are put together to order.'),
    item('Scooters wait without seat and colour panels. These are fitted when the dealer orders.', 'assemble', 'stock', 'The last step waits for the order.'),
    item('A tailor cuts the cloth for a known cut of suit after measuring the customer.', 'make', 'engineer', 'The cut is known. The making begins with the order.'),
    item('Doors of a catalogue model are sawn and planed only when a builder orders them.', 'make', 'assemble', 'The design exists, but no part is made in advance.'),
    item('A bakery bakes its well-known wedding cake for each booking.', 'make', 'stock', 'The recipe is known, and the work starts with the booking.'),
    item('Steel tanks of a proven design are welded after the contract. Nothing is kept in stock.', 'make', 'engineer', 'No new design is needed, but all the making is still to be done.'),
    item('For a dairy, engineers draw a cooling plant that has never been built before.', 'engineer', 'make', 'The design itself begins with the order.'),
    item('A bridge is planned and built for one valley.', 'engineer', 'make', 'Each bridge is drawn for its own place.'),
    item('A firm develops a machine that packs a fruit of odd shape, for one customer.', 'engineer', 'assemble', 'Nothing is ready, not even the drawing.'),
    item('An architect plans a school after talks with its teachers, and then it is built.', 'engineer', 'make', 'The design follows the wishes of one customer.'),
  ],
});

const ORDER_FACTS: Fact[] = [
  fact('Making to stock gives the shortest wait for the buyer.', 'Making to stock gives the longest wait for the buyer.', 'The goods are finished when the buyer comes.'),
  fact('Engineering to order gives the longest wait for the buyer.', 'Engineering to order gives the shortest wait for the buyer.', 'Design, parts and assembly all follow the order.'),
  fact('Making to stock carries the risk that goods stay unsold.', 'Making to order carries a greater risk of unsold goods than making to stock.', 'A forecast may be wrong. With an order, the buyer is known.'),
  fact('Assembly to order keeps parts in stock and not finished goods.', 'Assembly to order keeps every finished variant in stock.', 'A few parts can make up many variants.'),
  fact('Making to stock suits standard goods with steady sales.', 'Making to stock suits goods that are designed for one buyer.', 'What is made for one buyer cannot be sold to the next.'),
  fact('Assembly to order combines choice for the buyer with a short wait.', 'Assembly to order gives the buyer no choice.', 'The buyer chooses, and only the last steps are still to be done.'),
  fact('A forecast is needed for making to stock.', 'A forecast is needed only for engineering to order.', 'Somebody has to decide how many to make before the orders come.'),
  fact('One firm may make some goods to stock and others to order.', 'One firm must treat all its goods in the same way.', 'A joiner may stock standard shelves and build cupboards to order.'),
];
const tfOrder = tfTemplate({ id: 'T09.tf-stock-or-order', conceptId: 'c3', difficulty: 'medium', facts: ORDER_FACTS, hints: ['What is ready on the day of the order?'] });

// ---------------------------------------------------------------- c4: focus

type Focus = 'process' | 'product' | 'repeat' | 'fixed';
const focus = classifyTemplate<Focus>({
  id: 'T09.focus-of-a-plant',
  conceptId: 'c4',
  difficulty: 'medium',
  cats: {
    process: { label: 'Process focus', means: 'With a process focus, machines of one kind stand together, and goods find their own way.' },
    product: { label: 'Product focus', means: 'With a product focus, the plant is built around one product in large volume.' },
    repeat: { label: 'Repetitive focus', means: 'With a repetitive focus, ready modules are combined on an assembly line.' },
    fixed: { label: 'Fixed position', means: 'In a fixed position, the product stays, and people and machines come to it.' },
  },
  ask: 'How is this plant organised?',
  hints: ['Around kinds of work, around one product, around modules on a line, or around a product that cannot move?'],
  items: [
    item('All lathes stand in hall 1, all mills in hall 2, and each order goes where it must.', 'process', 'repeat', 'Machines are grouped by the kind of work.'),
    item('A hospital has separate departments for X-ray, blood and surgery, and patients take different ways.', 'process', 'product', 'The departments are built around kinds of work.'),
    item('A joinery groups its saws, planes and presses, and makes 300 different things a year.', 'process', 'repeat', 'High variety calls for groups of like machines.'),
    item('A garage has a bay for tyres, one for engines and one for paint. Each car visits those it needs.', 'process', 'fixed', 'Cars move between departments, each on its own path.'),
    item('A glass works makes window glass and nothing else, in a stream from oven to cutter.', 'product', 'repeat', 'The whole plant serves one product.'),
    item('A paper mill is laid out for one kind of paper, 700 tonnes a day.', 'product', 'process', 'High volume and hardly any variety.'),
    item('A plant for salt has one line of tanks and driers, and runs day and night.', 'product', 'repeat', 'It is built around a single product.'),
    item('Bulbs of one type are made on machines that can do nothing else.', 'product', 'process', 'Special equipment for one standard product.'),
    item('Scooters are assembled from three engines, two frames and five sets of panels on one line.', 'repeat', 'product', 'Modules are combined into many variants.'),
    item('Washing machines get one of four drums and one of six fronts as they move along.', 'repeat', 'product', 'Ready blocks are joined on a line.'),
    item('Burgers are put together from ready patties, buns and sauces, in the same few steps.', 'repeat', 'process', 'Modules, a line, and a limited choice.'),
    item('A maker of fridges buys doors, motors and shelves ready made, and joins them at 60 stations.', 'repeat', 'process', 'It is an assembly of modules.'),
    item('An aircraft stands in the hall for months, while teams come and go with their tools.', 'fixed', 'repeat', 'It is too large to be moved from station to station.'),
    item('A temple is repaired where it stands. Scaffolds, stone and masons are brought there.', 'fixed', 'process', 'The object cannot be moved.'),
    item('A ship lies in the dock, and welders, pipes and cranes gather round it.', 'fixed', 'product', 'All resources come to the product.'),
    item('A wind turbine is put up on a hill, piece by piece.', 'fixed', 'repeat', 'The work takes place at the site.'),
  ],
});

const FOCUS_FACTS: Fact[] = [
  fact('A process focus allows many different products.', 'A process focus allows one product only.', 'Machines are grouped by kind, and each order takes the path it needs.'),
  fact('A product focus has a high fixed cost and a low cost for each unit.', 'A product focus has a low fixed cost and a high cost for each unit.', 'The special plant is costly, but works very cheaply at high volume.'),
  fact('A repetitive focus works with modules.', 'A repetitive focus works without any ready parts.', 'A few modules give many variants on one line.'),
  fact('With a process focus, goods in process wait longer than with a product focus.', 'With a product focus, goods in process wait longer than with a process focus.', 'Orders queue before the departments. In a stream, they move on at once.'),
  fact('Use of the equipment is usually higher with a product focus.', 'Use of the equipment is usually higher with a process focus.', 'A plant for one product runs steadily. General machines wait for jobs.'),
  fact('Ships are usually built in a fixed position.', 'Ships are usually built on a moving line.', 'What is too large to move stays where it is.'),
  fact('A cell brings the machines for a family of like parts together.', 'A cell brings all machines of one kind together.', 'Grouping all machines of one kind gives a process layout. A cell joins different machines for one family.'),
  fact('The product-volume and layout-flow matrix looks at products, volume, layout and flow together.', 'The product-volume and layout-flow matrix looks at prices, wages, taxes and profit.', 'It shows which layout and flow suit which mix of products and volume.'),
];
const trueFocus = factTemplate({ id: 'T09.true-focus', conceptId: 'c4', difficulty: 'medium', about: 'the focus and layout of plants', facts: FOCUS_FACTS, hints: ['Compare a hospital, a paper mill, a scooter works and a dockyard.'] });

// ---------------------------------------------------------------- c6, c7: choosing and fitting

const COST_FACTS: Fact[] = [
  fact('At the volume of equal cost, two processes have the same total cost.', 'At the volume of equal cost, two processes have the same fixed cost.', 'One has more fixed cost, the other more cost for each unit. The sums meet.'),
  fact('Below the volume of equal cost, the process with the lower fixed cost is cheaper.', 'Below the volume of equal cost, the process with the higher fixed cost is cheaper.', 'There are too few units over which the higher fixed cost could be spread.'),
  fact('A cost that is the same for both processes can be left out of the comparison.', 'A cost that is the same for both processes decides the comparison.', 'It does not change the difference between them.'),
  fact('The volume of equal cost says nothing about whether the product makes a profit.', 'The volume of equal cost is the volume at which the product begins to make a profit.', 'It compares two costs. Profit also needs the price.'),
  fact('Buying a part is like a process without fixed cost of its own.', 'Buying a part is like a process with the highest fixed cost.', 'The firm pays for each part and has no machine to pay for.'),
  fact('The larger the saving on each unit, the fewer units an automatic process needs to pay.', 'The larger the saving on each unit, the more units an automatic process needs to pay.', 'The extra fixed cost is divided by the saving.'),
  fact('Quality and flexibility may outweigh a small difference in cost.', 'Cost is the only point in the choice of a process.', 'A cheaper process that cannot follow the market may be dearer in the end.'),
];
const trueChoice = factTemplate({ id: 'T09.true-choice-by-cost', conceptId: 'c6', difficulty: 'medium', about: 'the choice between processes', facts: COST_FACTS, hints: ['Draw two rising lines that cross. What differs on the left and on the right?'] });

const fitScenes = sceneTemplate({ id: 'T09.advice-on-the-fit', conceptId: 'c7', difficulty: 'complex', scenes: FIT_SCENES, hints: ['How many units are alike, and what is the process made for?'] });
const choiceScenes = sceneTemplate({ id: 'T09.advice-on-a-choice', conceptId: 'c6', difficulty: 'complex', scenes: CHOICE_SCENES, hints: ['Which costs differ, at which volume, and what does the table not show?'] });
const three = statementsTemplate({
  id: 'T09.three-statements-on-processes',
  conceptId: 'c7',
  difficulty: 'complex',
  about: 'processes and their choice',
  facts: [...TYPE_FACTS.slice(0, 8), ...COST_FACTS.slice(0, 6), ...FOCUS_FACTS.slice(0, 5)],
  hints: ['Judge each statement by itself. Think of two lines that cross.'],
});

export const wordTemplates: Template[] = [
  ...[shape, trueDesign, type, trueTypes, features, point, focus, trueFocus, trueChoice, choiceScenes, demand, fitScenes, three].map((t) => twoMarks(t)),
  tfOrder,
];
