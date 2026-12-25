/** N01 word templates: what a linear model takes for granted, where it is used, regions and their corners, and advice drawn from a result. */
import type { Template } from '../api';
import { classifyTemplate, err, fact, factTemplate, item, matchTemplate, sceneTemplate, statementsTemplate, tfTemplate, type Fact, type Scene } from '../C/costing.shared';
import { twoMarks } from './N01.shared';

type Rule = 'proportion' | 'sum' | 'parts' | 'known';
const broken = classifyTemplate<Rule>({
  id: 'N01.assumption-that-fails',
  conceptId: 'c1',
  difficulty: 'easy',
  ask: 'Which assumption of linear programming fails here?',
  hints: ['Is the trouble the quantity of one product, two products together, a fraction, or a figure that nobody knows?'],
  cats: {
    proportion: { label: 'Proportionality', means: 'Proportionality fails when cost, time or worth per unit changes with the quantity of the product.' },
    sum: { label: 'Additivity', means: 'Additivity (adding up) fails when two products together use or earn something else than the sum of each alone.' },
    parts: { label: 'Divisibility', means: 'Divisibility fails when only whole units make sense.' },
    known: { label: 'Certainty', means: 'Certainty fails when a figure of the model is not known or may change in the period.' },
  },
  items: [
    item('A mill pays ₹ 60 a kg for yarn, but only ₹ 52 for each kg above 500.', 'proportion', 'known', 'The cost of a kg depends on how many kg are bought.'),
    item('The first hundred gowns take 3 hours each. Later ones take 2 hours, as the workers get used to them.', 'proportion', 'known', 'The hours for a gown fall as more gowns are made.'),
    item('Each extra advertisement in the same paper reaches fewer new readers than the one before.', 'proportion', 'sum', 'Ten advertisements do not reach ten times the readers of one.'),
    item('To sell more than 80 lamps a week, a shop must cut the price of every lamp.', 'proportion', 'known', 'The contribution of a lamp changes with the number sold.'),
    item('Rolls and buns share one oven. When both are baked on the same day, an hour is lost for changing the heat.', 'sum', 'proportion', 'Together the two take an hour more than the sum of each alone.'),
    item('A dye works uses the rinse water of light cloth again for dark cloth. This happens only if it makes both.', 'sum', 'proportion', 'The two cloths together use less water than the sum of each alone.'),
    item('A shop finds that each printer it sells brings buyers for its ink, and so changes what the ink earns.', 'sum', 'known', 'The contribution of one product depends on how much of the other is sold.'),
    item('A tea firm’s new brand takes a part of its buyers from its old brand.', 'sum', 'proportion', 'What both brands earn is less than the sum of what each would earn alone.'),
    item('An airline plans how many aircraft to buy, and the model answers 3.4.', 'parts', 'known', 'No airline can buy four tenths of an aircraft.'),
    item('A firm decides whether to build 0, 1 or 2 warehouses. The graph gives 1.6.', 'parts', 'known', 'Only whole warehouses can be built.'),
    item('A shipyard has room for a few large boats a year. The best plan is 2.5 ferries.', 'parts', 'proportion', 'Half a ferry cannot be sold, and with such small numbers rounding changes a lot.'),
    item('A farm plans its crops in spring. What a tonne will earn depends on the rain and on the price at harvest.', 'known', 'proportion', 'The worth of a tonne is not known when the plan is made.'),
    item('A trader imports lenses. The rupee cost of a lens moves with the exchange rate during the quarter.', 'known', 'proportion', 'The cost changes for a reason outside the plan.'),
    item('Nobody can say how many hours the new alloy will take, as it has never been cast.', 'known', 'sum', 'A coefficient of the model is unknown.'),
  ],
});

const MODELS: Fact[] = [
  fact('Each linear programme has decision variables, one objective and constraints.', 'Each linear programme has decision variables and constraints, but no objective.', 'Without an objective, no plan could be called better than another.'),
  fact('A linear programme helps to choose the best use of scarce means that have other uses.', 'A linear programme helps only where every resource has a single use.', 'If a resource had one use only, there would be nothing to choose.'),
  fact('A model leaves out details that do not matter for the decision.', 'A model must hold every detail of the real firm.', 'A model is a simple picture. It is cheaper and safer to try plans on it than on the firm.'),
  fact('A linear programme can show which resource is the bottleneck.', 'A linear programme hides which resource is the bottleneck.', 'The limits that the best plan uses in full are the ones that hold the firm back.'),
  fact('If a figure changes, the best plan has to be tested again.', 'If a figure changes, the best plan stays the best.', 'The plan was worked out from the old figures. It may or may not remain the best.'),
  fact('Two aims that pull against each other cannot both be the objective of one linear programme.', 'Two aims that pull against each other can both be the objective of one linear programme.', 'One aim becomes the objective, and the other may enter as a limit. Goal programming can handle several aims.'),
  fact('An equation in the model allows neither more nor less.', 'An equation in the model allows less, but not more.', 'An exact order of 90 units is x + y = 90.'),
  fact('The same method serves for a highest profit and for a lowest cost.', 'The method serves for a highest profit, but not for a lowest cost.', 'Product mix is a common case of the first, and blending or transport of the second.'),
  fact('The number of variables and of constraints must be finite.', 'The number of variables must be the same as the number of constraints.', 'Finite means that they can be counted and listed. The two numbers need not be equal: two products may face five limits.'),
  fact('A linear programme takes no account of chance by itself.', 'A linear programme weighs each figure with its chance by itself.', 'All figures count as known. Doubt is met by solving the problem again with other figures.'),
  fact('Quantities below nil are ruled out by a condition of their own.', 'Quantities below nil are ruled out by the objective.', 'This is the non-negativity condition, x ≥ 0 and y ≥ 0.'),
  fact('A resource that cannot be written as a straight line of the variables breaks the model.', 'A resource that cannot be written as a straight line of the variables is entered as it is.', 'Objective and constraints must all be linear.'),
];
const trueModels = factTemplate({ id: 'N01.true-about-models', conceptId: 'c1', difficulty: 'easy', about: 'linear programming', facts: MODELS, hints: ['Think of a firm with too few hours and several products.'] });
const tfModels = tfTemplate({ id: 'N01.tf-models', conceptId: 'c1', difficulty: 'easy', facts: MODELS, hints: ['Think of a firm with too few hours and several products.'] });

const uses = matchTemplate({
  id: 'N01.what-the-unknowns-stand-for',
  conceptId: 'c1',
  difficulty: 'easy',
  intro: 'Match each use of linear programming with what its decision variables stand for.',
  heads: ['Use', 'The variables are'],
  hints: ['Ask what the planner is free to choose.'],
  pairs: [
    ['Product mix', 'Units of each product to be made'],
    ['Blending', 'Kg of each material in a batch'],
    ['Diet problem', 'Portions of each food in a day'],
    ['Transport problem', 'Loads on each road from store to buyer'],
    ['Media selection', 'Advertisements in each paper or channel'],
    ['Portfolio selection', 'Rupees put into each kind of investment'],
    ['Production scheduling', 'Units made in each month'],
    ['Staffing', 'Workers who start on each shift'],
    ['Farm planning', 'Hectares under each crop'],
    ['Make or buy', 'Parts made in the works and parts bought'],
    ['Cutting stock', 'Sheets cut to each pattern'],
  ],
});

const REGIONS: Fact[] = [
  fact('A feasible solution keeps every constraint, also the condition that nothing falls below nil.', 'A feasible solution keeps most of the constraints, and the best one keeps them all.', 'A plan that breaks one constraint cannot be carried out.'),
  fact('A line between any two points of the feasible region lies wholly in the region.', 'A line between two points of the feasible region may leave the region.', 'Such a region is called convex. Straight limits always give a convex region.'),
  fact('An equation among the constraints leaves at most a part of its own line as the feasible region.', 'An equation among the constraints leaves the whole area below its line.', 'Points beside the line do not keep the equation.'),
  fact('A constraint x + y ≥ 40 takes the corner at the origin away from the region.', 'A constraint x + y ≥ 40 keeps the origin in the region.', 'At the origin the sum is 0, which is less than 40.'),
  fact('With m equations in n unknowns, a basic solution sets n − m unknowns to nil.', 'With m equations in n unknowns, a basic solution sets m unknowns to nil.', 'The other m unknowns are then found from the m equations. This takes n above m.'),
  fact('Each basic feasible solution is a corner of the feasible region.', 'Each basic feasible solution lies inside the feasible region.', 'It lies where enough lines meet to fix the point, and it keeps all limits.'),
  fact('A basic solution is called degenerate if a basic variable stands at nil.', 'A basic solution is called degenerate if it breaks a constraint.', 'On a graph, more lines than needed then pass through the same corner.'),
  fact('To find a lowest cost with iso-cost lines, move the line towards the origin as far as the region allows.', 'To find a lowest cost with iso-cost lines, move the line away from the origin as far as the region allows.', 'All plans on one iso-cost line cost the same. Lines nearer to the origin cost less if both costs are above nil.'),
  fact('All feasible points lie in the first quadrant if no variable may fall below nil.', 'Feasible points may lie in any quadrant even if no variable may fall below nil.', 'In the first quadrant, both x and y are nil or more.'),
  fact('If a promise lies beyond the crossing of the ceilings, this crossing is no longer a corner of the region.', 'If a promise lies beyond the crossing of the ceilings, this crossing stays a corner of the region.', 'A plan at the crossing would break the promise.'),
  fact('A feasible region may be empty although each limit by itself can be kept.', 'If each limit by itself can be kept, there is a feasible region.', 'One and the same plan must keep all limits. Two of them may ask for opposite things.'),
  fact('A further constraint can only cut the feasible region or leave it as it is.', 'A further constraint can make the feasible region larger.', 'Each plan must now keep one rule more. No new plan becomes possible.'),
];
const trueRegions = factTemplate({ id: 'N01.true-about-regions', conceptId: 'c4', difficulty: 'medium', about: 'the feasible region', facts: REGIONS, hints: ['Draw two lines and test a point.'] });

const CASES: Fact[] = [
  fact('If a maximum has no feasible plan, higher contributions cannot give it one.', 'If a maximum has no feasible plan, higher contributions may give it one.', 'The constraints alone decide which plans are feasible. The objective only chooses among them.'),
  fact('Buying more of a resource can make a programme without a plan solvable.', 'A programme without a plan stays so whatever resource is added.', 'If hours are short for the promises, enough extra hours open a region.'),
  fact('In a programme with many best plans, each plan on the best edge has the same Z.', 'In a programme with many best plans, only the two corners of the best edge have the same Z.', 'The line of equal Z runs along the whole edge.'),
  fact('A limit can be binding and still cause a tie between two best plans.', 'A limit that is binding always gives a single best plan.', 'If the line of the objective runs side by side with the binding limit, all plans on that edge tie.'),
  fact('An objective side by side with a limit that is not binding at the best corner gives no tie there.', 'An objective side by side with any limit always gives many best plans.', 'The tie needs an edge that the line of the objective touches last.'),
  fact('An open region has a highest Z if Z falls in all open directions.', 'An open region never has a highest Z.', 'The direction of the objective decides, not the region alone.'),
  fact('A region that lets Z rise without end may still have a lowest Z.', 'A region that lets Z rise without end has no lowest Z either.', 'The region may be open on one side only. Towards the origin it can still end at a corner.'),
  fact('A redundant limit may start to bind when other limits are eased.', 'A redundant limit can never matter, whatever else changes.', 'With more sawing hours, for example, the packing hours may become the bottleneck.'),
  fact('If the lines of two limits run side by side, this alone gives no tie.', 'If the lines of two limits run side by side, there are always many best plans.', 'For a tie, the objective must have the slope of a limit. Two limits with the same slope do not matter for that.'),
  fact('A plan that is made up of two best corners, half of each, is a best plan too.', 'A plan that is made up of two best corners, half of each, earns less than either.', 'Z changes evenly between two plans. If it is the same at both ends, it is the same halfway.'),
  fact('The feasible region may be a single point.', 'A feasible region always holds more than one plan.', 'The limits may leave one plan only. This plan is then the best one as well.'),
  fact('A limit through the best corner may be redundant if two other lines already meet there.', 'A limit through the best corner always shapes the region.', 'It touches the region in this one point only. If it is left out, the region stays as it was.'),
];
const statements = statementsTemplate({ id: 'N01.three-statements-on-special-cases', conceptId: 'c6', difficulty: 'medium', about: 'special cases of linear programmes', facts: CASES, hints: ['Draw a small graph for each statement.'] });
const tfCases = tfTemplate({ id: 'N01.tf-special-cases', conceptId: 'c6', difficulty: 'medium', facts: CASES, hints: ['Draw a small graph for the statement.'] });

const ADVICE: Scene[] = [
  {
    stem: 'A mill has two best plans with the same contribution. Plan A runs night shifts, plan B does not. The model knows nothing of shifts. Neighbours have complained about noise at night. What should the planner report?',
    correct: 'Take plan B, as it earns the same and spares the neighbours',
    why: 'The two plans tie in the model, so a factor outside the model may decide. It costs nothing to respect the neighbours.',
    wrong: [
      err('Take plan A, as the corner found first is the true best plan', 'Took the order of the search for a reason.', 'Both plans earn the same. Which one was found first means nothing.', true),
      err('Take neither plan, as a tie shows that the model is wrong', 'Took a tie for a fault.', 'A tie is a normal result: the line of the objective runs along an edge.'),
      err('Ask for more night hours, as this breaks the tie', 'Changed the limits to get a single answer.', 'The firm needs a decision between two good plans, not other limits.'),
    ],
  },
  {
    stem: 'A foundry finds no plan that keeps all its limits. It has a fixed contract for 200 gears, a wish of the sales team for 150 brackets, and 900 hours. Which limit should it question first?',
    correct: 'The 150 brackets, as this is a wish and not a duty',
    why: 'When limits clash, one must give way. A wish can be cut without breaking a promise or buying hours.',
    wrong: [
      err('The 200 gears, as this is the largest figure', 'Looked at the size of the limit only.', 'The gears are fixed by contract. Breaking it may cost damages.', true),
      err('None of them, as limits may never be changed', 'Took all limits for laws of nature.', 'A firm sets some of its limits itself and can change them.'),
      err('The rule that no quantity falls below nil', 'Gave up the condition that must always hold.', 'Nobody can make −20 brackets. The answer would be useless.'),
    ],
  },
  {
    stem: 'A blender must keep ash “at most 9%”. Its trainee writes 6x + 14y ≤ 9 for x tonnes of one coal with 6% ash and y tonnes of another with 14%. The graph shows a tiny region near the origin. What is wrong?',
    correct: 'The right side must be 9% of all tonnes, x + y',
    why: 'A share is a share of the whole blend: 6x + 14y ≤ 9(x + y), or 5y ≤ 3x. The trainee fixed the total weight at one tonne.',
    wrong: [
      err('The sign must be ≥, as the ash must reach 9%', 'Turned a ceiling into a floor.', '“At most” is a ceiling, so ≤ is right.', true),
      err('The figures of x and y must change places', 'Exchanged the two coals.', 'x is the coal with 6% ash, so 6 stands before x.'),
      err('The limit must be left out, as shares are not linear', 'Thought that a share cannot be written as a line.', 'It can: bring all terms with x and y together.'),
    ],
  },
  {
    stem: 'A two-month plan makes 80 beds more in June than June sells. The works manager calls this a mistake of the model: “We should make what we sell.” July is short of hours. What is the best reply?',
    correct: 'The beds made early meet part of July’s demand',
    why: 'July cannot make all it sells. The stock carries June’s spare hours into July, and its storage cost is in the objective.',
    wrong: [
      err('Each month must be planned as a problem of its own', 'Cut the link between the months.', 'Alone, July has no feasible plan. The stock is what joins the two months.', true),
      err('The model should not charge for storage', 'Blamed the storage cost.', 'Without it, the model would build stock too freely.'),
      err('The beds should be sold in June at a lower price', 'Changed the demand that was given.', 'Then July’s promises could not be kept.'),
    ],
  },
  {
    stem: 'A sales head has asked for “at least 60 scooters”, so that the brand is seen. The best plan with this limit earns ₹ 45,000 less than without it. How should the planner use this figure?',
    correct: 'Ask whether being seen is worth ₹ 45,000 to the firm',
    why: 'The model cannot value the brand. It can show the price of the wish, and the managers then decide.',
    wrong: [
      err('Drop the limit, as it lowers the contribution', 'Let the model decide what it does not know.', 'The limit stands for something of value that is not in the objective.', true),
      err('Keep the limit, as the model has accepted it', 'Took a feasible plan for a good one.', 'That a plan exists does not show that the wish is worth its price.'),
      err('Add ₹ 45,000 to the contribution of the scooters', 'Hid the cost of the wish in another figure.', 'The scooters do not earn this money.'),
    ],
  },
  {
    stem: 'A bus body builder gets 6.5 coaches and 3.2 vans as the best plan. The foreman wants to build 7 coaches and 4 vans, “to be on the safe side”. What should be said?',
    correct: 'Test the plan in the limits, as rounding up may break them',
    why: 'At the best corner, the binding limits are used up. A rounded-up plan asks for more than there is, unless another limit has room.',
    wrong: [
      err('Agree, as more coaches and vans always earn more', 'Forgot the limits.', 'They earn more only if they can be built.', true),
      err('Build 6 coaches and 3 vans, as rounding down is always best', 'Took a feasible plan for the best whole plan.', 'Rounding down keeps ≤ limits, but another whole plan may earn more.'),
      err('Build 6.5 coaches and 3.2 vans, as the graph says', 'Used fractions of a coach.', 'Only whole coaches can be delivered.'),
    ],
  },
  {
    stem: 'A juice maker plans with last year’s hours and prices. The plan sits on a corner where a small rise in the price of pulp would make the other corner best. What is the wisest step?',
    correct: 'Work out at which pulp price the plan should change',
    why: 'All figures are taken as known, but the pulp price is not. The turning point tells the firm when to act.',
    wrong: [
      err('Trust the plan, as a graph gives an exact answer', 'Took an exact method for exact figures.', 'The answer is only as good as the prices that went in.', true),
      err('Make the mean of the two corner plans in any case', 'Split the difference without a reason.', 'A plan between the corners is as good only at the turning point itself.'),
      err('Give up the model, as prices are never certain', 'Threw away a useful tool.', 'The model can be solved again for several prices.'),
    ],
  },
  {
    stem: 'A model for a paint firm shows a profit without end from thinner paint. Its limits are pigment, which thinner paint does not use, and nothing else. Which question helps most?',
    correct: 'Which limit on oil, hours or buyers was forgotten?',
    why: 'An endless profit cannot be real. Something that thinner paint uses, or the number of buyers, is missing.',
    wrong: [
      err('How fast can the firm raise its output of thinner paint?', 'Believed the endless profit.', 'The model says nothing true here until its missing limit is found.', true),
      err('Which two limits of the model exclude each other?', 'Took “no end” for “no plan”.', 'Limits that exclude each other leave no plan. Here there are too many.'),
      err('Can the pigment be bought at a lower price?', 'Looked at a resource that this paint does not use.', 'The price of pigment has no bearing on thinner paint.'),
    ],
  },
  {
    stem: 'An advertiser counts readers: 3,000 for each notice in paper P and 2,000 in paper Q. The best plan is 12 notices in P. A colleague says that most readers would see the same notice twelve times. What does this mean for the model?',
    correct: 'The reach per notice falls, so the objective is not linear',
    why: 'The model adds 3,000 new readers for each notice. If the same people read it, later notices add fewer. A ceiling on notices per paper is a simple cure.',
    wrong: [
      err('The model is right, as 12 × 3,000 is 36,000 readers', 'Counted the same readers many times.', 'These are contacts, not different readers.', true),
      err('Paper Q should be left out, as its reach is lower', 'Compared the papers by one figure.', 'Paper Q may reach people whom P does not reach.'),
      err('The notices must be made cheaper to balance the loss', 'Changed the cost to cure the reach.', 'The fault lies in the count of readers.'),
    ],
  },
  {
    stem: 'A hospital kitchen looks for the cheapest meal that meets four needs. The answer is a meal of lentils and bran only, and patients will not eat it. What should be done with the model?',
    correct: 'Add limits for taste, such as at most 200 g of bran',
    why: 'The model finds the cheapest plan that keeps its limits. What patients accept must be written as a limit too.',
    wrong: [
      err('Drop one need, so that the meal gets better', 'Eased a limit that has nothing to do with taste.', 'Fewer needs may make the meal even plainer.', true),
      err('Maximise the cost, as dear meals taste better', 'Turned the objective round.', 'The dearest meal is no better aim than the cheapest.'),
      err('Serve the meal, as no other meal is feasible', 'Took the cheapest plan for the only one.', 'There are many feasible meals. They only cost more.'),
    ],
  },
  {
    stem: 'A graph gives 40 looms and 25 frames. The best corner lies where cutting hours and the promise to a dealer meet. Where should the firm look if it wants to earn more?',
    correct: 'At more cutting hours, or a smaller promise to the dealer',
    why: 'Only the limits that meet at the best corner hold the plan back. Easing others changes nothing.',
    wrong: [
      err('At more of the resource with the most hours left', 'Eased a limit that does not bind.', 'Hours that are left over already lie idle.', true),
      err('At a larger promise to the dealer, as this sells more', 'Tightened a limit that already hurts.', 'A larger promise moves the plan further from what the firm would choose.'),
      err('At all limits by the same amount, to keep the balance', 'Spent money on limits that do not bind.', 'Money for idle resources is wasted.'),
    ],
  },
  {
    stem: 'A trader solves a transport plan with two depots and three buyers by a graph, although six roads are open. A clerk says that a graph can hold only two unknowns, so the plan must be wrong. What is right?',
    correct: 'The needs and stocks fix the other four roads',
    why: 'All stock goes out and each buyer gets just its need. So four roads follow from the loads on two of them.',
    wrong: [
      err('The clerk is right, and six axes would be needed', 'Counted the roads and not the free choices.', 'The equations leave two free choices.', true),
      err('The other four roads carry no loads in such a plan', 'Set the other roads to nil.', 'They carry what is left, and this can be a lot.'),
      err('The plan is right only if all six roads cost the same', 'Brought the freight into the count of unknowns.', 'The freight decides which plan is best, not how many choices there are.'),
    ],
  },
];
const advice = sceneTemplate({ id: 'N01.advice-from-a-result', conceptId: 'c7', difficulty: 'complex', scenes: ADVICE, hints: ['What does the model know, and what does it not know?', 'Which limits hold the plan back?'] });

export const wordTemplates: Template[] = [...[broken, trueModels, uses, trueRegions, statements, advice].map(twoMarks), ...[tfModels, tfCases].map(twoMarks)];
