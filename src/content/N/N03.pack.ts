/**
 * N03 Duality and sensitivity: the topic pack. Paper 9 writes the dual of a maximum with ceilings and reads the worth of
 * one hour; here the dual takes limits of all kinds, one plan is found from the other, and every figure of a last table
 * gets the range in which it holds. One small weaver carries the whole lesson.
 */
import { solveModel, type Model } from '@/engine/operations/programme';
import { stageTable } from '@/generators/N/N02.shared';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import { table } from '../rich';
import type { Concept, LessonBlock, Question } from '../types';

const T = 'N03';

const concepts: Concept[] = [
  { id: 'c1', title: 'The dual of a mixed problem', oneLiner: 'An equation gives a free price, a free variable gives an equation.', links: ['c2', 'c7'] },
  { id: 'c2', title: 'One plan from the other', oneLiner: 'What is left over has the price nil. What is made earns its worth.', links: ['c1', 'c3'] },
  { id: 'c3', title: 'Shadow prices and their signs', oneLiner: 'More of a resource never hurts, more of a promise never helps.', links: ['c2', 'c4'] },
  { id: 'c4', title: 'The range of a right side', oneLiner: 'A price holds until the first quantity falls to nil.', links: ['c3', 'c6'] },
  { id: 'c5', title: 'The range of a contribution', oneLiner: 'The plan holds until a figure of Cj − Zj reaches nil.', links: ['c4', 'c6'] },
  { id: 'c6', title: 'Extra hours, new products, buying in', oneLiner: 'Value the means at their shadow prices, and stay inside the range.', links: ['c3', 'c5'] },
  { id: 'c7', title: 'Bounds, equal values, no plan', oneLiner: 'Any plan is a floor, any allowed prices are a ceiling. At the best they meet.', links: ['c1', 'c2'] },
];

// ---------------------------------------------------------------- worked figures

/** Karnika Looms: shawls (x₁) and blankets (x₂); loom hours, dye hours, and a promise of blankets. */
export const LOOMS: Model = {
  aim: 'max',
  worth: [40, 50],
  needs: [{ takes: [1, 2], sense: '<=', rhs: 80 }, { takes: [1, 1], sense: '<=', rhs: 50 }, { takes: [0, 1], sense: '>=', rhs: 10 }],
};
export const LOOMS_SOLVED = solveModel(LOOMS);
/** Sonarupa Mills: 100 kg from three flours with at least 220 units of protein; the price of the equation is below nil. */
export const MILL: Model = { aim: 'min', worth: [10, 4, 6], needs: [{ takes: [1, 1, 1], sense: '=', rhs: 100 }, { takes: [3, 1, 2], sense: '>=', rhs: 220 }] };

const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c1',
    difficulty: 'medium',
    text: 'In a maximum, limit 1 is a ceiling (≤), limit 2 an equation, and x₂ may have either sign. Which parts of the dual are free or equal?',
    hints: ['An open sign on one side goes with an equation on the other.'],
    working: 'Limit 2 is an equation: y₂ is free. x₂ has no sign: its line is an equation.',
    explanation: 'y₂ may have either sign, and the line of x₂ is an equation. y₁ is nil or more, and the lines of the other variables read ≥.',
    choices: [
      ['y₁ is free, and the line of x₂ is an equation', 'Gave the open sign to the ceiling.', 'The ceiling has a price of nil or more. The equation has the free price.', 'key'],
      'y₂ is free, and the line of x₂ is an equation',
      ['y₂ is free, and the line of x₂ reads ≥', 'Treated x₂ like a variable of nil or more.', 'Without a sign for x₂, its line has no room to either side.'],
      ['y₂ is nil, and the line of x₂ is an equation', 'Took a free price for a price of nil.', 'Free means that it may be above or below nil.'],
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'medium',
    text: 'Karnika Looms has 50 dye hours. In the last table, the column of s₂ has 2 for x₁ (20 shawls), −1 for x₂ (30 blankets) and −1 for s₃ (20). How many more dye hours keep the price of ₹ 30?',
    hints: ['With d hours more, x₂ = 30 − d and s₃ = 20 − d.'],
    working: 'x₂ reaches nil at d = 30, s₃ at d = 20. The first one counts: 20.',
    explanation: '20 hours. At 70 dye hours the plan makes just the 10 blankets that were promised. After that, another basis is needed.',
    choices: [
      ['30 hours, until x₂ reaches nil', 'Looked at the products only.', 's₃ falls to nil before, after 20 hours. The promise then binds.', 'key'],
      ['10 hours, until x₁ reaches nil', 'Used the row that ends the fall of the hours.', 'x₁ rises by 2 for each further hour. It ends the range downwards.'],
      '20 hours, until s₃ reaches nil',
      ['Any number, as more hours never hurt', 'Mixed up the sign of the price with its range.', 'Z will not fall, but the price of ₹ 30 ends.'],
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**What a last table knows beyond the plan**',
      'The best plan is only half of the answer. A firm also asks: What is a further hour worth, and for how many hours? What if a price moves? Should we take on a new product? The last table answers all of this without a new solution. The study of these questions is called **sensitivity analysis** or **post-optimality analysis**.',
      '',
      'The key is the **dual**, the second problem that stands behind each linear programme. You know its simple form from “The simplex method and the dual”: a maximum with ceilings becomes a minimum of prices. Here the limits are mixed.',
      '',
      '**Three steps to the dual**',
      '- Bring all limits to **≤ in a maximum**, or to **≥ in a minimum**. Multiply a line with the other sign by −1. Leave equations as they are.',
      '- Give each limit a price. Right sides go into the new objective, and the aim turns round.',
      '- Read down the column of each variable. This gives its line in the dual.',
    ].join('\n'),
  },
  {
    type: 'example',
    title: 'Who belongs to whom',
    md: [
      'The table shows the partners. Read it from left to right for a maximum, and from right to left for a minimum.',
      '',
      '**Example.** Sonarupa Mills mixes exactly 100 kg from three flours that cost ₹ 10, ₹ 4 and ₹ 6 a kg. A kg holds 3, 1 and 2 units of protein, and 220 units are needed:',
      'Minimise Z = 10x₁ + 4x₂ + 6x₃, with x₁ + x₂ + x₃ = 100 and 3x₁ + x₂ + 2x₃ ≥ 220.',
      '',
      'Its dual: **Maximise W = 100y₁ + 220y₂**, with y₁ + 3y₂ ≤ 10, y₁ + y₂ ≤ 4, y₁ + 2y₂ ≤ 6, y₂ ≥ 0 and **y₁ free**.',
      '',
      'The best mix is 20 kg of the first and 80 kg of the third flour, for ₹ 680. Both are used, so their lines hold as equations: y₁ + 3y₂ = 10 and y₁ + 2y₂ = 6. So **y₂ = 4 and y₁ = −2**. The second line holds as well: −2 + 4 = 2, not above 4. And W = −200 + 880 = 680, the same as Z. This proves that both plans are the best.',
      '',
      'The price −2 is no slip. One more kg in the batch, with the same 220 units of protein, lets the mill use more of the cheaper flour. The cost falls by ₹ 2.',
    ].join('\n'),
    table: table(['Maximum', 'Minimum'], [
      ['Limit ≤', 'Price ≥ 0'],
      ['Limit ≥', 'Price ≤ 0'],
      ['Limit =', 'Price free'],
      ['Variable ≥ 0', 'Line ≥'],
      ['Variable free', 'Line ='],
      ['Right sides', 'Objective'],
      ['Contributions', 'Right sides'],
    ], 'Partners in a problem and its dual'),
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'example',
    title: 'Worked example: prices and ranges',
    md: [
      'Karnika Looms makes shawls (x₁, ₹ 40) and blankets (x₂, ₹ 50). A shawl takes 1 loom hour and 1 dye hour, a blanket 2 and 1. There are 80 loom hours and 50 dye hours. A shop was promised at least 10 blankets.',
      '',
      '**Prices.** The figures under the slacks, with the sign turned: a loom hour is worth **₹ 10**, a dye hour **₹ 30**. The promise has the price nil, as 20 blankets more than promised are made. Test: 80 × 10 + 50 × 30 − 10 × 0 = 2,300 = Z.',
      '',
      '**Range of the loom hours.** Let them change by d. Each quantity moves by d × its figure under s₁: x₁ = 20 − d, x₂ = 30 + d, s₃ = 20 + d. None may fall below nil, so d lies between −20 and 20. The price of ₹ 10 holds **from 60 to 100 loom hours**.',
      '',
      '**Range of a contribution.** Let the ₹ 40 of a shawl change by d. Each figure of the last row outside the basis falls by d × its figure in the row of x₁: −10 + d under s₁, and −30 − 2d under s₂. None may rise above nil, so d lies between −15 and 10. The plan holds **from ₹ 25 to ₹ 50**. Inside this range the numbers stay, and Z moves by ₹ 20 for each rupee, as 20 shawls are made.',
      '',
      '**At the ends of a range.** At 100 loom hours no shawl is left, and at 60 the promise of 10 blankets is just met. From there, the ₹ 10 holds only for a step back into the range. A step beyond has another price. At ₹ 25 or ₹ 50 for a shawl, two plans are equally good.',
    ].join('\n'),
    table: stageTable(LOOMS_SOLVED.last, { caption: 'Last table of Karnika Looms' }),
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'text',
    md: [
      '**What the firm can decide with it**',
      '- **A further hour.** 30 more loom hours do not add 30 × ₹ 10. The price holds for 20 hours. Then no shawls are left, the dye room holds the plan back, and a loom hour is worth nothing. The rise is 20 × 10 = **₹ 200**.',
      '- **Overtime pay.** If the usual wage is already taken off in the contributions, the shadow price is the highest **extra** pay. If not, it is the highest pay in all.',
      '- **A new product.** A stole takes 1 loom hour and 2 dye hours, worth 10 + 2 × 30 = ₹ 70 in the present plan. With a contribution of ₹ 78 it raises Z by ₹ 8 each. With ₹ 65 it stays out. This worth is also called the **opportunity cost** of the stole.',
      '- **Make or buy.** Add the worth of the scarce hours to the variable cost of making. Buy if the outside price is lower.',
      '- **Two changes at once.** Work out all quantities with both changes. The single ranges are not enough.',
      '- **A new rule.** If a new limit appears, test the old plan in it. If the plan keeps it, nothing changes. If not, solve again.',
      '',
      '**The signs of a shadow price (accounting price)**',
      '- In a maximum, one more unit of a ceiling raises Z or leaves it. One more unit of a promise lowers Z or leaves it.',
      '- In a minimum, one more unit of a need raises the cost or leaves it.',
      '- A limit with something left over has the price nil.',
      '',
      '**When one problem has no best plan**',
      '- If one of the two has **no end**, the other has **no plan**.',
      '- If one has **no plan**, the other has no end, or no plan either.',
    ].join('\n'),
  },
  {
    type: 'why',
    md: [
      '**Why do the two values meet?**',
      'Take any prices that keep the lines of the dual. No product then earns more than its resources are worth. So no plan can earn more than all resources are worth: **every plan of the maximum is at or below every plan of the minimum**. This is **weak duality**.',
      'At the last table the prices keep all lines, as no figure of Cj − Zj is positive. And what is made earns its worth exactly, while what is left over has the price nil. So nothing gets lost between the two sums, and they are equal. If you find a plan and allowed prices with the same value, you have proved both without any table.',
    ].join('\n'),
  },
];

// ---------------------------------------------------------------- cards

const card = cardMaker(T);
const cards = [
  card('c1', 'Partner of an equation in the dual', 'A price that may have either sign.', 'x₁ + x₂ + x₃ = 100 gives a free y₁, here −2.', 'Writing y₁ ≥ 0 by habit.'),
  card('c1', 'Partner of a variable that may have either sign', 'A line of the dual that is an equation.', 'x₂ free, column 2 and 3, contribution 12: 2y₁ + 3y₂ = 12.', 'Leaving the line out.'),
  card('c1', 'First step before the dual of a mixed maximum', 'Bring all limits to ≤. A promise is multiplied by −1.', 'x₂ ≥ 10 becomes −x₂ ≤ −10, and −10y₃ enters W.', 'Turning an equation as well. It stays as it is.'),
  card('c1', 'Dual of the dual', 'The first problem again.', 'Minimum of prices → maximum of contribution.', 'Expecting a third problem.'),
  card('c2', 'Complementary slackness', 'A limit with something left over has the price nil. A product that is made has a line of the dual without any gap.', '20 blankets above the promise: y₃ = 0.', 'Using it before the plan is known to be the best.'),
  card('c2', 'Prices from the plan, without a table', 'Set the price nil where something is left. Write an equation for each product made. Solve.', 'y₁ + y₂ = 40, 2y₁ + y₂ = 50: 10 and 30.', 'Writing equations for products that are not made.'),
  card('c2', 'Units of the products in the last table of the dual', 'In its row Cj − Zj, under the surplus of each product.', 'Under t₁ stands 20: 20 shawls.', 'Reading the quantities, which are prices.'),
  card('c3', 'Shadow price of a ceiling in a maximum', 'Cj − Zj of its slack with the sign turned. It is nil or more.', '−10 under s₁: an hour adds ₹ 10.', 'Calling it a loss.'),
  card('c3', 'Shadow price of a promise in a maximum', 'Cj − Zj of its surplus, as it stands. It is nil or less.', '−8: one more unit promised lowers Z by ₹ 8.', 'Turning the sign as for a ceiling.'),
  card('c3', 'Shadow price of a need in a minimum', 'Cj − Zj of its surplus: what one more unit adds to the cost.', '4 under s₂: ₹ 4 for a unit of protein.', 'Taking it for the market price of protein.'),
  card('c4', 'Range of a right side', 'Let it change by d. Quantity + d × figure under its slack must stay nil or more, in every row.', '20 − d, 30 + d, 20 + d: d from −20 to 20.', 'Forgetting the rows of slacks and surpluses.'),
  card('c4', 'What changes inside the range of a right side?', 'The quantities and Z. The basis and the prices stay.', '10 more loom hours: 10 shawls, 40 blankets, Z + ₹ 100.', 'Thinking that the plan stays the same.'),
  card('c4', 'Gain from hours beyond the range', 'Price × hours up to the end, then the next price for the rest.', '30 loom hours: 20 × 10 + 10 × 0 = 200.', 'Using the first price for all hours.'),
  card('c5', 'Range of the contribution of a product that is made', 'Let it change by d. Each Cj − Zj outside the basis, less d × its figure in the row of the product, must stay nil or below.', '−10 + d and −30 − 2d: d from −15 to 10.', 'Using the column instead of the row.'),
  card('c5', 'Range of the contribution of a product left out', 'It may fall without end. It may rise by the size of its Cj − Zj.', 'Cj 31, Cj − Zj −25: up to ₹ 56.', 'Looking for a lower end.'),
  card('c5', 'What changes inside the range of a contribution?', 'Only Z, by the units of this product for each rupee.', '20 shawls, + ₹ 3 each: Z + ₹ 60.', 'Changing the quantities.'),
  card('c6', 'Test of a new product', 'Contribution less the worth of its means at the shadow prices. Above nil: bring it in.', '78 − (10 + 2 × 30) = 8.', 'Comparing with nil only.'),
  card('c6', 'Highest pay for a further hour', 'Shadow price, plus the usual wage if this was taken off in the contributions.', '10 + wage of 60 = ₹ 70.', 'Refusing overtime above the shadow price alone.'),
  card('c6', 'Move hours between two departments?', 'Gain for each hour = difference of the two prices. Test both changes together.', '30 − 10 = ₹ 20 for an hour moved from loom to dye room.', 'Counting the gain without the loss.'),
  card('c7', 'Weak duality', 'Every plan of the maximum is at or below every plan of the minimum.', 'Plan 2,000, prices 2,450: the best lies between.', 'Taking any two such figures for the best.'),
  card('c7', 'How to prove that a plan is the best', 'Find allowed prices with the same value.', 'Z = 2,300 = W.', 'Comparing with a few other plans.'),
  card('c7', 'One problem has no end. What about its dual?', 'It has no plan.', 'A plan of the dual would be a ceiling.', 'Saying that the dual has no end either.'),
];

// ---------------------------------------------------------------- hand-written questions

const written: WrittenQuestion[] = [
  {
    conceptId: 'c2',
    difficulty: 'complex',
    text: 'A maximum has the best plan x₁ = 15, x₂ = 0, x₃ = 10. Both limits are used up. The lines of the dual are 2y₁ + y₂ ≥ 20, y₁ + 3y₂ ≥ 18 and y₁ + 2y₂ ≥ 16. What are the best prices?',
    hints: ['Which products are made? Their lines hold as equations.'],
    working: '2y₁ + y₂ = 20 and y₁ + 2y₂ = 16 give y₁ = 8 and y₂ = 4. Line of x₂: 8 + 12 = 20, not below 18.',
    explanation: 'y₁ = 8 and y₂ = 4. The line of x₂ has a gap of 2, and this is why x₂ is not made.',
    choices: [
      ['y₁ = 42/5 and y₂ = 16/5', 'Used the lines of x₁ and x₂.', 'x₂ is not made, so its line need not be an equation.', 'key'],
      ['y₁ = 12 and y₂ = 2', 'Used the lines of x₂ and x₃.', 'x₂ is not made. With these prices, the line of x₁ would have a gap, although x₁ is made.'],
      'y₁ = 8 and y₂ = 4',
      ['y₁ = 10 and y₂ = 0', 'Gave the whole worth of x₁ to one limit.', 'The line of x₃ would then break: 10 is below 16.'],
    ],
  },
  {
    conceptId: 'c3',
    difficulty: 'medium',
    text: 'The last table of a maximum has −7 under the slack of a grinder and −3 under the surplus of a promise. The firm gets one more grinder hour, and the buyer asks for one more unit. What happens to Z, if the basis stays?',
    hints: ['Which of the two changes ties the firm more?'],
    working: 'One hour more: + 7. One promised unit more: − 3. Together: + 4.',
    explanation: 'Z rises by ₹ 4. The slack works against the hours, the surplus works with the promise.',
    choices: [
      ['Z falls by ₹ 10', 'Read both figures as they stand.', 'The figure under a slack belongs to an hour set aside, so an hour more adds ₹ 7.', 'key'],
      ['Z rises by ₹ 10', 'Turned both signs.', 'A higher promise can never raise Z.'],
      ['Z falls by ₹ 4', 'Turned the sign of the wrong figure.', 'The hour helps, and the promise hurts.'],
      'Z rises by ₹ 4',
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'complex',
    text: 'In a last table, the row of x₂ has 1/2 under s₁ and −1/4 under s₃. The last row has −6 and −5 there. The contribution of x₂ is ₹ 48. Between which figures does the plan stay the best one?',
    hints: ['Under s₁: −6 − d/2. Under s₃: −5 + d/4.'],
    working: '−6 − d/2 ≤ 0 gives d ≥ −12. −5 + d/4 ≤ 0 gives d ≤ 20. So 48 − 12 = 36 and 48 + 20 = 68.',
    explanation: '₹ 36 and ₹ 68. Divide each figure of the last row by the figure in the row of the product.',
    choices: [
      ['₹ 28 and ₹ 60', 'Exchanged the two directions.', 'A figure above nil in the row ends a fall, one below nil ends a rise.', 'key'],
      ['₹ 42 and ₹ 53', 'Added the figures of the last row themselves.', 'They must be divided by 1/2 and by −1/4 first.'],
      '₹ 36 and ₹ 68',
      ['₹ 45 and ₹ 49.25', 'Multiplied in place of dividing.', '−6 − d/2 must reach nil, so d is 6 ÷ 1/2 = 12.'],
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'medium',
    text: 'A least-cost problem has a mix that costs ₹ 640. Allowed prices of its dual give W = ₹ 610. What does the firm know about the lowest cost?',
    hints: ['Which of the two figures can really be paid, and which one is a floor?'],
    working: 'The mix can be bought: the lowest cost is ₹ 640 or less. No mix can cost less than W: ₹ 610 or more.',
    explanation: 'It lies from ₹ 610 to ₹ 640. A better mix can save ₹ 30 at most, so it may not be worth a long search.',
    choices: [
      ['It is ₹ 610, as the dual always gives the true value', 'Took any allowed prices for the best ones.', 'The two values meet only if both are the best.', 'key'],
      ['It is below ₹ 610, as both plans can still be improved', 'Moved the floor downwards.', 'Better prices would raise W, not lower it.'],
      ['Nothing, as the two values are not equal', 'Wanted equal values at once.', 'Bounds are useful before the best plan is found.'],
      'It lies from ₹ 610 to ₹ 640',
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'complex',
    text: 'Karnika Looms has shadow prices of ₹ 10 for a loom hour (from 60 to 100 hours) and ₹ 30 for a dye hour. A lender offers 40 loom hours for ₹ 250 in one lot, all or nothing. There are 80 hours now. What is right?',
    hints: ['How many of the 40 hours carry the price?'],
    working: 'Only 20 hours carry the price: 20 × 10 = ₹ 200. The lot costs ₹ 250.',
    explanation: 'Refuse. The lot adds ₹ 200 and costs ₹ 250, so the firm would lose ₹ 50.',
    choices: [
      ['Accept, as 40 hours are worth ₹ 400', 'Used the price outside its range.', 'Above 100 loom hours, further hours lie idle.', 'key'],
      ['Accept, as an hour then costs ₹ 6.25 and not ₹ 10', 'Compared the price of one hour only.', 'Half of the hours have no worth at all.'],
      'Refuse, as the lot adds only ₹ 200',
      ['Refuse, as loom hours are worth less than dye hours', 'Compared two resources that are not for choice.', 'The question is whether this lot adds more than it costs.'],
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

// ---------------------------------------------------------------- ladder

const ladder = [
  lessonLevel(T, 1, 'Lesson: prices, partners and ranges'),
  cardsLevel(T, 2, 'Cards: signs, rules and tests'),
  questionLevel(T, 3, 'recognition', 'A problem and its dual', 10, 0.8, {
    templateIds: ['N03.true-about-the-dual', 'N03.partners-in-the-dual', 'N03.objective-of-a-mixed-dual', 'N03.tf-dual'],
  }),
  questionLevel(T, 4, 'practice', 'Prices with their signs', 10, 0.7, {
    templateIds: ['N03.one-more-unit-of-a-limit', 'N03.z-from-two-results', 'N03.rise-for-a-product-left-out', 'N03.z-from-the-prices', 'N03.ceiling-from-trial-prices'],
  }),
  questionLevel(T, 5, 'guided', 'Mixed duals and the two plans', 8, 0.7, {
    templateIds: ['N03.signs-of-the-prices', 'N03.limit-for-a-variable', 'N03.product-the-prices-leave-out', 'N03.true-about-a-problem-and-its-dual', 'N03.tf-problem-and-dual'],
    handwrittenIds: hwIds(T, 2, 4),
  }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Ranges and changes', 10, 0.7, {
    templateIds: ['N03.range-of-hours', 'N03.quantity-after-a-change-of-hours', 'N03.cost-of-a-tighter-need', 'N03.z-after-a-changed-contribution', 'N03.three-statements-on-ranges', 'N03.which-reading-answers-it'],
  }),
  questionLevel(T, 7, 'complex', 'Hours, products and prices to decide on', 10, 0.7, {
    templateIds: ['N03.highest-pay-for-an-hour', 'N03.lowest-price-for-a-new-product', 'N03.gain-beyond-the-range', 'N03.gain-from-moving-hours', 'N03.overtime-worth-buying', 'N03.advice-from-prices-and-ranges'],
    handwrittenIds: hwIds(T, 1, 3, 5),
  }),
  questionLevel(T, 8, 'complex', 'Harder questions of all kinds', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'] }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 270 }),
];

const glossary = [
  { term: 'Primal and dual', definition: 'A linear programme and its partner, in which limits become prices and variables become limits.' },
  { term: 'Dual variable', definition: 'The price of a limit: the change of the best Z for one more unit on its right side.' },
  { term: 'Shadow price', definition: 'Another name for the best value of a dual variable. Also called accounting price or imputed value.' },
  { term: 'Unrestricted variable', definition: 'A variable that may lie above or below nil. Its partner in the dual is an equation.' },
  { term: 'Weak duality', definition: 'Every plan of a maximum has a value at or below that of every plan of its dual.' },
  { term: 'Strong duality', definition: 'If a problem has a best plan, its dual has one too, and the two values are equal.' },
  { term: 'Complementary slackness', definition: 'At the best plans, a limit and its price are never both above their edge: what is left over has the price nil.' },
  { term: 'Sensitivity analysis', definition: 'The study of how far the figures of a problem may move before the plan or the prices change.' },
  { term: 'Post-optimality analysis', definition: 'Work with the last table after the best plan is found: changed figures, new products, new limits.' },
  { term: 'Range of feasibility', definition: 'The right sides for which the same basis stays feasible, so that the shadow price holds.' },
  { term: 'Range of optimality', definition: 'The contributions for which the same plan stays the best one.' },
  { term: 'Opportunity cost', definition: 'What the means of a product earn in the best plan. It is Zj in the last table.' },
  { term: 'Reduced cost', definition: 'By how much the contribution of a product left out must rise before it can come in: the size of its Cj − Zj.' },
  { term: 'Binding limit', definition: 'A limit that the best plan uses up exactly. Only such a limit can have a price above or below nil.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P16',
    unitId: 'P16-M6',
    unitTitle: 'Linear programming',
    title: 'Duality and sensitivity',
    summary:
      'The dual of problems with limits of all kinds, one best plan found from the other, shadow prices with their signs, the ranges in which prices and plans hold, and what a further hour, a new product or a price cut is worth.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
