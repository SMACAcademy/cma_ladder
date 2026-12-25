/** T15 Job evaluation, and the assignment problem: the topic pack. The tables of the lesson come from the engine and are checked by hand in the test. */
import { table } from '@/content/rich';
import { formatRupees as r } from '@/engine/math/money';
import { allRounds, best, hungarian, totalOf } from '@/engine/operations/assignment';
import { costTable, townTable } from '@/generators/T/T15.shared';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';

const T = 'T15';

const concepts: Concept[] = [
  { id: 'c1', title: 'What job evaluation is', oneLiner: 'It finds the worth of a job against other jobs. The person who holds it is rated elsewhere.', links: ['c2', 'c3'] },
  { id: 'c2', title: 'Methods of job evaluation', oneLiner: 'Ranking and grading look at whole jobs. Factor comparison and points look at one factor at a time.', links: ['c1', 'c3'] },
  { id: 'c3', title: 'From points to pay', oneLiner: 'Weights and degrees give points. Key jobs or grades turn points into pay.', links: ['c2', 'c1'] },
  { id: 'c4', title: 'The Hungarian method: rows and columns', oneLiner: 'Take the lowest figure off each row, then off each column. The best plan stays the same.', links: ['c5'] },
  { id: 'c5', title: 'Lines, improvement and the plan', oneLiner: 'With as many lines as rows, a plan of zeros can be read. With fewer, improve the table.', links: ['c4', 'c6'] },
  { id: 'c6', title: 'Dummies, barred pairs and round trips', oneLiner: 'A dummy makes the table square. A very high figure keeps a pair out. A round trip needs one closed round.', links: ['c5', 'c7'] },
  { id: 'c7', title: 'Plans for the highest profit', oneLiner: 'Take every profit from the highest one of the table, then go on as usual.', links: ['c4', 'c6'] },
];

// ---------------------------------------------------------------- the worked examples

/** Girija Tools: weights and degrees of three jobs, two of them with a trusted pay. */
export const WEIGHTS = [40, 20, 30, 10];
export const RATED = { packer: [1, 3, 1, 2], fitter: [4, 3, 2, 3], toolmaker: [5, 2, 4, 3] };
export const KEY_PAY = { packer: 15_000, toolmaker: 27_000 };
const pointsOf = (d: readonly number[]) => d.reduce((s, x, i) => s + x * (WEIGHTS[i] as number), 0);
export const POINTS = { packer: pointsOf(RATED.packer), fitter: pointsOf(RATED.fitter), toolmaker: pointsOf(RATED.toolmaker) };
export const RATE = (KEY_PAY.toolmaker - KEY_PAY.packer) / (POINTS.toolmaker - POINTS.packer);
export const FITTER_PAY = KEY_PAY.packer + RATE * (POINTS.fitter - POINTS.packer);

/** Four fitters and four machines, in hours. */
export const HOURS = [[15, 4, 7, 10], [13, 4, 15, 10], [14, 13, 10, 5], [6, 15, 4, 12]];
export const SOLVED = hungarian(HOURS);
export const TOTAL = totalOf(HOURS, SOLVED.plan);
/** Four towns, in minutes; the way there and the way back can differ. */
export const TOWNS = [[null, 20, 15, 20], [35, null, 30, 10], [10, 30, null, 40], [25, 10, 15, null]];
export const NEXT_TOWNS = best(TOWNS);
export const ROUNDS = allRounds(TOWNS).sort((a, b) => a.total - b.total);
const FITTERS = { who: 'fitter', what: 'machine', head: 'Machine' };
const FACTORS = ['Skill', 'Effort', 'Responsibility', 'Working conditions'];

const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c1',
    difficulty: 'easy',
    text: 'Two people do the same job. One is quick and careful, the other is often late. How does this show in job evaluation?',
    hints: ['What is rated here?'],
    working: 'Job evaluation rates what the job asks for. Both hold the same job.',
    explanation: 'It does not show. The job has one worth. The difference between the two people belongs to merit rating.',
    choices: [
      ['The quick worker’s job gets more points', 'Rated the person.', 'Both do the same job, so there is one rating.', 'key'],
      'It does not show, as the job is the same',
      ['The job gets the average of both workers', 'Built the rating from the workers.', 'No worker is part of the rating.'],
      ['The late worker’s job moves to a lower grade', 'Rated the person.', 'Being late is a matter for the manager, not for the worth of the job.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'medium',
    text: 'In a table with five rows and five columns, four lines cover all zeros. The lowest figure without a line is 2. What happens to a figure of 7 where two lines cross?',
    hints: ['Off where there is no line, on where …?'],
    working: 'Two lines cross: 7 + 2 = 9.',
    explanation: 'It becomes 9. The 2 is taken off all figures without a line and added where two lines cross.',
    choices: [
      ['It becomes 5', 'Took the 2 off.', 'That is done only where there is no line.', 'key'],
      ['It stays 7', 'Took the crossing for a figure with one line.', 'Only figures with one line stay the same.'],
      'It becomes 9',
      ['It becomes 11', 'Added the 2 once for each line.', 'It is added once.'],
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**Job evaluation: what is a job worth?**',
      'Why should a toolmaker earn more than a packer? Job evaluation answers with reasons. It compares what the **jobs** ask for. How well a person does the job is another matter: that is **merit rating**.',
      '',
      '**Three steps**',
      '- Study each job and write a **job description**: duties, tools, responsibility, conditions.',
      '- Draw the **job specification** from it: the skill, training and other qualities that the job asks for.',
      '- Rate the job from these papers, and fix the pay by its worth.',
      '',
      '**Four methods**',
      '- **Ranking**: judges put whole jobs in order. Quick, and good for a few jobs. It does not show how far apart they are.',
      '- **Grading**: grades are described first. Each job goes into the grade that fits.',
      '- **Factor comparison**: the pay of trusted **key jobs** is spread over factors such as skill and effort. Other jobs are placed between them, factor by factor, and the amounts of money are added.',
      '- **Points**: each factor brings points, which are added. In the **straight** method all factors have the same highest points. In the **weighted** method, factors that matter more can bring more.',
    ].join('\n'),
  },
  {
    type: 'example',
    title: 'Worked example: from points to pay',
    md: [
      `Girija Tools gives each factor a weight and rates each job by degrees from 1 to 5. The points are weight × degree. For the fitter: 40 × 4 + 20 × 3 + 30 × 2 + 10 × 3 = **${POINTS.fitter} points**.`,
      '',
      `Both sides agree on the pay of two key jobs: ${r(KEY_PAY.packer)} for the packer with ${POINTS.packer} points and ${r(KEY_PAY.toolmaker)} for the toolmaker with ${POINTS.toolmaker}. So ${POINTS.toolmaker - POINTS.packer} points bring ${r(KEY_PAY.toolmaker - KEY_PAY.packer)}, or ${r(RATE)} a point.`,
      '',
      `The fitter has ${POINTS.fitter - POINTS.packer} points more than the packer: 15,000 + ${POINTS.fitter - POINTS.packer} × ${RATE} = **${r(FITTER_PAY)}** a month.`,
    ].join('\n'),
    table: table(['Factor', 'Weight', 'Packer', 'Fitter', 'Toolmaker'], [
      ...FACTORS.map((f, i) => [f, String(WEIGHTS[i]), String(RATED.packer[i]), String(RATED.fitter[i]), String(RATED.toolmaker[i])]),
      ['Points', '—', String(POINTS.packer), String(POINTS.fitter), String(POINTS.toolmaker)],
    ], 'Weights, degrees and points'),
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'example',
    title: 'Worked example: who works where?',
    md: [
      'Four fitters are to run four machines, one each. The table shows the hours each would need. Which plan needs the fewest hours in all?',
      '',
      'This is an **assignment problem**: a transportation problem in which each row supplies one and each column needs one. There are 4 × 3 × 2 × 1 = 24 plans. With eight rows there would be 40,320. The simplex method or the transportation method would also work, but with much writing. The **Hungarian method** finds the best plan in a few tables.',
    ].join('\n'),
    table: costTable(FITTERS, HOURS, 'Hours needed'),
  },
  {
    type: 'steps',
    title: 'The Hungarian method',
    steps: [
      { title: 'Rows', md: 'Take the lowest figure off each row: 4, 4, 5 and 4. Each row now has a zero. Row A becomes 11, 0, 3, 6.' },
      { title: 'Columns', md: 'Take the lowest figure off each column of the **new** table. Only column 1 has no zero. Its lowest figure is 2, in row D. Rows A to D are now: 9, 0, 3, 6 / 7, 0, 11, 6 / 7, 8, 5, 0 / 0, 11, 0, 8.' },
      { title: 'Lines', md: 'Cover all zeros with as few lines as possible, through rows or columns. Here rows C and D and column 2 are enough. Three lines are fewer than four rows, so the plan is not ready.' },
      { title: 'Improve', md: 'The lowest figure without a line is **3** (A–3). Take it off all figures without a line. Add it where two lines cross: C–2 becomes 11 and D–2 becomes 14. All others stay. Draw the lines again. Now four are needed.' },
      { title: 'Read the plan', md: `Begin with a row that has a single zero. Row B: machine 2. Row C: machine 4. Row A had zeros at 2 and 3, and 2 is taken: machine 3. Row D: machine 1. Hours from the **first** table: 7 + 4 + 5 + 6 = **${TOTAL}**.` },
    ],
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'why',
    md: [
      '**Why may we take figures off?** Every plan uses exactly one figure from each row and each column. If 4 is taken off a whole row, every plan becomes 4 lower. The order of the plans does not change. In the end no figure is below nil, so a plan made of zeros cannot be beaten.',
      '',
      '**Why add where lines cross?** The improvement is the same trick. Take 3 off each row without a line, and add 3 to each column with a line. Figures without a line fall by 3. Those with one line come out as before, and those at a crossing rise by 3.',
    ].join('\n'),
  },
  {
    type: 'text',
    md: [
      '**Special cases**',
      '- **More people than jobs**: add a **dummy job** with figures of nil. Whoever gets it stays free. With more jobs than people, add a dummy person. The job that falls to the dummy is left undone.',
      '- **A pair that is not allowed**: give it a figure so high, often written M, that no good plan uses it.',
      '- **Highest profit**: take every figure from the highest one of the whole table. Then go on as usual, and value the plan with the first table.',
      '- **More than one best plan**: at some point no row or column has a single zero left. Choose one, and note that another plan has the same total.',
    ].join('\n'),
  },
  {
    type: 'example',
    title: 'Worked example: a round trip',
    md: [
      'A van starts in town A, visits B, C and D once each and comes back to A. The table shows the minutes. Which order is the shortest? In exams this is called the **travelling salesman problem**.',
      '',
      `**Start with an assignment.** Give each town one next town, and bar the way from a town to itself. The best plan is A–C, C–A, B–D, D–B, with 15 + 10 + 10 + 10 = ${NEXT_TOWNS.total} minutes. But this is not one trip. It falls into **two small rounds**, and a van that starts in A never sees B or D.`,
      '',
      `**Then compare the closed rounds.** From A there are 3 × 2 × 1 = 6 orders. The shortest is **A–B–D–C–A**: 20 + 10 + 15 + 10 = **${ROUNDS[0]!.total} minutes**. The next one, A–D–B–C–A, takes ${ROUNDS[1]!.total}.`,
      '',
      '**With more towns** the list grows fast: 24 orders for five towns, 120 for six. Then use the assignment again. Take a small round, bar one of its legs, and solve. Do the same with each of its other legs in turn. The lowest total that forms one closed round is the answer. Just going on to the next higher figure of the table gives a round that can be driven, but not always the shortest one.',
    ].join('\n'),
    table: townTable(TOWNS),
  },
];

// ---------------------------------------------------------------- cards

const card = cardMaker(T);
const cards = [
  card('c1', 'Job evaluation', 'Finding the worth of a job compared with other jobs, as a ground for fair pay.', 'A toolmaker’s job against a packer’s.', 'Rating the person who holds the job.'),
  card('c1', 'Job evaluation or merit rating?', 'Job evaluation rates the job. Merit rating rates how well a person does it.', 'Two packers: one job worth, two merit ratings.', 'Using one word for both.'),
  card('c1', 'Job description', 'A paper that names duties, tools, responsibility and conditions of a job.', '“Sets up three presses, checks the first ten pieces.”', 'Writing about the present holder.'),
  card('c1', 'Job specification', 'The skill, training and other qualities that a job asks for. It is drawn from the description.', '“Two years of training on lathes.”', 'Mixing it up with the job description.'),
  card('c2', 'Ranking', 'Judges put whole jobs in order. The places given by several judges are averaged.', 'Oven, packing, cleaning.', 'Using it for hundreds of jobs.'),
  card('c2', 'Grading', 'Grades are described first. Each job goes into the grade that fits.', 'Class I to Class V.', 'Making up the grades after the jobs have been sorted.'),
  card('c2', 'Factor comparison', 'The pay of key jobs is spread over factors. Other jobs get, for each factor, the amount of the job they match.', 'Skill like the fitter’s, effort like the packer’s.', 'Choosing key jobs whose pay is in doubt.'),
  card('c2', 'Straight and weighted points', 'Straight: the same highest points for all factors. Weighted: more for the factors that matter more.', 'Skill up to 200, conditions up to 50.', 'Adding degrees without their weights.'),
  card('c3', 'Points of a job', 'Add weight × degree over all factors.', '40 × 4 + 20 × 3 + 30 × 2 + 10 × 3 = 310.', 'Leaving out a factor with few points.'),
  card('c3', 'Pay between two key jobs', 'Lower pay + points above the lower job × pay for a point.', '15,000 + 160 × 50 = ₹ 23,000.', 'Multiplying all points by the pay for a point.'),
  card('c4', 'First two steps of the Hungarian method', 'Take the lowest figure off each row. Then take the lowest figure off each column of the new table.', 'Rows 4, 4, 5, 4, then column 1 with 2.', 'Reading the lowest figures of the columns from the first table.'),
  card('c4', 'How many plans are there for n rows?', 'n × (n − 1) × … × 1.', '5 rows: 120 plans.', 'Taking n × n, which is the number of pairs.'),
  card('c5', 'When is the table ready?', 'When as many lines are needed to cover all zeros as there are rows.', '4 rows, 4 lines.', 'Drawing more lines than needed.'),
  card('c5', 'Improving the table', 'Lowest figure without a line: take it off where there is no line, add it where two lines cross.', 'Lowest 3: the 8 at a crossing becomes 11.', 'Changing the figures with one line.'),
  card('c5', 'Reading the plan', 'Begin with a row or column that has a single zero. Strike out the other zeros of its column or row.', 'Row B has one zero: machine 2.', 'Adding up the last table for the total. Use the first one.'),
  card('c6', 'Unbalanced assignment', 'Add a dummy row or column with figures of nil until the table is square.', '5 typists, 4 reports: a dummy report.', 'Striking out a person by hand.'),
  card('c6', 'Barred pair', 'Give it a very high figure M.', 'No licence for machine 2.', 'Writing nil, which draws the plan to that pair.'),
  card('c6', 'Round trip (travelling salesman problem)', 'Assign a next town to each town, with the way to itself barred. If the plan falls into small rounds, look for the shortest single round.', 'A–C–A and B–D–B: two rounds, so not a trip.', 'Taking the total of the assignment for the length of the trip.'),
  card('c7', 'Assignment for the highest profit', 'Take each figure from the highest one of the table, then look for the lowest total.', 'Highest 59: a profit of 48 becomes 11.', 'Using a different highest figure for each column.'),
];

// ---------------------------------------------------------------- hand-written questions

const written: WrittenQuestion[] = [
  {
    conceptId: 'c2',
    difficulty: 'easy',
    text: 'What do ranking and grading have in common, in contrast to the other two methods?',
    hints: ['What do the judges look at: the whole or the parts?'],
    working: 'Ranking orders whole jobs. Grading fits whole jobs into described grades. Factor comparison and points take one factor at a time.',
    explanation: 'Both judge the job as a whole. The other two take it apart into factors.',
    choices: [
      ['Both give points for skill and effort', 'Took them for point methods.', 'Neither uses points.', 'key'],
      ['Both start from the pay of key jobs', 'Mixed them up with factor comparison.', 'Only factor comparison spreads the pay of key jobs.'],
      'Both judge the job as a whole',
      ['Both rate the person and not the job', 'Mixed them up with merit rating.', 'All four methods rate jobs.'],
    ],
  },
  {
    conceptId: 'c3',
    difficulty: 'medium',
    text: 'A firm changes its weights: skill rises from 40 to 50 and working conditions fall from 20 to 10. A job has degree 2 for skill and degree 5 for working conditions. What happens to its points?',
    hints: ['Look at the change of each factor.'],
    working: 'Skill: +10 × 2 = +20. Working conditions: −10 × 5 = −50. Together −30.',
    explanation: 'They fall by 30. The job gains 20 for skill and loses 50 for conditions.',
    choices: [
      ['They stay the same, as the weights still add up to the same', 'Looked at the weights only.', 'The degrees differ, so the change does not cancel out.', 'key'],
      ['They rise by 20, as skill counts for more', 'Left out the second change.', 'The weight of working conditions falls at the same time.'],
      'They fall by 30, as conditions count for less',
      ['They fall by 3, the difference of the two degrees', 'Forgot the change of the weights.', 'Each degree is multiplied by a change of 10.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'complex',
    text: 'The last table has these zeros. A: 1 and 2. B: 1 and 2. C: 3. D: 3 and 4. How many best plans are there?',
    hints: ['Begin with row C.', 'What is left for A and B?'],
    working: 'C takes 3, so D takes 4. A and B share 1 and 2, in either order.',
    explanation: 'Two: A–1, B–2, C–3, D–4 and A–2, B–1, C–3, D–4. Both have the same lowest total.',
    choices: [
      ['One, as the method leads to a single plan', 'Stopped after the first plan.', 'A and B can change places without leaving the zeros.', 'key'],
      ['Four, as three rows have two zeros', 'Counted choices that are not free.', 'D must take 4, since C needs 3.'],
      ['Seven, one for each zero', 'Counted the zeros.', 'A plan uses four zeros, one in each row and column.'],
      'Two, as A and B can change places',
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'medium',
    text: 'Three trucks can serve five customers, one each. Customers not served today cost a late fee, which differs from customer to customer. How is the table set up?',
    hints: ['Which side is short, and by how many?', 'What does it cost if a dummy takes a customer?'],
    working: 'Five customers need five rows: three trucks and two dummies. A dummy means “not served”, which costs the late fee.',
    explanation: 'With two dummy trucks whose figures are the late fees. The method then chooses who waits, at the lowest total of freight and fees.',
    choices: [
      ['Two dummy trucks with figures of nil', 'Forgot the late fees.', 'Nil is right only if waiting costs nothing.', 'key'],
      'Two dummy trucks with the late fees as their figures',
      ['Two dummy customers with the late fees as their figures', 'Added to the longer side.', 'Trucks are missing, not customers.'],
      ['One dummy truck that takes both customers', 'Gave two columns to one row.', 'In an assignment, each row takes one column.'],
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'medium',
    text: 'In a table of profits with four rows, the highest figure is 60. The turned table has a lowest total of 34. What is the highest profit?',
    hints: ['What would the plan bring if each pair earned 60?'],
    working: '4 × 60 = 240. 240 − 34 = 206.',
    explanation: '206. Four pairs at 60 would bring 240, and the best plan misses 34 of that.',
    choices: [
      ['34', 'Took the missed profit for the profit.', 'The turned table shows what is missed.', 'key'],
      ['26', 'Took the 34 from a single highest figure.', 'The plan has four pairs, so four times 60 is the start.'],
      ['274', 'Added what is missed.', 'It has to come off.'],
      '206',
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

// ---------------------------------------------------------------- ladder

const ladder = [
  lessonLevel(T, 1, 'Lesson: what a job is worth, and who does it'),
  cardsLevel(T, 2, 'Cards: ratings, zeros and lines'),
  questionLevel(T, 3, 'recognition', 'Know the words', 10, 0.8, {
    templateIds: ['T15.true-about-job-evaluation', 'T15.method-of-job-evaluation', 'T15.true-about-the-hungarian-method', 'T15.tf-methods-of-rating'],
    handwrittenIds: hwIds(T, 1),
  }),
  questionLevel(T, 4, 'practice', 'First steps', 10, 0.7, { kinds: ['mcq'], difficulty: ['easy'] }),
  questionLevel(T, 5, 'guided', 'Points and pay', 8, 0.7, {
    templateIds: ['T15.points-of-a-job', 'T15.which-job-is-worth-more', 'T15.grade-of-a-job', 'T15.pay-from-two-key-jobs', 'T15.pay-by-factor-comparison'],
    handwrittenIds: hwIds(T, 2),
  }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'The steps of the Hungarian method', 10, 0.7, {
    templateIds: ['T15.after-the-row-operation', 'T15.after-both-operations', 'T15.hours-taken-off', 'T15.lines-that-are-needed', 'T15.figure-after-improvement', 'T15.who-gets-the-job', 'T15.tf-hungarian-method'],
  }),
  questionLevel(T, 7, 'medium', 'Special cases and advice', 10, 0.7, {
    templateIds: ['T15.who-stays-free', 'T15.advice-on-assignments', 'T15.advice-on-job-rating', 'T15.profit-table-turned-round', 'T15.lines-that-are-needed'],
    handwrittenIds: hwIds(T, 4, 5),
  }),
  questionLevel(T, 8, 'complex', 'Whole problems', 8, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 3) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 240 }),
];

const glossary = [
  { term: 'Job evaluation', definition: 'Finding the worth of a job compared with other jobs, as a ground for fair pay.' },
  { term: 'Merit rating', definition: 'Rating how well a person does the job.' },
  { term: 'Job description', definition: 'A written account of the duties, tools, responsibility and conditions of a job.' },
  { term: 'Job specification', definition: 'A list of the skill, training and other qualities that a job asks for.' },
  { term: 'Key job', definition: 'A job whose pay is accepted as right and which serves as a measure for others.' },
  { term: 'Weighted point method', definition: 'A method of job evaluation in which factors that matter more can bring more points.' },
  { term: 'Assignment problem', definition: 'The search for the best way to give one job to each person, or one task to each machine.' },
  { term: 'Hungarian method', definition: 'A way to solve assignment problems by making zeros in rows and columns and covering them with lines.' },
  { term: 'Row operation', definition: 'Taking the lowest figure of a row off all figures of that row.' },
  { term: 'Dummy job', definition: 'An invented job that makes the table square; whoever gets it stays free.' },
  { term: 'Travelling salesman problem', definition: 'The search for the shortest round trip that visits each town once and ends where it began.' },
  { term: 'Relative loss table', definition: 'A table of profit turned round: each figure is taken from the highest one.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P09',
    unitId: 'P09-M4',
    unitTitle: 'Production planning and control',
    title: 'Job evaluation, and the assignment problem',
    summary:
      'What a job is worth and who should do it: job description and specification, ranking, grading, factor comparison and points, pay from points, and the Hungarian method with its lines and improvements, dummies, barred pairs, round trips and tables of profit.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
