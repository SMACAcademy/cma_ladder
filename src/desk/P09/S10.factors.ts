/** S10.d3: the four sources of critical success factors found in a case, then the way from many alternatives to a few, or decentralised planning. */
import { sceneUnit, type Part } from './S01.kit';

interface Firm {
  name: string;
  opening: string;
  /** One factor from each source, as a clause after "Here". */
  trade: string;
  place: string;
  world: string;
  passing: string;
  /** Alternatives: one that serves a factor, one that serves none, and what the forecast must answer. */
  serves: string;
  drops: string;
  forecast: string;
  /** A plan made far from the facts, those who know them, and what the top gives. */
  tower: string;
  close: string;
  top: string;
}

const FIRMS: Firm[] = [
  {
    name: 'Dhruva Scooters', opening: 'Dhruva Scooters thinks about its next ten years. Nobody buys a scooter, of whatever make, without a workshop nearby. Dhruva is the only maker in the hills, and its buyers need strong brakes. The state has opened the market for electric scooters to private firms. The founder died in spring, and dealers ask who will lead the firm.',
    trade: 'every maker of scooters needs a dense net of workshops', place: 'as the only maker in the hills, Dhruva must excel in strong brakes', world: 'as the market for electric scooters has been opened, a sound electric model has become vital', passing: 'after the death of the founder, the firm must win back trust with a new head',
    serves: 'to train a hundred village mechanics in the repair of its scooters', drops: 'to sponsor a film festival in the capital', forecast: 'how many more scooters are sold where a workshop is near',
    tower: 'head office may order wide showrooms for hill towns where no such rooms exist', close: 'the dealers and mechanics in the hills', top: 'the aim of being first in the hills, the money for tools, and help with the figures',
  },
  {
    name: 'Reva Fisheries', opening: 'Reva Fisheries sells fresh fish and draws up a new strategy. All sellers of fresh fish have to keep it cold from the boat to the plate. Reva lies beside the only airport of the coast, and its buyers abroad count on fish within a day. A trade agreement has opened three new countries to Indian fish. Last month a newspaper wrote of spoilt fish in one Reva shop, and guests stay away.',
    trade: 'every seller of fresh fish must keep it cold from the boat to the plate', place: 'with its place beside the airport, Reva must be the quickest to reach buyers abroad', world: 'since three countries have been opened, papers and tests that are valid there have become vital', passing: 'after the report in the newspaper, the good name has to be repaired this season',
    serves: 'to build a cold store at the harbour with a glass wall for visitors', drops: 'to publish a cookery book', forecast: 'how much less fish is spoilt, and what guests then buy',
    tower: 'head office may order one time of delivery for all shops, although the boats come in with the tide', close: 'the boat crews and the heads of the shops', top: 'the aim of clean fish in every shop, the funds for the cold store, and advice on foreign rules',
  },
  {
    name: 'Vidya Books', opening: 'Vidya Books prints school books and reviews its strategy. In this trade any publisher must have its books in the shops when the school year begins. Vidya is the smallest of eight publishers and lives on books for tribal languages. A new education policy asks for lessons in the mother tongue. Two of the four editors have left for a rival within a month.',
    trade: 'every publisher of school books must deliver before the school year begins', place: 'as the smallest of eight, Vidya must be the best in books for tribal languages', world: 'as the new policy asks for lessons in the mother tongue, contact with the states has become vital', passing: 'after the loss of two editors, the firm must quickly find and keep good people',
    serves: 'to work out first readers in six more languages together with village teachers', drops: 'to move the office into a tower of glass', forecast: 'how many schools will order such readers in the next three years',
    tower: 'head office may plan a costly picture book although village schools have little money', close: 'the editors and the people who visit the schools', top: 'the aim of a book for each mother tongue, the funds for new readers, and help with the plan',
  },
  {
    name: 'Agni Fire Services', opening: 'Agni Fire Services sells and tests fire extinguishers and wants a new strategy. Whoever works in this trade has to hold a valid test mark, or nobody buys. Agni sits in the middle of a chemical park, where a fire of oil is the chief danger. New rules oblige every school in the country to have extinguishers. A family quarrel has split the firm in two, and customers mix up the two halves.',
    trade: 'every firm of this trade must hold a valid test mark', place: 'in the middle of a chemical park, Agni must know more than others about fires of oil', world: 'since every school must now have extinguishers, the power to serve many small customers has become vital', passing: 'after the split of the family firm, a name and a face of its own are needed at once',
    serves: 'to offer schools a yearly test and a lesson in the use of extinguishers', drops: 'to sell garden hoses as well', forecast: 'how many schools sign a contract and what a visit costs',
    tower: 'head office may promise schools a visit in the first week of June, when all of them are closed', close: 'the testers who call on schools and works', top: 'the aim of a safe school in each street, money for vans, and training in planning',
  },
  {
    name: 'Shalimar Hotels', opening: 'Shalimar Hotels owns nine houses and thinks about its future. Clean beds and safe doors are asked of every hotel, rich or simple. Shalimar’s houses all stand beside old forts, and its guests come for stories and music. Visas for guests from abroad have become easy to get. A storm has damaged two of its houses, and tour operators ask whether rooms will be ready.',
    trade: 'every hotel must offer clean beds and safe doors', place: 'with its houses beside old forts, Shalimar must excel in stories and music', world: 'as visas are now easy to get, staff who speak foreign languages have become vital', passing: 'after the storm, the two houses have to be repaired quickly and visibly',
    serves: 'to train local guides who tell the story of each fort in three languages', drops: 'to open a chain of car parks', forecast: 'how many more nights guests stay because of the evenings at the fort',
    tower: 'head office may ask all nine houses for the same evening, although each fort has its own story', close: 'the house managers and their guides', top: 'the aim of being the first choice for guests who love history, funds for the houses, and a common booking system',
  },
];

const sources = (f: Firm): Part => ({
  ask: `(a) Critical success factors have four main sources. Explain each source and name the factor that comes from it at ${f.name}. (4 marks)`,
  title: '(a) Four sources of critical success factors',
  points: [
    `**Structure of the industry.** Some factors follow from the nature of the trade and hold for each firm in it. Here ${f.trade}.`,
    `**Strategy, position and place of the firm.** Other factors follow from what sets this firm apart: its way to compete, its rank among rivals or its location. Here ${f.place}.`,
    `**General environment.** Changes in laws, policy, the economy or society can make something vital that did not matter before. Here ${f.world}.`,
    `**Passing situations.** An event in the life of the firm can make a task decisive for a time. The factor ends when the task is done. Here ${f.passing}.`,
  ],
  guide: ['Structure of the industry, with the factor of the case', 'Strategy, position or place of the firm, with the factor of the case', 'General environment, with the factor of the case', 'Passing situation, with the factor of the case'],
});

const narrow = (f: Firm): Part => ({
  ask: `(b) What are critical success factors, and how can ${f.name} use them to get from many strategic alternatives to a few? (3 marks)`,
  title: '(b) From many alternatives to a few',
  points: [
    '**Meaning.** Critical success factors are the few features that a group of customers values most. The firm must excel in them if it wants to do better than its rivals.',
    `**Sift the alternatives.** Each course of action is held against these factors. The plan ${f.serves} serves them and is kept. The plan ${f.drops} does nothing for them and can be dropped early.`,
    `**Study what is left.** The options that serve the factors are analysed with a forecast of their outcome. Here the forecast must show ${f.forecast}. Only then does the firm choose.`,
  ],
  guide: ['Meaning: valued by customers, firm must excel', 'Alternatives are sifted by the factors, with examples', 'The rest is analysed with a forecast of the outcome'],
});

const spread = (f: Firm): Part => ({
  ask: `(b) The board wants to write the new strategy alone, behind closed doors. Explain what is wrong with this “ivory tower”, and how ${f.name} could plan in a decentralised way. (3 marks)`,
  title: '(b) From the ivory tower to decentralised planning',
  points: [
    `**The danger of the ivory tower.** Top managers who plan alone may know little of daily work, so their plan can do more harm than good. For example, ${f.tower}.`,
    `**Those close to the facts plan.** Managers of units and functions should do much of the planning, as they see problems and chances first. Here ${f.close} should take part.`,
    `**The top sets the frame and helps.** It does not become idle. It gives broad goals, resources and support. Here it could give ${f.top}.`,
  ],
  guide: ['Ivory tower: plan without knowledge of daily work, with an example', 'Units and functions take part in the planning, with an example', 'Role of the top: broad goals, resources and help, with an example'],
});

export const factorsUnit = sceneUnit<Firm>('S10', 3, {
  title: 'Critical success factors and their sources',
  asks: 'Four sources found in a case, then the way from many alternatives to a few, or decentralised planning',
  scenes: FIRMS,
  opening: (f) => f.opening,
  first: sources,
  seconds: [narrow, spread],
  own: (f) => [f.trade, f.place, f.world, f.passing],
  watch: [
    'Ask for whom the factor holds: for **every** firm of the trade, or only for **this** firm.',
    'A passing situation is a task for some months or years. Do not mix it up with a lasting change in the environment.',
    'A critical success factor is not just anything that the firm does well. Customers must value it.',
  ],
});
