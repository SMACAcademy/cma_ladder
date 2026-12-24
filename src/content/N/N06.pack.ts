/**
 * N06 Assignment and the travelling salesman: the topic pack. The steps of the Hungarian method are known from Paper 9.
 * Here the learner sees why it proves a plan, and uses it for decisions: which task goes outside, which machine goes,
 * which of two best plans to take, where crews live, and how small rounds become one round trip.
 */
import type { Costs } from '@/engine/operations/assignment';
import type { Flight } from '@/engine/operations/roundTrips';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';
import { roundsPicture } from './N06.drawing';

const T = 'N06';

const concepts: Concept[] = [
  { id: 'c1', title: 'The model behind the table', oneLiner: 'Each pair is a decision of 0 or 1. Each person and each task is a limit.', links: ['c2'] },
  { id: 'c2', title: 'Why the zeros prove a plan', oneLiner: 'What is taken off rows and columns comes off every plan. So the sum is a lower limit.', links: ['c1', 'c5'] },
  { id: 'c3', title: 'Unequal numbers and bans', oneLiner: 'An added row holds what an undone task costs. A ban is a pair that no plan may use.', links: ['c4', 'c6'] },
  { id: 'c4', title: 'The highest profit', oneLiner: 'Take every figure from the highest one, the dummy too. Read the profit in the first table.', links: ['c3', 'c5'] },
  { id: 'c5', title: 'Several best plans', oneLiner: 'More than one choice of zeros gives a free choice. Other reasons decide.', links: ['c2', 'c6'] },
  { id: 'c6', title: 'Decisions built on a plan', oneLiner: 'Solve with and without the change. The fall of the lowest total is what it is worth.', links: ['c3', 'c5'] },
  { id: 'c7', title: 'The round trip', oneLiner: 'The assignment may fall into small rounds. Bar their legs one by one and compare.', links: ['c2', 'c8'] },
  { id: 'c8', title: 'Crews out and back', oneLiner: 'Each pair of flights has two possible homes. The shorter wait goes into the table.', links: ['c7', 'c6'] },
];

// ---------------------------------------------------------------- worked figures

/** Profit in ₹ thousand: four teams, five contracts; B may not take contract 3. */
export const PROFIT: Costs = [[42, 60, 38, 44, 44], [32, 24, null, 32, 34], [46, 24, 50, 26, 40], [50, 52, 24, 50, 58]];
/** Cost of a week in ₹ hundred: four jobs, four old machines and a new one. */
export const MACHINES: Costs = [[35, 41, 36, 35, 31], [47, 46, 26, 43, 38], [43, 43, 44, 34, 23], [21, 47, 50, 20, 28]];
/** Kilometres between five towns. */
export const TOWNS: Costs = [[null, 35, 30, 20, 40], [15, null, 26, 23, 21], [26, 17, null, 11, 14], [13, 38, 25, null, 24], [28, 11, 15, 18, null]];
const fly = (h: number, m: number, air: number): Flight => ({ leaves: h * 60 + m, lands: h * 60 + m + air });
/** Flights from Kochi to Pune (1 to 3) and back (A to C). */
export const OUT: Flight[] = [fly(5, 15, 105), fly(7, 15, 105), fly(9, 15, 105)];
export const BACK: Flight[] = [fly(11, 0, 135), fly(12, 0, 135), fly(20, 0, 135)];

const LETTERS = ['A', 'B', 'C', 'D', 'E'];
const body = (t: Costs, none: string) => t.map((r, i) => [LETTERS[i] as string, ...r.map((x) => (x === null ? none : String(x)))]);
const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c5',
    difficulty: 'medium',
    text: 'In the lesson, Tejaswini Surveys has two best plans. In one it turns down contract 1, in the other contract 4. The customer of contract 4 pays in advance, the customer of contract 1 only after a year. What should the firm do?',
    hints: ['The profits are equal. What else differs?'],
    working: 'Both plans earn ₹ 2,00,000. Plan 2 uses contract 1, plan 1 uses contract 4.',
    explanation: 'Take plan 1 with contract 4. The money comes earlier and is safer, and the profit is the same.',
    choices: [
      'Take plan 1, as contract 4 brings the same profit and earlier money',
      ['Take plan 2, as contract 1 stands first in the table', 'Let the order of the table decide.', 'The numbers of the contracts say nothing about their worth.', 'key'],
      ['Take both contracts and leave team D at home', 'Changed the plan by hand.', 'Team B can take only one contract, and team D earns most with contract 5.'],
      ['Solve again, as two best plans show a slip', 'Took a tie for a mistake.', 'Two plans can have the same highest profit.'],
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'medium',
    text: 'In the lesson, the branch without leg A–D ends at 86 km and still falls into two rounds. Why does nobody have to work on it further?',
    hints: ['How long is the round trip that the other branch found?'],
    working: 'All round trips of this branch have 86 km or more. The other branch holds a round trip of 85 km.',
    explanation: 'No round trip in this branch can be shorter than 86 km, and one with 85 km is known.',
    choices: [
      ['Because it falls into two rounds, and such a branch is worthless', 'Dropped it for the wrong reason.', 'If it stood at 84 km, it could still hold the shortest round and would have to be split.', 'key'],
      'Because its round trips have at least 86 km, and 85 km is known',
      ['Because each branch may be used only once', 'Made up a rule.', 'A branch is split as often as its total stays below the best round.'],
      ['Because 86 km is more than the 84 km of the first assignment', 'Compared with the lower limit.', 'All branches lie at or above it. What counts is the best round trip so far.'],
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**What stands behind the table**',
      'The topic “Job evaluation, and the assignment problem” showed the steps of the Hungarian method: rows, columns, lines, improvement. Now ask why they work and what they can decide.',
      '',
      '**As a linear programme:** each pair is a decision, 1 for “chosen” and 0 for “not chosen”. Five people and five tasks give 5 × 5 = 25 decisions. Each person and each task has a limit: the decisions of the line add up to 1. That makes 5 + 5 = 10 limits.',
      '**As a transportation problem:** each supply and each demand is 1. A full plan uses only 5 cells, but the test with u and v needs 9. So each plan needs 4 nil loads. This is why the assignment has a method of its own.',
      '',
      '**Why zeros prove the plan.** Every plan uses each row once and each column once. If you take 6 off a row, every plan falls by 6. So the figures taken off, added up, are a **lower limit** for all plans. If a full plan stands on zeros, it costs just this sum. No plan can be cheaper.',
      'An improvement takes off its figure once for each line that is missing. With order 5, four lines and the figure 3, the limit rises by (5 − 4) × 3 = 3.',
    ].join('\n'),
  },
  {
    type: 'example',
    title: 'Worked example: five contracts, four teams, one ban',
    md: [
      'Tejaswini Surveys has four teams and five contracts. Team B has no permit for contract 3. The table shows profits in ₹ thousand. A contract that is turned down costs nothing.',
      '',
      '1. **Missing row.** A dummy team with five profits of 0 takes the contract that is turned down.',
      '2. **Turn the table.** Take every figure from the highest one, 60. The dummy row becomes 60, 60, 60, 60, 60. The barred pair stays barred. This is the **opportunity loss** or regret matrix.',
      '3. **Reduce.** Off the rows: 0, 26, 10, 2 and 60, together 98. Each column already has a zero.',
      '4. **Lines.** Four lines cover all zeros. The lowest figure without a line is 2. After one improvement five lines are needed: 98 + 2 = 100.',
      '5. **Read the plan.** A–2, C–3, D–5, and B has zeros at 1 and 4.',
      '',
      '**Plan 1:** B takes contract 4, and contract 1 is turned down. **Plan 2:** B takes contract 1, and contract 4 is turned down.',
      'Profit of both: 60 + 32 + 50 + 58 = 200, so **₹ 2,00,000**. Test: 5 × 60 − 100 = 200.',
      '',
      '**What does the ban cost?** With a permit, team B could earn 38 with contract 3. Then the best plan is A–2, B–3, C–1, D–5: 60 + 38 + 46 + 58 = 202. So a permit is worth 202 − 200 = 2, or ₹ 2,000, and no more.',
    ].join('\n'),
    table: { caption: 'Profit (₹ thousand)', head: ['Team', '1', '2', '3', '4', '5'], rows: body(PROFIT, 'barred') },
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'example',
    title: 'Worked example: which machine goes?',
    md: [
      'Varada Valves has four jobs and four machines. A new machine can take the place of one old machine. Costs are in ₹ hundred a week.',
      '',
      '**Old machines only:** A–2, B–3, C–4, D–1: 41 + 26 + 34 + 21 = 122, or ₹ 12,200.',
      '**With the new one:** five machines for four jobs. A dummy job with zeros takes the machine that is not needed. Best plan: A–1, B–3, C–New, D–4: 35 + 26 + 23 + 20 = 104, or ₹ 10,400.',
      '',
      '**Machine 2 goes.** The new machine takes job C from machine 4. But machine 4 moves on to job D, and machine 1 to job A. Only machine 2 is left.',
      '**Worth of the new machine:** 122 − 104 = 18, so **₹ 1,800** a week. Looking at job C alone gives only 34 − 23 = 11.',
      '',
      'The same thought helps with **undone tasks**: if a task can go to an outside firm, add a row with its fees and solve. Do not pick the lowest fee by eye.',
      'In a **generalised assignment problem** a person may take several tasks, as far as the hours last. The Hungarian method does not fit then. It is solved as an integer programme.',
    ].join('\n'),
    table: { caption: 'Cost of a week (₹ hundred)', head: ['Job', '1', '2', '3', '4', 'New'], rows: body(MACHINES, 'barred') },
  },
  {
    type: 'example',
    title: 'Worked example: the travelling salesman',
    md: [
      'A van leaves town A, visits B, C, D and E once each and comes back. This is the **travelling salesman problem**. Each town needs one next town, so solve it as an assignment. The way from a town to itself is barred.',
      '',
      '**1. Assignment:** A–D, B–C, C–E, D–A, E–B: 20 + 26 + 14 + 13 + 11 = **84 km**. But the van would drive A–D–A and never see the others. The plan falls into two **small rounds**. The 84 km are a lower limit.',
      '**2. Branch.** A round trip cannot use both legs of A–D–A. So bar one after the other and solve again.',
      '- Without D–A: A–D, D–C, C–E, E–B, B–A: 20 + 25 + 14 + 11 + 15 = **85 km**. This is one round.',
      '- Without A–D: 86 km, and again two rounds.',
      '**3. Compare.** Every round trip of the second branch has 86 km or more. So the round of 85 km is the shortest.',
      '',
      'Always driving to the nearest town left gives A–D–E–B–C–A with 107 km. The first legs are short, and the way home is long.',
    ].join('\n'),
    table: { caption: 'Distance (km)', head: ['From', 'A', 'B', 'C', 'D', 'E'], rows: body(TOWNS, '—') },
  },
  {
    type: 'diagram',
    svg: roundsPicture,
    alt: 'Five towns, drawn twice. Above, the lowest assignment of 84 km: A and D lead to each other, and B, C and E form a round of their own. Below, the shortest round trip of 85 km: A to D, C, E, B and back to A.',
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'steps',
    title: 'Crews that fly out and back',
    steps: [
      { title: 'The case', md: 'Kumudini Air flies from Kochi to Pune with flight 1 (05:15 to 07:00), flight 2 (07:15 to 09:00) and flight 3 (09:15 to 11:00). It flies back with A (11:00 to 13:15), B (12:00 to 14:15) and C (20:00 to 22:15). A crew needs 5 hours of rest before it flies home.' },
      { title: 'Two waits for each pair', md: 'Take 1 and B. A crew at home in Kochi lands in Pune at 07:00 and leaves at 12:00: 5 hours. A crew at home in Pune lands in Kochi at 14:15 and leaves at 05:15: 15 hours. Keep 5, with home Kochi.' },
      { title: 'Mind the rest', md: 'Take 1 and A. From 07:00 to 11:00 are only 4 hours. That is too short, so the crew waits a day longer: 28 hours. With home Pune it is 16 hours. Keep 16.' },
      { title: 'The table', md: 'Flight 1: 16, 5, 7. Flight 2: 18, 17, 9. Flight 3: 20, 19, 9. This wait away from home is called the **layover**.' },
      { title: 'Solve', md: 'Best plan: 1–B (5 hours, Kochi), 2–A (18 hours, Pune), 3–C (9 hours, Kochi). Together **32 hours** a day. If all crews had to live in Kochi, the best would be 40 hours. In Pune it would be 44.' },
    ],
  },
  {
    type: 'why',
    md: [
      '**Why does the assignment fall into small rounds?**',
      'The table asks one thing only: each town is left once and entered once. A–D and D–A meet this for two towns. Nothing says that all towns must hang together.',
      'That rule is missing in the assignment. So its plans include all round trips and many plans more. The best of more plans can only be shorter or equal. This is why its total is a lower limit, and why it is the answer at once if it happens to be one round.',
    ].join('\n'),
  },
];

// ---------------------------------------------------------------- cards

const card = cardMaker(T);

const cards = [
  card('c1', 'Assignment as a linear programme', 'One decision of 0 or 1 for each pair. One limit for each person and each task: the line adds up to 1.', '5 × 5: 25 decisions, 10 limits.', 'Giving each pair a limit of its own.'),
  card('c1', 'Assignment as a transportation problem', 'Each supply and each demand is 1. A plan with n loads needs n − 1 nil loads for the test with u and v.', 'n = 5: 9 cells needed, 5 used, 4 nil loads.', 'Taking the plan as impossible because it is degenerate.'),
  card('c1', 'Order of the matrix', 'The number of rows of the square table. The lines that cover the zeros are compared with it.', 'Four lines in a table of order 5: not the best yet.', 'Counting the zeros and not the lines.'),
  card('c2', 'Lower limit from the reductions', 'All figures taken off rows and columns, added up. No plan costs less.', '6 + 5 + 9 + 4 off the rows and 2 off a column: 26.', 'Stopping there while the zeros give no full plan.'),
  card('c2', 'What an improvement adds to the limit', 'Lowest figure without a line × (order − number of lines).', '3 × (5 − 4) = 3.', 'Multiplying by the lines that were drawn.'),
  card('c2', 'A whole line changes', 'If all figures of a row rise by 5, every plan rises by 5. The best plan stays.', 'Welder B costs ₹ 40 more on every job.', 'Solving the whole table again.'),
  card('c2', 'Reduced cost matrix', 'The table after the row and column operations. Each line then has a zero.', 'Also called the opportunity cost matrix.', 'Reading the cost of the plan from this table.'),
  card('c3', 'Added row', 'A person is missing. The row holds what each task costs if it stays undone or goes outside.', 'Fees 540, 510, 620, 560, 750.', 'Writing zeros and adding the fee at the end.'),
  card('c3', 'Added column', 'A task is missing. The person in this column stays free.', 'Six singers, five concerts.', 'Adding a row for a person who is there already.'),
  card('c3', 'Restricted assignment', 'A pair is barred. It gets no figure, or a cost far above all others.', 'Nurse C has no licence for ward 3.', 'Writing zero for a barred pair.'),
  card('c3', 'Price of a ban', 'Best result without the ban less best result with it. It is never below nil.', '2,02,000 − 2,00,000 = ₹ 2,000 for a permit.', 'Taking the profit of the barred pair.'),
  card('c4', 'Opportunity loss matrix', 'Highest profit of the whole table less each profit. The lowest total loss gives the highest profit.', '60 − 32 = 28.', 'Taking the highest profit of each row. Then order × highest figure does not test the profit.'),
  card('c4', 'Test of the highest profit', 'Order × highest figure − lowest total loss = profit.', '5 × 60 − 100 = 200.', 'Giving the total loss as the answer.'),
  card('c4', 'Profit of a pair', 'Sales of the pair × margin − travel and other costs of this pair. Fixed salaries stay out.', '2,25,000 × 20% − 6,000 = ₹ 39,000.', 'Using sales when travel differs.'),
  card('c5', 'Multiple optimum solutions', 'More than one full choice of zeros in the last table. All have the same total in the first table.', 'B has zeros at 1 and 4, and both fit.', 'Reporting only the first plan.'),
  card('c5', 'Choice between best plans', 'Use what the table does not hold: distance, a loyal customer, payment terms, fairness.', 'Same hours, but 70 km and not 85 km.', 'Letting the order of the table decide.'),
  card('c6', 'Worth of a new machine', 'Lowest total without it less lowest total with it. All jobs may move.', '122 − 104 = 18.', 'Counting the saving on one job.'),
  card('c6', 'Which machine goes?', 'With a new machine, add a dummy job. The machine beside the dummy is not needed.', 'Machine 2, though the new one took the job of machine 4.', 'Giving up the machine whose job was taken over.'),
  card('c6', 'Generalised assignment problem', 'A person may take several tasks, limited by hours. The Hungarian method does not fit.', 'A fitter with 40 hours takes three jobs.', 'Using lines and zeros for it.'),
  card('c7', 'Travelling salesman problem', 'The shortest round through all towns, each visited once. Also for the order of products on one machine.', 'A–D–C–E–B–A: 85 km.', 'Forgetting the way home.'),
  card('c7', 'Small round (subtour)', 'A loop that comes back before all towns are visited.', 'A–D–A and B–C–E–B.', 'Taking the total of small rounds as the answer.'),
  card('c7', 'Branch and bound', 'Bar one leg of a small round after the other. Drop a branch if its total is not below a known round trip.', '86 km is not below 85 km: dropped.', 'Dropping a branch only because it falls into small rounds.'),
  card('c8', 'Layover', 'The wait of a crew away from home. Below the least rest it lasts a day longer.', '07:00 to 11:00 with 5 hours of rest: 28 hours.', 'Counting from departure to landing.'),
  card('c8', 'Home of a crew', 'Work out both waits of a pair, and keep the shorter one with its home.', '1–B: 5 hours with home Kochi, 15 with home Pune.', 'Letting all crews live in one city without a reason.'),
];

// ---------------------------------------------------------------- hand-written questions

const written: WrittenQuestion[] = [
  {
    conceptId: 'c1',
    difficulty: 'easy',
    text: 'A trainee solves an assignment of six people and six tasks as a transportation problem. The trainee’s full plan uses six cells. The trainee says: “It is degenerate, so it cannot be the best plan.” What is right?',
    hints: ['Can any assignment plan use more than six cells?'],
    working: 'Cells for the test: 6 + 6 − 1 = 11. In use: 6. Nil loads: 5.',
    explanation: 'Every full plan is degenerate here, the best one too. The test only needs five nil loads.',
    choices: [
      ['The trainee is right, as a plan needs 11 used cells', 'Mixed up the test and the plan.', 'The 11 cells are needed for the test. A plan with six people has six loads.', 'key'],
      'Every full plan is degenerate, so this says nothing about the best one',
      ['The plan is not degenerate, as 6 cells are enough for 6 people', 'Used another count.', 'As a transportation plan it needs 11 cells for the test.'],
      ['The plan is the best, as it uses the fewest cells', 'Turned the claim round.', 'All full plans use six cells, good or bad.'],
    ],
  },
  {
    conceptId: 'c2',
    difficulty: 'medium',
    text: 'In a table of order 5, the row and column operations take off 47 hours in all. Four lines cover the zeros. A foreman shows a plan with 47 hours. What follows?',
    hints: ['When does a full plan stand on zeros only?'],
    working: 'A plan of 47 hours would stand on zeros only. Then five lines would be needed, but four are enough.',
    explanation: 'The foreman has miscounted. As four lines cover all zeros, no full plan stands on zeros. Each plan takes more than 47 hours.',
    choices: [
      ['The plan is the best, as it reaches the lower limit', 'Did not check whether the limit can be reached.', 'With four lines no full plan on zeros exists. So 47 hours cannot be reached.', 'key'],
      ['The operations are wrong, as four lines are too few', 'Took a normal case for a slip.', 'Four lines only show that an improvement is needed.'],
      'The foreman has miscounted, as no plan can reach 47 hours yet',
      ['Nothing, as the figures taken off do not matter', 'Overlooked the lower limit.', 'The sum taken off is the least that any plan can take.'],
    ],
  },
  {
    conceptId: 'c3',
    difficulty: 'medium',
    text: 'Four teams, five orders. The firm must do order 3 itself, as it is under contract. The other orders can go outside at different fees. How does the fifth row look?',
    hints: ['Which order may not go outside?'],
    working: 'Fifth row: fee 1, fee 2, barred, fee 4, fee 5.',
    explanation: 'The fifth row holds the fees, and the cell of order 3 is barred. Then one of the four teams must take it.',
    choices: [
      ['Fees for all five orders, and order 3 is moved to a team at the end', 'Changed the plan by hand.', 'A change after solving may not give the best plan.', 'key'],
      ['Zeros for the four orders and the fee of order 3', 'Mixed up the cells.', 'The fees are real costs, and order 3 may not go outside at all.'],
      ['No fifth row, and column 3 is struck out', 'Took the order out of the problem.', 'A team is needed for order 3. It is not free for another order.'],
      'The fees of four orders, and a barred cell for order 3',
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'complex',
    text: 'Without a new machine the lowest cost is ₹ 9,400 a week. With it, the lowest cost is ₹ 8,900, and machine 3 is not needed. Machine 3 could be let to another firm for ₹ 150 a week. If the new machine takes its place, what is the highest rent worth paying for the new one?',
    hints: ['What changes for the firm in a week, all together?'],
    working: 'Fall of the cost: 9,400 − 8,900 = 500. Income from machine 3: 150. Together 650.',
    explanation: '₹ 650. The new machine saves ₹ 500 on the jobs and frees machine 3, which earns ₹ 150.',
    choices: [
      ['₹ 500, as the jobs cost this much less', 'Left out the income from machine 3.', 'Without the new machine, machine 3 is needed for a job and cannot be let.', 'key'],
      ['₹ 350, as 500 − 150', 'Took off the income.', 'The rent for machine 3 comes in. It is a gain.'],
      '₹ 650, as 500 + 150',
      ['₹ 150, as only machine 3 changes', 'Left out the jobs.', 'The jobs cost ₹ 500 less.'],
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'complex',
    text: 'The assignment of “next towns” takes 210 km and falls into the rounds A–B–A and C–D–E–C. Without A–B: 219 km, one round. Without B–A: 214 km, two rounds. What is the next step?',
    hints: ['Can the branch with 214 km hold a round below 219 km?'],
    working: 'Known round trip: 219 km. The branch without B–A starts at 214 km, which is below 219.',
    explanation: 'Split the branch without B–A again. It may hold a round trip from 214 to 218 km.',
    choices: [
      ['Stop, as a round trip of 219 km is found', 'Stopped at the first round trip.', 'The other branch starts at 214 km and may hold a shorter one.', 'key'],
      'Split the branch without B–A, as it may hold a shorter round',
      ['Split the branch without A–B, as it has the longer total', 'Worked on a branch that is settled.', 'Its best plan is one round already.'],
      ['Take 214 km as the answer, as it is the lowest of both', 'Took small rounds for a round trip.', 'This plan does not join all towns.'],
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

// ---------------------------------------------------------------- ladder

const ladder = [
  lessonLevel(T, 1, 'Lesson: what an assignment can decide'),
  cardsLevel(T, 2, 'Cards: words of assignments and rounds'),
  questionLevel(T, 3, 'recognition', 'The model and its size', 10, 0.8, {
    templateIds: ['N06.true-about-the-model', 'N06.decisions-and-limits', 'N06.nil-loads-in-the-other-test', 'N06.cells-that-are-added', 'N06.match-terms'],
    handwrittenIds: hwIds(T, 1),
  }),
  questionLevel(T, 4, 'practice', 'One pair, one line, one wait', 10, 0.7, {
    templateIds: ['N06.profit-of-one-pair', 'N06.total-after-a-change-of-whole-lines', 'N06.wait-between-two-flights', 'N06.tf-model'],
  }),
  questionLevel(T, 5, 'guided', 'What proves a plan', 8, 0.7, {
    templateIds: ['N06.total-from-the-reductions', 'N06.number-of-best-plans', 'N06.how-does-it-enter-the-table'],
    handwrittenIds: hwIds(T, 2),
  }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Rounds, homes and choices', 10, 0.7, {
    templateIds: ['N06.towns-of-a-small-round', 'N06.home-of-the-crew', 'N06.judge-the-choice', 'N06.true-about-round-trips', 'N06.tf-round-trips'],
    handwrittenIds: hwIds(T, 3),
  }),
  questionLevel(T, 7, 'complex', 'Whole tables and decisions', 10, 0.7, {
    templateIds: ['N06.lowest-cost-with-fees', 'N06.task-that-goes-outside', 'N06.best-profit-with-a-barred-pair', 'N06.choice-between-best-plans', 'N06.most-a-new-machine-is-worth', 'N06.machine-that-is-replaced', 'N06.shortest-round-of-five-towns', 'N06.what-the-branches-prove', 'N06.shortest-waits-of-all-crews'],
    handwrittenIds: hwIds(T, 4, 5),
  }),
  questionLevel(T, 8, 'complex', 'Harder questions of all kinds', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'] }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 240 }),
];

const glossary = [
  { term: 'Assignment problem', definition: 'The choice of one task for each person, at the lowest total cost or the highest total profit.' },
  { term: 'Hungarian method', definition: 'Row operation, column operation, lines through the zeros, and improvements until a full plan stands on zeros.' },
  { term: 'Matrix reduction', definition: 'Taking the lowest figure off each row and then off each column. The result is the opportunity cost matrix.' },
  { term: 'Order of the matrix', definition: 'The number of rows of the square table.' },
  { term: 'Lower limit (bound)', definition: 'A total that no plan can go below.' },
  { term: 'Unbalanced assignment', definition: 'A problem with different numbers of people and tasks. Dummy lines make it square.' },
  { term: 'Restricted assignment', definition: 'A problem in which some pairs are prohibited.' },
  { term: 'Regret matrix', definition: 'Highest profit of the table less each profit. Also called the opportunity loss matrix.' },
  { term: 'Multiple optimum solutions', definition: 'Two or more plans with the same best total.' },
  { term: 'Travelling salesman problem', definition: 'The search for the shortest round through all towns, each visited once.' },
  { term: 'Subtour', definition: 'A small round that closes before all towns are visited.' },
  { term: 'Branch and bound', definition: 'A search that splits a problem and drops the parts whose lower limit is not good enough.' },
  { term: 'Layover', definition: 'The time a crew waits away from home between two flights.' },
  { term: 'Generalised assignment problem', definition: 'An assignment in which one person can take several tasks within a limit of hours.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P16',
    unitId: 'P16-M8',
    unitTitle: 'Assignment',
    title: 'Assignment and the travelling salesman',
    summary:
      'The model behind the table and why zeros prove a plan; tasks that go outside; bans and their price; the highest profit; two best plans; which machine a new one replaces; the shortest round trip by branches; and crews that fly out and back.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
