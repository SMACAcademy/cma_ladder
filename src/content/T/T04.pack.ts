/**
 * T04 Facility location and layout: the topic pack. What draws a works to a place, factor rating, centre of gravity,
 * sites compared by volume, kinds of layout, and trips × distance.
 */
import { bestLayouts, centreOfGravity, cheapestRanges, loadDistance, siteCost, weightedScore, type Flow, type Site } from '@/engine/operations/location';
import { formatRupees } from '@/engine/math/money';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';
import { lineChart } from './T02.drawing';

const T = 'T04';

const concepts: Concept[] = [
  { id: 'c1', title: 'What draws a works to a place', oneLiner: 'Materials and transport, customers, labour, and law, government and nature.', links: ['c2', 'c4'] },
  { id: 'c2', title: 'Factor rating', oneLiner: 'Weight each factor, score each site, multiply and add.', links: ['c1'] },
  { id: 'c3', title: 'Centre of gravity', oneLiner: 'The average of the map coordinates, weighted by the loads.', links: ['c2', 'c7'] },
  { id: 'c4', title: 'Cost of sites at each volume', oneLiner: 'Low fixed cost wins at small volumes, low variable cost at large ones.', links: ['c1'] },
  { id: 'c5', title: 'Kinds of layout', oneLiner: 'By process, by product, in a fixed position, in cells, or a mixture.', links: ['c6'] },
  { id: 'c6', title: 'What makes a layout good', oneLiner: 'Short ways, full use of space, safe and pleasant work, room for change.', links: ['c5', 'c7'] },
  { id: 'c7', title: 'Trips × distance', oneLiner: 'Busy routes should be short ones.', links: ['c6', 'c5'] },
];

// ---------------------------------------------------------------- worked figures: a maker of ready meals

const n = (x: number) => x.toLocaleString('en-IN');
const rs = (x: number) => formatRupees(x);

export const FACTORS = ['Nearness to farms', 'Nearness to customers', 'Skilled labour', 'Support of the community'];
export const WEIGHTS = [40, 30, 20, 10];
export const SCORES = { A: [90, 60, 50, 50], B: [60, 70, 75, 85] };
export const RATING = { A: weightedScore(WEIGHTS, SCORES.A), B: weightedScore(WEIGHTS, SCORES.B) };
export const OTHER = [35, 35, 20, 10];
export const RATING2 = { A: weightedScore(OTHER, SCORES.A), B: weightedScore(OTHER, SCORES.B) };

export const TOWNS = [{ x: 20, y: 80, load: 300 }, { x: 60, y: 30, load: 500 }, { x: 100, y: 60, load: 200 }];
export const CENTRE = centreOfGravity(TOWNS);

export const SITES: Site[] = [{ fixed: 1_000_000, variable: 120 }, { fixed: 1_600_000, variable: 90 }, { fixed: 2_800_000, variable: 60 }];
export const RANGES = cheapestRanges(SITES);
const [second, third] = RANGES.slice(1) as unknown as [{ from: number }, { from: number }];

export const ROOMS = ['Store', 'Cooking', 'Filling', 'Office'];
export const FLOWS: Flow[] = [{ a: 1, b: 2, trips: 100 }, { a: 0, b: 1, trips: 60 }, { a: 0, b: 2, trips: 30 }, { a: 0, b: 3, trips: 10 }];
const row = (p: number, q: number) => Math.abs(p - q) * 20;
/** Today: Store, Office, Filling, Cooking. Proposed: Office, Store, Cooking, Filling. */
export const TODAY = loadDistance(FLOWS, [0, 3, 2, 1], row);
export const PROPOSED = loadDistance(FLOWS, [1, 2, 3, 0], row);
export const BEST = bestLayouts(4, FLOWS, row).cost;

const inLakh = (s: Site, v: number) => siteCost(s, v * 1000) / 1e5;
const picture = lineChart({
  x: { from: 0, to: 60, ticks: [[0, '0'], [10, '10'], [20, '20'], [30, '30'], [40, '40'], [50, '50'], [60, '60']], title: 'Meals a year (thousand)' },
  y: { from: 0, to: 80, ticks: [[0, '0'], [20, '20'], [40, '40'], [60, '60'], [80, '80']], title: 'Cost a year (₹ lakh)' },
  curves: [
    ...SITES.map((s, i) => ({ points: [[0, inLakh(s, 0)], [i === 0 ? 58 : 60, inLakh(s, i === 0 ? 58 : 60)]] as [number, number][], name: { text: 'PQR'[i] as string, at: ([[1.5, 4], [1.5, 20.5], [1.5, 32.5]] as [number, number][])[i] as [number, number] } })),
    { points: [[0, inLakh(SITES[0] as Site, 0)], [20, inLakh(SITES[0] as Site, 20)], [40, inLakh(SITES[1] as Site, 40)], [60, inLakh(SITES[2] as Site, 60)]], thick: true, name: { text: 'cheapest site', at: [31, 34] } },
  ],
  dots: [[20, inLakh(SITES[0] as Site, 20)], [40, inLakh(SITES[1] as Site, 40)]],
});

const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c3',
    difficulty: 'medium',
    text: 'The firm of the lesson wins a fourth town at x = 56 km and y = 91 km, with a load of 250 tonnes. The centre stood at (56, 51) for 1,000 tonnes. Where does it move?',
    hints: ['Which of the two coordinates changes at all?'],
    working: 'x stays at 56. y: (1,000 × 51 + 250 × 91) ÷ 1,250 = 73,750 ÷ 1,250 = 59.',
    explanation: 'To (56, 59). The new town lies straight north of the old centre and has a fifth of the new load, so the centre moves a fifth of the 40 km.',
    choices: [
      ['To (56, 71)', 'Took the middle between the centre and the new town.', 'The old centre stands for four times the load of the new town.', 'key'],
      ['To (56, 61)', 'Divided by the old load only.', 'The new load belongs in the total: 1,250 tonnes, not 1,000.'],
      'To (56, 59)',
      ['Nowhere, as x is the same', 'Looked at x only.', 'The town lies 40 km farther north, so y moves.'],
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'medium',
    text: 'The firm of the lesson expects 36,000 meals a year, but sales may well grow to 60,000. What does the comparison of the three sites tell it?',
    hints: ['Which site is the cheapest at each of the two volumes?'],
    working: `At 36,000: Q ${rs(4_840_000)}, R ${rs(4_960_000)}, P ${rs(5_320_000)}. At 60,000: R ${rs(6_400_000)}, Q ${rs(7_000_000)}.`,
    explanation: 'Q is slightly cheaper at first, but R gains much more if sales grow. The choice depends on how sure the growth is.',
    choices: [
      ['Q is the best site at both volumes', 'Stopped at the first volume.', 'Beyond 40,000 meals, R is cheaper than Q.', 'key'],
      ['P is best at first, as its fixed cost is the lowest', 'Looked at the fixed cost only.', 'P is the cheapest up to 20,000 meals only.'],
      'Q costs a little less at first, and R far less after the growth',
      ['The three sites cost the same at 36,000 meals', 'Guessed that the lines meet there.', 'They differ by up to ₹ 4.8 lakh. Lines cross at 20,000, 30,000 and 40,000.'],
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**A decision that stays**',
      'A shop can change its prices overnight. It cannot change its address overnight. Where a works stands, and how the rooms inside follow each other, decides about cost for many years.',
      '',
      '**What draws a works to a place?**',
      '- **Materials, power and transport.** A sugar mill goes to the cane, which is heavy and spoils. A smelter goes to cheap power.',
      '- **Customers.** Bread, repair and care must be close to people. So must goods that are bulkier than what goes into them.',
      '- **Labour.** Skill, numbers and wages. What counts is wage **and** output for each hour.',
      '- **Law, government and nature.** Taxes, support, rules on waste, climate, and the goodwill of the neighbours.',
      '- **Rivals.** Sometimes it is good to be far from them, sometimes a street full of shops draws more buyers.',
      '',
      '**Steps:** fix the aim, list the factors, choose region, town and plot in turn, compare the sites that are left, and decide. The next steps show three ways to compare.',
    ].join('\n'),
  },
  {
    type: 'steps',
    title: 'A maker of ready meals looks for a site',
    steps: [
      { title: 'Factor rating: weights and scores', md: `The board gives weights: farms 40%, customers 30%, labour 20%, community 10%. Site A scores 90, 60, 50 and 50 out of 100. Site B scores 60, 70, 75 and 85.` },
      { title: 'Multiply and add', md: `A: 36 + 18 + 10 + 5 = **${RATING.A}**. B: 24 + 21 + 15 + 8.5 = **${RATING.B}**. A leads, although B has the higher plain average, 72.5 against 62.5.` },
      { title: 'Test the result', md: `The weights are a matter of judgement. With 35% each for farms and customers, A has ${RATING2.A} and B has ${RATING2.B}. The lead has turned round. So the two sites are about equal, and other points must decide.` },
      { title: 'Centre of gravity: the map', md: 'Three towns are to be supplied from one kitchen. On a map with kilometres to the east (x) and north (y), they lie at (20, 80), (60, 30) and (100, 60). Loads: 300, 500 and 200 tonnes.' },
      { title: 'Weigh the coordinates', md: `x = (300 × 20 + 500 × 60 + 200 × 100) ÷ 1,000 = **${CENTRE.x}**. y = (300 × 80 + 500 × 30 + 200 × 60) ÷ 1,000 = **${CENTRE.y}**.` },
      { title: 'Use it with care', md: `The point (${CENTRE.x}, ${CENTRE.y}) shows the region to search in. It may fall on a lake, and it knows nothing of roads or prices. It also need not give the very smallest number of tonne-kilometres, so compare the plots near it.` },
    ],
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'example',
    title: 'Worked example: three sites and the volume',
    md: [
      'The firm has three offers. Which one is the cheapest depends on how much it will sell.',
      '',
      '**1. Order the sites by fixed cost:** P, Q, R. Their variable cost falls in the same order, so each of them may win somewhere.',
      `**2. P and Q cost the same** at (${rs(1_600_000)} − ${rs(1_000_000)}) ÷ (${rs(120)} − ${rs(90)}) = **${n(second.from)} meals**.`,
      `**3. Q and R cost the same** at (${rs(2_800_000)} − ${rs(1_600_000)}) ÷ (${rs(90)} − ${rs(60)}) = **${n(third.from)} meals**.`,
      `**4. Read off the ranges.** Up to ${n(second.from)} meals: P. From ${n(second.from)} to ${n(third.from)}: Q. Beyond: R. At a limit itself, two sites cost the same, and other points may decide between them.`,
      '',
      'P and R also cost the same somewhere, at 30,000 meals. This crossing has no meaning, because Q is cheaper than both of them there.',
    ].join('\n'),
    table: { head: ['Site', 'Fixed cost a year', 'Variable cost of a meal'], rows: SITES.map((s, i) => ['PQR'[i] as string, rs(s.fixed), rs(s.variable)]) },
  },
  {
    type: 'diagram',
    svg: picture,
    alt: 'Yearly cost of the three sites against meals a year. P starts lowest and is steepest, R starts highest and is flattest. A thick line follows the cheapest site: P up to 20,000 meals, Q from there to 40,000 meals, then R. Dots mark the two changes.',
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'text',
    md: [
      '**Inside the works: kinds of layout**',
      '- **Process layout:** like machines together, each job on its own way. Fits many different small orders, as in a hospital. Much carrying, much waiting.',
      '- **Product layout (line):** machines in the order of the work. Fits one product in large, steady numbers. Little carrying, but its special machines cost more to buy, one stop halts all, and change is dear.',
      '- **Fixed position:** the product stays, and people and tools come. Ships, dams, large generators.',
      '- **Cellular layout:** **group technology** sorts parts into families of like shape or work. A cell has all machines for its family. It joins the short flow of a line with some of the variety of a process layout.',
      '- **Combination:** for example, parts by process and assembly on a line.',
      '',
      '**What makes a layout good?**',
      '- short ways, and no going back,',
      '- full use of space, height included,',
      '- safe, light and healthy places to work,',
      '- easy control, and room for change,',
      '- a price that the savings can pay for.',
      '',
      '**When to look at it again?** New products or methods, new volumes, jams, long ways, accidents.',
    ].join('\n'),
  },
  {
    type: 'steps',
    title: 'Which rooms should be neighbours?',
    steps: [
      { title: 'Count the trips', md: 'A day at the kitchen: Cooking – Filling 100 trips, Store – Cooking 60, Store – Filling 30, Store – Office 10. Four rooms lie in a row, 20 m from middle to middle.' },
      { title: 'Today', md: `Store, Office, Filling, Cooking: 100 × 20 + 60 × 60 + 30 × 40 + 10 × 20 = **${n(TODAY)} m** a day. The worst route is Store – Cooking, with 60 trips across three rooms.` },
      { title: 'A better order', md: `Office, Store, Cooking, Filling: 100 × 20 + 60 × 20 + 30 × 40 + 10 × 20 = **${n(PROPOSED)} m**. The two busiest routes now join neighbours.` },
      { title: 'Is it the best?', md: `Four rooms can be filled in 4 × 3 × 2 × 1 = 24 ways, or 12 if left and right do not matter. None of them needs fewer than ${n(BEST)} m. With many rooms, nobody can try all ways. Then two rooms at a time are exchanged as long as it helps. This gives a good plan, but not surely the best.` },
    ],
  },
  {
    type: 'why',
    md: [
      '**Why trips × distance, and not just distance?**',
      'You keep the salt beside the stove and the cake tin on the top shelf. The tin is a long way off, but you need it twice a year. The salt you need ten times a day. A long way costs only when somebody goes it. So a layout is judged by the metres that are really walked, and the busiest routes deserve the shortest ways. Danger comes before this sum: sparks and solvents must never be neighbours, however many trips there are.',
    ].join('\n'),
  },
];

// ---------------------------------------------------------------- cards

const card = cardMaker(T);
const cards = [
  card('c1', 'When does a works go near its raw material?', 'When the material is heavy, loses much weight in the process, or spoils quickly.', 'Sugar mills in the cane fields; cement works beside limestone.', 'Looking at the price of land only.'),
  card('c1', 'When does a works go near its customers?', 'When the product is bulkier or spoils faster than its inputs, or when the service must reach people quickly.', 'Bread, bottled drinks, lift repair.', 'Forgetting that a service cannot be stored.'),
  card('c1', 'Four groups of location factors', 'Materials, power and transport; customers and rivals; labour; law, government, nature and community.', 'A smelter at a dam; a design office near colleges.', 'Leaving out what cannot be measured in rupees.'),
  card('c1', 'Low wages: a reason to move?', 'Only if output for each hour does not fall as much. Labour cost of a unit = wage ÷ output.', 'Wage and output both 30% lower: nothing gained.', 'Comparing wages alone.'),
  card('c2', 'Factor rating', 'Weight of each factor × score of the site, added up. The site with the highest total leads.', '0.4 × 90 + 0.3 × 60 + 0.2 × 50 + 0.1 × 50 = 69.', 'Adding the scores without the weights.'),
  card('c2', 'What should follow a narrow lead in factor rating?', 'A test with other sensible weights. If the order turns, the sites are about equal.', '69 against 68.5 turns into 67.5 against 69.', 'Buying the plot because of half a point.'),
  card('c3', 'Centre of gravity', 'x = Σ(load × x) ÷ Σ load, and y in the same way.', '(300 × 20 + 500 × 60 + 200 × 100) ÷ 1,000 = 56.', 'Taking the plain average of the coordinates.'),
  card('c3', 'What the centre of gravity does not know', 'Roads, rivers, prices of land, rules. It gives a region to search in, not a plot.', 'The centre falls into a national park.', 'Building exactly there at any price.'),
  card('c4', 'Volume at which two sites cost the same', 'Difference of the fixed costs ÷ difference of the variable costs.', '₹ 6,00,000 ÷ ₹ 30 = 20,000.', 'Adding the costs instead of taking differences.'),
  card('c4', 'Which site wins at which volume?', 'Low fixed cost at small volumes, low variable cost at large ones. A middle site may win in between.', 'P up to 20,000, Q up to 40,000, then R.', 'Using a crossing at which a third site is cheaper.'),
  card('c5', 'Process layout', 'Like machines or rooms together. Fits many different jobs. Much carrying and waiting.', 'Hospital, repair shop.', 'Thinking that it shows the order of the process.'),
  card('c5', 'Product layout', 'Machines in the order of the work. Fits large, steady demand for one product. One stop halts the line.', 'Bottling, car assembly.', 'Choosing it for forty products in small numbers.'),
  card('c5', 'Fixed-position layout', 'The product stays, and people, tools and materials come to it.', 'Ship, dam, bridge.', 'Using the name for any machine that is bolted down.'),
  card('c5', 'Cellular layout and group technology', 'Parts are sorted into families by shape or work. Each cell has the machines for its family.', 'Six machines in a U for forty like gears.', 'Taking a cell for a department of like machines.'),
  card('c6', 'Principles of a good layout', 'Short ways, order of the work, full use of space, safety and comfort, room for change, small outlay.', 'Shelves to the roof; busy rooms side by side.', 'Looking at the floor and forgetting the height.'),
  card('c6', 'When to look at a layout again', 'New product, method or volume; jams, long ways, going back; accidents and complaints.', 'Parts go from hall 1 to hall 3 and back to hall 1.', 'Waiting until the building is too small.'),
  card('c7', 'Trips × distance', 'For each pair of rooms, trips × metres, added up over all pairs. The smallest total is best.', '100 × 20 + 60 × 60 + 30 × 40 + 10 × 20 = 7,000 m.', 'Making rooms neighbours that hardly need each other.'),
  card('c7', 'Exchanging two rooms at a time', 'Keep each exchange that lowers the total. Stop when none helps. The plan is good, but maybe not the best.', '7,000 m, then 5,200 m, then 4,600 m.', 'Counting only the route that gets shorter.'),
];

// ---------------------------------------------------------------- hand-written questions

const written: WrittenQuestion[] = [
  {
    conceptId: 'c1',
    difficulty: 'medium',
    text: 'To make 1 tonne of a metal, 6 tonnes of ore are needed. The ore can be carried for ₹ 2 a tonne-km and the metal for ₹ 5. The mine and the only customer are 400 km apart. Where should the smelter stand, going by transport alone?',
    hints: ['What does 1 km cost for each tonne of metal, before and after smelting?'],
    working: 'Ore for 1 tonne of metal: 6 × ₹ 2 = ₹ 12 a km. Metal: ₹ 5 a km.',
    explanation: 'At the mine. Each km costs ₹ 12 for the ore, but only ₹ 5 for the metal. At the mine, the transport costs ₹ 2,000 a tonne of metal, at the customer ₹ 4,800.',
    choices: [
      ['At the customer, as metal is dearer to carry', 'Compared one tonne of each.', 'A tonne of metal takes 6 tonnes of ore, or ₹ 12 a km.', 'key'],
      'At the mine, as ₹ 5 a km is less than ₹ 12',
      ['Half-way, so that both ways are short', 'Split the difference.', 'Each km nearer to the mine saves ₹ 7, so half-way costs more than the mine.'],
      ['Anywhere, as the whole way is always 400 km', 'Looked at km and not at cost.', 'A km with ore costs more than twice as much as a km with metal.'],
    ],
  },
  {
    conceptId: 'c2',
    difficulty: 'easy',
    text: 'In a factor rating, one factor gets a score of 0 for site C: the law forbids the works there. The other factors are excellent, and C has the highest total. What should be done?',
    hints: ['Can good schools make up for a ban?'],
    working: 'A ban is a condition. It cannot be weighed against other points.',
    explanation: 'Site C has to be struck out. Conditions that must be met come first, and only the sites that pass them are rated.',
    choices: [
      ['Site C is chosen, as it has the highest total', 'Let good points make up for a ban.', 'A works that may not be built has no use, however good its roads are.', 'key'],
      ['The factor is left out, so that C wins fairly', 'Removed the problem from the paper.', 'The ban stays, whether it is rated or not.'],
      ['The weight of this factor is raised to 50%', 'Tried to solve it with weights.', 'With other scores, C could still win. A ban is not a matter of degree.'],
      'Site C is struck out before the rating',
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'complex',
    text: 'Site P: ₹ 12 lakh a year and ₹ 80 a unit. Site Q: ₹ 20 lakh and ₹ 60. Site R: ₹ 22 lakh and ₹ 62. Between which volumes is R the cheapest?',
    hints: ['Compare R with Q line by line.'],
    working: 'R has a higher fixed cost and a higher variable cost than Q.',
    explanation: 'At no volume. R costs more than Q in fixed cost and on each unit, so Q beats it everywhere. Only the point where P and Q cost the same matters: 40,000 units.',
    choices: [
      'At none, as Q costs less in both respects',
      ['From about 55,600 units on', 'Compared R with P only.', 'There R begins to beat P, but Q is cheaper than both from 40,000 units on.', 'key'],
      ['From 40,000 units on', 'Took the crossing of P and Q for that of R.', 'From 40,000 units on, Q is the cheapest.'],
      ['Up to 40,000 units', 'Took R for the site with the lowest fixed cost.', 'That is P, with ₹ 12 lakh.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'medium',
    text: 'A firm makes 3,00,000 kettles a year on a line. It wins an order for 200 giant kettles for hotels, each made in its own way. How should it make them?',
    hints: ['What would 200 odd pieces do to the line?'],
    working: 'The line is set for one product. The order is small and varied.',
    explanation: 'In a small separate workshop with machines for general use. The line goes on undisturbed, and the giant kettles get the flexible layout they need. Many works combine layouts in this way.',
    choices: [
      ['On the line, between the other kettles', 'Broke the even flow of the line.', 'Each giant kettle would stop it for a set-up, and 3,00,000 others would wait.', 'key'],
      ['On a second line built for the giant kettles', 'Built a line for 200 pieces.', 'A line pays only for large and even numbers.'],
      'In a separate workshop with general machines',
      ['Not at all, as a works must keep to one layout', 'Set up a rule that does not exist.', 'Layouts are often combined.'],
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'complex',
    text: 'Three rooms lie in a row, 10 m from middle to middle. Trips a day: Cutting – Sewing 50, Sewing – Ironing 40, Cutting – Ironing 45. Which room should be in the middle?',
    hints: ['Only one pair has to walk 20 m. Which pair should that be?'],
    working: 'The outer pair walks 20 m, the others 10 m. Fewest metres if the outer pair has the fewest trips: Sewing – Ironing with 40.',
    explanation: 'Cutting. Then Sewing and Ironing are apart, the pair with the fewest trips: (50 + 45) × 10 + 40 × 20 = 1,750 m. With Sewing in the middle it would be 1,800 m, and with Ironing 1,850 m.',
    choices: [
      ['Sewing, as it comes second in the order of the work', 'Followed the order of the work.', 'Then Cutting and Ironing with 45 trips are apart: 1,800 m.', 'key'],
      ['Ironing, as it has the fewest trips in all', 'Took the quietest room for the middle.', 'Then the 50 trips between Cutting and Sewing go 20 m: 1,850 m.'],
      ['Any of the three, as the way is the same', 'Overlooked that trips differ.', 'The totals are 1,750, 1,800 and 1,850 m.'],
      'Cutting, so that the pair with 40 trips is apart',
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

// ---------------------------------------------------------------- ladder

const ladder = [
  lessonLevel(T, 1, 'Lesson: the right place, inside and out'),
  cardsLevel(T, 2, 'Cards: sites, layouts and formulas'),
  questionLevel(T, 3, 'recognition', 'Factors, layouts and principles', 10, 0.8, {
    templateIds: ['T04.which-factor-decided', 'T04.which-layout', 'T04.which-principle'],
    handwrittenIds: hwIds(T, 2),
  }),
  questionLevel(T, 4, 'practice', 'One method at a time', 10, 0.7, {
    templateIds: ['T04.weighted-score', 'T04.centre-of-gravity', 'T04.cost-at-the-cheapest-site', 'T04.metres-a-day'],
  }),
  questionLevel(T, 5, 'guided', 'Two steps at a time', 8, 0.7, {
    templateIds: ['T04.ranking-of-sites', 'T04.centre-moves-with-a-new-town', 'T04.volume-where-two-sites-cost-the-same', 'T04.true-location'],
  }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Comparing sites and layouts', 10, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['medium'], handwrittenIds: hwIds(T, 1, 4) }),
  questionLevel(T, 7, 'complex', 'Ranges, exchanges and advice', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 3, 5) }),
  questionLevel(T, 8, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 9, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 180 }),
];

const glossary = [
  { term: 'Facility location', definition: 'The choice of the place where a works, store or service is to stand.' },
  { term: 'Factor rating', definition: 'A comparison of sites by scores for several factors, each with a weight.' },
  { term: 'Centre of gravity', definition: 'The point on a map whose coordinates are the averages of the places served, weighted by their loads.' },
  { term: 'Load', definition: 'What makes transport dear, such as the tonnes or trips to a place.' },
  { term: 'Facility layout', definition: 'The arrangement of departments, machines and stores inside a works.' },
  { term: 'Process layout', definition: 'A layout in which machines of one kind stand together.' },
  { term: 'Product layout', definition: 'A layout in which machines stand in the order of the work on one product.' },
  { term: 'Fixed-position layout', definition: 'A layout in which the product stays in its place and people and tools come to it.' },
  { term: 'Cellular layout', definition: 'A layout with groups of different machines, each for a family of like parts.' },
  { term: 'Group technology', definition: 'Sorting parts into families by shape or by the work they need, so that they can be made alike.' },
  { term: 'Trips × distance', definition: 'A measure of the carrying that a layout causes, added up over all pairs of departments; also called load–distance.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P09',
    unitId: 'P09-M2',
    unitTitle: 'Operations planning',
    title: 'Facility location and layout',
    summary:
      'What draws a works to a place, sites compared by factor rating, centre of gravity and cost at each volume, the kinds of layout and what each fits, and arranging departments so that busy routes are short.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
