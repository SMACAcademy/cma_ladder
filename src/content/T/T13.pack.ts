/**
 * T13 The simplex method and the dual: the topic pack. The tables of the lesson are worked out by the engine
 * and checked by hand in the test.
 */
import { formatRupees as r } from '@/engine/math/money';
import { bigTotal, solveBigM, type BigTable, type Need } from '@/engine/operations/bigm';
import { shadowPrices, solve, total, type Programme, type Tableau } from '@/engine/operations/simplex';
import { bigTableau, tableauTable } from '@/generators/T/T13.shared';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';

const T = 'T13';

const concepts: Concept[] = [
  { id: 'c1', title: 'Slack, surplus and artificial variables', oneLiner: 'They turn each limit into an equation and give the first table a start.', links: ['c2', 'c8'] },
  { id: 'c2', title: 'The first table and the index row', oneLiner: 'The first plan makes nothing. Zj − Cj shows which variable would raise Z.', links: ['c1', 'c3'] },
  { id: 'c3', title: 'Which variable enters, which leaves', oneLiner: 'The most negative index enters. The row with the lowest ratio leaves.', links: ['c2', 'c4'] },
  { id: 'c4', title: 'Turning the table', oneLiner: 'Divide the leaving row by its key figure, then clear the column from every other row.', links: ['c3', 'c5'] },
  { id: 'c5', title: 'Reading the last table', oneLiner: 'The first column names the plan, the last gives the quantities. All others are nil.', links: ['c4', 'c7'] },
  { id: 'c6', title: 'Writing the dual', oneLiner: 'Rows become columns, a maximum becomes a minimum, and each limit gets a price.', links: ['c5', 'c7'] },
  { id: 'c7', title: 'Shadow prices', oneLiner: 'The index under a slack is what one more hour would add, as long as the plan keeps its form.', links: ['c5', 'c6'] },
  { id: 'c8', title: 'Special cases, big M and two phases', oneLiner: 'The table shows equal plans, a rise without end, a tie, and limits that cannot be kept.', links: ['c1', 'c3'] },
];

// ---------------------------------------------------------------- the worked example

/** Rohini Crafts: trays, baskets and boxes from carving and weaving hours. */
export const CRAFTS: Programme = {
  worth: [50, 40, 30],
  limits: [
    { takes: [2, 1, 1], rhs: 100 },
    { takes: [1, 2, 2], rhs: 110 },
  ],
};
export const TABLES = solve(CRAFTS).tables;
const [ONE, TWO, THREE] = TABLES as [Tableau, Tableau, Tableau];
export const CRAFT_Z = total(THREE).toNumber();
export const CRAFT_PRICES = shadowPrices(THREE).map((f) => f.toNumber());

/** Kamal Dairy: the cheapest feed from husk and meal, with two needs. */
export const FEED: { cost: number[]; needs: Need[] } = {
  cost: [12, 16],
  needs: [
    { takes: [2, 1], sense: '>=', rhs: 80 },
    { takes: [1, 3], sense: '>=', rhs: 90 },
  ],
};
export const FEED_TABLES = solveBigM(FEED.cost, FEED.needs).tables;
const [FEED_ONE, , FEED_LAST] = FEED_TABLES as [BigTable, BigTable, BigTable];
export const FEED_COST = -bigTotal(FEED_LAST).k.toNumber();

const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c3',
    difficulty: 'easy',
    text: 'In a table, x₂ enters. The row of s₁ has the figure 4 in this column and the quantity 80. The row of s₂ has −1 and 15. The row of x₁ has 2 and 60. Which variable leaves?',
    hints: ['Divide only where the figure in the column is above nil.'],
    working: 's₁: 80 ÷ 4 = 20. s₂: no ratio, as −1 is below nil. x₁: 60 ÷ 2 = 30. The lowest ratio is 20.',
    explanation: 's₁. After 20 units of x₂ its row is used up, before any other.',
    choices: [
      ['s₂, with the lowest quantity', 'Took the lowest quantity without dividing.', 'The figure −1 means that s₂ rises when x₂ enters. It sets no limit.', 'key'],
      's₁, with the ratio 20',
      ['x₁, with the ratio 30', 'Took the highest ratio.', 'With 30 units of x₂, s₁ would fall to −40.'],
      ['s₂, with the ratio −15', 'Used a ratio below nil.', 'A negative figure in the column sets no limit.'],
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'medium',
    text: 'Rohini Crafts could hire a carver for 12 hours at ₹ 11 an hour above the usual rate. What should it do?',
    conventions: ['The shadow price of a carving hour is ₹ 20, and it holds for these hours.'],
    hints: ['Compare what an hour brings with what it costs.'],
    working: '12 × (20 − 11) = ₹ 108.',
    explanation: 'Hire the carver. Each hour adds ₹ 20 to the contribution and costs ₹ 11 more than usual, so ₹ 108 is gained.',
    choices: [
      ['Hire, and gain ₹ 240', 'Left out the extra pay.', '12 × ₹ 20 is the gain before the extra pay of ₹ 132.', 'key'],
      ['Do not hire, as ₹ 132 would be lost', 'Looked at the cost alone.', 'The hours also bring ₹ 240.'],
      ['Do not hire, as carving hours have slack', 'Misread the table.', 's₁ is not in the basis, so all carving hours are used.'],
      'Hire, and gain ₹ 108',
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**From corner to corner in a table**',
      'A graph serves two products. The **simplex method** does the same work in a table, for any number of products. It starts at the corner where nothing is made. Each turn moves to a better corner. It stops when no step can raise Z.',
      '',
      '**Limits become equations**',
      '- For ≤ add a **slack** variable: the unused hours. 2x₁ + x₂ ≤ 100 becomes 2x₁ + x₂ + s₁ = 100.',
      '- For ≥ take off a **surplus** variable and add an **artificial** one: x₁ + 3x₂ − s₂ + A₂ = 90.',
      '- For = add an artificial variable only.',
      '',
      'An artificial variable has no meaning in the firm. It gives the first table a start and must leave again. In the **big M method** it has a heavy penalty in the objective: −M in a maximum, +M in a minimum. In the **two-phase method** the sum of the artificial variables is first brought to nil, and only then is the real objective used.',
      '',
      'Every variable of a table is nil or more. If x may also fall below nil (it is **unrestricted**), write it as the difference of two such variables: x = x′ − x″.',
    ].join('\n'),
  },
  {
    type: 'example',
    title: 'Worked example: the first table',
    md: [
      'Rohini Crafts makes trays (x₁), baskets (x₂) and boxes (x₃). They contribute ₹ 50, ₹ 40 and ₹ 30. A tray takes 2 hours of carving and 1 of weaving, a basket 1 and 2, a box 1 and 2. There are 100 carving hours and 110 weaving hours.',
      '',
      'Maximise Z = 50x₁ + 40x₂ + 30x₃, with 2x₁ + x₂ + x₃ + s₁ = 100 and x₁ + 2x₂ + 2x₃ + s₂ = 110.',
      '',
      '**Basis** names the variables with a quantity. **Cb** is their contribution. **Zj** is the sum of Cb × figure down a column. The **index row** is Zj − Cj. A negative figure says: this variable would raise Z.',
    ].join('\n'),
    table: tableauTable(ONE, { caption: 'Table 1: nothing is made, all hours are unused' }),
  },
  {
    type: 'steps',
    title: 'One turn, step by step',
    steps: [
      { title: 'Who enters?', md: 'The most negative index: −50, so x₁ enters. Each tray adds ₹ 50.' },
      { title: 'Who leaves?', md: 'Divide each quantity by the figure in the column of x₁, if that figure is above nil: 100 ÷ 2 = 50 and 110 ÷ 1 = 110. The lowest ratio leaves: s₁. The **key figure** is 2.' },
      { title: 'New row of x₁', md: 'Divide the whole row of s₁ by 2: 1, 1/2, 1/2, 1/2, 0 and the quantity 50.' },
      { title: 'Every other row', md: 'New figure = old figure − figure in the entering column × new row. Weaving: 110 − 1 × 50 = 60, and 2 − 1 × 1/2 = 3/2.' },
      { title: 'New index row, and again', md: `x₂ now has −15 and enters. Ratios: 50 ÷ 1/2 = 100 and 60 ÷ 3/2 = 40, so s₂ leaves. Table 3 has no negative index: the best plan is **30 trays and 40 baskets**, with ${r(CRAFT_Z)}.` },
    ],
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'example',
    title: 'Tables 2 and 3',
    md: [
      `In table 2 the plan is 50 trays, with 60 weaving hours unused and Z = ${r(total(TWO).toNumber())}.`,
      '',
      'Table 3 is the last one. It says:',
      '- **Plan**: x₁ = 30, x₂ = 40. Boxes are not in the basis, so none are made.',
      '- **Hours**: s₁ and s₂ are not in the basis, so all hours are used.',
      '- **Shadow prices**: under s₁ and s₂ stand 20 and 10. One more carving hour would add ₹ 20, one more weaving hour ₹ 10.',
      '- **Boxes**: their index is 10. A box takes hours worth 1 × 20 + 2 × 10 = ₹ 40 and brings only ₹ 30. Each box would cost ₹ 10 of contribution.',
      '',
      '**How far does a shadow price hold?** Look at the column of the slack. Under s₁ stand 2/3 for x₁ and −1/3 for x₂. With each carving hour more, trays rise by 2/3 and baskets fall by 1/3. After 40 ÷ 1/3 = 120 hours no basket is left. Beyond that, the price changes.',
    ].join('\n'),
    table: tableauTable(THREE, { caption: 'Table 3: no negative figure in the index row' }),
  },
  {
    type: 'why',
    md: [
      '**Why does the index row tell so much?**',
      'To make one more unit of a product, hours must be taken from the present plan. Zj is the contribution that is given up in this way, and Cj is what the new unit brings. If Cj is higher, the step pays. If no step pays, no better corner is near, and with straight lines this means that there is no better plan at all.',
      '',
      'The lowest ratio leaves because its row is used up first. If you pass it, a quantity falls below nil.',
      '',
      '**A word on signs.** Some books print Cj − Zj. Then the **highest positive** figure enters, and a maximum is best when no figure is positive. Say in your answer which of the two you use. For a minimum, you may turn the signs of the objective and solve a maximum.',
    ].join('\n'),
  },
  {
    type: 'example',
    title: 'Worked example: a lowest cost by big M',
    md: [
      'Kamal Dairy mixes feed from husk (x₁, ₹ 12 a kg) and meal (x₂, ₹ 16 a kg). A kg of husk holds 2 units of protein and 1 of minerals, a kg of meal 1 and 3. At least 80 units of protein and 90 of minerals are needed.',
      '',
      'Turn the signs of the cost and solve a maximum: Z = −12x₁ − 16x₂ − MA₁ − MA₂, with 2x₁ + x₂ − s₁ + A₁ = 80 and x₁ + 3x₂ − s₂ + A₂ = 90.',
      '',
      'A₁ and A₂ fill the first basis. For x₂, Zj = −M × 1 − M × 3 = −4M, and Zj − Cj = −4M − (−16) = −4M + 16. M is above any other figure, so −4M + 16 is lower than −3M + 12, and **x₂ enters**.',
      '',
      '- **First turn**: 80 ÷ 1 = 80 and 90 ÷ 3 = 30, so A₂ leaves. Its column can be left out from now on. The plan has 30 kg of meal, and A₁ = 50: so many units of protein are still missing.',
      '- **Second turn**: x₁ enters. 50 ÷ 5/3 = 30 and 30 ÷ 1/3 = 90, so A₁ leaves.',
      '',
      `Now no M and no negative index is left: **30 kg of husk and 20 kg of meal**. Z is −680, so the cost is ${r(FEED_COST)}. The index under s₁ has become 4: one more unit of protein would add ₹ 4 to the cost.`,
      '',
      'If an artificial variable had stayed above nil, no batch could meet all the needs.',
    ].join('\n'),
    table: bigTableau(FEED_ONE, 'First table: only the artificial variables have a quantity'),
  },
  {
    type: 'text',
    md: [
      '**The dual**',
      'What are the hours worth? Give each carving hour the price y₁ and each weaving hour y₂. The value of all hours is to be as low as possible, but the hours of each product must be worth at least what it brings:',
      '**Minimise W = 100y₁ + 110y₂**, with 2y₁ + y₂ ≥ 50 (trays), y₁ + 2y₂ ≥ 40 (baskets), y₁ + 2y₂ ≥ 30 (boxes) and y₁, y₂ ≥ 0.',
      '',
      '- Each **limit** gives one variable of the dual. Each **product** gives one limit.',
      '- Contributions and right sides change places. Rows are read as columns.',
      '- ≤ in a maximum becomes ≥ in the minimum. Turn a limit with the other sign round first: multiply it by −1.',
      '- An equation gives a price that may have either sign.',
      '',
      `The best prices are y₁ = 20 and y₂ = 10, and W = 2,000 + 1,100 = ${r(CRAFT_Z)}, the same as Z. The dual has two variables here, so it can be drawn on a graph, although the firm has three products.`,
      '',
      '**Special cases in the table**',
      '- **Equal plans**: a variable outside the basis has an index of nil in the last table. It can enter, and Z stays the same.',
      '- **No end**: a variable should enter, but no figure of its column is above nil.',
      '- **Degenerate plan**: a variable of the basis stands at nil. It comes from a tie of two lowest ratios.',
      '- **No plan**: an artificial variable is still above nil in the last table.',
    ].join('\n'),
  },
  { type: 'check', question: lessonQs[1] as Question },
];

// ---------------------------------------------------------------- cards

const card = cardMaker(T);
const cards = [
  card('c1', 'Slack variable', 'The unused part of a “≤” limit. It is added to the left side, and its contribution is nil.', '2x₁ + x₂ + s₁ = 100.', 'Giving it the cost of an hour as Cj.'),
  card('c1', 'Surplus variable', 'What lies above an “at least” limit. It is taken off the left side.', 'x₁ + 3x₂ − s₂ + A₂ = 90.', 'Starting the first table with −s₂, which would stand below nil.'),
  card('c1', 'Artificial variable', 'An invented variable that gives a “≥” limit or an equation a start in the first table.', '4x₁ + x₂ + A₁ = 60.', 'Leaving it in the last plan.'),
  card('c2', 'What does the first table of a maximum with “≤” limits show?', 'Nothing is made. The slacks fill the basis with all the hours, and Z is nil.', 's₁ = 100, s₂ = 110.', 'Putting the products into the basis at once.'),
  card('c2', 'How to find Zj − Cj', 'Multiply each figure of the column by the Cb of its row, add, and take off Cj.', '50 × 1/2 + 0 × 3/2 − 40 = −15.', 'Leaving out Cb, or turning the difference round halfway.'),
  card('c2', 'When is a maximum reached?', 'With Zj − Cj: when no figure is negative. With Cj − Zj: when no figure is positive.', 'Index 0, 0, 10, 20, 10: stop.', 'Using the test of one form with the row of the other.'),
  card('c3', 'Which variable enters?', 'The one that raises Z the most for each unit: the most negative Zj − Cj.', '−50, −40, −30: x₁ enters.', 'Taking the figure nearest to nil.'),
  card('c3', 'Which variable leaves?', 'The one whose row has the lowest ratio of quantity to the figure in the entering column.', '100 ÷ 2 = 50 and 110 ÷ 1 = 110: the first row leaves.', 'Taking ratios with nil or negative figures.'),
  card('c4', 'Key figure (pivot)', 'The figure where the entering column meets the leaving row. It is turned into 1.', 'Column x₁, row s₁: 2.', 'Dividing the column by it in place of the row.'),
  card('c4', 'New figures in the other rows', 'Old figure − figure in the entering column × new row of the entering variable.', '110 − 1 × 50 = 60.', 'Using the old row, before it was divided.'),
  card('c5', 'How to read the plan', 'Each variable in the first column has the quantity at the end of its row. All others are nil.', 'x₁ 30, x₂ 40; x₃ is not listed, so nil.', 'Reading the index row as quantities.'),
  card('c6', 'Four steps to the dual of a maximum', 'All limits to ≤; one price for each limit; right sides into the objective, to be lowest; one “≥” limit for each product, read down its column.', 'Trays: 2y₁ + y₂ ≥ 50.', 'Copying the rows in place of the columns.'),
  card('c6', 'How do the best values of a problem and its dual compare?', 'They are equal, if both problems have a best plan.', 'Z = W = ₹ 3,100.', 'Expecting the minimum to be lower.'),
  card('c6', 'When is the dual the shorter way?', 'When there are many products and few limits. Two limits give a dual with two variables, which fits on a graph.', 'Six foods, two needs: two prices.', 'Thinking that the dual keeps the number of variables.'),
  card('c7', 'Shadow price', 'What one more unit of a resource adds to the best contribution. It stands under the slack in the index row.', '₹ 20 for a carving hour.', 'Taking it for the cost of the hour.'),
  card('c7', 'Test of a new product', 'Value its hours at the shadow prices. Make it if it brings more than that.', 'Hours worth ₹ 40, contribution ₹ 30: leave it out.', 'Making it because it has a contribution at all.'),
  card('c7', 'Shadow price of a resource with hours to spare', 'Nil. One more hour would lie idle as well.', 'A slack of 25 in the basis has the index 0.', 'Paying extra for hours that are not used up.'),
  card('c8', 'Signs of equal plans, and of no end', 'Equal plans: an index of nil outside the basis. No end: the entering column has no figure above nil.', 'Column −2, 0: nothing stops the rise.', 'Taking the nil figures of the basis for equal plans.'),
  card('c8', 'Big M and two phases', 'Big M: a heavy penalty on artificial variables in one objective. Two phases: first bring their sum to nil, then use the real objective.', '−M in a maximum, +M in a minimum.', 'Giving a reward in place of a penalty.'),
  card('c8', 'How are figures with M compared?', 'By the number of M first. The plain figures decide only if the M are equal.', '−4M + 16 is lower than −3M + 12.', 'Choosing by the costs, as if M were small.'),
  card('c1', 'A variable that may fall below nil', 'Write it as the difference of two variables that are nil or more.', 'x = x′ − x″: a change of −5 is 0 − 5.', 'Putting it into the table as it stands.'),
];

// ---------------------------------------------------------------- hand-written questions

const written: WrittenQuestion[] = [
  {
    conceptId: 'c4',
    difficulty: 'medium',
    text: 'After a turn, the new row of x₃ is 0, 1/2, 1 with the quantity 24. The old row of s₂ is 3, 4, 6 with the quantity 200. The figures belong to x₁, x₂ and x₃. What is the new row of s₂?',
    hints: ['The figure in the column of x₃ must become nil.', 'How often must the new row be taken off?'],
    working: 'The old row has 6 under x₃. Take off 6 times the new row: 3 − 0 = 3; 4 − 3 = 1; 6 − 6 = 0; 200 − 144 = 56.',
    explanation: '3, 1, 0 with the quantity 56. The new row is taken off six times, because six units of s₂ are used for each x₃.',
    choices: [
      ['3, 7/2, 5 with the quantity 176', 'Took off the new row once only.', 'Then x₃ would still have a 5 in this row. It must be cleared.', 'key'],
      ['1/2, 2/3, 1 with the quantity 100/3', 'Divided the row by its own figure.', 'Only the row of the entering variable is divided.'],
      '3, 1, 0 with the quantity 56',
      ['3, 7, 12 with the quantity 344', 'Added in place of taking off.', 'The new units of x₃ use this row up.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'medium',
    text: 'A diet problem has 5 foods and 3 needs, all of the kind “at least”. How large is its dual?',
    hints: ['Each limit of the given problem gets a price.'],
    working: 'Three needs give three variables. Five foods give five limits.',
    explanation: '3 variables and 5 limits. The dual is a maximum: it values the needs as highly as the prices of the foods allow.',
    choices: [
      ['5 variables and 3 limits', 'Kept the size of the given problem.', 'Variables and limits change places.', 'key'],
      '3 variables and 5 limits',
      ['3 variables and 3 limits', 'Used the needs twice.', 'Each food gives one limit, and there are five.'],
      ['8 variables and 5 limits', 'Added foods and needs together.', 'Slacks are not counted, and prices belong to the needs only.'],
    ],
  },
  {
    conceptId: 'c8',
    difficulty: 'complex',
    text: 'In the last table of a maximum, x₄ is outside the basis with Zj − Cj = 0. Its column has the figures 2 and −1, and the quantities of these rows are 30 and 10. What does this tell the firm?',
    hints: ['What happens to Z if x₄ enters?', 'How many units could enter?'],
    working: 'The index is nil, so Z does not change when x₄ enters. Ratio: 30 ÷ 2 = 15. The row with −1 sets no limit.',
    explanation: 'There is another best plan with 15 units of x₄. Mixtures of the two plans are just as good, so the firm has a free choice.',
    choices: [
      ['x₄ can rise without end, as one figure is −1', 'Looked at one row only.', 'The row with the figure 2 stops the rise at 15 units.', 'key'],
      ['x₄ must stay out, as it brings nothing at all', 'Took “no change” for “no worth”.', 'x₄ brings just as much as it pushes out.'],
      ['The table is wrong, as only the basis has nil', 'Expected a figure above nil for all others.', 'Nil outside the basis is the sign of equal plans.'],
      'Another plan, with 15 units of x₄, is just as good',
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'complex',
    text: 'Shadow prices in a workshop are ₹ 12 for a lathe hour and ₹ 7 for a bench hour. A new part takes 3 lathe hours and 2 bench hours. Its price is ₹ 140 and its variable cost ₹ 84. Should it be made?',
    conventions: ['No further hours can be had, and the usual pay for the hours is part of the variable cost.'],
    hints: ['Value the hours at the shadow prices.', 'Compare with the contribution, not with the price.'],
    working: 'Contribution: 140 − 84 = ₹ 56. Hours: 3 × 12 + 2 × 7 = ₹ 50. Gain: ₹ 6.',
    explanation: 'Yes. Each part brings ₹ 56 and takes hours that earn ₹ 50 now, so Z rises by ₹ 6 a unit at first.',
    choices: [
      'Yes, as each part would raise Z by ₹ 6',
      ['Yes, as each part would raise Z by ₹ 90', 'Set the price against the hours.', 'The variable cost of ₹ 84 comes off as well.'],
      ['Yes, as each part would raise Z by ₹ 56', 'Treated the hours as free.', 'They are taken from products that earn ₹ 50 with them.', 'key'],
      ['No, as each part would lower Z by ₹ 34', 'Set the variable cost against the hours and left out the price.', 'The part brings 140 − 84 = ₹ 56, which is more than the ₹ 50 its hours earn now.'],
    ],
  },
  {
    conceptId: 'c1',
    difficulty: 'easy',
    text: 'A maximum is solved by the big M method. Which figure stands before the artificial variable in the objective?',
    hints: ['Should it stay in the plan or leave it?'],
    working: 'It must be driven out. In a maximum, a very low figure does that.',
    explanation: '−M. With such a penalty, any plan without the artificial variable is better.',
    choices: [
      ['+M', 'Gave a reward in place of a penalty.', 'In a maximum, +M would keep the variable in the plan. It is the right sign for a minimum.', 'key'],
      ['0', 'Treated it like a slack.', 'With nil, nothing would drive it out.'],
      ['1', 'Copied the figure from the table.', '1 is its figure in its own row, not in the objective.'],
      '−M',
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

// ---------------------------------------------------------------- ladder

const ladder = [
  lessonLevel(T, 1, 'Lesson: the plan that improves turn by turn'),
  cardsLevel(T, 2, 'Cards: tables, turns and prices'),
  questionLevel(T, 3, 'recognition', 'Know the variables and the table', 10, 0.8, {
    templateIds: ['T13.kind-of-variable', 'T13.extra-variable-for-a-limit', 'T13.true-about-a-table', 'T13.tf-table'],
    handwrittenIds: hwIds(T, 5),
  }),
  questionLevel(T, 4, 'practice', 'Enter, leave and read', 10, 0.7, { kinds: ['mcq'], difficulty: ['easy'] }),
  questionLevel(T, 5, 'guided', 'One turn of a table', 8, 0.7, {
    templateIds: ['T13.index-figure-of-a-column', 'T13.variable-that-leaves', 'T13.new-row-of-the-entering-variable', 'T13.new-quantity-of-another-row', 'T13.rise-of-z-in-one-turn', 'T13.index-with-a-penalty'],
    handwrittenIds: hwIds(T, 1),
  }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'The dual', 10, 0.7, {
    templateIds: ['T13.objective-of-the-dual', 'T13.limit-of-the-dual', 'T13.three-statements-on-the-dual', 'T13.dual-with-a-mixed-sign', 'T13.tf-dual'],
    handwrittenIds: hwIds(T, 2),
  }),
  questionLevel(T, 7, 'medium', 'Shadow prices and special cases', 10, 0.7, {
    templateIds: ['T13.worth-of-one-more-hour', 'T13.gain-from-extra-hours', 'T13.test-of-a-new-product', 'T13.special-case-or-method', 'T13.what-a-table-says'],
    handwrittenIds: hwIds(T, 3, 4),
  }),
  questionLevel(T, 8, 'complex', 'Whole problems', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'] }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 210 }),
];

const glossary = [
  { term: 'Simplex method', definition: 'A method that improves a plan turn by turn in a table, until no change can raise the objective.' },
  { term: 'Basis', definition: 'The variables listed in the first column of a table; all other variables are nil.' },
  { term: 'Index row', definition: 'The row Zj − Cj: what is given up for one unit of a variable, less what the unit brings.' },
  { term: 'Entering variable', definition: 'The variable that comes into the plan in the next turn, chosen by the index row.' },
  { term: 'Leaving variable', definition: 'The variable that falls to nil first, found by the lowest ratio of quantity to key column.' },
  { term: 'Key figure', definition: 'The figure where the entering column meets the leaving row; also called the pivot.' },
  { term: 'Artificial variable', definition: 'An invented variable that gives a limit with ≥ or = a start in the first table.' },
  { term: 'Big M method', definition: 'Solving with a very heavy penalty, M, on every artificial variable in the objective.' },
  { term: 'Unrestricted variable', definition: 'A variable that may fall below nil; in a table it is written as the difference of two others.' },
  { term: 'Two-phase method', definition: 'First bringing the sum of the artificial variables to nil, then improving the real objective.' },
  { term: 'Primal and dual', definition: 'A problem and its mirror image, in which rows and columns, limits and variables change places.' },
  { term: 'Shadow price', definition: 'The rise of the best objective when one more unit of a resource can be had.' },
  { term: 'Degenerate plan', definition: 'A plan in which a variable of the basis stands at nil.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P09',
    unitId: 'P09-M4',
    unitTitle: 'Production planning and control',
    title: 'The simplex method and the dual',
    summary:
      'Turning limits into equations with slack, surplus and artificial variables, setting up a simplex table, turning it until the index row shows the best plan, reading the plan and the shadow prices, writing the dual, and knowing the special cases.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
