/** T14 word templates: how the table and its methods work, what is wrong with a plan, and advice to a firm. */
import type { Template } from '../api';
import { classifyTemplate, err, fact, factTemplate, item, sceneTemplate, tfTemplate, type Fact, type Scene } from '../C/costing.shared';
import { twoMarks } from './T14.shared';

const TABLE_FACTS: Fact[] = [
  fact('A transportation problem is a linear programme.', 'A transportation problem has nothing in common with a linear programme.', 'Its aim is a sum of loads × cost, and its limits are the totals of rows and columns. The table is only a shorter way to solve it.'),
  fact('In a balanced transportation problem, supply equals demand.', 'In a balanced transportation problem, every plant sends the same quantity.', 'Balanced means that the two totals agree. Single plants and shops may differ.'),
  fact('The north-west corner rule does not look at costs.', 'The north-west corner rule begins with the route of the lowest cost.', 'It goes by position: from the top left to the bottom right.'),
  fact('The least cost method loads the cheapest open route of the whole table.', 'The least cost method loads the cheapest open route of the first row.', 'It searches the whole table, and goes on until all rows and columns are settled.'),
  fact('Vogel’s method looks at the two lowest open costs of each row and column.', 'Vogel’s method looks at the highest and the lowest cost of each row and column.', 'If the cheapest route is missed, the next cheapest is used. The difference is the penalty.'),
  fact('Vogel’s method often starts close to the best plan, but its plan must still be tested.', 'Vogel’s method always gives the best plan, so no test is needed.', 'It is a rule for a good start. Only the test shows whether a cheaper plan exists.'),
  fact('A load is the lower of what the plant still has and what the shop still needs.', 'A load is the higher of what the plant still has and what the shop still needs.', 'With more, a row or a column would go beyond its total.'),
  fact('A plan with m plants and n shops needs m + n − 1 used routes for the test.', 'A plan with m plants and n shops needs m × n used routes for the test.', 'So many equations fix the row and column figures, once one of them is set at nil.'),
  fact('Different first plans lead to the same lowest cost after all improvements.', 'The lowest cost depends on the method that was used for the first plan.', 'The first method only decides how many steps are needed.'),
  fact('A dummy shop takes the goods that no shop wants.', 'A dummy shop takes the goods that are damaged on the way.', 'It closes the gap when supply is higher than demand. In truth the goods stay where they are.'),
];
const TEST_FACTS: Fact[] = [
  fact('On every used route, the row figure and the column figure add up to the cost.', 'On every empty route, the row figure and the column figure add up to the cost.', 'The figures are worked out from the used routes. On empty routes they are then compared with the cost.'),
  fact('For the lowest cost, a plan is the best when no empty route has cost − u − v below nil.', 'For the lowest cost, a plan is the best when every empty route has cost − u − v below nil.', 'A figure below nil shows a route that would save money.'),
  fact('An empty route with cost − u − v at nil shows that another plan costs the same.', 'An empty route with cost − u − v at nil shows that the plan can be made cheaper.', 'Loads could be moved onto it without any change in the total.'),
  fact('On a loop, only the first corner is an empty route.', 'On a loop, all corners are empty routes.', 'Loads can be moved only among routes that are in use, apart from the new one.'),
  fact('The quantity moved round a loop is the lowest of the loads that fall.', 'The quantity moved round a loop is the lowest load of the whole plan.', 'Loads outside the loop do not change, and those that rise set no limit.'),
  fact('Moving goods round a loop leaves the total of every row and column as it was.', 'Moving goods round a loop changes the totals of the rows on it.', 'In each row and column of the loop, one load rises and one falls by the same quantity.'),
  fact('One row or column figure may be set at nil at the start.', 'All row figures must be nil at the start.', 'Only sums matter. If all row figures rise by 5 and all column figures fall by 5, nothing changes.'),
  fact('A degenerate plan has fewer than m + n − 1 used routes.', 'A degenerate plan breaks the totals of a row or column.', 'It can be carried out, but the row and column figures cannot all be found. A nil load on an empty route closes the gap.'),
  fact('The stepping stone method follows one unit round the closed path of an empty route.', 'The stepping stone method finds a row figure and a column figure for each line.', 'It adds and takes off the costs at the corners in turn. Row and column figures belong to the MODI method. Both give the same result.'),
  fact('The nil load of a degenerate plan goes on a route that makes no loop with the used ones.', 'The nil load of a degenerate plan goes on a route that makes a loop with the used ones.', 'Only a route that makes no loop ties the separate parts of the plan together.'),
  fact('With whole supplies and demands, there is a best plan with whole loads.', 'Even with whole supplies and demands, the best plan usually needs fractions of a unit.', 'Loads arise by taking whole figures from whole figures, so they stay whole.'),
];

type State = 'short' | 'uneven' | 'open' | 'equal' | 'best';
const states = classifyTemplate<State>({
  id: 'T14.state-of-a-plan',
  conceptId: 'c6',
  difficulty: 'medium',
  cats: {
    short: { label: 'The plan is degenerate', means: 'Fewer than m + n − 1 routes are in use.' },
    uneven: { label: 'The problem is unbalanced', means: 'Total supply and total demand differ.' },
    open: { label: 'The plan can be improved', means: 'An empty route has cost − u − v below nil.' },
    equal: { label: 'There is another best plan', means: 'No figure of the test is below nil, but one of an empty route is just nil.' },
    best: { label: 'It is the only best plan', means: 'All figures of the test on empty routes are above nil.' },
  },
  ask: 'The aim is the lowest cost. What does this show?',
  hints: ['Is it about the totals, the number of used routes, or the figures of the test?'],
  items: [
    item('A plan for 4 plants and 5 shops uses 7 routes, and all totals agree.', 'short', 'uneven', 'The test needs 4 + 5 − 1 = 8 used routes.'),
    item('A load empties a plant and fills a shop at the same moment, long before the last load.', 'short', 'best', 'A row and a column are closed with one load, so one used route will be missing.'),
    item('The row and column figures cannot all be found, although every plant and shop is served in full.', 'short', 'uneven', 'The used routes do not tie all lines together. A nil load is put on a suitable empty route.'),
    item('Plants have 640 sacks and shops want 590.', 'uneven', 'short', 'A dummy shop with 50 sacks is needed before the first plan.'),
    item('Two shops will be left with empty shelves, whatever plan is chosen.', 'uneven', 'open', 'Demand is higher than supply. A dummy plant shows which orders are not met.'),
    item('A row for a plant that does not exist is added, with costs of nil.', 'uneven', 'short', 'This is a dummy plant. It closes the gap when supply is too low.'),
    item('In the test, one empty route has the figure −6 and all others are above nil.', 'open', 'best', 'Each unit moved onto that route saves ₹ 6.'),
    item('For an empty route, u + v is 19 and the cost is 14.', 'open', 'equal', 'The present plan pays 19 for what this route could do at 14.'),
    item('A closed path has been drawn, and each unit moved round it lowers the total by ₹ 3.', 'open', 'equal', 'The plan can be made cheaper by moving loads round this path.'),
    item('The figures of the test are 4, 0, 7 and 2.', 'equal', 'best', 'No figure is below nil, and the route with the nil could be used at the same total.'),
    item('A clerk moves 20 crates round a loop, and the total cost stays just the same.', 'equal', 'open', 'If the plan was the cheapest before, the new one is as good.'),
    item('The figures of the test are 5, 1, 8 and 3.', 'best', 'equal', 'Every empty route would add to the cost, so any other plan is dearer.'),
    item('Whichever empty route is used, the total cost rises.', 'best', 'open', 'No change saves money, and none is free.'),
  ],
});

const wrong = (text: string, mistake: string, why: string, key?: true) => err(text, mistake, why, key);
const SCENES: Scene[] = [
  {
    stem: 'A sugar trader wants the plan with the highest profit. The table shows the profit for each route. The clerk applies Vogel’s method to it as it stands. What should be said?',
    correct: 'Turn the table round first, or the plan will earn the least',
    wrong: [
      wrong('Go on, as Vogel’s method works for profits and costs alike', 'Took a method for low costs to a table of profits.', 'It would load the routes with the lowest profit.', true),
      wrong('Add a dummy shop first, or the totals will not agree', 'Mixed up two different repairs.', 'A dummy is for unequal totals. The case says nothing about them.'),
      wrong('Use the north-west corner rule, which is made for profits', 'Gave the rule a purpose it does not have.', 'That rule does not look at the figures in the table at all.'),
    ],
    why: 'The method looks for low figures. Taking each profit from the highest one turns it round, so that the lowest total marks the highest profit.',
  },
  {
    stem: 'The plants have 60 bales more than all shops want. The best plan puts 40 of them in the dummy column at plant A and 20 at plant C. What does this mean?',
    correct: 'Plants A and C should make or send 40 and 20 bales less',
    wrong: [
      wrong('Another shop should be opened to sell the 60 bales', 'Took the dummy for a real shop.', 'It only shows where goods are left. Whether a new shop pays is another question.', true),
      wrong('Plants A and C are the dearest plants of the firm', 'Went from idle loads to high costs.', 'It depends on the freight to all shops, not on the plant alone.'),
      wrong('The 60 bales are carried at no cost to another town', 'Took the nil cost for a free journey.', 'The bales do not move at all.'),
    ],
    why: 'Loads in the dummy column are not sent. They show at which plants the surplus should stay, so that the freight for the rest is lowest.',
  },
  {
    stem: 'Two students find different best plans for the same table. Both plans cost ₹ 8,460 and pass the test. What is the likely reason?',
    correct: 'An empty route has a figure of nil in the test',
    wrong: [
      wrong('One of them has made an error, as only one plan can be best', 'Expected a single best plan in every case.', 'Two plans may cost the same.', true),
      wrong('They used different methods for the first plan', 'Took the way for the reason.', 'With a single best plan, all ways would end at the same one.'),
      wrong('Supply and demand of the table are not equal', 'Looked for the reason in the totals.', 'Equal or not, a table may have one best plan or several.'),
    ],
    why: 'A figure of nil means that loads can be moved onto this route at the same total cost. So there are at least two best plans.',
  },
  {
    stem: 'A plan has one used route less than the test needs. The manager says it cannot be carried out. What is right?',
    correct: 'It can be carried out; only the test needs a nil load',
    wrong: [
      wrong('It cannot be carried out; a shop will stay without goods', 'Took a plan with few routes for a plan that breaks the totals.', 'All rows and columns are settled in full.', true),
      wrong('It is the best plan, as it uses the fewest routes', 'Took few routes for low cost.', 'The number of routes says nothing about the cost.'),
      wrong('It must be thrown away and made again by another method', 'Gave up a good start.', 'A nil load on a suitable empty route is enough.'),
    ],
    why: 'Such a plan is called degenerate. Every total is kept, but the row and column figures cannot all be found until a nil load ties the lines together.',
  },
  {
    stem: 'A road is closed for a month, so plant B cannot serve shop R. How is this put into the table?',
    correct: 'With a cost so high that no plan would use the route',
    wrong: [
      wrong('With a cost of nil, as nothing is carried on the route', 'Took “no load” for “no cost”.', 'The method would then load the route first.', true),
      wrong('With a dummy plant that serves shop R at no cost', 'Used the tool for unequal totals.', 'Shop R is real and has to be served by another plant.'),
      wrong('By striking out plant B and shop R altogether', 'Closed the row and the column with the route.', 'Plant B can serve other shops, and other plants shop R.'),
    ],
    why: 'The very high cost, often written M, keeps the route out of every good plan. All other routes stay open.',
  },
  {
    stem: 'The lowest cost plan leaves a hospital without its full order, because supply is short. The firm must serve the hospital first. What should be changed?',
    correct: 'Bar the route from the dummy plant to the hospital',
    wrong: [
      wrong('Set a cost of nil on all routes to the hospital', 'Changed the true costs.', 'The total would be wrong, and the plan could still use the dummy.', true),
      wrong('Take the hospital out of the table altogether', 'Dropped the customer who matters most.', 'Then nothing would be sent to it.'),
      wrong('Nothing, as the lowest cost comes before any promise', 'Forgot that a promise is a limit too.', 'A limit of the firm has to be put into the model.'),
    ],
    why: 'A load from the dummy plant means an order that is not met. With a very high cost on that route, the shortage falls on other customers.',
  },
  {
    stem: 'A firm has the best plan. Then the toll on every route from plant A rises by ₹ 2 a crate, and supply equals demand. What happens to the best plan?',
    correct: 'It stays the same, and only its cost rises',
    wrong: [
      wrong('Less is sent from plant A, as it has become dearer', 'Forgot that all of its supply is still needed.', 'Supply equals demand, so plant A must send all it has in any plan.', true),
      wrong('All goods of plant A go to the nearest shop now', 'Thought that the toll favours short roads.', 'It is the same on each route of plant A.'),
      wrong('The plan has to be made afresh from the top left', 'Took any change of cost for a new problem.', 'If a whole row rises by the same figure, the differences stay as they are.'),
    ],
    why: 'The row figure of plant A rises by 2 and all test figures stay the same. Every plan becomes dearer by 2 × the supply of plant A.',
  },
  {
    stem: 'For a rush order, a planner has time for one first plan only and none for a test. The costs of the routes differ a good deal. Which method should be used?',
    correct: 'Vogel’s method, as it weighs what a missed route costs',
    wrong: [
      wrong('The north-west corner rule, as it always comes out cheapest', 'Took the quickest rule for the cheapest.', 'It does not look at the costs at all.', true),
      wrong('Any of the three, as all first plans cost the same', 'Took all first plans for equal.', 'They often differ by a good deal. Only the best plan at the end is the same.'),
      wrong('None, as a plan without a test cannot be carried out', 'Took the test for a condition of the work.', 'The plan can be carried out. It may only be dearer than needed.'),
    ],
    why: 'Vogel’s method takes a little longer, but its first plan is usually near the best one.',
  },
  {
    stem: 'A plan for three plants and four shops uses five routes. A clerk puts a nil load on the cheapest empty route, but the row and column figures still cannot all be found. What went wrong?',
    correct: 'The chosen route makes a loop with the used ones',
    wrong: [
      wrong('The nil load is too small to count as a used route', 'Went by the size of the load.', 'Any route that is marked as used counts, even with nothing on it.', true),
      wrong('Two nil loads are needed, as five is two short', 'Counted the routes wrongly.', 'The test needs 3 + 4 − 1 = 6, so one is missing.'),
      wrong('The nil load belongs on the dearest empty route', 'Turned the rule of thumb round.', 'The cost is not what matters here. A dear route may make a loop as well.'),
    ],
    why: 'A route on a loop joins lines that are tied together already. The nil load has to link the two separate parts of the plan.',
  },
  {
    stem: 'The best plan sends 30 drums over a road that is safe and 50 over one that often floods. The test shows a figure of nil on another empty route that is safe. What can the firm do?',
    correct: 'Move drums onto the safe route at the same total cost',
    wrong: [
      wrong('Keep the plan, as any other one costs more', 'Read nil as a loss.', 'A figure of nil means that nothing is added.', true),
      wrong('Move drums onto the safe route and save money', 'Read nil as a gain.', 'Only a figure below nil would save money.'),
      wrong('Bar the road that floods, which leaves the cost unchanged in any case', 'Took a barred route for a free choice.', 'Barring a route can raise the lowest cost.'),
    ],
    why: 'The figures leave the choice open. The firm can look at other reasons, here the safety of the roads, as far as the loop allows.',
  },
  {
    stem: 'Shops want 80 sacks more than the plants have. A clerk cuts each shop’s order by the same share and then solves the table. What is the drawback?',
    correct: 'The method can no longer choose where a shortage costs least',
    wrong: [
      wrong('The totals still differ, so that no first plan can be made', 'Overlooked that the cuts close the gap.', 'After the cuts, supply and demand agree.', true),
      wrong('The clerk should have raised the supply of each plant instead', 'Added goods that do not exist.', 'The plants have no more to send.'),
      wrong('There is none, as every way of sharing leads to the same freight', 'Took all shortages for equal.', 'Shops differ in freight, so it matters who goes short.'),
    ],
    why: 'A dummy plant with 80 sacks leaves this choice to the method. If fairness matters more than freight, equal cuts can still be right, but that is a decision of the firm.',
  },
  {
    stem: 'Two plants make the same tile, one at ₹ 40 and one at ₹ 46. Together they make just what the shops want. The table shows the freight only. Does the plan change if the costs of making are added?',
    correct: 'No, as each plant makes the same number of tiles in any plan',
    wrong: [
      wrong('Yes, as more tiles will then come from the cheaper plant', 'Forgot that all of the supply is needed.', 'Both plants must send all they have, or some shops go short.', true),
      wrong('Yes, as the dearer plant should serve the nearest shops', 'Joined two costs that do not depend on each other.', 'The cost of making is the same wherever the tile goes.'),
      wrong('No, as costs of making never belong in such a table', 'Made a rule out of one case.', 'If supply were higher than demand, they would decide which plant makes less.'),
    ],
    why: 'Each row rises by the same figure on all routes, so the differences stay as they are. With idle capacity it would be another matter.',
  },
];

export const wordTemplates: Template[] = [
  ...[
    factTemplate({ id: 'T14.true-about-the-methods', conceptId: 'c1', difficulty: 'easy', about: 'the transportation problem', facts: TABLE_FACTS, hints: ['Think of a small table with two plants and two shops.'] }),
    states,
    sceneTemplate({ id: 'T14.advice-to-a-shipper', conceptId: 'c8', difficulty: 'medium', scenes: SCENES, hints: ['What does the table show, and what does the method look for?'] }),
  ].map((t) => twoMarks(t)),
  tfTemplate({ id: 'T14.tf-methods', conceptId: 'c1', difficulty: 'easy', facts: TABLE_FACTS, hints: ['Think of a small table with two plants and two shops.'] }),
  tfTemplate({ id: 'T14.tf-test', conceptId: 'c5', difficulty: 'medium', facts: TEST_FACTS, hints: ['The figures come from the used routes and are tried on the empty ones.'] }),
];
