/** T15 word templates: what job evaluation is and how it is done, the Hungarian method in words, and advice. */
import type { Template } from '../api';
import { classifyTemplate, err, fact, factTemplate, item, sceneTemplate, tfTemplate, type Fact, type Scene } from '../C/costing.shared';
import { twoMarks } from './T15.shared';

const EVALUATION: Fact[] = [
  fact('Job evaluation rates the job.', 'Job evaluation rates the person who does the job.', 'How well a person works is the subject of merit rating. A job has the same worth whoever holds it.'),
  fact('Job evaluation shows what a job is worth compared with other jobs.', 'Job evaluation shows how many workers a shop needs.', 'It puts jobs in an order of worth, so that pay can follow. The number of workers comes from the work load.'),
  fact('A job description says what is done in a job and under which conditions.', 'A job description says which qualities the holder of a job must have.', 'The qualities stand in the job specification, which is drawn from the description.'),
  fact('A job specification lists the skill, training and other qualities that a job asks for.', 'A job specification lists the output that the holder reached last year.', 'It is drawn from the job description and helps in choosing people. Past output belongs to the rating of a person.'),
  fact('Job evaluation begins with a study and a description of each job.', 'Job evaluation begins with a pay talk with each worker.', 'Only a job that is known in full can be compared fairly with others.'),
  fact('Job evaluation helps to explain differences in pay between jobs.', 'Job evaluation makes the pay of all jobs equal.', 'Jobs that ask for more are placed higher. Fair does not mean the same for all.'),
  fact('A job should be rated again when its content changes.', 'A job that has been rated once keeps its rating for good.', 'New machines or duties can raise or lower what the job asks for.'),
  fact('Skill, effort, responsibility and working conditions are usual factors of job evaluation.', 'Age, family size and length of service are usual factors of job evaluation.', 'The factors describe the job. Age, family and service describe a person.'),
];
const METHODS: Fact[] = [
  fact('In ranking, whole jobs are put in order without points.', 'In ranking, each job gets points for skill and effort.', 'Judges compare the jobs as a whole. This is quick, but it does not show how far apart two jobs are.'),
  fact('In grading, jobs are fitted into grades that were described before.', 'In grading, the grades are made up after all jobs have been given points.', 'The grades come first, each with a description. Then every job goes into the grade that fits it.'),
  fact('Factor comparison works with key jobs whose pay is taken as right.', 'Factor comparison works without any present rate of pay.', 'The pay of the key jobs is spread over the factors. Other jobs are then compared with them, factor by factor.'),
  fact('In the point method, each factor is rated by itself and the points are added up.', 'In the point method, judges give one mark to the job as a whole.', 'The factors are looked at one by one. This takes longer, but the result can be explained.'),
  fact('The weighted point method gives more points to the factors that matter more.', 'The weighted point method gives every factor the same highest points.', 'With equal points for all factors, it is the straight point method.'),
  fact('Ranking suits a small firm with few jobs.', 'Ranking suits a large firm with hundreds of different jobs.', 'A judge must know all jobs well enough to compare them. With hundreds of jobs this cannot be done.'),
  fact('Points alone are not yet a rate of pay.', 'Points are at once the daily pay in rupees.', 'The points put the jobs in order. Pay follows from a scale, often drawn through the pay of key jobs.'),
  fact('The point method needs more time to set up than ranking.', 'The point method is the quickest way to rate jobs.', 'Factors, weights and degrees must be fixed and described before the first job is rated.'),
];
const HUNGARIAN: Fact[] = [
  fact('The Hungarian method begins with the lowest figure of each row.', 'The Hungarian method begins with the highest figure of each row.', 'It is taken off all figures of the row, so that each row has a zero.'),
  fact('The table of the Hungarian method must have as many rows as columns.', 'The table of the Hungarian method must have more columns than rows.', 'If it has not, a dummy row or column with figures of nil is added.'),
  fact('A best plan can be read when as many lines are needed as there are rows.', 'A best plan can be read when all zeros can be covered by a single line.', 'Then there are zeros enough for one in each row and column.'),
  fact('In an improvement, the lowest figure without a line is added where two lines cross.', 'In an improvement, the lowest figure without a line is taken off where two lines cross.', 'It is taken off the figures without a line. Figures with one line stay as they are.'),
  fact('The total of the best plan is worked out with the first table.', 'The total of the best plan is worked out with the last table.', 'In the last table, all figures of the best plan are zeros.'),
  fact('If the same figure is taken off a whole row, the best plan stays the best.', 'If the same figure is taken off a whole row, another plan becomes the best.', 'Every plan uses just one figure of the row, so all totals fall by the same amount.'),
  fact('An assignment table can have more than one best plan.', 'An assignment table always has just one best plan.', 'Two plans may have the same lowest total. The last table then shows zeros for both.'),
  fact('An assignment problem can be seen as a transportation problem with loads of one.', 'An assignment problem can be seen as a transportation problem without any demand.', 'Each row supplies one and each column needs one. So most routes in use have a load of nil, and the plan is degenerate.'),
  fact('A dummy job gets figures of nil if leaving a worker free costs nothing.', 'A dummy job gets the highest figure of the table if leaving a worker free costs nothing.', 'The dummy only makes the table square. It must not change the total.'),
];

type M = 'rank' | 'grade' | 'factor' | 'point';
const which = classifyTemplate<M>({
  id: 'T15.method-of-job-evaluation',
  conceptId: 'c2',
  difficulty: 'easy',
  cats: {
    rank: { label: 'Ranking', means: 'Whole jobs are put in order, from the lowest to the highest.' },
    grade: { label: 'Grading', means: 'Jobs are placed into grades that were described before.' },
    factor: { label: 'Factor comparison', means: 'The pay of key jobs is spread over factors, and other jobs are compared with them.' },
    point: { label: 'Point method', means: 'Each factor gets points, and the points are added up.' },
  },
  ask: 'Which method of job evaluation is this?',
  hints: ['Is the job looked at as a whole or factor by factor? Are there points, money or grades?'],
  items: [
    item('Three judges put cards with job titles in order, from the lowest job to the highest. The places are averaged.', 'rank', 'grade', 'The judges compare whole jobs with one another and give each a place.'),
    item('The owner of a small bakery says: the oven job is worth most, then packing, then cleaning.', 'rank', 'factor', 'Whole jobs are put in order, without factors and without points.'),
    item('Each pair of jobs is compared, and the job that wins most often comes first.', 'rank', 'point', 'Comparing in pairs is a careful way of putting whole jobs in order.'),
    item('A firm has written down five classes, from “simple tasks under close watch” to “plans the work of others”. Each job goes into one class.', 'grade', 'rank', 'The classes were described first, and the jobs are fitted into them.'),
    item('A public office places a new post in Class III, since its duties fit the text of that class.', 'grade', 'factor', 'The duties are held against the description of a class.'),
    item('A manual describes seven levels of work. The committee reads a job description and picks the level that fits best.', 'grade', 'point', 'There is no adding up. The job as a whole is matched with a level.'),
    item('The daily pay of ten key jobs is split into parts for skill, effort and so on. Other jobs are then placed between them, part by part.', 'factor', 'point', 'The scale is made of rupees from key jobs whose pay is thought to be right.'),
    item('A driver’s job is set equal to the fitter’s in skill and to the guard’s in responsibility. The amounts of money for these are added.', 'factor', 'rank', 'The pay is built up from the amounts of key jobs, one factor after the other.'),
    item('Rates of trusted jobs serve as a ruler. For each factor, a job gets the amount of the trusted job that it matches.', 'factor', 'grade', 'Trusted jobs, factors and amounts of money are the marks of this method.'),
    item('Skill can bring up to 200 marks, effort 100 and responsibility 150. The marks of a job are added up.', 'point', 'factor', 'Each factor has a scale of points, and the total gives the worth of the job.'),
    item('A welder’s job gets degree 4 of 5 for skill, which counts 160, and degree 3 for effort, which counts 60.', 'point', 'grade', 'Degrees are turned into points, factor by factor.'),
    item('Four factors have the same highest score of 100. A job reaches 270 in all.', 'point', 'factor', 'This is the straight form of the method, with equal weight for all factors.'),
  ],
});

const wrong = (text: string, mistake: string, why: string, key?: true) => err(text, mistake, why, key);
const PAY_SCENES: Scene[] = [
  {
    stem: 'A crane driver is slow this year. The manager wants to put the crane driver’s **job** into a lower pay grade. What should be said?',
    correct: 'The job is worth the same; the slow work is a matter for merit rating',
    wrong: [
      wrong('The lower grade is right, as the job now brings less output', 'Mixed up the job and the person.', 'Another driver would do the same job at the usual pace.', true),
      wrong('The grade of all other jobs should be raised by one step', 'Changed the rating of jobs that have nothing to do with it.', 'Their content has not changed.'),
      wrong('The points for skill should be cut until the pay looks right', 'Bent the rating to reach a wished result.', 'The job still asks for the same skill.'),
    ],
    why: 'Job evaluation looks at what the job asks for. How well a person does it is rated on its own.',
  },
  {
    stem: 'A firm with 400 different jobs wants a rating that it can explain to its workers’ union, factor by factor. Which method suits it best?',
    correct: 'The point method, as each factor gets its own score',
    wrong: [
      wrong('Ranking, as judges can keep all 400 jobs in mind', 'Chose a method for a handful of jobs.', 'Nobody knows 400 jobs well enough to put them in order.', true),
      wrong('Merit rating, as it looks at each worker in turn', 'Took a rating of persons for one of jobs.', 'It does not say what a job is worth.'),
      wrong('Time study, as it measures each job in minutes', 'Took a measure of time for a measure of worth.', 'It shows how long a task takes, not what it asks for.'),
    ],
    why: 'With points for skill, effort, responsibility and conditions, the firm can show why one job stands above another.',
  },
  {
    stem: 'New controls take over the hard part of a machine setter’s work. The tasks left are simple. What follows for the job?',
    correct: 'It should be described and rated again',
    wrong: [
      wrong('It keeps its points, as the title is the same', 'Went by the title.', 'The rating belongs to the content of the job.', true),
      wrong('It gets more points, as the machine cost more', 'Rated the machine.', 'What counts is what the job asks of the person.'),
      wrong('It leaves the scheme, as a machine does the work', 'Took the job for gone.', 'There is still work to be done and paid.'),
    ],
    why: 'The old description no longer fits. A new one is the ground for a fair rating.',
  },
  {
    stem: 'A committee rates jobs by points. After the first round, all jobs in heat and dust stand at the bottom. The factors were skill, training and responsibility. What was missed?',
    correct: 'A factor for effort and working conditions',
    wrong: [
      wrong('A lower weight for all three factors', 'Changed all weights together.', 'If all fall alike, the order of the jobs stays as it is.', true),
      wrong('A bonus for workers with long service', 'Added a quality of the person.', 'The rating should describe the job.'),
      wrong('A second round with the same three factors', 'Repeated the rating without a change.', 'What is not on the list cannot be rated.'),
    ],
    why: 'What a job asks for includes strain, heat, dust and danger. With no factor for them, such jobs get too few points.',
  },
  {
    stem: 'For factor comparison, a firm picks ten key jobs. Workers say that the pay of two of them has long been unfair. What should be done?',
    correct: 'Replace the two jobs by others whose pay is accepted',
    wrong: [
      wrong('Keep them, as the method will correct their pay', 'Hoped that the ruler would mend itself.', 'All other jobs are measured with the key jobs, so the fault would spread.', true),
      wrong('Keep them, but leave out the factor of skill', 'Dropped a factor that has nothing to do with the fault.', 'The unfair pay would still serve as a ruler.'),
      wrong('Use all jobs of the firm as key jobs instead', 'Took the unknown for the ruler.', 'Then nothing would be left to compare, and unfair rates would come in.'),
    ],
    why: 'Key jobs are the scale of this method. Their pay must be thought right by both sides.',
  },
  {
    stem: 'Two judges rank the same eight jobs, and their lists differ a good deal. What helps most?',
    correct: 'Clear job descriptions, more judges and an average of the places',
    wrong: [
      wrong('The list of the judge with the higher post is used', 'Put rank in the place of reasons.', 'A higher post does not mean a better knowledge of the jobs.', true),
      wrong('The jobs on which they differ are left without pay', 'Punished the jobs for the doubt.', 'Every job needs a rate.'),
      wrong('The present pay is used as the order of the jobs', 'Used the result that is to be checked.', 'The ranking should show whether the present pay is fair.'),
    ],
    why: 'Judges differ when they know the jobs only in part. Written descriptions and several judges make the order steadier.',
  },
  {
    stem: 'A job gets 310 points and another 300. The scheme has grades of 50 points, and both fall into the grade from 300 to 349. A worker asks why the pay is the same. What is the best answer?',
    correct: 'A few points lie within the error of any rating, so grades are used',
    wrong: [
      wrong('Points do not count once the grades have been fixed', 'Denied the use of the points.', 'The points decide which grade a job falls into.', true),
      wrong('The job with 310 points was rated wrongly', 'Took the equal pay for a sign of an error.', 'Both ratings can be right.'),
      wrong('Pay follows the person, so the points do not matter', 'Mixed up the job and the person.', 'The grade follows from the points of the job.'),
    ],
    why: 'Points come from judgement. Grades keep small differences from turning into quarrels about pay.',
  },
  {
    stem: 'A clerk writes in a job description: “Meera is quick and friendly and has worked here for nine years.” What is wrong with this?',
    correct: 'It describes the holder and not the job',
    wrong: [
      wrong('It leaves out what Meera earns now', 'Wanted the present pay in the description.', 'The description should not lean on the pay that is to be found.', true),
      wrong('It should be written by Meera’s customers', 'Looked for another writer only.', 'The content would still be about a person.'),
      wrong('It belongs in the job specification instead', 'Moved the sentence to the next paper.', 'A specification lists what the job asks for, not what one holder is like.'),
    ],
    why: 'A job description names duties, tools, responsibility and conditions. They are the same whoever holds the job.',
  },
  {
    stem: 'A workshop has six jobs and wants a fair order of them by next week. All judges know all six jobs well. Which method fits?',
    correct: 'Ranking, as it is quick and the jobs are few',
    wrong: [
      wrong('Weighted points, as every firm should use them', 'Chose the longest way for a small task.', 'Setting up scales and weights takes weeks, and six known jobs do not need them.', true),
      wrong('Merit rating, as the judges know the workers', 'Took a rating of persons for one of jobs.', 'The order of the jobs is asked for.'),
      wrong('None, as six jobs are too few to be compared', 'Thought that only large firms can rate jobs.', 'A few jobs are the easiest to compare.'),
    ],
    why: 'Ranking judges whole jobs. It works well where the jobs are few and known to all judges.',
  },
  {
    stem: 'A firm uses straight points. A guard and a chief mechanic come out with the same total: the guard gains by long hours outdoors, the mechanic by skill. All agree that skill matters more here. What should be changed?',
    correct: 'The factors should get weights, with more for skill',
    wrong: [
      wrong('The guard should get fewer degrees for conditions', 'Bent a rating to reach a wished result.', 'The hours outdoors are as hard as before.', true),
      wrong('The factor of working conditions should be dropped', 'Struck out a factor that counts.', 'It should count for less, not for nothing.'),
      wrong('All factors should get the same higher top score', 'Raised all factors alike.', 'Then the two jobs would still be equal.'),
    ],
    why: 'In the straight method all factors count alike. Weights let the factors that matter more bring more points.',
  },
  {
    stem: 'After the rating, one job turns out to be paid far above its worth. Two people hold it today. What is a fair way to bring the new rate in?',
    correct: 'Keep their present pay, and use the new rate for those who come later',
    wrong: [
      wrong('Raise the points of the job until they fit the present pay', 'Bent the rating to fit the pay.', 'The rating is there to test the pay, not to excuse it.', true),
      wrong('Cut the pay of both at once, and ask for the difference back', 'Punished the holders for an old rate.', 'They were paid what was agreed, and the scheme would lose all trust.'),
      wrong('Raise the pay of all other jobs until the gap has gone', 'Moved every job for the sake of one.', 'The other jobs would then be paid above their worth.'),
    ],
    why: 'The new rate belongs to the job. Protecting those who hold it today keeps the trust in the scheme.',
  },
  {
    stem: 'A firm divides each job’s daily pay among skill, effort, responsibility and conditions for ten trusted jobs. A new job matches one trusted job in skill and another in effort. Which method is this, and what comes next?',
    correct: 'Factor comparison: add the amounts of the matching jobs, factor by factor',
    wrong: [
      wrong('Factor comparison: pay as much as the job that matches in skill', 'Stopped after one factor.', 'The other factors have matches of their own.', true),
      wrong('Weighted points: multiply the amounts by the weight of each factor', 'Mixed up two methods.', 'The amounts are money already. No weights are used.'),
      wrong('Grading: put the new job into the grade of the first matching job', 'Mixed up two methods.', 'Grading looks at whole jobs, not at single factors.'),
    ],
    why: 'In factor comparison the trusted jobs are a ruler in money. A new job gets, for each factor, the amount of the job that it matches.',
  },
];

const PLAN_SCENES: Scene[] = [
  {
    stem: 'Five typists are to do four reports. The clerk applies the Hungarian method to the table with five rows and four columns as it stands. What is missing?',
    correct: 'A dummy report with figures of nil',
    wrong: [
      wrong('A dummy typist with figures of nil', 'Added to the longer side.', 'The table has too many rows already.', true),
      wrong('Nothing, as four lines will be enough', 'Used the method on a table that is not square.', 'The test compares the lines with the number of rows and columns, which must be equal.'),
      wrong('The slowest typist must be struck out first', 'Decided by hand who stays free.', 'The method finds out who should stay free.'),
    ],
    why: 'With a fifth column of zeros the table is square. The typist who gets the dummy report stays free.',
  },
  {
    stem: 'The last table shows zeros for two different plans. Which one should the manager take?',
    correct: 'Either one, as both have the same lowest total',
    wrong: [
      wrong('The one that uses the first row’s first zero', 'Looked for a rule of order.', 'The place in the table has no meaning.', true),
      wrong('Neither, as two plans show that a step was wrong', 'Took a second best plan for an error.', 'Equal totals can occur in a correct table.'),
      wrong('The one with fewer zeros in its rows', 'Counted zeros.', 'All pairs with a zero in a full plan are equally good.'),
    ],
    why: 'The figures cannot tell them apart. Other reasons may decide, such as the wishes of the workers.',
  },
  {
    stem: 'A nurse has no licence for ward 3. A planner writes a figure of nil in that cell. What will happen?',
    correct: 'The method will be drawn to the very pair that is not allowed',
    wrong: [
      wrong('The method will leave the pair out, as nil means empty', 'Took nil for “no entry”.', 'A zero is the most attractive figure of the table.', true),
      wrong('The method will stop, as it cannot work with nil', 'Thought that zeros are not allowed.', 'The method lives on zeros.'),
      wrong('Nothing, as the figure belongs to one cell only', 'Overlooked the pull of a low figure.', 'One cell can change the whole plan.'),
    ],
    why: 'A barred pair needs a figure so high that no good plan can use it. Nil does the opposite.',
  },
  {
    stem: 'Trainer B works slowly in all towns: each figure of the row is 5 hours higher than that of trainer A. Both must be sent to a town. Which town should A get, if only these two are left?',
    correct: 'It makes no difference, as both plans have the same total',
    wrong: [
      wrong('The town with the lowest figure, as A is the faster one', 'Went by who is faster.', 'What A saves there, B loses in the other town.', true),
      wrong('The town with the highest figure, as B would lose more there', 'Thought that B loses more in a hard town.', 'B needs 5 hours more in either town.'),
      wrong('None, as B should be left out of the plan', 'Left out a trainer who is needed.', 'Both have to be sent.'),
    ],
    why: 'The gap between the two is the same in both towns. So the total does not depend on who goes where.',
  },
  {
    stem: 'A table of monthly profits is given. A student takes off the lowest figure of each row at once and goes on to the end. What will come out?',
    correct: 'The plan with the lowest profit',
    wrong: [
      wrong('The plan with the highest profit', 'Took the method as fit for both aims.', 'It looks for the lowest total.', true),
      wrong('A plan that gives two agents the same market', 'Expected a broken plan.', 'The method still gives each agent one market.'),
      wrong('No plan, as profits cannot be reduced', 'Thought that the steps fail.', 'The steps work with any figures.'),
    ],
    why: 'For the highest total, every figure is first taken from the highest one of the table.',
  },
  {
    stem: 'A driver starts in town 1, visits four other towns once each and comes back. The planner solves this as an assignment of “next towns”. The plan says 1–2, 2–1, 3–4, 4–5, 5–3. What is wrong?',
    correct: 'It breaks into two rounds in place of a single one',
    wrong: [
      wrong('It visits town 2 twice and town 5 not at all', 'Read the plan wrongly.', 'Each town stands once as a start and once as an end.', true),
      wrong('It uses five pairs where four would be enough', 'Counted the pairs wrongly.', 'A round trip through five towns has five legs.'),
      wrong('It must be wrong, as 1–2 and 2–1 have the same length', 'Looked at the lengths.', 'Equal lengths are no fault.'),
    ],
    why: 'The assignment gives each town one next town, but it does not ask for one closed trip. Such a plan must be changed, and the best single round can be longer.',
  },
  {
    stem: 'All workers get a new tool that saves 2 hours on machine 4, whoever works there. What happens to the best plan?',
    correct: 'It stays the same, and its total falls by 2 hours',
    wrong: [
      wrong('The fastest worker should now move to machine 4', 'Sent someone where the figures fell.', 'The gain is the same with every worker.', true),
      wrong('It stays the same, and its total falls by 8 hours', 'Counted the gain once for each worker.', 'Only one worker uses machine 4.'),
      wrong('It stays the same, and so does its total', 'Overlooked the hours saved.', 'Each plan uses machine 4 once.'),
    ],
    why: 'Every plan has just one figure in the column of machine 4. So each total falls by 2, and the order of the plans stays.',
  },
  {
    stem: 'In a table with four rows and four columns, three lines cover all zeros. The planner reads a plan at once and gives one worker a pair with the figure 3. What should be said?',
    correct: 'Improve the table first, as a better plan may exist',
    wrong: [
      wrong('The plan is the best, as three zeros are enough', 'Stopped one zero short.', 'Four zeros in different rows and columns are needed as proof.', true),
      wrong('Change the 3 into a zero and leave the rest', 'Changed a single figure.', 'Only a change of whole rows or columns keeps the plans in order.'),
      wrong('Begin again with the columns and then stop', 'Hoped for luck from another start.', 'The same test would follow.'),
    ],
    why: 'With three lines there is no full set of four zeros. The improvement makes a new zero without changing which plan is best.',
  },
  {
    stem: 'A van must visit five towns in one round trip. The assignment of “next towns” gives 71 km but falls into two rounds. The planner finds a single round of 76 km. What can be said about it?',
    correct: 'It can be driven, but a round between 71 and 76 km may exist',
    wrong: [
      wrong('It is the shortest, as it is the first that forms one round', 'Took the first round that works for the best one.', 'Only a comparison with the other rounds can show this.', true),
      wrong('It is wrong, as the shortest round must have exactly 71 km', 'Took the assignment for the answer.', '71 km is only a floor. No round can be shorter, but it may not be reached.'),
      wrong('It is worse than the plan with two rounds, so that one is used', 'Chose a plan that cannot be driven.', 'With two rounds, the van never reaches some of the towns.'),
    ],
    why: 'The assignment gives a floor that no round can go below. A single round near the floor is good, but it is the best one only if all rounds between the two are ruled out.',
  },
  {
    stem: 'Four jobs are open and six people have applied. Each job needs one person. How many dummies does the table need, and with which figures?',
    correct: 'Two dummy jobs, with figures of nil',
    wrong: [
      wrong('Two dummy people, with figures of nil', 'Added to the longer side.', 'There are more people than jobs already.', true),
      wrong('One dummy job, with figures of nil', 'Added one line only.', 'Six rows and five columns are still not square.'),
      wrong('Two dummy jobs, with very high figures', 'Mixed up a dummy and a barred pair.', 'A figure that is the same in a whole column does no harm, but nil shows what staying free costs.'),
    ],
    why: 'Six rows need six columns. The two people who get a dummy job are not hired.',
  },
  {
    stem: 'A manager assigns jobs in this way: the lowest figure of the whole table first, then the lowest of what is left, and so on. What is the danger?',
    correct: 'The last pairs can be so dear that the total is not the lowest',
    wrong: [
      wrong('Two people can end up with the same job in the last step', 'Overlooked that rows and columns are struck out.', 'Each step takes one row and one column away, so no job is given twice.', true),
      wrong('The plan depends on the order in which the names are written', 'Thought that the order of the rows decides.', 'The lowest figure is the same wherever it stands. Only a tie could matter.'),
      wrong('None, as the lowest figures must lead to the lowest total', 'Took a chain of good steps for a good plan.', 'An early choice can force a very dear pair at the end.'),
    ],
    why: 'What counts is the total of all pairs. The Hungarian method looks at the whole table at once.',
  },
  {
    stem: 'After the row operation, each column of the table already has a zero. What does the column operation do now?',
    correct: 'It takes off nil, so the table stays as it is',
    wrong: [
      wrong('It takes the next higher figure off each column', 'Looked for a figure above nil.', 'Then the zeros would fall below nil.', true),
      wrong('It shows that the best plan has been found already', 'Mixed up two tests.', 'A zero in each column is not yet a full set of zeros. The lines must be counted.'),
      wrong('It has to be done on the first table instead', 'Went back to the first table.', 'The columns are always read from the table after the row operation.'),
    ],
    why: 'The lowest figure of each column is nil. The next step is to cover the zeros with as few lines as possible.',
  },
];

export const wordTemplates: Template[] = [
  ...[
    factTemplate({ id: 'T15.true-about-job-evaluation', conceptId: 'c1', difficulty: 'easy', about: 'job evaluation', facts: EVALUATION, hints: ['Keep the job and the person apart.'] }),
    which,
    sceneTemplate({ id: 'T15.advice-on-job-rating', conceptId: 'c1', difficulty: 'medium', scenes: PAY_SCENES, hints: ['What does the job ask for, whoever holds it?'] }),
    factTemplate({ id: 'T15.true-about-the-hungarian-method', conceptId: 'c5', difficulty: 'easy', about: 'the assignment problem', facts: HUNGARIAN, hints: ['Think of a table with two rows and two columns.'] }),
    sceneTemplate({ id: 'T15.advice-on-assignments', conceptId: 'c6', difficulty: 'medium', scenes: PLAN_SCENES, hints: ['Each row and each column is used once. What does that mean here?'] }),
  ].map((t) => twoMarks(t)),
  tfTemplate({ id: 'T15.tf-methods-of-rating', conceptId: 'c2', difficulty: 'easy', facts: METHODS, hints: ['Whole jobs or single factors? Order, grade, points or money?'] }),
  tfTemplate({ id: 'T15.tf-hungarian-method', conceptId: 'c5', difficulty: 'medium', facts: HUNGARIAN, hints: ['Think of a table with two rows and two columns.'] }),
];
