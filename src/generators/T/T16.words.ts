/** T16 word templates: the stages of planning a job, the names of the priority rules, and what the rules and Johnson's method do and do not do. */
import type { Template } from '../api';
import { classifyTemplate, fact, factTemplate, item, statementsTemplate, tfTemplate, type Fact } from '../C/costing.shared';
import { twoMarks } from './T16.shared';

type Stage = 'route' | 'load' | 'order' | 'time';
const stage = classifyTemplate<Stage>({
  id: 'T16.name-the-stage',
  conceptId: 'c1',
  difficulty: 'easy',
  cats: {
    route: { label: 'Routing', means: 'Routing fixes the way of a job through the works: which operations, in which order, on which kind of machine.' },
    load: { label: 'Loading', means: 'Loading shares out the jobs among machines or work centres.' },
    order: { label: 'Sequencing', means: 'Sequencing settles which of the jobs waiting at a machine is done first, second and so on.' },
    time: { label: 'Scheduling', means: 'Scheduling fixes when each operation starts and when it ends.' },
  },
  ask: 'Which stage of planning is this?',
  hints: ['Is it about the way through the works, the choice of a machine, the order of the jobs, or the clock?'],
  items: [
    item('The planner writes down that each gear is first forged, then turned, then hardened.', 'route', 'order', 'It is the way of one product through its operations.'),
    item('For a new cupboard, the office lists the operations and the kind of machine for each.', 'route', 'load', 'The list shows the path of the cupboard through the works. No particular machine has been given the job yet.'),
    item('An engineer decides that a pump body will be drilled before it is painted, not after.', 'route', 'order', 'This is the order of operations on one product, not the order of jobs at a machine.'),
    item('It is settled that a saree goes from the loom to dyeing, then to the finishing table.', 'route', 'time', 'The path is fixed, but no hour is named.'),
    item('Of the three lathes, the first gets jobs 11 and 14, and the second gets job 12.', 'load', 'order', 'Jobs are given to machines. Which of them comes first is still open.'),
    item('The oven in hall 1 is full for the week, so two orders are moved to the oven in hall 2.', 'load', 'route', 'Work is shared between two machines of the same kind.'),
    item('A foreman compares the hours of work given to each welding bay with the hours it has.', 'load', 'time', 'The question is how much work each bay has been given.'),
    item('Four repairs are shared among three mechanics, so that nobody has more than eight hours of work.', 'load', 'order', 'The jobs are allotted to people. The order of work is not yet settled.'),
    item('Five orders lie at the cutting table. The foreman decides that the shortest one comes first.', 'order', 'time', 'The jobs at one machine are put in order.'),
    item('Seven cars wait at one paint booth. The manager writes the numbers 1 to 7 on them.', 'order', 'load', 'All cars go to the same booth. Only their turn is decided.'),
    item('A printer has nine jobs for one press and puts those that are promised soonest at the top.', 'order', 'route', 'The jobs at one press get their turn by the promised date.'),
    item('Two urgent jobs are moved ahead of the others that wait at the grinder.', 'order', 'load', 'The turn of the jobs at one machine is changed.'),
    item('Job 27 will be on the drill from 9:00 to 11:30 on Tuesday, and on the grinder from 13:00.', 'time', 'order', 'Each operation gets its start and its end.'),
    item('The office works back from the date of delivery and finds that cutting must begin on 4 August.', 'time', 'route', 'A date is found for the start of an operation.'),
    item('A chart shows for each operation the hour at which it begins and the hour at which it ends.', 'time', 'load', 'Starts and ends on the clock are a schedule.'),
    item('The planner tells the customer that the order can be ready on Friday at 16:00 if work starts today.', 'time', 'order', 'The time of the end is worked out from the start.'),
  ],
});

type Rule = 'arrival' | 'short' | 'due' | 'slack' | 'ratio';
const nameRule = classifyTemplate<Rule>({
  id: 'T16.name-the-priority-rule',
  conceptId: 'c2',
  difficulty: 'easy',
  cats: {
    arrival: { label: 'First come, first served', means: 'This rule looks only at the time at which a job came in.' },
    short: { label: 'Shortest processing time', means: 'This rule looks only at how long the work on a job takes.' },
    due: { label: 'Earliest due date', means: 'This rule looks only at the promised date, whatever work is left.' },
    slack: { label: 'Least slack', means: 'This rule takes the work left away from the time left, and looks at the difference.' },
    ratio: { label: 'Critical ratio', means: 'This rule divides the time left by the work left.' },
  },
  ask: 'Which priority rule is used?',
  hints: ['What does the person look at: arrival, length of the work, the promised date, or a figure made from two of these?'],
  items: [
    item('A tailor sews the clothes in the order in which they were brought.', 'arrival', 'due', 'Only the arrival counts.'),
    item('Each repair gets a number at the counter, and the numbers are called in turn.', 'arrival', 'short', 'The numbers follow the arrival of the repairs.'),
    item('A tool room takes the slip that has lain there longest.', 'arrival', 'slack', 'The slip that has waited longest came first.'),
    item('A copy shop does the 5-page jobs before the 300-page ones, whoever came first.', 'short', 'arrival', 'The jobs that take least time go first.'),
    item('A mechanic first does the repairs of ten minutes and leaves the engine that takes two days for last.', 'short', 'slack', 'The turn depends on how long each repair takes.'),
    item('A baker of cakes for parties looks only at the time each cake takes, and begins with the quickest.', 'short', 'due', 'The time the work takes decides, and not the day of the party.'),
    item('A frame maker sorts the orders by the day on which they were promised and starts with the nearest day.', 'due', 'slack', 'The promised date alone decides. The work left is not looked at.'),
    item('The tax desk of a firm starts with the return that must be filed first, though it takes only an hour.', 'due', 'short', 'What counts is the last day for filing.'),
    item('A printer first prints the cards for Monday’s wedding, then those for Wednesday’s, then those for Saturday’s.', 'due', 'arrival', 'The order of the promised days is followed.'),
    item('Job X has 9 days left and needs 7 days of work. Job Y has 6 days left and needs 1. X goes first, as it has only 2 days to spare.', 'slack', 'due', 'Time left less work left: 2 days for X and 5 for Y.'),
    item('The planner subtracts the work left from the time left for each order and takes the smallest result.', 'slack', 'ratio', 'A difference, not a quotient, is formed.'),
    item('An order with no day to spare goes before one with four days to spare, though the second was promised sooner.', 'slack', 'due', 'What counts are the days to spare.'),
    item('Job X has 12 days left and needs 8. Job Y has 6 days left and needs 2. X goes first, since 1.5 is less than 3.', 'ratio', 'slack', 'The time left is divided by the work left: 12 ÷ 8 and 6 ÷ 2.'),
    item('For each order the days left are divided by the days of work, and the lowest result goes first.', 'ratio', 'slack', 'A quotient of time left and work left is used.'),
    item('A foreman marks every order whose time left is less than 1.0 times its work left, and takes the lowest figure first.', 'ratio', 'due', 'A figure below 1 means that the job is behind.'),
  ],
});

const SCHEDULING: Fact[] = [
  fact('Forward scheduling starts from a given moment and finds when a job will be finished.', 'Forward scheduling starts from the promised date and finds when a job must begin.', 'Going forward answers “When will it be ready?”. Going backward answers “When must we begin?”.'),
  fact('Backward scheduling starts from the promised date and finds the latest start.', 'Backward scheduling starts from today and finds the earliest finish.', 'The times of the operations are taken off the promised date, one after the other.'),
  fact('A schedule can be made only when the route of the product is known.', 'The route of a product can be left open until its schedule has been made.', 'Without the list of operations and their order, no start or end can be worked out.'),
  fact('Scheduling works best when all machines carry an even load.', 'Scheduling works best when one machine carries most of the load.', 'With an even load, fewer jobs wait and fewer machines stand idle.'),
  fact('Scheduling is easier when the tasks are small and of about the same length.', 'Scheduling is easier when a few very long tasks are mixed with short ones.', 'A long task blocks its machine, and short jobs pile up behind it. Long tasks are therefore often split into lots.'),
  fact('In a flow shop all jobs pass the machines in the same order.', 'In a flow shop each job takes its own way through the machines.', 'A line for one kind of product is a flow shop. Where each job has its own way, we speak of a job shop.'),
  fact('In a job shop the route is planned for each order.', 'In a job shop all orders share one fixed route.', 'A job shop makes different things to order, so the way through the machines differs.'),
  fact('Large projects are scheduled with networks such as CPM and PERT.', 'Large projects are scheduled by taking the shortest activity first.', 'In a project many activities depend on each other, and a network shows which.'),
  fact('Machine loading decides which job goes to which machine.', 'Machine loading decides at what hour each operation ends.', 'The hours are the task of scheduling, which comes after loading.'),
  fact('Doing jobs that need the same set-up one after the other saves set-up time.', 'Doing jobs that need the same set-up one after the other adds set-up time.', 'The machine is then set up once and not again for each job.'),
  fact('A master production schedule states what will be finished and when.', 'A master production schedule states which worker stands at which machine.', 'It is the plan for finished products. The work of each machine is planned from it later.'),
];
const trueScheduling = factTemplate({
  id: 'T16.true-about-scheduling',
  conceptId: 'c1',
  difficulty: 'easy',
  about: 'planning the work of a shop',
  facts: SCHEDULING,
  hints: ['Which question does each stage answer: which way, which machine, which turn, or which hour?'],
});

const RULES: Fact[] = [
  fact('On one machine, the shortest job first gives the lowest average finishing time.', 'On one machine, the longest job first gives the lowest average finishing time.', 'Every job waits for those before it. With short jobs in front, fewer hours are waited in all.'),
  fact('On one machine, the total time for a set of jobs is the same in every order.', 'On one machine, the total time for a set of jobs is lowest when the shortest job comes first.', 'The machine works without a break, so the last job ends after the sum of all times. Only the ends of the single jobs move.'),
  fact('Taking the shortest job first can leave a long job waiting again and again.', 'Taking the shortest job first makes sure that a long job is never left waiting.', 'As new short jobs come in, the long one is pushed back each time.'),
  fact('A critical ratio below 1 means that the job is behind.', 'A critical ratio below 1 means that the job has time to spare.', 'The time left is then less than the work left.'),
  fact('Under the critical ratio rule, the job with the lowest ratio goes first.', 'Under the critical ratio rule, the job with the highest ratio goes first.', 'A low ratio means little time for much work.'),
  fact('Slack is the time left until the due date less the work still to be done.', 'Slack is the time left until the due date plus the work still to be done.', 'It shows how long the job could wait and still be ready in time.'),
  fact('Negative slack means that the job will be late even if work on it starts now.', 'Negative slack means that the job will be ready before its due date.', 'More days of work are left than days until the due date.'),
  fact('First come, first served seems fair but looks neither at due dates nor at the length of the work.', 'First come, first served looks at the due dates but not at the length of the work.', 'Only the time of arrival counts. That suits a counter where people stand in line.'),
  fact('With the earliest due date first, a job with much work left may be started too late.', 'With the earliest due date first, the work left on each job decides its turn.', 'The rule sees only the date. Slack and critical ratio look at the work as well.'),
  fact('A job’s flow time runs from its arrival to its end, waiting included.', 'A job’s flow time is only the time for which the machine works on it.', 'Most of the flow time in a busy shop is often waiting.'),
  fact('On one machine, the average number of jobs in the shop is the total of the flow times divided by the total time.', 'On one machine, the average number of jobs in the shop is the total time divided by the total of the flow times.', 'Each job counts for as long as it is in the shop. The rule holds if all jobs are there at the start.'),
  fact('Tardiness counts only the time after the due date.', 'Tardiness counts a job that is early as a negative delay.', 'An early job has a tardiness of nil, so it cannot make up for a late one.'),
];
const trueRules = factTemplate({
  id: 'T16.true-about-priority-rules',
  conceptId: 'c3',
  difficulty: 'medium',
  about: 'jobs that wait at one machine',
  facts: RULES,
  hints: ['Try each statement on two jobs, one short and one long.'],
});

const JOHNSON: Fact[] = [
  fact('Johnson’s rule for two machines gives the least total elapsed time.', 'Johnson’s rule for two machines gives the least number of late jobs.', 'It looks only at the times on the two machines. It knows no due dates.'),
  fact('Under Johnson’s rule, a job whose time on the first machine is the smallest one left takes the first free place.', 'Under Johnson’s rule, a job whose time on the first machine is the smallest one left takes the last free place.', 'A job that is short on the first machine soon gives the second one something to do.'),
  fact('Under Johnson’s rule, a job whose time on the second machine is the smallest one left takes the last free place.', 'Under Johnson’s rule, a job whose time on the second machine is the smallest one left takes the first free place.', 'At the end, the first machine has nothing more to do, so the work left on the second should be short.'),
  fact('Johnson’s rule needs all jobs to pass the two machines in the same order.', 'Johnson’s rule allows some of the jobs to pass the two machines in the opposite order.', 'The rule is made for a flow in one direction.'),
  fact('If two jobs tie for a place under Johnson’s rule, either order gives the same least total time.', 'If two jobs tie for the same place, Johnson’s rule cannot be used.', 'A tie only means that more than one order is best.'),
  fact('More than one order of the jobs may give the least elapsed time.', 'Only the order found by Johnson’s rule can give the least elapsed time.', 'The rule finds one best order. Another may be just as good, but none is better.'),
  fact('Changing the order of the jobs leaves the working time of each machine as it is.', 'Changing the order of the jobs shortens the working time of each machine.', 'The same work is done. Only the idle time, and with it the total time, changes.'),
  fact('In a plan by Johnson’s rule, the first machine works without a break until its last job is done.', 'In a plan by Johnson’s rule, the first machine must wait whenever the second one is busy.', 'All jobs are ready at the start, and a job may wait between the machines.'),
  fact('For three machines the rule is used on two made-up machines, if a condition on the second machine is met.', 'For three machines the rule is used on the first and third alone, whatever the second one does.', 'The made-up times are first plus second, and second plus third.'),
  fact('The made-up times for three machines serve only to find the order.', 'The made-up times for three machines are added up to find the elapsed time.', 'Each made-up time contains the second machine, so that one would count twice. The elapsed time comes from the real times.'),
  fact('Johnson’s method takes the times as known and fixed.', 'Johnson’s method allows for times that turn out longer than planned.', 'If a job takes longer, another order might have been better.'),
  fact('Johnson’s method pays no heed to the cost of keeping half-finished jobs between the machines.', 'Johnson’s method takes the order with the lowest cost of half-finished jobs.', 'Only the total elapsed time is made as small as possible.'),
];
const tfJohnson = tfTemplate({ id: 'T16.tf-johnsons-rule', conceptId: 'c4', difficulty: 'medium', facts: JOHNSON.slice(0, 8), hints: ['Think of the end of the day: which machine is still at work?'] });
const threeStatements = statementsTemplate({
  id: 'T16.three-statements-on-the-method',
  conceptId: 'c7',
  difficulty: 'complex',
  about: 'finding the best order of jobs on two or three machines',
  facts: JOHNSON.slice(4),
  hints: ['What does the method look at, and what does it leave out?'],
});

export const wordTemplates: Template[] = [stage, nameRule, trueScheduling, trueRules, tfJohnson, threeStatements].map((t) => twoMarks(t as Template));
