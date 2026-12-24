/**
 * N05 Transportation, special cases: the topic pack. The simple dummy, a barred route and a profit table are known from
 * Paper 9. Here the dummy costs something, places compete for scarce goods, making and overtime join the freight, the
 * table spans several months, and several best plans leave a choice to the managers.
 */
import { M, overPeriods } from '@/engine/operations/freightCases';
import type { Freight } from '@/engine/operations/transport';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';

const T = 'N05';

const concepts: Concept[] = [
  { id: 'c1', title: 'More supply than demand', oneLiner: 'A dummy column takes the rest. Its cells hold what a spare unit costs, not always zero.', links: ['c2', 'c7'] },
  { id: 'c2', title: 'More demand than supply', oneLiner: 'A dummy row stands for missing goods. Its cells hold the penalties.', links: ['c1', 'c3'] },
  { id: 'c3', title: 'Barred, agreed and promised', oneLiner: 'Bar a cell with M. Send an agreed quantity first, then plan the rest.', links: ['c2', 'c4'] },
  { id: 'c4', title: 'The highest profit', oneLiner: 'Fill the dummy with its profit, take every figure from the highest one, then solve.', links: ['c1', 'c3'] },
  { id: 'c5', title: 'Too few routes in use', oneLiner: 'A nil load ties the lines together, at the start or on the way.', links: ['c6'] },
  { id: 'c6', title: 'Several best plans', oneLiner: 'An index of nil opens a second plan at the same cost. Other reasons decide.', links: ['c5', 'c7'] },
  { id: 'c7', title: 'Making, freight and overtime together', oneLiner: 'Each kind of working time is a source. The cell holds the whole cost up to delivery.', links: ['c1', 'c8'] },
  { id: 'c8', title: 'Planning over several months', oneLiner: 'Months of making are sources, months of sale are places, storage is the freight.', links: ['c7', 'c3'] },
];

// ---------------------------------------------------------------- worked figures

/** Two plants, three shops, 20 crates too few. The dummy row holds the penalties. */
export const SHORT: Freight = { cost: [[6, 10, 14], [9, 7, 16], [8, 11, 12]], supply: [60, 50, 20], demand: [40, 50, 40] };
/** Making and freight of one fan: normal time and overtime of the plants A and B, and a dummy column. */
export const OVERTIME: Freight = { cost: [[55, 59, 64, 0], [67, 71, 76, 0], [68, 62, 60, 0], [76, 70, 68, 0]], supply: [80, 30, 60, 20], demand: [50, 60, 60, 20] };
/** Profit on one unit, with a dummy column. */
export const PROFIT = [[30, 42, 18, 0], [24, 35, -4, 0], [28, 33, 12, 0]];
/** Three months of making. */
export const MONTHS = overPeriods([{ want: 60, normal: 100, cost: 40, extra: 0, extraCost: 0 }, { want: 110, normal: 100, cost: 44, extra: 0, extraCost: 0 }, { want: 120, normal: 100, cost: 48, extra: 0, extraCost: 0 }], 3).p;
/** A plan with an index of nil on B–P. */
export const TWIN: Freight = { cost: [[4, 6, 9], [7, 9, 5]], supply: [50, 40], demand: [30, 35, 25] };

const show = (k: number) => (k >= M ? 'barred' : String(k));
const body = (rows: readonly string[], p: Freight) => p.cost.map((r, i) => [rows[i] as string, ...r.map(show), String(p.supply[i])]);
const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c2',
    difficulty: 'medium',
    text: 'In the lesson, shop R has the highest penalty of all, ₹ 12 a crate. Still R goes short in the best plan of Lalita Juices. Why?',
    hints: ['What does the firm save if a crate for R is not sent?'],
    working: 'R costs 14 or 16 to reach. Without a crate for R: pay 12, save 14 from A. Without a crate for P: pay 8, save only 6.',
    explanation: 'Leaving out a crate for R saves more freight than the penalty costs. For P it is the other way round.',
    choices: [
      'As R is dear to reach, so that leaving it out saves much freight',
      ['As R has the lowest demand of the three', 'Looked at the demand.', 'R wants 40 crates, as many as P. The costs decide, not the size.', 'key'],
      ['As the dummy row always goes to the last column', 'Took the dummy row for a leftover.', 'With penalties in its cells, the dummy row is planned like the real ones.'],
      ['As the penalty is paid only once for all crates', 'Read the penalty wrongly.', 'It is paid for each crate that is missing.'],
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'medium',
    text: 'In the lesson, plant B works 20 fans of overtime and plant A only 10, although A has room for 30. Overtime adds ₹ 12 a fan at A and ₹ 8 at B. The union at B wants no overtime. What would each fan cost that moves from B’s overtime to A’s, if it is for shop Q?',
    hints: ['Compare the two cells of column Q in the overtime rows.'],
    working: 'A overtime–Q costs 71, B overtime–Q costs 70.',
    explanation: '₹ 1 a fan. For all 20 fans that is ₹ 20 a month, a small price if it settles the matter.',
    choices: [
      ['₹ 4, as overtime adds 12 at A and 8 at B', 'Compared the extra wages only.', 'Making and freight differ between the plants too. Compare the whole cells.', 'key'],
      ['Nothing, as both are overtime', 'Took all overtime for equal.', 'The two cells hold ₹ 71 and ₹ 70.'],
      '₹ 1, as the two cells hold 71 and 70',
      ['₹ 71, as A has to make the fan', 'Forgot that B saves the fan.', 'B no longer makes it and saves ₹ 70.'],
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**Real problems do not fit the plain table**',
      'The topic “The transportation problem” showed the simple dummy, a barred route and a table of profits. In practice a dummy costs money, customers have contracts, and plants work overtime. The method stays the same. The art is to write the right figure into each cell.',
      '',
      '**Ask one question for each cell: what does one more unit here cost the firm?**',
      '- **Dummy column** (supply above demand): the cost of a spare unit, such as storage. It is zero only if a spare unit costs nothing.',
      '- **Dummy row** (demand above supply): the penalty or the lost margin for a unit that is not delivered.',
      '- **Barred or prohibited route:** a cost **M**, far above all others. The same M goes into the dummy row for a customer who must get everything.',
      '- **Agreed or preferred route:** send the agreed quantity first. Take it off supply and demand, and plan the rest.',
      '- **Further source:** overtime, old stock or goods bought from outside. Each gets a row, as it has a limit and a cost of its own.',
      '',
      'If M still stands in the best plan, the wishes cannot all be met. Then a ban or a promise has to give way.',
    ].join('\n'),
  },
  {
    type: 'example',
    title: 'Worked example: who goes short?',
    md: [
      'Lalita Juices has 110 crates in the plants A and B, but the shops P, Q and R want 130. For each crate not delivered it pays ₹ 8 at P, ₹ 11 at Q and ₹ 12 at R. The dummy row gets the missing 20 crates and these penalties.',
      '',
      '**Best plan:** A–P 40, A–R 20, B–Q 50, Dummy–R 20.',
      'Freight: 240 + 280 + 350 = 870. Penalty: 20 × 12 = 240. Together **₹ 1,110**.',
      '',
      '**The trap:** P has the lowest penalty. If P went short by 20, the best total would be ₹ 1,190. P is cheap to reach, so leaving it out saves little freight.',
      '',
      '**A promise:** suppose R must get all 40 crates. Then its cell in the dummy row is barred. Now P goes short, and the total is ₹ 1,190. The promise to R costs 1,190 − 1,110 = **₹ 80**. This figure belongs in the talk with the customer.',
    ].join('\n'),
    table: { caption: 'Freight and penalties for one crate (₹)', head: ['From', 'P', 'Q', 'R', 'Supply'], rows: [...body(['A', 'B', 'Dummy'], SHORT), ['Demand', '40', '50', '40', '130']] },
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'example',
    title: 'Worked example: making, freight and overtime',
    md: [
      'Mohini Fans makes a fan for ₹ 50 at plant A and ₹ 56 at plant B. Overtime adds ₹ 12 at A and ₹ 8 at B. Freight to the shops P, Q and R is 5, 9 and 14 from A, and 12, 6 and 4 from B. The shops want 170 fans.',
      '',
      '**Four sources:** normal time and overtime of each plant. Each cell holds making + overtime + freight. A overtime–Q: 50 + 12 + 9 = 71. The rows can make 190, so a dummy column takes 20 at no cost.',
      '',
      '**Best plan:** A normal–P 50, A normal–Q 30, A overtime–Q 10, B normal–R 60, B overtime–Q 20. A keeps 20 fans of overtime idle.',
      'Cost: 2,750 + 1,770 + 710 + 3,600 + 1,400 = **₹ 10,230**.',
      '',
      '**Expect several best plans here.** The two rows of a plant differ by the same amount in every shop column. So goods made in normal time and in overtime can change places at no cost. The total cost stays the same.',
      '',
      '**Over several months** it works in the same way. The month of making is the source and the month of sale is the place. The cell holds making + storage for the months between. Making for an earlier month is barred. The next steps show it.',
    ].join('\n'),
    table: { caption: 'Making and freight for one fan (₹)', head: ['Made in', 'P', 'Q', 'R', 'Dummy', 'Can make'], rows: [...body(['A normal', 'A overtime', 'B normal', 'B overtime'], OVERTIME), ['Wanted', '50', '60', '60', '20', '190']] },
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'steps',
    title: 'Three months in one table',
    steps: [
      { title: 'The case', md: 'A plant can make 100 units in each month. Orders are 60 in April, 110 in May and 120 in June. A unit costs ₹ 40, ₹ 44 and ₹ 48 to make. Storage is ₹ 3 a month.' },
      { title: 'Fill the cells', md: 'Made in April: 40 for April, 43 for May, 46 for June. Made in May: barred, 44, 47. Made in June: barred, barred, 48. The dummy column takes 300 − 290 = 10 units.' },
      { title: 'Solve', md: 'Best plan: April makes 60 for April and 40 for May. May makes 70 for May and 30 for June. June makes 90 for June, and 10 stay unmade.' },
      { title: 'Cost', md: '2,400 + 1,720 + 3,080 + 1,410 + 4,320 = **₹ 12,930**. Of this, storage is 70 × 3 = ₹ 210.' },
      { title: 'Read the plan', md: 'April works at full capacity, though its own orders are only 60. An April unit for May costs 43, less than the 44 of May. The idle 10 units lie in June, the dearest month. Making everything as late as possible would cost ₹ 12,950.' },
    ],
  },
  {
    type: 'example',
    title: 'Highest profit, nil loads and several best plans',
    md: [
      '**Highest profit.** The table shows profits. Supply is 60, 50 and 70, demand is 50, 60 and 40. First add the dummy column with a profit of 0. Then take **every** figure from the highest one, 42. The dummy becomes 42, not 0, and the loss of −4 becomes 42 − (−4) = 46. These figures are the **relative losses**, also called regrets. Solve for the lowest total.',
      'Best plan: A–Q 40, A–R 20, B–Q 20, C–P 50, C–R 20, and 30 units of B stay unmade. Profit, with the first table: 1,680 + 360 + 700 + 1,400 + 240 = **₹ 4,380**.',
      '',
      '**Too few routes.** A plan needs m + n − 1 used cells for the test, and the dummy counts as a line. If one is missing, put a nil load (ε) on the cheapest empty cell from which no loop can be drawn. The plan is **degenerate**, but it can still be the best.',
      '',
      '**Several best plans.** Say A–P 30, A–Q 20, B–Q 15 and B–R 25 is a best plan, and B–P has the index 0. Its loop is B–P (+), B–Q (−), A–Q (+), A–P (−). Moving 15 gives a second plan at the same cost: A–P 15, A–Q 35, B–P 15, B–R 25. Moving 5 or 10 gives a mix, and that is a best plan too. Now other points decide: a safer road, a wish of a customer, a carrier with little room.',
    ].join('\n'),
    table: { caption: 'Profit on one unit (₹)', head: ['From', 'P', 'Q', 'R', 'Dummy'], rows: PROFIT.map((r, i) => [['A', 'B', 'C'][i] as string, ...r.map((x) => (x < 0 ? `−${-x}` : String(x)))]) },
  },
  {
    type: 'why',
    md: [
      '**Why must the dummy be turned too?**',
      'The method looks for the lowest total of relative losses. In a real cell the relative loss says: so much less than the best route. A unit that is not made earns nothing. So it lies the full 42 below the best route.',
      'With a 0 in the whole dummy column, the best plan would still be the same. In every plan the same 30 units go into this column. But the least cost method would load these cells first, and the total would not fit: 180 × 42 less the total of the losses gives the profit of ₹ 4,380 only if the dummy is turned as well.',
    ].join('\n'),
  },
];

// ---------------------------------------------------------------- cards

const card = cardMaker(T);

const cards = [
  card('c1', 'Unbalanced transportation problem', 'Total supply and total demand differ. A dummy row or column makes them equal.', 'Supply 190, demand 170: a dummy column takes 20.', 'Making the totals equal by changing a real order.'),
  card('c1', 'Dummy destination', 'A column for goods or capacity that nobody needs. Its cells hold the cost of a spare unit.', 'Storage of ₹ 4 a unit: the cell holds 4.', 'Writing zero without asking what a spare unit costs.'),
  card('c1', 'When is zero right in a dummy cell?', 'If a spare unit costs nothing extra. If it costs the same at all sources, zero gives the same plan, and the cost is added at the end.', 'Hours that are simply not worked.', 'Using zero when only some plants must pay for storage.'),
  card('c2', 'Dummy source', 'A row for goods that are missing. Its cells hold the penalty or the lost margin of each place.', '130 wanted, 110 there: a dummy row with 20.', 'Reading its loads as goods that arrive.'),
  card('c2', 'Which place goes short?', 'The one at which penalty less saved freight is lowest. Solving the table finds it.', 'R pays 12 but saves 14: R goes short.', 'Taking the place with the lowest penalty.'),
  card('c2', 'Same penalty at every place', 'The total penalty is then the same in every plan. Freight alone decides who goes short.', '20 crates at ₹ 10 anywhere: always ₹ 200.', 'Adding the penalty to some plans only.'),
  card('c3', 'Prohibited route', 'A pair that no plan may use. Its cell gets M, a cost far above all others.', 'The bridge from B to Q is closed.', 'Leaving the cell at zero.'),
  card('c3', 'M in the best plan', 'The wishes cannot all be met. A ban must be lifted, or some place goes short.', 'Only plant C may serve R, but C has too little.', 'Making M larger and solving again.'),
  card('c3', 'Preferred or agreed route', 'A quantity goes over it in any case. Send it first, take it off both totals, and plan the rest.', '30 units from A to P are agreed: A and P lose 30.', 'Leaving the totals as they were.'),
  card('c3', 'Customer who must be served in full', 'With goods missing, bar the cell of this customer in the dummy row.', 'R must get all: Dummy–R holds M.', 'Barring the whole dummy row.'),
  card('c3', 'Price of a promise or a ban', 'Lowest cost with it less lowest cost without it.', '1,190 − 1,110 = ₹ 80 for the promise to R.', 'Taking the freight of the route for its price.'),
  card('c4', 'Relative loss (regret)', 'Highest profit of the table less the profit of the cell. The lowest total gives the highest profit.', '42 − 18 = 24. For a loss: 42 − (−4) = 46.', 'Using the highest profit of each row.'),
  card('c4', 'Dummy in a profit table', 'It gets its own profit first, mostly 0. Then it is turned like all other cells.', '42 − 0 = 42.', 'Leaving it at 0. Then the total of the losses does not fit the profit.'),
  card('c4', 'Profit on a route', 'Selling price − cost of making − freight. It can be below nil.', '100 − 62 − 42 = −4.', 'Leaving out the making cost when plants make at different costs.'),
  card('c5', 'Degeneracy', 'Fewer than m + n − 1 cells are in use. It can appear in the first plan or during an improvement.', '4 used cells in a table of 3 × 3.', 'Calling such a plan impossible.'),
  card('c5', 'Where may a nil load stand?', 'On an empty cell from which no loop can be drawn. The cheapest such cell is usual.', 'ε on the cheapest free cell that joins two groups of lines.', 'Taking the cheapest empty cell without looking for a loop.'),
  card('c5', 'Nil load on a loop at a minus sign', 'No goods can move. The nil load goes to the new cell, and the test is made again.', 'Loads 0 and 35 fall: move 0.', 'Moving 35 and getting −35.'),
  card('c6', 'Alternative best plan', 'An empty cell with the index nil opens it. Move goods round its loop at no extra cost.', 'B–P has the index 0: move 15.', 'Going on until no index is nil.'),
  card('c6', 'Mix of two best plans', 'Move only a part of the possible quantity. The cost stays the same.', '5, 10 or 15 on B–P: always ₹ 500.', 'Thinking that only the two end plans are best.'),
  card('c6', 'How to choose between best plans', 'By points outside the table: risk, quality, a wish of a customer, room of a carrier.', 'Same cost, but one plan avoids the hill road.', 'Letting the order in which they were found decide.'),
  card('c7', 'Overtime in the table', 'A row of its own for each plant, with its own limit. The cell holds making in overtime + freight.', '50 + 12 + 9 = ₹ 71.', 'Using one average cost for normal time and overtime.'),
  card('c7', 'When do making costs belong in the table?', 'If they differ between sources that are not all used in full.', 'A makes at ₹ 50, B at ₹ 56, and capacity is left.', 'Planning by freight alone.'),
  card('c8', 'Months in a transportation table', 'Source: month of making. Place: month of sale. Cell: making + storage for the months between.', 'Made in April for June: 40 + 2 × 3 = ₹ 46.', 'Counting the month of making as a month of storage.'),
  card('c8', 'Cells below the diagonal', 'Goods cannot be sold before they are made. These cells are barred, unless late delivery is allowed at a penalty.', 'Made in June for May: barred.', 'Writing making cost less storage.'),
];

// ---------------------------------------------------------------- hand-written questions

const written: WrittenQuestion[] = [
  {
    conceptId: 'c1',
    difficulty: 'easy',
    text: 'Three stores hold 400 sacks, and the shops want 350. Unsold sacks stay where they are. Storing one costs ₹ 5 at each of the three stores. What changes if a planner writes 0 and not 5 into the dummy column?',
    hints: ['How many sacks stay behind in any plan?'],
    working: 'In every plan 50 sacks stay behind, at ₹ 5 each: ₹ 250.',
    explanation: 'The best plan stays the same. Its total cost comes out ₹ 250 too low, as this cost is the same in every plan.',
    choices: [
      ['The best plan changes, as storage is left out', 'Thought that each missing cost changes the plan.', 'Only a cost that differs between plans can change the choice.', 'key'],
      'The plan stays the same, but the cost looks ₹ 250 too low',
      ['Nothing changes, neither the plan nor the cost', 'Forgot the ₹ 250.', 'The 50 sacks do cost ₹ 5 each.'],
      ['The table becomes unbalanced', 'Mixed up costs and totals.', 'The dummy column still takes 50 sacks.'],
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'medium',
    text: 'In a table of profits the highest figure is 50. One route loses ₹ 6 a unit. A trainee writes 44 into its cell of the table of relative losses. What is right?',
    hints: ['Take the figure from 50, with its sign.'],
    working: '50 − (−6) = 56.',
    explanation: 'The cell must hold 56. The trainee treated the loss as a profit. With 44 the route would look ₹ 12 better than it is.',
    choices: [
      ['44 is right, as 50 − 6 = 44', 'Overlooked the sign.', 'The route loses 6. Taking off −6 adds 6.', 'key'],
      ['0 is right, as a loss is never planned', 'Struck the route out by hand.', 'A zero would make it look like the best route of all.'],
      ['−6 is right, as losses stay as they are', 'Turned only the profits.', 'All cells must be measured by the same highest figure.'],
      '56 is right, as the route lies that far below the best one',
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'medium',
    text: 'A plan for 3 plants and 4 shops with a dummy column uses 6 cells, two of them in the dummy column. How many nil loads does the test need?',
    hints: ['Count the lines, the dummy too.'],
    working: 'The table has 3 rows and 5 columns. Needed: 3 + 5 − 1 = 7. In use: 6.',
    explanation: 'One nil load. The dummy is a column like the others, and its two loads count as used.',
    choices: [
      ['None, as 3 + 4 − 1 = 6', 'Left out the dummy column.', 'The test has to find a figure v for the dummy too.', 'key'],
      'One, as 3 + 5 − 1 = 7',
      ['Two, as the loads in the dummy column do not count', 'Left the dummy loads out of the count.', 'They are loads of the plan. Without them the rows would not add up.'],
      ['Three, as only 4 real cells are used', 'Counted the real cells only.', 'All used cells count, also those of the dummy.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'complex',
    text: 'In a best plan without nil loads, two empty routes have the index 0. All others are above nil. Their loops have no corner in common. The first loop can move 20 units, the second 30. What can be said about the best plans?',
    hints: ['Can both loops be used, and in part?'],
    working: 'Each loop can move any quantity up to its limit at no cost. As they have no corner in common, they do not disturb each other.',
    explanation: 'The firm can move 0 to 20 round the first loop and, at the same time, 0 to 30 round the second. Every such mix has the lowest cost.',
    choices: [
      ['There are just two best plans', 'Counted the plans at the ends only.', 'Mixes are best plans too, and there are two loops.', 'key'],
      ['There are just three best plans, one for each loop and the first one', 'Forgot the mixes, and both loops at once.', 'Any part of the quantity may move, on both loops.'],
      'Any quantity up to 20 and up to 30 can move, also both at once',
      ['The plan is not the best yet, as two indices are nil', 'Took nil for below nil.', 'Only an index below nil lowers the cost.'],
    ],
  },
  {
    conceptId: 'c8',
    difficulty: 'complex',
    text: 'A plant makes a unit for ₹ 70 in January and ₹ 78 in February. Overtime adds ₹ 15. Storage is ₹ 6 a month. February orders exceed February’s normal time by 40 units. January has 25 units of normal time to spare, and overtime is possible in both months. What is the cheapest way to get the 40?',
    hints: ['List the cost of each way to have one unit in February.'],
    working: 'January normal: 70 + 6 = 76. January overtime: 85 + 6 = 91. February overtime: 78 + 15 = 93.',
    explanation: 'First the 25 units of January’s normal time at ₹ 76. Then 15 units of January’s overtime at ₹ 91, which is still ₹ 2 below February’s overtime.',
    choices: [
      ['40 in overtime in February, as no storage is paid', 'Looked at storage alone.', 'February’s overtime costs ₹ 93, the dearest of the three ways.', 'key'],
      ['25 in January’s normal time and 15 in February’s overtime', 'Stopped comparing after the first 25.', 'January’s overtime with storage costs 91, less than 93.'],
      '25 in January’s normal time and 15 in January’s overtime',
      ['40 in January’s overtime', 'Overlooked the spare normal time.', 'The 25 units of normal time cost only ₹ 76 with storage.'],
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

// ---------------------------------------------------------------- ladder

const ladder = [
  lessonLevel(T, 1, 'Lesson: the right figure for each cell'),
  cardsLevel(T, 2, 'Cards: words of the special cases'),
  questionLevel(T, 3, 'recognition', 'Dummies and what they cost', 10, 0.8, {
    templateIds: ['N05.true-about-special-cases', 'N05.figures-of-the-dummy-column', 'N05.dummy-with-overtime', 'N05.match-terms'],
    handwrittenIds: hwIds(T, 1),
  }),
  questionLevel(T, 4, 'practice', 'Overtime, months and mixes', 10, 0.7, {
    templateIds: ['N05.cost-in-an-overtime-row', 'N05.cost-of-making-early', 'N05.mix-of-two-best-plans', 'N05.dummy-with-overtime', 'N05.tf-special-cases'],
  }),
  questionLevel(T, 5, 'guided', 'How is it entered?', 8, 0.7, {
    templateIds: ['N05.how-is-it-entered', 'N05.dummy-in-a-profit-table', 'N05.true-about-several-best-plans'],
    handwrittenIds: hwIds(T, 2),
  }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Nil loads and second plans', 10, 0.7, {
    templateIds: ['N05.nil-loads-a-plan-needs', 'N05.test-with-a-nil-load', 'N05.load-in-the-second-best-plan', 'N05.judge-the-decision', 'N05.tf-several-best-plans'],
    handwrittenIds: hwIds(T, 3),
  }),
  questionLevel(T, 7, 'complex', 'Whole plans with a special case', 10, 0.7, {
    templateIds: ['N05.who-goes-short', 'N05.lowest-cost-with-penalties', 'N05.customer-who-must-be-served', 'N05.price-of-a-closed-route', 'N05.best-profit-with-idle-capacity', 'N05.best-use-of-money', 'N05.lowest-cost-with-overtime', 'N05.lowest-cost-over-three-months'],
    handwrittenIds: hwIds(T, 4, 5),
  }),
  questionLevel(T, 8, 'complex', 'Harder questions of all kinds', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'] }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 240 }),
];

const glossary = [
  { term: 'Unbalanced problem', definition: 'A transportation problem in which total supply and total demand differ.' },
  { term: 'Dummy source', definition: 'A row for goods that are missing, with penalties or zeros in its cells.' },
  { term: 'Dummy destination', definition: 'A column for goods or capacity that is left over.' },
  { term: 'Shortage penalty', definition: 'What the firm pays or loses for a unit that is not delivered.' },
  { term: 'Prohibited route', definition: 'A pair of source and place that no plan may use.' },
  { term: 'M (big M)', definition: 'A cost far above all others that keeps a cell out of every plan.' },
  { term: 'Preferred route', definition: 'A route on which an agreed quantity is sent before the rest is planned.' },
  { term: 'Maximisation problem', definition: 'A table of profits or returns in which the highest total is sought.' },
  { term: 'Relative loss matrix', definition: 'The table of profits after each figure is taken from the highest one. Also called the regret matrix.' },
  { term: 'Degeneracy', definition: 'Fewer than m + n − 1 used cells, at the start or during an improvement.' },
  { term: 'Epsilon (ε)', definition: 'A nil load that makes a cell count as used.' },
  { term: 'Multiple optimal solutions', definition: 'Several plans with the same lowest cost. An empty cell with the index nil shows them.' },
  { term: 'Overtime source', definition: 'A row for output in overtime, with its own limit and cost.' },
  { term: 'Production scheduling problem', definition: 'A transportation table with months of making as sources and months of sale as places.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P16',
    unitId: 'P16-M7',
    unitTitle: 'Transportation',
    title: 'Transportation: special cases',
    summary:
      'Dummies that cost something; penalties and customers who must be served; barred and agreed routes; the highest profit with idle capacity; nil loads; several best plans and how to choose; making, freight and overtime in one table; and plans over several months.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
