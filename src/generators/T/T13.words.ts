/** T13 word templates: the extra variables, what the first table says, the dual, advice from shadow prices, and special cases. */
import type { Template } from '../api';
import { classifyTemplate, err, fact, factTemplate, item, sceneTemplate, statementsTemplate, tfTemplate, type Fact, type Scene } from '../C/costing.shared';
import { twoMarks } from './T13.shared';

type Kind = 'slack' | 'surplus' | 'artificial' | 'decision';
const kinds = classifyTemplate<Kind>({
  id: 'T13.kind-of-variable',
  conceptId: 'c1',
  difficulty: 'easy',
  cats: {
    slack: { label: 'A slack variable', means: 'A slack variable is the unused part of a “no more than” limit.' },
    surplus: { label: 'A surplus variable', means: 'A surplus variable is what lies above an “at least” limit.' },
    artificial: { label: 'An artificial variable', means: 'An artificial variable has no meaning in the firm. It only gives the first table a start.' },
    decision: { label: 'A decision variable', means: 'A decision variable is a quantity the firm wants to choose, such as units of a product.' },
  },
  ask: 'Which kind of variable is this?',
  hints: ['Does it stand for something real? If so, is it unused, over and above, or chosen?'],
  items: [
    item('It stands for the painting hours that a plan leaves idle.', 'slack', 'surplus', 'There are more hours than the plan takes, and it fills the gap.'),
    item('It is added to 4x₁ + 3x₂ so that the sum comes to the 240 kg of clay in store.', 'slack', 'artificial', 'The clay that is not used makes up the difference to 240 kg.'),
    item('It fills the basis of the first table when all limits read “no more than”.', 'slack', 'artificial', 'With nothing made, all the resources are unused, so these variables start at the full figures.'),
    item('Its Cj is nil, and its column in the last table shows what one more hour is worth.', 'slack', 'surplus', 'The index under it gives the shadow price of a “no more than” limit.'),
    item('It stands for the protein that a feed holds beyond the 90 units that are needed.', 'surplus', 'slack', 'The feed gives more than the least figure.'),
    item('It is taken off the left side of a limit that must be reached or passed.', 'surplus', 'slack', 'Taking off the excess brings the left side down to the least figure.'),
    item('It shows by how many pieces a plan goes above the least order of a dealer.', 'surplus', 'decision', 'The order sets a floor, and the plan lies above it.'),
    item('It carries a very heavy penalty in the objective, so that it is driven out of the plan.', 'artificial', 'surplus', 'The penalty, often written M, makes sure that it does not stay in the best plan.'),
    item('It is put into a limit with “=”, which has nothing left over and nothing above.', 'artificial', 'slack', 'The limit has no real variable that could start the first plan, so one is invented.'),
    item('If it is still above nil in the last table, the problem has no feasible plan.', 'artificial', 'surplus', 'A limit is then met on paper only, by a quantity that does not exist.'),
    item('It is the number of kites to be made in January.', 'decision', 'slack', 'The firm wants to know this figure.'),
    item('Its Cj is the contribution of one basket.', 'decision', 'slack', 'It stands for the baskets to be made, and each brings a contribution.'),
    item('It stands for the kg of bran in a batch of feed, which the model has to find.', 'decision', 'surplus', 'The weight of each material is the choice to be made.'),
  ],
});

const TABLE_FACTS: Fact[] = [
  fact('In the first table for “no more than” limits, nothing is made yet.', 'In the first table for “no more than” limits, every product is made in equal numbers.', 'The slacks fill the basis, so all resources are unused and Z is nil.'),
  fact('A variable outside the basis stands at nil.', 'A variable outside the basis stands at the figure in its index row.', 'Only the variables in the first column have a quantity. The index row shows values, not quantities.'),
  fact('A table with three limits has three variables in its basis.', 'A table with three limits has as many variables in its basis as there are products.', 'There is one row for each limit, and each row has one basic variable.'),
  fact('The column of a basic variable has one 1 and nil everywhere else.', 'The column of a basic variable has a 1 in every row.', 'It stands alone in its own row and has been cleared from the others.'),
  fact('For a maximum, the plan is best when no figure of Zj − Cj is negative.', 'For a maximum, the plan is best when every figure of Zj − Cj is negative.', 'A negative figure means that the variable would bring more than it pushes out.'),
  fact('Zj − Cj is nil for every variable in the basis.', 'Zj − Cj is above nil for every variable in the basis.', 'Such a variable replaces just itself, so it brings what it costs.'),
  fact('The quantities in a simplex table never fall below nil if the ratio rule is kept.', 'The quantities in a simplex table may fall below nil on the way to the best plan.', 'The row with the lowest ratio leaves, so no other quantity is overdrawn.'),
  fact('Each turn changes one variable of the basis.', 'Each turn changes all variables of the basis.', 'One variable enters and one leaves. The plan moves to the next corner.'),
  fact('Some textbooks print Cj − Zj, and then a maximum is best when no figure is positive.', 'Some textbooks print Cj − Zj, and then a maximum is best when no figure is negative.', 'Turning the difference round turns all signs. The plan reached is the same.'),
  fact('Cj of a slack variable is nil.', 'Cj of a slack variable is the cost of an hour.', 'An unused hour brings no contribution.'),
];

const DUAL_FACTS: Fact[] = [
  fact('The dual of a maximum is a minimum.', 'The dual of a maximum is a maximum too.', 'The given problem looks for the best plan, the dual for the lowest value of the resources that still covers it.'),
  fact('The dual has one variable for each limit of the given problem.', 'The dual has one variable for each product of the given problem.', 'Every limit gets a price. Each product gives one limit of the dual.'),
  fact('The dual of the dual is the given problem.', 'The dual of the dual is a third problem with new figures.', 'Changing rows and columns twice brings back the start.'),
  fact('If both problems have a best plan, Z and W are equal there.', 'If both problems have a best plan, W is higher than Z there.', 'The resources are worth just what they earn in the best plan.'),
  fact('The contributions of the given problem become the right sides of the dual.', 'The contributions of the given problem stay in the objective of the dual.', 'The value of what a unit takes must reach its contribution.'),
  fact('A limit with hours left over has a price of nil in the dual.', 'A limit with hours left over has the highest price in the dual.', 'One more hour would lie idle too, so it is worth nothing.'),
  fact('With three products and two limits, the dual can be solved on a graph.', 'With three products and two limits, neither problem can be solved on a graph.', 'The dual has only two variables, one for each limit.'),
  fact('An equation in the given problem gives a dual variable that may have either sign.', 'An equation in the given problem gives a dual variable that must be nil.', 'More of a figure that has to be met exactly may help or harm, so its price can be above or below nil.'),
  fact('The prices of the dual stand under the slacks in the last table of a maximum.', 'The prices of the dual stand in the quantity column of the last table of a maximum.', 'The index of a slack shows what one more unit of its resource would add.'),
];

const wrong = (text: string, mistake: string, why: string, key?: true) => err(text, mistake, why, key);
const SCENES: Scene[] = [
  {
    stem: 'The last table gives a shadow price of ₹ 14 for machine hours. A neighbour offers to rent out its machine at ₹ 9 an hour above the usual cost. What does the shadow price tell the firm?',
    correct: 'Rent, as each hour adds ₹ 5 while the price holds',
    wrong: [
      wrong('Rent without limit, as each hour will always add ₹ 5', 'Took the shadow price as fixed for ever.', 'After some hours another limit bites, and the worth of an hour falls.', true),
      wrong('Do not rent, as the shadow price has been earned already', 'Took a value of extra hours for a past gain.', 'The shadow price speaks about the next hour.'),
      wrong('Rent, as each hour adds the full ₹ 14 to the profit', 'Left out the extra cost.', 'The rent of ₹ 9 above the usual cost comes off.'),
    ],
    why: 'An hour is worth ₹ 14 and costs ₹ 9 more than usual. The gain of ₹ 5 holds only within the range of the shadow price.',
  },
  {
    stem: 'A last table shows a slack of 35 packing hours. The packing head asks for two more workers. What does the table say?',
    correct: 'More packing hours would add nothing to the contribution',
    wrong: [
      wrong('More packing hours would add 35 units to the best plan', 'Read hours as units.', 'The 35 are hours that nobody needs in this plan.', true),
      wrong('Packing is what holds back the plan at the moment', 'Took an unused resource for the bottleneck.', 'A resource that holds back the plan is used up.'),
      wrong('Packing hours should be cut to nil in the next plan', 'Went from “some unused” to “none needed”.', 'The plan still uses the other packing hours.'),
    ],
    why: 'Hours are left over already. The shadow price of such a limit is nil.',
  },
  {
    stem: 'A product does not appear in the best plan. Its Zj − Cj in the last table is 6. What does this mean?',
    correct: 'Making one unit of it would lower Z by ₹ 6',
    wrong: [
      wrong('Making one unit of it would raise Z by ₹ 6', 'Read the sign the wrong way round.', 'With Zj − Cj, a figure above nil means that the unit pushes out more than it brings.', true),
      wrong('The product loses ₹ 6 on each unit sold', 'Took the index for a loss.', 'It may well have a contribution, but its hours earn more elsewhere.'),
      wrong('Six units of the product should be made', 'Read a value as a quantity.', 'Quantities stand in the last column, not in the index row.'),
    ],
    why: 'The hours for one unit are worth ₹ 6 more in the present plan than the unit would bring. Its contribution would have to rise by ₹ 6 before it could come in.',
  },
  {
    stem: 'Sawing hours have a shadow price of ₹ 20 and glueing hours one of ₹ 3. A worker could be trained for either task at the same cost. Which is the better choice?',
    correct: 'Sawing, as an extra hour there earns more',
    wrong: [
      wrong('Glueing, as its hours are cheaper to add', 'Took the shadow price for a cost.', 'It shows what an hour earns. Here the cost is the same for both.', true),
      wrong('Neither, as both limits are used up already', 'Drew the wrong lesson from a binding limit.', 'Because they are used up, more hours are worth something.'),
      wrong('Both are equal, as Z has one value only', 'Looked at the total and not at the next hour.', 'The next hour is worth ₹ 20 in one place and ₹ 3 in the other.'),
    ],
    why: 'The shadow price is what one more hour adds to the contribution. At equal cost, the higher one wins.',
  },
  {
    stem: 'Two students solve the same problem. One table has Zj − Cj under the products as 0, 0 and 4. The other has Cj − Zj as 0, 0 and −4. Both stop. Who is right?',
    correct: 'Both, as the two rows say the same',
    wrong: [
      wrong('The first only, as an index row may not be negative', 'Knew only one way of writing the index row.', 'With Cj − Zj, a maximum is reached when no figure is positive.', true),
      wrong('The second only, as Cj must come first', 'Took a habit for a rule.', 'Either difference can be used if its test is used with it.'),
      wrong('Neither, as a figure other than nil calls for a turn', 'Expected nil in every column.', 'Only the basic variables must have nil.'),
    ],
    why: 'The rows differ in sign only. Zj − Cj ≥ 0 and Cj − Zj ≤ 0 are the same test.',
  },
  {
    stem: 'A firm must make exactly 50 units of one product. The dual price of this equation comes out at −₹ 8. How is it to be read?',
    correct: 'One more unit of the order would lower Z by ₹ 8',
    wrong: [
      wrong('The solution is wrong, as prices are never negative', 'Took the rule for “≤” limits as a rule for all.', 'The price of an equation may have either sign.', true),
      wrong('One more unit of the order would raise Z by ₹ 8', 'Dropped the minus sign.', 'The product takes hours that earn more elsewhere.'),
      wrong('The product is sold at ₹ 8 below its price', 'Took a shadow price for a selling price.', 'It measures the effect on Z of one more unit that must be made.'),
    ],
    why: 'The order forces the firm to use hours that would earn more in other products. Each unit more costs ₹ 8 of contribution.',
  },
  {
    stem: 'In the last table an artificial variable is still in the basis, with the quantity 12. What follows?',
    correct: 'No plan can keep all the limits',
    wrong: [
      wrong('12 more units of it should be bought', 'Took an invented variable for a real thing.', 'An artificial variable stands for nothing in the firm.', true),
      wrong('The best plan has 12 hours to spare', 'Took it for a slack.', 'Unused hours are shown by slack variables.'),
      wrong('There are 12 best plans to choose from', 'Read a quantity as a number of plans.', 'Equal plans show as an index of nil outside the basis.'),
    ],
    why: 'One of the limits is met only with the help of a quantity that does not exist. The limits contradict each other.',
  },
  {
    stem: 'A cook has two needs and six foods, and looks for the cheapest meal by hand. Which way is the shortest?',
    correct: 'Solve the dual, which has two variables, on a graph',
    wrong: [
      wrong('Draw the given problem on a graph with six axes', 'Forgot that a graph has two axes.', 'Six foods are six variables.', true),
      wrong('Try each food alone and take the cheapest', 'Left out mixtures.', 'A mixture of two foods is often cheaper than any food alone.'),
      wrong('Solve the dual, which has six variables, by simplex', 'Mixed up the size of the dual.', 'The dual has one variable for each need, so it has two.'),
    ],
    why: 'Each need gives one variable of the dual, and each food one limit. Two variables fit on a graph, and the lowest cost equals the highest value of the dual.',
  },
  {
    stem: 'A manager reads that oven hours have a shadow price of ₹ 25. “So we should charge customers ₹ 25 for an oven hour,” says a clerk. What is right?',
    correct: 'It is the worth of one more hour inside the plan',
    wrong: [
      wrong('It is the price at which the hours were bought', 'Took it for a cost.', 'It is the gain above the usual cost that is in the contributions already.', true),
      wrong('It is the average contribution of all oven hours', 'Took the last hour for the average.', 'It speaks about one hour more or less.'),
      wrong('It is the market price of an oven hour in the town', 'Took it for an outside price.', 'Another firm with other products would find another figure.'),
    ],
    why: 'A shadow price comes from the plan of the firm itself. It says how Z changes with one hour more or less.',
  },
  {
    stem: 'The last table of a cheapest feed mix has the figure 3 under the surplus of the protein need. The vet wants 10 more units of protein in each batch. What does the table say?',
    correct: 'The batch would cost ₹ 30 more, while the figure holds',
    wrong: [
      wrong('The batch would cost ₹ 30 less, while the figure holds', 'Read a tighter need as a help.', 'A need that asks for more can never make the best mix cheaper.', true),
      wrong('The batch would cost the same, as there is a surplus', 'Took the index for a quantity left over.', 'A figure above nil in the index row means that the surplus itself is nil.'),
      wrong('The batch would cost ₹ 3 more, whatever the vet adds', 'Took the worth of one unit for the whole change.', 'The figure counts for each unit, and there are 10.'),
    ],
    why: 'Each further unit of protein adds ₹ 3 to the lowest cost, as long as the mix keeps its form.',
  },
  {
    stem: 'The shadow price of a polishing hour is ₹ 18, and it holds for 40 more hours. A manager wants to add 100 hours and expects ₹ 1,800. What is wrong with this?',
    correct: 'Beyond 40 hours, each further hour adds less than ₹ 18',
    wrong: [
      wrong('Beyond 40 hours, each further hour adds more than ₹ 18', 'Expected the worth of an hour to grow.', 'The best uses are taken first, so more of one resource is never worth more.', true),
      wrong('Nothing, as a shadow price is the same for all hours', 'Took the shadow price as fixed for ever.', 'It holds only while the plan keeps its form, here for 40 hours.'),
      wrong('The gain is ₹ 18 in all, however many hours are added', 'Took the worth of one hour for the whole gain.', 'Each of the first 40 hours adds ₹ 18.'),
    ],
    why: 'After 40 hours another limit stops the plan. The worth of a further hour falls then, perhaps to nil.',
  },
  {
    stem: 'A bakery makes only buns and rusks. The last table has an index of 7 under cakes. The baker finds a way to earn ₹ 10 more on each cake, with the same hours. What now?',
    correct: 'Cakes should come into the plan, at a gain of ₹ 3 each at first',
    wrong: [
      wrong('Cakes should stay out of the plan, as their index is not negative', 'Used the old index after a change.', 'The index falls by the ₹ 10 to −3, so the table is no longer the last.', true),
      wrong('Cakes should come into the plan, at a gain of ₹ 10 each at first', 'Left out what the hours earn now.', 'The first ₹ 7 only make up for what buns and rusks lose.'),
      wrong('Cakes should come into the plan, at a gain of ₹ 17 each at first', 'Added the index to the rise.', 'The index of 7 is a loss for each cake, so it is taken off.'),
    ],
    why: 'The new index is 7 − 10 = −3. A negative figure says that Z rises by ₹ 3 with each cake that enters.',
  },
];

type Word = 'none' | 'many' | 'endless' | 'tie' | 'bigm' | 'phase';
const special = classifyTemplate<Word>({
  id: 'T13.special-case-or-method',
  conceptId: 'c8',
  difficulty: 'medium',
  cats: {
    none: { label: 'No feasible plan', means: 'The limits contradict each other, and an artificial variable stays above nil.' },
    many: { label: 'Several best plans', means: 'A variable outside the basis has an index of nil in the last table.' },
    endless: { label: 'No finite best plan', means: 'The entering variable meets no row that would stop it.' },
    tie: { label: 'A degenerate plan', means: 'A variable of the basis stands at nil.' },
    bigm: { label: 'The big M method', means: 'Artificial variables stay in the objective with a very heavy penalty.' },
    phase: { label: 'The two-phase method', means: 'The sum of the artificial variables is first brought down to nil. Only then does the real objective come in.' },
  },
  ask: 'What is described here?',
  hints: ['Is this a way of solving, or something that shows in a table?'],
  items: [
    item('The last table has an artificial variable in its basis with a quantity of 7.', 'none', 'tie', 'A limit is met on paper only.'),
    item('One limit asks for at least 90 pieces, while the hours allow 60 at most.', 'none', 'endless', 'No plan can keep both limits.'),
    item('All index figures are nil or more, and x₃, which is not in the basis, has an index of nil.', 'many', 'tie', 'x₃ could enter without changing Z, and the new plan would be as good.'),
    item('Two corners of the region earn ₹ 9,000 each, and no other corner earns more.', 'many', 'tie', 'Both corners, and all plans between them, are best.'),
    item('The entering column has the figures −2, 0 and −1.', 'endless', 'none', 'No row is used up when the variable rises, so Z has no upper end.'),
    item('A model of a shop has no limit on the hours of its staff, and Z rises for ever.', 'endless', 'many', 'A limit was forgotten, and nothing holds the plan back.'),
    item('Two rows have the same lowest ratio. After the turn, one basic variable is nil.', 'tie', 'many', 'Both rows are used up at once, but only one variable can leave.'),
    item('The basis of a table has x₁ = 30 and s₂ = 0.', 'tie', 'none', 'A basic variable stands at nil, so three lines meet at this corner.'),
    item('Each artificial variable gets the contribution −M, where M is larger than any other figure.', 'bigm', 'phase', 'With such a penalty, they leave the plan if there is any other way.'),
    item('A cost is to be lowest, and the artificial variables are priced at +M in the same objective.', 'bigm', 'phase', 'The heavy cost drives them out in the course of the one solution.'),
    item('First the sum of the artificial variables is made as low as possible, and only then the cost.', 'phase', 'bigm', 'The first stage finds a plan that keeps the limits, and the second one improves it.'),
    item('A first objective is dropped once it has reached nil, and the true objective takes its place.', 'phase', 'bigm', 'Nil means that no artificial quantity is left, so a real plan has been found.'),
  ],
});

export const wordTemplates: Template[] = [
  ...[
    kinds,
    factTemplate({ id: 'T13.true-about-a-table', conceptId: 'c2', difficulty: 'easy', about: 'a simplex table', facts: TABLE_FACTS, hints: ['Think of the first table, in which nothing is made yet.'] }),
    statementsTemplate({ id: 'T13.three-statements-on-the-dual', conceptId: 'c6', difficulty: 'medium', about: 'a linear programme (a maximum with “no more than” limits, unless something else is said) and its dual', facts: DUAL_FACTS, hints: ['Products become limits, and limits become prices.'] }),
    sceneTemplate({ id: 'T13.advice-from-a-last-table', conceptId: 'c7', difficulty: 'complex', scenes: SCENES, hints: ['Is the figure a quantity, or a value for one more unit?'] }),
    special,
  ].map((t) => twoMarks(t)),
  tfTemplate({ id: 'T13.tf-table', conceptId: 'c2', difficulty: 'easy', facts: TABLE_FACTS, hints: ['Think of the first table, in which nothing is made yet.'] }),
  tfTemplate({ id: 'T13.tf-dual', conceptId: 'c6', difficulty: 'medium', facts: DUAL_FACTS, hints: ['Products become limits, and limits become prices.'] }),
];
