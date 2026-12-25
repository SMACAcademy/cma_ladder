/** N15 word templates: slopes with two goods, how goods are linked, the terms of the Lagrange method, and how far the multiplier can be trusted. */
import type { Template } from '../api';
import { classifyTemplate, err, fact, factTemplate, item, matchTemplate, sceneTemplate, statementsTemplate, tfTemplate, type Fact, type Scene } from '../C/costing.shared';
import { twoMarks } from './N15.shared';

const TWO: Fact[] = [
  fact('For a partial derivative, all other unknowns are held still.', 'For a partial derivative, all unknowns change at the same time.', 'It answers the question what happens if only one number changes.'),
  fact('At the top of a smooth profit function of two goods, both partial derivatives are nil.', 'At the top of a smooth profit function of two goods, one partial derivative is nil and the other is as high as possible.', 'If one of them were not nil, a change of that good alone would raise profit.'),
  fact('Two negative second derivatives alone do not prove a top.', 'Two negative second derivatives alone prove a top.', 'They look at each good alone. If both change together, a strong link may still lift profit.'),
  fact('At a saddle point, profit rises in one direction and falls in another.', 'At a saddle point, profit falls in every direction.', 'It is like a mountain pass: the lowest point of the ridge and the highest point of the road.'),
  fact('If the test figure D is negative at a level point, the point is a saddle.', 'If the test figure D is negative at a level point, the point is a top.', 'D is the product of the two second derivatives less the square of the mixed one. Below nil, it means that the link is stronger than the two bends of the single goods.'),
  fact('If the test figure D is nil at a level point, the test does not decide.', 'If the test figure D is nil at a level point, the point is a bottom.', 'The point may then be of any kind. The values around it must be looked at.'),
  fact('A term with xy in the profit function links the two goods.', 'A term with x² in the profit function links the two goods.', 'With xy, the slope for x holds y. So what a further unit of one good brings depends on the other.'),
  fact('If the profit function has no term with xy, each good can be planned alone, as long as nothing is scarce.', 'If the profit function has no term with xy, the firm should make only one of the two goods.', 'Without a link, the slope for each good holds only its own number. A shared limit would tie them together again.'),
  fact('If the test figure D is above nil at a level point, the sign of either second derivative tells a top from a bottom.', 'If the test figure D is above nil at a level point, the point is always a top.', 'With D above nil, both second derivatives have the same sign: minus for a top, plus for a bottom.'),
];
const two = factTemplate({ id: 'N15.true-about-two-unknowns', conceptId: 'c3', difficulty: 'easy', about: 'functions of two unknowns', facts: TWO, hints: ['Picture a hill. In how many directions can you walk from its top?'] });

const linked = classifyTemplate<'lower' | 'higher' | 'none' | 'limit'>({
  id: 'N15.how-goods-are-linked',
  conceptId: 'c2',
  difficulty: 'easy',
  ask: 'More units of the first good are to be made. What does this do to the profit that one more unit of the second good brings?',
  hints: ['Ask what the first good does to the price or to the cost of the second.'],
  conventions: ['Nothing is scarce. The goods are linked only as the case says.'],
  cats: {
    lower: { label: 'It falls: the goods press on each other', means: 'The goods press on each other if more of one lowers the price of the other or raises its cost.' },
    higher: { label: 'It rises: the goods help each other', means: 'The goods help each other if more of one raises the price of the other or lowers its cost.' },
    none: { label: 'It stays: the goods are not linked', means: 'Without an effect on the price or the cost of the other good, there is no link.' },
    limit: { label: 'It cannot be told without the hours', means: 'Hours matter only if they are scarce, and here nothing is scarce.' },
  },
  items: [
    item('A bakery sells more brown bread. Many buyers then leave out the white bread, unless it becomes cheaper.', 'lower', 'none', 'More brown bread presses the price of white bread down.'),
    item('A tea house offers a second kind of ginger tea. Its guests choose one or the other.', 'lower', 'higher', 'The two teas take buyers from each other.'),
    item('A maker of razors sells more handles. Each handle needs blades of the same firm later on.', 'higher', 'lower', 'More handles raise what buyers pay for blades.'),
    item('A camera firm sells more cameras. Their owners want its lenses.', 'higher', 'none', 'More cameras lift the demand for lenses.'),
    item('A sawmill sells more planks. The sawdust, once dear to collect, now comes in full loads for its briquettes.', 'higher', 'lower', 'More planks make the raw material of a briquette cheaper.'),
    item('A dairy makes more butter. The skimmed milk that is left over makes its milk powder cheaper.', 'higher', 'lower', 'Butter and powder share a cost, so more of one lowers the cost of the other.'),
    item('A foundry casts more pump housings. The heat in the hall slows down the painting of gates, which then takes more paid time.', 'lower', 'higher', 'More housings raise the cost of a painted gate.'),
    item('A firm sells more umbrellas in Kerala. It also makes school desks for Punjab in another works.', 'none', 'lower', 'Buyers, works and materials have nothing in common.'),
    item('A printer sells more wedding cards. Its second line, bus tickets, goes to a transport board at a fixed price.', 'none', 'lower', 'Neither the price nor the cost of a ticket changes.'),
    item('A soap maker brings out a cheap bar. Buyers of its dear bar begin to change over.', 'lower', 'none', 'The dear bar can now be sold only at a lower price.'),
    item('A bicycle works sells more bicycles. Shops then order more of its child seats, even at a higher price.', 'higher', 'none', 'More bicycles raise the price that can be had for a seat.'),
    item('A nursery sells more mango saplings. It also hires out flower pots for weddings.', 'none', 'higher', 'Wedding hosts do not look at the number of saplings, and the pots cost the same.'),
    item('A mill spins more cotton yarn. Its orders for raw cotton raise the price that it pays for the cotton of its bandages.', 'lower', 'none', 'More yarn makes each bandage dearer to produce.'),
  ],
});

const terms = matchTemplate({
  id: 'N15.match-terms',
  conceptId: 'c6',
  difficulty: 'medium',
  intro: 'Match each term with its meaning.',
  heads: ['Term', 'Meaning'],
  hints: ['Begin with the function that is to be made as large as possible.'],
  pairs: [
    ['Objective function', 'The profit or cost that is to be made as high or as low as possible'],
    ['Constraint', 'A limit that every plan must keep, such as hours or money'],
    ['Decision variables', 'The numbers that the firm may choose'],
    ['Lagrange function', 'The objective plus λ times a bracket that is nil if the limit is kept'],
    ['Lagrange multiplier', 'What one more unit of the limit adds to the best result'],
    ['Partial derivative', 'The slope if one unknown changes and the others stand still'],
    ['Saddle point', 'A level point that is a top in one direction and a bottom in another'],
    ['Mixed second derivative', 'How the slope for one good changes with the number of the other'],
    ['Substitution method', 'The limit is solved for one unknown and put into the function'],
    ['Hessian determinant', 'The product of the two second derivatives less the square of the mixed one'],
  ],
});

const LAMBDA: Fact[] = [
  fact('A multiplier of nil means that the limit does not hold the firm back.', 'A multiplier of nil means that the plan brings no profit.', 'One more unit of the limit would not change the best result. The profit itself may be large.'),
  fact('The multiplier is the worth of a small change in the limit.', 'The multiplier is the worth of the whole limit.', 'It is a slope at the present limit. The first hours were worth far more than the last one.'),
  fact('If further hours cost less than the multiplier, some of them are worth buying.', 'If further hours cost less than the multiplier, any number of them is worth buying.', 'The first of them pay. Each further hour brings less, so the multiplier has to be worked out again.'),
  fact('If profit is in rupees and the limit in hours, the multiplier is in rupees an hour.', 'If profit is in rupees and the limit in hours, the multiplier is a plain number without any unit.', 'It says how many rupees one more hour adds to the best profit.'),
  fact('If the profit function changes, the multiplier must be worked out again.', 'Once found, the multiplier holds whatever happens to prices.', 'It comes from the slopes of the profit function, and these move with prices and costs.'),
  fact('Substitution and the Lagrange method lead to the same best plan.', 'The Lagrange method leads to a better plan than substitution.', 'Both look for the best point on the same limit. The Lagrange method also gives the worth of the limit.'),
  fact('A limit that is not used up needs no equation in the plan.', 'Every limit must be used up in the best plan.', 'If the best plan without the limit already fits into it, hours or money may stay over.'),
  fact('If a firm cannot buy more of the scarce hours, the multiplier still helps it to judge new uses for them.', 'If a firm cannot buy more of the scarce hours, the multiplier is of no use.', 'A new order must bring at least the multiplier for each hour that it takes from the present plan.'),
];
const limits = tfTemplate({ id: 'N15.tf-multiplier', conceptId: 'c7', difficulty: 'medium', facts: LAMBDA, hints: ['Think of one more hour, and of a hundred more.'] });

const METHOD: Fact[] = [
  fact('At the best plan under a limit of hours, the last hour brings the same in both goods.', 'At the best plan under a limit of hours, one more unit brings the same in both goods.', 'Goods may take different hours for a unit. If an hour brought more in one good, hours would move there.'),
  fact('In the Lagrange function, the bracket is nil for every plan that keeps the limit.', 'In the Lagrange function, the bracket is nil only at the best plan.', 'It is the limit written with everything on one side, so all plans on the limit make it nil.'),
  fact('The slope of the Lagrange function for λ gives the limit back.', 'The slope of the Lagrange function for λ gives the highest profit.', 'λ stands only before the bracket. Setting this slope to nil says that the bracket is nil.'),
  fact('For the lowest cost of a given output, each last rupee must bring the same output in every input.', 'For the lowest cost of a given output, the firm must buy the same quantity of every input.', 'Prices differ, and so do the slopes. What must be equal is output for the last rupee.'),
  fact('With two plants and one market, the marginal cost of both plants equals marginal revenue at the best plan.', 'With two plants and one market, each plant sets its own marginal revenue equal to its marginal cost.', 'There is only one marginal revenue, that of the whole quantity sold. Both plants are measured against it.'),
  fact('Three slopes are set to nil in the Lagrange method with two goods and one limit.', 'Two slopes are set to nil in the Lagrange method with two goods and one limit.', 'There are three unknowns: both goods and λ. Each gives one equation.'),
  fact('A level point of the Lagrange function still needs a second test.', 'A level point of the Lagrange function is always the best plan.', 'On the limit, profit may just as well be at its lowest there. A look at neighbours on the limit is enough to tell.'),
  fact('A fixed cost changes neither the best plan under a limit nor the multiplier.', 'A fixed cost raises the multiplier.', 'It has no slope, neither for the goods nor for the hours.'),
];
const method = statementsTemplate({ id: 'N15.three-statements-on-the-method', conceptId: 'c6', difficulty: 'complex', about: 'the best plan under a limit', facts: METHOD, hints: ['Ask what could still be moved to raise the result.'] });

const s = (stem: string, correct: string, why: string, ...wrong: Scene['wrong']): Scene => ({ stem, correct, why, wrong });
const USES: Scene[] = [
  s('A dye works has 200 hours a week. The multiplier is ₹ 500 an hour. The owner thinks of renting a hall with 200 more hours at ₹ 400 an hour, all or none, and expects a gain of 200 × ₹ 100. What is right?', 'Work out the best plan for 400 hours first', 'The multiplier holds for a few hours. With twice the hours, the worth of an hour may have fallen far below ₹ 400.',
    err('Rent the hall, as ₹ 500 is more than ₹ 400', 'Used the multiplier for a doubling of the limit.', 'It is the worth of the next hour and not of 200 more.', true), err('Do not rent, as the multiplier is above the price', 'Turned the comparison round.', 'An hour that brings more than it costs is welcome.'), err('Rent the hall, as fixed cost is spread', 'Brought in fixed cost.', 'Fixed cost plays no part in the worth of an hour.')),
  s('At the best plan of a printer, one hour on the press is worth ₹ 300. A new customer offers a contribution of ₹ 1,100 for a job of 4 hours. All hours are in use, and the job is small beside the whole week. What should the printer do?', 'Refuse at this price, as 4 hours are worth ₹ 1,200', 'The job takes 4 hours away from the present plan. They bring about ₹ 1,200 there, ₹ 100 more than the job.',
    err('Accept, as ₹ 1,100 is more than ₹ 300', 'Compared a job with a single hour.', 'The job takes four hours.', true), err('Accept, as any contribution helps', 'Forgot that the hours are scarce.', 'With idle hours this would be right. Here, other work has to go.'), err('Refuse, as new customers are a risk', 'Left the figures aside.', 'Nothing in the case speaks of a risk. The hours decide.')),
  s('Two limits were tested in a pottery. The multiplier of the kiln hours is ₹ 90, that of the clay is nil. The potter can get help for one of them only, free of charge. Which?', 'A few more kiln hours', 'More clay would only add to the clay that is left over. A kiln hour raises the best contribution by about ₹ 90.',
    err('More clay, as it is worth nothing at present', 'Took a multiplier of nil for a need.', 'It is nil because there is more clay than the plan needs.', true), err('Either of them, as both are limits', 'Treated all limits alike.', 'Only the kiln holds the plan back.'), err('Neither, as the plan is the best one already', 'Forgot that it is the best one within the limits.', 'With a wider limit, a better plan becomes possible.')),
  s('A firm splits its advertising between radio and posters. The last ₹ 1,000 bring ₹ 1,800 of contribution on the radio and ₹ 1,200 with posters. The budget is fixed. What should it do?', 'Move money from posters to the radio', 'Each ₹ 1,000 moved gives up ₹ 1,200 and brings ₹ 1,800. This goes on until both bring the same.',
    err('Move all the money to the radio', 'Took the slope for the same all the way.', 'The more is spent on the radio, the less the next ₹ 1,000 bring there.', true), err('Leave the split, as both bring more than they cost', 'Compared with the cost, not with each other.', 'The money is spent in any case. The question is where it brings more.'), err('Move money from the radio to posters', 'Went in the wrong direction.', 'This gives up ₹ 1,800 for ₹ 1,200.')),
  s('For a budget of ₹ 60,000 the multiplier is ₹ 0.80 of contribution, before the cost of advertising, for the next rupee. What does this tell the manager?', 'The budget is too large', 'The last rupee brings back only 80 paise. A smaller budget would leave more after advertising.',
    err('The budget is too small, as λ is above nil', 'Compared with nil and not with the rupee spent.', 'The next rupee also costs a rupee.', true), err('The split between the media is wrong', 'Read the split out of the multiplier.', 'The multiplier belongs to the best split. It speaks about the size of the budget.'), err('Contribution is 80% of sales value', 'Took the multiplier for a margin.', 'It is the contribution from one more rupee of advertising.')),
  s('A firm has worked out its best plan with a limit of 500 hours. Then it turns out that the plan needs only 420 hours. Which plan has been found?', 'The best plan without the limit', 'If 80 hours stay over, the limit did not hold the firm back. Its multiplier is nil.',
    err('A wrong plan, as all hours must be used', 'Took every limit for an equation.', 'Hours that would lower the profit are better left unused.', true), err('A plan with a very high multiplier', 'Turned the meaning round.', 'Where hours stay over, one more hour is worth nothing.'), err('A saddle point, as hours are left', 'Mixed up the limit and the second test.', 'Unused hours say nothing about the kind of point.')),
  s('The multiplier of a workshop was found in March. In June the price of its main good has risen by a fifth. The manager uses the figure of March to judge an offer of overtime. What do you advise?', 'Work out the plan and the multiplier again', 'A higher price changes the slope of profit, the best mix and the worth of an hour.',
    err('Use it, as the hours have not changed', 'Looked at the limit only.', 'The multiplier also depends on prices and costs.', true), err('Raise it by a fifth', 'Changed it in proportion to one price.', 'Cost has not risen, and the mix moves as well. No simple share fits.'), err('Use it, as the machines are the same', 'Took the multiplier for a figure of the machine.', 'It is a figure of the whole plan.')),
  s('A trainee finds the best plan of two goods under a limit and proves it like this: “A plan with one unit more of X and the hours taken from Y brings less, and so does one with one unit less of X.” Along the limit, the profit curve bends downwards all the way. What do you say?', 'A sound proof, as both neighbours are lower', 'The hours are all used, so the plans on the limit are compared. As the curve bends downwards all the way, it has one top only, and two lower neighbours show where it lies.',
    err('No proof, as D must be worked out', 'Took one method for the only one.', 'D is one way. A look at both sides is another.', true), err('No proof, as more hours could bring more', 'Left the limit.', 'The question was the best plan for the hours that there are.'), err('A proof that the multiplier is nil', 'Mixed up two questions.', 'The neighbours use the same hours, so they say nothing about the worth of one more.')),
  s('A best plan under a limit asks for 12.4 pumps and 7.8 valves a week. Work in hand can be carried over. What should the planner do?', 'Keep these averages over some weeks', 'As unfinished work goes on, 62 pumps and 39 valves in five weeks give just these averages.',
    err('Round both up, to 13 and 8', 'Broke the limit.', 'The plan already uses all that there is.', true), err('Drop the plan, as it is impossible', 'Took a week for the only span.', 'The parts are finished in the next week.'), err('Round to 12 and 7 every week', 'Gave up output for nothing.', 'Work in hand can be carried over, so nothing has to be left out.')),
  s('A canning firm can get 10 more hours either at the filling line, with a multiplier of ₹ 70, or at the labelling line, with one of ₹ 110. Both cost ₹ 80 an hour. Which hours should it buy?', 'Labelling hours, at least a first few', '₹ 110 is more than ₹ 80, so the next labelling hour pays. A filling hour brings ₹ 70 and costs ₹ 80.',
    err('Both, as both multipliers are above nil', 'Forgot the price of the hours.', 'A filling hour brings less than it costs.', true), err('Filling hours only, as they are cheaper', 'Read the multiplier as a price.', 'Both kinds cost the same. The multiplier says what they bring.'), err('Neither, as the average is only ₹ 90', 'Averaged two different limits.', '₹ 90 has no meaning here. Each limit is judged by itself.')),
  s('Two plants of a firm share an order. The last tonne costs ₹ 420 in the old plant and ₹ 360 in the new one. The new plant still has room. What lowers the cost of the order?', 'Move some tonnes to the new plant', 'Each tonne moved saves about ₹ 60 at first. The gap closes as the marginal cost rises in one plant and falls in the other.',
    err('Close the old plant', 'Went on past the point where both cost the same.', 'The first tonnes of the old plant may be cheaper than the last ones of the new.', true), err('Move some tonnes to the old plant', 'Went in the wrong direction.', 'This would add about ₹ 60 for each tonne.'), err('Give half of the order to each plant', 'Took equal shares for lowest cost.', 'What must be equal is the cost of the last tonne.')),
  s('A consultant sets both slopes of a profit function of two goods to nil and finds one point. D is negative there. The report calls it the plan with the highest profit. What is wrong?', 'It is a saddle point, so better plans lie near it', 'With D below nil, profit rises in some direction from this point. The best plan lies elsewhere, on a limit of the firm.',
    err('Nothing, as both slopes are nil', 'Stopped after the first test.', 'Nil slopes are needed for a top, but they do not prove it.', true), err('It is the plan with the lowest profit', 'Took D below nil for a bottom.', 'A bottom needs D above nil and positive second derivatives.'), err('The function has no slopes at this point', 'Mixed up nil and missing.', 'The slopes exist, and they are nil.')),
];
const uses = sceneTemplate({ id: 'N15.using-the-multiplier', conceptId: 'c7', difficulty: 'medium', scenes: USES, hints: ['Ask what one more hour or rupee brings, and for how large a step this holds.'] });

export const wordTemplates: Template[] = [two, linked, terms, limits, method, uses].map((t) => twoMarks(t as Template));
