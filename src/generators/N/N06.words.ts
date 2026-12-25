/** N06 word templates: true statements on the model and on round trips, how a case enters the table, terms, and scenes with decisions. */
import type { Template } from '../api';
import { classifyTemplate, err, fact, factTemplate, item, matchTemplate, sceneTemplate, tfTemplate, type Fact, type Scene } from '../C/costing.shared';
import { twoMarks } from './N06.shared';

const MODEL_FACTS: Fact[] = [
  fact('An assignment is a transportation problem in which each supply and each demand is 1.', 'An assignment is a transportation problem in which each supply is 1 and the demands are free.', 'One person takes one task, and one task takes one person.'),
  fact('Seen as a transportation plan, every full assignment has too few used cells.', 'Seen as a transportation plan, an assignment has just as many used cells as the test needs.', 'For five people it uses 5 cells, and the test needs 9.'),
  fact('Each decision of the programme is 0 or 1.', 'Each decision of the programme is a share between 0 and 100%.', 'A pair is chosen or not. Half a person cannot take half a task here.'),
  fact('The figures taken off rows and columns add up to the lowest total, once the plan stands on zeros.', 'The figures taken off rows and columns say nothing about the lowest total.', 'Every plan loses this same sum. A plan on zeros has nothing left above it.'),
  fact('The fewest lines that cover all zeros equal the largest number of zeros with no two in one line.', 'The fewest lines that cover all zeros equal the number of all zeros.', 'So as many lines as rows mean that a full plan on zeros exists.'),
  fact('The order of the matrix is the number of its rows, when it is square.', 'The order of the matrix is the number of its cells.', 'Five rows and five columns: order 5. The number of lines is compared with it.'),
  fact('If the rows are people, a dummy row stands for a task that stays undone or goes outside.', 'If the rows are people, a dummy row stands for a person who stays free.', 'The row adds a person who is missing. The task beside it has nobody to do it.'),
  fact('If tasks go outside at different fees, the fees belong in the added row.', 'If tasks go outside at different fees, the cheapest fee is added at the end.', 'The fees must take part in the choice of the task.'),
  fact('A cost that is the same for all pairs of a row does not change the best plan.', 'A cost that is the same for all pairs of a row can change the best plan.', 'Each plan uses the row once, so each plan rises by the same amount.'),
  fact('In a table of opportunity losses, a dummy cell that brings nothing holds the full highest profit.', 'In a table of opportunity losses, a 0 stands for a pair that brings nothing.', 'The loss is the highest profit less the profit of the pair. So 0 stands for the best pair of all.'),
  fact('A person with the lowest figure for a task may still get another task in the best plan.', 'In the best plan, each task goes to the person with the lowest figure for it.', 'One person can have the lowest figure in several columns.'),
  fact('With a barred pair, the lowest total stays the same or rises.', 'With a barred pair, the lowest total can fall.', 'A ban only takes plans away. It never adds one.'),
];
const TRIP_FACTS: Fact[] = [
  fact('The lowest assignment of next towns is never longer than the shortest round trip.', 'The lowest assignment of next towns is always longer than the shortest round trip.', 'Each round trip is such an assignment too. So the best assignment cannot be longer.'),
  fact('If the best assignment is one single round, it is the shortest round trip.', 'If the best assignment is one single round, a shorter round trip may still exist.', 'No round trip can lie below the lowest assignment.'),
  fact('The way from a town to itself is barred.', 'The way from a town to itself gets the distance nil.', 'With a nil there, every town would simply be sent to itself.'),
  fact('An assignment can fall into small rounds, as it only asks for one next town for each town.', 'An assignment falls into small rounds only after a slip in the working.', 'Nothing in the table says that all towns must hang together.'),
  fact('Every round trip leaves out at least one leg of a small round.', 'Every round trip uses all legs of a small round.', 'With all its legs, the vehicle would be back too early. So barring them one by one loses no round trip.'),
  fact('A branch can be dropped if its lowest total is not below a round trip that is known.', 'A branch can be dropped if its plan falls into small rounds.', 'All its round trips are at least as long as this total.'),
  fact('Always driving to the nearest town left does not always give the shortest round.', 'Always driving to the nearest town left gives the shortest round.', 'The way home from the last town can be very long.'),
  fact('Barring one more leg can only make the lowest total rise or stay.', 'Barring one more leg can make the lowest total fall.', 'A ban takes plans away.'),
  fact('For six towns there are 120 round trips, if both directions count.', 'For six towns there are only 6 round trips.', '5 × 4 × 3 × 2 × 1 = 120. For eleven towns it is more than 3 million.'),
  fact('The start of a round trip does not change its length.', 'The start of a round trip has to be the town in the middle.', 'The same legs are driven, wherever the round begins.'),
  fact('With one-way roads, the way back can be longer than the way out.', 'The table of distances must be the same in both directions.', 'The method works with any table. Each direction has a cell of its own.'),
  fact('Setting up machines for products in a cycle can be solved like a round trip.', 'A round trip can only stand for travel between towns.', 'The change from one product to the next has a cost, like the way from town to town.'),
];

type How = 'person' | 'task' | 'bar' | 'turn' | 'same';
const entry = classifyTemplate<How>({
  id: 'N06.how-does-it-enter-the-table',
  conceptId: 'c3',
  difficulty: 'medium',
  cats: {
    person: { label: 'Add a row', means: 'The rows are people. A row is added if a person is missing.' },
    task: { label: 'Add a column', means: 'The columns are tasks. A column is added if a task is missing.' },
    bar: { label: 'Bar one or more pairs', means: 'A barred pair can never be part of the plan.' },
    turn: { label: 'Take all figures from the highest', means: 'This turns a table of profits into relative losses.' },
    same: { label: 'Leave the best plan as it is', means: 'A change that hits all pairs of one line changes every plan alike.' },
  },
  ask: 'A table has people in its rows and tasks in its columns. It holds costs, unless something else is said. What does this case ask for?',
  hints: ['Is a person or a task missing, is a pair forbidden, or does the case change every plan alike?'],
  items: [
    item('Four fitters are there for five repairs. One repair has to wait until next week.', 'person', 'task', 'A person is missing for the fifth repair.'),
    item('An outside firm would take any one of the six orders at a fee, as only five teams are free.', 'person', 'bar', 'The outside firm works like a sixth person, with its fees as costs.'),
    item('Six singers have applied, and five concerts are planned.', 'task', 'person', 'A task is missing for the sixth singer.'),
    item('Of seven taxis only six are needed tonight. One driver goes home without pay.', 'task', 'same', 'The free evening is a seventh task that costs nothing.'),
    item('Nurse C has no licence for the operating theatre.', 'bar', 'person', 'This one pair is out of the question.'),
    item('Two judges may not hear cases from their home towns.', 'bar', 'task', 'For each judge, one pair is forbidden.'),
    item('In a round trip, a van must not be sent from a town to the same town.', 'bar', 'turn', 'The cells on the diagonal may never be used.'),
    item('The table shows the orders that each agent is likely to win in each town.', 'turn', 'same', 'More orders are better, so the table must be turned.'),
    item('A school wants the highest total of marks for the match of teachers and classes.', 'turn', 'person', 'Marks are good. The method seeks the lowest figure.'),
    item('Welder B gets a rise and now costs ₹ 40 more on every job.', 'same', 'bar', 'Welder B does one job in any plan, so each plan costs ₹ 40 more.'),
    item('The road to site 3 is closed, and everybody needs one hour more to get there.', 'same', 'bar', 'Site 3 is served once in every plan, so each plan takes one hour more.'),
    item('Each of the four guides gets a fixed fee of ₹ 900 for the day, whatever the tour.', 'same', 'person', 'The fees are the same in every plan.'),
    item('Trainer D refuses to work in the north zone, and the firm accepts this.', 'bar', 'same', 'The firm has accepted a ban on one pair.'),
  ],
});

const terms = matchTemplate({
  id: 'N06.match-terms',
  conceptId: 'c7',
  difficulty: 'easy',
  intro: 'Match each term with its meaning.',
  heads: ['Term', 'Meaning'],
  pairs: [
    ['Reduced matrix', 'Table after the lowest figures of rows and columns are taken off'],
    ['Order of the matrix', 'Number of rows of the square table'],
    ['Opportunity loss', 'Highest profit of the table less the profit of a pair'],
    ['Restricted assignment', 'Problem in which some pairs are barred'],
    ['Unbalanced assignment', 'Problem with more people than tasks, or fewer'],
    ['Travelling salesman problem', 'Search for the shortest round through all towns'],
    ['Small round', 'Loop that comes back before all towns are visited'],
    ['Lower limit', 'Total that no plan can go below'],
    ['Layover', 'Wait of a crew away from home between two flights'],
  ],
  hints: ['Two of the terms belong to round trips.'],
});

const wrong = (text: string, mistake: string, why: string, key?: true) => err(text, mistake, why, key);
const SCENES: Scene[] = [
  {
    stem: 'The new machine would do job C for ₹ 90 less than the old one. After solving the table with five machines, the total falls by ₹ 140. The seller asks for a rent of ₹ 120 a week. What should the firm do?',
    correct: 'Take the machine, as the whole plan gains ₹ 140',
    wrong: [
      wrong('Refuse, as the machine saves only ₹ 90 on its job', 'Looked at one job alone.', 'The other jobs move to better machines as well. The total counts.', true),
      wrong('Refuse, as rent is a fixed cost and never pays', 'Judged by the name of the cost.', 'The rent is ₹ 120 and the saving ₹ 140.'),
      wrong('Take the machine, as it gains 90 + 140 = ₹ 230', 'Counted a saving twice.', 'The ₹ 90 are a part of the ₹ 140.'),
    ],
    why: 'A new machine frees an old one for another job. So its worth is the fall of the lowest total.',
  },
  {
    stem: 'Two plans have the same highest profit. In plan 1, contract 4 is turned down, in plan 2 contract 1. Contract 1 comes from a customer who has bought for ten years. What should the firm do?',
    correct: 'Choose plan 1, as it keeps the old customer at no cost',
    wrong: [
      wrong('Toss a coin, as both plans earn the same', 'Stopped at the figures.', 'If the profits are equal, other reasons may decide.', true),
      wrong('Do half of each plan', 'Mixed two plans of whole people.', 'A person takes a contract or leaves it. Halves do not exist here.'),
      wrong('Solve again until one plan is better', 'Asked the method to break the tie.', 'Both plans are proved to be the best.'),
    ],
    why: 'The second best answer is a free choice. An old customer is a good reason to use it.',
  },
  {
    stem: 'Five jobs, four workers. A clerk puts zeros into the fifth row. The plan leaves job 2 undone. Then the clerk finds that an undone job 2 costs a penalty of ₹ 5,000, and the other jobs cost none. What now?',
    correct: 'Put the penalties into the fifth row and solve again',
    wrong: [
      wrong('Keep the plan and add ₹ 5,000 to its cost', 'Added at the end what should have decided.', 'With the penalty in the table, another job may stay undone.', true),
      wrong('Bar all pairs of job 2, so that nobody has to do it', 'Turned the meaning round.', 'This would force job 2 into the fifth row, where the penalty waits.'),
      wrong('Nothing, as a dummy row must hold zeros', 'Took a habit for a rule.', 'The row holds what an undone job costs. That can be more than nil.'),
    ],
    why: 'What it costs to leave a job undone is part of the choice. It has to stand in the table before solving.',
  },
  {
    stem: 'The table for five sales people holds expected sales. Travel costs differ a lot between the pairs. The manager wants the plan with the highest sales. What is the best advice?',
    correct: 'Put the profit of each pair into the table, after travel',
    wrong: [
      wrong('Agree, as the plan with the highest sales earns the most', 'Took sales for profit.', 'High sales in a far zone can be eaten up by travel.', true),
      wrong('Solve for the lowest travel costs', 'Went to the other extreme.', 'Then the sales play no part at all.'),
      wrong('Solve both tables and take the average plan', 'Mixed two plans.', 'There is no average of two assignments. One table must hold the whole gain.'),
    ],
    why: 'The firm wants profit. All that differs between the pairs belongs in one figure: margin on sales less travel.',
  },
  {
    stem: 'After row and column operations a student needs four lines for a table of order 5. The student stops, as “each row and each column has a zero”. What is wrong?',
    correct: 'Four lines are too few, so no full plan stands on zeros yet',
    wrong: [
      wrong('Nothing, a zero in each line is all that is needed', 'Stopped too early.', 'Two rows may share their only zero. Then one of them gets nothing.', true),
      wrong('The column operation must be made once more', 'Repeated a step without effect.', 'Each column already has a zero. Taking off nil changes nothing.'),
      wrong('The table has to be turned round first', 'Mixed up two cases.', 'Turning is needed for profits only.'),
    ],
    why: 'The number of lines must reach the order of the matrix. If not, the table is improved by the lowest figure without a line.',
  },
  {
    stem: 'A cleaning firm pays each of its five teams the same for a day. The table shows the hours of each team at each house. The owner asks which plan has the lowest wages. What is the answer?',
    correct: 'All plans, as the wages do not depend on who goes where',
    wrong: [
      wrong('The plan with the lowest hours', 'Took hours for wages.', 'The day is paid in full, however long the work takes.', true),
      wrong('The plan in which the fastest team does the largest house', 'Set up a rule of thumb.', 'The wages are the same in this plan too.'),
      wrong('The plan with the most equal hours', 'Mixed fairness with cost.', 'This may please the teams, but it saves no wages.'),
    ],
    why: 'The lowest total of hours helps only if saved hours have a use, such as a further house or less overtime.',
  },
  {
    stem: 'A bus firm solves its crew table for waits. The best plan lets three crews live in Pune and two in Kochi. All five crews live in Pune today. What should be weighed before the change?',
    correct: 'The hours saved each month against the cost of moving two crews',
    wrong: [
      wrong('Nothing, as the plan is proved to be the best', 'Forgot what the table does not hold.', 'It shows waits only. Moving families costs money and goodwill.', true),
      wrong('Whether five crews can be divided by two', 'Looked for an equal split.', 'The number in each city follows from the flights or buses, not from a rule.'),
      wrong('Whether all crews can live halfway', 'Left the two cities.', 'A crew that lives in neither city waits away from home twice.'),
    ],
    why: 'The proof holds for the figures in the table. A move is paid once, and the saving comes every month.',
  },
  {
    stem: 'A plan for next towns gives A–B, B–A, C–D, D–E, E–C with 48 km. A driver finds a round of 50 km through all five towns. The planner wants to search for days for a better one. What is right?',
    correct: 'At most 2 km can still be gained, so a long search hardly pays',
    wrong: [
      wrong('The driver’s round must be wrong, as 48 km is the shortest', 'Took small rounds for a round trip.', 'The plan of 48 km never joins the five towns.', true),
      wrong('The search must go on until a round of 48 km is found', 'Thought that the limit can always be reached.', 'Such a round may not exist. The 48 km are only a lower limit.'),
      wrong('Nothing is known until all 24 rounds are measured', 'Overlooked the lower limit.', 'No round lies below 48 km. That is known at once.'),
    ],
    why: 'The assignment gives a lower limit, and a real round gives an upper one. The gap shows what a search can bring.',
  },
  {
    stem: 'The highest profit without any ban is ₹ 86,000. Surveyor B may not go to village 3, and the best profit falls to ₹ 81,000. A permit for B costs ₹ 4,000. What follows?',
    correct: 'Buy the permit, as the ban costs ₹ 5,000',
    wrong: [
      wrong('Do not buy it, as B earns less than ₹ 4,000 in village 3', 'Looked at one cell.', 'What counts is the change of the whole plan.', true),
      wrong('Do not buy it, as a permit never changes a profit', 'Forgot why the pair was barred.', 'The permit lifts the ban and brings the better plan back.'),
      wrong('Buy it, as each permit brings ₹ 81,000', 'Compared with the wrong figure.', 'The firm earns ₹ 81,000 without the permit too.'),
    ],
    why: 'The price of a ban is the best result without it less the best result with it: 86,000 − 81,000.',
  },
  {
    stem: 'A bakery changes its oven from bread to cake to buns and back to bread each day. Each change has a cost of its own, and the costs differ by direction. How can the best order be found?',
    correct: 'As a round trip, with the products as towns',
    wrong: [
      wrong('As a plain assignment of products to ovens', 'Saw a match of two groups.', 'There is one oven. The question is the order of the products.', true),
      wrong('By making the product with the cheapest change first', 'Used a rule of thumb.', 'The last change back can then be very dear.'),
      wrong('It cannot be found, as the costs differ by direction', 'Thought that both directions must cost the same.', 'Each direction has a cell of its own.'),
    ],
    why: 'Each product is left once and entered once, and the day ends where it began. That is a round through all products.',
  },
  {
    stem: 'In a table of profits, one pair shows a loss of ₹ 3,000. A trainee bars this pair at once. There are as many people as tasks. Is this right?',
    correct: 'No, as the best plan may need this pair to free better ones',
    wrong: [
      wrong('Yes, as a loss can never belong to the best plan', 'Judged a single pair.', 'All tasks must be filled. The other ways may lose even more.', true),
      wrong('Yes, as figures below nil cannot be turned', 'Feared the sign.', 'The highest figure less a loss gives a larger figure. The method works.'),
      wrong('No, as a plan must use each pair once', 'Mixed up pairs and lines.', 'A plan uses each row and each column once, not each pair.'),
    ],
    why: 'Only a real ban may be entered as a ban. If tasks may stay undone, a dummy can take the loss-making one.',
  },
  {
    stem: 'A firm assigns its four teams afresh each day and saves 25 minutes a day in all. The teams complain that they never get to know a site. What is a sound answer?',
    correct: 'Compare the 25 minutes with the time lost by constant change',
    wrong: [
      wrong('Go on, as the method proves that each day’s plan is the best', 'Took the table for the whole truth.', 'The table leaves out what teams learn at a site.', true),
      wrong('Stop using such tables, as they ignore people', 'Threw the tool away.', 'The cost of a change can be put into the table.'),
      wrong('Ask the teams to find a plan with less than the lowest total', 'Asked for something that cannot exist.', 'No plan lies below the lowest total.'),
    ],
    why: 'A cost of change can be added to each pair that is new. Then the table decides when a change pays.',
  },
];

export const wordTemplates: Template[] = [
  ...[
    factTemplate({ id: 'N06.true-about-the-model', conceptId: 'c1', difficulty: 'easy', about: 'the assignment problem', facts: MODEL_FACTS, hints: ['A plan uses each row and each column just once.'] }),
    terms,
    entry,
    sceneTemplate({ id: 'N06.judge-the-choice', conceptId: 'c6', difficulty: 'medium', scenes: SCENES, hints: ['Compare whole plans, and ask what the table leaves out.'] }),
    factTemplate({ id: 'N06.true-about-round-trips', conceptId: 'c7', difficulty: 'medium', about: 'round trips', facts: TRIP_FACTS, hints: ['Every round trip is an assignment of next towns, but not the other way round.'] }),
  ].map((t) => twoMarks(t)),
  tfTemplate({ id: 'N06.tf-model', conceptId: 'c2', difficulty: 'easy', facts: MODEL_FACTS, hints: ['A plan uses each row and each column just once.'] }),
  tfTemplate({ id: 'N06.tf-round-trips', conceptId: 'c7', difficulty: 'medium', facts: TRIP_FACTS, hints: ['Every round trip is an assignment of next towns, but not the other way round.'] }),
];
