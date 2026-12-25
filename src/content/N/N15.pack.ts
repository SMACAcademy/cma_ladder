/**
 * N15 Optimising within a limit: the topic pack. Two goods whose prices or costs are linked, the second test for two
 * unknowns, two plants, a limit put into the function, the Lagrange method, and what its multiplier is good for.
 */
import { pointOnLimit, quadAt, testFigure, type Quad } from '@/engine/operations/optimum';
import { formatRupees } from '@/engine/math/money';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';
import { ringsPicture } from './N15.drawing';

const T = 'N15';

const concepts: Concept[] = [
  { id: 'c1', title: 'Slopes with two goods', oneLiner: 'Move one number and hold the other still. This gives a partial derivative for each good.', links: ['c2', 'c3'] },
  { id: 'c2', title: 'Two goods that are linked', oneLiner: 'If more of one moves the price or cost of the other, both must be planned together.', links: ['c1', 'c3', 'c5'] },
  { id: 'c3', title: 'The second test for two unknowns', oneLiner: 'D must be above nil. If it is below, the level point is a saddle and not a top.', links: ['c1', 'c2'] },
  { id: 'c4', title: 'One firm with two plants', oneLiner: 'The last tonne must cost the same in both, and bring just as much in the market.', links: ['c2', 'c6'] },
  { id: 'c5', title: 'Putting the limit into the function', oneLiner: 'Solve the limit for one unknown and put it in. One unknown is left.', links: ['c2', 'c6'] },
  { id: 'c6', title: 'The Lagrange method', oneLiner: 'The scarce hour or rupee must bring the same wherever it is used.', links: ['c4', 'c5', 'c7'] },
  { id: 'c7', title: 'What the multiplier tells', oneLiner: 'It is the worth of one more unit of the limit: right for a few, too high for many.', links: ['c6'] },
];

// ---------------------------------------------------------------- worked figures

/** Nisarg Furniture: x sofas and y beds a month, profit in hundreds of rupees. */
export const P: Quad = { x: 80, y: 70, xx: -1, xy: -1, yy: -1, k: 0 };
export const FREE = { x: 30, y: 20 };
export const DAYS = 40;
export const HELD = pointOnLimit(P, { a: 1, b: 1, m: DAYS });
/** The best plan and its profit for each number of days in the paint shop. */
export const withDays = (m: number) => {
  const { x, y, worth } = pointOnLimit(P, { a: 1, b: 1, m });
  return { m, x, y, worth, profit: quadAt(P, { x, y }) };
};
export const ROWS = [40, 41, 44, 50].map(withDays);
/** Another firm, whose level point is a saddle. */
export const SADDLE: Quad = { x: 60, y: 60, xx: -1, xy: -4, yy: -1, k: 0 };

const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });
/** Hundreds of rupees as rupees. */
const rs = (hundreds: number) => formatRupees(Math.round(hundreds * 100));

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c3',
    difficulty: 'medium',
    text: 'Another firm has P = 60x + 60y − x² − 4xy − y². Both slopes are nil at x = 10 and y = 10, where P = 600. What do you tell the owner?',
    hints: ['D = (−2) × (−2) − (−4)². And what does P give for x = 20 and y = 0?'],
    working: 'D = 4 − 16 = −12, below nil: a saddle. P(20, 0) = 1,200 − 400 = 800, more than 600.',
    explanation: 'It is a saddle point. The goods press so hard on each other that the firm does better with only one of them.',
    choices: [
      ['Make 10 of each, as both slopes are nil', 'Stopped after the first test.', 'Nil slopes are true of a saddle as well. 20 of the first good alone bring 800.', 'key'],
      ['Make 10 of each, as x² and y² have minus signs', 'Tested each good alone.', 'The link of −4xy is stronger than the two squares.'],
      'Do not make 10 of each, as this is a saddle point',
      ['Make none, as D is negative', 'Read D as a loss.', 'D is no sum of money. At 10 of each the firm does earn 600, but it can earn more.'],
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'complex',
    text: 'Nisarg Furniture is offered 10 more days in a paint shop at ₹ 900 a day, all 10 or none. Its multiplier is ₹ 1,500. What should it do?',
    hints: ['The table shows the profit for 40 and for 50 days.'],
    working: `Gain: ${rs(1900)} − ${rs(1825)} = ₹ 7,500. Price: 10 × ₹ 900 = ₹ 9,000.`,
    explanation: 'Refuse. The ten days bring ₹ 7,500 and cost ₹ 9,000. The multiplier holds only for the first of them.',
    choices: [
      ['Accept, for a gain of 10 × ₹ 600 = ₹ 6,000', 'Used the multiplier of today for all ten days.', 'It falls by ₹ 150 with each day and reaches nil at 50 days.', 'key'],
      ['Accept, for a gain of ₹ 7,500', 'Forgot to pay for the days.', 'The ten days cost ₹ 9,000.'],
      'Refuse, as the ten days would lose ₹ 1,500',
      ['Refuse, as the multiplier is above the price', 'Turned the comparison round.', 'A multiplier above the price speaks for the first days, and not against them.'],
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**Two goods, two slopes**',
      'A firm makes x sofas and y beds. Its profit P depends on both. To see what one more sofa brings, let x grow a little and **hold y still**. This slope is the **partial derivative** ∂P/∂x. For ∂P/∂y, hold x still.',
      'Take the term −xy. If only x changes, y stands beside it like a fixed number, so the slope is −y. A term with y alone has no slope for x.',
      '',
      '**Linked goods.** The term with xy is the link. It comes from prices or from costs:',
      '- The goods **press on each other**: buyers take either a sofa or a bed. More of one lowers the price of the other.',
      '- The goods **help each other**: razors and blades. More of one lifts the price of the other, or lowers its cost.',
      '',
      '**The top.** At the top of a hill, the ground is level in every direction. So **both** slopes must be nil. This gives two equations.',
      '',
      '**The second test.** Three second derivatives are needed: ∂²P/∂x², ∂²P/∂y² and the mixed one, ∂²P/∂x∂y. Then',
      '**D = ∂²P/∂x² × ∂²P/∂y² − (∂²P/∂x∂y)²**. Its other name is the **Hessian** determinant.',
      '- D above nil and ∂²P/∂x² negative: a **top**. With ∂²P/∂x² positive: a **bottom**.',
      '- D below nil: a **saddle**. Like a mountain pass, it is a top in one direction and a bottom in another.',
      '- D nil: no answer. Look at the values around the point.',
      '**Why D?** Two minus signs only say that profit falls if you move one good at a time. D also covers the way in which **both** change at once.',
    ].join('\n'),
  },
  {
    type: 'example',
    title: 'Worked example: sofas and beds without a limit',
    md: [
      'Nisarg Furniture earns P = 80x + 70y − x² − xy − y² a month, in **hundreds of rupees**.',
      '',
      '**1. Two slopes nil.** ∂P/∂x = 80 − 2x − y = 0 and ∂P/∂y = 70 − x − 2y = 0.',
      '**2. Solve.** From the first, y = 80 − 2x. Put it into the second: 70 − x − 160 + 4x = 0, so x = **30** and y = **20**.',
      `**3. Second test.** D = (−2) × (−2) − (−1)² = **${testFigure(P)}**, above nil, and −2 is negative: a top.`,
      `**4. Profit.** 2,400 + 1,400 − 900 − 600 − 400 = 1,900, or **${rs(quadAt(P, FREE))}**.`,
      '',
      `If each good were planned alone, without the term −xy, the answers would be 40 sofas and 35 beds, with a hoped-for profit of ${rs(1600 + 1225)}. The link takes 40 × 35 = 1,400 of it away. That plan really brings **${rs(quadAt(P, { x: 40, y: 35 }))}**, far less than 30 and 20. Always plan linked goods together.`,
    ].join('\n'),
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'steps',
    title: 'Now a limit: 40 days in the paint shop',
    steps: [
      { title: 'The limit', md: 'Each piece needs one day in the paint shop, and there are only 40 days a month. The best plan needs 30 + 20 = 50. So the limit **binds**, and x + y = 40.' },
      { title: 'Way 1: put the limit in', md: 'y = 40 − x. Then P = 80x + 70(40 − x) − x² − x(40 − x) − (40 − x)² = 1,200 + 50x − x². Its slope 50 − 2x is nil at x = **25**, so y = **15**. The second derivative −2 is negative: a top.' },
      { title: 'Way 2: the Lagrange method', md: 'Write the limit so that it is nil: 40 − x − y = 0. Add it to P with an unknown factor λ (lambda), the **multiplier**: L = P + λ(40 − x − y). As the bracket is nil on the limit, L is the same as P there.' },
      { title: 'The sign of λ in other books', md: 'P − λ(x + y − 40) is the very same function. With P + λ(x + y − 40), the best plan is the same too, but λ comes out as −15 and not as +15. Then the worth of one more day is −λ. Use the form of your question, and say what λ means in it.' },
      { title: 'Three slopes nil', md: '80 − 2x − y = λ, 70 − x − 2y = λ, and 40 − x − y = 0. The first two give 80 − 2x − y = 70 − x − 2y, so x = y + 10. With x + y = 40: x = 25, y = 15, and λ = 80 − 50 − 15 = **15**.' },
      { title: 'What the equations say', md: `One more day brings the same in sofas as in beds: 15, or **${rs(HELD.worth)}**. If it brought more in sofas, you would move a day there. If a sofa took 2 days, its slope would be 2λ: compare what an **hour** or a day brings, never what a unit brings.` },
      { title: 'Proof', md: `The profit is ${rs(quadAt(P, HELD))}. Neighbours on the limit: 26 and 14 give ${rs(quadAt(P, { x: 26, y: 14 }))}, and 24 and 16 the same. Both are lower.` },
    ],
  },
  {
    type: 'diagram',
    svg: ringsPicture(P, FREE, [1880, 1825, 1700], DAYS, HELD),
    alt: 'Sofas run to the right and beds upwards. Rings of equal profit lie around point A at 30 sofas and 20 beds, the best plan without a limit. The limit of 40 days is a falling line. It just touches the middle ring at point B, with 25 sofas and 15 beds. Every other point of the line lies on a ring further out, with less profit.',
  },
  {
    type: 'example',
    title: 'What the multiplier is worth, and for how long',
    md: [
      `The multiplier of ${rs(HELD.worth)} says: one more day in the paint shop lifts the best profit by **about** ${rs(HELD.worth)}. Is that so? Work out the best plan for other numbers of days. Half a sofa in the table is an average over two months.`,
      `- One more day brings ${rs(withDays(41).profit - 1825)}. The multiplier is close.`,
      `- Ten more days bring ${rs(1900 - 1825)}, and not 10 × ${rs(15)} = ${rs(150)}. The multiplier falls all the way.`,
      '- At 50 days it is **nil**. More days would stay unused.',
      '',
      `**A decision.** Days can be rented at ₹ 900 each. Rent as long as the multiplier is above ₹ 900. That is up to **44** days. The four days bring ${rs(withDays(44).profit - 1825)} and cost ₹ 3,600, a gain of **${rs(withDays(44).profit - 1825 - 36)}**.`,
    ].join('\n'),
    table: {
      caption: 'Best plan for each number of days',
      head: ['Days', 'Sofas', 'Beds', 'Profit', 'Multiplier'],
      rows: ROWS.map((r) => [String(r.m), String(r.x), String(r.y), rs(r.profit), rs(r.worth)]),
    },
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'text',
    md: [
      '**The same rule in other places**',
      '- **Two plants, one order:** share the tonnes so that the last tonne costs the same in both. If it cost less in one, you would move a tonne there.',
      '- **Two plants, one market:** marginal revenue of the **whole** quantity = marginal cost of plant 1 = marginal cost of plant 2.',
      '- **One plant, two markets** (price discrimination): marginal revenue of market 1 = marginal revenue of market 2 = marginal cost of the **whole** output. Buyers who react less to the price then pay more.',
      '- **A budget for two media:** the last rupee must bring the same in both. With E = 40√x + 20√y, the sums stand as 4 to 1 and not as 2 to 1, because the slopes hold the roots.',
      '- **Machine hours and handwork for a given output:** the last rupee must bring the same output in both. With Q = k√(xy), the firm spends the same **money** on both, not the same hours.',
      '',
      '**Before you trust the answer**',
      '- Does the limit bind at all? First find the best plan without it. If that plan fits, the multiplier is nil and hours may stay unused.',
      '- Is it a top? Try a neighbour on each side **along the limit**. The formal test is the **bordered Hessian**. If a unit takes a hours of x or b hours of y, it is 2ab × ∂²P/∂x∂y − a² × ∂²P/∂y² − b² × ∂²P/∂x². Above nil: a top on the limit. Below nil: a bottom. For sofas and beds: −2 + 2 + 2 = 2, a top.',
      '- The multiplier is a slope at today’s limit. Use it for small changes. For a large block of hours, work out the best plan again and compare total profits.',
      '- If prices, costs or the mix of goods change, the multiplier changes too.',
      '- With several limits that need not be used up, and with straight-line functions, linear programming does the work. Its shadow price is read in the same way.',
    ].join('\n'),
  },
  {
    type: 'why',
    md: [
      '**Why add something that is nil?**',
      'It looks odd to add λ times nothing to the profit. But off the limit the bracket is not nil. There, λ works like a **price** for each day that is used too many.',
      'With the right price, the firm chooses the plan with 40 days of its own accord. So λ is the highest price that one more day is worth.',
    ].join('\n'),
  },
];

// ---------------------------------------------------------------- cards

const card = cardMaker(T);

const cards = [
  card('c1', 'Partial derivative', 'The slope if one unknown changes and the others are held still.', 'P = 80x − x² − xy → ∂P/∂x = 80 − 2x − y.', 'Letting both unknowns change.'),
  card('c1', 'Slope of a term with xy', 'For x it is y, for y it is x, each with the number in front.', '−3xy: ∂/∂x gives −3y.', 'Dropping the other letter.'),
  card('c2', 'Goods that press on each other', 'More of one lowers the price or raises the cost of the other. The term with xy has a minus.', 'Two kinds of tea.', 'Planning each good alone. This makes too much of both.'),
  card('c2', 'Goods that help each other', 'More of one lifts the price or lowers the cost of the other. The term with xy has a plus.', 'Cameras and lenses.', 'Stopping each good where its own profit ends.'),
  card('c2', 'Best plan for two linked goods', 'Set both partial derivatives to nil and solve the two equations.', '80 − 2x − y = 0, 70 − x − 2y = 0: 30 and 20.', 'Setting only one of the slopes to nil.'),
  card('c3', 'Test figure D for two unknowns (Hessian determinant)', 'D = ∂²P/∂x² × ∂²P/∂y² − (∂²P/∂x∂y)².', '(−2)(−2) − (−1)² = 3.', 'Forgetting to square the mixed one.'),
  card('c3', 'Top of a function of two unknowns', 'Both slopes nil, D above nil, ∂²P/∂x² negative.', 'D = 3 and −2: a top.', 'Looking at the two minus signs only.'),
  card('c3', 'Saddle point', 'A level point with D below nil: up in one direction, down in another.', 'P = 60x + 60y − x² − 4xy − y² at (10, 10).', 'Taking it for the best plan because both slopes are nil.'),
  card('c3', 'D equal to nil', 'The test gives no answer. Work out values around the point.', '(−4)(−9) − 6² = 0.', 'Calling it a bottom.'),
  card('c4', 'One order, two plants', 'Marginal cost must be the same in both plants.', '30 + 2x = 14 + 4y with x + y = 49: 30 and 19.', 'Making the average costs equal.'),
  card('c4', 'Two plants and one market', 'MR of the whole quantity = MC of plant 1 = MC of plant 2.', 'All three ₹ 320.', 'Setting MR for each plant alone.'),
  card('c5', 'Substitution method', 'Solve the limit for one unknown, put it into the function, then use the two tests for one unknown.', 'y = 40 − x → 1,200 + 50x − x².', 'Squaring (40 − x) without the middle term.'),
  card('c5', 'When a limit does not bind', 'The best plan without it already fits. Hours stay unused.', 'Needs 420 of 500 hours.', 'Using up all hours at any price.'),
  card('c6', 'Lagrange function', 'L = objective + λ × (limit − what the plan uses).', 'P + λ(40 − x − y).', 'Leaving the 40 out of the bracket.'),
  card('c6', 'Sign of the multiplier', 'With + λ(limit − use) or − λ(use − limit), λ is the worth of one more unit. With + λ(use − limit), the worth is −λ.', 'P + λ(x + y − 40): λ = −15, same plan.', 'Reading a minus as a loss, or changing the plan.'),
  card('c6', 'Bordered Hessian (second test on a limit)', '2ab × mixed one − a² × ∂²P/∂y² − b² × ∂²P/∂x², with a and b the hours of a unit. Above nil: a top on the limit.', 'a = b = 1: −2 + 2 + 2 = 2, a top.', 'Using the signs of the test without a limit.'),
  card('c6', 'Three equations of the Lagrange method', 'The slopes of L for x, for y and for λ are nil. The last one gives the limit back.', '80 − 2x − y = λ; 70 − x − 2y = λ; x + y = 40.', 'Forgetting the limit itself.'),
  card('c6', 'Equal slopes for each hour', 'Slope for x ÷ hours of x = slope for y ÷ hours of y = λ.', '₹ 180 ÷ 2 = ₹ 90 ÷ 1.', 'Comparing what a unit brings.'),
  card('c6', 'Cheapest mix of two inputs', 'Extra output for the last rupee is the same in both.', 'Q = k√(xy): the same money for both.', 'Buying the same number of hours of both.'),
  card('c7', 'Lagrange multiplier', 'What one more unit of the limit adds to the best result.', '₹ 1,500 for one more day.', 'Taking it for the average profit of a day.'),
  card('c7', 'Multiplier and the price of more hours', 'Buy as long as the multiplier is above the price. It falls with each hour.', '₹ 1,500 falls to ₹ 900 at 44 days.', 'Buying any number at the first multiplier.'),
  card('c7', 'Multiplier of nil', 'The limit does not hold the firm back.', '50 days or more for Nisarg Furniture.', 'Reading it as a plan without profit.'),
];

// ---------------------------------------------------------------- hand-written questions

const written: WrittenQuestion[] = [
  {
    conceptId: 'c1',
    difficulty: 'easy',
    text: 'The cost of a workshop is C = 5,000 + 40x + 60y − 2xy, for x chairs and y stools a day. The workshop makes 6 stools a day. What does one more chair add to cost?',
    hints: ['Hold y at 6. What is ∂C/∂x?'],
    working: '∂C/∂x = 40 − 2y = 40 − 2 × 6 = 28.',
    explanation: '₹ 28. The two products help each other: each stool made lowers the cost of a chair by ₹ 2.',
    choices: [
      ['₹ 40', 'Left the link out.', 'The term −2xy holds x too. With 6 stools it takes ₹ 12 off each chair.', 'key'],
      '₹ 28',
      ['₹ 88', 'Added the slopes for both goods.', 'Only the number of chairs changes. A further stool is not made.'],
      ['₹ 38', 'Took the link without the number of stools.', '−2xy changes by 2 × y for each chair, and y is 6.'],
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'medium',
    text: 'A salt firm has two plants. In plant 1 the last tonne costs ₹ 500, in plant 2 also ₹ 500. The average tonne costs ₹ 300 in plant 1 and ₹ 450 in plant 2. The total to be made is fixed. How should the work be shared?',
    hints: ['What would you save by moving one tonne?'],
    working: 'Moving one tonne saves about ₹ 500 in one plant and costs a little more than ₹ 500 in the other.',
    explanation: 'As it is. The last tonne costs the same in both plants, so no move saves money, although the averages differ.',
    choices: [
      ['Move work to plant 1, as its average is lower', 'Compared averages.', 'A further tonne in plant 1 costs ₹ 500 or more, and not ₹ 300.', 'key'],
      ['Move work until both averages are equal', 'Made the wrong figures equal.', 'This would lift the last tonne of plant 1 far above that of plant 2.'],
      'Leave the shares as they are',
      ['Close plant 2', 'Went from a tonne to the whole plant.', 'Plant 1 would have to make all the tonnes, each for more than ₹ 500.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'complex',
    text: 'At its best plan, a firm uses all its hours. A clock takes 3 hours and a watch 1. One more clock would add ₹ 270 to profit. What would one more watch add?',
    hints: ['What does one hour bring in clocks? At the best plan it must bring the same in watches.'],
    working: '₹ 270 ÷ 3 = ₹ 90 an hour. A watch takes 1 hour: ₹ 90.',
    explanation: '₹ 90. If a watch added more, hours would be moved from clocks to watches, and the plan would not be the best one.',
    choices: [
      ['₹ 270, as slopes are equal at the best plan', 'Made the slopes of the units equal.', 'What is equal is the profit for an hour. A clock takes three times the hours.', 'key'],
      ['₹ 810, three times as much', 'Turned the hours round.', 'The watch takes fewer hours, so it must bring less and not more.'],
      ['Nil, as the plan is the best one', 'Forgot the limit.', 'Slopes are nil only at the best plan without a limit.'],
      '₹ 90, a third as much',
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'medium',
    text: 'P = 100x + 100y − x² − y² is the weekly profit from two goods. Each unit takes one hour, and there are 120 hours. A trainee puts in y = 120 − x and gets 60 of each. What is right?',
    hints: ['Where is the top without a limit?'],
    working: 'Slopes nil: 100 − 2x = 0 and 100 − 2y = 0, so 50 of each, with 100 hours. P(50, 50) = 5,000, P(60, 60) = 4,800.',
    explanation: '50 of each. The limit does not bind, and 20 hours should stay unused.',
    choices: [
      ['60 of each, as all hours are used', 'Took every limit for an equation.', 'The last units take profit away: 4,800 instead of 5,000.', 'key'],
      '50 of each, with 20 hours unused',
      ['100 of one good and 20 of the other', 'Left the middle although both goods are alike.', 'With 100 units, the slope of a good is far below nil.'],
      ['120 of one good', 'Put all hours into one good.', 'Each further unit of a good brings less than the one before.'],
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'complex',
    text: 'With a budget of ₹ 1,00,000 for two media, the multiplier is 1.4: one more rupee brings ₹ 1.40 of contribution, before the rupee is paid. What should the manager do with the budget?',
    hints: ['What is left after the rupee is paid?'],
    working: '₹ 1.40 − ₹ 1 = 40 paise for the next rupee. The multiplier falls as the budget grows.',
    explanation: 'Raise it, until the multiplier has fallen to 1. Then the last rupee just brings itself back.',
    choices: [
      ['Raise it until the multiplier is nil', 'Forgot that each rupee has to be paid.', 'Below 1, a rupee brings back less than it costs.', 'key'],
      ['Raise it without end, as every rupee brings ₹ 1.40', 'Took the multiplier for a fixed figure.', 'It is the slope at ₹ 1,00,000 and falls with each further rupee.'],
      'Raise it until the multiplier has fallen to 1',
      ['Leave it, as the split between the media is the best one', 'Mixed up the split and the size of the budget.', 'The best split of a small budget may still be a small budget.'],
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

// ---------------------------------------------------------------- ladder

const ladder = [
  lessonLevel(T, 1, 'Lesson: sofas, beds and forty days'),
  cardsLevel(T, 2, 'Cards: slopes, saddles and multipliers'),
  questionLevel(T, 3, 'recognition', 'Two slopes and how goods are linked', 10, 0.8, {
    templateIds: ['N15.true-about-two-unknowns', 'N15.how-goods-are-linked', 'N15.slope-for-one-good', 'N15.setting-up-the-function-l'],
    handwrittenIds: hwIds(T, 1),
  }),
  questionLevel(T, 4, 'practice', 'One step at a time', 10, 0.7, {
    templateIds: ['N15.one-more-of-one-good', 'N15.limit-put-into-the-function', 'N15.profit-after-a-small-change', 'N15.slope-for-one-good'],
    handwrittenIds: hwIds(T, 2),
  }),
  questionLevel(T, 5, 'guided', 'Best plans, shares and budgets', 8, 0.7, {
    templateIds: ['N15.best-plan-for-linked-goods', 'N15.kind-of-level-point', 'N15.share-of-the-first-plant', 'N15.budget-for-two-media'],
  }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Where the next hour belongs', 10, 0.7, {
    templateIds: ['N15.which-way-to-move-hours', 'N15.most-output-for-the-money', 'N15.are-more-hours-worth-their-price', 'N15.using-the-multiplier', 'N15.match-terms', 'N15.tf-multiplier'],
    handwrittenIds: hwIds(T, 4),
  }),
  questionLevel(T, 7, 'complex', 'Whole plans under a limit', 10, 0.7, {
    templateIds: ['N15.profit-of-two-linked-goods', 'N15.how-strong-may-the-link-be', 'N15.price-with-two-plants', 'N15.best-plan-under-a-limit', 'N15.saving-from-a-better-mix', 'N15.worth-of-one-more-hour', 'N15.how-far-the-multiplier-overstates', 'N15.three-statements-on-the-method'],
    handwrittenIds: hwIds(T, 3, 5),
  }),
  questionLevel(T, 8, 'complex', 'Harder questions of all kinds', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'] }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 240 }),
];

const glossary = [
  { term: 'Partial derivative', definition: 'The slope of a function if one unknown changes and all others are held still.' },
  { term: 'Mixed second derivative', definition: 'How the slope for one unknown changes with another unknown.' },
  { term: 'Test figure D', definition: 'Product of the two second derivatives less the square of the mixed one. Its sign tells tops and bottoms from saddles. Also called the Hessian determinant.' },
  { term: 'Bordered Hessian', definition: 'The figure of the second test for a level point on a limit: above nil for a top, below nil for a bottom, with two unknowns and one limit.' },
  { term: 'Saddle point', definition: 'A level point that is a top in one direction and a bottom in another.' },
  { term: 'Objective function', definition: 'The profit, output or cost that is to be made as high or as low as possible.' },
  { term: 'Constraint', definition: 'A limit that a plan must keep, such as hours, money or a given output.' },
  { term: 'Constrained optimisation', definition: 'Looking for the best plan within a limit. Without any limit it is called unconstrained.' },
  { term: 'Decision variables', definition: 'The numbers that a firm may choose.' },
  { term: 'Binding limit', definition: 'A limit that is used up and holds the firm back.' },
  { term: 'Substitution method', definition: 'Solving the limit for one unknown and putting it into the function.' },
  { term: 'Lagrange function', definition: 'The objective plus the multiplier times a bracket that is nil if the limit is kept.' },
  { term: 'Lagrange multiplier', definition: 'What one more unit of the limit adds to the best result. It is written λ (lambda).' },
  { term: 'Isoprofit curve', definition: 'All plans that bring the same profit, drawn as one line or ring.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P16',
    unitId: 'P16-M13',
    unitTitle: 'Business application of maxima and minima',
    title: 'Optimising within a limit',
    summary:
      'Two goods whose prices or costs are linked, with a slope for each and a second test for both together; one order or one market for two plants; the best plan when hours or money are short, by substitution and by the Lagrange method; and the multiplier: what one more unit of the limit is worth, and how far that figure can be trusted.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
