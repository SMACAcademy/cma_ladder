/** T04 word templates: what draws a works to a place, kinds of layout, principles of a good layout, and advice in cases. */
import type { Template } from '../api';
import { twoMarks } from '../C/C10.shared';
import { classifyTemplate, err, fact, factTemplate, item, sceneTemplate, statementsTemplate, tfTemplate, type Fact, type Scene } from '../C/costing.shared';

type Factor = 'supply' | 'market' | 'labour' | 'society';
const factors = classifyTemplate<Factor>({
  id: 'T04.which-factor-decided',
  conceptId: 'c1',
  difficulty: 'easy',
  cats: {
    supply: { label: 'Materials, power and transport', means: 'This would mean that the place was chosen for its inputs and the way they reach it.' },
    market: { label: 'Nearness to customers', means: 'This would mean that the place was chosen because the buyers are close.' },
    labour: { label: 'Labour', means: 'This would mean that the place was chosen for its people, their skills or their wages.' },
    society: { label: 'Law, government and environment', means: 'This would mean that rules, taxes, public support or nature decided.' },
  },
  ask: 'Which factor decided the choice of place?',
  hints: ['What would be missing if the works stood elsewhere?'],
  items: [
    item('A sugar mill stands among the cane fields, as cane loses its juice within a day of cutting.', 'supply', 'market', 'The raw material is heavy and does not keep, so the mill goes to it.'),
    item('An aluminium smelter is built beside a hydro-electric dam.', 'supply', 'society', 'Smelting needs vast amounts of cheap power.'),
    item('A cement works is put up next to a limestone hill, although its buyers live 300 km away.', 'supply', 'market', 'Much more limestone goes in than cement comes out, so it pays to save the way for the stone.'),
    item('A steel plant that lives on ore from overseas is built at a deep port.', 'supply', 'labour', 'The ore comes by ship, and unloading it at the gate saves a second journey.'),
    item('A bakery chain opens small bakeries in every part of the city, so that bread arrives warm.', 'market', 'supply', 'Fresh goods have to be made close to those who eat them.'),
    item('A repair firm for lifts keeps a branch in each large town, as customers want help within an hour.', 'market', 'labour', 'The service has to reach the customer quickly.'),
    item('A maker of car seats builds its works beside the car factory that takes all of them.', 'market', 'supply', 'Its only customer needs deliveries several times a day.'),
    item('A bottler of drinks sets up near a big city, as water is found everywhere and full bottles are dear to carry.', 'market', 'supply', 'The product is heavier to move than what goes into it, apart from water, which is there anyway.'),
    item('A maker of fine silk saris goes to a town where weaving has been handed down for 200 years.', 'labour', 'supply', 'The skill is found in the people of that town.'),
    item('A chip designer opens its office close to three engineering colleges.', 'labour', 'society', 'It needs a steady flow of graduates.'),
    item('A garment firm with much handwork leaves the capital for a district where wages are a third lower.', 'labour', 'society', 'Wages are the largest part of its cost.'),
    item('A maker of fertiliser gives up a cheap site, as the law forbids such plants near a bird sanctuary.', 'society', 'supply', 'A rule for the protection of nature decided.'),
    item('An assembler of phones chooses a zone where the state offers land at half price and no duty on exports.', 'society', 'market', 'Public support decided the choice.'),
    item('A dye works moves to an industrial estate with a common plant for treating waste water, as the pollution board demands it.', 'society', 'supply', 'The rules on waste water decided.'),
  ],
});

type Layout = 'process' | 'product' | 'fixed' | 'cell';
const layouts = classifyTemplate<Layout>({
  id: 'T04.which-layout',
  conceptId: 'c5',
  difficulty: 'easy',
  cats: {
    process: { label: 'Process layout', means: 'In a process layout, like machines stand together, and each job finds its own way among them.' },
    product: { label: 'Product layout', means: 'In a product layout, machines stand in the order of the work on one product.' },
    fixed: { label: 'Fixed-position layout', means: 'In a fixed-position layout, the product stays where it is. People, tools and materials come to it.' },
    cell: { label: 'Cellular layout', means: 'In a cellular layout, a group of different machines makes a family of similar parts from start to end.' },
  },
  ask: 'Which layout is this?',
  hints: ['Are the machines grouped by kind, by product, or by a family of parts? Or does the product stand still?'],
  items: [
    item('A workshop has all lathes in one hall, all drills in the next, and a painting room for jobs of every kind.', 'process', 'cell', 'Machines of one kind stand together.'),
    item('In a hospital, X-ray, laboratory and pharmacy each have rooms of their own. Patients go to those they need, in an order of their own.', 'process', 'product', 'Rooms are grouped by what is done there, and each patient takes another way.'),
    item('A tool maker takes small orders that all differ. Each order wanders from department to department by its own route card.', 'process', 'cell', 'Departments by kind of work suit many different small orders.'),
    item('A shop for tailored suits has a cutting room, a sewing room and a pressing room. Every suit is different.', 'process', 'product', 'The rooms are formed by kind of work, for a varied output.'),
    item('Bottles are washed, filled, capped and labelled on one conveyor, always in the same order.', 'product', 'process', 'The machines follow the steps of a single product.'),
    item('A car takes shape on a moving line. Each station adds the same part to every car.', 'product', 'fixed', 'Stations stand in the order of the work, for a large and even output. The car moves, so it is not a fixed position.'),
    item('Paper goes in at one end as pulp and comes out at the other as rolls. A stop at one machine stops all the others.', 'product', 'cell', 'One product and one path. This also shows the weak point: a single stop halts the line.'),
    item('A ship is built in a dock. Welders, painters and electricians come aboard one after the other.', 'fixed', 'product', 'The ship is too large to be moved, so everything else comes to it.'),
    item('For a dam, concrete, cranes and workers are brought to the river.', 'fixed', 'process', 'The product cannot be moved at all.'),
    item('A generator of 400 tonnes stays on its foundation while tools and parts are carried to it.', 'fixed', 'cell', 'It is easier to move the tools than the generator.'),
    item('Forty kinds of gears with like shapes are cut, hardened and ground by six different machines set in a U.', 'cell', 'process', 'Different machines are put together for one family of parts.'),
    item('A pump maker sorts its parts into five families. Each family gets a small team with all machines that it needs.', 'cell', 'product', 'Each team finishes a family of like parts. This is group technology put into practice.'),
    item('Two workers run a lathe, a drill and a press that stand close together, and finish all brackets there.', 'cell', 'process', 'Unlike machines form a group for like parts, and few steps are needed between them.'),
  ],
});

type Principle = 'travel' | 'space' | 'safety' | 'flex';
const principles = classifyTemplate<Principle>({
  id: 'T04.which-principle',
  conceptId: 'c6',
  difficulty: 'easy',
  cats: {
    travel: { label: 'Short ways', means: 'The principle of short ways asks that people and materials travel as little as possible.' },
    space: { label: 'Full use of space', means: 'The principle of full use of space looks at the floor and also at the height of a building.' },
    safety: { label: 'Safety and comfort', means: 'The principle of safety and comfort looks at the health and the ease of the people at work.' },
    flex: { label: 'Flexibility', means: 'The principle of flexibility asks that the layout can be changed later at little cost.' },
  },
  ask: 'Which principle of a good layout is served first of all?',
  hints: ['Who or what gains: the way of the goods, the room, the people, or a later change?'],
  items: [
    item('Packing is moved next to the paint shop, as 90 trips a day go from one to the other.', 'travel', 'space', 'The busiest route becomes the shortest one.'),
    item('Machines are put in the order of the work, so that no part has to go back to where it came from.', 'travel', 'flex', 'Without going back, parts cover fewer metres.'),
    item('Bolts that every worker needs are kept at each bench and not in a store at the far end.', 'travel', 'safety', 'Nobody has to walk for them any more.'),
    item('Shelves are built up to the roof, with a fork-lift that reaches eight metres.', 'space', 'travel', 'The height of the hall is used, and not only its floor.'),
    item('A hoist runs under the ceiling, so that no floor is lost to trolleys.', 'space', 'safety', 'Goods move in the empty room above the machines.'),
    item('A small office is put on a platform above the store, where there was only air.', 'space', 'flex', 'Unused height becomes a room.'),
    item('Welding gets a room of its own with strong fans, so that nobody else breathes the fumes.', 'safety', 'travel', 'The health of the people comes first here.'),
    item('Wide gangways are marked in yellow and lead straight to the exits.', 'safety', 'space', 'They cost some floor, but people get out quickly in a fire.'),
    item('The noisy hammers are set apart, and the sewing tables get daylight.', 'safety', 'travel', 'Noise and bad light tire people and harm them.'),
    item('Machines stand on rollers and get their power from sockets in the ceiling.', 'flex', 'space', 'They can be moved within an hour when the product changes.'),
    item('Inner walls are made of light panels, as next year’s models may need larger rooms.', 'flex', 'safety', 'The rooms can be changed without building work.'),
    item('A new hall is planned with a wall that can be taken out for an extension.', 'flex', 'space', 'Later growth will not mean starting afresh.'),
  ],
});

const LOCATION_FACTS: Fact[] = [
  fact('A works that loses much weight in its raw material tends to go near the material.', 'A works that loses much weight in its raw material tends to go near its customers.', 'It is cheaper to carry the light product far than the heavy material.'),
  fact('A choice of location binds a firm for many years.', 'A choice of location can be changed as easily as a price.', 'Land, buildings and trained people cannot be moved without great cost.'),
  fact('Services such as clinics and restaurants usually go near their customers.', 'Services such as clinics and restaurants usually go near their suppliers.', 'The customer has to come to the service or be reached by it, day after day.'),
  fact('A place with low wages may still be dear if output for each worker is low.', 'A place with low wages is cheaper than one with high wages in every case.', 'What counts is the labour cost of a unit: wage divided by output.'),
  fact('Factor rating turns points that cannot be measured in money into scores.', 'Factor rating leaves out all points that cannot be measured in money.', 'Schools, climate or public opinion get weights and scores of their own.'),
  fact('The weights in factor rating rest on judgement.', 'The weights in factor rating are measured and so beyond dispute.', 'People decide how much a factor matters. So it is wise to test whether other weights change the result.'),
  fact('The centre of gravity is a starting point, and may fall on a lake or a hill.', 'The centre of gravity gives a site that is ready to build on.', 'The method knows only coordinates and loads. Land, roads and prices have to be looked at afterwards.'),
  fact('The centre of gravity lies nearer to places with large loads.', 'The centre of gravity lies in the middle of all places, whatever their loads.', 'Each coordinate is weighted with the load.'),
  fact('Comparing sites by fixed and variable cost shows that the best site depends on the volume.', 'Comparing sites by fixed and variable cost shows one best site for all volumes.', 'A site with low fixed cost wins at small volumes, one with low variable cost at large ones.'),
  fact('Community support and rules on waste belong to the factors of location.', 'Only costs that can be measured belong to the factors of location.', 'A works that is not welcome may be stopped by protests or by the courts.'),
  fact('Rivals close by can draw customers and suppliers to a place as well as share them.', 'A place with rivals close by is always worse than one without.', 'Streets of jewellers or furniture shops attract buyers from far away.'),
  fact('A firm may choose first the region, then the town, and last the plot.', 'A firm should choose the plot first and then see which region it lies in.', 'Markets and materials decide the region, wages and rules the town, and roads and soil the plot.'),
];

const LAYOUT_FACTS: Fact[] = [
  fact('A process layout can handle many different products.', 'A process layout is made for a single product in large numbers.', 'Machines for general use stand ready, and each job takes the route it needs.'),
  fact('A product layout needs little handling between the steps.', 'A product layout needs more handling than any other layout.', 'Each machine passes the work straight to the next one.'),
  fact('In a product layout, one broken machine can stop the whole line.', 'In a product layout, the other machines go on as usual when one breaks down.', 'Each step waits for the one before it, and there is little stock in between.'),
  fact('A process layout usually has more work waiting between the steps than a product layout.', 'A product layout usually has more work waiting between the steps than a process layout.', 'Jobs with different routes queue in front of the departments.'),
  fact('A cellular layout lies between a process layout and a product layout.', 'A cellular layout has one machine of each kind for the whole works.', 'It gives families of like parts a short flow, although the works makes many parts.'),
  fact('Group technology sorts parts into families by shape or by the work they need.', 'Group technology sorts parts into families by the customer who orders them.', 'Like parts can share machines and set-ups.'),
  fact('A product layout suits large and steady demand.', 'A product layout suits small orders that all differ.', 'Its special machines pay only if they are in use most of the time.'),
  fact('In a fixed-position layout, workers and tools go to the product.', 'In a fixed-position layout, the product goes from one worker to the next.', 'The product is too large or too heavy to be moved.'),
  fact('Machines in a process layout are mostly of a general kind.', 'Machines in a process layout are mostly built for one task only.', 'They must serve many kinds of jobs.'),
  fact('Planning and control are harder in a process layout than on a line.', 'Planning and control are harder on a line than in a process layout.', 'Each job has a route, a time and a queue of its own. On a line, all units take the same path.'),
  fact('Many works combine layouts, such as a line fed by departments grouped by process.', 'A works must keep to one kind of layout throughout.', 'Parts may be made in batches by process, and then assembled on a line.'),
  fact('Workers on a line often repeat one short task all day.', 'Workers on a line usually do a wide range of tasks each day.', 'The work is split into small steps. This is easy to learn, but it can be dull.'),
];

const GOOD_FACTS: Fact[] = [
  fact('Trips × distance, added up over all pairs, measures how much carrying a layout causes.', 'Distance alone, added up over all pairs, measures how much carrying a layout causes.', 'A long way that nobody goes costs nothing. A short way gone 500 times a day costs a lot.'),
  fact('Departments with many trips between them should be neighbours.', 'Departments with many trips between them should be set apart to avoid crowds.', 'The product of trips and metres falls most when the busiest route gets shortest.'),
  fact('Two departments may have to be kept apart although much passes between them.', 'Two departments with much passing between them must be neighbours in every case.', 'Fumes, noise or danger of fire can weigh more than the way saved.'),
  fact('Goods that often go back to an earlier department are a sign of a poor layout.', 'Goods that often go back to an earlier department are a sign of a good layout.', 'Going back lengthens the way and disturbs the flow of other goods.'),
  fact('A good layout also uses the height of the building.', 'A good layout looks at the floor only.', 'Shelves, hoists and platforms turn empty air into room.'),
  fact('A change of layout costs money, so its saving must be worth the price.', 'A change of layout costs nothing, as no new machines are bought.', 'Machines stand still while they are moved, and floors, pipes and cables have to be made anew.'),
  fact('A new product or a new method is a usual reason to look at the layout again.', 'A layout has to be looked at again only when the building is sold.', 'The flow of goods changes with the product, and the old order may no longer fit.'),
  fact('Trying out exchanges of two departments step by step may miss the best layout.', 'Trying out exchanges of two departments step by step finds the best layout every time.', 'Each exchange may help, but a still better plan can lie behind a step that looks worse at first.'),
  fact('With four rooms and four departments, there are 24 ways to place them.', 'With four rooms and four departments, there are 16 ways to place them.', 'Four choices for the first room, then three, two and one: 4 × 3 × 2 × 1 = 24.'),
  fact('Frequent accidents and crowded gangways are reasons to change a layout.', 'Frequent accidents have nothing to do with the layout.', 'Narrow gangways and crossing routes bring people and trucks together.'),
  fact('A layout that leaves room for change may cost more at first.', 'A layout that leaves room for change costs less at first in every case.', 'Movable walls and spare connections have a price. It comes back when the product changes.'),
  fact('Raw material should be stored close to where it is first used.', 'Raw material should be stored close to where the finished goods leave.', 'Its first way is then short. Finished goods wait near the gate instead.'),
];

const SITE_SCENES: Scene[] = [
  {
    stem: 'Site A scores 78 and site B 76 in a factor rating. The board wants to buy A at once. What should be done first?',
    correct: 'See whether slightly different weights would put B ahead',
    wrong: [
      err('Nothing, as A has the higher score', 'Took a small lead for a proof.', 'The weights are a matter of judgement, and two points may vanish with other weights.', true),
      err('Add the two scores and divide them by the price of land', 'Mixed unlike things.', 'The price of land belongs into the rating as one of the factors.'),
      err('Give every factor the same weight, to be fair', 'Threw away what the board knows.', 'Factors do not matter equally, and equal weights are a judgement as well.'),
    ],
    why: 'A lead of two points rests on weights that people have chosen. If it holds for other sensible weights, the choice is safe.',
  },
  {
    stem: 'The centre of gravity for a warehouse falls into a national park. What follows?',
    correct: 'Look for the best plot that is near this point and allowed',
    wrong: [
      err('The loads must have been entered wrongly', 'Blamed the figures.', 'The method knows nothing of parks or lakes, so this can happen with correct figures.', true),
      err('Build at the place with the largest load instead', 'Jumped to one customer.', 'All others would then be farther away. A plot near the centre serves all.'),
      err('Give up the method and draw lots among the towns', 'Threw the result away.', 'The point still shows the right region.'),
    ],
    why: 'The method gives a region to search in. Law, land and roads then decide on the plot.',
  },
  {
    stem: 'Site P has a fixed cost of ₹ 20 lakh and ₹ 50 a unit. Site Q has ₹ 32 lakh and ₹ 30 a unit. Sales may be 50,000 or 90,000 units a year. What does the comparison say?',
    correct: 'P is cheaper at 50,000 units, and Q at 90,000',
    wrong: [
      err('P is cheaper at both, as its fixed cost is lower', 'Looked at the fixed cost only.', 'At 90,000 units, P costs ₹ 65 lakh and Q ₹ 59 lakh.', true),
      err('Q is cheaper at both, as each unit costs less', 'Looked at the variable cost only.', 'At 50,000 units, P costs ₹ 45 lakh and Q ₹ 47 lakh.'),
      err('Q is cheaper at 50,000 units, and P at 90,000', 'Turned the result round.', 'Low variable cost pays at large volumes, not at small ones.'),
    ],
    why: 'Both cost the same at ₹ 12 lakh ÷ ₹ 20 = 60,000 units. Below that P is cheaper, above it Q.',
  },
  {
    stem: 'A firm moves to a district with wages 30% below those of its old town. A year later, the labour cost of a unit has not fallen. What is the likely reason?',
    correct: 'Workers there make about 30% less in an hour so far',
    wrong: [
      err('Lower wages cannot lower the cost of a unit', 'Went too far.', 'They do, if output for each hour stays as it was.', true),
      err('Material has become 30% dearer on the way', 'Mixed up two kinds of cost.', 'Material is not part of the labour cost of a unit.'),
      err('The rent of the new works is higher than before', 'Mixed up rent and labour cost.', 'Rent does not enter the labour cost of a unit.'),
    ],
    why: 'Labour cost of a unit is wage divided by output. If both fall by the same share, nothing is gained. Training may change that.',
  },
  {
    stem: 'A maker of ice cream can build one large works in the middle of the country or four small ones near the big cities. Which point speaks for the four?',
    correct: 'Frozen goods are dear to carry and must arrive quickly',
    wrong: [
      err('Machines of a large works cost less for each unit', 'Named a point for the one large works.', 'Economies of scale speak for building large.', true),
      err('Milk is a small part of the cost and keeps for months', 'Got the facts wrong.', 'Milk does not keep for months, and this would be no reason to be near cities.'),
      err('Four managers cost no more than one', 'Counted wrongly.', 'Four works need more people in charge. This is a point against them.'),
    ],
    why: 'The colder and heavier the product, the more it costs to carry. Short ways can then outweigh the gains of a large works.',
  },
  {
    stem: 'Two sites cost the same. At one of them, people have gone to court against every new works in the last ten years. How should this enter the decision?',
    correct: 'As a factor of its own, with a weight and a low score',
    wrong: [
      err('Not at all, as it cannot be measured in rupees', 'Left out what has no price.', 'A lawsuit can stop a works for years. Factor rating exists for such points.', true),
      err('As a cost of nil, since both sites cost the same', 'Took no figure for no cost.', 'The cost of delay is unknown, but it is not nil.'),
      err('Only after the works is built', 'Waited too long.', 'Then it is too late to choose the other site.'),
    ],
    why: 'Goodwill of the neighbours is a real factor, though nobody can price it exactly. A weighted score brings it in.',
  },
  {
    stem: 'A state offers free land 700 km from a firm’s suppliers and buyers. Its goods are bulky and cheap. What should the firm work out first?',
    correct: 'What it will pay for transport, year after year',
    wrong: [
      err('How much the land would have cost elsewhere', 'Looked at the gift only.', 'The gift comes once. The transport of bulky goods has to be paid every day.', true),
      err('How large a works fits on the free land', 'Let the plot decide the size.', 'Demand decides the size, and the question is whether the place is right at all.'),
      err('How many rivals have taken such an offer', 'Followed others.', 'Their goods may be light and dear, so that distance hardly matters.'),
    ],
    why: 'For bulky and cheap goods, transport is a large part of the cost. It can eat up the value of the land within a few years.',
  },
  {
    stem: 'A courier firm finds its centre of gravity with the number of parcels as loads. One town has few parcels, but they are ten times as heavy as the others. What should be changed?',
    correct: 'Use the weight carried, if cost depends on weight',
    wrong: [
      err('Nothing, as the method always takes the number of pieces', 'Tied the method to one kind of load.', 'The load should be whatever drives the cost of transport.', true),
      err('Leave this town out, as it is an exception', 'Dropped a customer.', 'Its parcels have to be carried like all others.'),
      err('Move the town ten times farther away on the map', 'Changed the wrong figure.', 'The place of the town is right. Its load is not.'),
    ],
    why: 'The load stands for what makes transport dear. If weight does, then tonnes and not pieces belong into the average.',
  },
  {
    stem: 'A fire brigade looks for a site for its only station. Why is the centre of gravity of all houses not enough?',
    correct: 'The farthest house matters as much as the average way',
    wrong: [
      err('Houses have no load, so the method cannot be used', 'Looked for a formal obstacle.', 'The number of people or houses could serve as a load.', true),
      err('The station must stand where land is cheapest', 'Looked at cost only.', 'Land is a small matter beside minutes lost in a fire.'),
      err('A station should stand outside the town', 'Set up a rule without a reason.', 'That would make the ways longer.'),
    ],
    why: 'A good average can hide one district that is reached too late. For emergency services, the longest way counts.',
  },
  {
    stem: 'Three sites are compared by cost and volume. Site C is the cheapest at no volume at all. May it still be chosen?',
    correct: 'Yes, if points outside these costs speak strongly for it',
    wrong: [
      err('No, as the cheapest site must be taken', 'Let cost alone decide.', 'Safety, staff or goodwill may be worth more than a small difference in cost.', true),
      err('Yes, because each site is the cheapest at some volume', 'Overlooked the result.', 'C is never the cheapest. Another site beats it at each volume.'),
      err('No, as its fixed cost must have been worked out wrongly', 'Blamed the figures.', 'A site can well be dearer than another one at every volume.'),
    ],
    why: 'The comparison of costs is one part of the decision. It shows what the other advantages of site C would cost.',
  },
  {
    stem: 'A furniture maker wants a shop. One street has nine furniture shops already, another has none. Why might the first be better?',
    correct: 'Buyers who want to compare come there from far away',
    wrong: [
      err('Rents are lower where many shops stand', 'Guessed the wrong way.', 'Good streets are mostly dear.', true),
      err('The nine shops will share their customers by agreement', 'Counted on an unlawful deal.', 'Rivals do not have to share, and agreements on customers are against the law.'),
      err('With nine rivals, prices can be higher', 'Got the effect wrong.', 'More rivals mean more pressure on prices.'),
    ],
    why: 'For goods that people compare, a street full of rivals works like a magnet. Each shop gets a smaller share of a much larger crowd.',
  },
  {
    stem: 'A works must leave its site in the city. Moving 40 km out saves ₹ 60 lakh of rent a year. Half of the skilled staff say that they will not follow. What belongs in the comparison?',
    correct: 'The cost of finding and training new people as well',
    wrong: [
      err('Only the rent, as staff can be replaced', 'Took people for free.', 'Until new staff are trained, output and quality fall.', true),
      err('Only the staff, as rent is a fixed cost', 'Left out a cost that changes.', 'The rent differs between the two sites, so it counts.'),
      err('Neither, as the works has to move in any case', 'Saw no choice.', 'It has to move, but it can still choose where to.'),
    ],
    why: 'A move changes more than the rent. The loss of skill is a cost of this site, and another site closer by might avoid it.',
  },
];

const LAYOUT_SCENES: Scene[] = [
  {
    stem: 'Paint shop and packing have 300 trips a day between them and lie 80 m apart. Paint shop and office have 4 trips and lie next to each other. What would help most?',
    correct: 'Let packing and the office change places',
    wrong: [
      err('Let the office move nearer to packing', 'Worked on a route that hardly matters.', 'Four trips a day are not worth a move.', true),
      err('Buy faster trolleys for the 80 m', 'Treated the sign and not the cause.', 'The way stays long, 300 times a day.'),
      err('Send goods from paint shop to packing once a week', 'Built up stock to save steps.', 'Painted goods would pile up for days and packing would wait.'),
    ],
    why: 'The product of trips and metres is by far the largest on this route. Neighbours should be those with many trips.',
  },
  {
    stem: 'A works makes 2,000 different parts in small batches. The new manager wants one long line for all of them, as in a car factory. What is the objection?',
    correct: 'The parts need different steps, so a line would stand idle',
    wrong: [
      err('Lines are out of date and no longer built', 'Judged by fashion.', 'Lines are still the best choice for one product in large numbers.', true),
      err('A line needs more floor for each unit than departments do', 'Got a fact wrong.', 'A line mostly needs less room, as little work waits between the steps.'),
      err('Workers on a line have to be more skilled', 'Turned a fact round.', 'Tasks on a line are short and quickly learned.'),
    ],
    why: 'A line pays when all units take the same path in large numbers. For many like parts in families, cells would be worth a look.',
  },
  {
    stem: 'A firm sorts its 900 parts by shape and finds eight families. Each family needs about the same six machines. What layout does this suggest?',
    correct: 'Cells, each with the machines for one or two families',
    wrong: [
      err('Departments, with all machines of a kind in one hall', 'Stayed with the usual layout for many parts.', 'It works, but it gives away the short flow that the families make possible.', true),
      err('A fixed position, with tools carried to each part', 'Took small parts for ships.', 'This is for products that are too large to be moved.'),
      err('One line for all 900 parts', 'Overlooked the differences between the families.', 'The eight families differ in shape and need different set-ups.'),
    ],
    why: 'Families of like parts are what group technology looks for. A cell gives each of them a short way and few set-ups.',
  },
  {
    stem: 'The best layout by trips and metres puts the welding shop beside the store for solvents. What should the planner do?',
    correct: 'Rule this out and take the best of the other layouts',
    wrong: [
      err('Take it, as the figures show the least carrying', 'Let one measure decide.', 'Sparks beside solvents can burn the works down. No saving in steps is worth that.', true),
      err('Take it, and put up a sign against smoking', 'Thought of the wrong source of fire.', 'The sparks come from welding itself.'),
      err('Cut the trips between the two on paper until another layout wins', 'Bent the figures.', 'The figures are right. The rule of safety has to be added to them openly.'),
    ],
    why: 'Safety is a condition and not one more point on the scale. First strike out what is not allowed, then look for the least carrying.',
  },
  {
    stem: 'After a change of layout, carrying falls by 40%, but output stays the same. The owner is disappointed. What is the best answer?',
    correct: 'Less carrying saves cost. Output depends on the bottleneck',
    wrong: [
      err('Output will rise by 40% as soon as people get used to it', 'Tied output to carrying.', 'Unless carrying was the bottleneck, output is set by the slowest machine.', true),
      err('The change was a failure and should be undone', 'Looked at one aim only.', 'Fewer hours of carrying are a gain, and undoing the change would cost again.'),
      err('The figures on carrying must be wrong', 'Doubted a result that is quite usual.', 'The two figures measure different things.'),
    ],
    why: 'A shorter way lowers the cost of handling and the stock on the way. More output needs more capacity at the slowest stage.',
  },
  {
    stem: 'A firm’s products change twice a year. An engineer proposes heavy machines set in concrete, in the best order for today’s product. What should the firm ask?',
    correct: 'What it will cost to change the order in six months',
    wrong: [
      err('Whether the order is the best one for today', 'Looked at today only.', 'It is, but today lasts for six months.', true),
      err('Whether the concrete could be made thicker', 'Made the problem worse.', 'The machines would be even harder to move.'),
      err('Whether the products could stay the same for ten years', 'Bent the market to the layout.', 'Buyers decide how fast products change.'),
    ],
    why: 'Where products change fast, room for change is part of a good layout. It may be worth a somewhat longer way today.',
  },
  {
    stem: 'A clinic wants to cut the steps of its patients. It has counted the distance between all rooms. What else must it count?',
    correct: 'How many patients go from each room to each other room',
    wrong: [
      err('How many patients each doctor sees', 'Counted visits, not ways.', 'This does not tell which rooms follow each other.', true),
      err('How many square metres each room has', 'Looked at size.', 'It matters for what fits where, but not for the number of steps.'),
      err('How long patients wait in each room', 'Mixed up waiting and walking.', 'Waiting is a question of queues, not of layout.'),
    ],
    why: 'Steps are trips times metres. Without the trips, nobody knows which distances matter.',
  },
  {
    stem: 'A line for one model of cooker is fully used. Orders for it now fall by half, and orders for six new models come in, in small numbers. What is the main trouble with the line?',
    correct: 'It has special machines that suit only the old model',
    wrong: [
      err('It has too much stock between its steps', 'Named a trouble of departments.', 'Little work waits on a line.', true),
      err('Its workers have too many different tasks', 'Turned a fact round.', 'Work on a line is split into short tasks.'),
      err('It needs too much carrying between its steps', 'Named a trouble of departments.', 'Machines on a line stand close together.'),
    ],
    why: 'A line is cheap for one product in large numbers and stiff when products change. That is the price of its low cost.',
  },
  {
    stem: 'In a workshop, each part is cut in hall 1, drilled in hall 3, turned in hall 1 again and packed in hall 2. What does this route show?',
    correct: 'Going back, which lengthens ways and blocks other parts',
    wrong: [
      err('Good use of hall 1, which is needed twice', 'Took a fault for a merit.', 'A second visit costs a second way.', true),
      err('A line, as the order of the steps is fixed', 'Mixed up order of work and order of rooms.', 'On a line, the machines stand in the order of the work.'),
      err('A cell, as three halls work together', 'Took a journey for a team.', 'In a cell, the machines stand close together in one place.'),
    ],
    why: 'Parts move from hall 1 to hall 3 and back again. Turning next to drilling, or a cell for these parts, would save the way.',
  },
  {
    stem: 'A planner exchanges two departments at a time and keeps each exchange that saves metres. After five steps, no exchange helps any more. What can be said?',
    correct: 'The plan is good, but a better one may still exist',
    wrong: [
      err('The plan is the best of all', 'Took the end of the search for a proof.', 'A better plan may need two exchanges at once, of which each alone makes things worse.', true),
      err('The plan is no better than the first one', 'Forgot the five steps.', 'Each step has saved metres.'),
      err('The trips must be counted again', 'Doubted the figures without reason.', 'The search has ended because no single exchange helps.'),
    ],
    why: 'Step-by-step improvement stops at a plan that no single exchange can beat. Only a full list proves the best one, and it gets very long with many departments.',
  },
  {
    stem: 'A store is 6 m high, with goods piled up to 2 m, and it is full. The firm thinks of renting a second store. What should it look at first?',
    correct: 'High shelves, as two thirds of the room are empty',
    wrong: [
      err('A cheaper rent for the second store', 'Took the second store for settled.', 'It may not be needed at all.', true),
      err('A smaller number of gangways, down to none', 'Saved floor at any price.', 'Without gangways, nobody can reach the goods, or get out in a fire.'),
      err('Moving the store outside, as goods can stand in the rain', 'Forgot the goods.', 'They would spoil.'),
    ],
    why: 'Room has three dimensions. Shelves up to 6 m, with a fit truck, can hold about three times as much on the same floor.',
  },
  {
    stem: 'A restaurant kitchen has stoves at one end and the serving hatch at the other. Cooks cross the way of those who carry dirty plates. What is wrong?',
    correct: 'Busy ways are long, and they cross each other',
    wrong: [
      err('There are too few cooks for so long a kitchen', 'Wanted more people for a poor plan.', 'More cooks would mean more crossing.', true),
      err('Dirty plates are washed on the same floor', 'Named something that is quite usual.', 'It is no harm if the ways do not cross.'),
      err('The kitchen should be a fixed-position layout', 'Used the wrong term.', 'Nothing here is too heavy to be moved.'),
    ],
    why: 'A good layout gives the busiest route the shortest way and keeps streams of people apart. Hot pans and dirty plates should not meet.',
  },
];

export const wordTemplates: Template[] = [
  ...([
    factors,
    layouts,
    principles,
    factTemplate({ id: 'T04.true-location', conceptId: 'c1', difficulty: 'medium', about: 'choosing a location', facts: LOCATION_FACTS, hints: ['What does each method know, and what does it leave out?'] }),
    sceneTemplate({ id: 'T04.advice-on-a-site', conceptId: 'c1', difficulty: 'complex', scenes: SITE_SCENES, hints: ['Which figure or fact would change the decision?'] }),
    statementsTemplate({ id: 'T04.three-statements-layout', conceptId: 'c6', difficulty: 'complex', about: 'a good layout', facts: GOOD_FACTS, hints: ['Think of trips and metres, and of what matters besides them.'] }),
    sceneTemplate({ id: 'T04.advice-on-a-layout', conceptId: 'c5', difficulty: 'complex', scenes: LAYOUT_SCENES, hints: ['How does the work flow, and what stands in its way?'] }),
  ] as Template[]).map(twoMarks as (t: Template) => Template),
  tfTemplate({ id: 'T04.tf-layouts', conceptId: 'c5', difficulty: 'medium', facts: LAYOUT_FACTS, hints: ['Compare a repair shop with a bottling line.'] }) as unknown as Template,
];
