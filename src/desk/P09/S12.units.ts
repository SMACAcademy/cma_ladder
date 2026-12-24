/** S12.d2: one strategic business unit or two? Then the use and limits of units, a strategy for each, or a project team. */
import { sceneUnit, type Part } from './S01.kit';

interface House {
  name: string;
  opening: string;
  /** The two businesses. */
  a: string;
  b: string;
  customers: string;
  channel: string;
  skills: string;
  /** How each should compete. */
  wayA: string;
  wayB: string;
  /** What one common strategy would spoil. */
  spoil: string;
  /** A split that would go too far. */
  toofar: string;
  /** A task for a project team, whom it needs, what must be saved at its end. */
  task: string;
  crew: string;
  keep: string;
}

const HOUSES: House[] = [
  {
    name: 'Pampa Paper', opening: 'Pampa Paper has one division, “Paper”. It sells copying paper to offices through wholesalers, where price decides and two giants are the rivals. In the same works it makes hand-made paper for artists, which it sells at fairs in talks with each painter; its rivals are three small workshops. One manager leads both with one plan: “Grow by low prices.”',
    a: 'copying paper', b: 'hand-made paper', customers: 'offices look at the price, and artists look at the feel of the sheet', channel: 'copying paper goes through wholesalers against two giants, and hand-made paper is sold at fairs against three small workshops', skills: 'copying paper needs large, quick machines and low cost, and hand-made paper needs skilled hands and talks with artists',
    wayA: 'the lowest cost through long runs and few kinds', wayB: 'a special product at a high price, made for each painter', spoil: 'low prices would tell artists that the hand-made paper is nothing special', toofar: 'one unit for each colour of paper',
    task: 'the move of the paper works to a new site', crew: 'engineers, buyers, accountants and people from both businesses', keep: 'how the old machines were dismantled without damage',
  },
  {
    name: 'Yamuna Uniforms', opening: 'Yamuna Uniforms has one division, “Clothing”. It sews school uniforms in lots of 10,000 for state tenders, where the lowest bid wins and large mills are the rivals. It also designs clothes for hotel staff, which it sells by visits to hotel owners; there, two design houses compete. One manager leads both and asks everywhere: “Can it be done more cheaply?”',
    a: 'school uniforms', b: 'hotel clothing', customers: 'the state buys by the lowest bid, and hotel owners want a look that guests remember', channel: 'school uniforms are sold by tender against large mills, and hotel clothing by visits against two design houses', skills: 'uniforms need cheap buying and full machines, and hotel clothing needs ideas and advice',
    wayA: 'the lowest cost through large lots and exact planning', wayB: 'design and advice that hotels are ready to pay for', spoil: 'constant saving would drive away the designers on whom the hotel business rests', toofar: 'one unit for each size of shirt',
    task: 'a new computer system for cutting and stock', crew: 'cutters, sellers, IT people and accountants', keep: 'which faults came up in the first weeks and how they were removed',
  },
  {
    name: 'Kosi Biscuits', opening: 'Kosi Biscuits has one division, “Baking”. Its brand “Kosi Gold” is advertised on television and meets four well-known brands. It also bakes plain biscuits that a supermarket chain sells under its own name; there, it competes with nine nameless bakeries for a yearly contract. The shoppers are often the same. One manager leads both and spends half of the advertising money on each.',
    a: 'the brand Kosi Gold', b: 'the house label', customers: 'shoppers choose the brand by its name, while for the house label the chain itself is the customer to be won', channel: 'both stand on shelves, but the brand fights four known names and the house label fights nine nameless bakeries for a contract', skills: 'the brand needs ideas and advertising, and the house label needs the lowest cost and punctual supply',
    wayA: 'a strong name, new tastes and steady advertising', wayB: 'the lowest cost and reliable supply to one large buyer', spoil: 'advertising money for the house label is wasted, as it wins no contract', toofar: 'one unit for each kind of biscuit',
    task: 'the launch of a biscuit for diabetics', crew: 'bakers, a doctor, sellers and lawyers', keep: 'what the doctors and testers said about each recipe',
  },
  {
    name: 'Tista Travel', opening: 'Tista Travel has one division, “Journeys”. It sells the same three-day bus tour to thousands of guests on the internet, where ten portals compete on price. It also plans single journeys for scientists, who are visited in person; its only rival is an office in the capital. One manager leads both and has fixed one rule: “No talk with a guest may last longer than four minutes.”',
    a: 'bus tours', b: 'journeys for scientists', customers: 'guests of the bus tour want a low price, and scientists want a plan that fits their work', channel: 'bus tours are sold on the internet against ten portals, and journeys for scientists in person against one office', skills: 'bus tours need full buses and a quick website, and journeys for scientists need knowledge of places and patience',
    wayA: 'the lowest price through full buses and a standard tour', wayB: 'tailored plans and advice at a price that covers the time', spoil: 'the four-minute rule makes good advice for scientists impossible', toofar: 'one unit for each destination',
    task: 'the arrangement of a congress with 2,000 guests', crew: 'planners, IT people, drivers and cooks', keep: 'which hotels and which firms kept their word',
  },
  {
    name: 'Netravati Pumps', opening: 'Netravati Pumps has one division, “Pumps”. It makes one small pump in huge numbers for dealers in 30 countries; its rivals are makers from abroad with low prices. It also builds single large pumps for waterworks, after months of talks with engineers, against two old engineering firms. One manager leads both and pays all sellers by the number of pumps sold.',
    a: 'small pumps', b: 'large pumps', customers: 'dealers want a cheap standard pump, and waterworks want a pump for their own river', channel: 'small pumps go through dealers in 30 countries against cheap makers, and large pumps are sold in talks against two engineering firms', skills: 'small pumps need scale and quick lines, and large pumps need engineers who can design and advise',
    wayA: 'scale: one standard pump at a low cost for the whole world', wayB: 'tailored design, trust and service for many years', spoil: 'pay by the number of pumps makes sellers avoid the long talks with waterworks', toofar: 'one unit for each of the 30 countries, although dealers and rivals are alike everywhere',
    task: 'the building of one very large pump for a dam', crew: 'designers, welders, buyers and a lawyer', keep: 'the drawings, the test results and the mistakes of the first weeks',
  },
  {
    name: 'Uttara Learning', opening: 'Uttara Learning has one division, “Courses”. It sells recorded lessons to pupils by phone app, where price and reach decide and many apps compete. It also trains the engineers of large works on the spot, after talks with their heads; two consulting firms are its rivals. One manager leads both and judges both by the number of new users a month.',
    a: 'recorded lessons', b: 'training for works', customers: 'pupils want cheap lessons at any hour, and works want engineers who can handle their machines', channel: 'lessons are sold through an app against many other apps, and training in talks against two consulting firms', skills: 'lessons need a good app and well-known teachers, and training needs experts who know the machines',
    wayA: 'reach: one recording for lakhs of pupils at a small fee', wayB: 'depth: training made for one works at a high fee', spoil: 'counting new users a month makes training look like a failure, though each works pays for years', toofar: 'one unit for each school subject',
    task: 'the making of a new series of lessons before the exam season', crew: 'teachers, camera staff, programmers and sellers', keep: 'the scripts and the list of questions that pupils asked',
  },
];

const compare = (h: House): Part => ({
  ask: `(a) What is a strategic business unit? Examine by market and by capability whether ${h.a} and ${h.b} belong to one unit or to two. (4 marks)`,
  title: '(a) One unit or two?',
  points: [
    `**Meaning.** A strategic business unit is a part of a firm with an outside market that differs from those of the other units, so that it needs a strategy of its own. At ${h.name} there are two businesses to compare.`,
    `**Market: customers.** The question is whether both serve the same kind of buyer. Here ${h.customers}.`,
    `**Market: channels and rivals.** The question is whether both reach the buyer in the same way and against the same firms. Here ${h.channel}.`,
    `**Capabilities and result.** Here ${h.skills}. So there are two units, although the chart shows a single division. A unit is formed for making strategy and need not be a box on the chart.`,
  ],
  guide: ['Meaning: part of a firm with its own market and strategy', 'Customers compared with facts from the case', 'Channels and rivals compared with facts from the case', 'Capabilities compared, and a clear conclusion'],
});

const strategies = (h: House): Part => ({
  ask: `(b) Propose a way to compete for each of the two units of ${h.name}, and explain what a single plan for both would spoil. (3 marks)`,
  title: '(b) A strategy for each unit',
  points: [
    `**Strategy for ${h.a}.** The unit should aim at ${h.wayA}. This is what its buyers look for and what its rivals offer.`,
    `**Strategy for ${h.b}.** The unit should aim at ${h.wayB}. Its buyers will pay for this, and large rivals find it hard to copy.`,
    `**Why not one plan?** The two ways of competing contradict each other. Here ${h.spoil}. Targets and pay should therefore differ as well.`,
  ],
  guide: ['A way to compete for the first unit that fits its market', 'A way to compete for the second unit that fits its market', 'What the common plan spoils, with the case'],
});

const limits = (h: House): Part => ({
  ask: `(b) Explain the use of forming strategic business units, and two dangers that the management of ${h.name} should keep in mind. (3 marks)`,
  title: '(b) Use and dangers of business units',
  points: [
    `**Use.** Units make it possible to give each business the strategy that its market asks for, and to judge it by fitting targets. The two businesses of ${h.name} now share one plan that suits only one of them at best.`,
    `**First danger: too many units.** Markets can be split in many ways, and not every split needs a strategy. ${h.toofar.charAt(0).toUpperCase()}${h.toofar.slice(1)} would only make the strategy of the whole firm unwieldy.`,
    '**Second danger: units and structure drift apart.** If units are not the boxes of the chart, it must be settled who answers for each unit, who gives it money, and how the units share works and people.',
  ],
  guide: ['Use: a fitting strategy and fitting targets for each business', 'Too many units make corporate strategy unwieldy, with an example', 'Link between units and the structure of the firm must be settled'],
});

const project = (h: House): Part => ({
  ask: `(b) ${h.name} faces a special task: ${h.task}. Why is a project team suitable for it? Name an advantage and a danger as well. (3 marks)`,
  title: '(b) A project team',
  points: [
    `**Why a project team?** The task is large, happens once and has an end. A team can be formed for it from ${h.crew}, and it is dissolved when the work is done.`,
    '**Advantage.** The team has one clear task and one last day, so it is easy to see who answers for the result. People from different departments also learn from one another.',
    `**Danger.** When the team is dissolved, its knowledge scatters. The firm should therefore record ${h.keep}. If several teams work at once, someone at the centre must keep an overview.`,
  ],
  guide: ['One-off task with an end, and people from several fields', 'Advantage: flexibility, clear task and accountability, or exchange', 'Danger: scattered knowledge or uncoordinated projects, with a remedy'],
});

export const unitsUnit = sceneUnit<House>('S12', 2, {
  title: 'One business unit or two?',
  asks: 'Two businesses compared by customers, channels, rivals and capabilities, then three points on their strategies, on the limits of units or on a project team',
  scenes: HOUSES,
  opening: (h) => h.opening,
  first: compare,
  seconds: [strategies, limits, project],
  own: (h) => [h.customers, h.channel, h.skills],
  watch: [
    'The goods alone do not decide. Compare buyers, channels, rivals and the strengths that are needed.',
    'Finish part (a) with a clear result: one unit or two.',
    'Do not mix up a business unit with a department such as sales or accounts. A unit has a market outside the firm.',
  ],
});
