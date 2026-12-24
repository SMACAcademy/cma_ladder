/**
 * N04 Transportation, from the first plan to the best: the topic pack. The Paper 9 topic teaches the methods. Here the
 * problem is seen as a linear programme, first plans are measured by the best one, the row and column figures get a
 * meaning in rupees, and the best plan is tested against changes.
 */
import { improveAll, leastCostByRule, vogelByRule } from '@/engine/operations/freightCases';
import { northWest, shift, type Cell, type Freight, type Loads } from '@/engine/operations/transport';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';
import { loopPicture } from './N04.drawing';

const T = 'N04';

const concepts: Concept[] = [
  { id: 'c1', title: 'The problem as a linear programme', oneLiner: 'One variable for each route, one limit for each row and column.', links: ['c2', 'c4'] },
  { id: 'c2', title: 'First plans, and rules for ties', oneLiner: 'Three methods give a start. A tie needs a rule, or two students get two plans.', links: ['c1', 'c3'] },
  { id: 'c3', title: 'How far from the best plan?', oneLiner: 'A first plan may be dear by a little or a lot. Only the test tells.', links: ['c2', 'c5'] },
  { id: 'c4', title: 'What u and v mean', oneLiner: 'Row figure + column figure = what the present plan pays for one more unit of this pair.', links: ['c1', 'c5', 'c6'] },
  { id: 'c5', title: 'Loops, and several rounds', oneLiner: 'Move the lowest falling load round the loop, find new figures, test again.', links: ['c3', 'c4'] },
  { id: 'c6', title: 'When a rate or an order changes', oneLiner: 'The figures of the last test price an offer, a wish or an extra order at once.', links: ['c4', 'c5'] },
];

// ---------------------------------------------------------------- worked figures

/** Freight in rupees for one crate, crates of a week. */
export const DEMO: Freight = { cost: [[5, 2, 10], [8, 12, 7], [11, 3, 8]], supply: [70, 50, 70], demand: [50, 60, 80] };
export const STARTS = { corner: northWest(DEMO), least: leastCostByRule(DEMO), vogel: vogelByRule(DEMO) };
export const PLANS = improveAll(DEMO, STARTS.vogel.loads) as Loads[];
export const NEW_ROUTE: Cell = [0, 1];
export const MOVE = shift(STARTS.vogel.loads, NEW_ROUTE) as { loads: Loads; path: Cell[]; moved: number };
const cells = (x: Loads | undefined) => (x ?? []).map((r, i) => [['A', 'B', 'C'][i] as string, ...r.map((v) => (v === null ? '—' : String(v)))]);

const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c3',
    difficulty: 'easy',
    text: 'In the lesson, the least cost plan of Rukmini Tiles costs ₹ 1,200 and the best plan ₹ 1,000. A clerk writes: “The least cost plan is 16.67% too dear.” What is right?',
    hints: ['Which plan is the measure?'],
    working: '1,200 − 1,000 = 200. Measured by the best plan: 200 ÷ 1,000 = 20%.',
    explanation: 'It is 20% too dear. The clerk divided by the cost of the first plan.',
    choices: [
      ['The clerk is right, as 200 is 16.67% of 1,200', 'Measured by the first plan.', '“Too dear” compares with what would have been enough: the best plan.', 'key'],
      'It is 20% too dear, as 200 is measured by the best plan',
      ['It is 40% too dear, like the north-west corner plan', 'Took the figure of another plan.', 'The north-west corner plan costs ₹ 1,400. That one is 40% too dear.'],
      ['It is not too dear, as it uses the cheapest routes', 'Trusted the name of the method.', 'The cheapest routes come first, but they force later loads onto dear ones.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'medium',
    text: 'In the best plan of the lesson, u of C is 1 and v of P is 5. The route C–P costs ₹ 11 and is not used. Its carrier now offers ₹ 7. Should Rukmini Tiles use the route?',
    hints: ['What does the plan pay now for one crate of this pair?'],
    working: 'u + v = 1 + 5 = ₹ 6. The offer is ₹ 7.',
    explanation: 'No. By a detour, the plan serves this pair for ₹ 6 a crate. The offer is still ₹ 1 too dear.',
    choices: [
      ['Yes, as the rate has fallen by ₹ 4', 'Looked at the discount.', 'A discount on a route that is not used saves nothing by itself.', 'key'],
      ['Yes, as ₹ 7 is lower than the average rate of the row', 'Compared with an average.', 'The limit is what the plan pays for this very pair: ₹ 6.'],
      'No, as the plan serves this pair at ₹ 6 a crate',
      ['No, as a route left empty once can never be used', 'Took the plan for a law.', 'Below ₹ 6 the route would save money.'],
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**From a method to a tool of the manager**',
      'The topic “The transportation problem” showed how to make a plan, test it and improve it. In short: a first plan fills **m + n − 1** routes for m sources and n places. On each used route, freight = u + v. An empty route with freight − u − v **below nil** saves money.',
      '',
      'Now we go further. How good are first plans? What do u and v tell a manager? And what if a rate or an order changes?',
      '',
      '**The problem as a linear programme**',
      'Let xAP be the load from A to P, and so on.',
      '- **Aim:** minimise the sum of freight × load over all routes.',
      '- **Limits:** the loads of each row add up to the supply. The loads of each column add up to the demand. No load is below nil.',
      '',
      'With m sources and n places there are **m × n variables** and **m + n limits**. If total supply equals total demand, the **rim condition** holds. The problem is then **balanced**, and all limits are equations. One of them follows from the others, so m + n − 1 loads are enough.',
      '',
      '- A plan is **feasible** if all totals are kept and no load is below nil.',
      '- It is **basic feasible** if it uses m + n − 1 routes at most, with no loop among them.',
      '- It is **optimal** if no feasible plan costs less.',
      '',
      'This model is also called the Hitchcock problem. It assumes one kind of goods, a known supply and demand, and a freight for one unit that does not change with the load.',
    ].join('\n'),
  },
  {
    type: 'example',
    title: 'Worked example: three starts, one best plan',
    md: [
      'Rukmini Tiles sends crates from the plants A, B and C to the shops P, Q and R. The table shows the freight for one crate.',
      '',
      '**North-west corner rule** (NWCM). It goes by position: A–P 50, A–Q 20, B–Q 40, B–R 10, C–R 70. Cost: 250 + 40 + 480 + 70 + 560 = **₹ 1,400**.',
      '',
      '**Least cost method** (LCM). It takes the cheapest open route each time: A–Q 60, A–P 10, B–R 50, C–R 30, C–P 40. Cost: 120 + 50 + 350 + 240 + 440 = **₹ 1,200**. The last crates had to take the route at ₹ 11.',
      '',
      '**Vogel’s method** (VAM). The penalty of a line is the difference between its two lowest rates. Rows: A 3, B 1, C 5. Columns: P 3, Q 1, R 1. The **highest** penalty is 5, so C gets its cheapest route: C–Q 60. Then come A–P 50, B–R 50, C–R 10 and A–R 20. Cost: 180 + 250 + 350 + 80 + 200 = **₹ 1,060**.',
      '',
      '**How far from the best?** The best plan, found below, costs ₹ 1,000. So the starts are 40%, 20% and 6% too dear. Vogel’s method usually comes closest, but it proves nothing.',
      '',
      '**Ties.** Two routes may be equally cheap, or two penalties equal. The choice changes the first plan, but never the lowest cost at the end. State your rule. The usual one: take the cheaper route, and then the one with the larger load.',
    ].join('\n'),
    table: { caption: 'Freight for one crate (₹)', head: ['From', 'P', 'Q', 'R', 'Supply'], rows: [...DEMO.cost.map((r, i) => [['A', 'B', 'C'][i] as string, ...r.map(String), String(DEMO.supply[i])]), ['Demand', ...DEMO.demand.map(String), '190']] },
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'steps',
    title: 'Test and improve Vogel’s plan',
    steps: [
      { title: 'Row and column figures', md: 'Set u of A = 0. A–P gives v of P = 5, A–R gives v of R = 10. B–R: u of B = 7 − 10 = −3. C–R: u of C = 8 − 10 = −2. C–Q: v of Q = 3 + 2 = 5. This way is called **MODI**, the modified distribution method.' },
      { title: 'Test the empty routes', md: 'Freight − u − v. A–Q: 2 − 0 − 5 = **−3**. B–P: 8 + 3 − 5 = 6. B–Q: 12 + 3 − 5 = 10. C–P: 11 + 2 − 5 = 8. So each crate on A–Q saves ₹ 3.' },
      { title: 'Draw the loop', md: 'Start at A–Q (+). Go to A–R (−), C–R (+), C–Q (−), and back. The picture below shows it. Every other corner lies on a used route.' },
      { title: 'Move goods', md: 'The loads that fall are A–R 20 and C–Q 60. The lower one is the limit: move **20**. Saving: 20 × 3 = ₹ 60. New cost: 1,060 − 60 = **₹ 1,000**.' },
      { title: 'Test again', md: 'The used routes have changed, so find all figures again: u = 0, 0, 1 and v = 5, 2, 7. Now A–R 3, B–P 3, B–Q 10, C–P 5. None is below nil: this plan is the best. As none is nil either, no other plan is as cheap.' },
      { title: 'If two loads fall to nil together', md: 'Then two routes leave and only one comes in. The plan becomes **degenerate** on the way. Leave a nil load, written ε (epsilon) or 0, on one of the two emptied routes, usually the cheaper one. Then test as before.' },
    ],
  },
  {
    type: 'diagram',
    svg: loopPicture(DEMO, STARTS.vogel.loads, MOVE.path),
    alt: 'Vogel’s plan as a table, with A–P 50, A–R 20, B–R 50, C–Q 60 and C–R 10. A dashed loop runs from the empty route A–Q (plus) to A–R (minus), C–R (plus), C–Q (minus) and back to A–Q.',
  },
  {
    type: 'example',
    title: 'What u and v tell the manager',
    md: [
      'The table shows the best plan, with u = 0, 0, 1 for A, B, C and v = 5, 2, 7 for P, Q, R.',
      '',
      '**A second way to the cost.** Supply × u plus demand × v: 70 × 0 + 50 × 0 + 70 × 1 + 50 × 5 + 60 × 2 + 80 × 7 = **₹ 1,000**. This is the **dual** of the linear programme. It is a quick check of the whole plan.',
      '',
      '**The rate that wins a route.** A–R is empty and costs ₹ 10. The plan serves this pair for 0 + 7 = ₹ 7, by a detour. The carrier wins the route only with a rate **below ₹ 7**. The difference of ₹ 3 is the **opportunity cost** of the route, also called its improvement index.',
      '',
      '**An extra order.** R wants 10 crates more, and only A can supply them. They do not travel on A–R at ₹ 10. A sends 10 more to Q, C sends 10 less to Q and 10 more to R: 2 − 3 + 8 = ₹ 7 a crate. That is u + v again. The order adds ₹ 70.',
      '',
      '**A wish.** R insists on 10 crates from A, with all totals unchanged. Each crate costs 10 − 7 = ₹ 3 more, so the wish costs ₹ 30.',
      '',
      '**A dearer rate.** The rate on C–Q rises. Which loops take crates off C–Q? Those of B–P (index 3), C–P (5) and B–Q (10). The lowest one counts: up to **₹ 3** more, the plan stays the best. Its cost rises all the same.',
    ].join('\n'),
    table: { caption: 'Best plan (crates)', head: ['From', 'P', 'Q', 'R'], rows: cells(PLANS[PLANS.length - 1]) },
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'why',
    md: [
      '**Why does the test prove that a plan is the best?**',
      'Take the figure u off every rate of a row, and v off every rate of a column. Each plan sends the same totals through each row and column. So each plan becomes cheaper by the **same** amount: supply × u and demand × v.',
      'After that, the used routes cost nil and the empty ones cost freight − u − v. If none of these is below nil, no plan can cost less than nil. Our plan costs just nil. So it is the best of all plans, not only of those near it.',
    ].join('\n'),
  },
];

// ---------------------------------------------------------------- cards

const card = cardMaker(T);

const cards = [
  card('c1', 'Transportation problem as a linear programme', 'Minimise the sum of freight × load. Each row adds up to its supply, each column to its demand, and no load is below nil.', '3 plants and 4 shops: 12 variables and 7 limits.', 'Writing the freight into the limits.'),
  card('c1', 'Number of variables and limits with m sources and n places', 'm × n variables, one for each route. m + n limits, one for each row and column.', '4 plants, 5 shops: 20 variables, 9 limits.', 'Counting m + n − 1 variables, as only so many routes are used.'),
  card('c1', 'Rim condition', 'Total supply equals total demand. The totals stand at the rim of the table.', '70 + 50 + 70 = 50 + 60 + 80 = 190.', 'Thinking that the routes at the edge must be used.'),
  card('c1', 'Feasible plan', 'Every row and column keeps its total, and no load is below nil. The cost does not matter.', 'Any plan by the north-west corner rule.', 'Calling a plan with too few routes “not feasible”. It keeps all totals.'),
  card('c1', 'Basic feasible plan', 'A feasible plan with m + n − 1 routes at most, and no loop among them.', '3 plants, 3 shops: 5 routes that form no closed path.', 'Counting the routes and not looking for a loop.'),
  card('c1', 'Hitchcock problem', 'Another name for the transportation problem with one kind of goods and known supply, demand and freight.', 'Crates of tiles from three plants to three shops.', 'Taking it for a different kind of problem.'),
  card('c1', 'Why one limit of a balanced problem is spare', 'If all lines but one keep their totals, the last one must agree too. So m + n − 1 loads fix a plan.', 'Rows and two of three columns agree: the third column agrees as well.', 'Expecting m + n used routes.'),
  card('c2', 'North-west corner rule', 'Start at the top left and load as much as possible. Go right when a column is full, down when a row is empty. The rates play no part.', 'The first plan of Rukmini Tiles at ₹ 1,400.', 'Looking for the cheapest corner.'),
  card('c2', 'Least cost method and Vogel’s method', 'Least cost: the cheapest open route of the whole table comes first. Vogel: the line with the highest penalty comes first, with its cheapest route.', 'Penalty of C: 8 − 3 = 5, the highest. So C–Q is loaded first.', 'Taking the line with the lowest penalty.'),
  card('c2', 'Tie in a first plan', 'Two routes or two penalties are equally good. A rule decides, such as the cheaper route and then the larger load.', 'Two routes at ₹ 4: one can take 30, the other 50. Take the 50.', 'Not saying which rule you used.'),
  card('c2', 'Why the penalties are worked out again', 'A closed row or column no longer offers a route. The two lowest open rates of a line may be others now.', 'After Q is served, C has the open rates 8 and 11: penalty 3.', 'Keeping the first penalties to the end.'),
  card('c3', 'Distance of a first plan from the best', '(Cost of the first plan − lowest cost) ÷ lowest cost.', '(1,200 − 1,000) ÷ 1,000 = 20%.', 'Dividing by the first plan.'),
  card('c3', 'Does Vogel’s method give the best plan?', 'Often it comes close, and sometimes it hits it. But only the test proves it.', 'Vogel ₹ 1,060, best plan ₹ 1,000.', 'Leaving out the test because the start is good.'),
  card('c3', 'Does the start change the lowest cost?', 'No. A poor start needs more rounds, but every start ends at the same lowest cost.', 'From ₹ 1,400, ₹ 1,200 or ₹ 1,060 to ₹ 1,000.', 'Starting again with another method after the test is passed.'),
  card('c4', 'MODI method', 'Modified distribution: find u and v from the used routes, then test each empty route with freight − u − v.', 'A–Q: 2 − 0 − 5 = −3.', 'Finding u and v from the empty routes.'),
  card('c4', 'Where to set the figure 0', 'In any one row or column. The line with the most used routes saves work. The test gives the same result.', 'u of A = 0, or v of R = 0.', 'Thinking that the first row is the only right place.'),
  card('c4', 'Opportunity cost of an empty route', 'Freight − u − v: what each unit on this route adds to the cost. Below nil it is a saving.', 'A–R: 10 − 7 = ₹ 3.', 'Mixing it up with the penalty of Vogel’s method.'),
  card('c4', 'Cost of a plan from u and v', 'Supply × u for all rows + demand × v for all columns. It equals load × freight.', '70 + 250 + 120 + 560 = ₹ 1,000.', 'Adding up u and v without the goods.'),
  card('c5', 'Stepping stone method', 'It draws a loop for each empty route and adds up the changes for one unit. The result equals freight − u − v.', '+2 − 10 + 8 − 3 = −3 for A–Q.', 'Drawing loops over empty routes.'),
  card('c5', 'How much can move round a loop?', 'The lowest load on the corners with a minus sign.', '20 and 60 fall: move 20.', 'Taking the lowest load of all corners, or the largest falling one.'),
  card('c5', 'Two loads fall to nil together', 'One of the two emptied routes keeps a nil load (ε), so that m + n − 1 routes count as used.', 'Both falling loads are 20: one route shows 0.', 'Striking out both, and then missing a figure in the test.'),
  card('c5', 'Independent cells', 'Used routes among which no loop can be drawn. Only then can all of u and v be found.', 'A–P, A–R, B–R, C–Q, C–R.', 'Counting to m + n − 1 and stopping there.'),
  card('c6', 'Rate at which an empty route is worth using', 'Any rate below u + v. At u + v the route is just as good as the plan.', 'A–R: below 0 + 7 = ₹ 7.', 'Accepting any rate below the old one.'),
  card('c6', 'Cost of one more unit from a source to a place', 'u + v of the pair, as long as the same routes stay in use. Other loads shift.', 'R wants more from A: ₹ 7 a crate, not ₹ 10.', 'Taking the direct rate of an empty route.'),
  card('c6', 'How far may the rate of a used route rise?', 'Up to the lowest opportunity cost among the empty routes whose loops take goods off this route.', 'C–Q: loops of B–P (3), C–P (5) and B–Q (10). Room: ₹ 3.', 'Taking the lowest opportunity cost of the table.'),
];

// ---------------------------------------------------------------- hand-written questions

const written: WrittenQuestion[] = [
  {
    conceptId: 'c1',
    difficulty: 'easy',
    text: 'A plan for 3 mills and 4 shops keeps all totals and has no load below nil. It uses only 5 routes, not 6. What is this plan called?',
    hints: ['Can the plan be carried out?', 'What does the test need?'],
    working: 'All totals are kept, so the plan is feasible. The test needs 3 + 4 − 1 = 6 used routes, and there are 5.',
    explanation: 'It is feasible and degenerate. It can be carried out as it stands. Only the test needs a nil load.',
    choices: [
      ['Not feasible, as a route is missing', 'Mixed up feasible and non-degenerate.', 'Feasible asks for the totals only. The number of routes matters for the test.', 'key'],
      ['Unbalanced, as 5 is not equal to 6', 'Took the number of routes for the totals.', 'Balanced means that supply equals demand.'],
      ['Optimal, as fewer routes cost less', 'Took few routes for low cost.', 'The cost depends on rates and loads, not on the number of routes.'],
      'Feasible, but degenerate',
    ],
  },
  {
    conceptId: 'c2',
    difficulty: 'medium',
    text: 'Two students make a first plan by Vogel’s method for the same table. They get plans at ₹ 3,410 and ₹ 3,460. Neither has made a slip. How can that be?',
    hints: ['When does the method leave a choice?'],
    working: 'If two penalties are equal, or two routes of the line are equally cheap, the method does not say which comes first.',
    explanation: 'Penalties tied, and each student went a different way. After the test and all improvements, both reach the same lowest cost.',
    choices: [
      'Two penalties were equal, and each chose another line',
      ['It cannot be, as one method gives one plan', 'Overlooked ties.', 'With equal penalties the method leaves a choice.', 'key'],
      ['One of them worked out the penalties afresh, the other did not', 'Named a slip.', 'Not working them out afresh is a mistake, and nobody made one.'],
      ['The lowest cost of the table is not fixed', 'Mixed up first plan and best plan.', 'There may be several best plans, but only one lowest cost.'],
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'medium',
    text: 'In the last test of a plan, a row has the figure u = −4 and a column v = 15. The empty route between them costs ₹ 11. What does this tell the planner?',
    hints: ['Find freight − u − v.'],
    working: '11 − (−4) − 15 = 11 + 4 − 15 = 0.',
    explanation: 'The route costs just what the plan pays now for this pair. If its loop can move goods, there is a second plan at the same cost.',
    choices: [
      ['The route saves ₹ 8 a unit', 'Took the row figure off with the wrong sign.', '11 − 4 − 15 = −8 is wrong: taking off −4 adds 4.', 'key'],
      ['The plan is not the best yet', 'Took nil for below nil.', 'Only a figure below nil lowers the cost.'],
      'The route can be used without a change in cost',
      ['The route costs ₹ 30 a unit more than the plan', 'Added all three figures.', 'The test compares the freight with u + v = 11.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'complex',
    text: 'An empty route shows −4. Its loop has six corners. The loads on them, in order after the empty route, are 25 (−), 10 (+), 30 (−), 5 (+) and 15 (−). By how much does the cost fall if as much as possible is moved?',
    hints: ['Which corners set the limit?'],
    working: 'Falling loads: 25, 30 and 15. The lowest is 15. 15 × 4 = 60.',
    explanation: 'The cost falls by ₹ 60. The corners with a plus only grow, so the 5 and the 10 are no limit.',
    choices: [
      ['₹ 20, as only 5 units can move', 'Took the lowest load of all corners.', 'The 5 stands on a corner with a plus. It grows.', 'key'],
      '₹ 60, as 15 units can move',
      ['₹ 120, as 30 units can move', 'Took the largest falling load.', 'Then the 15 and the 25 would go below nil.'],
      ['₹ 280, as 70 units can move', 'Added up the falling loads.', 'The same quantity moves at every corner.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'complex',
    text: 'In a best plan, the empty routes show 2, 6 and 9, and one more shows 4. A used route falls on the loops of the routes with 6 and 9 only. Its carrier raises the rate by ₹ 5. What follows?',
    hints: ['Which empty routes offer a way round this carrier?'],
    working: 'Only the loops with 6 and 9 take goods off the route. The lower one is 6, and 5 is less than 6.',
    explanation: 'The plan stays the best, but it costs ₹ 5 more for each unit on the route. Only a rise of more than ₹ 6 would change it.',
    choices: [
      ['The plan changes, as 5 is more than 2', 'Took the lowest figure of the table.', 'The loop of the route with 2 does not take goods off the dearer one.', 'key'],
      ['The plan changes, as 5 is more than 4', 'Looked at a route that offers no way round.', 'Its loop does not lower the load on the dearer route.'],
      ['The plan and its cost both stay as they are', 'Forgot the loads on the route.', 'Every unit on it now costs ₹ 5 more.'],
      'The plan stays, and its cost rises by ₹ 5 a unit on this route',
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

// ---------------------------------------------------------------- ladder

const ladder = [
  lessonLevel(T, 1, 'Lesson: three starts, one best plan'),
  cardsLevel(T, 2, 'Cards: words of the model and the test'),
  questionLevel(T, 3, 'recognition', 'The model and its limits', 10, 0.8, {
    templateIds: ['N04.size-of-the-model', 'N04.limit-of-the-model', 'N04.true-about-the-model', 'N04.match-terms'],
    handwrittenIds: hwIds(T, 1),
  }),
  questionLevel(T, 4, 'practice', 'First plans and ties', 10, 0.7, {
    templateIds: ['N04.method-at-work', 'N04.first-load-when-costs-tie', 'N04.first-load-when-penalties-tie', 'N04.first-plan-above-the-best'],
    handwrittenIds: hwIds(T, 2),
  }),
  questionLevel(T, 5, 'guided', 'What u and v tell', 8, 0.7, {
    templateIds: ['N04.rate-that-wins-a-route', 'N04.figures-from-another-start', 'N04.cost-from-row-and-column-figures', 'N04.tf-test'],
  }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Plans, tests and loops', 10, 0.7, {
    templateIds: ['N04.next-load-by-vogel', 'N04.freight-that-cannot-be-read', 'N04.two-loads-fall-to-nil', 'N04.true-about-the-test', 'N04.judge-the-planner', 'N04.cost-from-row-and-column-figures'],
    handwrittenIds: hwIds(T, 3),
  }),
  questionLevel(T, 7, 'complex', 'The best plan, and what changes it', 10, 0.7, {
    templateIds: ['N04.price-of-stopping-early', 'N04.cheapest-first-plan', 'N04.lowest-cost-after-two-rounds', 'N04.how-far-a-rate-can-rise', 'N04.cost-of-an-extra-order', 'N04.price-of-a-wish'],
    handwrittenIds: hwIds(T, 4, 5),
  }),
  questionLevel(T, 8, 'complex', 'Harder questions of all kinds', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'] }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 240 }),
];

const glossary = [
  { term: 'Transportation problem', definition: 'The search for the loads from several sources to several places that keep all totals at the lowest cost.' },
  { term: 'Hitchcock problem', definition: 'Another name for the transportation problem.' },
  { term: 'Rim condition', definition: 'Total supply equals total demand.' },
  { term: 'Feasible solution', definition: 'A plan that keeps every total and has no load below nil.' },
  { term: 'Basic feasible solution', definition: 'A feasible plan with m + n − 1 routes at most and no loop among them.' },
  { term: 'Optimal solution', definition: 'A feasible plan that no other feasible plan beats.' },
  { term: 'Degenerate solution', definition: 'A plan with fewer than m + n − 1 used routes.' },
  { term: 'Occupied cell', definition: 'A route that carries a load in the plan, also called a basic cell.' },
  { term: 'Independent cells', definition: 'Used routes among which no loop can be drawn.' },
  { term: 'Penalty', definition: 'In Vogel’s method, the difference between the two lowest open rates of a row or column.' },
  { term: 'MODI method', definition: 'The modified distribution method: a test with row figures u and column figures v.' },
  { term: 'Stepping stone method', definition: 'A test that follows one unit round the loop of each empty route.' },
  { term: 'Opportunity cost of a route', definition: 'Freight − u − v: the change in cost if one unit is moved onto an empty route. Also called the improvement index.' },
  { term: 'Loop', definition: 'A closed path from an empty route over used routes, with a turn at each corner.' },
  { term: 'Epsilon (ε)', definition: 'A nil load that lets a route count as used in the test.' },
  { term: 'Dual of the transportation problem', definition: 'The same problem seen from the figures u and v: supply × u and demand × v add up to the lowest cost.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P16',
    unitId: 'P16-M7',
    unitTitle: 'Transportation',
    title: 'Transportation: from the first plan to the best',
    summary:
      'The problem as a linear programme; first plans by three methods, with rules for ties and their distance from the best plan; what row and column figures mean in rupees; loops and several rounds of improvement; and how offers, wishes, extra orders and dearer rates change the answer.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
