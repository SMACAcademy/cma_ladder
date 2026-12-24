/**
 * T12 Linear programming by graph: the topic pack. Paper 12 meets the corner plans of two limits; here a learner
 * writes the model from words, draws any number of limits, finds plans of highest worth and of least cost,
 * and reads slack, idle limits, special cases and the slope of the profit line.
 */
import { formatRupees as r } from '@/engine/math/money';
import { bestPlan, corners, type Limit, type Point } from '@/engine/operations/linear';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';

const T = 'T12';

const concepts: Concept[] = [
  { id: 'c1', title: 'What linear programming does', oneLiner: 'It finds the best plan when several limits hold at once and every relation is a straight line.', links: ['c2', 'c7'] },
  { id: 'c2', title: 'Writing the model', oneLiner: 'Name the unknowns, state the aim, and turn each limit into a line of symbols.', links: ['c1', 'c3'] },
  { id: 'c3', title: 'Lines and the feasible region', oneLiner: 'Each limit cuts the graph in two. The plans that keep all limits form the feasible region.', links: ['c2', 'c4'] },
  { id: 'c4', title: 'Corners and the best plan', oneLiner: 'Work out the objective at every corner. The highest one is the best plan.', links: ['c3', 'c5', 'c8'] },
  { id: 'c5', title: 'Plans of least cost', oneLiner: 'Needs are “at least” limits. The region is open, and the cheapest corner faces the origin.', links: ['c4', 'c6'] },
  { id: 'c6', title: 'Slack, surplus and binding limits', oneLiner: 'A binding limit is used up. Others have slack below a ceiling or surplus above a need.', links: ['c4', 'c7'] },
  { id: 'c7', title: 'Special cases on the graph', oneLiner: 'An idle limit, many best plans, no plan at all, or a profit without end.', links: ['c3', 'c6'] },
  { id: 'c8', title: 'The slope of the profit line', oneLiner: 'Plans of equal worth lie on parallel lines, and their slope decides which corner wins.', links: ['c4', 'c7'] },
];

// ---------------------------------------------------------------- the worked examples

/** Rohini Crafts: x trays and y baskets. */
export const CRAFTS: { worth: Point; limits: Limit[] } = {
  worth: [50, 40],
  limits: [
    { a: 2, b: 1, sense: '<=', rhs: 100 },
    { a: 1, b: 2, sense: '<=', rhs: 110 },
    { a: 1, b: 0, sense: '<=', rhs: 40 },
  ],
};
export const CRAFT_CORNERS = corners(CRAFTS.limits);
export const CRAFT_BEST = bestPlan(CRAFTS.limits, CRAFTS.worth, 'max');
/** Kamal Dairy: x kg of husk and y kg of oilcake. */
export const FEED: { cost: Point; limits: Limit[] } = {
  cost: [12, 16],
  limits: [
    { a: 2, b: 1, sense: '>=', rhs: 80 },
    { a: 1, b: 3, sense: '>=', rhs: 90 },
  ],
};
export const FEED_CORNERS = corners(FEED.limits);
export const FEED_BEST = bestPlan(FEED.limits, FEED.cost, 'min');
const say = ([x, y]: Point) => `(${x}, ${y})`;
const at = ([c, d]: Point, [x, y]: Point) => c * x + d * y;

/** The region of Rohini Crafts, 5 dots to a unit, with x from 0 to 60 and y from 0 to 65. */
const graph = (() => {
  const X = (x: number) => 40 + 5 * x;
  const Y = (y: number) => 345 - 5 * y;
  const line = (p: Point, q: Point, more = '') => `<line x1="${X(p[0])}" y1="${Y(p[1])}" x2="${X(q[0])}" y2="${Y(q[1])}" stroke="currentColor" stroke-width="1.5"${more}/>`;
  const text = (x: number, y: number, s: string, anchor = 'start') => `<text x="${x}" y="${y}" text-anchor="${anchor}">${s}</text>`;
  const region = CRAFT_CORNERS.map(([x, y]) => `${X(x)},${Y(y)}`).join(' ');
  const body = [
    `<polygon points="${region}" opacity="0.18"/>`,
    line([0, 0], [62, 0]), line([0, 0], [0, 65]),
    line([17.5, 65], [50, 0]), line([0, 55], [60, 25]), line([40, 0], [40, 65]),
    line([10, 65], [55, 8.75], ' stroke-dasharray="5 4"'),
    ...CRAFT_CORNERS.map(([x, y]) => `<circle cx="${X(x)}" cy="${Y(y)}" r="4"/>`),
    text(X(17.5) - 4, Y(65) - 6, 'Carving'), text(X(62), Y(31), 'Weaving', 'end'), text(X(40) + 5, Y(65) + 6, 'x ≤ 40'),
    text(X(54), Y(12), 'Z = 3,100'),
    text(X(0) + 7, Y(55) - 8, '(0, 55)'), text(X(30) + 4, Y(40) - 7, '(30, 40)'), text(X(40) - 8, Y(20) + 4, '(40, 20)', 'end'), text(X(40) - 6, Y(0) - 8, '(40, 0)', 'end'),
    ...[10, 20, 30, 40, 50, 60].map((k) => text(X(k), Y(0) + 15, String(k), 'middle')),
    ...[10, 20, 30, 40, 50, 60].map((k) => text(X(0) - 6, Y(k) + 4, String(k), 'end')),
    text(X(31), Y(0) + 31, 'x: trays', 'middle'), text(4, 13, 'y: baskets'),
    text(X(12), Y(20), 'Feasible region'),
  ].join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 370 382"><g fill="currentColor" font-size="12">${body}</g></svg>`;
})();

/** One small programme for each special case, as drawn in the four pictures. */
export const CASES: Record<'idle' | 'many' | 'none' | 'endless', { worth: Point; limits: Limit[] }> = {
  idle: { worth: [5, 4], limits: [{ a: 1, b: 1, sense: '<=', rhs: 5 }, { a: 3, b: 4, sense: '<=', rhs: 24 }] },
  many: { worth: [5, 5], limits: [{ a: 1, b: 1, sense: '<=', rhs: 6 }, { a: 0, b: 1, sense: '<=', rhs: 4 }] },
  none: { worth: [5, 4], limits: [{ a: 1, b: 1, sense: '<=', rhs: 3 }, { a: 1, b: 0, sense: '>=', rhs: 5 }] },
  endless: { worth: [2, 1], limits: [{ a: 1, b: 1, sense: '>=', rhs: 3 }, { a: 0, b: 1, sense: '<=', rhs: 4 }] },
};
/** The four cases side by side, 16 dots to a unit. */
const casesPicture = (() => {
  const panel = (left: number, top: number, title: string, draw: (X: (x: number) => number, Y: (y: number) => number) => string[]) => {
    const X = (x: number) => left + 16 * x;
    const Y = (y: number) => top + 130 - 16 * y;
    return [`<text x="${left}" y="${top}" font-weight="bold">${title}</text>`, line(X(0), Y(0), X(9.6), Y(0)), line(X(0), Y(0), X(0), Y(6.8)), ...draw(X, Y)].join('');
  };
  const line = (x1: number, y1: number, x2: number, y2: number, more = '') => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="currentColor" stroke-width="1.5"${more}/>`;
  const label = (x: number, y: number, s: string) => `<text x="${x}" y="${y}">${s}</text>`;
  const area = (points: [number, number][], X: (x: number) => number, Y: (y: number) => number) => `<polygon points="${points.map(([x, y]) => `${X(x)},${Y(y)}`).join(' ')}" opacity="0.18"/>`;
  const body = [
    panel(12, 16, '1. Idle limit', (X, Y) => [
      area([[0, 0], [0, 5], [5, 0]], X, Y), line(X(0), Y(5), X(5), Y(0)), line(X(0), Y(6), X(8), Y(0)),
      label(X(4.2), Y(3.4), '3x + 4y ≤ 24'), label(X(0.3), Y(0.6), 'x + y ≤ 5'),
    ]),
    panel(202, 16, '2. Many best plans', (X, Y) => [
      area([[0, 0], [0, 4], [2, 4], [6, 0]], X, Y), line(X(0), Y(4), X(7), Y(4)), line(X(0), Y(6), X(6), Y(0)),
      line(X(2), Y(4), X(6), Y(0), ' stroke-width="4"').replace(' stroke-width="1.5"', ''),
      line(X(0.4), Y(6.4), X(6.8), Y(0), ' stroke-dasharray="5 4"'),
      `<circle cx="${X(2)}" cy="${Y(4)}" r="4"/>`, `<circle cx="${X(6)}" cy="${Y(0)}" r="4"/>`,
      label(X(4.6), Y(2.8), 'Z = 30'), label(X(0.3), Y(1), 'x + y ≤ 6'), label(X(7.2), Y(3.8), 'y ≤ 4'),
    ]),
    panel(12, 186, '3. No plan', (X, Y) => [
      area([[0, 0], [0, 3], [3, 0]], X, Y), area([[5, 0], [5, 6], [9.4, 6], [9.4, 0]], X, Y), line(X(0), Y(3), X(3), Y(0)), line(X(5), Y(0), X(5), Y(6.4)),
      label(X(0.3), Y(3.6), 'x + y ≤ 3'), label(X(6), Y(3), 'x ≥ 5'),
    ]),
    panel(202, 186, '4. No end', (X, Y) => [
      area([[0, 3], [0, 4], [9.4, 4], [9.4, 0], [3, 0]], X, Y), line(X(0), Y(4), X(9.6), Y(4)), line(X(0), Y(3), X(3), Y(0)),
      line(X(4), Y(1.2), X(8.6), Y(1.2)), `<polygon points="${X(9.2)},${Y(1.2)} ${X(8.5)},${Y(1.5)} ${X(8.5)},${Y(0.9)}"/>`,
      label(X(4.4), Y(1.6), 'Z rises'), label(X(6.6), Y(4.4), 'y ≤ 4'), label(X(2), Y(2.8), 'x + y ≥ 3'),
    ]),
  ].join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 370 326"><g fill="currentColor" font-size="12">${body}</g></svg>`;
})();

const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c4',
    difficulty: 'medium',
    text: 'Suppose a tray of Rohini Crafts contributes ₹ 90 and a basket still ₹ 40. The limits stay the same. Which plan is now the best?',
    conventions: ['The corners are (0, 55), (30, 40), (40, 20), (40, 0) and (0, 0), written (trays, baskets).'],
    hints: ['Work out 90x + 40y at each corner.'],
    working: '(0, 55): 2,200. (30, 40): 4,300. (40, 20): 4,400. (40, 0): 3,600.',
    explanation: '40 trays and 20 baskets, with ₹ 4,400. The region has not changed, but the profit line has become steeper, and it now leaves the region at another corner.',
    choices: [
      ['30 trays and 40 baskets, as before', 'Kept the old plan without a test.', 'It earns ₹ 4,300, and another corner now earns more.', 'key'],
      ['40 trays and no baskets at all', 'Went by the dearer product only.', 'With 40 trays there are hours left for 20 baskets, which earn ₹ 800 more.'],
      '40 trays and 20 baskets',
      ['40 trays and 40 baskets', 'Took the highest x and y from different corners.', 'This plan needs 120 carving hours, and there are 100.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'medium',
    text: 'The price of husk falls to ₹ 5 a kg, and oilcake stays at ₹ 16. What is now the cheapest feed for Kamal Dairy?',
    conventions: ['The corners are (0, 80), (30, 20) and (90, 0), written (kg of husk, kg of oilcake).'],
    hints: ['Work out 5x + 16y at each corner.'],
    working: '(0, 80): ₹ 1,280. (30, 20): ₹ 470. (90, 0): ₹ 450.',
    explanation: '90 kg of husk alone, at ₹ 450. It gives far more protein than is needed, but it is still the cheapest way to meet both needs.',
    choices: [
      ['40 kg of husk alone, at ₹ 200', 'Met one need only.', '40 kg of husk give enough protein, but only 40 units of minerals, and 90 are needed.', 'key'],
      ['30 kg of husk and 20 kg of oilcake, at ₹ 470', 'Kept the old corner.', 'With husk so cheap, the corner on the axis costs ₹ 20 less.'],
      ['80 kg of oilcake alone, at ₹ 1,280', 'Took the dearest corner.', 'The aim is the lowest cost.'],
      '90 kg of husk alone, at ₹ 450',
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'example',
    title: 'One plan, many limits: from words to a model',
    md: [
      'A small workshop has carving hours, weaving hours and a shop that takes only so many trays. Each of them limits the plan. Which plan earns the most? **Linear programming** answers this. A linear programme has four parts:',
      '- **Decision variables**: the quantities to be chosen, such as x trays and y baskets.',
      '- **Objective**: what is to be made highest or lowest, written Z.',
      '- **Constraints**: the limits. Each is a line with ≤ (no more than), ≥ (at least) or =.',
      '- **Non-negativity**: x ≥ 0 and y ≥ 0, since nobody can make −5 trays.',
      '',
      '**Worked example.** Rohini Crafts makes trays and baskets. The table shows the hours for one piece. The shop takes at most 40 trays a week. A tray contributes ₹ 50 and a basket ₹ 40.',
      '',
      'Let x be the number of trays and y the number of baskets in a week.',
      '**Maximise Z = 50x + 40y**',
      'subject to',
      '2x + y ≤ 100 (carving hours)',
      'x + 2y ≤ 110 (weaving hours)',
      'x ≤ 40 (demand for trays)',
      'x, y ≥ 0',
      '',
      'Fixed cost is left out. It is the same for every plan.',
    ].join('\n'),
    table: {
      caption: 'Hours for one piece, and hours in the week',
      head: ['Work', 'Tray', 'Basket', 'Hours there are'],
      rows: [['Carving', '2', '1', '100'], ['Weaving', '1', '2', '110']],
    },
  },
  {
    type: 'steps',
    title: 'Solve it on a graph',
    steps: [
      { title: 'Draw each limit as a line', md: 'Carving: 2x + y = 100. With x = 0, y is 100. With y = 0, x is 50. Join (0, 100) and (50, 0). Weaving runs from (0, 55) to (110, 0). Demand is an upright line at x = 40.' },
      { title: 'Find the right side of each line', md: 'Test the origin. 0 hours are not more than 100, so the origin keeps the limit, and so does every point on its side of the line.' },
      { title: 'Mark the feasible region', md: 'It holds the points that keep **all** limits. Shade it.' },
      { title: 'Find the corners', md: 'Read them, or solve two equations at a time. 2x + y = 100 and x + 2y = 110: double the first and subtract the second. 3x = 90, so x = 30 and y = 40. At x = 40, carving leaves 100 − 80 = 20 baskets.' },
      { title: 'Work out Z at every corner', md: `${CRAFT_CORNERS.map((p) => `${say(p)}: ${r(at(CRAFTS.worth, p))}`).join('. ')}. The best plan is **30 trays and 40 baskets**, with ${r(CRAFT_BEST.value)}.` },
    ],
  },
  {
    type: 'diagram',
    svg: graph,
    alt: 'Graph with trays on the horizontal axis and baskets on the vertical axis. Three solid lines show carving hours, weaving hours and the demand for 40 trays. The shaded feasible region has the corners (0, 55), (30, 40), (40, 20), (40, 0) and the origin. A dashed line of equal contribution, Z = 3,100, touches the region at (30, 40) only, where the lines of carving and weaving cross.',
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'why',
    md: [
      '**Why is the best plan at a corner?**',
      'All plans that earn ₹ 3,100 lie on the dashed line. Plans that earn less lie on lines with the same slope, nearer to the origin. Now push the dashed line outwards. As long as it cuts the region, you can earn more. The last point it touches is a corner.',
      '',
      'If the line has just the same slope as an edge, it touches the whole edge last. Then both corners of that edge are best, and so is every plan between them.',
      '',
      'The slope of the profit line is −50/40 here: minus the contribution of x over that of y. The carving line has the slope −2 and the weaving line −1/2. While the profit line lies between the two, the plan (30, 40) wins. With baskets at ₹ 40, that holds for trays from ₹ 20 to ₹ 80.',
    ].join('\n'),
  },
  {
    type: 'example',
    title: 'Worked example: the cheapest feed',
    md: [
      'Kamal Dairy mixes x kg of husk (₹ 12 a kg) and y kg of oilcake (₹ 16 a kg). A kg of husk holds 2 units of protein and 1 of minerals. A kg of oilcake holds 1 and 3. The herd needs at least 80 units of protein and 90 of minerals.',
      '',
      '**Minimise Z = 12x + 16y**, subject to 2x + y ≥ 80, x + 3y ≥ 90 and x, y ≥ 0.',
      '',
      'The origin breaks both limits, so the region lies **beyond** the lines and has no end on the outside. On each axis take the **higher** end, because both needs must be met: 80 and not 30 on the Y axis, 90 and not 40 on the X axis.',
      `The cheapest feed has 30 kg of husk and 20 kg of oilcake, at **${r(FEED_BEST.value)}**.`,
    ].join('\n'),
    table: {
      caption: 'Corners of the open region',
      head: ['Husk (kg)', 'Oilcake (kg)', 'Protein', 'Minerals', 'Cost (₹)'],
      rows: FEED_CORNERS.map((p) => [String(p[0]), String(p[1]), String(2 * p[0] + p[1]), String(p[0] + 3 * p[1]), r(at(FEED.cost, p)).replace('₹ ', '')]),
    },
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'diagram',
    svg: casesPicture,
    alt: 'Four small graphs with shaded regions. 1, idle limit: the region of x + y ≤ 5 is a triangle at the origin, and the line 3x + 4y = 24 passes outside it. 2, many best plans: a dashed profit line, Z = 30, runs side by side with the edge from (2, 4) to (6, 0), and the whole edge is marked. 3, no plan: the area below x + y = 3 and the area to the right of x = 5 do not meet. 4, no end: the region between x + y = 3 and y = 4 is open to the right, and an arrow shows that Z rises that way.',
  },
  {
    type: 'text',
    md: [
      '**What is left over?**',
      'Put the best plan into each limit. Rohini Crafts uses 2 × 30 + 40 = 100 carving hours and 30 + 2 × 40 = 110 weaving hours. Both limits are **binding**. Of the 40 trays the shop would take, 10 are not made. This is the **slack** of that limit. What a plan gives above an “at least” limit is called **surplus**.',
      '',
      '**Special cases (the four pictures)**',
      '- **Redundant limit** (1): its line lies wholly outside the region. A plan that keeps x + y ≤ 5 keeps 3x + 4y ≤ 24 as well. Leave the second one out, and nothing changes.',
      '- **Many best plans** (2): the profit line runs along an edge. With Z = 5x + 5y, the corners (2, 4) and (6, 0) both earn 30, and so does each plan between them, such as (4, 2).',
      '- **No feasible plan** (3): the limits contradict each other. If x is 5 or more, x + y cannot be 3 or less.',
      '- **No end (unbounded)** (4): the region is open, and Z = 2x + y rises without end in that direction. In real life a limit has been forgotten. An open region does no harm if Z is best at its near side, as in the feed example.',
      '',
      '**What the method takes for granted**',
      '- **Proportion**: ten units use ten times the hours of one. No discounts, no learning.',
      '- **Adding up**: the total is the sum over the products. Making them together saves nothing.',
      '- **Any fraction is allowed**: 12.5 units may be the answer. For whole units, test the whole plans near the corner, or use integer programming.',
      '- **Known figures**: every hour, cost and contribution is certain and stays the same for the period.',
      '- **One aim**: a second aim has to be written as a limit.',
      '',
      'A graph has two axes, so this method serves two variables. For three or more, firms use the **simplex method**, which moves from corner to corner in a table. Linear programmes serve for product mix, blends and diets, transport, staff rosters, advertising plans, cutting of sheets with little waste, and make-or-buy choices.',
    ].join('\n'),
  },
];

// ---------------------------------------------------------------- cards

const card = cardMaker(T);
const cards = [
  card('c1', 'Four parts of a linear programme', 'Decision variables, an objective, constraints, and the condition that no variable falls below nil.', 'x trays; maximise 50x + 40y; 2x + y ≤ 100; x, y ≥ 0.', 'Leaving out what x and y stand for.'),
  card('c1', 'What must hold before linear programming can be used', 'Use and worth in proportion, totals that add up, quantities that can be divided, known figures, and one aim.', 'Ten lamps take ten times the hours of one.', 'Using it where prices fall with the quantity.'),
  card('c1', 'Limits of linear programming', 'It cannot deal with curved relations or doubtful figures, may give fractions, and serves one objective only.', '42.5 cakes as the best plan.', 'Rounding the answer without testing the limits again.'),
  card('c2', 'Writing “no more than” and “at least”', '“No more than” is ≤. “At least” is ≥.', 'At least 90 units of protein: 4x + 6y ≥ 90.', 'Writing ≤ for “at least”, as the word “least” sounds small.'),
  card('c2', 'Twice as many x as y, at least', 'x ≥ 2y.', 'With 10 of y, at least 20 of x are needed.', 'Writing 2x ≥ y. Test your line with small numbers.'),
  card('c2', 'What goes into the objective of a product mix', 'The contribution per unit of each product. Fixed cost is left out.', 'Price ₹ 130 less variable cost ₹ 90 gives 40x.', 'Taking off a share of the fixed cost.'),
  card('c3', 'How to draw the line of a limit', 'Put x at nil and find y. Put y at nil and find x. Join the two points.', '2x + y = 100: (0, 100) and (50, 0).', 'Marking the coefficients 2 and 1 on the axes.'),
  card('c3', 'Which side of a line keeps the limit?', 'Test the origin. If it keeps the limit, its side is right. If not, take the other side.', '0 ≥ 80 is false, so the region lies beyond the line.', 'Always shading towards the origin.'),
  card('c3', 'Feasible region', 'All points that keep every limit at once.', 'The shaded area on the graph.', 'Counting plans that keep only some of the limits.'),
  card('c4', 'Where to look for the best plan', 'At the corners of the feasible region. Work out Z at each of them.', '(30, 40) gives ₹ 3,100, more than the other corners.', 'Testing only the point where two lines cross.'),
  card('c4', 'Is every crossing of two lines a corner?', 'No. It must also keep all the other limits.', 'A crossing beyond a third line is outside the region.', 'Using a crossing without testing it.'),
  card('c5', 'Region of a least-cost problem', 'It lies beyond all the lines and is open on the outside. The best corner faces the origin.', 'Corners (0, 80), (30, 20) and (90, 0).', 'Taking the lower end on an axis, which meets one need only.'),
  card('c6', 'Slack and surplus', 'Slack is the unused part of a “≤” limit. Surplus is what lies above a “≥” limit.', '110 hours, 95 used: slack 15.', 'Exchanging the two names.'),
  card('c6', 'Binding limit', 'A limit that the plan uses to the full. Its line passes through the best corner.', '100 carving hours there, 100 used.', 'Buying more of a resource that has slack.'),
  card('c7', 'Redundant limit', 'A limit that can be struck out without changing the feasible region.', 'Demand for 500, when the hours allow 60 at most.', 'Calling a limit redundant because it has slack in the best plan.'),
  card('c7', 'No plan, many plans, or no end', 'No plan: the limits conflict. Many: the profit line lies along an edge. No end: the region is open where Z rises.', 'x + y ≤ 70 and x + y ≥ 90 cannot both hold.', 'Taking “no end” for good news. A limit is missing.'),
  card('c8', 'Slope of the profit line Z = cx + dy', '−c/d, with x along the horizontal axis.', 'Z = 15x + 45y has the slope −1/3.', 'Turning the fraction upside down.'),
  card('c8', 'How long does a corner stay the best?', 'As long as the slope of the profit line lies between the slopes of the two edges that meet there.', 'Edges −2 and −1/2, d = ₹ 40: c from ₹ 20 to ₹ 80.', 'Thinking that any change in contribution changes the plan.'),
];

// ---------------------------------------------------------------- hand-written questions

const written: WrittenQuestion[] = [
  {
    conceptId: 'c2',
    difficulty: 'medium',
    text: 'A tutor plans x hours of accounts and y hours of law in a week. “Law may take at most a third of all hours.” Which line says this?',
    hints: ['All hours are x + y.', 'Take 6 hours of law. How many hours must there be in all?'],
    working: 'y ≤ (x + y)/3. Multiply by 3: 3y ≤ x + y, so 2y ≤ x.',
    explanation: '2y ≤ x. If law takes a third, accounts take two thirds, which is twice as much. With less law, x is more than twice y.',
    choices: [
      ['3y ≤ x', 'Compared law with accounts and not with all hours.', 'This would hold law to a quarter of the total.', 'key'],
      '2y ≤ x',
      ['2x ≤ y', 'Exchanged the two subjects.', 'This would give law two thirds or more.'],
      ['3x ≤ y', 'Exchanged the subjects and compared the wrong totals.', 'It is law that has a ceiling.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'complex',
    text: 'An advertiser wants to reach at least 60,000 city homes and 40,000 village homes. A press notice (x) reaches 3,000 and 1,000 of them, a radio spot (y) 2,000 and 2,000. Each notice costs ₹ 9,000 and each spot ₹ 8,000. What is the lowest cost?',
    conventions: ['Homes reached twice are counted twice.'],
    hints: ['In thousands: 3x + 2y ≥ 60 and x + 2y ≥ 40.', 'Take one line from the other: 2x = 20.'],
    working: 'The lines cross at x = 10, y = 15. Corners: (0, 30) ₹ 2,40,000; (10, 15) ₹ 90,000 + ₹ 1,20,000 = ₹ 2,10,000; (40, 0) ₹ 3,60,000.',
    explanation: '₹ 2,10,000, with 10 notices and 15 spots.',
    choices: [
      ['₹ 1,60,000', 'Bought 20 spots, which reach enough village homes only.', '20 spots reach 40,000 city homes, and 60,000 are wanted.', 'key'],
      ['₹ 1,80,000', 'Bought 20 notices, which reach enough city homes only.', '20 notices reach only 20,000 village homes.'],
      '₹ 2,10,000',
      ['₹ 2,40,000', 'Stopped at the corner with radio only.', 'A mixture of both is cheaper.'],
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'medium',
    text: 'A workshop has the limits x + y ≤ 50, x ≤ 30 and y ≤ 60. Its best plan is x = 30, y = 20. Which statement is right?',
    conventions: ['x and y are nil or more.'],
    hints: ['How large can y be under the first limit?'],
    working: 'Since x + y ≤ 50, y can be 50 at most. The limit y ≤ 60 never comes into play. At (30, 20) the other two limits are used in full.',
    explanation: 'y ≤ 60 is redundant. No plan that keeps x + y ≤ 50 could break it.',
    choices: [
      ['x ≤ 30 is redundant, as x is just 30', 'Took a binding limit for a redundant one.', 'Without this limit x could rise to 50, so it does shape the region.', 'key'],
      ['y ≤ 60 is binding, with a slack of 40', 'Joined two words that exclude each other.', 'A binding limit has no slack.'],
      ['The limits contradict each other', 'Saw a conflict where there is none.', 'The plan (30, 20) keeps all three.'],
      'y ≤ 60 is redundant, as y can never pass 50',
    ],
  },
  {
    conceptId: 'c8',
    difficulty: 'complex',
    text: 'The best corner of a region lies where 3x + y = 90 and x + y = 50 cross. Both products contribute ₹ 40. The contribution of y then falls to ₹ 10, and that of x stays the same. What happens to the best plan?',
    conventions: ['There is no other limit apart from x, y ≥ 0.'],
    hints: ['Slopes of the limits: −3 and −1. What is the new slope of the profit line?'],
    working: 'The profit line had the slope −40/40 = −1 and now has −40/10 = −4, steeper than −3. Corners: (0, 50) ₹ 500; (20, 30) ₹ 1,100; (30, 0) ₹ 1,200.',
    explanation: 'It moves to 30 of x and none of y. The new slope of −4 lies outside the range from −3 to −1.',
    choices: [
      ['It stays at (20, 30), as the limits have not changed', 'Looked at the region only.', 'The region is the same, but the profit line is now steeper than both limits.', 'key'],
      'It moves to (30, 0), as the profit line is now steeper',
      ['It moves to (0, 50), as y must make up for the loss', 'Made more of the product that got worse.', 'This plan earns only ₹ 500.'],
      ['There are many best plans on the line 3x + y = 90', 'Took the slope −4 for the slope −3.', 'That would need a contribution of y of 40 ÷ 3, about ₹ 13.33.'],
    ],
  },
  {
    conceptId: 'c1',
    difficulty: 'easy',
    text: 'For which of these problems is a linear programme with a graph the right tool?',
    hints: ['Two unknowns, several limits, and straight lines.'],
    working: 'A graph shows two variables. The relations must be in proportion, and there must be a real choice.',
    explanation: 'The two kinds of sweets. There are two unknown quantities, two limits, and use in proportion to output.',
    choices: [
      'How many boxes of two sweets to make with limited sugar and oven hours',
      ['How many boxes of five sweets to make with limited sugar and oven hours', 'Forgot that a graph has two axes.', 'Five variables call for the simplex method.', 'key'],
      ['How much sugar to order at a time when each order costs ₹ 200', 'Confused it with the order quantity.', 'Cost per kg falls with the size of the order, so the relation is a curve.'],
      ['How long a batch of sweets takes when each batch is quicker than the last', 'Overlooked the learning.', 'Time per batch changes, so use is not in proportion.'],
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

// ---------------------------------------------------------------- ladder

const ladder = [
  lessonLevel(T, 1, 'Lesson: the best plan on a graph'),
  cardsLevel(T, 2, 'Cards: models, lines and corners'),
  questionLevel(T, 3, 'recognition', 'Spot the part and the sign', 10, 0.8, {
    templateIds: ['T12.part-of-the-model', 'T12.true-about-the-method', 'T12.limit-from-words', 'T12.tf-method'],
    handwrittenIds: hwIds(T, 5),
  }),
  questionLevel(T, 4, 'practice', 'First steps on the graph', 10, 0.7, { kinds: ['mcq'], difficulty: ['easy'] }),
  questionLevel(T, 5, 'guided', 'From words to corners', 8, 0.7, {
    templateIds: ['T12.objective-from-costs', 'T12.model-of-a-blend', 'T12.limit-that-a-plan-breaks', 'T12.corner-of-the-region', 'T12.best-of-the-corners'],
    handwrittenIds: hwIds(T, 1),
  }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Costs, slack and idle limits', 10, 0.7, {
    templateIds: ['T12.cheapest-of-the-corners', 'T12.slack-or-surplus-of-a-plan', 'T12.limit-that-never-bites', 'T12.three-statements-on-limits', 'T12.tf-limits', 'T12.true-about-the-graph'],
    handwrittenIds: hwIds(T, 3),
  }),
  questionLevel(T, 7, 'medium', 'Slopes and equal plans', 10, 0.7, {
    templateIds: ['T12.slope-of-the-profit-line', 'T12.contribution-that-makes-an-edge-best', 'T12.how-far-a-contribution-may-rise', 'T12.what-the-graph-will-show'],
    handwrittenIds: hwIds(T, 4),
  }),
  questionLevel(T, 8, 'complex', 'Whole problems', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 2) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 210 }),
];

const glossary = [
  { term: 'Linear programming', definition: 'A method of finding the best plan when the aim and all limits are straight-line relations.' },
  { term: 'Decision variable', definition: 'A quantity that the plan is free to choose, such as x units of a product.' },
  { term: 'Objective function', definition: 'The expression, Z, that is to be made as high or as low as possible.' },
  { term: 'Constraint', definition: 'A limit that the plan must keep, written with ≤, ≥ or =.' },
  { term: 'Feasible region', definition: 'All plans that keep every limit; on a graph, an area with corners.' },
  { term: 'Corner point', definition: 'A point of the feasible region where two of its edges meet; also called an extreme point.' },
  { term: 'Profit line', definition: 'A line that joins plans of equal contribution; also called an iso-profit line.' },
  { term: 'Slack', definition: 'The part of a “no more than” limit that a plan leaves unused.' },
  { term: 'Surplus', definition: 'The amount by which a plan goes above an “at least” limit.' },
  { term: 'Binding limit', definition: 'A limit that the plan uses exactly, so that nothing is left over.' },
  { term: 'Redundant limit', definition: 'A limit that never comes into play, because the others are tighter everywhere.' },
  { term: 'Unbounded problem', definition: 'A problem in which the objective can be improved without end, usually because a limit was forgotten.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P09',
    unitId: 'P09-M4',
    unitTitle: 'Production planning and control',
    title: 'Linear programming by graph',
    summary:
      'Writing a product mix or a blend as a linear programme, drawing its limits, finding the corner with the highest contribution or the lowest cost, reading slack and surplus, knowing the special cases, and seeing how far a contribution may change before the best plan does.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
