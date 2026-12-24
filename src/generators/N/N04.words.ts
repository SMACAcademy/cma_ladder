/** N04 word templates: the terms of the exam, which method is at work, true statements, and scenes in which a planner's reasoning is checked. */
import type { Template } from '../api';
import { classifyTemplate, err, fact, factTemplate, item, matchTemplate, sceneTemplate, tfTemplate, type Fact, type Scene } from '../C/costing.shared';
import { twoMarks } from './N04.shared';

const MODEL_FACTS: Fact[] = [
  fact('A plan is feasible if no load is below nil and every row and column keeps its total.', 'A plan is feasible only if it has the lowest cost.', 'Feasible means that the plan can be carried out. Whether it is cheap is another question.'),
  fact('The rim condition says that total supply equals total demand.', 'The rim condition says that all routes at the edge of the table must be used.', 'The rim is the last row and the last column of the table, where the totals stand.'),
  fact('With a dummy for the gap, every transportation problem can be brought to equal totals.', 'A problem with unequal totals cannot be solved as a transportation problem.', 'The dummy takes what is left over, or stands for what is missing.'),
  fact('The model takes the freight for one unit as the same for small and large loads.', 'The model gives a lower freight for one unit when the load is large.', 'The aim adds up freight × load. A discount for large loads would break this straight line.'),
  fact('In the balanced model, all limits of rows and columns are equations.', 'In the balanced model, all limits of rows and columns are “at most” limits.', 'As the totals agree, each source must send all it has and each place must get all it needs.'),
  fact('One of the m + n limits of a balanced problem follows from the others.', 'All m + n limits of a balanced problem are needed to fix a plan.', 'If all lines but one keep their totals, the last one must agree too. So m + n − 1 loads are enough.'),
  fact('The model deals with one kind of goods, or with kinds that count as equal.', 'The model can mix goods of different kinds in one row without any care.', 'A place must be able to take the goods of any source. Otherwise some routes have to be barred.'),
  fact('A basic feasible plan uses at most m + n − 1 routes, and no loop can be drawn among them.', 'A basic feasible plan uses all m × n routes.', 'As many routes as that, without a loop, tie all rows and columns together just once. With fewer, the plan is degenerate.'),
  fact('The transportation problem can be solved by the simplex method too.', 'The transportation problem cannot be written as a linear programme.', 'It has a straight aim and straight limits. The table is only a much shorter way.'),
  fact('The time of the journey can stand in the table in place of the freight, if the total of load × time is to be low.', 'Only amounts of money may stand in the cells of the table.', 'The method lowers the sum of load × figure, whatever the figure measures.'),
  fact('If all m + n − 1 used routes form no loop, the totals alone fix every load.', 'The loads of a plan can be found only if the freight rates are known.', 'Go from line to line: each row or column with one open load gives that load. The rates are not needed for this.'),
  fact('With whole numbers for supply and demand, every basic feasible plan has whole loads.', 'The best plan often needs parts of a crate, even if all totals are whole numbers.', 'Each load comes from adding and taking off totals. So whole totals give whole loads.'),
];
const TEST_FACTS: Fact[] = [
  fact('Any row or column figure may be set at nil at the start of the test.', 'Only the row figure of the first source may be set at nil.', 'The sums u + v on the routes stay the same. The line with the most used routes is a handy choice.'),
  fact('Freight − u − v is called the opportunity cost or the improvement index of an empty route.', 'Freight − u − v is called the penalty of an empty route.', 'A penalty belongs to a whole row or column in Vogel’s method. The index belongs to one empty route.'),
  fact('An index below nil on an empty route shows a saving for each unit moved onto it.', 'An index below nil on an empty route shows a loss for each unit moved onto it.', 'The present plan pays u + v for this pair, and that is more than the freight of the route.'),
  fact('The test by loops and the test by row and column figures give the same result for each empty route.', 'The stepping stone method finds savings that row and column figures cannot show.', 'Going round the loop adds and takes off the same rates that make up u and v.'),
  fact('After each improvement, the row and column figures must be found again.', 'The row and column figures of the first plan serve until the end.', 'Another set of routes is in use, so other equations hold.'),
  fact('If two loads on a loop fall to nil together, one of the emptied routes keeps a nil load.', 'If two loads on a loop fall to nil together, both routes leave the table and the next test goes on as usual.', 'Only one new route has come in, so one used route would be missing for the test.'),
  fact('Supply × row figure and demand × column figure, all added up, give the cost of the plan.', 'The row and column figures, all added up, give the cost of the plan.', 'Every unit costs the figure of its row and the figure of its column. So the figures must be weighted with the goods.'),
  fact('If the freight on an unused route rises, the best plan stays the best.', 'If the freight on an unused route rises, the best plan has to be sought again.', 'The route was too dear before. Now it is even less attractive.'),
  fact('If the freight on a used route rises a little, the plan may stay the best while its cost rises.', 'If the freight on a used route rises, the route must be given up at once.', 'The plan changes only when the rise is larger than the lowest index of the detours that avoid the route.'),
  fact('A better first plan saves rounds of improvement.', 'A better first plan leads to a lower cost at the end.', 'Every start ends at the same lowest cost. The choice of the start only changes the work.'),
  fact('With row and column figures, a loop has to be drawn only for the route that is chosen.', 'With row and column figures, a loop has to be drawn for every empty route.', 'This is why the method is quicker than the stepping stone method.'),
  fact('If ₹ 2 is added to every rate of one row, the best plan stays the same.', 'If ₹ 2 is added to every rate of one row, that row gets smaller loads.', 'In a balanced table the row sends its whole supply in any case. Its figure u rises by 2, and every index stays.'),
];

type Method = 'corner' | 'least' | 'vogel' | 'figures' | 'stone';
const atWork = classifyTemplate<Method>({
  id: 'N04.method-at-work',
  conceptId: 'c2',
  difficulty: 'easy',
  cats: {
    corner: { label: 'North-west corner rule', means: 'It goes by position, from the top left to the bottom right, without a look at the rates.' },
    least: { label: 'Least cost method', means: 'It always loads the cheapest open route of the whole table.' },
    vogel: { label: 'Vogel’s method', means: 'It compares the two lowest open rates of each line and serves the line with the highest difference first.' },
    figures: { label: 'Test with row and column figures (MODI)', means: 'It finds u and v from the used routes and compares u + v with the rate of each empty route.' },
    stone: { label: 'Stepping stone method', means: 'It follows one unit round the loop of each empty route and adds up the changes.' },
  },
  ask: 'Which method is at work?',
  hints: ['Is a plan being made, or is a plan being tested?'],
  items: [
    item('“The source in the first row is empty, so I go down one row. The rates do not matter here.”', 'corner', 'least', 'The next load depends only on the place in the table.'),
    item('“The first load goes to the first source and the first place, whatever it costs.”', 'corner', 'least', 'The start at the top left is the mark of this rule.'),
    item('A plan comes out as a staircase of loads from one corner of the table to the opposite one.', 'corner', 'stone', 'Going right or down after each load gives this staircase.'),
    item('“The rate of ₹ 3 is the lowest that is still open anywhere, so this route is next.”', 'least', 'vogel', 'It searches the whole table for the lowest rate, not for a difference.'),
    item('A planner sorts all routes by their rates and loads them from the top of the list, as far as supply and demand allow.', 'least', 'vogel', 'Going through the list of rates is the same as taking the cheapest open route each time.'),
    item('“If this place misses its cheapest source, each unit costs ₹ 9 more. No other line would lose as much.”', 'vogel', 'least', 'The ₹ 9 is a penalty, the difference between the two lowest rates.'),
    item('For every row and column, a planner writes down the lowest and the second lowest open rate.', 'vogel', 'figures', 'The difference of these two rates is the penalty.'),
    item('“The rate of this route is not the lowest of the table. But its line would suffer most without it.”', 'vogel', 'least', 'The line with the highest penalty comes before the cheapest route of the table.'),
    item('“I set the busiest row at 0. The rates of the used routes then give me all the other figures.”', 'figures', 'stone', 'These are the row and column figures u and v.'),
    item('For an empty route, a planner adds two figures from the edge of the table and compares the sum with the rate.', 'figures', 'stone', 'The two figures are u and v of the row and the column.'),
    item('“One unit more here, one less there, one more, one less: together that saves ₹ 4.”', 'stone', 'figures', 'The unit goes round a closed path, and the changes in cost are added up.'),
    item('A planner draws six closed paths, one for each empty route, before anything is moved.', 'stone', 'figures', 'This test needs a loop for each empty route.'),
  ],
});

const terms = matchTemplate({
  id: 'N04.match-terms',
  conceptId: 'c5',
  difficulty: 'easy',
  intro: 'Match each term of the transportation problem with its meaning.',
  heads: ['Term', 'Meaning'],
  pairs: [
    ['Rim condition', 'Total supply equals total demand'],
    ['Feasible plan', 'All totals are kept, and no load is below nil'],
    ['Degenerate plan', 'Fewer than m + n − 1 routes are in use'],
    ['Penalty', 'Difference between the two lowest open rates of a line'],
    ['Opportunity cost of a route', 'Freight less row figure less column figure'],
    ['Loop', 'Closed path from an empty route over used ones'],
    ['Epsilon', 'Nil load that makes a route count as used'],
    ['Occupied cell', 'Route on which the plan sends goods'],
    ['Independent cell', 'Route from which no loop can be drawn'],
  ],
  hints: ['Begin with the terms that speak of totals.'],
});

const wrong = (text: string, mistake: string, why: string, key?: true) => err(text, mistake, why, key);
const SCENES: Scene[] = [
  {
    stem: 'A planner makes the first plan by Vogel’s method and says: “With this method, no test is needed.” The plan costs ₹ 6,480. What should the firm do?',
    correct: 'Test the plan, as a good first plan can still be too dear',
    wrong: [
      wrong('Use the plan, as the highest penalties were served first', 'Took a good rule for a proof.', 'Serving the highest penalty first is sensible at each step, but later loads may be forced onto dear routes.', true),
      wrong('Make the plan again by the least cost method, which needs no test', 'Trusted another first method.', 'No first method proves that its plan is the best.'),
      wrong('Use the plan if it is cheaper than that of the north-west corner rule', 'Compared it with a poor plan.', 'A plan can beat that one and still be too dear.'),
    ],
    why: 'Only the test proves that no empty route would save money. Here it takes a few minutes, and the plan is used every week.',
  },
  {
    stem: 'Two empty routes show −3 and −5 for one unit. The loop of the first can move 60 units, that of the second only 10. Which route should be used first?',
    correct: 'Either will do, but the first one saves more in this round',
    wrong: [
      wrong('Only the second, as a round with a smaller index gives a wrong result', 'Took a rule of thumb for a law.', 'The lowest index is a common choice, but any index below nil lowers the cost.', true),
      wrong('Both at once, as the savings can always be added', 'Mixed two rounds.', 'After the first move the figures and loops are different, so the second must be tested again.'),
      wrong('Neither, as the total saving is below ₹ 200', 'Set a limit that nobody asked for.', 'Every saving counts, and 3 × 60 = ₹ 180 is more than 5 × 10 = ₹ 50.'),
    ],
    why: 'The first route saves 3 × 60 = ₹ 180, the second 5 × 10 = ₹ 50. Both ways end at the lowest cost. If two routes have the same index, the larger move is the better first step.',
  },
  {
    stem: 'After five rounds of improvement, a trainee fears that the start by the north-west corner rule has spoilt the result, and wants to begin again with Vogel’s method. The last test shows no index below nil. What is right?',
    correct: 'The plan is the best, whatever the start',
    wrong: [
      wrong('A new start is needed, as Vogel’s plan would end lower', 'Thought that the start decides the end.', 'The start decides how many rounds are needed, not the lowest cost.', true),
      wrong('A sixth round is needed to be on the safe side', 'Went on without a reason.', 'With no index below nil, no loop lowers the cost.'),
      wrong('The plan is the best of all that begin at the top left', 'Tied the result to the start.', 'The test compares with all plans, not only with those from the same start.'),
    ],
    why: 'The test proves that no plan is cheaper. The poor start has only cost time.',
  },
  {
    stem: 'A route to a hill town is empty in the best plan. Its index is ₹ 6 a case. The hill carrier offers a discount of ₹ 4 a case. What should the firm reply?',
    correct: 'No, the route is still ₹ 2 a case too dear',
    wrong: [
      wrong('Yes, as any discount makes the plan cheaper', 'Looked at the discount alone.', 'The route is not in use. A discount on it saves nothing.', true),
      wrong('Yes, for as many cases as the loop allows', 'Used the route before it pays.', 'The index falls from 6 to 2, but it is still above nil.'),
      wrong('No, as an empty route can never enter a best plan', 'Made the plan a law.', 'With a discount of more than ₹ 6 the route would enter.'),
    ],
    why: 'The present plan serves this pair for ₹ 6 a case less than the hill carrier asked. The offer closes only ₹ 4 of the gap.',
  },
  {
    stem: 'A planner has a plan with m + n − 1 routes, but the row and column figures cannot all be found. A colleague sees that four of the used routes form a closed path. What is the reason?',
    correct: 'The four routes depend on each other',
    wrong: [
      wrong('One route too many is in use, so any load may be struck out', 'Counted the routes only.', 'The number is right. Striking out a load would break the totals.', true),
      wrong('The totals of supply and demand cannot agree', 'Looked for the fault at the rim.', 'The plan keeps its totals. The question is how the routes are linked.'),
      wrong('The rates were read wrongly, as the figures always exist', 'Blamed the data.', 'The figures can be found only if the used routes form no closed path.'),
    ],
    why: 'A closed path uses four routes to tie four lines together, where three would do. So somewhere else a link is missing. Moving goods round the path empties one of its routes and helps out.',
  },
  {
    stem: 'A plan is the best for freight. Two weeks later, demand at one shop rises by 5 crates and one plant can supply 5 more. The clerk adds the 5 crates on the direct route between the two, which was empty. What should be said?',
    correct: 'Check u and v first, as a detour may cost less',
    wrong: [
      wrong('That is right, as the shortest way from plant to shop is always the cheapest', 'Took the direct route for the cheapest.', 'The route was left empty because the plan can serve this pair at a lower cost.', true),
      wrong('That is wrong, as new crates may never go over an empty route', 'Made the plan a law.', 'If the route has an index of nil, it is as good as any.'),
      wrong('That is right, if the 5 crates are fewer than the lowest load of the plan', 'Applied the rule for loops to new goods.', 'The size of the order does not make the dear route cheaper.'),
    ],
    why: 'One more unit for this pair costs u + v if other loads shift. The empty route costs more than u + v, since its index is above nil.',
  },
  {
    stem: 'A transport manager wants to save the time for tests. For 52 weeks the rates stay the same, but supply and demand change each week. The first plan by the least cost method was ₹ 900 too dear in one trial. What is the best advice?',
    correct: 'Test the plan of each week, by hand or with a spreadsheet',
    wrong: [
      wrong('Skip the test, as ₹ 900 is small beside the freight of a week', 'Looked at one week.', 'If it came back each week, it would add up to ₹ 46,800 a year.', true),
      wrong('Use the best plan of the trial week for all other weeks', 'Carried a plan over to other totals.', 'With other supply and demand, the loads do not even fit.'),
      wrong('Change to the north-west corner rule, which is quicker', 'Went for speed at the cost of quality.', 'This rule does not look at the rates and is often further from the best plan.'),
    ],
    why: 'The test costs some minutes, the untested plan may cost hundreds of rupees each week. The size of the loss differs from week to week.',
  },
  {
    stem: 'The large source of a firm serves four places, the others one or two. For the test, a student sets the row figure of this source at nil and not that of the first row. What is the effect?',
    correct: 'Four column figures follow at once, and all indices are the same',
    wrong: [
      wrong('The indices of the empty routes come out differently', 'Thought that the start changes the result.', 'All row figures shift one way and all column figures the other. The sums stay.', true),
      wrong('The test is not allowed, as u of the first row must be nil', 'Took a habit for a rule.', 'Any one figure may be chosen.'),
      wrong('The figures can no longer be below nil', 'Expected a rule for the signs.', 'Figures below nil may turn up with any start.'),
    ],
    why: 'Setting the busiest line at nil is a rule of thumb that saves work. It changes neither the sums u + v nor the index of any route.',
  },
  {
    stem: 'A firm gives a discount of ₹ 2 on every unit that reaches place Q, whichever source sends it. Supply equals demand. How does this change the plan with the lowest freight?',
    correct: 'Not at all, as Q gets the same quantity in every plan',
    wrong: [
      wrong('More units are sent to Q, as it has become cheaper', 'Forgot that the demand of Q is fixed.', 'Q gets what it needs in every plan, no more.', true),
      wrong('Q is now served by its nearest source alone', 'Expected a new pattern.', 'All rates to Q fall by the same ₹ 2, so their differences stay.'),
      wrong('The plan must be made again from the first load', 'Took every change for a new problem.', 'The column figure of Q falls by 2, and every index stays.'),
    ],
    why: 'The column figure of Q falls by 2 and all indices stay as they are. The total falls by 2 × the demand of Q.',
  },
  {
    stem: 'The best plan costs ₹ 5,200. In a second plan with the same loads in all rows and columns, the freight is ₹ 5,470. The sales team prefers the second one, as a large customer then gets its goods by day. What should the cost accountant report?',
    correct: 'The wish of the sales team costs ₹ 270 a week',
    wrong: [
      wrong('The second plan is wrong, as only the lowest cost counts', 'Took the model for the whole decision.', 'The table knows only freight. A lost customer would cost more than ₹ 270.', true),
      wrong('Both plans are equal, as all totals are the same', 'Mixed up feasible and best.', 'The totals agree, but the freight differs.'),
      wrong('The table must be solved again until both plans cost the same', 'Asked the method for something impossible.', 'The rates decide the costs of the plans.'),
    ],
    why: 'The method gives the lowest freight. The difference is the price of any other wish, and the managers can judge it.',
  },
  {
    stem: 'A trainee tests a plan and finds the index −4 on an empty route. The loop runs over loads of 0 and 35 at the falling corners, since one route holds only a nil load. How much can be moved?',
    correct: 'Nothing, but the nil load moves, and a new test follows',
    wrong: [
      wrong('35, as a nil load does not count', 'Left out the route with the nil load.', 'It would fall to −35. A nil load is a load like any other.', true),
      wrong('Nothing, so the plan is already the best one of all', 'Took a blocked move for the end.', 'An index is still below nil. With the nil load in its new place, other figures come out.'),
      wrong('17 or 18, the average of the two loads', 'Split the difference.', 'The lowest falling load sets the limit.'),
    ],
    why: 'The lowest load that falls is 0, so the cost stays the same in this round. But the set of used routes changes, and the next test may open the way or prove the plan.',
  },
  {
    stem: 'A carrier charges ₹ 10 a unit up to 50 units and ₹ 7 for every unit beyond 50. A planner writes ₹ 10 into the cell and solves the table. What is the weak point?',
    correct: 'A large load looks dearer than it is',
    wrong: [
      wrong('None, as the higher rate is the safe one', 'Took caution for accuracy.', 'A plan that gathers goods on this route may be cheaper, and the table cannot show it.', true),
      wrong('The average of ₹ 8.50 must be written in place of the ₹ 10', 'Took a plain average.', 'The true average depends on the load, which is not known before.'),
      wrong('Rates with a discount make supply and demand unequal', 'Mixed up rates and totals.', 'The rim of the table is not touched by the rates.'),
    ],
    why: 'The cost has to be freight × load with a fixed rate. With falling rates, plans with a large load on the route have to be costed one by one.',
  },
  {
    stem: 'Two sites want 90 pallets in all, and the two kilns hold just 90. The freight from kiln A is ₹ 5 a pallet higher than from kiln B, to both sites. Which kiln should serve which site?',
    correct: 'It makes no difference to the freight',
    wrong: [
      wrong('Kiln B should serve both sites as far as it can', 'Looked at one line only.', 'Whatever B leaves, A has to send at ₹ 5 more. The number of these pallets is fixed.', true),
      wrong('Kiln A should serve the nearer site', 'Looked for a gain that is not there.', 'The distance between the kilns’ rates is the same for both sites.'),
      wrong('Kiln A should stay idle, as it is dearer', 'Forgot the demand.', 'Without A, the sites would go short.'),
    ],
    why: 'The rates of A are those of B plus 5 in both columns. So every plan costs the same: the ₹ 5 is paid for each pallet of A.',
  },
];

export const wordTemplates: Template[] = [
  ...[
    factTemplate({ id: 'N04.true-about-the-model', conceptId: 'c1', difficulty: 'easy', about: 'the model of the transportation problem', facts: MODEL_FACTS, hints: ['Think of the totals at the edge of the table, and of the sum that is to be low.'] }),
    atWork,
    terms,
    sceneTemplate({ id: 'N04.judge-the-planner', conceptId: 'c3', difficulty: 'medium', scenes: SCENES, hints: ['What does the test prove, and what does it leave open?'] }),
    factTemplate({ id: 'N04.true-about-the-test', conceptId: 'c4', difficulty: 'medium', about: 'the test and the improvement of a plan', facts: TEST_FACTS, hints: ['The figures u and v show what the present plan pays for a pair.'] }),
  ].map((t) => twoMarks(t)),
  tfTemplate({ id: 'N04.tf-model', conceptId: 'c1', difficulty: 'easy', facts: MODEL_FACTS, hints: ['Think of the totals at the edge of the table, and of the sum that is to be low.'] }),
  tfTemplate({ id: 'N04.tf-test', conceptId: 'c5', difficulty: 'medium', facts: TEST_FACTS, hints: ['The figures u and v show what the present plan pays for a pair.'] }),
];
