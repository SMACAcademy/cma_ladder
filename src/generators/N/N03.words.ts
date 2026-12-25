/** N03 word templates: rules of the dual, the tie between a problem and its dual, ranges, slips with shadow prices, and advice to firms. */
import type { Template } from '../api';
import { classifyTemplate, err, fact, factTemplate, item, matchTemplate, sceneTemplate, statementsTemplate, tfTemplate, type Fact, type Scene } from '../C/costing.shared';
import { twoMarks } from './N02.shared';

const DUAL: Fact[] = [
  fact('If only the right sides of a problem change, the lines of its dual stay as they are.', 'If only the right sides of a problem change, the lines of its dual change as well.', 'The right sides stand in the objective of the dual. Its lines come from the uses and the contributions.'),
  fact('A variable that may have either sign gives an equation in the dual.', 'A variable that may have either sign gives no line in the dual.', 'Each variable gives one line. Without a sign for the variable, the line has no room to either side.'),
  fact('A further product in a problem gives its dual a further line.', 'A further product in a problem gives its dual a further variable.', 'The new line asks whether the resources of this product are worth what it brings. Variables of the dual belong to limits.'),
  fact('A problem with 6 variables and 2 limits has a dual with 2 variables.', 'A problem with 6 variables and 2 limits has a dual with 6 variables.', 'Each limit gives one price. The dual has 6 lines, one for each variable.'),
  fact('If an equation is written as a ceiling (≤) and a promise (≥), its price is the first price less the second, each counted as nil or more.', 'If an equation is written as a ceiling (≤) and a promise (≥), its price is the sum of the two, each counted as nil or more.', 'In a maximum the ceiling helps and the promise hurts. The difference may lie above or below nil.'),
  fact('If a contribution rises, prices that were allowed in the dual may no longer be allowed.', 'If a contribution rises, prices that were allowed in the dual stay allowed.', 'The contribution is the right side of a line of the dual. The worth of the resources must now reach a higher figure.'),
  fact('In a maximum, a promise (≥) is multiplied by −1 before the dual is written, if all prices are to be nil or more.', 'In a maximum, a promise (≥) enters the dual like a ceiling (≤).', 'Without this step, the price of the promise is nil or less.'),
  fact('The figures of one product, read down its column, form one line of the dual.', 'The figures of one resource, read along its row, form one line of the dual.', 'The line asks whether the resources of this product are worth what it brings.'),
  fact('The dual of a least-cost problem is a maximum.', 'The dual of a least-cost problem is a minimum as well.', 'The two problems always have opposite aims.'),
  fact('If a line of the problem is multiplied by 2, its price is halved.', 'If a line of the problem is multiplied by 2, its price is doubled.', 'The right side is now counted in smaller steps, and each step is worth half as much.'),
  fact('Slack variables of the problem need no lines of their own in the dual.', 'Each slack variable of the problem gives a further price in the dual.', 'The limits already say that prices are nil or more. Nothing new would follow.'),
  fact('Solving the dual can be shorter if a problem has few variables but many limits.', 'Solving the dual is shorter only if a problem has as many limits as variables.', 'The dual then has few limits, and the size of the basis equals the number of limits.'),
];
const DUAL_HINT = ['Rows become columns. What becomes of a limit, and what of a variable?'];
const factsDual = factTemplate({ id: 'N03.true-about-the-dual', conceptId: 'c1', difficulty: 'easy', about: 'a linear programme and its dual', facts: DUAL, hints: DUAL_HINT });
const tfDual = tfTemplate({ id: 'N03.tf-dual', conceptId: 'c1', difficulty: 'easy', facts: DUAL, hints: DUAL_HINT });

const partners = matchTemplate({
  id: 'N03.partners-in-the-dual',
  conceptId: 'c1',
  difficulty: 'easy',
  intro: 'A maximum is the first problem. Match each part of it with its partner in the dual.',
  heads: ['Part of the maximum', 'Partner in the dual'],
  hints: ['Limits and variables change places. Which sign follows from which?'],
  pairs: [
    ['A limit with ≤', 'A price of nil or more'],
    ['A limit with ≥, not multiplied', 'A price of nil or less'],
    ['An equation', 'A price that may have either sign'],
    ['A variable of nil or more', 'A line with ≥'],
    ['A variable that may have either sign', 'A line that is an equation'],
    ['A contribution of the objective', 'A right side'],
    ['A right side', 'A figure of the objective'],
    ['A slack above nil at the best plan', 'A price that is nil'],
  ],
});

const PAIR: Fact[] = [
  fact('If a problem and its dual both have a best plan, their values are equal.', 'If a problem and its dual both have a best plan, the minimum lies a little above the maximum.', 'This is the main law of duality. Any gap shows that at least one of the two plans is not the best.'),
  fact('If a maximum can rise without end, its dual has no plan.', 'If a maximum can rise without end, its dual can fall without end.', 'Any plan of the dual would be a ceiling for the maximum.'),
  fact('It can happen that neither a problem nor its dual has a plan.', 'If a problem has no plan, its dual always has a best plan.', 'With no plan on one side, the other side has no end or no plan either.'),
  fact('Prices that keep all lines of the dual give a ceiling for the contribution of every plan.', 'Prices that keep all lines of the dual give a floor for the best contribution.', 'At such prices, each product is worth no more than its resources.'),
  fact('If a plan and a set of allowed prices have the same value, both are best.', 'If a plan and a set of allowed prices have the same value, one of them must be wrong.', 'The plan cannot pass the ceiling, and it already stands at it.'),
  fact('A product that is made earns just what its resources are worth at the best prices.', 'A product that is made earns more than its resources are worth at the best prices.', 'If it earned more, making more of it would still raise Z.'),
  fact('A resource that is just used up may still have the shadow price nil.', 'A resource that is just used up always has a shadow price above nil.', 'Other limits may fix the same plan already. One more unit of this resource then changes nothing.'),
  fact('A plan and a set of allowed prices show how much could still be gained at most.', 'Before the last table, nothing can be said about how much could still be gained.', 'The plan gives a floor and the prices a ceiling for the best Z. No plan can gain more than the gap.'),
  fact('A product whose resources are worth more than it brings is not made.', 'A product whose resources are worth more than it brings is made last.', 'Each unit of it would lower the contribution.'),
  fact('A price above nil shows that its limit is used up exactly.', 'A price above nil shows that some of its resource is left over.', 'Only something scarce can have a worth at the best plan.'),
  fact('For a least-cost plan, any allowed plan of the dual gives a cost that cannot be undercut.', 'For a least-cost plan, any allowed plan of the dual gives a cost that can always be reached.', 'The dual is a maximum here. Its values lie at or below the lowest cost.'),
  fact('The best prices of a degenerate plan need not be the only ones.', 'The best prices of a degenerate plan are always the only ones.', 'If one resource too many is used up, its worth can be split in several ways.'),
];
const PAIR_HINT = ['Any plan earns at most what its resources are worth at allowed prices.'];
const factsPair = factTemplate({ id: 'N03.true-about-a-problem-and-its-dual', conceptId: 'c7', difficulty: 'medium', about: 'the values of a problem and its dual', facts: PAIR, hints: PAIR_HINT });
const tfPair = tfTemplate({ id: 'N03.tf-problem-and-dual', conceptId: 'c2', difficulty: 'medium', facts: PAIR, hints: PAIR_HINT });

const RANGE: Fact[] = [
  fact('Within the range of a right side, the quantities may change, but the shadow prices stay.', 'Within the range of a right side, the quantities stay, but the shadow prices change.', 'The same variables stay in the basis, and only their amounts move.'),
  fact('Within the range of a contribution, the quantities stay, but Z may change.', 'Within the range of a contribution, the quantities change in step with it.', 'The corner stays the best one. Only its worth moves.'),
  fact('The range of a right side ends when a basic variable falls to nil.', 'The range of a right side ends when a figure of Cj − Zj reaches nil.', 'Beyond this point the plan of the old basis would not be feasible.'),
  fact('The range of a contribution ends when a figure of Cj − Zj outside the basis reaches nil.', 'The range of a contribution ends when a basic variable falls to nil.', 'Beyond this point another variable would raise Z and must come in.'),
  fact('The contribution of a product left out may fall as far as one likes without changing the plan.', 'The contribution of a product left out may rise as far as one likes without changing the plan.', 'It becomes only less welcome. A rise above Zj would bring it in.'),
  fact('A resource with hours left over can lose just these hours without any change of Z.', 'A resource with hours left over can lose no hour without a fall of Z.', 'The slack is what can be given up at no cost.'),
  fact('The usual ranges are found for one change at a time.', 'The usual ranges hold for any number of changes at once.', 'With several changes, all quantities must be tested together.'),
  fact('With more and more of one resource, its shadow price can only fall or stay.', 'With more and more of one resource, its shadow price rises step by step.', 'The best uses come first. Later hours find poorer uses or none.'),
  fact('Beyond its range, a shadow price is replaced by another one.', 'Beyond its range, a shadow price goes on and only becomes less exact.', 'It jumps at the end of the range, when the basis changes.'),
  fact('At the upper end of its range, an hour less still costs the shadow price.', 'At the upper end of its range, an hour less costs nothing.', 'This hour lies inside the range. Only a further hour is worth less there.'),
  fact('A price cut on a product in the plan lowers Z even if the plan stays the same.', 'A price cut on a product in the plan leaves Z as it is if the plan stays the same.', 'Each unit of the product now earns less.'),
  fact('If a product at the end of its range of contribution ties, two best plans exist there.', 'If a product stands at the end of its range of contribution, no best plan exists there.', 'A figure of Cj − Zj is nil outside the basis, which is the sign of a second best plan.'),
];
const statements = statementsTemplate({ id: 'N03.three-statements-on-ranges', conceptId: 'c4', difficulty: 'medium', about: 'the ranges around a best plan', facts: RANGE, hints: ['For a right side, look at the quantities. For a contribution, look at the row Cj − Zj.'] });

type Reading = 'price' | 'limit' | 'worth' | 'again';
const reading = classifyTemplate<Reading>({
  id: 'N03.which-reading-answers-it',
  conceptId: 'c6',
  difficulty: 'medium',
  ask: 'A manager asks this after the best plan has been found. Which reading of the last table answers it best?',
  hints: ['Does the question change a right side, a contribution, or the problem itself?'],
  cats: {
    price: { label: 'The shadow price of a limit', means: 'A shadow price says what one unit of a right side is worth.' },
    limit: { label: 'The range of a right side', means: 'The range of a right side says how far its shadow price holds.' },
    worth: { label: 'The range of a contribution', means: 'The range of a contribution says how far it may move before the plan changes.' },
    again: { label: 'None: the problem must be solved again', means: 'A new limit or a change of what a unit takes gives another problem.' },
  },
  items: [
    item('What is the most that we should add to the pay for one hour of overtime on the press?', 'price', 'limit', 'The extra pay is compared with the worth of one hour.'),
    item('Which of our two scarce materials should the buyer chase first?', 'price', 'limit', 'The material with the higher worth for its cost comes first. The shadow prices show the worth of a unit.'),
    item('A neighbour offers rent for one hour of our furnace. From which rent on is it a gain?', 'price', 'worth', 'The rent must be above what the hour earns in the plan.'),
    item('How many overtime hours can we take before an hour becomes worth less?', 'limit', 'price', 'The worth of an hour is known. The question is how far it holds.'),
    item('How much of the dye may we lose before a different set of goods must be made?', 'limit', 'worth', 'The amount of a resource moves, and the basis is to stay.'),
    item('Does the worth of ₹ 9 still hold if the stock of yarn falls by 40 kg?', 'limit', 'price', 'The question tests a change of a right side against its end.'),
    item('How far may we cut the price of the lamp and still make the same numbers?', 'worth', 'limit', 'A price cut lowers a contribution. The quantities are to stay.'),
    item('The unit cost of the chair is only an estimate. How wrong may it be before our plan is wrong?', 'worth', 'price', 'An error in the cost is an error in the contribution.'),
    item('The table earns more from next month. Will we still make 30 of them?', 'worth', 'again', 'If the new contribution is inside its range, the numbers stay.'),
    item('A new law allows no more than two different products a day. What is the best plan now?', 'again', 'limit', 'This is a new rule that no line of the table holds.'),
    item('A new machine halves the time of the frame on all three lines. What should we make?', 'again', 'worth', 'What a unit takes has changed in several rows, so the table no longer fits.'),
    item('Our buyer now wants equal numbers of cups and plates. What is the best plan?', 'again', 'price', 'An equation is added to the problem. The old plan may break it.'),
  ],
});

const SLIPS: Scene[] = [
  {
    stem: 'The last table of a maximum has −14 under the slack of the oven. A trainee reports: “One more oven hour costs the bakery ₹ 14.” What is right?',
    correct: 'One more oven hour adds ₹ 14 to the contribution',
    why: 'The figure under the slack shows an hour set aside. An hour more has the opposite effect.',
    wrong: [
      err('One more oven hour changes nothing, as the slack is nil', 'Took a slack of nil for a worth of nil.', 'A slack of nil means that the oven is fully used, so an hour there is scarce.', true),
      err('The oven runs at a loss of ₹ 14 for each hour', 'Took a loss from idle time for a loss from work.', 'Only setting hours aside would cost ₹ 14 each.'),
      err('14 oven hours are left over in the plan', 'Read a figure in rupees as hours.', 'The last row holds rupees. Hours left over stand in the column of quantities.'),
    ],
  },
  {
    stem: 'A shadow price of ₹ 30 holds for up to 12 more hours. A manager buys 40 hours and enters a gain of ₹ 1,200 in the budget. What should the planner say?',
    correct: 'At most ₹ 360 is sure, and the later hours add less',
    why: 'The price holds for 12 hours: 12 × 30 = 360. After that, an hour is worth less than ₹ 30, perhaps nothing.',
    wrong: [
      err('The gain is ₹ 1,200, as each hour is worth ₹ 30', 'Used the price outside its range.', 'After 12 hours another resource holds the plan back.', true),
      err('The gain is nil, as 40 hours are outside the range', 'Threw the first hours away too.', 'The firm still gains from the first 12 hours.'),
      err('The gain is ₹ 840, for the 28 hours beyond the range', 'Counted the wrong part of the hours.', 'The first 12 hours carry the price of ₹ 30.'),
    ],
  },
  {
    stem: 'The last table of a cheapest mix has 4 under the surplus of protein, which is a need (≥). A student writes: “More protein saves ₹ 4.” What is right?',
    correct: 'A higher need for protein adds ₹ 4 a unit to the cost',
    why: 'A higher floor ties the mix more. The lowest cost can only rise or stay.',
    wrong: [
      err('A higher need for protein saves ₹ 4 a unit', 'Took a need for a resource.', 'More of a resource helps. More of a need does not.', true),
      err('Protein can be bought at ₹ 4 a unit in any amount', 'Took the shadow price for a market price.', 'It is the added cost of this mix, and only within its range.'),
      err('The need for protein does not bind in this mix', 'Took a price above nil for slack.', 'A need that does not bind has the price nil.'),
    ],
  },
  {
    stem: 'The contributions of a firm are worked out after wages of ₹ 60 an hour. The shadow price of an hour is ₹ 25. The manager refuses overtime at ₹ 75, “because an hour is worth only 25”. What is right?',
    correct: 'Take it, as up to ₹ 85 an hour would pay',
    why: 'The ₹ 25 come after the usual wage. An hour is worth 60 + 25 = ₹ 85 in all, for as long as the price holds.',
    wrong: [
      err('Refuse it, as ₹ 75 is above ₹ 25', 'Compared the whole pay with the extra worth.', 'The usual ₹ 60 have been taken off already.', true),
      err('Take it, but only up to a pay of ₹ 60', 'Allowed no extra pay at all.', 'The hour is scarce and brings ₹ 25 more than its usual wage.'),
      err('Refuse it, as overtime never pays in a best plan', 'Took the best plan for final.', 'It is best for the present hours. More hours give a better one.'),
    ],
  },
  {
    stem: 'A product has Cj − Zj = −6 in the last table of a maximum. The sales team raises its price by ₹ 5 and expects it in the plan. What will happen?',
    correct: 'It stays out, as each unit is still ₹ 1 short',
    why: 'The contribution must rise by ₹ 6 before the product is as good as the others.',
    wrong: [
      err('It comes in, as its contribution has risen', 'Took any rise for enough.', 'Its Cj − Zj is now −1, and this is still below nil.', true),
      err('It comes in, but only at one unit', 'Read the gap of ₹ 1 as a quantity.', 'The gap is in rupees a unit.'),
      err('It stays out, as a product left out never returns', 'Took the plan for fixed.', 'Above a rise of ₹ 6 it would come in.'),
    ],
  },
  {
    stem: 'Two departments have ranges of +20 and +15 hours. A manager adds 20 hours to the first and 15 to the second at once and says that both prices hold for sure. What is right?',
    correct: 'Not for sure, as both changes must be tested together',
    why: 'Each range was found with the other hours unchanged. Both moves may lower the same quantity.',
    wrong: [
      err('For sure, as each change is inside its own range', 'Used one-at-a-time ranges for two changes.', 'The sum of the two effects may push a quantity below nil.', true),
      err('Never, as two right sides may not change at once', 'Took a caution for a ban.', 'It is allowed, but the quantities must be worked out for both.'),
      err('For sure, as more hours can never harm a plan', 'Mixed up Z and the prices.', 'Z will not fall, but the prices may change.'),
    ],
  },
  {
    stem: 'A plan makes trays and bowls. At the best prices, the hours of a bowl are worth ₹ 48, and a bowl brings ₹ 45. A student sees no problem. What must be wrong?',
    correct: 'The plan and the prices cannot both be best',
    why: 'A product that is made must bring what its hours are worth. Here bowls would lower Z by ₹ 3 each.',
    wrong: [
      err('Nothing, as bowls bring a contribution above nil', 'Looked at the contribution alone.', 'The hours of a bowl would earn ₹ 48 elsewhere.', true),
      err('The bowls must be sold at a loss of ₹ 45', 'Mixed up contribution and loss.', 'Bowls bring ₹ 45. They only bring less than their hours are worth.'),
      err('The hours are not used up, as 48 is more than 45', 'Compared rupees with hours.', 'Whether hours are left over is seen from the limits.'),
    ],
  },
  {
    stem: 'A student solves the dual of a product mix and reports: “Make 12 units of product 1 and 7 of product 2.” The 12 and 7 stand in the column of quantities of the dual. What is right?',
    correct: '12 and 7 are the prices of the resources',
    why: 'The variables of the dual are prices. The units of the products stand in its last row, under the surpluses.',
    wrong: [
      err('12 and 7 are the units, as both problems have one answer', 'Mixed up equal values with equal variables.', 'Only the values Z and W are equal.', true),
      err('12 and 7 are the hours left over in the two departments', 'Took prices for slacks.', 'A price above nil means that nothing is left over.'),
      err('12 and 7 are the contributions of the two products', 'Took prices for given figures.', 'Contributions are the right sides of the dual.'),
    ],
  },
  {
    stem: 'A store has 60 hours left over in its cold room. Its shadow price is nil. The owner concludes that the cold room is useless and closes it. What is wrong?',
    correct: 'Only the last 60 hours are worth nothing to the plan',
    why: 'The price belongs to one hour more or less at the edge. Without the room as a whole, the plan could not be carried out.',
    wrong: [
      err('Nothing, as a price of nil means no use at all', 'Spread the price over all the hours.', 'The hours in use are needed. The price speaks about the hours at the edge.', true),
      err('A resource in use can never have the price nil', 'Took use for scarcity.', 'A resource that is not used up has the price nil.'),
      err('The price must be found again when the room is closed', 'Looked for a slip in the method.', 'The price is right. It is only read in the wrong way.'),
    ],
  },
  {
    stem: 'Two students want to bound a maximum. One has a plan worth ₹ 900, the other prices with W = ₹ 850 that they call allowed. What follows?',
    correct: 'At least one of the two has broken a limit',
    why: 'No plan can earn more than allowed prices give. A plan of 900 above a ceiling of 850 cannot be.',
    wrong: [
      err('The best contribution lies between ₹ 850 and ₹ 900', 'Turned floor and ceiling round.', 'A plan gives a floor and prices give a ceiling. The floor is above the ceiling here.', true),
      err('The best contribution is the mean, ₹ 875', 'Split the difference.', 'Bounds are not estimates to be averaged.'),
      err('The problem has no end, as 900 is above 850', 'Took a slip for a special case.', 'Without an end, there would be no allowed prices at all.'),
    ],
  },
  {
    stem: 'A student writes the dual of a maximum with the limit 3x₁ + 2x₂ = 60 and adds y₁ ≥ 0, “because prices are never negative”. What is right?',
    correct: 'y₁ is free, as the equation may help or hurt the firm',
    why: 'If the firm would like to use less than 60, one more forced unit lowers Z. Its price is then below nil.',
    wrong: [
      err('y₁ ≥ 0 is right, as no resource has a price below nil', 'Took an equation for a ceiling.', 'A ceiling can be left unused. An equation cannot.', true),
      err('y₁ ≤ 0 is right, as an equation always ties the firm', 'Took an equation for a floor.', 'It may also hold the firm below what it would like to use.'),
      err('y₁ = 0 is right, as an equation leaves nothing over', 'Turned the rule for idle resources round.', 'A price of nil belongs to limits with something left over.'),
    ],
  },
  {
    stem: 'The price of a promise (≥ 50 units) is −₹ 8 for each unit. The sales manager says: “Then the last units are sold at a loss of ₹ 8.” The product brings a contribution of ₹ 20. What is right?',
    correct: 'Its hours would earn ₹ 28 in other goods, so ₹ 8 is lost',
    why: 'The unit brings ₹ 20, but it takes means that are worth ₹ 28 elsewhere. The −8 is the difference.',
    wrong: [
      err('Each unit is sold for ₹ 8 less than it costs', 'Took a lost chance for a loss in cash.', 'The contribution is ₹ 20 a unit, so each sale brings money.', true),
      err('The promise adds ₹ 12 a unit to the contribution', 'Took the 8 off the 20.', 'The 20 is already counted in the figure −8.'),
      err('The promise costs ₹ 8 in all, for the 50 units', 'Did not read the figure as one for each unit.', 'It belongs to one unit more or less.'),
    ],
  },
];
const slips = sceneTemplate({ id: 'N03.slip-with-a-shadow-price', conceptId: 'c3', difficulty: 'complex', scenes: SLIPS, hints: ['Is the figure in rupees or in units? Is it for one unit, and how far does it hold?'] });

const ADVICE: Scene[] = [
  {
    stem: 'A toy maker can add a doll that takes 2 cutting hours and 1 painting hour. The hours are worth ₹ 15 and ₹ 20 in the present plan. The doll brings a contribution of ₹ 46. What should the firm do?',
    correct: 'Leave it out unless its contribution rises above ₹ 50',
    why: 'Its hours are worth 2 × 15 + 20 = ₹ 50 in the present goods. The doll brings ₹ 4 less.',
    wrong: [
      err('Add it, as it brings ₹ 46 on top of the present plan', 'Forgot that the hours are used up.', 'Each doll takes hours away from goods that earn ₹ 50 with them.', true),
      err('Add it, as ₹ 46 is more than ₹ 15 and more than ₹ 20', 'Compared with single hours.', 'A doll takes three hours, and they must be valued together.'),
      err('Leave it out, whatever its price may become', 'Took the answer for final.', 'Above a contribution of ₹ 50 it would raise Z.'),
    ],
  },
  {
    stem: 'A dairy pays its staff the usual wage in both rooms. An hour is worth ₹ 40 in the cheese room and ₹ 12 in the butter room. Staff can work in either. What is the best first step?',
    correct: 'Move some hours from butter to cheese, within the ranges',
    why: 'Each hour moved gains 40 − 12 = ₹ 28 and costs no extra pay. The ranges say how many hours this holds for.',
    wrong: [
      err('Buy overtime for the cheese room at any price below ₹ 52', 'Added the two prices.', 'One hour of cheese is worth ₹ 40. Moving hours is free of extra pay.', true),
      err('Move all butter hours to cheese, as 40 is above 12', 'Used the prices without a range.', 'After some hours the prices change, and butter hours become scarcer.'),
      err('Leave the rooms as they are, as the plan is the best one', 'Took the hours of the rooms for fixed.', 'The plan is best for the present split. A better split exists.'),
    ],
  },
  {
    stem: 'A mill has a promise to deliver 100 sacks of bran. Its price is −₹ 6 a sack. The buyer would accept 80 sacks if the mill pays ₹ 90 once. The price holds down to 70 sacks. What should the mill do?',
    correct: 'Pay the ₹ 90, as 20 sacks less add ₹ 120',
    why: '20 × 6 = ₹ 120 of contribution is gained, and ₹ 90 is paid. The mill is ₹ 30 better off.',
    wrong: [
      err('Refuse, as 20 sacks less mean a lower contribution', 'Took the promise for a gain.', 'A price below nil says that the promise holds Z down.', true),
      err('Pay up to ₹ 600, as each of the 100 sacks costs ₹ 6', 'Counted the whole promise.', 'Only 20 sacks change, so a payment above ₹ 120 would not pay.'),
      err('Refuse, as ₹ 90 is more than ₹ 6', 'Compared a total with a figure for one sack.', 'The ₹ 6 must be multiplied by the 20 sacks.'),
    ],
  },
  {
    stem: 'A forge can buy finished rings from a neighbour. A ring made at home takes 3 press hours, worth ₹ 14 each, and has a variable cost of ₹ 70. The neighbour asks ₹ 100. The press is used up. What is best at first?',
    correct: 'Buy, as a ring made at home costs ₹ 112 in effect',
    why: '70 + 3 × 14 = ₹ 112. The freed press hours earn more in other goods than the higher price costs.',
    wrong: [
      err('Make, as ₹ 70 is less than ₹ 100', 'Left out what the press hours earn.', 'The press is scarce, so its hours are worth ₹ 14 each.', true),
      err('Buy at any price, as the press hours are scarce', 'Made a rule without figures.', 'At a price above ₹ 112, buying would not pay.'),
      err('Make, as the press must be used up in a best plan', 'Took full use for the aim.', 'The press stays in use, but for better goods.'),
    ],
  },
  {
    stem: 'The contribution of a lamp is ₹ 50 and may move from ₹ 42 to ₹ 65 without a change of plan. A cost clerk finds that the true figure is ₹ 47. What does this mean for the workshop?',
    correct: 'Make the same numbers, but expect a lower total',
    why: '₹ 47 is inside the range. The plan stays, and Z falls by ₹ 3 for each lamp.',
    wrong: [
      err('Make fewer lamps, as they earn less than thought', 'Moved the quantities in step with the contribution.', 'Inside the range, the same corner stays best.', true),
      err('Change nothing, not even the budget', 'Forgot that Z moves.', 'Each lamp in the plan earns ₹ 3 less.'),
      err('Solve the problem again, as a figure has changed', 'Did not use the range.', 'The range shows that the same plan would come out.'),
    ],
  },
  {
    stem: 'A dyer’s last table has two materials with a price: indigo at ₹ 22 a kg and salt at ₹ 1 a kg. The buyer can get indigo at ₹ 9 a kg above the usual price, and salt at ₹ 2 above it. What should be bought?',
    correct: 'More indigo only, as long as its price holds',
    why: 'A further kg of indigo adds 22 − 9 = ₹ 13. A further kg of salt would cost ₹ 1 more than it adds.',
    wrong: [
      err('More of both, as both have a price above nil', 'Compared with nil and not with the extra cost.', 'Salt adds ₹ 1 and costs ₹ 2 extra.', true),
      err('More salt only, as it is the cheaper one', 'Looked at the cost and not at the worth.', 'What counts is the worth less the extra cost.'),
      err('Neither, as both cost more than usual', 'Took the usual price for a ceiling.', 'Indigo is scarce and worth more than its extra cost.'),
    ],
  },
  {
    stem: 'An exporter’s plan leaves scarves out, with Cj − Zj = −9. A good customer wants 20 scarves. The plan can bear them without a new basis. What is a fair answer to the customer?',
    correct: 'Yes, at a price that is at least ₹ 9 a scarf higher',
    why: 'Each scarf at the present price lowers the contribution by ₹ 9. A rise of ₹ 9 leaves the firm as well off as before.',
    wrong: [
      err('Yes, at the present price, as scarves bring a contribution', 'Forgot what the scarves displace.', 'They take means that earn ₹ 9 more a scarf in other goods.', true),
      err('Yes, at a price that is ₹ 180 a scarf higher', 'Asked the total from each scarf.', '20 × 9 = ₹ 180 is the cost of the whole favour.'),
      err('No, as the best plan has no scarves', 'Took the plan for the only possible one.', 'With a rise of ₹ 9, the plan with scarves is as good.'),
    ],
  },
  {
    stem: 'A planner has prices of ₹ 5 for loom hours up to 30 more hours, and of nil after that. New looms would give 200 hours a month and cost ₹ 700 a month. What does the table say?',
    correct: 'The looms add about ₹ 150 a month, so they do not pay',
    why: 'Only the first 30 hours have a worth: 30 × 5 = ₹ 150. The other hours would lie idle.',
    wrong: [
      err('The looms add ₹ 1,000 a month, so they pay', 'Used the price for all 200 hours.', 'It holds for 30 hours only.', true),
      err('The looms add nothing, as the price falls to nil', 'Forgot the first 30 hours.', 'They still bring ₹ 5 each.'),
      err('The looms pay, as looms are the scarce resource', 'Took scarce for scarce without end.', 'After 30 hours another resource holds the plan back.'),
    ],
  },
  {
    stem: 'The least cost feed of a farm has a price of ₹ 3 for each unit of protein. The vet proposes to lower the need from 90 to 80 units and says that the hens do just as well. What should the farm expect for each batch?',
    correct: 'A saving of up to ₹ 30, if the price holds so far',
    why: '10 × 3 = ₹ 30. A lower floor frees the mix. The range must reach down to 80.',
    wrong: [
      err('An added cost of ₹ 30, as the mix changes', 'Turned the sign round.', 'A lower need can never raise the lowest cost.', true),
      err('A saving of ₹ 240, for the 80 units that remain', 'Counted the units that stay.', 'Only the 10 units that are no longer needed count.'),
      err('No change, as the cheapest feed is cheapest already', 'Took the lowest cost for fixed.', 'It was the lowest for a need of 90 units.'),
    ],
  },
  {
    stem: 'A furniture firm finds two best plans at the present contribution of its bed. A small rise of this contribution is certain. What should the firm do?',
    correct: 'Choose the best plan with more beds',
    why: 'At a tie, the bed stands at the end of a range. After the rise, the plan with more beds earns more.',
    wrong: [
      err('Choose either plan, as both stay equally good', 'Forgot that the tie ends with the change.', 'The two plans hold different numbers of beds.', true),
      err('Choose the plan with fewer beds, to save hours', 'Weighed hours a second time.', 'Both plans keep the hours. The contribution decides.'),
      err('Wait, as no best plan exists at a tie', 'Took a tie for no solution.', 'There are several best plans, not none.'),
    ],
  },
  {
    stem: 'A bank offers a potter a loan for 10 more tonnes of clay. The shadow price of clay is nil, and 4 tonnes are left over each month. What should the potter do?',
    correct: 'Refuse, and look for the resource that is used up',
    why: 'More clay would only lie in the yard. The resources with a price above nil hold the plan back.',
    wrong: [
      err('Accept, as more clay means more pots', 'Took clay for the bottleneck.', 'The plan does not even use the clay that is there.', true),
      err('Accept 4 tonnes, to match what is left over', 'Took what is left over for what is missing.', '4 tonnes are not needed now.'),
      err('Refuse, as clay has become too dear', 'Read the price nil as a market price.', 'It says that a further tonne adds nothing.'),
    ],
  },
  {
    stem: 'A firm’s solver says that the contribution of a stool may rise from ₹ 30 to ₹ 38 before the plan changes. The market allows ₹ 45 from next week. What is the soundest advice?',
    correct: 'Solve again, as the plan for ₹ 45 will hold more stools',
    why: '₹ 45 is outside the range. Another corner is best then, with more stools in it.',
    wrong: [
      err('Keep the plan, as a rise can only be welcome', 'Mixed up a higher Z with the best Z.', 'The old plan earns more too, but another one earns still more.', true),
      err('Ask for ₹ 38 only, to keep the plan the best one', 'Served the plan and not the firm.', 'A higher price is a gain. The plan follows the prices.'),
      err('Make stools only, as they earn the most now', 'Went to the extreme without a test.', 'The limits decide how many stools fit in.'),
    ],
  },
];
const advice = sceneTemplate({ id: 'N03.advice-from-prices-and-ranges', conceptId: 'c6', difficulty: 'complex', scenes: ADVICE, hints: ['What are the means worth in the present plan?', 'How far does this worth hold?'] });

export const wordTemplates: Template[] = [...[factsDual, partners, factsPair, statements, reading, slips, advice].map(twoMarks), ...[tfDual, tfPair].map(twoMarks)];
