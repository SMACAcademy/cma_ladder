/** T14 The transportation problem: the topic pack. The plans of the lesson come from the engine and are checked by hand in the test. */
import { formatRupees as r } from '@/engine/math/money';
import { chances, costOf, leastCost, northWest, optimise, potentials, tieUp, vogel, type Freight, type Loads } from '@/engine/operations/transport';
import { freightTable, planTable } from '@/generators/T/T14.shared';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';

const T = 'T14';

const concepts: Concept[] = [
  { id: 'c1', title: 'The table and its totals', oneLiner: 'Plants stand in rows, shops in columns. A plan fills m + n − 1 routes and keeps every total.', links: ['c2', 'c7'] },
  { id: 'c2', title: 'The north-west corner rule', oneLiner: 'Fill the table from the top left, step by step, without a look at the costs.', links: ['c1', 'c3'] },
  { id: 'c3', title: 'The least cost method', oneLiner: 'Load the cheapest open route of the whole table, again and again.', links: ['c2', 'c4'] },
  { id: 'c4', title: 'Vogel’s method', oneLiner: 'Load first where missing the cheapest route would cost the most.', links: ['c3', 'c5'] },
  { id: 'c5', title: 'Testing a plan', oneLiner: 'Row and column figures from the used routes show whether an empty route would save money.', links: ['c4', 'c6'] },
  { id: 'c6', title: 'Loops and degenerate plans', oneLiner: 'Goods move round a closed path. A nil load helps when a used route is missing.', links: ['c5', 'c1'] },
  { id: 'c7', title: 'Dummies and barred routes', oneLiner: 'A dummy closes a gap in the totals. A very high cost keeps a route out.', links: ['c1', 'c8'] },
  { id: 'c8', title: 'Plans for the highest profit', oneLiner: 'Take every profit from the highest one, then look for the lowest total.', links: ['c5', 'c7'] },
];

// ---------------------------------------------------------------- the worked example

/** Suvarna Tiles: pallets from three plants to three shops. */
export const TILES: Freight = {
  cost: [[9, 10, 6], [12, 4, 5], [3, 2, 10]],
  supply: [50, 30, 60],
  demand: [40, 70, 30],
};
export const FIRST = { corner: northWest(TILES).loads, cheap: leastCost(TILES).loads, vogel: vogel(TILES).loads };
export const COSTS = { corner: costOf(TILES, FIRST.corner), cheap: costOf(TILES, FIRST.cheap), vogel: costOf(TILES, FIRST.vogel) };
export const PLANS = optimise(TILES, FIRST.vogel);
export const BEST = PLANS[PLANS.length - 1] as Loads;
export const BEST_COST = costOf(TILES, BEST);
export const FIGURES = potentials(TILES, FIRST.vogel) as { u: number[]; v: number[] };
export const TEST = chances(TILES, FIRST.vogel) as Loads;
export const LAST_TEST = chances(TILES, BEST) as Loads;

/** Indrani Glass: a first plan with a route too few. */
export const GLASS: Freight = {
  cost: [[6, 2, 6], [3, 9, 4], [13, 5, 8]],
  supply: [20, 20, 60],
  demand: [30, 20, 50],
};
export const THIN = leastCost(GLASS).loads;
export const TIED = tieUp(GLASS, THIN);
export const GLASS_FIGURES = potentials(GLASS, TIED.loads) as { u: number[]; v: number[] };
export const GLASS_TEST = chances(GLASS, TIED.loads) as Loads;
export const GLASS_PLANS = optimise(GLASS, TIED.loads);
export const GLASS_COSTS = GLASS_PLANS.map((x) => costOf(GLASS, x));

const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c4',
    difficulty: 'easy',
    text: 'The open costs of a row are 14, 5, 11 and 9. What is its penalty in Vogel’s method?',
    hints: ['Which route would be used if the cheapest one were gone?'],
    working: 'The two lowest costs are 5 and 9. 9 − 5 = 4.',
    explanation: '4. If the route at 5 is missed, the next one costs 9, which is 4 more for each unit.',
    choices: [
      ['9', 'Took the highest less the lowest cost.', 'The penalty compares the two **lowest** costs.', 'key'],
      '4',
      ['5', 'Gave the lowest cost.', 'The penalty is a difference.'],
      ['6', 'Compared 5 with 11.', 'The second lowest cost is 9, not 11.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'medium',
    text: 'In a test, plant B has the row figure 4 and shop S the column figure 9. Route B–S is empty and costs ₹ 11 a pallet. What should be done?',
    hints: ['Compare the cost with the sum of both figures.'],
    working: '11 − 4 − 9 = −2.',
    explanation: 'Use the route. Each pallet moved onto it saves ₹ 2, since the present plan pays 13 for what this route does at 11.',
    choices: [
      ['Leave it empty, as it would add ₹ 2 a pallet', 'Took the difference the wrong way round.', 'The cost of 11 is lower than the sum of 13.', 'key'],
      ['Leave it empty, as ₹ 11 is more than ₹ 9', 'Compared with the column figure only.', 'Both figures count: 4 + 9 = 13.'],
      ['Use it, as each pallet saves ₹ 13', 'Took the sum of the figures for the saving.', 'The cost of the route has to come off.'],
      'Use it, as each pallet saves ₹ 2',
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'example',
    title: 'Worked example: who serves whom?',
    md: [
      'Suvarna Tiles sends pallets from the plants A, B and C to the shops P, Q and R. Each route has its own cost for a pallet. Which plant should serve which shop, so that the freight is lowest?',
      '',
      'This is a linear programme with a special form. Each row and each column is a limit. So a table can do the work of the simplex method.',
      '',
      'Supply and demand are both 140, so the problem is **balanced**. A plan for m plants and n shops needs **m + n − 1** used routes, here 5. There are three common ways to a first plan.',
    ].join('\n'),
    table: freightTable(TILES),
  },
  {
    type: 'steps',
    title: 'Three first plans',
    steps: [
      { title: 'North-west corner rule', md: `Start at the top left. Load as much as row and column allow. If the plant is empty go down, if the shop is full go right. A–P 40, A–Q 10, B–Q 30, C–Q 30, C–R 30: **${r(COSTS.corner)}**. Quick, but blind to costs.` },
      { title: 'Least cost method', md: `Load the cheapest open route of the whole table. C–Q at 2 takes 60, so plant C is empty. Then B–Q at 4 takes 10, B–R at 5 takes 20, A–R at 6 takes 10, and A–P gets the last 40: **${r(COSTS.cheap)}**.` },
      { title: 'Vogel’s method: penalties', md: 'For each row and column take the two lowest open costs and find the difference. Rows A, B, C: 3, 1, 1. Columns P, Q, R: 6, 2, 1. The highest is column P. Its cheapest route is C–P, which gets 40.' },
      { title: 'Vogel’s method: go on', md: `Close column P and work out the penalties again. Row C now has 10 − 2 = 8: C–Q gets 20. Then column Q has 10 − 4 = 6: B–Q gets 30. Plant A serves the rest: A–Q 20 and A–R 30. Cost: **${r(COSTS.vogel)}**.` },
    ],
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'example',
    title: 'Test and improve the plan',
    md: [
      'The test with row and column figures is called the **modified distribution method**, or **MODI**.',
      '**1. Row and column figures.** Set u = 0 for plant A. On every used route, u + v = cost. A–Q: v of Q is 10. A–R: v of R is 6. B–Q: u of B is 4 − 10 = −6. C–Q: u of C is 2 − 10 = −8. C–P: v of P is 3 + 8 = 11.',
      '**2. Empty routes.** Work out cost − u − v. A–P: 9 − 0 − 11 = **−2**. B–P: 12 + 6 − 11 = 7. B–R: 5 + 6 − 6 = 5. C–R: 10 + 8 − 6 = 12.',
      'A figure below nil means that the route would save money. If none is below nil, the plan is the best.',
      '**3. Loop.** From A–P go along used routes and back: A–P (+), A–Q (−), C–Q (+), C–P (−). The loads that fall are 20 and 40, so **20** can be moved.',
      `**4. New plan.** A–P 20, A–R 30, B–Q 30, C–P 20, C–Q 40. The saving is 2 × 20 = ₹ 40, and the cost **${r(BEST_COST)}**. A second test shows no figure below nil, so this is the lowest cost.`,
    ].join('\n'),
    table: planTable(BEST, { caption: 'The best plan (pallets)' }),
  },
  {
    type: 'why',
    md: [
      '**Why does u + v tell the truth about an empty route?**',
      'Suppose one pallet is sent from A to P. Then plant A must send one less to Q, plant C one more to Q, and one less to P. The change in cost is 9 − 10 + 2 − 3 = −2. This is the figure of the test. So u + v is what the present plan pays, by a detour, for a pallet from this plant to this shop.',
      'Working out the change round the closed path in this way, for one empty route after the other, is the **stepping stone method**. It gives the same figures as MODI, but needs a path for each empty route. MODI needs a path only for the route that is chosen.',
      '',
      '**Why m + n − 1 routes?** There are m + n figures u and v, and one of them is set at nil. So m + n − 1 equations are needed to find the rest. A plan with fewer used routes is called **degenerate**. It can be carried out, but not tested.',
    ].join('\n'),
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'example',
    title: 'Worked example: a plan with a route too few',
    md: [
      `Indrani Glass makes a first plan by the least cost method. A–Q at 2 takes 20. That empties plant A **and** fills shop Q at the same moment, so two lines close with one load. Then B–P gets 20, C–R 50 and C–P 10. Cost: 40 + 60 + 400 + 130 = **${r(GLASS_COSTS[0] as number)}**. Only 4 routes are used, and the test needs 3 + 3 − 1 = 5.`,
      '',
      '**Where does the nil load go?** On an empty route that makes **no loop** with the used ones. If there is a choice, take the cheapest. B–R at 4 is the cheapest empty route. But it makes a loop: B–R, B–P, C–P, C–R. So it will not do. The next is C–Q at 5. From there no closed path leads back, so C–Q gets the load **0** and counts as used. (Often a tiny ε is written for it.)',
      '',
      '**Now the test works.** u of A = 0, v of Q = 2, u of C = 5 − 2 = 3, v of P = 10, v of R = 5, u of B = −7. Empty routes: A–P: 6 − 0 − 10 = **−4**. A–R: 1. B–Q: 14. B–R: 6.',
      '',
      `**Loop:** A–P (+), A–Q (−), C–Q (+), C–P (−). The loads that fall are 20 and 10, so 10 crates move. C–Q now has 0 + 10 = 10. Saving: 10 × 4 = ₹ 40. The new cost is **${r(GLASS_COSTS[1] as number)}**, and a second test shows no figure below nil.`,
      '',
      'If the nil load itself lies on a corner that falls, nothing can be moved. Then the nil load just changes its place, and the test is made again.',
    ].join('\n'),
    table: freightTable(GLASS),
  },
  {
    type: 'text',
    md: [
      '**When the totals differ**',
      '- Supply is higher: add a **dummy shop** for the difference, with costs of nil. Its loads stay at the plants.',
      '- Demand is higher: add a **dummy plant**. Its loads are orders that are not met.',
      'If idle stock or a missed order costs money, write that cost in place of nil. In this course, the nil costs of a dummy count like any other cost when penalties are worked out.',
      '',
      '**A barred route** gets a cost so high, often written M, that no good plan uses it.',
      '',
      '**Highest profit**',
      'Write the profit of each route: price − cost of making − freight. Find the highest figure of the table and take every figure from it. The lowest total of these missed profits marks the highest profit. In the end, value the plan with the true profits.',
      '',
      '**More than one best plan**',
      'If a figure of the last test is just nil, loads can be moved onto that route at the same cost. The firm can then choose by other reasons, such as safer roads.',
    ].join('\n'),
  },
];

// ---------------------------------------------------------------- cards

const card = cardMaker(T);
const cards = [
  card('c1', 'What does a transportation problem ask?', 'How much each plant should send to each shop, so that all totals are kept and the cost is lowest.', '3 plants, 3 shops, 9 routes.', 'Choosing one plant for each shop. A shop may be served by several.'),
  card('c1', 'How many routes does a testable plan use?', 'm + n − 1, with m plants and n shops.', '4 plants, 6 shops: 9 routes.', 'Forgetting to take off one.'),
  card('c1', 'Balanced problem', 'Total supply equals total demand.', '50 + 30 + 60 = 40 + 70 + 30.', 'Starting a first plan without adding up the totals.'),
  card('c2', 'North-west corner rule', 'Load the top left route as far as possible. Go right when the shop is full, down when the plant is empty.', 'A–P 40, A–Q 10, B–Q 30 …', 'Looking at the costs. The rule goes by position.'),
  card('c2', 'How large is a load?', 'The lower of what the plant still has and what the shop still needs.', 'Plant 10 left, shop needs 70: load 10.', 'Using the totals of the table in place of what is left.'),
  card('c3', 'Least cost method', 'Load the cheapest open route of the whole table, close the finished row or column, and repeat.', 'C–Q at ₹ 2 first.', 'Searching one row at a time.'),
  card('c4', 'Penalty in Vogel’s method', 'The difference between the two lowest open costs of a row or column.', '9, 10, 6: penalty 3.', 'Taking the highest less the lowest cost.'),
  card('c4', 'Which route does Vogel’s method load?', 'The cheapest open route in the line with the highest penalty.', 'Column P has 6, so C–P at ₹ 3.', 'Loading the route with the highest cost of that line.'),
  card('c4', 'What must be done after each load?', 'Close the finished row or column and work out the penalties again.', 'Row C rises from 1 to 8 once column P is closed.', 'Using the first penalties to the end.'),
  card('c5', 'Row and column figures u and v', 'Set one figure at nil. On every used route, u + v = cost.', 'A–Q costs 10 and u of A is 0: v of Q is 10.', 'Using an empty route to find them.'),
  card('c5', 'Test of an empty route', 'Cost − u − v. Below nil: it would save money. Nil: another plan costs the same.', '9 − 0 − 11 = −2 for A–P.', 'Stopping although one figure is below nil.'),
  card('c6', 'Loop', 'A closed path that starts at an empty route and turns only at used routes. Its corners are marked + and − in turn.', 'A–P, A–Q, C–Q, C–P.', 'Turning at a second empty route.'),
  card('c6', 'How much can be moved round a loop?', 'The lowest of the loads marked −.', '20 and 40 fall: move 20.', 'Taking the lowest load of the whole plan.'),
  card('c6', 'Degenerate plan', 'A plan with fewer than m + n − 1 used routes. A nil load on a suitable route makes the test possible.', '3 + 3 − 1 = 5, but only 4 in use.', 'Calling such a plan impossible.'),
  card('c6', 'Where does the nil load go?', 'On an empty route that makes no loop with the used ones; if there is a choice, on the cheapest of these.', 'B–R at ₹ 4 makes a loop, so C–Q at ₹ 5 gets the nil load.', 'Taking the cheapest empty route without a look for a loop.'),
  card('c6', 'Stepping stone method', 'Send one unit over an empty route and round its closed path. Add the costs at the + corners, take off those at the − corners.', '9 − 10 + 2 − 3 = −2 for A–P.', 'Stopping before the path is closed.'),
  card('c7', 'Dummy shop and dummy plant', 'A dummy shop takes surplus supply. A dummy plant stands for orders that cannot be met. Costs are nil if nothing else is said.', 'Supply 150, demand 130: dummy shop with 20.', 'Adding the dummy to the longer side.'),
  card('c7', 'Barred route', 'Give it a very high cost M, so that no good plan uses it.', 'A bridge is closed between B and R.', 'Giving it a cost of nil.'),
  card('c8', 'From profits to a table for lowest total', 'Take each profit from the highest profit of the table.', 'Highest 40: a profit of 28 becomes 12.', 'Valuing the final plan with the turned figures.'),
];

// ---------------------------------------------------------------- hand-written questions

const written: WrittenQuestion[] = [
  {
    conceptId: 'c6',
    difficulty: 'medium',
    text: 'A plan uses the routes A–P 30, A–Q 25, B–Q 40 and B–R 15. Route A–R is to be used. Which loads change, and by how much?',
    hints: ['Draw the path A–R, A–Q, B–Q, B–R and back.'],
    working: 'A–R +, A–Q −, B–Q +, B–R −. The falling loads are 25 and 15, so 15 can be moved.',
    explanation: 'A–R 15, A–Q 10, B–Q 55 and B–R empty. A–P does not lie on the path, so its load of 30 stays.',
    choices: [
      ['A–R 25, A–Q empty, B–Q 65, B–R −10', 'Moved the higher of the falling loads.', 'B–R has only 15. A load cannot fall below nil.', 'key'],
      ['A–R 15, A–P 15, all others as before', 'Took the goods from A–P without closing the path.', 'Shop P would then get too little and shop R too much.'],
      'A–R 15, A–Q 10, B–Q 55, B–R empty',
      ['A–R 40, A–Q empty, B–Q 40, B–R empty', 'Moved both falling loads onto the new route.', 'Shop R needs 15 only, and shop Q would lose 25.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'complex',
    text: 'All routes from plant B become ₹ 4 a pallet dearer. Supply equals demand, and plant B sends 90 pallets. The best plan cost ₹ 5,200 before. What is right now?',
    hints: ['Which row or column figure changes?', 'Can plant B send less than before?'],
    working: 'The row figure of B rises by 4, and every test figure stays the same. Cost: 5,200 + 90 × 4 = 5,560.',
    explanation: 'The same plan is still the best, and it costs ₹ 5,560. Plant B has to send its 90 pallets in any plan.',
    choices: [
      ['Another plan is best, as plant B is now dearer', 'Thought that less could be sent from plant B.', 'Supply equals demand, so all 90 pallets are needed.', 'key'],
      ['The same plan is best, and it costs ₹ 5,204', 'Added the rise for one pallet only.', 'It is paid for each of the 90 pallets.'],
      'The same plan is best, and it costs ₹ 5,560',
      ['Nothing can be said before the table is solved again', 'Took every change for a new problem.', 'If a whole row rises by the same figure, all test figures stay as they are.'],
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'medium',
    text: 'Plants can supply 500 bales and shops want 560. A missed order costs ₹ 9 a bale at shop P, ₹ 4 at Q and ₹ 6 at R. How is this put into the table?',
    hints: ['Which side is short?', 'What stands for an order that is not met?'],
    working: '560 − 500 = 60 bales are missing. The loads of the dummy plant are the missed orders.',
    explanation: 'With a dummy plant of 60 bales and the costs 9, 4 and 6. The method then places the shortage where it does the least harm in all.',
    choices: [
      'A dummy plant with 60 bales and costs of 9, 4 and 6',
      ['A dummy plant with 60 bales and costs of nil', 'Left out the cost of missed orders.', 'Nil is right only if a missed order costs nothing.', 'key'],
      ['A dummy shop with 60 bales and costs of 9, 4 and 6', 'Added to the wrong side.', 'Supply is short, so a plant is missing. A dummy shop has no costs for P, Q and R.'],
      ['A cut of 20 bales in the demand of each shop', 'Fixed the shortage by hand.', 'The model should find out where the shortage costs least.'],
    ],
  },
  {
    conceptId: 'c8',
    difficulty: 'medium',
    text: 'A table of profits has 42 as its highest figure. It was turned round, and the best plan for 200 crates has a total of 1,300 in the turned table. What is the profit?',
    hints: ['Each turned figure is 42 less the profit.'],
    working: '200 × 42 = 8,400. 8,400 − 1,300 = 7,100.',
    explanation: '₹ 7,100. If all crates earned 42, the profit would be ₹ 8,400. The plan misses ₹ 1,300 of that.',
    choices: [
      ['₹ 1,300', 'Took the total of the turned table for the profit.', 'It is the profit that is missed.', 'key'],
      ['₹ 9,700', 'Added what is missed.', 'It has to come off the 8,400.'],
      ['₹ 8,400', 'Valued all crates at the highest profit.', 'Not every route earns 42.'],
      '₹ 7,100',
    ],
  },
  {
    conceptId: 'c2',
    difficulty: 'easy',
    text: 'Why is the north-west corner rule still taught, although its first plan is often dear?',
    hints: ['What do you need before a plan can be improved?'],
    working: 'It gives a plan that keeps all totals, at once and without any choice. The test and the loops do the rest.',
    explanation: 'It gives a correct start very quickly. The test then leads to the best plan, though more steps may be needed.',
    choices: [
      ['It leads to a lower final cost than the other methods', 'Took the start for the end.', 'All starts lead to the same lowest cost.', 'key'],
      'It gives a correct start quickly, which can then be improved',
      ['It needs no test, as it keeps all totals', 'Mixed up correct totals and lowest cost.', 'Many plans keep the totals. The test finds the cheapest.'],
      ['It is the only method for tables with a dummy', 'Gave it a special use.', 'All three methods work with a dummy.'],
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

// ---------------------------------------------------------------- ladder

const ladder = [
  lessonLevel(T, 1, 'Lesson: the cheapest way to all shops'),
  cardsLevel(T, 2, 'Cards: starts, tests and loops'),
  questionLevel(T, 3, 'recognition', 'Know the methods', 10, 0.8, {
    templateIds: ['T14.true-about-the-methods', 'T14.routes-a-plan-needs', 'T14.dummy-that-is-needed', 'T14.tf-methods'],
    handwrittenIds: hwIds(T, 5),
  }),
  questionLevel(T, 4, 'practice', 'First steps in the table', 10, 0.7, { kinds: ['mcq'], difficulty: ['easy'] }),
  questionLevel(T, 5, 'guided', 'First plans', 8, 0.7, {
    templateIds: ['T14.load-by-the-north-west-corner', 'T14.cost-of-the-north-west-plan', 'T14.second-route-by-least-cost', 'T14.cost-of-the-least-cost-plan', 'T14.penalty-of-a-line', 'T14.first-load-by-vogel'],
  }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Test and improve', 10, 0.7, {
    templateIds: ['T14.row-or-column-figure', 'T14.worth-of-an-empty-route', 'T14.load-moved-round-a-loop', 'T14.one-unit-round-a-loop', 'T14.state-of-a-plan', 'T14.tf-test'],
    handwrittenIds: hwIds(T, 1),
  }),
  questionLevel(T, 7, 'medium', 'Dummies, closed roads and profits', 10, 0.7, {
    templateIds: ['T14.profit-of-a-route', 'T14.profit-table-turned-round', 'T14.advice-to-a-shipper', 'T14.lowest-cost-with-a-dummy', 'T14.dummy-that-is-needed'],
    handwrittenIds: hwIds(T, 3, 4),
  }),
  questionLevel(T, 8, 'complex', 'Whole problems', 8, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 2) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 240 }),
];

const glossary = [
  { term: 'Transportation problem', definition: 'The search for the cheapest plan to send goods from several sources to several places.' },
  { term: 'Balanced problem', definition: 'A problem in which total supply equals total demand.' },
  { term: 'North-west corner rule', definition: 'A way to a first plan that fills the table from the top left without regard to cost.' },
  { term: 'Least cost method', definition: 'A way to a first plan that always loads the cheapest open route of the whole table.' },
  { term: 'Vogel’s method', definition: 'A way to a first plan that serves the line with the highest penalty first; also called VAM.' },
  { term: 'Penalty', definition: 'The difference between the two lowest open costs of a row or column.' },
  { term: 'Test of the plan (MODI)', definition: 'Finding row and column figures from the used routes and comparing their sums with the costs of the empty ones.' },
  { term: 'Stepping stone method', definition: 'Testing an empty route by the change in cost when one unit is sent round its closed path.' },
  { term: 'Loop', definition: 'A closed path from an empty route over used routes, along which goods are moved.' },
  { term: 'Degenerate plan', definition: 'A plan with fewer than m + n − 1 used routes, which needs a nil load before it can be tested.' },
  { term: 'Dummy', definition: 'An invented shop or plant that closes the gap between supply and demand.' },
  { term: 'Barred route', definition: 'A route that cannot be used; it is given a very high cost.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P09',
    unitId: 'P09-M4',
    unitTitle: 'Production planning and control',
    title: 'The transportation problem',
    summary:
      'Finding the cheapest way to serve several shops from several plants: first plans by the north-west corner rule, the least cost method and Vogel’s method, the test with row and column figures or round a loop, improvement, degenerate plans, dummies, barred routes, and tables of profit.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
