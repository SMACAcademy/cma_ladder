/** S11.d1: one business strategy carried into four functions; then formulating and implementing, just-in-time, or customers who leave. */
import { sceneUnit, type Part } from './S01.kit';

interface Firm {
  name: string;
  opening: string;
  /** What it wants to win by, as a noun phrase. */
  win: string;
  /** A fitting step in each function, with its reason. */
  prod: string;
  supply: string;
  mark: string;
  hr: string;
  /** One step that is still a choice, one that carries it out. */
  choose: string;
  act: string;
  /** Just-in-time: the input, what is saved, the danger, the remedy. */
  input: string;
  danger: string;
  remedy: string;
  /** Customers who leave: what winning costs, why they go, what to change. */
  winning: string;
  why: string;
  change: string;
}

const FIRMS: Firm[] = [
  {
    name: 'Chenab Spectacles', opening: 'Chenab Spectacles sells glasses in 60 towns. Rivals need ten days for a pair. The board has decided to win by speed: every pair within 24 hours. Frames come from one maker abroad. One customer in three goes elsewhere for the next pair.',
    win: 'speed', prod: 'small grinding rooms in each region instead of one large plant, because the way to the customer must be short', supply: 'a stock of the hundred most common lenses in every region, because a missing lens would break the promise', mark: 'to advertise the 24 hours to people who cannot do without their glasses, because they value speed most', hr: 'to train opticians in both testing and grinding and to reward each shop as a team for punctual pairs, because nobody should wait for a colleague',
    choose: 'the board weighs whether to win by speed or by price', act: 'the grinding rooms are built and opticians are trained', input: 'frames', danger: 'a strike at the one maker abroad would leave all 60 shops without frames', remedy: 'a second maker nearer home and a small stock of the best-selling frames',
    winning: 'advertising, the first eye test and an opening discount', why: 'a third of the customers are lost before the second pair', change: 'remind customers after two years and ask those who left what annoyed them',
  },
  {
    name: 'Sharada Notebooks', opening: 'Sharada Notebooks makes school notebooks. Shops see hardly any difference between makers. The board has decided to win by the lowest cost in the trade. Paper comes from one mill by the shipload and lies in the store for ten weeks. A quarter of the shops change their supplier each year.',
    win: 'the lowest cost', prod: 'two standard sizes on fast lines that run for days, because every changeover costs time and paper', supply: 'weekly deliveries of paper under a yearly contract, because ten weeks of stock tie up money and room', mark: 'to sell to large chains and to school offices with fixed orders, because few large orders cost less to win and to serve', hr: 'to train operators to mend their machines themselves and to pay a team bonus for little waste, because standstill and waste are the largest avoidable costs',
    choose: 'the board weighs whether to win by cost or by finer paper', act: 'the lines are set up and yearly contracts are signed', input: 'paper', danger: 'a breakdown at the one mill would stop the lines just before the school year', remedy: 'a contract with a second mill and a larger stock in the two months before school begins',
    winning: 'visits by sellers, samples and a discount on the first order', why: 'every fourth shop is lost each year', change: 'ask the shops that left whether price, delays or torn covers were the reason, and remove it',
  },
  {
    name: 'Malhar Instruments', opening: 'Malhar Instruments builds sitars and tablas. Cheap imports have flooded the market. The board has decided to win by instruments that are fitted to each player. Seasoned wood comes from one forest. Four out of ten buyers of a first instrument never return for the second.',
    win: 'instruments fitted to each player', prod: 'benches at which one maker follows an instrument from start to end, because each piece differs and a line would be of no use', supply: 'a store of well-seasoned wood of many kinds, because a player’s wish cannot wait three years for the wood to dry', mark: 'to invite players and teachers to the workshop and to ask a high price, because these buyers look for sound and not for a bargain', hr: 'to hire people with a good ear, to let masters train them for years, and to reward sound and not speed, because skill makes the difference',
    choose: 'the board weighs whether to fight the imports on price or on fit', act: 'benches are rearranged and masters begin to train apprentices', input: 'strings and pegs', danger: 'a late parcel of strings would hold up instruments that are otherwise ready', remedy: 'two suppliers of strings and a box of the common sizes at hand',
    winning: 'concerts, a free first tuning and long talks at the workshop', why: 'four buyers in ten never return', change: 'offer a yearly check of the instrument and ask lost buyers what they missed',
  },
  {
    name: 'Triveni Clean', opening: 'Triveni Clean cleans hospitals. Three hospitals have closed wards because of infections. The board has decided to win by proven safety: every room is tested after cleaning. The testing strips come from a single laboratory. Each year a fifth of the hospitals change their cleaning firm.',
    win: 'proven safety', prod: 'a fixed method for each kind of room with a test at the end, because safety must not depend on the mood of the day', supply: 'a safe reserve of agents and testing strips in each hospital, because no room may be handed over without a test', mark: 'to sell to hospitals with operating theatres and to show them the test results, because safety is worth most to them', hr: 'to train each cleaner in hygiene before the first day and to reward teams for rooms that pass at once, because the work is only as safe as the person who does it',
    choose: 'the board weighs whether to serve hospitals or offices', act: 'cleaners are trained and the tests are brought in ward by ward', input: 'testing strips', danger: 'if the laboratory fails to deliver for two days, no room can be released', remedy: 'a second laboratory and a reserve for one week',
    winning: 'long talks, a trial month and the training for each new house', why: 'every fifth hospital leaves each year', change: 'meet each hospital every quarter and ask those that left for their reasons',
  },
  {
    name: 'Zanskar Boots', opening: 'Zanskar Boots makes boots for mountain guides. A large rival sells at half the price. The board has decided to win by a sole that lasts ten years. The rubber comes from one plantation. Half of the guides who try the boot buy another brand next time, as repairs take six weeks.',
    win: 'a sole that lasts', prod: 'slow pressing and a test of each tenth sole on a machine, because the promise stands or falls with the sole', supply: 'fixed quality limits and regular checks at the plantation, because poor rubber cannot be made good later', mark: 'to let well-known guides wear the boots and to give a ten-year guarantee, because guides trust guides', hr: 'to hire careful workers, to train them in testing, and never to pay by the number of pairs, because haste ruins the sole',
    choose: 'the board weighs whether to cut the price or to make the boot last', act: 'the presses are bought and the workers learn to test', input: 'laces and eyelets', danger: 'a missing eyelet worth two rupees could stop a pair worth thousands', remedy: 'a small reserve of these cheap parts, as holding them costs next to nothing',
    winning: 'free trial pairs, visits to mountain schools and advertising', why: 'every second guide changes the brand', change: 'cut the time for repairs from six weeks to one, as this is what the guides complain of',
  },
  {
    name: 'Bela Bakes', opening: 'Bela Bakes sells bread in one city. Supermarkets offer bread for less. The board has decided to win by freshness: no loaf older than four hours. Flour comes twice a month from one mill. Of the households that subscribe to daily bread, 40% stop within a year.',
    win: 'freshness', prod: 'small ovens in the shops that bake every two hours, because bread from a distant plant cannot be fresh all day', supply: 'dough delivered to the shops at night and again at noon, because the ovens need it in small and frequent lots', mark: 'to print the hour of baking on each bag and to sell to families who eat at home, because they notice the difference', hr: 'to train shop staff to bake and to let them settle their shifts as a team, because the ovens must run from five in the morning until evening',
    choose: 'the board weighs whether to follow the supermarkets on price or to be fresher', act: 'ovens are installed and the staff learn to bake', input: 'flour', danger: 'a lorry that is a day late would leave the ovens cold and the promise broken', remedy: 'a second mill and a reserve of flour for three days, which keeps well',
    winning: 'leaflets, free loaves in the first week and the set-up of each delivery', why: 'four subscribers in ten stop within a year', change: 'ask by phone why they stopped and allow a pause during holidays',
  },
];

const functions = (f: Firm): Part => ({
  ask: `(a) State for each of the four functions (production, supply chain, marketing, human resources) one strategy that fits the aim of ${f.name}, with your reason. (4 marks)`,
  title: `(a) Four functional strategies for ${f.win}`,
  points: [
    `**Production strategy** settles how and where goods or services are made. For ${f.name} it means ${f.prod}.`,
    `**Supply chain strategy** settles the flow from the supplier to the user. Here it means ${f.supply}.`,
    `**Marketing strategy** settles which buyers to serve, and with which price, promotion and distribution. Here the firm has ${f.mark}.`,
    `**Human resource strategy** settles how people are found, trained, organised and rewarded. Here the firm has ${f.hr}.`,
  ],
  guide: ['Production: a step that serves the aim, with a reason', 'Supply chain: a step that serves the aim, with a reason', 'Marketing: a step that serves the aim, with a reason', 'Human resources: a step that serves the aim, with a reason'],
});

const halves = (f: Firm): Part => ({
  ask: `(b) Distinguish the formulation of a strategy from its implementation in three points, with an example of each from ${f.name}. (3 marks)`,
  title: '(b) Formulating and implementing',
  points: [
    `**Time and task.** Formulating places the forces before the action. Example: ${f.choose}. Implementing leads the forces during the action. Example: ${f.act}.`,
    '**Main question.** Formulating asks whether the aim is the right one, which is effectiveness. Implementing asks how to reach the aim with little waste, which is efficiency.',
    '**People and skills.** Formulating is a work of thought by a few people who need intuition and analysis. Implementing needs many people, and so motivation, leadership and coordination.',
  ],
  guide: ['Before the action and during it, with an example of each', 'Effectiveness against efficiency', 'Few people and analysis against many people and leadership'],
});

const jit = (f: Firm): Part => ({
  ask: `(b) ${f.name} thinks of buying ${f.input} just in time. Explain what it would gain, what it would risk, and how to lower the risk. (3 marks)`,
  title: '(b) Buying just in time',
  points: [
    `**Gain.** Deliveries of ${f.input} would arrive at the time of need. Stock turns over faster, so less money is tied up and less room, handling and spoilage have to be paid for.`,
    `**Risk.** There is no buffer against late deliveries or a sudden rise in demand. Here ${f.danger}.`,
    `**Remedy.** The firm can keep most of the gain and lower the risk by ${f.remedy}. A lasting relation and steady plans also help suppliers to be punctual.`,
  ],
  guide: ['Gain: faster stock turnover, less money and room tied up', 'Risk: no buffer, with the danger in this case', 'Remedy that fits the case, such as a second source or a small reserve'],
});

const leaving = (f: Firm): Part => ({
  ask: `(b) Explain what the defection rate of customers is, why a high rate raises the cost of ${f.name}, and how the firm can lower it. (3 marks)`,
  title: '(b) Customers who leave',
  points: [
    `**Meaning.** The defection rate is the share of customers who go over to rivals in a year. It depends on how content they are. Here ${f.why}.`,
    `**Effect on cost.** Winning a customer costs money once, here for ${f.winning}. If the customer leaves soon, few sales share this cost, and praise that would have brought new customers is lost too.`,
    `**Remedy.** The firm must find out who has left and why, and change it for the others. Here it should ${f.change}.`,
  ],
  guide: ['Defection rate defined, with the figure or fact of the case', 'Cost of winning spread over few sales; lost recommendations', 'Find out the reasons and act on them, with a step for this case'],
});

export const functionsUnit = sceneUnit<Firm>('S11', 1, {
  title: 'One strategy in four functions',
  asks: 'A fitting strategy for production, supply chain, marketing and staff, then three points on implementing, on just-in-time or on customers who leave',
  scenes: FIRMS,
  opening: (f) => f.opening,
  first: functions,
  seconds: [halves, jit, leaving],
  own: (f) => [f.prod, f.supply, f.mark, f.hr],
  watch: [
    'A step that is good in general earns little. Say how it serves **the aim of this firm**.',
    'The four functions must not pull against one another, for example quick delivery and pay for the largest lots.',
    'Other steps are right as well if they fit the aim and the reason is sound.',
  ],
});
