/** S01.d3: what follows from a strategic decision; then the blocks of an advantage, the directions of corporate strategy, or fit, stretch and values. */
import { sceneUnit, type Part } from './S01.kit';

interface Firm {
  name: string;
  opening: string;
  /** What follows from the decision, in five clauses. */
  complex: string;
  unsure: string;
  together: string;
  ties: string;
  inside: string;
  /** Steps towards an advantage: "The firm could …". */
  efficient: string;
  fresh: string;
  answer: string;
  /** Directions of the whole group: "Example: …". */
  grow: string;
  keep: string;
  cut: string;
  /** A change outside, a strength inside, and what the owners hold dear. */
  fit: string;
  stretch: string;
  values: string;
}

const FIRMS: Firm[] = [
  {
    name: 'Tapti Tiles',
    opening: 'Tapti Tiles makes clay tiles and sells them to dealers. The family that owns it has now decided to sell finished roofs, with fitting and a promise of ten years, straight to home owners. Two of the three kilns will be shut.',
    complex: 'the price of a whole roof, the skill of the fitters, the weather and the wishes of the owners all matter at once', unsure: 'nobody can say whether people will trust a tile maker with a whole roof, or what a promise of ten years will cost',
    together: 'sales must find home owners, the works must deliver on the day, and finance must wait longer for its money', ties: 'dealers turn from buyers into rivals, and builders may become partners', inside: 'kiln workers must be trained as fitters, and somebody must deal with complaints',
    efficient: 'cut the tiles at the works by the plan of the roof, so that fewer break on the site', fresh: 'bring out a tile that also collects rain water, which no other maker offers', answer: 'let each family choose the week and the colour of its roof',
    grow: 'the group buys a firm that makes gutters', keep: 'the group stays with roofs in its own district and improves them a little each year', cut: 'the group sells the clay pit that it no longer needs',
    fit: 'if a new rule asks for cooler houses, the firm answers with white tiles', stretch: 'the firm knows how to burn clay, and it could use this skill for water jars and stoves', values: 'a family that wants to keep every worker will train kiln workers instead of dismissing them',
  },
  {
    name: 'Mandovi Ferries',
    opening: 'Mandovi Ferries carries people across a wide river. A bridge will open in four years. The owners have decided to give up the crossing by then and to run evening tours and floating restaurants instead.',
    complex: 'the taste of guests, the rules for kitchens on boats, the seasons and the rebuilding of the boats all matter at once', unsure: 'nobody can say how many guests will come, or whether the bridge will open on time',
    together: 'the crews, the kitchen, the booking office and finance have to plan the same evening', ties: 'hotels and travel agents become partners, while the district no longer pays for the crossing', inside: 'crews must learn to serve guests, and working hours move to the evening',
    efficient: 'use the same boat for a tour at six and a dinner at eight', fresh: 'offer the first dinner in the region that is cooked from the catch of the same day on board', answer: 'let guests choose between a quiet deck and one with music',
    grow: 'the group opens tours on a second river', keep: 'the group runs the same few boats and spends only on their upkeep', cut: 'the group sells the landing places that it no longer uses',
    fit: 'the bridge takes away the old work, and the firm answers with tours', stretch: 'the crews know every bend of the river, and the firm could sell this knowledge as guided bird tours', values: 'owners who love the river will accept a lower profit rather than sell the boats',
  },
  {
    name: 'Kalinga Looms',
    opening: 'Kalinga Looms weaves plain cloth for large shirt makers, who press its price down every year. The board has decided to weave only cloth for hospitals that keeps germs away. It will take three years to reach this aim.',
    complex: 'the yarn, the tests by doctors, the rules for medical goods and the price all matter at once', unsure: 'nobody can say whether hospitals will pay more, or whether the cloth will pass every test',
    together: 'the laboratory, the weaving hall, the sellers and finance must work to one plan for three years', ties: 'shirt makers are lost as buyers, and hospitals and testing bodies take their place', inside: 'a laboratory has to be set up, and weavers must learn to work in clean rooms',
    efficient: 'weave longer lengths without a stop, so that each loom gives more cloth for the same wages', fresh: 'bring out a cloth that changes its colour when it is no longer clean', answer: 'supply each hospital with the sizes and the days that suit its wards',
    grow: 'the group builds a second mill for bandages', keep: 'the group stays with cloth for hospitals and renews its looms as they wear out', cut: 'the group closes the hall for plain cloth',
    fit: 'large buyers press the price, and the firm answers by leaving that market', stretch: 'the firm can weave very evenly, and it could use this skill for filters', values: 'a board that wants to serve public health will accept a long wait for profit',
  },
  {
    name: 'Ananda Books',
    opening: 'Ananda Books owns nine bookshops. Readers now order by phone. The founder has decided to close five shops and to turn the other four into reading houses, where members pay by the month to read, meet and learn.',
    complex: 'the fee, the choice of books, the location and the evenings with writers all matter at once', unsure: 'nobody can say whether readers will pay every month for something that they used to get free',
    together: 'buying, events, the staff department and finance must agree on what a member gets', ties: 'landlords of five shops lose a tenant, and writers and schools become partners', inside: 'sellers become hosts, and pay can no longer depend on the number of books sold',
    efficient: 'let the four houses share one stock of books by a van each night', fresh: 'offer evenings on which members write a book together, which nobody else does', answer: 'ask the members of each house which hours and which subjects they want',
    grow: 'the group opens reading houses in three more towns', keep: 'the group stays with its four houses and fills them better', cut: 'the group gives up its small printing press',
    fit: 'readers order by phone, and the firm answers with something that a phone cannot give', stretch: 'the staff are good at advising readers, and the firm could use this skill to equip school libraries', values: 'a founder who wants everyone to read will keep the fee low for students',
  },
  {
    name: 'Vindhya Dairy',
    opening: 'Vindhya Dairy sells milk in bags to shops in the city. Two large rivals sell it more cheaply. The members of the cooperative have decided to leave the milk trade within five years and to make aged cheese for hotels.',
    complex: 'the feed of the cows, the time in the cellar, the taste of the cooks and the cost of waiting all matter at once', unsure: 'the first good cheese will be ready after a year, and nobody can say whether hotels will want it',
    together: 'farmers, cellar, sellers and finance must fit together, as money is tied up while the cheese matures', ties: 'shops are given up as buyers, and hotels and cooks are won', inside: 'cheese makers have to be trained, and farmers must be paid for quality instead of litres',
    efficient: 'heat the milk with the warmth that the cooling of the cellar gives off', fresh: 'bring out a cheese with hill herbs that nobody has made before', answer: 'make smaller wheels for hotels with few guests',
    grow: 'the group buys a second cellar for butter and cream', keep: 'the group stays with its present cheeses and hotels', cut: 'the group sells the vans for its city tours',
    fit: 'large rivals press the price of milk, and the dairy answers by moving to a dearer product', stretch: 'the dairy knows how to keep things cool, and it could offer this service to flower growers', values: 'members who live in the villages will want jobs there and not in the city',
  },
  {
    name: 'Chenab Tools',
    opening: 'Chenab Tools sells drills to building firms. Buyers complain that drills lie idle most of the time. The directors have decided to stop selling and to rent drills out by the day, with repair and delivery within two hours.',
    complex: 'the daily rate, the number of drills, the repair and the roads in the city all matter at once', unsure: 'nobody can say how many drills will be out on a given day, or how roughly they will be treated',
    together: 'the store, the workshop, the drivers and finance must act like one team, as every late drill costs a buyer', ties: 'builders pay a little each week instead of a large sum once, and banks must lend against the drills', inside: 'sellers become advisers, and the workshop grows from a side room into the heart of the firm',
    efficient: 'plan the tours so that each van brings one drill and takes another back', fresh: 'fit each drill with a chip that reports a fault before it breaks down, which is new to the trade', answer: 'offer a rate by the hour to small builders who need a drill only once',
    grow: 'the group rents out pumps and ladders as well', keep: 'the group stays with drills in one city and serves it better', cut: 'the group closes its hall for new drills',
    fit: 'buyers no longer want to own drills, and the firm answers by renting them out', stretch: 'the workshop is known for quick repairs, and the firm could repair the tools of others too', values: 'directors who dislike debt will buy fewer drills and grow slowly',
  },
];

const effects = (f: Firm): Part => ({
  ask: `(a) What follows from the nature of a strategic decision? Explain four consequences and show each of them at ${f.name}. (4 marks)`,
  title: '(a) Four consequences',
  points: [
    `**It is complex.** Many things act on one another, and no simple rule gives the answer. Here ${f.complex}.`,
    `**It is made under uncertainty.** It looks years ahead, and its result cannot be known beforehand. Here ${f.unsure}.`,
    `**It calls for an integrated approach.** No department can carry it out alone. Here ${f.together}.`,
    `**It brings change.** Relations with others change: ${f.ties}. The organisation changes too: ${f.inside}.`,
  ],
  guide: ['Complex: many factors at once, with the case', 'Uncertain: future results unknown, with the case', 'Integrated: departments must work together, with the case', 'Change in relations with others and inside the organisation, with the case'],
});

const blocks = (f: Firm): Part => ({
  ask: `(b) An advantage over rivals is built from four blocks. Explain any three of them, with a step that ${f.name} could take for each. (3 marks)`,
  title: '(b) Building blocks of an advantage',
  points: [
    `**Efficiency.** The firm gets the same output from less, and its cost for each unit falls. ${f.name} could ${f.efficient}.`,
    `**Innovation.** The firm brings out a product or a way of working that is new to the trade. ${f.name} could ${f.fresh}.`,
    `**Response to customers.** The firm finds out what its buyers want and serves it better or sooner than others do. ${f.name} could ${f.answer}. The fourth block is quality.`,
  ],
  guide: ['One block explained, with a step that suits the firm', 'A second block, with a step', 'A third block, with a step'],
});

const directions = (f: Firm): Part => ({
  ask: `(b) Suppose that ${f.name} grows into a group with several businesses. Explain corporate strategy by its three general directions, with an example of each. (3 marks)`,
  title: '(b) Three directions of corporate strategy',
  points: [
    `**Growth.** Corporate strategy settles in which businesses the group wants to be and how it shares its money among them. With growth it enlarges them or adds to them, by diversification into a new field, by vertical integration along its own chain, or by the acquisition of another firm. Example: ${f.grow}.`,
    `**Stability.** The group keeps its present fields and its size, for example because it is content with its results or because the times are unsure. Example: ${f.keep}.`,
    `**Retrenchment.** The group cuts back, sells or closes something, to stop losses or to free money for better uses. Example: ${f.cut}.`,
  ],
  guide: ['Growth, with at least one way to it (diversification, vertical integration, acquisition) and an example', 'Stability, with a reason and an example', 'Retrenchment, with its purpose and an example'],
});

const roots = (f: Firm): Part => ({
  ask: `(b) A strategy can start from the surroundings of a firm, from its strengths or from the values of those in power. Explain each, with an example for ${f.name}. (3 marks)`,
  title: '(b) Fit, stretch and values',
  points: [
    `**Fit with the surroundings.** The firm sees a change outside and adapts to it. Example: ${f.fit}.`,
    `**Stretch of strengths.** The firm starts from what it can do especially well and opens a new field with it. Example: ${f.stretch}.`,
    `**Values and expectations of those in power.** Two firms in the same position may decide differently, because their owners or managers hold different things dear. Example: ${f.values}.`,
  ],
  guide: ['Fit: answer to a change outside, with an example', 'Stretch: new use of a strength, with an example', 'Values of owners or managers, with an example'],
});

export const effectsUnit = sceneUnit<Firm>('S01', 3, {
  title: 'What follows from a strategic decision',
  asks: 'Four consequences of a strategic decision, then three points on the blocks of an advantage, on the directions of corporate strategy or on fit, stretch and values',
  scenes: FIRMS,
  opening: (f) => f.opening,
  first: effects,
  seconds: [blocks, directions, roots],
  own: (f) => [f.complex, f.unsure, f.together, f.ties, f.inside],
  watch: [
    'Part (a) asks what follows from the decision. A list of its marks, such as “long term”, answers another question.',
    'Where a question asks for any three, a fourth one not shown here earns the mark just as well.',
    'Your own examples are welcome if they suit the firm in the case.',
  ],
});
