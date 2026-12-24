/** S08.d2: four faults found in a finished SWOTC chart, then the benefits of the tool, better ways to use it, or the matrix of the industry. */
import { sceneUnit, type Part } from './S01.kit';

interface Chart {
  name: string;
  opening: string;
  /** How each fault shows, as a clause. */
  long: string;
  vague: string;
  mixed: string;
  biased: string;
  /** Better entries. */
  exact: string;
  right: string;
  /** The industry: its name, a shared strength, a shared weakness, an outside point. */
  trade: string;
  is: string;
  iw: string;
  io: string;
}

const CHARTS: Chart[] = [
  {
    name: 'Ujala Lamps', opening: 'The sales head of Ujala Lamps has drawn up a SWOTC chart alone. It has 70 points, all in the same size of print. Under strengths stand “good quality” and “the state pays for solar lamps in villages”. All eleven weaknesses concern the works, and none concerns sales.',
    long: '70 points stand in the same print, and nobody can see which of them decide', vague: '“good quality” does not say what is better, compared with whom, or why', mixed: 'the money of the state comes from outside, so it is an opportunity and no strength', biased: 'the sales head sees weaknesses only in the works',
    exact: '“of 1,000 lamps only 4 come back within two years, against 15 at the best rival”', right: 'the money of the state among the opportunities',
    trade: 'lamp industry', is: 'many trained electricians in the country', iw: 'dear loans for most makers', io: 'villages that are to get light',
  },
  {
    name: 'Hotel Neelam', opening: 'The owner of Hotel Neelam has already signed for a second hotel by the sea. Afterwards the owner writes a SWOTC chart of nine pages for the bank. Under strengths one reads “good location”. Under threats one reads “our lift often stops”. Nothing is said about the storms of the last three years.',
    long: 'nine pages of points have not been weighed, so the bank cannot see what counts', vague: '“good location” does not say for which guests it is good, or compared with whom', mixed: 'the lift belongs to the hotel, so its stops are a weakness and no threat', biased: 'the chart was written after the purchase to defend it, and the storms are left out',
    exact: '“five minutes on foot from the station, while the next hotel is twenty minutes away”', right: 'the lift among the weaknesses',
    trade: 'hotel trade of the region', is: 'the beaches and temples close to all hotels', iw: 'the lack of trained cooks everywhere', io: 'a new airport that brings guests from abroad',
  },
  {
    name: 'Pragati School', opening: 'At Pragati School a teacher of sports has written the SWOTC chart. It has 55 points. The first strength is the running track, and the word “sports” occurs 23 times. Another strength is “nice staff”. A third is “many young families move to our part of the town”.',
    long: '55 points have been collected, and nobody has picked out the few that matter', vague: '“nice staff” could be said of any school and gives no hint of what to do', mixed: 'families move there by their own decision, so this is an opportunity and no strength', biased: 'the teacher of sports sees the school through sports alone',
    exact: '“each class has the same two teachers for four years, which no other school offers”', right: 'the young families among the opportunities',
    trade: 'private schools of the town', is: 'the good name of the town as a place to learn', iw: 'small rooms in nearly all of the schools', io: 'more parents who want lessons in two languages',
  },
  {
    name: 'Meghna Motors', opening: 'A firm that sells software writes a SWOTC chart for Meghna Motors, a maker of pumps. It lists 90 points. The largest weakness, in red, is “old software”. Under strengths stands “modern plant”. Under weaknesses one also reads “farmers buy fewer diesel pumps each year”.',
    long: '90 points have been listed, from trifles to matters of life and death', vague: '“modern plant” does not say which machine can do what better than those of rivals', mixed: 'farmers’ choices are made outside the firm, so the fall in demand is a threat and no weakness', biased: 'a seller of software has an interest in making the software look like the worst problem',
    exact: '“our new lathe makes a shaft in six minutes, while others need fifteen”', right: 'the falling demand for diesel pumps among the threats',
    trade: 'pump industry', is: 'the short way to foundries and steel in most states', iw: 'little money spent on research by most makers', io: 'support for pumps that run on sunlight',
  },
  {
    name: 'Kalpana Silks', opening: 'The founder of Kalpana Silks fills three walls with points for a SWOTC chart. The founder’s own designs head the strengths, and the falling sales of these designs are not mentioned. Further strengths are “great tradition” and “tourists now look for handmade cloth”.',
    long: 'three walls are covered with points, and no order shows what is important', vague: '“great tradition” does not say what buyers gain from it', mixed: 'the taste of tourists is formed outside the firm, so it is an opportunity and no strength', biased: 'the founder praises designs of the founder and passes over their falling sales',
    exact: '“our weavers can make forty old patterns that nobody else can weave”', right: 'the wish of tourists for handmade cloth among the opportunities',
    trade: 'silk trade', is: 'the skill of thousands of weaving families', iw: 'the lack of young people who learn the craft', io: 'new fairs abroad for handmade goods',
  },
];

const faults = (c: Chart): Part => ({
  ask: `(a) Find four faults in the chart of ${c.name} and explain why each of them does harm. (4 marks)`,
  title: '(a) Four faults and their harm',
  points: [
    `**Too many points without order.** Here ${c.long}. Collecting has taken the place of thinking about what matters for the aim.`,
    `**Too general.** Here ${c.vague}. Without the reason behind it, a point cannot be used, defended or improved.`,
    `**Inside and outside mixed up.** Here ${c.mixed}. A point in the wrong cell leads to the wrong step.`,
    `**A coloured view.** Here ${c.biased}. The chart then serves its writer and does not open up new choices.`,
  ],
  guide: ['Long list without weighing, shown in the case, with the harm', 'Vague entry, shown in the case, with the harm', 'Inside and outside confused, shown in the case, with the harm', 'Bias of the writer, shown in the case, with the harm'],
});

const benefits = (c: Chart): Part => ({
  ask: `(b) After this experience ${c.name} wants to give up SWOTC analysis. Explain three benefits of the tool that speak against this. (3 marks)`,
  title: '(b) Three benefits of the tool',
  points: [
    '**Simple and cheap.** A few people, a board and an afternoon are enough for a first round. Nobody needs software or long training to take part.',
    '**Flexible.** The same four cells serve a firm, one of its units, a project or a whole industry, whatever its size or trade.',
    `**Clear start for further study.** It brings the main issues to light and into talk. For ${c.name} it can show where the value chain or the five forces should look more closely.`,
  ],
  guide: ['Simple to use and low in cost', 'Can be adapted to many situations', 'Clears up issues and is a starting point for strategy work'],
});

const better = (c: Chart): Part => ({
  ask: `(b) Advise ${c.name} on three changes that would make its next chart better. (3 marks)`,
  title: '(b) Three changes for the next chart',
  points: [
    `**Write exact entries with facts.** An entry should name what is better or worse, and compared with whom. An example would be ${c.exact}.`,
    `**Test each point: inside or outside?** Whoever asks whether the firm could change it by its own decision will put ${c.right}.`,
    '**Work in a mixed group and pick five points.** People from several departments balance one another’s views, and a short list shows where to act first.',
  ],
  guide: ['Exact entries backed by facts, with an example', 'Test of the cell: inside or outside, with an example', 'Mixed group and a short, ranked list'],
});

const industry = (c: Chart): Part => ({
  ask: `(b) A SWOTC chart can also be drawn for the whole ${c.trade}. Explain with examples how it differs from the chart of one firm. (3 marks)`,
  title: '(b) The chart of a whole industry',
  points: [
    `**Inside means shared.** The inner cells hold what most of its firms have in common. A strength could be ${c.is}, a weakness ${c.iw}.`,
    `**Outside means acting on all.** The outer cells hold changes that touch every firm of the trade. An opportunity could be ${c.io}.`,
    `**It shows no lead of one firm.** What all share does not set ${c.name} apart from its neighbours. For this it needs a chart of its own, compared with rivals.`,
  ],
  guide: ['Inner cells: what the firms share, with an example', 'Outer cells: what acts on all, with an example', 'Shared strengths give no single firm a lead'],
});

export const criticUnit = sceneUnit<Chart>('S08', 2, {
  title: 'What is wrong with this SWOTC chart?',
  asks: 'Four faults found in a finished chart, then benefits, better ways to work, or the chart of an industry',
  scenes: CHARTS,
  opening: (c) => c.opening,
  first: faults,
  seconds: [benefits, better, industry],
  own: (c) => [c.long, c.vague, c.mixed, c.biased],
  watch: [
    'Name the fault, point to the words of the case, and say what harm it does.',
    'Do not only say that a point is “wrong”. Say in which cell it belongs, and why.',
    'The tool is not to blame for a poor chart. Keep its limits apart from the mistakes of its user.',
  ],
});
