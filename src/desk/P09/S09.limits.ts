/** S09.d3: four weaknesses of the BCG matrix found in a board meeting, then its benefits, the objectives of portfolio analysis, or limits of all portfolio charts. */
import { sceneUnit, type Part } from './S01.kit';

interface Group {
  name: string;
  opening: string;
  /** Each weakness as it shows in the case, as a clause after "Here". */
  vague: string;
  funds: string;
  label: string;
  tie: string;
  /** The units, by name. */
  cow: string;
  dog: string;
  star: string;
  /** Another business that could be added. */
  fresh: string;
  /** A judgement hidden behind a figure, and a chance that the standard advice would miss. */
  judged: string;
  missed: string;
}

const GROUPS: Group[] = [
  {
    name: 'Vaigai Group', opening: 'The board of Vaigai Group looks at its first BCG matrix. The head of the jam unit calls it a leader, but counts only “jam of figs in two states” as its market. The finance head says that the new solar unit must wait until the soap unit has earned enough cash, although two banks have offered loans. Since the candle unit has been marked as a dog, its best people have left. Somebody wants to close it at once. Nobody mentions that it makes the wax for the packets of the soap unit.',
    vague: 'the jam unit becomes a leader only because its market is cut down to jam of figs in two states', funds: 'the solar unit is to wait for the cash of the soap unit, although two banks have offered loans', label: 'the best people have left the candle unit since it was marked as a dog', tie: 'the candle unit makes the wax for the packets of the soap unit',
    cow: 'soap', dog: 'candles', star: 'solar lamps', fresh: 'home batteries for solar power',
    judged: 'somebody has decided that jam of figs is a market of its own', missed: 'the candle unit might do well with scented candles for hotels',
  },
  {
    name: 'Satluj Group', opening: 'Satluj Group has placed its units in a BCG matrix. The bicycle unit has a large share of “cycles for children in Punjab”, but a tiny one of all bicycles. The board refuses money for electric cycles as long as the group’s own surplus is too small. Its shares are in demand, but nobody thinks of issuing new ones. The managers of the tractor-seat unit read that they are to be “milked” and stop making proposals. The bell unit is to be sold as a dog, although its bells are fitted to all the bicycles of the group.',
    vague: 'the bicycle unit is large among cycles for children in Punjab and tiny among all bicycles', funds: 'electric cycles are refused although new shares could be issued', label: 'the managers of the tractor-seat unit stop making proposals since they are to be milked', tie: 'the bells of the unit that is to be sold are fitted to all bicycles of the group',
    cow: 'tractor seats', dog: 'bells', star: 'electric cycles', fresh: 'a service that lends cycles in cities',
    judged: 'somebody has decided that children in Punjab form a market of their own', missed: 'the bell unit might sell bells to temples and schools',
  },
  {
    name: 'Godavari Group', opening: 'At Godavari Group two directors argue about the BCG matrix. For one of them, growth of 8% is high, and the paint unit is a star. For the other it is low, and the same unit is a cow. Both agree that the group must own a cow before it may start anything new, though investors have offered to put money into its water filters. The enamel unit has been called a dog for three years. No one applies for a post there, and its sales fall faster than its market. The plan to close it does not say who will then make the lids for the paint tins.',
    vague: 'the two directors cannot agree whether growth of 8% is high, and the cell of the paint unit depends on it', funds: 'nothing new may start without a cow, although investors have offered money for the water filters', label: 'no one applies for a post in the enamel unit, and its sales fall faster than its market', tie: 'the enamel unit makes the lids for the paint tins',
    cow: 'paint', dog: 'enamel ware', star: 'water filters', fresh: 'pipes for clean water',
    judged: 'one director has decided that 8% is high and the other that it is low', missed: 'the enamel unit might make cups and plates for camps and trains',
  },
  {
    name: 'Sharda Group', opening: 'Sharda Group owns a newspaper, a printing works, a film channel and a book shop. In its BCG matrix the newspaper leads the market for “morning papers in one city”. Whether phones belong to the same market, nobody has asked. The film channel gets no money this year, because the newspaper earns less, and a loan is not even discussed. The newspaper itself has had no new machine for five years, since a cow is there to give. The printing works are a dog and shall be sold, although they print the newspaper each night.',
    vague: 'the newspaper leads only if phones and other cities are left out of its market', funds: 'the film channel gets nothing because the newspaper earns less, and a loan is not even discussed', label: 'the newspaper has had no new machine for five years, as a cow is there only to give', tie: 'the printing works that shall be sold print the newspaper each night',
    cow: 'the newspaper', dog: 'the printing works', star: 'the film channel', fresh: 'lessons on the screen',
    judged: 'somebody has decided that phones do not belong to the market of the newspaper', missed: 'the printing works might print packets for the food makers of the city',
  },
  {
    name: 'Bhima Group', opening: 'Bhima Group has asked each unit head to enter the unit in a BCG matrix. The head of the sweets unit enters a high share and explains in small print: “of milk sweets sold at railway stations”. The board promises money to the drone unit “as soon as our cows allow it”. It has never asked a bank. The rope unit reads the word “dog” beside its name, and its machines are no longer cared for. Its sale has been announced. The drone unit learns only now that its light cords come from there.',
    vague: 'the sweets unit has a high share only of milk sweets sold at railway stations', funds: 'the drone unit has to wait for the cows, and no bank has ever been asked', label: 'the machines of the rope unit are no longer cared for since it was called a dog', tie: 'the light cords of the drone unit come from the rope unit',
    cow: 'sweets', dog: 'ropes', star: 'drones', fresh: 'maps made from the air',
    judged: 'the unit head has decided that sweets at railway stations are a market of their own', missed: 'the rope unit might make climbing ropes for rescue teams',
  },
];

const four = (g: Group): Part => ({
  ask: `(a) Explain four limitations of the BCG matrix that show in the case of ${g.name}. (4 marks)`,
  title: '(a) Four limitations of the BCG matrix',
  points: [
    `**Vague definitions.** It is open what counts as the market and what share or growth is high. Unit heads like to draw the market so that they look strong. Here ${g.vague}.`,
    `**Outside funds are forgotten.** The matrix assumes that cash cows must pay for all growth. A group can also raise loans or issue shares. Here ${g.funds}.`,
    `**Labels discourage and can come true.** People in a “cow” or a “dog” see little point in hard work, and a unit without funds falls faster than it had to. Here ${g.label}.`,
    `**Ties between units are overlooked.** The usual advice is to sell or close a dog, as if no other unit needed it. Here ${g.tie}.`,
  ],
  guide: ['Vague market, share or growth, shown in the case', 'Funds from the capital market are left out, shown in the case', 'Labels lower morale and fulfil themselves, shown in the case', 'Links between units are overlooked, shown in the case'],
});

const benefits = (g: Group): Part => ({
  ask: `(b) Should ${g.name} throw the matrix away? Explain three benefits that speak for it. (3 marks)`,
  title: '(b) Three benefits of the BCG matrix',
  points: [
    '**One picture of very different units.** Units that have nothing in common can be compared by two measures. The board sees at a glance what each needs and what it may become.',
    `**A warning about cash.** A group full of growing units looks splendid, but each of them needs money. The matrix shows that units such as ${g.star} cannot all be fed at once.`,
    `**Discipline and foresight.** It reminds the board that stars fade in time, so that new units must follow. It also reminds unit heads that the surplus of a cow (${g.cow}) belongs to the whole group.`,
  ],
  guide: ['Different units shown and compared in one picture', 'Warning that growing units need much money', 'Stars fade, and surplus belongs to the group'],
});

const objectives = (g: Group): Part => ({
  ask: `(b) The matrix is one tool of portfolio analysis. Explain three objectives of such an analysis for ${g.name}. (3 marks)`,
  title: '(b) Three objectives of portfolio analysis',
  points: [
    `**Judge the present mix and place the funds.** The group looks at all units together and decides where to invest. For example, it must weigh ${g.star} against ${g.cow}.`,
    `**Plan additions.** The analysis shows what the mix lacks, and the group can look for a new business that brings growth. An example would be ${g.fresh}.`,
    `**Decide what stays and what goes.** Each unit has to show why it belongs to the group. For ${g.dog}, the board must ask what the unit earns, what it needs, and who depends on it.`,
  ],
  guide: ['Analyse the present mix and decide on investment, with an example', 'Add new businesses for growth, with an example', 'Decide which businesses to keep or give up, with an example'],
});

const general = (g: Group): Part => ({
  ask: `(b) A member proposes another portfolio chart in place of this one. Explain three limits that ${g.name} would meet with every portfolio chart. (3 marks)`,
  title: '(b) Three limits of all portfolio charts',
  points: [
    `**Standard advice.** The same recipe for all units of a cell can be impractical or miss a chance. Here ${g.missed}, which no chart would tell.`,
    `**Figures that look exact.** A place on the chart seems to be the result of science, but judgement stands behind it. Here ${g.judged}.`,
    '**Uncertain basis.** People may disagree about how attractive a trade is, and about whether a product is still young or already mature. Whoever follows the chart blindly may even lower the profit of the group.',
  ],
  guide: ['Standard strategies may be impractical or miss chances, with an example', 'Illusion of exactness, although judgement decides, with an example', 'Attractiveness and stage of life are hard to know, so no blind use'],
});

export const limitsUnit = sceneUnit<Group>('S09', 3, {
  title: 'The limits of the BCG matrix',
  asks: 'Four weaknesses found in a board meeting, then benefits of the matrix, objectives of portfolio analysis, or limits of every portfolio chart',
  scenes: GROUPS,
  opening: (g) => g.opening,
  first: four,
  seconds: [benefits, objectives, general],
  own: (g) => [g.vague, g.funds, g.label, g.tie],
  watch: [
    'Explain the limitation in general, then show it with the words of the case.',
    'A cow that gets no money at all is a wrong **use** of the matrix, but its label invites this. Say how the one leads to the other.',
    'A limit is no reason to do without the tool. It is a reason to check its advice.',
  ],
});
