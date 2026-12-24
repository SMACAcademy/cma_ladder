/** T12 word templates: the parts of a model, what the method takes for granted, the graph, slack, and advice on whole cases. */
import type { Template } from '../api';
import { classifyTemplate, err, fact, factTemplate, item, sceneTemplate, statementsTemplate, tfTemplate, type Fact, type Scene } from '../C/costing.shared';
import { twoMarks } from './T12.shared';

type Part = 'choice' | 'aim' | 'limit' | 'zero' | 'given';
const parts = classifyTemplate<Part>({
  id: 'T12.part-of-the-model',
  conceptId: 'c1',
  difficulty: 'easy',
  cats: {
    choice: { label: 'A decision variable', means: 'A decision variable is an unknown quantity that the firm is free to choose.' },
    aim: { label: 'The objective', means: 'The objective says what is to be made as high or as low as possible.' },
    limit: { label: 'A constraint', means: 'A constraint is a restriction that the plan has to keep.' },
    zero: { label: 'A non-negativity condition', means: 'This condition only keeps quantities from falling below nil.' },
    given: { label: 'A given coefficient', means: 'A coefficient is a known figure for one unit, which the plan cannot change.' },
  },
  ask: 'Which part of a linear programme is this?',
  hints: ['Is it chosen, wanted, restricted, or simply known?'],
  items: [
    item('A printer writes: “Let x be the number of calendars to be printed in May.”', 'choice', 'given', 'The number of calendars is what the printer has to decide.'),
    item('A dairy asks how many litres of milk should go into curd this week. It calls this quantity y.', 'choice', 'aim', 'The litres for curd are open. The model will find them.'),
    item('A bus firm will let the model say how many old buses to run each day.', 'choice', 'limit', 'The number of old buses is chosen by the model.'),
    item('A potter writes: “Make 60x + 45y as high as possible.”', 'aim', 'limit', 'It says what the potter wants most of.'),
    item('A hospital kitchen wants the cost of a meal, 8x + 11y, to be as low as it can be.', 'aim', 'limit', 'It names the figure to be made lowest.'),
    item('A courier wants to deliver all parcels with the fewest kilometres, 12x + 9y.', 'aim', 'given', 'Kilometres are to be kept as low as possible.'),
    item('A tailor has 200 sewing hours in the week: 3x + 2y ≤ 200.', 'limit', 'aim', 'No plan may take more hours than there are.'),
    item('A feed must hold at least 90 units of protein: 4x + 6y ≥ 90.', 'limit', 'aim', 'A mix with less protein is not allowed.'),
    item('A shop will take no more than 80 stools from a carpenter: y ≤ 80.', 'limit', 'zero', 'The market sets a ceiling on y.'),
    item('A planner adds the line “x ≥ 0, y ≥ 0” at the end of the model.', 'zero', 'limit', 'It rules out a plan with fewer than no units.'),
    item('A student asks why the model says that the number of cakes may not be −20.', 'zero', 'limit', 'Quantities below nil have no meaning, and this condition shuts them out.'),
    item('In a graph, a rule keeps all plans to the right of the Y axis and above the X axis.', 'zero', 'limit', 'This is what x ≥ 0 and y ≥ 0 say.'),
    item('The cost office reports that one lamp contributes ₹ 35. The figure stands before x in the model.', 'given', 'choice', 'The contribution of a lamp is known before the plan is made.'),
    item('A belt takes 2 hours of stitching. This figure stands before y in one of the lines.', 'given', 'choice', 'The hours for one belt are a known rate.'),
    item('A supervisor measures that a tray needs 0.4 kg of steel, and the figure goes into the model.', 'given', 'limit', 'It is a rate for one unit. The steel in store sets the limit.'),
  ],
});

const LP_FACTS: Fact[] = [
  fact('Linear programming takes it that ten units use ten times what one unit uses.', 'Linear programming allows for a use per unit that falls as more units are made.', 'Every relation in the model is a straight line, so use and contribution grow in proportion.'),
  fact('Linear programming takes the figures of the model as known for certain.', 'Linear programming works with the chance that each figure may turn out higher or lower.', 'Hours, costs and contributions enter as fixed numbers. Doubts about them are tested afterwards.'),
  fact('A linear programme may give a best plan with fractions, such as 12.5 units.', 'The best plan of a linear programme always comes out in whole units.', 'Quantities may take any value. If only whole units make sense, another method, integer programming, is needed.'),
  fact('An ordinary linear programme has one objective.', 'An ordinary linear programme can make several objectives best at once.', 'A plan can be the best for profit and not for some other aim, so one of them has to be chosen.'),
  fact('The objective of a linear programme may be to make a cost as low as possible.', 'The objective of a linear programme is always to make a profit as high as possible.', 'Diets, blends and transport are problems of least cost.'),
  fact('A linear programme needs at least one choice between ways of using scarce means.', 'A linear programme is useful even if there is only one possible plan.', 'If the means have one use only, there is nothing to decide.'),
  fact('The total use of a resource is the sum of what the products use one by one.', 'The total use of a resource falls when two products are made together.', 'The model adds up the uses. A saving from making things together has no place in it.'),
  fact('The graph method suits problems with two decision variables.', 'The graph method suits problems with any number of decision variables.', 'A sheet of paper has two axes. With more variables the simplex method is used.'),
  fact('Fixed costs that no plan can change are left out of the objective.', 'Fixed costs that no plan can change are shared among the units in the objective.', 'They lower the profit of every plan by the same amount, so they do not affect the choice.'),
  fact('The coefficients of a linear programme stay the same during the period planned.', 'The coefficients of a linear programme change as the plan is carried out.', 'The model describes one period with one set of figures. A new period may need a new model.'),
];

const GRAPH_FACTS: Fact[] = [
  fact('A “≤” limit with positive coefficients leaves the points on its line and on the side of the origin.', 'A “≤” limit with positive coefficients leaves only the points that lie on its line.', 'The plan may use less than there is, so points below the line are allowed too.'),
  fact('The feasible region holds the plans that keep every limit.', 'The feasible region holds the plans that keep at least one limit.', 'A plan that breaks a single limit cannot be carried out.'),
  fact('A limit “x ≤ 50” is drawn as a line that runs upwards, side by side with the Y axis.', 'A limit “x ≤ 50” is drawn as a line that slopes from one axis to the other.', 'It says nothing about y, so the line has x = 50 at every height.'),
  fact('To find the end of a line on the X axis, put y at nil.', 'To find the end of a line on the X axis, put x at nil.', 'Along the X axis nothing of y is made.'),
  fact('With two “≥” needs, the feasible region lies away from the origin.', 'With two “≥” needs, the feasible region holds the origin.', 'At the origin nothing is bought, so no need would be met.'),
  fact('The origin helps to find the side of a line that keeps its limit.', 'The side of a line that keeps its limit cannot be found without the objective.', 'Put x = 0 and y = 0 into the limit. If it holds, the side of the origin is the right one.'),
  fact('If there is one best plan only, it lies at a corner of the feasible region.', 'If there is one best plan only, it lies in the middle of the feasible region.', 'From an inside point the plan can still be moved in a direction that raises Z.'),
  fact('Lines that join plans of equal contribution all have the same slope.', 'Lines that join plans of equal contribution get steeper as the contribution rises.', 'The slope depends on the two contributions per unit only. A higher total moves the line, and does not turn it.'),
  fact('The crossing of two lines is a corner only if it keeps all the other limits.', 'The crossing of any two lines is a corner of the feasible region.', 'It may lie beyond a third line, where no plan is allowed.'),
];

const SPARE_FACTS: Fact[] = [
  fact('Slack is the part of a “≤” limit that a plan does not use.', 'Slack is what a plan takes beyond a “≤” limit.', 'A feasible plan never takes more than there is, so slack is nil or more.'),
  fact('Surplus is what a plan gives above a “≥” limit.', 'Surplus is what a plan falls short of a “≥” limit.', 'A feasible plan never falls short, so surplus is nil or more.'),
  fact('A limit is binding at a plan if the plan uses all of it.', 'A limit is binding at a plan if the plan leaves some of it unused.', 'Then neither slack nor surplus is left, and the point lies on the line.'),
  fact('A redundant limit can be left out without changing the feasible region.', 'A redundant limit is one that makes the feasible region disappear.', 'The other limits already rule out every plan that it would rule out.'),
  fact('More of a resource that has slack in the best plan does not raise the contribution.', 'More of a resource that has slack in the best plan raises the contribution.', 'Some of it is unused already, so an extra unit would lie idle too.'),
  fact('If the profit line has the slope of an edge at the best corner, there are many best plans.', 'If the profit line has the slope of an edge at the best corner, there is no best plan.', 'Both ends of the edge, and all plans between them, earn the same highest contribution.'),
  fact('Limits that contradict each other leave no feasible region.', 'Limits that contradict each other leave many equally good plans.', 'No point can keep them all, so there is no plan to compare.'),
  fact('An open region can still have a plan of least cost.', 'An open region can never have a best plan of any kind.', 'Costs rise as one goes outwards, so the cheapest plan lies at a corner near the origin.'),
  fact('A profit that could grow without end shows that a limit was forgotten.', 'A profit that could grow without end shows that the firm should make all it can.', 'No firm has endless hours, material or buyers. The model is not complete.'),
];

const wrong = (value: string, mistake: string, why: string, key?: true) => err(value, mistake, why, key);
const SCENES: Scene[] = [
  {
    stem: 'A bakery planned with a graph and got 42.5 cakes and 30 pies as the best plan. It sells whole cakes only. What should it do?',
    correct: 'Test whole plans near that corner against every limit',
    wrong: [
      wrong('Bake 43 cakes and 30 pies, as rounding is always safe', 'Rounded up without a test.', 'The corner uses some limits in full, so half a cake more may break one of them.', true),
      wrong('Reject the graph, as a best plan never has fractions', 'Took fractions for a mistake.', 'Linear programmes allow fractions, and the corner may be quite right.'),
      wrong('Bake cakes only, since the pies cause the fraction', 'Dropped a product to avoid a fraction.', 'That would leave the best corner altogether.'),
    ],
    why: 'The model treats quantities as if they could be divided. For whole units, the plans around the corner have to be tested, and the best one that keeps the limits is taken.',
  },
  {
    stem: 'A model of a toy firm says that profit can grow without end by making more kites. The clerk is delighted. What does the result tell the firm?',
    correct: 'A real limit, such as demand for kites, was left out',
    wrong: [
      wrong('The firm should make as many kites as it possibly can', 'Took the result as a plan.', 'It names no quantity at all, so there is nothing to carry out.', true),
      wrong('The limits contradict each other, so nothing is feasible', 'Confused two special cases.', 'Here there are too many feasible plans, not too few.'),
      wrong('Kites and other toys must be equally profitable to make', 'Took it for a case of many best plans.', 'That case has a highest profit. This one has none.'),
    ],
    why: 'Buyers, hours and material all come to an end somewhere. A result without end means that such a limit is missing from the model.',
  },
  {
    stem: 'A mill has promised 90 tonnes of flour in a week. Its limits on grain and hours allow 70 tonnes at most. The planner finds no feasible region. What is the right conclusion?',
    correct: 'One of the limits has to give way before a plan exists',
    wrong: [
      wrong('The mill should take the corner closest to the promise', 'Looked for a best corner where there is none.', 'Every point breaks at least one limit, so there is no corner to take.', true),
      wrong('Any plan is as good as any other while limits conflict', 'Confused no plan with many best plans.', 'No plan at all can be carried out as things stand.'),
      wrong('Profit is without end, as nothing holds the mill back', 'Confused two special cases.', 'The mill is held back too much, not too little.'),
    ],
    why: 'The promise and the resources contradict each other. The mill must find more grain or hours, or renegotiate the promise.',
  },
  {
    stem: 'In the best plan of a workshop, sawing hours are used up and 60 sanding hours are left. A manager wants to hire a second sander to raise profit. What is the best advice?',
    correct: 'Do not: sanding is not what holds the plan back',
    wrong: [
      wrong('Do so, since more hours of any kind widen the region', 'Took every limit as binding.', 'Hours that are left over already would only grow.', true),
      wrong('Do so, but only if the sander works for 60 hours', 'Read the slack as a shortage.', 'The 60 hours are free, not missing.'),
      wrong('Do not: sawing hours have a slack of 60 as well', 'Mixed up the two resources.', 'Sawing hours are used up, so they have no slack.'),
    ],
    why: 'A limit with slack does not touch the best corner. Moving it outwards leaves the best plan where it is.',
  },
  {
    stem: 'A farm buys two feeds so that cattle get enough of three nutrients at the lowest cost. A trainee shades the region between the origin and the lines. What went wrong?',
    correct: 'Needs are minimums, so the region lies beyond the lines',
    wrong: [
      wrong('Nothing: a feasible region always holds the origin', 'Took every limit as “≤”.', 'At the origin no feed is bought, and the cattle get nothing.', true),
      wrong('Three lines were drawn, but two feeds allow only two', 'Tied the number of limits to the number of variables.', 'Two variables may have any number of limits.'),
      wrong('Problems of least cost cannot be shown on a graph', 'Thought that the graph serves profit only.', 'With two variables, costs can be treated in the same way.'),
    ],
    why: 'Each nutrient has a “≥” limit. Plans on the far side of all three lines meet the needs, and the cheapest corner is on the edge that faces the origin.',
  },
  {
    stem: 'A firm finds that two corners, 40 bags with 30 belts and 60 bags with 10 belts, earn the same highest contribution. Which conclusion is right?',
    correct: '50 bags with 20 belts would earn just as much',
    wrong: [
      wrong('Only the two corners are best; plans between earn less', 'Took the best plans as two single points.', 'The edge between the corners is itself a line of equal contribution.', true),
      wrong('The model must be wrong, as it should have one answer', 'Expected one best plan in every case.', 'Many best plans are possible, and give the firm a free choice.'),
      wrong('The firm may combine both plans and earn twice as much', 'Added two plans up.', 'Each of them uses up the resources by itself.'),
    ],
    why: 'The plan of 50 and 20 lies midway on the edge. If both ends earn the same, so does every plan on the line between them.',
  },
  {
    stem: 'Quantity discounts mean that a mixing plant pays less per kg the more it buys. A consultant puts the lowest price of the list into a linear programme for every quantity. What is the main objection?',
    correct: 'Cost is then not in proportion to the quantity bought',
    wrong: [
      wrong('A linear programme can deal with profits, not costs', 'Limited the method to profits.', 'Least cost is a common objective.', true),
      wrong('Prices of raw material have no place in the objective', 'Left out a variable cost.', 'The cost of material rises with the quantity, so it belongs there.'),
      wrong('The programme would need a graph with three axes', 'Confused prices with variables.', 'The number of variables does not change with the price list.'),
    ],
    why: 'The method takes a fixed cost for each kg. With discounts the cost per kg depends on the plan, and small purchases would be priced too low.',
  },
  {
    stem: 'A sales manager wants the highest contribution. The works manager wants the fewest overtime hours. Both ask for one linear programme that makes each of these the best. What should the planner answer?',
    correct: 'Choose one as the objective, and write the other as a limit',
    wrong: [
      wrong('Add rupees and hours together and maximise the total', 'Added two things that have no common unit.', 'More hours would then count as something good.', true),
      wrong('Run it once, since the best plan is best for every aim', 'Took one best plan as best in all respects.', 'The plan with the highest contribution may need the most overtime.'),
      wrong('Refuse, as overtime cannot be put into a linear model', 'Thought that overtime does not fit in.', 'Hours are in proportion to output, so they fit in well.'),
    ],
    why: 'An ordinary linear programme has a single objective. A second aim can enter as a limit, such as “no more than 40 hours of overtime”.',
  },
  {
    stem: 'A graph shows the best plan where the lines for oven hours and flour cross. The line for sugar passes well outside the region. Which figure could change without moving the best plan?',
    correct: 'The sugar in store, if it falls by a little',
    wrong: [
      wrong('The oven hours, if they fall by a little', 'Moved a binding limit.', 'The best corner lies on this line and would move with it.', true),
      wrong('The flour in store, if it rises by a little', 'Moved a binding limit.', 'The best corner lies on this line and would move with it.'),
      wrong('None, as each limit has a share in the plan', 'Took a redundant limit as binding.', 'The sugar line does not touch the region at all.'),
    ],
    why: 'Only the two lines that cross at the best corner fix it. Sugar has slack, so a small change there makes no difference.',
  },
  {
    stem: 'A poultry farm looks for the cheapest feed that meets two needs. The region on the graph has no end on the outside. A trainee reports that there is no best plan. What is right?',
    correct: 'There is one, at a corner on the side that faces the origin',
    wrong: [
      wrong('There is none, as an open region never has a best plan', 'Took every open region for a case without end.', 'The region is open where costs rise. The lowest cost lies on the other side.', true),
      wrong('There is one, at the point farthest away from the origin', 'Looked for the highest cost.', 'Far out, more feed is bought than the needs ask for.'),
      wrong('There is one, at the origin, where nothing is spent at all', 'Forgot the needs.', 'Without feed, neither need is met, so the origin is not in the region.'),
    ],
    why: 'An open region has no best plan only if the objective improves in the open direction. A cost rises there, so the cheapest corner is on the near side.',
  },
  {
    stem: 'A planner reads the best corner off a hand-drawn graph as about 34 chairs and 21 tables. The lines are thick, and the scale is small. How should the plan be made exact?',
    correct: 'Solve the equations of the two lines that cross there',
    wrong: [
      wrong('Take the reading, as a graph always gives exact figures', 'Trusted the drawing too far.', 'A thick line and a small scale can hide an error of a unit or two.', true),
      wrong('Take the point midway between the two nearest corners', 'Moved away from the corner.', 'That is another plan, and it is no better than the better corner.'),
      wrong('Solve the equation of the profit line for x and for y', 'Used one equation for two unknowns.', 'The profit line holds endless plans, and only one of them is this corner.'),
    ],
    why: 'The graph shows which two lines cross at the best corner. Their two equations then give the exact quantities.',
  },
  {
    stem: 'A workshop has found its best plan for lamps and vases. Then the contribution of a lamp and that of a vase both rise by a tenth. The limits stay as they are. What happens?',
    correct: 'The best plan stays the same, and Z rises by a tenth',
    wrong: [
      wrong('The best plan moves outwards, and Z rises by a tenth', 'Moved the region with the contributions.', 'The region depends on the limits only, and these have not changed.', true),
      wrong('The best plan stays the same, and Z rises by a fifth', 'Added the two rises together.', 'Each part of Z grows by a tenth, so the total does too.'),
      wrong('The best plan has more of the product that earns more', 'Expected a new slope.', 'The slope is one contribution over the other. If both rise by a tenth, it is unchanged.'),
    ],
    why: 'The profit line keeps its slope, so it leaves the region at the same corner. Every plan is now worth a tenth more.',
  },
];

export const wordTemplates: Template[] = [
  ...[
    parts,
    factTemplate({ id: 'T12.true-about-the-method', conceptId: 'c1', difficulty: 'easy', about: 'linear programming', facts: LP_FACTS, hints: ['What does a model made of straight lines take for granted?'] }),
    factTemplate({ id: 'T12.true-about-the-graph', conceptId: 'c3', difficulty: 'medium', about: 'the graph of a linear programme', facts: GRAPH_FACTS, hints: ['Draw a small sketch and test each statement on it.'] }),
    statementsTemplate({ id: 'T12.three-statements-on-limits', conceptId: 'c6', difficulty: 'medium', about: 'the limits of a linear programme', facts: SPARE_FACTS, hints: ['Ask for each statement where the point would lie on the graph.'] }),
    sceneTemplate({ id: 'T12.reading-a-result', conceptId: 'c7', difficulty: 'complex', scenes: SCENES, hints: ['What does the graph look like in this case?'] }),
  ].map((t) => twoMarks(t)),
  tfTemplate({ id: 'T12.tf-method', conceptId: 'c1', difficulty: 'easy', facts: LP_FACTS, hints: ['Think of a model in which every line is straight.'] }),
  tfTemplate({ id: 'T12.tf-limits', conceptId: 'c6', difficulty: 'medium', facts: SPARE_FACTS, hints: ['Where would the plan lie on the graph?'] }),
];
