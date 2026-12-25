/** S07.d3: four barriers to entry found in a case, then the risk of entry and the state, or when buyers or suppliers are powerful. */
import { sceneUnit, type Part } from './S01.kit';

interface Trade {
  name: string;
  /** 'the makers of lifts' */
  many: string;
  opening: string;
  /** The four barriers, in the words of the case. */
  scale: string;
  brand: string;
  cost: string;
  change: string;
  /** Who could come in, what it would do, and a rule of the state. */
  outsider: string;
  harm: string;
  rule: string;
  /** Buyers and suppliers: three circumstances each, as "if …". */
  buyChoice: string;
  buyShare: string;
  buySelf: string;
  supFew: string;
  supSmall: string;
  supEnter: string;
}

const TRADES: Trade[] = [
  {
    name: 'Kiran Lifts', many: 'the makers of lifts', opening: 'Kiran Lifts is one of four makers of lifts in the country. Each makes thousands of lifts a year and spreads the cost of its works over them. Builders ask for these four names, because people trust them with their lives. The four know from forty years of practice how to set a lift within three days. Once a lift hangs in a house, only its maker’s parts fit, and another make would mean a new shaft.',
    scale: 'each of the four spreads the cost of its works over thousands of lifts, which a beginner with fifty lifts cannot do', brand: 'builders ask for the four known names, because people trust them with their lives', cost: 'forty years of practice let the four set a lift within three days, whatever the size of a newcomer', change: 'another make would need a new shaft and new parts',
    outsider: 'a maker of cranes that knows motors and steel ropes', harm: 'builders would have a fifth bid for each house, and the price of a lift would come down', rule: 'require a safety permit that only makers with ten years of practice can get',
    buyChoice: 'builders can ask all four makers for a bid before the shaft is planned', buyShare: 'one large builder orders a third of all lifts', buySelf: 'the largest builder threatens to set up a lift works of its own',
    supFew: 'only two works roll the steel rope that holds a lift', supSmall: 'the rope works earn nearly all their money with bridges and cranes', supEnter: 'the maker of motors threatens to build whole lifts',
  },
  {
    name: 'Lekha Software', many: 'the makers of hospital software', opening: 'Lekha Software sells programs to hospitals. It shares the market with two other firms. A program costs crores to write, but each further copy costs next to nothing. Doctors prefer the names that they learnt to use as students. The three firms own files on rare illnesses that nobody else may use. A hospital that wants to change its program has to copy all its records and train its staff again.',
    scale: 'the cost of writing a program is spread over hundreds of hospitals, while a newcomer has few to share it', brand: 'doctors prefer the names that they learnt to use as students', cost: 'the three firms own files on rare illnesses that nobody else may use', change: 'a hospital would have to copy all its records and train its staff again',
    outsider: 'a firm that writes programs for banks', harm: 'the three would have to lower their yearly fees or offer more for the same fee', rule: 'demand that programs for patients’ records be tested and licensed',
    buyChoice: 'a new hospital has no program yet and can let all three firms bid', buyShare: 'a chain of ninety hospitals signs a single contract for all of them', buySelf: 'the chain has engineers who could write a program for its own use',
    supFew: 'only a few engineers understand both medicine and programs', supSmall: 'the owner of the data centre serves banks and earns little from hospital programs', supEnter: 'the owner of the data centre begins to offer a hospital program',
  },
  {
    name: 'Garuda Tyres', many: 'the makers of tyres', opening: 'Garuda Tyres is one of five large makers of truck tyres. The machines are so dear that only works with a million tyres a year reach a low cost. Drivers swear by the old names and tell their sons to do the same. The five have contracts for the best rubber gardens in the south for twenty years. Fleet owners get free care of their tyres at the maker’s stations and would lose it with another make.',
    scale: 'only works with a million tyres a year reach a low cost, and nobody starts with so many', brand: 'drivers swear by the old names and hand this liking on to their sons', cost: 'the five have tied the best rubber gardens to themselves for twenty years', change: 'fleet owners would lose the free care of their tyres at the maker’s stations',
    outsider: 'a large maker of rubber boots', harm: 'more tyres would be offered to the same fleets, and discounts would grow', rule: 'let tyres be sold only after a test that takes three years',
    buyChoice: 'a truck works can fit the tyres of any of the five makers', buyShare: 'two truck works together take half of the output of a tyre maker', buySelf: 'a truck works says that it could press tyres in an empty hall of its own',
    supFew: 'nothing can take the place of natural rubber in a truck tyre, and few gardens grow it', supSmall: 'the maker of steel cord sells most of it to builders of bridges', supEnter: 'the rubber growers plan a tyre works that they would own together',
  },
  {
    name: 'Amber Teas', many: 'the packers of tea', opening: 'Amber Teas packs tea for shops all over India. Six packers fill nine tenths of the packets. They buy tea by the shipload, and one advertisement of theirs serves a whole country. Families have drunk the same tea since the days of the grandparents. The tasters of the six mix leaves by secret rules that keep the taste the same with cheaper leaves. Shops receive free shelves from their packer and must give them back if they change to another.',
    scale: 'the six buy by the shipload, and one advertisement serves a whole country', brand: 'families have drunk the same tea since the days of the grandparents', cost: 'secret rules of mixing give the same taste with cheaper leaves', change: 'shops would have to give back the free shelves and buy new ones',
    outsider: 'a maker of biscuits whose vans already call at every shop', harm: 'the six would have to spend more on advertising and give shops a better margin', rule: 'allow only packers with a laboratory of their own to sell tea',
    buyChoice: 'a chain of shops can put any of six teas at the height of the eye', buyShare: 'three chains of shops sell most of the packets of one packer', buySelf: 'a chain sells tea under its own name in place of the packer’s brand',
    supFew: 'only eleven gardens grow the leaf that gives the tea its colour', supSmall: 'these gardens sell most of their leaf abroad', supEnter: 'the gardens begin to pack their own tea and sell it on the internet',
  },
  {
    name: 'Sagar Ferries', many: 'the ferry lines', opening: 'Sagar Ferries and two other lines carry people and cars to a group of islands. Their large ships spread the cost of a crossing over 400 guests. Islanders trust the three lines, as they have sailed safely through forty monsoons. The lines hold the only deep berths in the harbour by leases that run for thirty years. Islanders with a yearly pass travel at half price, and they lose the rest of the pass if they go over to another line.',
    scale: 'large ships spread the cost of a crossing over 400 guests, while a small boat has twenty', brand: 'islanders trust the lines that have sailed safely through forty monsoons', cost: 'the three lines hold the only deep berths by leases for thirty years', change: 'islanders would lose the rest of their yearly pass',
    outsider: 'a line that runs river boats and owns two ships', harm: 'fares would fall on the busiest crossings, and the old lines would sail with empty seats', rule: 'give licences for the crossing to three lines only',
    buyChoice: 'guests without a pass can walk from one ticket window to the next', buyShare: 'one tour operator fills a third of the seats in summer', buySelf: 'the tour operator thinks aloud about buying a ship',
    supFew: 'only one yard on this coast can repair such ships', supSmall: 'the yard lives on work for the navy and needs no ferries', supEnter: 'the yard could run a ferry with a ship that it has built itself',
  },
];

const four = (t: Trade): Part => ({
  ask: `(a) Name and explain four barriers to entry that protect ${t.many} in this case. (4 marks)`,
  title: '(a) Four barriers to entry',
  points: [
    `**Economies of scale.** The cost of a unit falls as output grows. A newcomer must start large at a high risk, or start small with a higher cost. Here ${t.scale}.`,
    `**Brand loyalty.** Buyers prefer a known name, so a newcomer has to spend much before it is even tried. Here ${t.brand}.`,
    `**Absolute cost advantage.** Know-how, control of an input or cheap funds give established firms lower costs that do not depend on size. Here ${t.cost}.`,
    `**Switching costs of customers.** A change costs customers time, trouble or money, so they stay even if the newcomer is a little better. Here ${t.change}.`,
  ],
  guide: ['Economies of scale, explained and found in the case', 'Brand loyalty, explained and found in the case', 'Absolute cost advantage, explained and found in the case', 'Switching costs, explained and found in the case'],
});

const risk = (t: Trade): Part => ({
  ask: `(b) Explain who is a potential competitor of ${t.name}, what its entry would mean for profits, and how the state can become a barrier to entry. (3 marks)`,
  title: '(b) The risk of entry, and the state as a barrier',
  points: [
    `**Potential competitor.** This is a firm that is not in the industry today but has the means to come in if it wishes. Here it could be ${t.outsider}.`,
    `**Meaning for profits.** New entrants bring more supply and fight for a share, so prices fall or costs rise. Here ${t.harm}. The higher the barriers, the weaker this force.`,
    `**Government regulation.** The state can keep outsiders away by licences, tests or bans. For example, it could ${t.rule}. When such a rule ends, newcomers arrive and rivalry grows.`,
  ],
  guide: ['Potential competitor: outside today, able to enter, with an example', 'Entry presses prices and profits, and barriers weaken the threat', 'Regulation as a barrier, with an example and the effect of its end'],
});

const buyers = (t: Trade): Part => ({
  ask: `(b) Barriers to entry do not protect a trade against its buyers. Explain three circumstances in which the buyers of ${t.many} would be powerful, with an example of each. (3 marks)`,
  title: '(b) When buyers are powerful',
  points: [
    `**Choice at little cost.** Buyers who can easily go to another seller play one off against the other. It is so when ${t.buyChoice}.`,
    `**Large orders.** If a buyer takes a large part of the output, the seller cannot afford to lose it. It would be so if ${t.buyShare}.`,
    `**Threat to do it themselves.** Buyers who could enter the trade and serve their own needs can press the price down. It would be so if ${t.buySelf}.`,
  ],
  guide: ['Choice among sellers and low cost of changing, with an example', 'Large quantities or a large share of the orders, with an example', 'Threat to make the product themselves, with an example'],
});

const suppliers = (t: Trade): Part => ({
  ask: `(b) Barriers to entry do not protect a trade against its suppliers. Explain three circumstances in which the suppliers of ${t.many} would be powerful, with an example of each. (3 marks)`,
  title: '(b) When suppliers are powerful',
  points: [
    `**Few substitutes for a vital input.** The trade cannot do without the input and finds it with few sellers, so it has to pay the price asked. It would be so if ${t.supFew}.`,
    `**The trade matters little to them.** Suppliers who earn their money elsewhere need not give way. It would be so if ${t.supSmall}.`,
    `**Threat to enter the trade.** Suppliers can use their input to make the finished product or service and become rivals. It would be so if ${t.supEnter}.`,
  ],
  guide: ['Vital input with few substitutes, with an example', 'The trade is no important customer of theirs, with an example', 'Threat to enter the trade themselves, with an example'],
});

export const entryUnit = sceneUnit<Trade>('S07', 3, {
  title: 'Barriers to entry',
  asks: 'Four barriers found in a case, then the risk of entry and the state, or when buyers or suppliers are powerful',
  scenes: TRADES,
  opening: (t) => t.opening,
  first: four,
  seconds: [risk, buyers, suppliers],
  own: (t) => [t.scale, t.brand, t.cost, t.change],
  watch: [
    'Brand loyalty is a **liking**. Switching costs hold customers even if they do not like the firm.',
    'Economies of scale depend on **size**. An absolute cost advantage would stay even if the newcomer were just as large.',
    'High barriers help the firms **inside** the industry. They weaken the threat of new entrants, not the other four forces.',
  ],
});
