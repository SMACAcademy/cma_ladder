/** S11.d3: the production strategy of a growing product; then the supply chain, the marketing strategy, or scarce water and energy. */
import { sceneUnit, type Part } from './S01.kit';

interface Plant {
  name: string;
  opening: string;
  /** The open question of production, as a noun phrase; the life cycle here; an idea from the shop floor; ready-made modules. */
  open: string;
  cycle: string;
  idea: string;
  module: string;
  /** Supply chain: a cost that can fall; stock that can shrink. */
  haul: string;
  stock: string;
  /** Marketing: the buyers and the way to them; a step for more volume; a step for loyal buyers. */
  buyers: string;
  volume: string;
  loyal: string;
  /** What is scarce: use less; another design or process; what has to be weighed. */
  less: string;
  other: string;
  weigh: string;
}

const PLANTS: Plant[] = [
  {
    name: 'Kaveri Scooters', opening: 'Kaveri Scooters builds electric scooters. Three years ago it made twenty a month by hand, each a little different. Now the design has settled, and 3,000 a month are ordered. The manager says: “We need one long line on which nobody has to think.” Batteries arrive by the shipload and lie in the store for two months. Washing the frames before painting takes much water.',
    open: 'whether to go on building at benches or to set up a line, and whether to make batteries itself', cycle: 'benches were right for twenty scooters of changing design, while 3,000 of one design call for a line', idea: 'painters could point out which frames always come with the same scratch, and why', module: 'wheels, seat and handlebar could arrive as finished groups, so that five seats and four colours make twenty kinds',
    haul: 'frames travel to a paint shop in another town and back', stock: 'batteries for two months lie in the store', buyers: 'people who ride to work in towns and want a low cost for each kilometre', volume: 'a clear price for a scooter with its battery wins buyers who still hesitate', loyal: 'a free check after a year and a fair price for the old battery bring buyers back',
    less: 'the water from washing the frames can be cleaned and used again', other: 'a dry paint that sticks without washing would need hardly any water', weigh: 'a plant for cleaning water costs money at once, while the saving comes over years',
  },
  {
    name: 'Tapti Desks', opening: 'Tapti Desks makes desks for schools. It began with single orders for a few schools, and each head could name a size. Now two states order the same desk in tens of thousands. The owner wants to buy the fastest saw on the market and to let each worker do one cut all day. Wood is carted across the country three times before a desk is finished. Offcuts are burnt.',
    open: 'which machines to buy and whether to cut, paint and assemble at one place', cycle: 'single orders called for tools that can do anything, while tens of thousands of like desks pay for special machines', idea: 'the workers at the saw could show how a board has to be laid to leave less waste', module: 'tops and frames could be made separately and joined shortly before delivery, so that three frames and four tops serve every class',
    haul: 'wood is carted across the country three times', stock: 'finished desks wait for months until a school has room', buyers: 'school offices that look for a low price and a desk that lasts', volume: 'an offer for all schools of a district brings orders that fill the machines', loyal: 'spare parts for ten years bring a school back when it grows',
    less: 'boards can be cut by a plan that leaves fewer offcuts', other: 'tops pressed from offcuts would need less fresh wood', weigh: 'pressed tops must bear as much as whole wood, or the saving is lost in complaints',
  },
  {
    name: 'Amrit Stoves', opening: 'Amrit Stoves makes cooking stoves that burn little wood. The first models were changed after every visit to a village. Now one model is praised everywhere, and a relief agency asks for 50,000. The foreman says: “From now on, workers should work and leave the thinking to me.” Clay comes from five pits, each with a carrier of its own. The kilns burn day and night.',
    open: 'how many kilns to build, and whether to have them near the pits or near the buyers', cycle: 'the early models needed small lots, as each visit led to a change, while 50,000 of one model can run in large lots', idea: 'the workers at the kiln could tell by the sound which stoves will crack, and what the clay lacks', module: 'grate, body and pot rest could be made as separate parts, so that one body fits small and large pots',
    haul: 'five carriers drive half-empty from five pits', stock: 'clay for a whole season is heaped up in the yard', buyers: 'families who cook with wood and have little money', volume: 'shows in village markets and payment in small parts bring in many buyers at once', loyal: 'a cheap new grate after two years keeps the stove in use and the name in good repute',
    less: 'the heat of a cooling kiln can dry the next load', other: 'a clay mix that hardens at lower heat would save fuel', weigh: 'the new mix has to be tried for months, as a stove that breaks costs more than the fuel saved',
  },
  {
    name: 'Barak Lanterns', opening: 'Barak Lanterns makes solar lanterns. In its first year it built each lantern to the wishes of a few clubs. Today shops order 8,000 a week, all of the same type. The works head plans to have every step laid down by the office. Parts come from forty suppliers, and there is always one that is missing. The cases are made of new plastic, which gets dearer each year.',
    open: 'how far to use automatic machines, and which parts to make itself', cycle: 'the wishes of a few clubs could be met by hand, while 8,000 like lanterns a week pay for automatic machines', idea: 'the people at the soldering table could show which joint fails most often and how to hold it better', module: 'lamp head, battery box and stand could be tested groups, so that a table lamp and a hanging lamp share two of the three',
    haul: 'forty suppliers send small parcels at high freight', stock: 'boxes of parts wait for the one that is missing', buyers: 'homes with long power cuts and shops that stay open after dark', volume: 'a lower price for whole streets that order together raises the number quickly', loyal: 'a repair service in each market town keeps buyers with the brand',
    less: 'thinner walls with ribs need less plastic and are as firm', other: 'cases of used plastic would do without most of the new material', weigh: 'used plastic varies in quality, so it needs more tests before moulding',
  },
  {
    name: 'Sone Filters', opening: 'Sone Filters makes filters for drinking water. In the beginning each filter was fitted to one well. Then a standard type was found that suits most homes, and demand has grown twentyfold. The board thinks of a fully automatic works that can make this one type only. Cartridges wait in the store for ten weeks on average. Testing uses more water than the staff drink in a year.',
    open: 'whether to tie the works to one type for years or to keep machines that can be changed over', cycle: 'fitting to one well was right at the start, while a type for most homes can be made in large lots at low cost', idea: 'the testers could report which seal leaks and try another way to press it in', module: 'one case could take cartridges for sand, iron or germs, so that each home gets the filter that its water needs',
    haul: 'cartridges are sent to a packer far away and return for delivery', stock: 'cartridges wait for ten weeks on average', buyers: 'families with children in places where the water makes people ill', volume: 'talks in schools and clinics raise the number sold and spread the cost of the works', loyal: 'a message when the cartridge is due keeps the filter clean and the buyer content',
    less: 'the water used for one test can serve for the next', other: 'a test with air would find a leak without any water', weigh: 'the air test must find the same leaks as before, as people drink from the filter',
  },
  {
    name: 'Pennar Prams', opening: 'Pennar Prams makes prams. When it started, each pram was sewn and welded for one family. Now chains of shops order 4,000 a month of the same frame but want many colours. The new head of production wants to follow old car works: one model, one colour, no talk. Fabric is bought once a year for all colours. The dye works lets coloured water run off, and the town has begun to complain.',
    open: 'how to make one frame in great number and still offer many colours', cycle: 'single prams for single families needed skilled hands, while 4,000 like frames a month pay for a welding line', idea: 'the sewers could propose a cut that needs one seam less', module: 'a common frame could be joined at the end with a cover in the colour that the shop has just ordered',
    haul: 'covers are sewn in one town and dyed in another', stock: 'fabric in all colours is bought for a whole year', buyers: 'young parents in towns who carry the pram up the stairs and want it light', volume: 'fixed yearly orders from chains fill the welding line', loyal: 'a seat that fits the same frame later on brings parents back for the second purchase',
    less: 'dyeing dark colours after light ones saves rinsing water', other: 'yarn that is coloured while it is made would need no dye bath', weigh: 'such yarn has to be ordered long before the shops name their colours',
  },
];

const production = (p: Plant): Part => ({
  ask: `(a) Work out a production strategy for ${p.name}: what it has to settle, how the life cycle of the product affects it, whether pure mass production or continuous improvement suits better, and what modules could do. (4 marks)`,
  title: '(a) A production strategy for a growing product',
  points: [
    `**What it settles.** Production strategy decides how and where goods are made: capacity, place, layout, degree of automation, and what the firm makes itself. Such choices bind a firm for years. Here it is open ${p.open}.`,
    `**Life cycle.** A new product still changes, so it is made in small lots with flexible tools. Once the design is settled and demand is large, efficiency counts more. Here ${p.cycle}.`,
    `**Continuous improvement.** In pure mass production, managers think and workers carry out. Costs are low, but faults are often passed on. In the approach of W. Edwards Deming, teams improve the work themselves. Here ${p.idea}.`,
    `**Modules.** Groups of parts are finished beforehand and brought to the line when they are needed. A few modules then make many variants without slowing the line. Here ${p.module}.`,
  ],
  guide: ['What production strategy settles, with the open question of the case', 'From flexible small lots to efficient large ones, applied to the case', 'Mass production against continuous improvement by teams, with an example', 'Modules joined at the end, with an example'],
});

const chain = (p: Plant): Part => ({
  ask: `(b) What is supply chain management? Show how ${p.name} could lower its costs and its need for capital by it. (3 marks)`,
  title: '(b) The supply chain',
  points: [
    '**Meaning.** Supply chain management guides the flow of materials and parts from the supplier through the works to the user. It looks at the whole way and not at each store by itself.',
    `**Lower costs.** Buying, transport and handling often make up a large part of all costs, so even a small cut is felt in the profit. Here ${p.haul}, and this can be avoided by better planning.`,
    `**Less capital.** Stock is money that lies still. Here ${p.stock}. Smaller and more frequent deliveries turn the stock over faster, so that less money and less room are needed. A small reserve guards against delays.`,
  ],
  guide: ['Flow from supplier to user, seen as a whole', 'Lower cost of transport, buying or handling, with an example', 'Faster stock turnover and less capital, with an example'],
});

const market = (p: Plant): Part => ({
  ask: `(b) What does a marketing strategy settle, and how can it help ${p.name} to lower the cost of each unit? (3 marks)`,
  title: '(b) Marketing and unit cost',
  points: [
    `**What it settles.** It settles which buyers to serve and how to win them: price, promotion, design of the product and distribution. Here the firm should turn to ${p.buyers}.`,
    `**Volume and experience.** More sales spread the fixed costs over more units, and a firm that makes more also learns more. Here ${p.volume}.`,
    `**Loyal buyers.** Winning a buyer costs money once. The more often the buyer returns, the less of this cost falls on each sale, and content buyers bring others along. Here ${p.loyal}.`,
  ],
  guide: ['Buyers, price, promotion, product and distribution, applied to the case', 'Volume lowers unit cost through fixed costs and experience', 'Loyal buyers spread the cost of winning them'],
});

const scarce = (p: Plant): Part => ({
  ask: `(b) Water, energy and raw materials become scarcer and dearer. Name two steps by which the production strategy of ${p.name} could respond, and say what has to be weighed. (3 marks)`,
  title: '(b) Producing with scarce means',
  points: [
    `**Use less in the present process.** The quickest step is to find waste and to use things twice. Here ${p.less}. Such steps cost little and lower the bill at once.`,
    `**Change design or process.** A larger gain comes from another way of making the product. Here ${p.other}. This needs research and time, so it belongs in the strategy and not in the daily plan.`,
    `**What has to be weighed.** Not every added cost can be passed on to the buyers. Here ${p.weigh}. On the other side stand stricter rules, a better name and safety if supplies run short.`,
  ],
  guide: ['Less use or repeated use in the present process, with an example', 'Another design or process, with an example', 'Cost now against saving, rules, name or safe supply'],
});

export const plantUnit = sceneUnit<Plant>('S11', 3, {
  title: 'Production for a growing product',
  asks: 'Production strategy, life cycle, continuous improvement and modules for a case, then three points on the supply chain, on marketing and unit cost or on scarce means',
  scenes: PLANTS,
  opening: (p) => p.opening,
  first: production,
  seconds: [chain, market, scarce],
  own: (p) => [p.open, p.cycle, p.idea, p.module],
  watch: [
    'Do not recommend flexible or efficient production in general. Say at which stage the product is.',
    'Continuous improvement does not mean less discipline: standards remain, but the workers help to better them.',
    'Tie each point to a fact from the case.',
  ],
});
