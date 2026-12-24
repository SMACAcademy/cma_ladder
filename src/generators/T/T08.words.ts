/** T08 word templates: what design decides, from wish to drawing, marks of a good design, fewer parts and kinds, the life cycle, and design thinking. */
import type { Template } from '../api';
import { classifyTemplate, fact, factTemplate, item, matchTemplate, sceneTemplate, statementsTemplate, tfTemplate, type Fact } from '../C/costing.shared';
import { DESIGN_SCENES, LIFE_SCENES, THINKING_SCENES } from './T08.scenes';
import { twoMarks } from './T11.shared';

// ---------------------------------------------------------------- c1: what design decides

const DESIGN_FACTS: Fact[] = [
  fact('Most of the cost of a product is fixed once its design is final.', 'Most of the cost of a product is fixed only when it is packed.', 'Material, parts and processes follow from the drawing.'),
  fact('Product design turns the wishes of customers into features and measures.', 'Product design begins after production has started.', 'The works can only make what has been laid down.'),
  fact('A short time from design to market is one aim of product design.', 'A long time from design to market is one aim of product design.', 'Who comes late misses the first buyers and the best prices.'),
  fact('A good design keeps form, function and cost in balance.', 'A good design has as many functions as possible, whatever they cost.', 'Functions that nobody wants add cost and make the product harder to use.'),
  fact('The design of a product influences which processes and layout are needed.', 'The design of a product has no influence on processes and layout.', 'A cast part needs a foundry, a pressed part needs a press.'),
  fact('A product design can win orders for a firm.', 'A product design matters to engineers only.', 'Between two products of equal price, buyers choose the one that suits them better.'),
  fact('Product design supplies the figures for quality goals.', 'Product design is finished before anyone thinks of quality.', 'What is to be checked later, such as sizes and strength, is laid down in the design.'),
  fact('People from production should take part in product design.', 'People from production should see the design only when it is final.', 'They know what the machines can do, and notice early what cannot be made.'),
  fact('A new design may take sales away from older products of the same firm.', 'A new design can never affect the older products of the firm.', 'Buyers of the old model may change over. This has to be weighed before the launch.'),
  fact('Product design also covers how the product is packed and presented.', 'Product design ends with the product itself, without its pack.', 'The pack protects, informs and attracts.'),
  fact('Designers have to think of use, repair and disposal of the product too.', 'Designers have to think of the day of sale only.', 'Customers and the environment live with the product for its whole life.'),
];
const trueDesign = factTemplate({ id: 'T08.true-product-design', conceptId: 'c1', difficulty: 'easy', about: 'product design', facts: DESIGN_FACTS, hints: ['What can still be changed at low cost before the tools are made, and what afterwards?'] });

type Factor = 'need' | 'cost' | 'make' | 'time';
const whichAim = classifyTemplate<Factor>({
  id: 'T08.aim-of-a-design-choice',
  conceptId: 'c1',
  difficulty: 'medium',
  cats: {
    need: { label: 'Value for the customer', means: 'This aim asks what the product does for its user.' },
    cost: { label: 'Low cost of the product', means: 'This aim asks how the same function can be had for less money.' },
    make: { label: 'Easy to make with the plant at hand', means: 'This aim asks whether machines and people can make it well.' },
    time: { label: 'Short time to the market', means: 'This aim asks how soon the product can be sold.' },
  },
  ask: 'Which aim of product design does this serve above all?',
  hints: ['Who gains first: the user, the purse, the works, or the calendar?'],
  items: [
    item('The handle of a water can is made wider, so that it can be carried with gloves on.', 'need', 'make', 'It becomes more useful to the person who carries it.'),
    item('A hearing aid gets larger buttons for old fingers.', 'need', 'cost', 'It suits the hands of those who use it.'),
    item('A tiffin box gets a second seal, as users had complained of leaking curry.', 'need', 'time', 'A complaint of the users is met.'),
    item('A cycle for deliveries gets a stronger rack, because riders carry 40 kg.', 'need', 'make', 'The design follows what the riders really do.'),
    item('A brass cap is replaced by one of steel that does the same job for half the price.', 'cost', 'need', 'The function stays, and the cost falls.'),
    item('The thickness of a bucket is cut where it is stronger than it has to be.', 'cost', 'make', 'Material that nobody needs is saved.'),
    item('Two small covers are replaced by one that costs less than the pair.', 'cost', 'need', 'The same protection is had for less money.'),
    item('A gold-coloured layer that no buyer notices is left out.', 'cost', 'need', 'Money is no longer spent on something without value.'),
    item('A bend is made less sharp, because the press of the firm would tear the sheet.', 'make', 'need', 'The shape is fitted to the machine that has to make it.'),
    item('A part gets a mark that shows the fitters which side is up.', 'make', 'cost', 'Mistakes in assembly become less likely.'),
    item('All holes of a panel get the same size, so that it stays on one machine.', 'make', 'need', 'The part suits the plant and its way of working.'),
    item('A curve is given up, since the works has no mould for it and can bend straight edges well.', 'make', 'time', 'The design uses what the works does well.'),
    item('Engineers, buyers and the works develop the lamp side by side instead of one after the other.', 'time', 'cost', 'Steps that overlap save months.'),
    item('The new model takes over the tested motor of the old one, so that it can be shown at the fair in March.', 'time', 'cost', 'What is tested already need not be developed.'),
    item('A first model is printed overnight instead of being carved in four weeks.', 'time', 'cost', 'The days until the launch become fewer.'),
    item('The team is freed from all other work until the launch in October.', 'time', 'need', 'It is done to reach the date.'),
  ],
});

// ---------------------------------------------------------------- c2: from wish to drawing

type Stage = 'idea' | 'screen' | 'design' | 'proto' | 'launch';
const stage = classifyTemplate<Stage>({
  id: 'T08.stage-of-development',
  conceptId: 'c2',
  difficulty: 'medium',
  cats: {
    idea: { label: 'Finding ideas and needs', means: 'At this stage wishes, problems and ideas are collected.' },
    screen: { label: 'Screening the ideas', means: 'At this stage ideas are weighed, and only the promising ones go on.' },
    design: { label: 'Drawing up the specification', means: 'At this stage measures, materials and tolerances are fixed.' },
    proto: { label: 'Building and testing prototypes', means: 'At this stage first models are made and tried out.' },
    launch: { label: 'Launching the product', means: 'At this stage production starts and the product goes on sale.' },
  },
  ask: 'To which stage in the development of a new product does this belong?',
  conventions: ['The stages are: ideas, screening, specification, prototypes and tests, launch.'],
  hints: ['Is there a list of ideas, a choice, a drawing, a model, or a product on sale?'],
  items: [
    item('Service staff write down what customers complain about.', 'idea', 'screen', 'Complaints are a source of ideas. Nothing is chosen yet.'),
    item('A team watches how people carry shopping on a scooter.', 'idea', 'proto', 'Needs are found by watching. There is no model yet.'),
    item('Comments on social media are read to find wishes that nobody has told the firm.', 'idea', 'launch', 'Hidden needs are looked for.'),
    item('Of 60 ideas, 52 are dropped, as they do not suit the firm or its market.', 'screen', 'idea', 'Ideas are weighed, and most of them end here.'),
    item('For five ideas, sales, cost and risk are estimated roughly, and two are kept.', 'screen', 'design', 'A choice is made before much money is spent.'),
    item('The board asks of each idea: can we make it, will it sell, does it fit us?', 'screen', 'launch', 'These questions sort the ideas.'),
    item('“Light to carry” becomes: weight 1.4 kg at most.', 'design', 'idea', 'A wish turns into a figure that can be checked.'),
    item('Engineers fix sizes, materials and allowed deviations in the drawing.', 'design', 'proto', 'The specification is drawn up.'),
    item('A list says which grade of steel, which screws and which paint the product gets.', 'design', 'launch', 'Materials and parts are laid down.'),
    item('Twenty families cook with a first model for a month and report.', 'proto', 'launch', 'The model is tried out. It is not on sale yet.'),
    item('A model breaks after 6,000 openings of its lid, and the hinge is changed.', 'proto', 'design', 'A test shows a weakness, which is then put right.'),
    item('Wind and rain are blown at the first umbrella in a chamber.', 'proto', 'screen', 'It is tested under hard conditions.'),
    item('The first 5,000 units are sent to dealers, and advertising begins.', 'launch', 'proto', 'The product is on the market.'),
    item('The line starts to run, and repair shops get spare parts and training.', 'launch', 'design', 'All is made ready for sales and service.'),
    item('In the first week of sales, a team watches returns day by day.', 'launch', 'proto', 'Real buyers now use the product.'),
  ],
});

const wishes = matchTemplate({
  id: 'T08.wishes-and-requirements',
  conceptId: 'c2',
  difficulty: 'medium',
  intro: 'Match each wish of a customer with the technical requirement that answers it.',
  heads: ['Wish', 'Requirement'],
  hints: ['Which figure would you measure to see whether the wish is met?'],
  pairs: [
    ['“It should be easy to carry.”', 'Weight of 2 kg at most'],
    ['“It must not wake the baby.”', 'Noise of 45 decibels at most'],
    ['“My bill for power is too high.”', 'Power of 30 watts at most'],
    ['“It should last for years.”', 'No fault in 10,000 hours of use'],
    ['“I want to use it at once.”', 'Ready within 20 seconds of switching on'],
    ['“Repairs take too long.”', 'Motor replaced in 10 minutes with one tool'],
    ['“It should survive a fall.”', 'No crack after a drop from 1.2 m'],
    ['“I use it in the rain.”', 'No water inside after an hour of spray'],
    ['“It must fit under my bed.”', 'Height of 18 cm at most'],
  ],
});

// ---------------------------------------------------------------- c3: a good design

type Mark = 'use' | 'reliable' | 'durable' | 'looks' | 'service' | 'safe';
const mark = classifyTemplate<Mark>({
  id: 'T08.mark-of-a-good-design',
  conceptId: 'c3',
  difficulty: 'easy',
  cats: {
    use: { label: 'User-friendliness', means: 'A user-friendly product is easy to understand and to handle.' },
    reliable: { label: 'Reliability', means: 'A reliable product works each time it is needed.' },
    durable: { label: 'Durability', means: 'A durable product lasts for a long time in use.' },
    looks: { label: 'Aesthetics', means: 'Aesthetics is about look, feel and sound.' },
    service: { label: 'Easy maintenance', means: 'A product that is easy to maintain can be cleaned and repaired quickly.' },
    safe: { label: 'Safety', means: 'A safe product does no harm, even if it is used wrongly.' },
  },
  ask: 'Which mark of a good design is this about?',
  hints: ['Handling, working each time, long life, looks, repair, or freedom from harm?'],
  items: [
    item('A first-time user sets the washing machine without reading anything.', 'use', 'looks', 'It explains itself.'),
    item('The buttons of a remote control can be told apart in the dark.', 'use', 'safe', 'It is easy to handle.'),
    item('The bottle opens with one hand, even for people with weak fingers.', 'use', 'safe', 'Handling takes little effort.'),
    item('The pump of a hospital starts at every one of 5,000 trials.', 'reliable', 'durable', 'It works whenever it is needed.'),
    item('In a year, only 2 of 1,000 alarm clocks failed to ring on a single morning.', 'reliable', 'durable', 'Failures are very rare.'),
    item('A scooter starts on the first kick in summer and in winter.', 'reliable', 'use', 'One can count on it.'),
    item('A school bag still looks and works well after six years of daily use.', 'durable', 'reliable', 'It has a long life.'),
    item('The hinges of a gate stand 25 years of rain.', 'durable', 'safe', 'The material lasts.'),
    item('The soles of a boot are worn down only after 3,000 km.', 'durable', 'service', 'It lasts for a long time.'),
    item('Visitors want to touch the lamp because of its soft curve.', 'looks', 'use', 'The eye and the hand are pleased.'),
    item('The colours of a kettle match those of the kitchens in which it will stand.', 'looks', 'use', 'It is about its appearance.'),
    item('The door of a car closes with a deep, quiet sound that buyers like.', 'looks', 'reliable', 'Sound is a part of how a product feels.'),
    item('The filter of an air cooler can be taken out and washed in two minutes.', 'service', 'use', 'Care takes little time.'),
    item('Each spare part of the mixer is numbered and can be changed with one screwdriver.', 'service', 'reliable', 'Repairs are quick.'),
    item('A panel at the back opens, so that the belt can be reached at once.', 'service', 'safe', 'What wears out is easy to reach.'),
    item('The iron switches itself off if it lies still for a minute.', 'safe', 'use', 'It prevents a fire even if somebody forgets it.'),
    item('The blades of the mixer turn only when the lid is closed.', 'safe', 'service', 'Nobody can reach into moving blades.'),
    item('The paint of a toy holds nothing that would harm a child who licks it.', 'safe', 'durable', 'It does no harm.'),
  ],
});
const designScenes = sceneTemplate({ id: 'T08.advice-on-a-design', conceptId: 'c3', difficulty: 'complex', scenes: DESIGN_SCENES, hints: ['Think of the whole life of the product, and of those who make it, use it and repair it.'] });

// ---------------------------------------------------------------- c4: fewer parts, fewer kinds

type Lever = 'simple' | 'standard' | 'module' | 'value';
const lever = classifyTemplate<Lever>({
  id: 'T08.lever-of-the-designer',
  conceptId: 'c4',
  difficulty: 'medium',
  cats: {
    simple: { label: 'Simplification', means: 'To simplify is to do with fewer parts, fewer steps or fewer kinds.' },
    standard: { label: 'Standardisation', means: 'To standardise is to agree on one size or part for many uses.' },
    module: { label: 'Modular design', means: 'Modular design builds many products from a few ready blocks.' },
    value: { label: 'Value analysis', means: 'Value analysis asks what each part does, and whether the same function can be had for less.' },
  },
  ask: 'Which tool of the designer is at work here?',
  hints: ['Is something left out, made the same for all, built from blocks, or weighed against its function?'],
  items: [
    item('A chair is redesigned from 17 parts to 9.', 'simple', 'standard', 'The number of parts falls.'),
    item('Six of 20 soap kinds that hardly sell are dropped.', 'simple', 'standard', 'The range becomes smaller. This is also called variety reduction.'),
    item('Hinge and lid are moulded as one piece, so that they need not be joined.', 'simple', 'module', 'A part and a step of the work disappear.'),
    item('A toaster loses three of its five switches.', 'simple', 'value', 'The product itself becomes simpler.'),
    item('All lamps of the firm now take the same bulb holder.', 'standard', 'module', 'One part serves all products.'),
    item('Each new product has to take its bolts from the size chart of the firm.', 'standard', 'simple', 'One agreed set of sizes holds for everything.'),
    item('The plug follows the size that is laid down for the whole country.', 'standard', 'module', 'It fits every socket, as all makers keep to one size.'),
    item('Paper is bought in one format for all departments.', 'standard', 'value', 'One agreed size replaces many.'),
    item('A kitchen is put together from nine cupboards in any order that the buyer likes.', 'module', 'standard', 'Few blocks give many kitchens.'),
    item('A computer maker offers 200 models from 15 building blocks.', 'module', 'simple', 'The blocks are combined in many ways.'),
    item('Base, motor and head of the fan are ready made. The buyer’s choice decides which are joined.', 'module', 'value', 'Variety comes only at the last step.'),
    item('The same cooking plate, oven and drawer are combined into seven stoves.', 'module', 'standard', 'Different products come from the same few blocks.'),
    item('A team asks: “What does this copper ring do?” It guides a cable, and a plastic ring can do that for a tenth.', 'value', 'standard', 'The function is met at a lower cost.'),
    item('For each part of a lock, cost and use are set side by side. Then the dear parts with little use are looked at.', 'value', 'simple', 'Function is weighed against cost.'),
    item('Buyers and engineers look for a cheaper way to keep the tea hot for four hours.', 'value', 'simple', 'The function is fixed, and a cheaper way to it is looked for.'),
    item('The name plate costs ₹ 14 and only shows a name. A printed one for ₹ 1 does the same.', 'value', 'standard', 'What it does can be had for less.'),
  ],
});

const VARIETY_FACTS: Fact[] = [
  fact('Fewer kinds of parts lower the stock that a firm has to hold.', 'Fewer kinds of parts raise the stock that a firm has to hold.', 'Each kind needs its own safety stock.'),
  fact('Standard parts can be bought in larger lots at lower prices.', 'Standard parts are always dearer than special ones.', 'One part for many products means larger quantities.'),
  fact('Modular design allows many products with few parts.', 'Modular design allows only one product.', 'The same blocks can be combined in many ways.'),
  fact('Value analysis starts from the function of a part.', 'Value analysis starts from the weight of a part.', 'It asks what the part does, and then for the cheapest good way to do it.'),
  fact('Too much standardisation can make products alike and dull.', 'Standardisation can never go too far.', 'Customers may want differences that they can see. So hidden parts are made alike first.'),
  fact('A cheaper part that fails sooner is no success of value analysis.', 'A cheaper part is a success of value analysis even if it fails sooner.', 'The function has to be met as well as before.'),
  fact('Simplification lowers the number of set-ups and mistakes.', 'Simplification raises the number of set-ups and mistakes.', 'What is not there need not be set up and cannot be mixed up.'),
  fact('Value analysis is a way to reduce cost.', 'Value analysis is a way to measure the time of a job.', 'Unneeded cost is found and removed. Times are found by work measurement.'),
];
const tfVariety = tfTemplate({ id: 'T08.tf-simplification', conceptId: 'c4', difficulty: 'medium', facts: VARIETY_FACTS, hints: ['What happens to stock, set-ups and prices when kinds become fewer?'] });

// ---------------------------------------------------------------- c5, c6: the life cycle

type Phase = 'intro' | 'growth' | 'mature' | 'decline';
const PHASES = {
  intro: { label: 'Introduction', means: 'In the introduction, few people know the product, sales are small and spending on it is high.' },
  growth: { label: 'Growth', means: 'In growth, sales climb quickly and rivals appear.' },
  mature: { label: 'Maturity', means: 'In maturity, sales are at their height and hardly grow, as the market is full.' },
  decline: { label: 'Decline', means: 'In decline, sales fall year after year, as the need has gone or is met by something else.' },
} as const;
const phase = classifyTemplate<Phase>({
  id: 'T08.stage-of-life',
  conceptId: 'c5',
  difficulty: 'easy',
  cats: PHASES,
  ask: 'In which stage of its life cycle is this product?',
  hints: ['Are sales small, climbing, level or falling?'],
  items: [
    item('A folding electric cycle came out in spring. A few hundred have been sold, mostly to curious people.', 'intro', 'growth', 'It is new and sells in small numbers.'),
    item('Hardly anyone knows the new cooking gel yet. Sales do not cover the cost of the launch.', 'intro', 'decline', 'Low sales at the beginning, with high spending.'),
    item('The first smart mirror of a firm is shown at fairs. Each sale takes an hour of explaining.', 'intro', 'growth', 'The market has to get to know it.'),
    item('For a new vaccine box, one hospital after another is won as a first customer.', 'intro', 'growth', 'The product looks for its first users.'),
    item('Orders for solar lamps have risen by 60% a year, and four new makers have appeared.', 'growth', 'mature', 'Sales climb quickly and attract rivals.'),
    item('The app had 1 lakh users last year and has 5 lakh now.', 'growth', 'intro', 'Demand is multiplying.'),
    item('The firm adds a second shift each half-year to keep up with orders for air fryers.', 'growth', 'mature', 'Demand runs ahead of output.'),
    item('More and more people talk of the snack, and dealers ask for it by themselves.', 'growth', 'intro', 'Sales now pull themselves up.'),
    item('Almost every home has a pressure cooker. Sales have been level for years.', 'mature', 'decline', 'The market is full, and sales hold.'),
    item('Ten makers of detergent fight for shelves with offers. The total sold hardly changes.', 'mature', 'growth', 'It is a saturated market with strong rivalry.'),
    item('Toothpaste sells as much as last year. Growth is only possible at a rival’s expense.', 'mature', 'growth', 'The total market does not grow any more.'),
    item('Sales of the fan are at their highest ever, and have risen by 1% in two years.', 'mature', 'growth', 'The curve has flattened at the top.'),
    item('Fewer typewriters are sold each year, as people write on computers.', 'decline', 'mature', 'Something else meets the need.'),
    item('Rivals have left the market for video tapes, and the last two makers think of doing so.', 'decline', 'mature', 'Demand is dying out.'),
    item('Sales of the wall telephone have fallen by a fifth in each of the last five years.', 'decline', 'mature', 'A lasting fall, not a season.'),
    item('Only a few old customers still order the coal iron, fewer of them each year.', 'decline', 'intro', 'Small sales at the end of a life, not at its start.'),
  ],
});

const LIFE_FACTS: Fact[] = [
  fact('Sales are highest in maturity.', 'Sales are highest in the introduction.', 'By then, nearly everybody who wants the product knows it and buys it.'),
  fact('A market is saturated when nearly all possible buyers have the product.', 'A market is saturated when no one knows the product.', 'Sales are then mostly replacements. This belongs to maturity.'),
  fact('In a list of five stages, saturation comes between maturity and decline.', 'In a list of five stages, saturation comes between introduction and growth.', 'Nearly everybody has the product by then, and sales are about to fall.'),
  fact('High-tech products often pass through their life cycle faster than everyday goods.', 'Everyday goods pass through their life cycle faster than high-tech products.', 'A better model soon replaces the last one. Soap can stay in maturity for decades.'),
  fact('The introduction often brings losses.', 'The introduction brings the highest profits.', 'Low sales meet high spending on launch and learning.'),
  fact('A new use or a new variant can stretch the life of a product.', 'A firm can do nothing to stretch the life of a product.', 'It can win new groups of buyers or start a new curve.'),
  fact('Rivals usually enter in the growth stage.', 'Rivals usually enter in the decline stage.', 'Quick growth shows that money can be made.'),
  fact('A fall in sales during the rainy months is not a sign of decline by itself.', 'A fall in sales during the rainy months is a sure sign of decline.', 'It may be a season. A decline shows over years.'),
  fact('The life cycle describes the typical path of sales, and products can depart from it.', 'The life cycle fixes how many years each stage of a product will last.', 'Some products fail at once, and others stay mature for half a century.'),
  fact('A firm is safer with products in different stages.', 'A firm is safer with all products in the same stage.', 'The mature ones pay for the new ones, which will replace them one day.'),
  fact('Learning lowers the cost of a unit as more units are made.', 'Learning raises the cost of a unit as more units are made.', 'This effect is still small in the introduction and grows with volume.'),
];
const trueLife = factTemplate({ id: 'T08.true-life-cycle', conceptId: 'c5', difficulty: 'medium', about: 'the life cycle of products', facts: LIFE_FACTS, hints: ['Draw the curve in your mind: low, climbing, flat, falling.'] });

const action = classifyTemplate<Phase>({
  id: 'T08.what-fits-the-stage',
  conceptId: 'c6',
  difficulty: 'medium',
  cats: PHASES,
  ask: 'For which stage of the life cycle is this action most typical?',
  hints: ['Does it make the product known, keep up with demand, defend a place, or prepare the end?'],
  items: [
    item('Free samples are handed out, so that people learn what the product is.', 'intro', 'mature', 'The product has to become known.'),
    item('A small lot is made on general machines, and the drawing is changed often.', 'intro', 'growth', 'Design and process are still being learned.'),
    item('The first dealers are won with a promise to take back what they cannot sell.', 'intro', 'decline', 'Dealers do not know yet whether it will sell.'),
    item('Advertising explains what the product can do, and not why it beats others.', 'intro', 'mature', 'Hardly any rivals exist yet, and the need must be explained.'),
    item('New machines and dealers are added as fast as possible.', 'growth', 'mature', 'Output has to keep pace with demand.'),
    item('The firm turns from single machines to a line, as numbers rise month by month.', 'growth', 'intro', 'Larger volume calls for another process.'),
    item('Buyers who try the product for the first time are to be won before a new rival gets them.', 'growth', 'decline', 'The market is being shared out now.'),
    item('The largest worry of the planner is that parts will not arrive in time for rising orders.', 'growth', 'mature', 'Supply must follow fast-growing sales.'),
    item('Cost is cut at each step, as all makers offer much the same at falling prices.', 'mature', 'growth', 'In a full market, low cost decides.'),
    item('A new flavour is added, so that the brand stands out among ten like ones.', 'mature', 'intro', 'Differences are sought in a full market.'),
    item('Bonus cards keep old customers from changing to a rival.', 'mature', 'growth', 'There are hardly any new buyers, so the old ones are held.'),
    item('The line is made fully automatic, as volume is large and will stay level.', 'mature', 'decline', 'Large, steady volume pays for special machines.'),
    item('Advertising stops, and the product is sold only where it still earns something.', 'decline', 'mature', 'The firm harvests what is left.'),
    item('A last date for orders is named, and spare parts are laid in.', 'decline', 'mature', 'The end is prepared in good order.'),
    item('Machines are freed for other products, and the rest is made by a small workshop.', 'decline', 'growth', 'Volume has become too small for the works.'),
    item('The recipe and the brand are offered for sale to a firm that serves a small niche.', 'decline', 'intro', 'The firm withdraws from a dying market.'),
  ],
});
const lifeScenes = sceneTemplate({ id: 'T08.advice-on-a-life-cycle', conceptId: 'c6', difficulty: 'complex', scenes: LIFE_SCENES, hints: ['First name the stage. Then ask what the firm needs most in it.'] });

// ---------------------------------------------------------------- c7: design thinking

type Think = 'feel' | 'define' | 'ideate' | 'proto' | 'test';
const think = classifyTemplate<Think>({
  id: 'T08.stage-of-design-thinking',
  conceptId: 'c7',
  difficulty: 'easy',
  cats: {
    feel: { label: 'Empathise', means: 'To empathise is to learn from users what they do, need and feel.' },
    define: { label: 'Define', means: 'To define is to state the problem of the users clearly.' },
    ideate: { label: 'Ideate', means: 'To ideate is to collect many ideas without judging them yet.' },
    proto: { label: 'Prototype', means: 'To prototype is to make quick, cheap models of ideas.' },
    test: { label: 'Test', means: 'To test is to let users try the models and to learn from it.' },
  },
  ask: 'To which stage of design thinking does this belong?',
  hints: ['Learning about users, stating the problem, collecting ideas, making a model, or trying it out?'],
  items: [
    item('A designer spends a day in a wheelchair in a railway station.', 'feel', 'test', 'The designer feels what users feel. Nothing is tried out yet.'),
    item('Mothers are asked to tell how they get their children ready for school.', 'feel', 'define', 'The team listens to users.'),
    item('The team watches cooks in a street stall and notes what they do with their hands.', 'feel', 'ideate', 'Needs are found by watching.'),
    item('A trainee keeps shop for a week, to see what the owner struggles with.', 'feel', 'define', 'It is about understanding the daily life of a user.'),
    item('Out of 90 notes, one sentence is made: “Old people need to be sure that they took their pill.”', 'define', 'feel', 'What was learned is turned into a problem statement.'),
    item('The team agrees: the trouble is not the queue, but not knowing how long it will last.', 'define', 'ideate', 'The core of the problem is stated.'),
    item('The notes are summed up in one typical user, and the need is written down from this person’s side.', 'define', 'feel', 'Such a persona helps to state the problem.'),
    item('Findings are sorted, and the need that comes up most is written down as the task.', 'define', 'test', 'Order is brought into what was seen and heard.'),
    item('In 20 minutes, 50 ideas are written on cards. Nobody may say “that will not work”.', 'ideate', 'define', 'Many ideas are wanted, without judging.'),
    item('Everybody is asked for the maddest way to dry clothes in the rain.', 'ideate', 'proto', 'Unusual ideas are welcome at this stage.'),
    item('The team asks how a circus or a bakery would solve the problem.', 'ideate', 'feel', 'Another view leads to new ideas.'),
    item('Two half ideas from different people are joined into a third.', 'ideate', 'proto', 'Ideas grow out of one another in a brainstorming round.'),
    item('A ticket machine is made of cardboard, with buttons drawn by hand.', 'proto', 'test', 'It is a quick, cheap model.'),
    item('The screens of an app are sketched on paper and laid out on a table.', 'proto', 'ideate', 'An idea takes a form that can be shown.'),
    item('Three handles are shaped from clay in one afternoon.', 'proto', 'test', 'Ideas become things that one can hold.'),
    item('Ten farmers use the paper app, while the team looks on in silence.', 'test', 'feel', 'Users try out a model.'),
    item('Old people open the new box, and it is noted where they stop and think.', 'test', 'proto', 'The team learns from how the model is used.'),
    item('Children play with the trial toy, and what they do with it is filmed.', 'test', 'feel', 'There is a model already, and it is being tried out.'),
  ],
});

const THINK_FACTS: Fact[] = [
  fact('Design thinking suits problems that are not clearly known.', 'Design thinking suits only problems with one known formula.', 'It helps to find out what the problem is. For a known formula it is not needed.'),
  fact('The stages of design thinking may be repeated and may overlap.', 'The stages of design thinking must be passed once, in strict order.', 'A test may show that the problem was stated wrongly, and the team goes back.'),
  fact('Prototypes should be cheap and quick to make.', 'Prototypes should be as perfect as the final product.', 'They are there to learn from, and most of them are thrown away.'),
  fact('Design thinking starts with the users and not with the technology.', 'Design thinking starts with the machines that a firm has.', 'First it must be known what people need.'),
  fact('While ideas are being collected, nobody should judge them.', 'While ideas are being collected, weak ones should be stopped at once.', 'Judging too soon silences people, and an odd idea may lead to a good one.'),
  fact('A problem statement describes a need of the users.', 'A problem statement describes the product that the firm wants to sell.', 'A statement that holds the solution already closes the way to better ones.'),
  fact('A test that shows faults is useful.', 'A test that shows faults has failed.', 'Faults found on a model cost little. Found by customers, they cost much.'),
  fact('Design thinking can be used for services as well as for goods.', 'Design thinking can be used for goods only.', 'A ward round or a loan form can be designed anew just like a chair.'),
  fact('To empathise means to set one’s own assumptions aside.', 'To empathise means to tell users what they should want.', 'One listens and watches in order to see the problem with their eyes.'),
];
const trueThinking = factTemplate({ id: 'T08.true-design-thinking', conceptId: 'c7', difficulty: 'medium', about: 'design thinking', facts: THINK_FACTS, hints: ['Who stands at the centre? Is the way straight or in loops?'] });
const thinkingScenes = sceneTemplate({ id: 'T08.advice-on-design-thinking', conceptId: 'c7', difficulty: 'complex', scenes: THINKING_SCENES, hints: ['Which stage has the team skipped, or which does it need now?'] });

const terms = matchTemplate({
  id: 'T08.terms-and-meanings',
  conceptId: 'c4',
  difficulty: 'easy',
  intro: 'Match each term with its meaning.',
  heads: ['Term', 'Meaning'],
  hints: ['Begin with the pair that you are sure of.'],
  pairs: [
    ['Prototype', 'First model, made to be tried out'],
    ['Specification', 'Measures, materials and limits that the product must keep'],
    ['Voice of the customer', 'What buyers want, in their own words'],
    ['Saturation', 'Nearly all possible buyers have the product'],
    ['Persona', 'Invented user who stands for a real group'],
    ['Standardisation', 'One agreed size or part for many uses'],
    ['Value analysis', 'Weighing the function of a part against its cost'],
    ['Module', 'Ready block from which several products are built'],
    ['Aesthetics', 'Look and feel of a product'],
  ],
});

const three = statementsTemplate({
  id: 'T08.three-statements-on-products',
  conceptId: 'c6',
  difficulty: 'complex',
  about: 'design and life of products',
  facts: [...DESIGN_FACTS.slice(0, 6), ...LIFE_FACTS.slice(1, 8), ...VARIETY_FACTS.slice(0, 6)],
  hints: ['Judge each statement by itself.'],
});

export const wordTemplates: Template[] = [
  ...[trueDesign, whichAim, stage, wishes, mark, designScenes, lever, terms, phase, trueLife, action, lifeScenes, think, trueThinking, thinkingScenes, three].map((t) => twoMarks(t)),
  tfVariety,
];
