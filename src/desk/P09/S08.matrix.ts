/** S08.d1: the matrix of a firm filled from a case, then strategies from it, the way it is made, or its weak spots. */
import { OWN_FIGURES, sceneUnit, type Part } from './S01.kit';

interface Firm {
  name: string;
  opening: string;
  /** What each cell holds, as a clause after "Here,". */
  s: string;
  w: string;
  o: string;
  t: string;
  /** Strategies as clauses after the name. */
  so: string;
  st: string;
  wo: string;
  /** Objective, people at the table, and a point that can be struck out. */
  aim: string;
  table: string;
  drop: string;
}

const FIRMS: Firm[] = [
  {
    name: 'Shanti Clinic', opening: 'Shanti Clinic has two eye doctors whom patients praise far beyond the town. The waiting room is so small that patients stand in the street. The number of old people in the district grows by a tenth each year. A hospital chain has bought land beside the station and will open an eye department in two years.',
    s: 'two eye doctors are praised far beyond the town', w: 'the waiting room is far too small for the number of patients', o: 'the number of old people, who need eye doctors most, grows by a tenth each year', t: 'a hospital chain will open an eye department in two years',
    so: 'offer eye tests in the homes for old people, where its doctors would be welcome', st: 'give patients one doctor who knows them for years, which a large chain can hardly promise', wo: 'rent the rooms next door, so that more of the old patients can be seen',
    aim: 'to become the first choice for eye patients in the district within three years', table: 'doctors, nurses and the person at the front desk', drop: 'the old sign above the door',
  },
  {
    name: 'Malabar Spices', opening: 'Malabar Spices has bought from the same two hundred farms for thirty years and can prove where each bag comes from. All its bags are still filled by hand, which is slow. Buyers abroad ask more and more for spices of proven origin. Three harvests in a row have suffered from late rains.',
    s: 'it can prove for each bag from which farm it comes', w: 'bags are filled by hand, and this is slow', o: 'buyers abroad ask more and more for spices of proven origin', t: 'late rains have spoilt three harvests in a row',
    so: 'sell bags with the name of the farm to buyers abroad at a higher price', st: 'help its two hundred farms to store water, as only a buyer whom they have known for long can do', wo: 'lease a filling machine, so that large orders from abroad can leave in time',
    aim: 'to earn half of its sales abroad within five years', table: 'buyers, packers, the export clerk and two farmers', drop: 'the colour of the office walls',
  },
  {
    name: 'Rail Kitchen', opening: 'Rail Kitchen cooks meals for passengers and brings them to the seat within ten minutes of the train’s arrival. Nobody else in the city manages this. It works for one railway line only. Passengers now like to order by phone during the trip. A plan of the railway says that its new trains will carry kitchens of their own.',
    s: 'it brings a hot meal to the seat within ten minutes, as nobody else does', w: 'all its income depends on one railway line', o: 'passengers now like to order by phone during the trip', t: 'new trains may carry kitchens of their own',
    so: 'take orders by phone and use its speed for passengers of every train that stops', st: 'offer the railway to run the kitchens on the new trains, as it knows the work', wo: 'win passengers of other lines and of long-distance buses by phone orders',
    aim: 'to serve twice as many travellers in four years without a single late meal', table: 'cooks, carriers and the person who talks to the railway', drop: 'the wish of one cook for a new cap',
  },
  {
    name: 'Sutra Books', opening: 'Sutra Books sells school books. Its three clerks know every teacher in the town by name. The shop has no page on the internet. The state has given each school money for a library of its own. A large web shop offers most books a tenth below the printed price.',
    s: 'its clerks know every teacher in the town by name', w: 'the shop cannot be reached on the internet', o: 'each school has received money for a library', t: 'a large web shop sells most books a tenth below the printed price',
    so: 'visit the teachers and put together a library for each school', st: 'give advice, exchange and a visit to the school, which the web shop does not offer', wo: 'set up a simple page on which schools can order and see what is in stock',
    aim: 'to supply three out of four school libraries in the town this year', table: 'the clerks, the bookkeeper and a teacher as a guest', drop: 'the squeaking door of the back room',
  },
  {
    name: 'Bhumi Bricks', opening: 'Bhumi Bricks has worked out a brick of ash and lime that needs no kiln, and holds a patent on it. It has a single press and no salespeople. Cities now ask for buildings that keep cool without power, for which this brick is well suited. The power plant that gives away its ash may close within six years.',
    s: 'it holds a patent on a brick that needs no kiln', w: 'it has a single press and nobody who sells', o: 'cities ask for buildings that keep cool, for which the brick is well suited', t: 'the power plant that supplies the ash may close within six years',
    so: 'offer the brick to builders of cool houses, who cannot get it from anyone else', st: 'use the know-how behind the patent to work out a mix with other waste in place of ash', wo: 'allow larger works in other cities to press the brick for a fee',
    aim: 'to have its brick in a hundred public buildings within five years', table: 'the inventor, the people at the press and a builder as a guest', drop: 'the missing flower bed at the gate',
  },
];

const cells = (f: Firm): Part => ({
  ask: `(a) Sort the four main points of the case into a SWOTC matrix. Give the reason for each. (4 marks)`,
  title: `(a) The matrix of ${f.name}`,
  points: [
    `**Strength.** It lies inside the firm and is something that the firm does or has better than others. Here, ${f.s}.`,
    `**Weakness.** It lies inside the firm too, but is something that is lacking or done badly. Here, ${f.w}.`,
    `**Opportunity.** It is a change outside the firm that could be put to good use. Here, ${f.o}.`,
    `**Threat or challenge.** It is a change outside the firm that could do harm. Here, ${f.t}.`,
  ],
  guide: ['Strength found in the case, with the reason “inside, helpful”', 'Weakness found in the case, with the reason “inside, harmful”', 'Opportunity found in the case, with the reason “outside, helpful”', 'Threat found in the case, with the reason “outside, harmful”'],
});

const strategies = (f: Firm): Part => ({
  ask: `(b) Suggest three strategies for ${f.name}. Each should join one point inside the firm with one outside it. (3 marks)`,
  title: '(b) Three strategies from the matrix',
  points: [
    `**Strength and opportunity.** What the firm does well is used for the change that helps. ${f.name} could ${f.so}.`,
    `**Strength and threat.** What the firm does well protects it from the change that harms. ${f.name} could ${f.st}.`,
    `**Weakness and opportunity.** The gap that stands between the firm and its chance is closed. ${f.name} could ${f.wo}.`,
  ],
  guide: ['A strategy that uses the strength for the opportunity', 'A strategy that uses the strength against the threat', 'A strategy that reduces the weakness so that the opportunity can be used'],
});

const making = (f: Firm): Part => ({
  ask: `(b) Explain three things that ${f.name} should observe while making the matrix, so that it leads to good decisions. (3 marks)`,
  title: '(b) Three rules for making the matrix',
  points: [
    `**Set the objective first.** Only the aim shows whether a point helps or harms. For ${f.name} it could be ${f.aim}.`,
    `**Bring several people together.** Each of them sees another side, and one thought calls forth the next. Here ${f.table} should be at the table.`,
    `**Pick what matters.** A long list hides the few points that decide. Here ${f.drop} can be struck out, while the four points of part (a) should stay.`,
  ],
  guide: ['Objective first, with the reason and an example for the firm', 'Several people take part, with the reason and an example', 'Few points that matter, with the reason and an example'],
});

const beyond = (f: Firm): Part => ({
  ask: `(b) “With this matrix, the planning of ${f.name} is finished.” Give three reasons why this is not so. (3 marks)`,
  title: '(b) Why the matrix is only a beginning',
  points: [
    `**It does not weigh.** The cells sort the points but do not say which of them decides. ${f.name} must still ask how much each one matters to its aim.`,
    `**It does not explain.** The matrix states that ${f.s}, but not why. The value chain and the study of success factors look for the reasons.`,
    `**It does not decide.** Strategies must still be drawn from it, compared and carried out. One of them could be to ${f.so}.`,
  ],
  guide: ['No weighing or ranking of the points', 'No reasons: deeper tools are needed', 'No strategy yet: choice and action must follow'],
});

export const matrixUnit = sceneUnit<Firm>('S08', 1, {
  title: 'A SWOTC matrix from a case',
  asks: 'Four points sorted into the matrix, then strategies from it, rules for making it, or its limits',
  scenes: FIRMS,
  opening: (f) => f.opening,
  first: cells,
  seconds: [strategies, making, beyond],
  own: (f) => [f.s, f.w, f.o, f.t],
  watch: [
    'Say for each point whether it lies **inside or outside** the firm. This is where most marks are lost.',
    'A strategy is something that the firm does. “Growing demand” is not a strategy.',
    'Take the points from the case. General remarks about “good staff” or “strong rivals” earn nothing.',
  ],
  convention: OWN_FIGURES,
});
