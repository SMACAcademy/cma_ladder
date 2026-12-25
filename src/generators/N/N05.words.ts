/** N05 word templates: how a special case is entered in the table, terms, true statements, and scenes with a planner's decisions. */
import type { Template } from '../api';
import { classifyTemplate, err, fact, factTemplate, item, matchTemplate, sceneTemplate, tfTemplate, type Fact, type Scene } from '../C/costing.shared';
import { twoMarks } from './N04.shared';

const CASE_FACTS: Fact[] = [
  fact('A dummy place takes the goods or the capacity that nobody needs.', 'A dummy place is a real customer who takes goods at a low price.', 'It stands for goods that stay behind or are never made. Nothing travels to it.'),
  fact('The cells of a dummy row may hold a penalty for goods that are not delivered.', 'The cells of a dummy row always hold zero.', 'Zero is right only if a missing delivery costs nothing. A penalty or a lost margin belongs in the cell.'),
  fact('If every place has the same penalty, the penalty does not change who goes short.', 'If every place has the same penalty, the place with the largest demand goes short.', 'The total penalty is then the same in every plan. Freight alone decides.'),
  fact('A barred route gets a cost that is far higher than all others.', 'A barred route gets the cost zero, as nothing is sent on it.', 'The method seeks low costs. A zero would draw goods onto the barred route.'),
  fact('An agreed quantity can be taken out of supply and demand before the rest is planned.', 'An agreed quantity makes a table impossible to solve.', 'Send it first, make the totals smaller by it, and find the best plan for what is left.'),
  fact('In a table of relative losses, a dummy cell that brings nothing holds the full highest profit.', 'In a table of relative losses, a cell with the figure 0 stands for a unit that brings nothing.', 'A relative loss is the highest profit less the profit of the cell. So 0 stands for the best route, and a unit that brings nothing lies the full highest profit below it.'),
  fact('A route that brings a loss can belong to a plan of highest profit.', 'A plan of highest profit never uses a route that brings a loss.', 'If all orders must be filled, the way round such a route may cost even more.'),
  fact('A nil load may only stand where no loop can be drawn from it over used routes.', 'A nil load may stand on any empty route.', 'Inside a loop it would tie no new line, and a figure u or v would still be missing.'),
  fact('A plan with too few used routes can be the best plan.', 'A plan with too few used routes cannot be carried out.', 'It keeps all totals. Only the test needs a nil load.'),
  fact('Overtime at a plant is entered as a source of its own.', 'Overtime at a plant is entered by the average cost of all its units.', 'It has its own limit and its own cost. An average would hide both.'),
  fact('Goods made in June cannot fill the orders of May, so this cell is barred.', 'Goods made in June can fill the orders of May at a negative cost of storage.', 'Time runs one way. If late delivery is allowed, the cell holds the penalty for it.'),
  fact('In a plan over several months, storage takes the part of freight.', 'In a plan over several months, storage is added after the best plan is found.', 'It depends on the months between making and sale. So it must help to decide the plan.'),
];
const BEST_FACTS: Fact[] = [
  fact('An index of nil on an empty route shows that another plan may cost the same.', 'An index of nil on an empty route shows that the plan is not the best yet.', 'Moving goods onto this route changes the cost by nil. Only an index below nil lowers it.'),
  fact('A mix of two best plans is a best plan too.', 'A mix of two best plans always costs a little more than each of them.', 'Each unit moved round the loop changes the cost by nil, whether many move or few.'),
  fact('If all indices of a plan without nil loads are above nil, no other plan is as cheap.', 'If all indices of a plan are above nil, a cheaper plan may still exist far away.', 'Every other plan would use at least one of the empty routes, and each unit there adds to the cost.'),
  fact('Several best plans give the managers a choice at no extra cost.', 'Several best plans show that the problem was set up wrongly.', 'They can choose by other points, such as a safer carrier or a better road.'),
  fact('With several best plans, the loads differ but the lowest cost is the same.', 'With several best plans, the lowest cost depends on the plan that is chosen.', 'Each of them has the lowest cost. That is why each is called best.'),
  fact('A plan can have too few routes and still have only one best answer.', 'A plan with too few routes always has several best answers.', 'The number of used routes and the number of best plans are two different questions.'),
  fact('The loop of a route with the index nil can hold a nil load, and then no goods can move.', 'An index of nil always leads to a second plan with other loads.', 'The nil load would fall below nil. Only the place of the nil load changes.'),
  fact('Two best plans differ only in routes that lie on loops with the index nil.', 'Two best plans must differ in all their routes.', 'Often four loads change, and all others stay.'),
  fact('To avoid a carrier, the firm can choose a best plan that does not use its route, if there is one.', 'To avoid a carrier, the firm must always pay more than the lowest cost.', 'With several best plans, one of them may do without the route.'),
  fact('A small change in one rate can leave only one of two best plans as the best.', 'Two best plans stay equally good, whatever happens to the rates.', 'If the dearer rate lies on a route that only one of them uses, the other one wins.'),
  fact('If a customer asks for a route that has the index nil, the wish can often be met free of charge.', 'If a customer asks for a route that is empty in the best plan, the wish always costs money.', 'Each unit on such a route changes the cost by nil, up to what the loop allows.'),
  fact('A best plan found from another first plan can have other loads.', 'Every first plan leads to the same best loads.', 'It leads to the same lowest cost. With an index of nil, the loads can differ.'),
];

type How = 'column' | 'row' | 'bar' | 'first' | 'source';
const entry = classifyTemplate<How>({
  id: 'N05.how-is-it-entered',
  conceptId: 'c3',
  difficulty: 'medium',
  cats: {
    column: { label: 'As a dummy column', means: 'It takes goods or hours that are left over.' },
    row: { label: 'As a dummy row', means: 'It stands for goods that are missing, with the penalties in its cells.' },
    bar: { label: 'By a cost far above all others', means: 'It keeps a route out of every plan.' },
    first: { label: 'By sending an agreed quantity first', means: 'The quantity is taken off supply and demand, and only the rest is planned.' },
    source: { label: 'As a further source', means: 'It has a limit and costs of its own, so it gets a row of its own.' },
  },
  ask: 'How is this entered in the transportation table?',
  hints: ['Is something left over, missing, forbidden, promised or offered on top?'],
  items: [
    item('The three plants can make 60 fans a week more than the shops want.', 'column', 'source', 'Supply is higher than demand. The 60 fans need a place that takes them on paper.'),
    item('In all, 40 tonnes of storage room at the mills will stay unused this month.', 'column', 'row', 'Room that nobody uses is spare supply.'),
    item('The depots have 50 pumps too few for their dealers. Each dealer who waits gets a discount.', 'row', 'column', 'Goods are missing. The discount goes into the cells of the dummy row.'),
    item('Orders are higher than output. For each order not filled, the firm loses a margin that differs from town to town.', 'row', 'bar', 'The missing output becomes a row, with the lost margins as its costs.'),
    item('Lorries may not cross the old bridge between plant B and shop Q.', 'bar', 'first', 'The route exists on the map, but no plan may use it.'),
    item('Shop R does not accept goods from plant C, as their quality has been poor.', 'bar', 'row', 'This one pair is out of the question.'),
    item('Goods made in August cannot fill the orders of July.', 'bar', 'column', 'Such a cell must stay empty in every plan.'),
    item('Under a contract, plant A sends just 30 units a week to shop P.', 'first', 'bar', 'The 30 units are fixed. The rest can be planned freely.'),
    item('A carrier was paid in advance for 20 loads from mill B to market S. These loads will run in any case.', 'first', 'source', 'What is settled is taken off the totals before the planning starts.'),
    item('Plant B can work on Saturdays at a wage that is one half higher.', 'source', 'first', 'The Saturday output has its own limit and its own cost.'),
    item('Another maker offers up to 80 coolers a month at a fixed price, sent to any depot.', 'source', 'row', 'The offer is a source with a supply of 80.'),
    item('A plant has 70 finished units from last month in its store.', 'source', 'column', 'The stock can be sent out like new goods, at a cost of its own.'),
    item('One customer must get all it has ordered, though supply does not cover all orders.', 'bar', 'first', 'It is open which plants serve this customer, so nothing can be sent first. But the customer’s cell in the dummy row may not be used.'),
  ],
});

const terms = matchTemplate({
  id: 'N05.match-terms',
  conceptId: 'c5',
  difficulty: 'easy',
  intro: 'Match each term with its meaning.',
  heads: ['Term', 'Meaning'],
  pairs: [
    ['Unbalanced problem', 'Total supply and total demand differ'],
    ['Dummy source', 'Row for goods that are missing'],
    ['Dummy destination', 'Column for goods that are left over'],
    ['Prohibited route', 'Pair that no plan may use'],
    ['Big M', 'Cost far higher than all others'],
    ['Preferred route', 'Pair on which a quantity is sent in any case'],
    ['Relative loss', 'Highest profit of the table less the profit of a route'],
    ['Alternative optimum', 'Second plan with the same lowest cost'],
    ['Degeneracy', 'Too few used routes for the test'],
  ],
  hints: ['A source stands in a row, a destination in a column.'],
});

const wrong = (text: string, mistake: string, why: string, key?: true) => err(text, mistake, why, key);
const SCENES: Scene[] = [
  {
    stem: 'Orders are 40 units above supply. Shop P has the lowest penalty, ₹ 6 a unit. Shop R has a penalty of ₹ 9. In the best plan, R goes short and not P. The sales manager calls this a mistake. What is the best answer?',
    correct: 'Leaving R out saves so much freight that it outweighs the ₹ 3',
    wrong: [
      wrong('It is a mistake, as the lowest penalty must go first', 'Looked at the penalties alone.', 'The total of freight and penalties is to be low. R may be dear to reach.', true),
      wrong('R goes short, as it has the smallest demand', 'Named a reason that plays no part.', 'The size of the demand does not decide. The costs do.'),
      wrong('The dummy row was filled at random, so any shop is right', 'Took the dummy for a mere form.', 'With penalties in its cells, the dummy row is planned like any other.'),
    ],
    why: 'The dummy row competes with the real ones. It serves the shop at which penalty less saved freight is lowest.',
  },
  {
    stem: 'A planner puts ₹ 0 into the cells of a dummy row. The firm in fact loses a margin of ₹ 25 to ₹ 60 on each order not filled. What is the effect?',
    correct: 'The plan has the lowest freight, but may lose the best margins',
    wrong: [
      wrong('None, as goods that do not exist cost nothing', 'Took zero for the truth.', 'No freight is paid, but the margin is gone. That is a cost of the plan.', true),
      wrong('The table becomes unbalanced again', 'Mixed up costs and totals.', 'The totals agree. Only the cells are wrong.'),
      wrong('The freight comes out too low by the lost margins', 'Mixed up freight and margin.', 'The freight is right. What is missing is the other cost.'),
    ],
    why: 'With zeros, the method cares only about freight. The lost margins differ, so they have to stand in the cells.',
  },
  {
    stem: 'A route is barred for this month. A trainee leaves its cell out by writing ₹ 0. After solving, 70 units are planned on this very route. What went wrong?',
    correct: 'The barred cell needs a very high cost, not a zero',
    wrong: [
      wrong('The test was made with the wrong start for u and v', 'Looked for the fault in the test.', 'Any start gives the same result. The figure in the cell is wrong.', true),
      wrong('Nothing, as 70 units at ₹ 0 cost the firm nothing', 'Believed the table.', 'The route is closed. The goods cannot travel there at all.'),
      wrong('A dummy column is missing for the barred route', 'Took a ban for spare goods.', 'The totals agree. A ban concerns one pair only.'),
    ],
    why: 'The method looks for low costs and is drawn to the zero. A cost M far above all others keeps it away.',
  },
  {
    stem: 'After solving, the best plan still uses the route with the cost M. The planner checks everything and finds no slip. What does this mean?',
    correct: 'With this ban, supply and demand cannot be matched',
    wrong: [
      wrong('M was too small, and a larger one will help', 'Looked for the fault in the figure.', 'If any plan could do without the route, it would be far cheaper than one with M.', true),
      wrong('The route is allowed after all, as the plan is the best', 'Let the table decide about the ban.', 'The ban is a fact. The table shows that not all wishes can be met with it.'),
      wrong('One more round of improvement will remove it', 'Expected the test to go on.', 'The plan is already the best. No loop lowers its cost.'),
    ],
    why: 'M in the final plan is a message: some place can be served only over the barred route. The firm has to lift the ban, find another source, or let the place go short.',
  },
  {
    stem: 'A firm earns ₹ 30 on its best route and ₹ 4 on its worst one. A manager wants to strike out the worst route, although all orders must be filled. The best plan sends 25 units over it. What is right?',
    correct: 'Keep it, as all other ways of filling the orders earn less in total',
    wrong: [
      wrong('Strike it out, as 25 units at ₹ 30 would bring ₹ 650 more', 'Thought that the best route has room for all.', 'The best route is limited by the supply and demand of its own row and column.', true),
      wrong('Strike it out, as each route has to earn the average', 'Set a rule of its own.', 'What counts is the profit of the whole plan.'),
      wrong('Keep it, as a route may never be left empty', 'Took a wrong reason.', 'Most routes are empty in every plan. The total profit is the reason.'),
    ],
    why: 'The plan has the highest total profit. Taking the 25 units off this route forces other loads onto poorer ones.',
  },
  {
    stem: 'Two best plans cost ₹ 7,350 each. Plan 1 sends 40 cans over a hill road that is often closed in the rains. Plan 2 does without it. The season of rain begins next week. What should the dairy do?',
    correct: 'Use plan 2, as it costs the same and carries less risk',
    wrong: [
      wrong('Use plan 1, as it was found first', 'Let the order decide.', 'Which plan turns up first depends on the start. It says nothing about its worth.', true),
      wrong('Add up both plans and send twice the goods', 'Took two choices for one task.', 'Each plan fills all orders on its own.'),
      wrong('Go on solving until only one plan is left', 'Asked the method to break the tie.', 'Both have the lowest cost. The method cannot tell them apart.'),
    ],
    why: 'If the costs are equal, other points decide. That is the use of a second best plan.',
  },
  {
    stem: 'Plant A makes a unit for ₹ 80, plant B for ₹ 95. Together they can make more than is wanted. A planner uses the table with freight alone and says: “Making costs are the business of the plants.” What is the weak point?',
    correct: 'The plan also decides how much each plant makes, so its costs count',
    wrong: [
      wrong('None, as the making costs are the same in every plan', 'Overlooked the spare capacity.', 'That would be true only if both plants made a fixed quantity.', true),
      wrong('The planner should use the average making cost of ₹ 87.50', 'Smoothed out the difference.', 'An average for both plants changes nothing in the plan. The difference is what matters.'),
      wrong('Freight must not stand in a table with making costs', 'Kept the two costs apart.', 'Both change with the plan, so both belong in the cell.'),
    ],
    why: 'With spare capacity, one unit more from A means one less from B. This saves ₹ 15 of making cost, which can pay for a longer way.',
  },
  {
    stem: 'A best plan leaves 30 hours of normal time idle at plant A and uses overtime at plant B. The union calls this absurd. What can the planner answer?',
    correct: 'Making at A and sending from there costs more than overtime at B',
    wrong: [
      wrong('The union is right, as normal time always comes before overtime', 'Compared the wages only.', 'Material, wages and freight count together. A may be far from the place that needs the goods.', true),
      wrong('The dummy column was filled by mistake', 'Blamed the dummy.', 'The dummy shows idle time wherever it is cheapest to leave it.'),
      wrong('Overtime must be paid in any case, so it should be used', 'Took overtime for a fixed cost.', 'Only the hours that are worked are paid extra.'),
    ],
    why: 'The table compares whole costs, from making to delivery. If the two plants are to share the work in another way, the index shows the price.',
  },
  {
    stem: 'In June a plant can make goods at ₹ 50. In July the cost rises to ₹ 58. Storage costs ₹ 5 a month. In June there is free capacity. When should the goods for July be made?',
    correct: 'In June, as far as capacity allows',
    wrong: [
      wrong('In July, as storage is a waste of money', 'Looked at storage alone.', 'Storage of ₹ 5 avoids a rise of ₹ 8.', true),
      wrong('Half in June and half in July, to spread the risk', 'Split without a reason in the costs.', 'Each unit made in June saves ₹ 3.'),
      wrong('In May at the latest, as early goods are always cheaper', 'Went further back than needed.', 'Each month more adds ₹ 5 of storage, and nothing is said about a lower cost in May.'),
    ],
    why: 'Making in June and storing costs 50 + 5 = ₹ 55, against ₹ 58 in July.',
  },
  {
    stem: 'A plan for 3 plants and 3 shops uses four routes. A trainee puts the nil load on the cheapest empty route. It forms a loop with three used routes. Now some figures u and v are still missing. What should be done?',
    correct: 'Move the nil load to an empty route that forms no loop',
    wrong: [
      wrong('Add a second nil load on the next cheapest route', 'Went on adding.', 'Five used routes are enough, if they form no loop.', true),
      wrong('Set the missing figures at nil as well', 'Chose freely more than once.', 'Only one figure may be chosen. The others must follow from the used routes.'),
      wrong('Give up the test, as the plan cannot be the best', 'Took too few routes for a bad plan.', 'The plan may well be the best. The test just needs another cell.'),
    ],
    why: 'A nil load inside a loop ties lines that are tied already. It has to join the two groups of lines that have no link yet.',
  },
  {
    stem: 'A customer asks that 20 units come from plant C, as its colour fits better. The route from C is empty in the best plan, with an index of ₹ 0. The loop allows 35 units. What should the firm say?',
    correct: 'Yes, as the wish can be met at the same lowest cost',
    wrong: [
      wrong('No, as every change of the best plan costs money', 'Forgot the plans that are equally good.', 'An index of nil means that the change costs nothing.', true),
      wrong('Yes, if the customer pays the freight of the new route', 'Charged a cost that is balanced elsewhere.', 'Other loads fall at the same time. The total stays the same.'),
      wrong('Yes, but all 35 units must be moved', 'Thought that a loop has to be used in full.', 'Any quantity up to 35 may be moved. The cost stays the same.'),
    ],
    why: 'Moving 20 units round the loop changes the cost by 20 × 0 = nil. The result is a mix of two best plans.',
  },
  {
    stem: 'Under a contract, mill A must send at least 30 sacks to market Q. The best plan without the contract sends 45 sacks there. A clerk still takes 30 sacks out first and plans the rest afresh. How does this change the cost?',
    correct: 'Not at all, as the best plan keeps the contract anyway',
    wrong: [
      wrong('The cost rises, as every promise has its price', 'Took each promise for a burden.', 'A promise costs something only if the best plan would break it.', true),
      wrong('The cost falls by the freight of 30 sacks', 'Forgot the freight of the first 30.', 'They travel too, and their freight belongs to the plan.'),
      wrong('The cost cannot be found, as the totals have changed', 'Took smaller totals for a problem.', 'Row A and column Q both lose 30. The table stays balanced.'),
    ],
    why: 'The clerk’s way is right and finds the same plan: 30 first and 15 more on the same route.',
  },
  {
    stem: 'Supply is 500 and demand 440. A planner sends all 500 units out, “so that nobody has to deal with a dummy”. Each shop gets some units more than it ordered. What is wrong with this?',
    correct: 'The freight for 60 units is wasted, and the shops did not order them',
    wrong: [
      wrong('Nothing, as the shops will sell the units later', 'Counted on sales that are not known.', 'Nobody has ordered them. They cost freight now and storage later.', true),
      wrong('The table then has too many used routes', 'Looked at the method only.', 'The number of routes is not the point. The plan does not answer the question asked.'),
      wrong('The 60 units should all go to the nearest shop', 'Kept the idea and changed the place.', 'No shop wants them. They should stay at the cheapest place.'),
    ],
    why: 'The dummy column shows which sources should hold back how much. That is an answer the firm needs.',
  },
];

export const wordTemplates: Template[] = [
  ...[
    factTemplate({ id: 'N05.true-about-special-cases', conceptId: 'c1', difficulty: 'easy', about: 'special cases of the transportation problem', facts: CASE_FACTS, hints: ['What does the cell cost the firm in truth?'] }),
    terms,
    entry,
    sceneTemplate({ id: 'N05.judge-the-decision', conceptId: 'c7', difficulty: 'medium', scenes: SCENES, hints: ['Compare whole plans, not single cells.'] }),
    factTemplate({ id: 'N05.true-about-several-best-plans', conceptId: 'c6', difficulty: 'medium', about: 'several best plans', facts: BEST_FACTS, hints: ['An index of nil means that the change costs nothing.'] }),
  ].map((t) => twoMarks(t)),
  tfTemplate({ id: 'N05.tf-special-cases', conceptId: 'c2', difficulty: 'easy', facts: CASE_FACTS, hints: ['What does the cell cost the firm in truth?'] }),
  tfTemplate({ id: 'N05.tf-several-best-plans', conceptId: 'c6', difficulty: 'medium', facts: BEST_FACTS, hints: ['An index of nil means that the change costs nothing.'] }),
];
