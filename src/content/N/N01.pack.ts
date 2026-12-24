/**
 * N01 Linear programming, models and the graph: the topic pack. Paper 9 draws two or three ceilings; here a foundry
 * blends by shares, two depots serve three buyers with two unknowns, stock joins two months, and clashes, ties
 * and open regions are turned into advice.
 */
import { formatRupees as r } from '@/engine/math/money';
import { bestPlan, corners, type Limit, type Point } from '@/engine/operations/linear';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';
import { meltPicture } from './N01.drawing';

const T = 'N01';

const concepts: Concept[] = [
  { id: 'c1', title: 'What a linear model takes for granted', oneLiner: 'Proportionality, additivity, divisibility and certainty. If one fails, the answer may mislead.', links: ['c2', 'c7'] },
  { id: 'c2', title: 'Shares and ratios as limits', oneLiner: 'A share is a share of x + y. Bring all terms together, and it becomes a line through the origin.', links: ['c1', 'c4'] },
  { id: 'c3', title: 'Equations that take a variable out', oneLiner: 'Fixed totals and stock equations leave fewer free choices, often only two.', links: ['c2', 'c4'] },
  { id: 'c4', title: 'Regions with floors and equations', oneLiner: 'A floor cuts the origin away. An equation leaves only a stretch of a line.', links: ['c3', 'c5', 'c6'] },
  { id: 'c5', title: 'Plans that tie', oneLiner: 'If two corners give the same Z, so does every plan on the edge between them.', links: ['c4', 'c7'] },
  { id: 'c6', title: 'Idle limits, no plan, no end', oneLiner: 'Limits may change nothing, clash with each other, or leave a gap through which Z runs away.', links: ['c4', 'c7'] },
  { id: 'c7', title: 'From the answer to advice', oneLiner: 'Whole units, the price of a promise, and what the model does not know.', links: ['c5', 'c6'] },
];

// ---------------------------------------------------------------- worked figures

/** Tamra Foundry: x tonnes of grade P and y of grade Q; costs in thousands of rupees. */
export const MELT: { cost: Point; limits: Limit[] } = {
  cost: [45, 30],
  limits: [
    { a: 1, b: 1, sense: '>=', rhs: 90 },
    { a: 2, b: -1, sense: '>=', rhs: 0 },
    { a: 1, b: -2, sense: '<=', rhs: 0 },
    { a: 0, b: 1, sense: '<=', rhs: 50 },
  ],
};
export const MELT_CORNERS = corners(MELT.limits);
export const MELT_BEST = bestPlan(MELT.limits, MELT.cost, 'min');
export const NO_SUPPLY = bestPlan(MELT.limits.slice(0, 3), MELT.cost, 'min');
/** Two depots (40 and 30 loads) and three buyers (20, 25, 25); freight per load in hundreds of rupees. */
export const ROADS = { stock: [40, 30], need: [20, 25, 25], freight: [[5, 3, 6], [4, 6, 3]] };
export const ROAD_LIMITS: Limit[] = [
  { a: 1, b: 1, sense: '<=', rhs: 40 },
  { a: 1, b: 1, sense: '>=', rhs: 15 },
  { a: 1, b: 0, sense: '<=', rhs: 20 },
  { a: 0, b: 1, sense: '<=', rhs: 25 },
];
const costOf = ([x, y]: Point) => MELT.cost[0] * x + MELT.cost[1] * y;
const plain = (n: number) => r(n).replace('₹ ', '');

const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c2',
    difficulty: 'medium',
    text: 'The customer of Tamra Foundry now accepts at most 7% impurity instead of 8%. Grade P has 10% and grade Q 4%. Which line replaces x ≤ 2y?',
    hints: ['How far does each grade lie from 7%?'],
    working: '10x + 4y ≤ 7(x + y), so 3x ≤ 3y.',
    explanation: 'x ≤ y. Both grades now lie 3 points from the limit, one above and one below, so P may not outweigh Q.',
    choices: [
      ['x ≤ 7y', 'Put the per cent figure into the line.', 'What counts is the distance of each grade from 7%, and both are 3 points away.'],
      ['10x + 4y ≤ 7', 'Took the melt for one tonne.', 'The impurity is 7% of x + y tonnes.', 'key'],
      'x ≤ y',
      ['x ≥ y', 'Turned the sign round.', 'Grade P is the impure one, so it needs a ceiling.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'medium',
    text: 'The mine tells Tamra Foundry that it can supply at most 25 tonnes of grade Q instead of 50. The other limits stay: x + y ≥ 90, 2x ≥ y and x ≤ 2y. What does the graph show now?',
    hints: ['With 25 tonnes of Q, how much P may be melted?'],
    working: 'x ≤ 2 × 25 = 50, so x + y is 75 at most. The order asks for 90.',
    explanation: 'There is no feasible plan. The order, the impurity limit and the supply clash. One of them must give way.',
    choices: [
      ['One best plan with 65 tonnes of P and 25 of Q', 'Filled the order with grade P.', '65 tonnes of P need at least 32.5 tonnes of Q to stay below 8% impurity.', 'key'],
      'No plan, as 75 tonnes at most can be melted',
      ['Many best plans on the line of the supply', 'Took a clash for a tie.', 'No point keeps all limits, so there is nothing to compare.'],
      ['A cost that falls without end', 'Confused “no plan” with “no end”.', 'Costs above nil cannot fall without end. Here no plan is feasible at all.'],
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**What you know, and what is new**',
      'You have met the method in “Linear programming by graph”: name the unknowns, write the objective and the limits, draw the lines, test the corners. Here the limits get harder. There are shares, equations, floors and several months, and the answer must become advice.',
      '',
      'A linear programme is a **constrained optimisation** problem in which everything is a straight line. It takes four things for granted:',
      '- **Proportionality**: ten units use and earn ten times as much as one. A discount for quantity breaks this rule.',
      '- **Additivity** (adding up): products do not help or hurt each other. An oven that needs a new heat for a second product breaks it.',
      '- **Divisibility**: fractions are allowed. Half a ship breaks it. Then **integer programming** is needed.',
      '- **Certainty**: all figures are known and stay the same in the period.',
      '',
      'The numbers of variables and limits are finite, and there is **one** objective. If two aims pull against each other, one becomes a limit. **Goal programming** can weigh several aims.',
      '',
      '**Words for solutions.** A **feasible solution** keeps all limits. With m equations in n unknowns, a **basic solution** sets n − m of them to nil. If it is also feasible, it is a corner of the region. It is **degenerate** if a basic variable is nil as well. The best of the basic feasible solutions is the **optimal** one.',
    ].join('\n'),
  },
  {
    type: 'example',
    title: 'Worked example: a melt with shares and floors',
    md: [
      'Tamra Foundry melts x tonnes of scrap P and y tonnes of scrap Q for an order of at least 90 tonnes. The melt must hold at least 30% copper and at most 8% impurity. Only 50 tonnes of Q can be had.',
      '',
      '**A share is a share of all tonnes**, and these are x + y:',
      '- Copper: 50x + 20y ≥ 30(x + y). Bring together: 20x ≥ 10y, or **2x ≥ y**.',
      '- Impurity: 10x + 4y ≤ 8(x + y). Bring together: 2x ≤ 4y, or **x ≤ 2y**.',
      '',
      'Both lines start at the origin. The short way: take the distance of each grade from the limit. For impurity, P lies 2 points above and Q 4 below. So one tonne of Q makes room for two of P.',
      '',
      '**Minimise Z = 45x + 30y**, with x + y ≥ 90, 2x ≥ y, x ≤ 2y, y ≤ 50 and x, y ≥ 0.',
      '',
      `The corners are ${MELT_CORNERS.map((p) => `(${p[0]}, ${p[1]}) at ${plain(costOf(p))}`).join(', ')}. The cheapest melt has **40 tonnes of P and 50 of Q** and costs ₹ ${plain(MELT_BEST.value)} thousand.`,
      '',
      `The copper limit touches the region nowhere: it is **redundant** here. The supply of Q does bind. Without it, the foundry would melt 30 and 60 tonnes for ₹ ${plain(NO_SUPPLY.value)} thousand.`,
    ].join('\n'),
    table: {
      caption: 'One tonne of each grade',
      head: ['Grade', 'Copper', 'Impurity', 'Cost (₹ thousand)'],
      rows: [['P', '50%', '10%', '45'], ['Q', '20%', '4%', '30'], ['Limit for the melt', 'At least 30%', 'At most 8%', '—']],
    },
  },
  {
    type: 'diagram',
    svg: meltPicture([[40, 50], [100, 50], [60, 30]], ['3,300', '6,000', '3,600']),
    alt: 'Graph with tonnes of grade P across and tonnes of grade Q upwards. Line 1, the order, runs from (0, 90) to (90, 0). Line 2, copper, and line 3, impurity, rise from the origin with y = 2x and x = 2y. Line 4, the supply, is level at 50. The shaded region is a triangle with the corners A (40, 50), B (100, 50) and C (60, 30). It does not touch the copper line. The dashed line Z joins plans that cost 3,300 thousand rupees. It touches the region only at A.',
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'example',
    title: 'Worked example: six roads, two unknowns',
    md: [
      'Depot P has 40 loads and depot Q has 30. Buyers A, B and C want 20, 25 and 25. All 70 loads are sent. That makes six unknown loads. But each total is fixed, and every equation takes one unknown out.',
      '',
      'Let P send x loads to A and y to B. Then:',
      '- P sends 40 − x − y to C.',
      '- Q sends 20 − x to A, 25 − y to B, and 25 − (40 − x − y) = x + y − 15 to C.',
      '',
      '**No load may be below nil.** This gives the limits: x + y ≤ 40, x ≤ 20, y ≤ 25 and x + y ≥ 15.',
      '',
      '**Freight.** One more load from P to A costs 5. It saves 6 on P to C and 4 on Q to A, and it adds 3 on Q to C: 5 − 6 − 4 + 3 = −2. In the same way y gets 3 − 6 − 6 + 3 = −6. With x = y = 0 the freight is 6 × 40 + 4 × 20 + 6 × 25 + 3 × (−15) = 425. So **Z = 425 − 2x − 6y**, in hundreds of rupees.',
      '',
      'The best corner is x = 15, y = 25, with Z = 245. P serves A with 15 loads and B with 25. Q serves A with 5 and C with 25.',
    ].join('\n'),
    table: {
      caption: 'Freight per load (₹ hundred)',
      head: ['From', 'Buyer A', 'Buyer B', 'Buyer C', 'Loads there'],
      rows: [['Depot P', '5', '3', '6', '40'], ['Depot Q', '4', '6', '3', '30'], ['Loads wanted', '20', '25', '25', '70']],
    },
  },
  {
    type: 'text',
    md: [
      '**Several months**',
      'Stock joins one month to the next: **stock at the start + all made so far − all sold so far = stock at the end**, and this may not fall below nil.',
      'Say a firm sells 200 cots in month 1 and 340 in month 2 and can make 300 a month. It makes x in month 1. Then month 2 makes 540 − x, and this is 300 at most. So x runs from 240 to 300, although month 1 sells only 200. If a stored cot costs ₹ 4 and making costs the same in both months, x = 240 is best.',
      'Money works in the same way. Cash that is not spent in one quarter can be carried into the next, so the second limit adds up both quarters.',
      '',
      '**Equations.** If Tamra Foundry must deliver **exactly** 90 tonnes, x + y = 90. The region shrinks to the stretch of this line from (40, 50) to (60, 30). Only its two ends need a test.',
      '',
      '**Ties (multiple optimum).** If both grades cost ₹ 30 thousand, all plans on that stretch cost the same. The iso-cost line then runs along the edge. To test for a tie between two corners, set their Z equal. With costs p and q: 40p + 50q = 60p + 30q gives p = q.',
      '',
      '**No plan (infeasible).** Say the melt may have only 5% impurity: 5x ≤ y. With y ≤ 50, x is 10 at most, and 60 tonnes are the most that can be melted. The order asks for 90. Do not stop at “no plan”. Say **what would open the region**: 75 tonnes of Q, a smaller order, or a softer limit.',
      '',
      '**No end (unbounded).** An open region alone does no harm. Ask whether Z gets better in an open direction. If a cost would fall or a profit rise without end, a limit is missing.',
    ].join('\n'),
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'text',
    md: [
      '**From the answer to advice**',
      '- **Name the limits that bind.** Only these hold the firm back. In the melt they are the order and the supply of Q.',
      '- **Price the promises.** Solve once with a promise and once without. The gap is what the promise costs. The managers can then judge whether it is worth that.',
      '- **Whole units.** Rounding down keeps “at most” limits but may waste hours. Rounding up may break them. Test the whole plans around the corner.',
      '- **Use ties.** Plans with the same Z can be chosen by noise, risk, or the wish of a buyer.',
      '- **Say what is not in the model**: doubtful figures, goodwill, quality.',
      '',
      '**Where firms use it.** Product mix, blending and diets, production over several months, transport, staff rosters, media selection, portfolio selection, farm planning, cutting of sheets, make or buy. A graph serves two free choices. For more, use the simplex method.',
    ].join('\n'),
  },
  {
    type: 'why',
    md: [
      '**Why do limits on shares pass through the origin?**',
      'If a melt of 3 and 5 tonnes keeps the limit, so does one of 30 and 50. A share says nothing about the size. So the line must hold for a melt of any size, down to nothing at all.',
      'An order, a supply or a number of hours does speak of size. Such a line stays away from the origin.',
    ].join('\n'),
  },
];

// ---------------------------------------------------------------- cards

const card = cardMaker(T);
const cards = [
  card('c1', 'Four assumptions of linear programming', 'Proportionality, additivity, divisibility and certainty.', 'A price that falls with the quantity breaks proportionality.', 'Naming them without testing the case.'),
  card('c1', 'Two aims in a linear programme', 'It takes one objective. Write the other aim as a limit, or use goal programming.', 'Highest contribution, with at most 40 hours of overtime.', 'Adding rupees and hours into one Z.'),
  card('c1', 'Adding up (additivity)', 'What the products use and earn together is the sum of what each uses and earns alone.', 'Fails if a new brand takes buyers from the old one.', 'Mixing it up with proportionality, which is about one product.'),
  card('c2', '“At least 30% of the blend” as a line', 'Content of all kinds ≥ 30% of (x + y). Then bring x and y together.', '50x + 20y ≥ 30(x + y) becomes 2x ≥ y.', 'Writing 30 on the right side without x + y.'),
  card('c2', 'Short way for a limit on a share', 'Take the distance of each grade from the limit. It stands before its own variable.', '10% and 4% against 8%: 2x ≤ 4y.', 'Putting the distances on the wrong sides.'),
  card('c2', '“At least 2 of x for every 3 of y”', '3x ≥ 2y. The figures change places.', 'x = 2 and y = 3 give 6 on both sides.', 'Writing 2x ≥ 3y.'),
  card('c2', 'Lines that pass through the origin', 'Limits on shares and ratios. They hold for a plan of any size.', 'x ≤ 2y.', 'Drawing them from axis to axis.'),
  card('c3', 'What an equation does to a problem', 'It takes one unknown out. The rule that this unknown is nil or more becomes a new limit.', 'x + y = 90: y = 90 − x, so x ≤ 90.', 'Forgetting the new limit.'),
  card('c3', 'Two depots, three buyers, all stock sent: how many free choices?', 'Two. Six roads less four independent equations.', 'x and y fix 40 − x − y, 20 − x, 25 − y and x + y − 15.', 'Counting five equations. One follows from the others.'),
  card('c3', 'Stock equation', 'Stock at the start + all made so far − all sold so far = stock at the end. It is nil or more.', '20 + x + y − 300 ≥ 0.', 'Planning each month alone.'),
  card('c3', 'Cash over two quarters', 'Cash that is left in the first can be spent in the second, so the second limit adds up both.', '₹ 10 lakh and ₹ 6 lakh: at most ₹ 16 lakh by the end of the second quarter.', 'Limiting the second quarter to ₹ 6 lakh.'),
  card('c4', 'What a floor does to the region', 'It cuts the origin away. The region lies on the far side of the line.', 'x + y ≥ 90.', 'Shading towards the origin.'),
  card('c4', 'Region under an equation', 'A stretch of its own line. Only its two ends need a test.', 'From (40, 50) to (60, 30).', 'Shading an area.'),
  card('c4', 'Basic solution', 'With m equations in n unknowns, n − m unknowns are nil and the rest are solved. If feasible, it is a corner.', 'x = 40, y = 50, with order and supply just met.', 'Calling every feasible plan a basic one.'),
  card('c5', 'When do two corners tie?', 'When Z is equal at both. Then all plans on the edge between them are as good.', '40p + 50q = 60p + 30q, so p = q.', 'Thinking that only the two corners tie.'),
  card('c5', 'Iso-profit and iso-cost lines', 'Lines that join plans with the same Z. All have the same slope.', '45x + 30y = 3,300.', 'Drawing a new slope for a new total.'),
  card('c6', 'No feasible plan: what to report', 'Which limits clash, and what would open the region.', '75 tonnes of Q would do.', 'Stopping at “no solution”.'),
  card('c6', 'From when on is a limit idle?', 'From the most that any corner of the other limits would use.', 'Corners need 130 and 210 hours: idle from 210 on.', 'Using the hours of the best plan only.'),
  card('c6', 'Open region: is there a best plan?', 'Yes, if Z gets no better in any open direction.', 'A lowest cost with needs only.', 'Calling every open region unbounded.'),
  card('c7', 'Cost of a promise', 'The gap between the best Z without the promise and the best Z with it.', '₹ 700 without it and ₹ 660 with it: the promise costs ₹ 40.', 'Taking the contribution of the promised goods for the cost.'),
  card('c7', 'Best plan in whole units', 'Test the whole plans around the best corner in all limits. Rounding down is safe under ceilings, but not always best.', '(6.4, 3.8): test (6, 3), (6, 4), (7, 3), (5, 4) and so on.', 'Rounding up without a test.'),
];

// ---------------------------------------------------------------- hand-written questions

const written: WrittenQuestion[] = [
  {
    conceptId: 'c2',
    difficulty: 'complex',
    text: 'A society puts x lakh rupees in deposits, y in bonds and z in shares. “Shares may take at most a quarter of all the money.” Which line says this?',
    hints: ['All the money is x + y + z.'],
    working: 'z ≤ (x + y + z)/4. Multiply by 4: 4z ≤ x + y + z, so 3z ≤ x + y.',
    explanation: '3z ≤ x + y. If shares take one part, the other two together must take at least three parts.',
    choices: [
      ['4z ≤ x + y', 'Compared the shares with the rest and not with the total.', 'This would hold the shares to a fifth of all the money.', 'key'],
      '3z ≤ x + y',
      ['z ≤ 25', 'Took a share for an amount.', 'A quarter of 200 lakh is 50 lakh.'],
      ['z ≤ x/4 + y/4 + 1/4', 'Put 1 in the place of z when taking the quarter.', 'The money in shares is part of the total and must appear as z/4.'],
    ],
  },
  {
    conceptId: 'c3',
    difficulty: 'complex',
    text: 'A builder has ₹ 50 lakh for the first quarter and gets another ₹ 30 lakh for the second. A flat needs ₹ 5 lakh in the first quarter and ₹ 4 lakh in the second. A shop needs ₹ 2 lakh and ₹ 6 lakh. Cash that is left can be carried over. Which limit holds for the second quarter?',
    conventions: ['x is the number of flats and y the number of shops. Amounts are in lakhs of rupees.'],
    hints: ['How much cash is left after the first quarter?'],
    working: 'Left after the first quarter: 50 − 5x − 2y. So 4x + 6y ≤ 30 + 50 − 5x − 2y, which gives 9x + 8y ≤ 80.',
    explanation: '9x + 8y ≤ 80. By the end of the second quarter, all spending so far must be covered by all cash so far.',
    choices: [
      ['4x + 6y ≤ 30', 'Planned the second quarter alone.', 'Cash that is left from the first quarter may be spent as well.', 'key'],
      ['4x + 6y ≤ 80', 'Carried over all the cash of the first quarter.', 'Only what is left after 5x + 2y can be carried over.'],
      '9x + 8y ≤ 80',
      ['9x + 8y ≤ 30', 'Added the spending but not the cash.', 'The ₹ 50 lakh of the first quarter count too.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'medium',
    text: 'A diet plan has the best corners (6, 9) and (12, 5), written (cups of dal, cups of rice). Both cost ₹ 210. The cook would like 9 cups of dal. How much rice goes with it, and what does the meal cost?',
    hints: ['9 lies halfway between 6 and 12.'],
    working: 'Halfway along the edge, rice is (9 + 5) ÷ 2 = 7 cups. The cost is the same all along the edge.',
    explanation: '7 cups of rice, at ₹ 210. All plans on the edge between two best corners are equally good.',
    choices: [
      ['7 cups, at a higher cost, as it is no corner', 'Thought that only corners can be best.', 'If two corners tie, so does every plan between them.', 'key'],
      ['9 cups, at ₹ 210', 'Kept the rice of the first corner.', 'With 9 cups of dal, less rice is needed than with 6.'],
      ['14 cups, at ₹ 420', 'Added the two corners.', 'The plan lies between the corners, not beyond them.'],
      '7 cups, at ₹ 210',
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'complex',
    text: 'A weaver has x + y ≤ 60 (looms), 3x + 2y ≤ 150 (yarn) and x ≤ 70 (buyers). The best plan is x = 30, y = 30. The yarn dealer then offers twice the yarn. Which limit starts to matter that did not matter before?',
    conventions: ['x and y are nil or more, and x earns more than y.'],
    hints: ['With 300 of yarn, which limits still cut the region?'],
    working: '3x + 2y ≤ 300: at (60, 0) only 180 are used, so the yarn is idle. x + y ≤ 60 holds x to 60, so x ≤ 70 stays idle as well.',
    explanation: 'None. The yarn itself becomes idle, and the looms alone hold the plan back. The limit of 70 buyers would matter only with more than 70 looms.',
    choices: [
      'None: only the looms hold the plan back then',
      ['The buyers, as x can now rise to 70', 'Forgot the looms.', 'x + y ≤ 60 stops x at 60.', 'key'],
      ['The yarn, as twice as much is there', 'Took a larger supply for a tighter limit.', 'With 300 of yarn, no plan under the looms can use it up.'],
      ['The looms, as they were idle before', 'Misread the best plan.', '30 + 30 = 60, so the looms were in full use before.'],
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'complex',
    text: 'A maker of coaches has 2x + 5y ≤ 24 (weeks of painting) and earns ₹ 4 lakh on a bus (x) and ₹ 9 lakh on a coach (y). At most 3 buses can be sold. The graph gives x = 3, y = 3.6. What is the best plan in whole vehicles?',
    conventions: ['No other limit applies.'],
    hints: ['For x = 3, 2, 1 and 0, find the highest whole y.'],
    working: 'x = 3: y ≤ 3.6, so 3, and Z = 39. x = 2: y ≤ 4, so 4, and Z = 44. x = 1: y = 4, Z = 40. x = 0: y = 4, Z = 36.',
    explanation: '2 buses and 4 coaches earn ₹ 44 lakh and use all 24 weeks. Rounding down gives 3 and 3, which leaves 3 weeks idle and earns ₹ 39 lakh.',
    choices: [
      ['3 buses and 3 coaches, at ₹ 39 lakh', 'Rounded down and stopped.', 'The plan leaves 3 weeks idle. A neighbouring plan uses them.', 'key'],
      ['3 buses and 4 coaches, at ₹ 48 lakh', 'Rounded to the nearest whole number.', 'This plan needs 26 weeks, and there are 24.'],
      '2 buses and 4 coaches, at ₹ 44 lakh',
      ['0 buses and 4 coaches, at ₹ 36 lakh', 'Made only the dearer vehicle.', '4 coaches take 20 weeks. The other 4 weeks serve for 2 buses.'],
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

// ---------------------------------------------------------------- ladder

const ladder = [
  lessonLevel(T, 1, 'Lesson: blends, depots and months'),
  cardsLevel(T, 2, 'Cards: limits, equations and special cases'),
  questionLevel(T, 3, 'recognition', 'What the model takes for granted', 10, 0.8, {
    templateIds: ['N01.assumption-that-fails', 'N01.true-about-models', 'N01.what-the-unknowns-stand-for', 'N01.tf-models'],
  }),
  questionLevel(T, 4, 'practice', 'Shares, ratios and equations', 10, 0.7, {
    templateIds: ['N01.ratio-as-a-limit', 'N01.blend-share-as-a-limit', 'N01.load-on-the-last-road', 'N01.stock-at-the-end', 'N01.most-of-the-cheap-grade'],
    handwrittenIds: hwIds(T, 1),
  }),
  questionLevel(T, 5, 'guided', 'Regions with floors and equations', 8, 0.7, {
    templateIds: ['N01.most-of-x-in-a-fixed-order', 'N01.true-about-regions', 'N01.contributions-that-tie', 'N01.best-plan-with-a-promise'],
    handwrittenIds: hwIds(T, 3),
  }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Idle limits, clashes and open regions', 10, 0.7, {
    templateIds: ['N01.hours-from-which-a-limit-idles', 'N01.best-plan-in-an-open-region', 'N01.three-statements-on-special-cases', 'N01.tf-special-cases', 'N01.what-a-promise-costs'],
    handwrittenIds: hwIds(T, 4),
  }),
  questionLevel(T, 7, 'complex', 'Months, freight and fixed batches', 10, 0.7, {
    templateIds: ['N01.two-month-plan', 'N01.freight-in-two-unknowns', 'N01.cheapest-fixed-batch', 'N01.hours-short-for-the-promises', 'N01.best-plan-in-whole-units', 'N01.advice-from-a-result'],
    handwrittenIds: hwIds(T, 2, 5),
  }),
  questionLevel(T, 8, 'complex', 'Harder questions of all kinds', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'] }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 240 }),
];

const glossary = [
  { term: 'Linear programming', definition: 'A method that finds the best use of scarce means when the objective and all limits are straight lines.' },
  { term: 'Constrained optimisation', definition: 'The search for the highest or lowest value of an objective under limits.' },
  { term: 'Mathematical model', definition: 'A picture of a real problem in symbols, with only the details that matter for the decision.' },
  { term: 'Proportionality', definition: 'The assumption that use and worth grow in step with the quantity of a product.' },
  { term: 'Additivity', definition: 'The assumption that the total is the sum of what each product uses or earns alone.' },
  { term: 'Divisibility', definition: 'The assumption that a plan may hold fractions of a unit.' },
  { term: 'Deterministic model', definition: 'A model in which all figures are known for certain.' },
  { term: 'Integer programming', definition: 'A programme in which some or all variables must be whole numbers.' },
  { term: 'Goal programming', definition: 'A method that weighs several aims by how far each is missed.' },
  { term: 'Basic feasible solution', definition: 'A corner of the region: enough variables are nil to fix all others, and all limits are kept.' },
  { term: 'Degenerate solution', definition: 'A basic solution in which a basic variable is nil as well.' },
  { term: 'Convex region', definition: 'A region that holds the whole line between any two of its points.' },
  { term: 'Corner point method', definition: 'Working out the objective at each corner of the region and taking the best.' },
  { term: 'Iso-cost line', definition: 'A line that joins plans of the same cost. For profit it is called an iso-profit line.' },
  { term: 'Multiple optimum', definition: 'Several plans with the same best value of the objective. They lie on one edge of the region.' },
  { term: 'Infeasible problem', definition: 'A problem whose limits exclude each other, so that no plan keeps them all.' },
  { term: 'Unbounded solution', definition: 'An objective that can be made better without end. A limit is missing from the model.' },
  { term: 'Redundant constraint', definition: 'A limit that can be left out without a change of the feasible region.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P16',
    unitId: 'P16-M6',
    unitTitle: 'Linear programming',
    title: 'Linear programming: models and the graph',
    summary:
      'Models with shares, ratios, fixed totals and several months; equations that take a variable out; regions with floors; plans that tie, limits that idle or clash, open regions; and how a result becomes advice.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
