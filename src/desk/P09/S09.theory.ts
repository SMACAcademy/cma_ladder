/** S09.d2: the four kinds of units shown in a group, then the aims of portfolio analysis, the limits of the matrix, strategies, or the GE business screen. */
import { sceneUnit, type Part } from './S01.kit';

interface Group {
  name: string;
  opening: string;
  star: string;
  question: string;
  cow: string;
  dog: string;
  /** Short names of the units. */
  s: string;
  q: string;
  c: string;
  d: string;
  /** A narrow market, and a tie of the dog. */
  narrow: string;
  tie: string;
}

const GROUPS: Group[] = [
  {
    name: 'Suvarna Group', opening: 'Suvarna Group sells table salt, electric scooters, lentil snacks and typewriter ribbons. Its salt has led a full market for thirty years. Its scooters are the best-selling ones, and the whole trade is booming. Its snacks rank sixth in a market that grows by a quarter each year. Its ribbons rank fourth, and fewer are sold each year.',
    star: 'the scooters sell best in a booming trade', question: 'the snacks rank only sixth, but their market grows by a quarter each year', cow: 'the salt has led a full market for thirty years', dog: 'the ribbons rank fourth in a shrinking market',
    s: 'scooters', q: 'snacks', c: 'salt', d: 'ribbons',
    narrow: '“ribbons for law courts”, where its unit would be the leader', tie: 'the ribbons and the salt may travel to the shops in the same vans',
  },
  {
    name: 'Kaveri Group', opening: 'Kaveri Group makes school chalk, solar pumps, health drinks and iron trunks. More of its chalk is sold than of any other, though sales of chalk stand still. Nobody sells more solar pumps, and demand doubles every three years. Its health drink has entered a lively market but has few buyers yet. Its trunks have many larger rivals, and nobody needs more trunks than last year.',
    star: 'nobody sells more solar pumps, and demand doubles every three years', question: 'the health drink has few buyers yet in a lively market', cow: 'the chalk leads a market that stands still', dog: 'the trunks have many larger rivals in a market that does not grow',
    s: 'pumps', q: 'health drink', c: 'chalk', d: 'trunks',
    narrow: '“trunks for soldiers in one state”, where its unit would be the leader', tie: 'the trunk works may cut the steel for the pumps',
  },
  {
    name: 'Aravalli Group', opening: 'Aravalli Group runs four units. Its laundry soap is the first choice in a market that has been full for years. Its online lessons lead a market that grows by a third a year. Its home-nursing unit has only a few clients, while the demand for such care climbs quickly. Its wall clocks are bought by few, and a rival sells ten times as many in the same quiet market.',
    star: 'the online lessons lead a market that grows by a third a year', question: 'home nursing has only a few clients while demand climbs quickly', cow: 'the laundry soap is the first choice in a full market', dog: 'the wall clocks sell a tenth of what a rival sells in a quiet market',
    s: 'online lessons', q: 'home nursing', c: 'laundry soap', d: 'wall clocks',
    narrow: '“wooden clocks above ₹ 5,000”, where its unit would be the leader', tie: 'the clocks and the soap may be sold by the same sales team',
  },
  {
    name: 'Teesta Group', opening: 'Teesta Group owns a match factory that sells more than all its rivals, in a market without growth. It also makes water filters: they are the leading brand, and demand soars. Its battery unit is far behind five rivals in a booming trade. Its film for old cameras sells less from year to year, and two rivals are much larger.',
    star: 'the water filters are the leading brand while demand soars', question: 'the batteries are far behind five rivals in a booming trade', cow: 'the matches outsell all rivals in a market without growth', dog: 'the camera film falls from year to year behind two larger rivals',
    s: 'water filters', q: 'batteries', c: 'matches', d: 'camera film',
    narrow: '“film for one old make of camera”, where its unit would be the leader', tie: 'the film works may make the thin sheets that the filters need',
  },
  {
    name: 'Nilgiri Group', opening: 'Nilgiri Group has a tea that most families have bought for decades, in a market that hardly changes. Its oat drink leads a trade that has tripled in four years. Its new cold coffee is hardly known, though the market for it grows by a third a year. Its powdered coffee holds a tiny share, and people buy less of it each year.',
    star: 'the oat drink leads a trade that has tripled in four years', question: 'the cold coffee is hardly known in a market that grows by a third a year', cow: 'the tea has led a market that hardly changes for decades', dog: 'the powdered coffee has a tiny share of a shrinking market',
    s: 'oat drink', q: 'cold coffee', c: 'tea', d: 'powdered coffee',
    narrow: '“powdered coffee for hostels”, where its unit would be the leader', tie: 'shops may take the tea because the powdered coffee comes with it',
  },
];

const kinds = (g: Group): Part => ({
  ask: `(a) Explain the four cells of the BCG matrix with the units of ${g.name}. Say for each cell what it means for cash. (4 marks)`,
  title: '(a) The four cells',
  points: [
    `**Star: high share, high growth.** Here ${g.star}. A star earns well, but needs most of what it earns in order to grow with its market.`,
    `**Question mark: low share, high growth.** Here ${g.question}. Such a unit earns little and needs much, and nobody knows whether it will ever lead.`,
    `**Cash cow: high share, low growth.** Here ${g.cow}. Such a unit earns well and needs little, so its surplus can pay for other units.`,
    `**Dog: low share, low growth.** Here ${g.dog}. Such a unit earns little, has little to hope for, and may cost more time and money than it is worth.`,
  ],
  guide: ['Star: both axes, the unit of the case, and its cash', 'Question mark: both axes, the unit of the case, and its cash', 'Cash cow: both axes, the unit of the case, and its cash', 'Dog: both axes, the unit of the case, and its cash'],
});

const aims = (g: Group): Part => ({
  ask: `(b) What does ${g.name} gain by looking at its units as a portfolio? Explain three benefits. (3 marks)`,
  title: '(b) Three benefits of portfolio analysis',
  points: [
    '**Aims and funds unit by unit.** Head office looks at each unit singly and gives each its own aim, in place of the same share of money for all.',
    `**A look at cash.** The chart shows where cash comes from and where it is needed. Head office can act like a banker and lead money from the ${g.c} to units that grow.`,
    '**A picture for decisions.** One page shows whether the mix is balanced, what should be added, and what might be given up. It also makes talks with the unit heads easier.',
  ],
  guide: ['Separate aims and funds for each unit', 'Cash of the units seen together, head office as banker', 'One picture that helps to add, keep or give up units'],
});

const limits = (g: Group): Part => ({
  ask: `(b) A director of ${g.name} wants to act on the matrix at once. Warn the director of three weaknesses of this tool. (3 marks)`,
  title: '(b) Three weaknesses of the matrix',
  points: [
    `**Vague market and lines.** The cell depends on how the market is drawn and on what is called high. Somebody could take the market to be ${g.narrow}.`,
    `**Labels can come true.** A unit that everyone calls a dog (${g.d}) loses its good people. One that is only milked (${g.c}) lacks money to defend its lead. Both then fall faster than they had to.`,
    `**Ties are not shown.** One unit may depend on another. For example, ${g.tie}. This should be checked before a unit is sold.`,
  ],
  guide: ['Definition of market, share and growth is open to choice', 'Labels and treatment can bring about the decline', 'Links between units are overlooked'],
});

const ways = (g: Group): Part => ({
  ask: `(b) Advise ${g.name} on its question mark, its cash cow and its dog. Give a reason for each piece of advice. (3 marks)`,
  title: '(b) Advice for three units',
  points: [
    `**Question mark (${g.q}): build or leave.** If it can reach the lead, it needs large funds now, while the market still grows. If not, an early sale is better than small sums each year.`,
    `**Cash cow (${g.c}): hold.** It should keep enough money to defend its lead. The rest should go to units that grow, since a larger plant would find no new demand.`,
    `**Dog (${g.d}): harvest or divest.** The group can take out the cash that is left and spend little, or sell the unit. It should first check whether other units depend on it.`,
  ],
  guide: ['Question mark: build with enough funds or give up, with the reason', 'Cash cow: hold and pass on the surplus, with the reason', 'Dog: harvest or divest after a check of ties, with the reason'],
});

const screen = (g: Group): Part => ({
  ask: `(b) ${g.name} also thinks of using the GE business screen. Explain how it is built and how it differs from the BCG matrix. (3 marks)`,
  title: '(b) The GE business screen',
  points: [
    '**Two wider axes.** One axis shows how attractive the industry is, the other how strong the unit is in it. Growth and share are only one factor of each.',
    '**Scores from several factors.** Each factor, such as usual profit, rivalry, brand or cost level, gets a weight and a rating. The sum of weight times rating gives the place on the axis.',
    '**Nine cells in place of four.** Each axis has a high, a medium and a low step. So units of medium strength need not be pressed into an extreme, but more work and judgement are needed.',
  ],
  guide: ['Axes: industry attractiveness and business strength', 'Several weighted and rated factors behind each axis', 'Nine cells, more detail than BCG but more work and judgement'],
});

export const theoryUnit = sceneUnit<Group>('S09', 2, {
  title: 'The units of a group as a portfolio',
  asks: 'The four cells shown with the units of a group, then benefits, weaknesses, advice for three units, or the GE business screen',
  scenes: GROUPS,
  opening: (g) => g.opening,
  first: kinds,
  seconds: [aims, limits, ways, screen],
  own: (g) => [g.star, g.question, g.cow, g.dog],
  watch: [
    'Name **both** axes for each cell. “A star is a successful unit” earns little.',
    'Say what the cell means for cash. This is the point of the whole matrix.',
    'Advice needs a reason from the case. Do not only write “sell the dog”.',
  ],
});
