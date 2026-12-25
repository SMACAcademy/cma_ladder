/** T23 scenes from invented firms: what a project manager should do, and what a chart or the software can tell. */
import { err, type Scene } from '../C/costing.shared';

export const MANAGER_SCENES: Scene[] = [
  {
    stem: 'Halfway through the building of a hostel, the client asks for a gym on the roof. The date and the budget are to stay as they are. What should the project manager do first?',
    correct: 'Work out what the gym means for time, cost and quality, and take the wish through the agreed change process',
    wrong: [
      err('Start on the gym at once, since the wishes of the client define the quality of the project', 'Let the scope grow without a decision.', 'More work with the same time and money must fail somewhere. The client should know that before deciding.', true),
      err('Refuse, since the scope of a project may not be changed after the planning phase', 'Took the plan for a law.', 'Changes are allowed. They need a decision by the right people.'),
      err('Agree, and save the money for the gym by leaving out some of the tests of the building', 'Paid for scope with quality, without telling anyone.', 'That puts the building at risk and hides the real price of the gym.'),
    ],
    why: 'Scope, time, cost and quality hang together. The effect of a change is worked out first, and then someone with the right to do so decides.',
  },
  {
    stem: 'A firm wants to change over to new billing software. The team has started to write programs. Nobody has written down what the software must do, and two departments have quite different ideas. Which step was skipped?',
    correct: 'Planning, above all a statement of what has to be delivered',
    wrong: [
      err('Monitoring and control, above all a weekly meeting on progress', 'Looked for the fault in a later phase.', 'Progress cannot be measured as long as nobody has said towards what.', true),
      err('Closure, above all a report on the lessons that were learnt', 'Chose the last phase.', 'The work has just begun. There is nothing to close.'),
      err('Quality control, above all a test of the programs that are finished', 'Wanted to test without a standard.', 'A test compares the result with a goal, and the goal is missing.'),
    ],
    why: 'The team went from the idea straight to the execution. The scope has to be agreed on first.',
  },
  {
    stem: 'A new swimming pool was finished in time and within budget. The town took it over without any papers. Six months later, nobody knows where the drawings of the pipes are. Which phase was done badly?',
    correct: 'Closure, as the documents were not collected and handed over',
    wrong: [
      err('Execution, as the pipes should have been laid where all can see them', 'Blamed the building work.', 'The pool works. What is missing is its documents.', true),
      err('Initiation, as the charter should have shown each of the pipes', 'Expected details from the charter.', 'The charter is an outline from before the planning.'),
      err('None, as the project met its date and its budget', 'Looked at time and cost only.', 'The people who run the pool need its documents. Handing them over is part of the project.'),
    ],
    why: 'A project ends with an orderly handover: results, documents and lessons.',
  },
  {
    stem: 'The directors of a firm have an idea for a cable car to a hill fort. No one knows yet whether enough visitors would come. The engineer wants to draw up a detailed timeline now. What comes first?',
    correct: 'A study of whether the project is feasible and worth its money, as a basis for the charter',
    wrong: [
      err('The detailed timeline, as only a timeline can show whether a project is worth its money', 'Began with details.', 'A timeline says nothing about visitors. The work on it is lost if the idea is dropped.', true),
      err('The order for the cabins, as long delivery times put the opening at risk', 'Jumped to the execution.', 'Money would be spent before anyone has decided to go ahead.'),
      err('A baseline, so that the progress of the engineer can be measured', 'Chose a tool for later.', 'The baseline is the agreed plan, and there is no plan yet.'),
    ],
    why: 'The first phase asks whether to do the project at all. Only then does detailed planning pay.',
  },
  {
    stem: 'In three buildings of a project, one tap in ten drips. The plumber repairs each of them. In the fourth building, again one tap in ten drips. What does project quality management ask for now?',
    correct: 'Finding out why the taps drip, and changing the way they are fitted',
    wrong: [
      err('Repairing the taps of the fourth building as quickly as before', 'Stopped at quality control.', 'Repairs put the result right, but the cause stays.', true),
      err('Accepting one dripping tap in ten as the standard for the fifth building', 'Moved the goal.', 'A standard follows from what people need, not from what goes wrong.'),
      err('Testing only every second tap, so that fewer faults are found', 'Hid the faults.', 'The taps would drip all the same.'),
    ],
    why: 'When a fault keeps coming back, the process has to be improved. Control alone is not enough.',
  },
  {
    stem: 'A project is to build a bridge before the monsoon. The river cannot be crossed later. The project is behind time, and the scope and the safety standard cannot be cut. What is left to the manager?',
    correct: 'Asking the sponsor for more money, to pay for a second crew or night work',
    wrong: [
      err('Asking the client to open the bridge a month after the start of the monsoon', 'Moved the one thing that is fixed.', 'The date is set by the river.', true),
      err('Leaving out the load test, since it takes three days', 'Cut the quality.', 'The safety standard cannot be cut. The test proves that it is met.'),
      err('Nothing, as a project that is behind time cannot be brought back', 'Gave up too early.', 'Time can often be bought with money.'),
    ],
    why: 'If time, scope and quality are fixed, cost is the only constraint that can give way.',
  },
  {
    stem: 'The neighbours of a building site first heard of the night work when the drills started. They went to court, and the work stopped for three weeks. Which document could have prevented this most directly?',
    correct: 'A communication plan that lists the neighbours among the stakeholders',
    wrong: [
      err('A work breakdown structure that lists the drilling as a task of its own', 'Chose a list of the work.', 'It would tell the team what to do, but not the neighbours.', true),
      err('A baseline that shows the planned start of the drilling', 'Chose the agreed plan.', 'The dates were known to the team. Nobody passed them on.'),
      err('A statement of work that gives the depth of each hole', 'Chose the details of the result.', 'The neighbours did not go to court over the depth.'),
    ],
    why: 'Stakeholders are all who are affected by a project. How and when they are told is planned early.',
  },
  {
    stem: 'A new manager takes over a project that is half done. The team says: “We are doing fine.” The client says: “You are six weeks late.” What does the manager need to find out who is right?',
    correct: 'The baseline, and a report of what has really been finished by now',
    wrong: [
      err('The charter, and the names of the people who signed it', 'Went back to the outline.', 'The charter allows the project. It has no detailed dates.', true),
      err('The newest timeline, in which all delays have already been worked in', 'Compared the work with a plan that has moved along.', 'Against a timeline that is moved with each delay, a project is never late.'),
      err('The list of lessons, which shows the mistakes of the team', 'Chose a paper from the end of a project.', 'The lessons are written when the project closes.'),
    ],
    why: '“Late” means later than agreed. So the actual progress is compared with the plan that was agreed on.',
  },
  {
    stem: 'A team lists its tasks for a trade fair in one long meeting. On the day before the fair, it turns out that nobody has ordered electricity for the stand. Which tool lowers this danger most?',
    correct: 'A work breakdown structure, which splits the whole stand into parts step by step',
    wrong: [
      err('A Gantt chart, which shows for each task on the list when it is done', 'Drew a chart of an incomplete list.', 'A task that is not on the list gets no bar.', true),
      err('A bigger budget, which pays for the electricity when it is needed', 'Took money for a plan.', 'The trouble is that it was forgotten, not that it was too dear.'),
      err('A report on progress, which compares the finished tasks with the list', 'Compared with an incomplete list.', 'The list would be ticked off completely, and still the stand would be dark.'),
    ],
    why: 'Going from the whole to its parts shows gaps that a loose list hides: stand, then walls, light, power, and so on.',
  },
  {
    stem: 'An aid agency gives money for the training of 500 midwives. It wants to be sure in advance that the trainers work by a sound method. It is not asking for the marks of single midwives. What does it want?',
    correct: 'Quality assurance: evidence that the way of working is fit for its purpose',
    wrong: [
      err('Quality control: a comparison of each result with the goal', 'Mixed up the method with the result.', 'The marks of the midwives would be the results.', true),
      err('Quality improvement: a new design for a process that has failed', 'Looked for a fault.', 'Nothing has gone wrong yet.'),
      err('Quality definition: a decision on what a midwife has to know', 'Went one step back.', 'What has to be known is settled. The agency wants proof of the method.'),
    ],
    why: 'Assurance gives confidence in the process. Control looks at what comes out of it.',
  },
  {
    stem: 'A builder offers to put up a school “with everything that belongs to it”. After the handover, the school expects a fence, and the builder says that a fence was never meant. Which document should have settled this?',
    correct: 'The statement of work, which says in detail what is delivered and what is not',
    wrong: [
      err('The charter, which names the goals and the budget in outline', 'Expected details from the paper that starts the project.', 'The charter speaks of a school. It does not go down to fences.', true),
      err('The baseline, which keeps the dates that were agreed on', 'Took the measure of progress for the list of deliveries.', 'Nobody quarrels about a date here.'),
      err('The risk plan, which lists what may go wrong on the site', 'Took a quarrel for a risk of the building work.', 'A clear list of deliveries would have left nothing to quarrel about.'),
    ],
    why: 'The limits of the scope have to be written down before the work begins, including what is left out.',
  },
  {
    stem: 'The firm runs a call centre and is also building a new one. The same manager leads both, refines the shifts of the old centre every month, and wants to plan the new building in the same way, “a little better each month”. What has been overlooked?',
    correct: 'The building is done only once, so most of it has to be thought through beforehand',
    wrong: [
      err('Nothing, as good management follows the same rules everywhere', 'Treated a project like operations.', 'Shifts come back each month and can be refined. A wall is built once.', true),
      err('The call centre is a project too, and also needs a charter', 'Took routine work for a project.', 'Answering calls goes on without an end.'),
      err('A building cannot be planned, so only the shifts are worth improving', 'Gave up on planning.', 'Building work is planned in detail, by phases and tasks.'),
    ],
    why: 'Operations can be improved from one round to the next. A project has no next round, so planning weighs more.',
  },
  {
    stem: 'At the end of the planning phase, the team finds that the new harbour crane would cost twice as much as the charter says. The benefits have not changed. What should happen now?',
    correct: 'The sponsor decides again whether the project is still worth its money',
    wrong: [
      err('The work begins as planned, since the charter has already been signed', 'Took the first approval for the last word.', 'It was given for half the cost. The ground for it has gone.', true),
      err('The team cuts the tests, so that the cost comes back to the old figure', 'Paid with quality, and told nobody.', 'A crane without tests is a danger, and the sponsor would not know.'),
      err('The manager keeps the figure quiet until the first bill comes in', 'Hid bad news.', 'By then money has been spent that could still be saved now.'),
    ],
    why: 'Whether the project makes sense is asked in the initiation, and again when its costs or benefits turn out quite different.',
  },
];

export const CHART_SCENES: Scene[] = [
  {
    stem: 'In a plain Gantt chart, the bar of “paint the hall” begins in the week after the bar of “repair the roof” ends. A trainee concludes that the painting has to wait for the roof. Is that right?',
    correct: 'Not surely. The chart shows when they are planned, but not whether one depends on the other',
    wrong: [
      err('Yes. In a Gantt chart, each bar depends on the bar that ends just before it', 'Read a link into the chart.', 'The painters may simply have no time before. A plain chart does not give the reason.', true),
      err('No. Activities in a Gantt chart are by definition independent of each other', 'Went to the other extreme.', 'They may well depend on each other. The chart just does not say so.'),
      err('Yes. If they were independent, their bars would have to lie in the same weeks', 'Took independent work for work done at the same time.', 'Independent activities may be done at any time, also one after the other.'),
    ],
    why: 'A plain Gantt chart shows dates. A network, or arrows between the bars, shows what has to wait for what.',
  },
  {
    stem: 'A clinic is planned with 14 tasks in project software, but nobody has linked them. The delivery of the beds slips by two weeks. What does the software do with the task “furnish the rooms”?',
    correct: 'It leaves the task where it is, since it does not know that the task needs the beds',
    wrong: [
      err('It moves the task by two weeks, since the beds come before it in the list', 'Took the order of the list for a link.', 'Only a link, or a date typed in, tells the software what depends on what.', true),
      err('It moves all 14 tasks by two weeks, since the project is now late', 'Took a delay of one task for a delay of all.', 'Even with links, only the tasks that follow from the beds could move.'),
      err('It deletes the task, since it cannot be done without beds', 'Expected the software to judge.', 'It does not know what a bed is for.'),
    ],
    why: 'The software reckons with what it has been told. Without links, a schedule is only a list of dates.',
  },
  {
    stem: 'The directors ask for a chart that shows at a glance which of the five workshops has too much to do in March, and which has time to spare. What fits?',
    correct: 'A load chart, with the workshops at the left and their hours in each week',
    wrong: [
      err('A work schedule, with the orders at the left and their dates in each week', 'Chose the chart by orders.', 'It shows when each order is made. The load of a workshop would have to be added up from many bars.', true),
      err('A network, with the orders as arrows and their longest path', 'Chose a tool for dependence.', 'It shows what has to wait for what, and not how busy a workshop is.'),
      err('A project charter, with the aims of the firm for the month of March', 'Chose a document without a time scale.', 'A charter allows a project to begin.'),
    ],
    why: 'The question is who is busy when. That is just what a load chart shows.',
  },
  {
    stem: 'A manager buys project software and says: “Now the computer will tell us what we have to do for the new hotel.” What is the best reply?',
    correct: 'The software can put our tasks in order of time, but the tasks, links and estimates have to come from us',
    wrong: [
      err('The software will do so, as soon as we have typed in the date of the opening', 'Expected a plan from a date.', 'From a date alone, nobody can tell which work a hotel needs.', true),
      err('The software is of no use to us, since a hotel is a unique project', 'Threw the tool away.', 'Unique projects are just what it was made for. But it needs input.'),
      err('The software will do so, but only for the critical tasks of the hotel', 'Misunderstood critical tasks.', 'The critical tasks are found among those that we have typed in.'),
    ],
    why: 'A schedule can be worked out by a machine. The plan behind it needs knowledge of the work.',
  },
  {
    stem: 'A bar in the chart runs from week 3 to week 10. At the end of week 6, half of it is filled. What does this say about the task?',
    correct: 'It is on time: four of its eight weeks have passed, and half of the work is done',
    wrong: [
      err('It is late: at the end of week 6, six of the ten weeks should be filled', 'Counted from the start of the project.', 'The bar begins in week 3. Before that, nothing had to be done.', true),
      err('It is early: only three of its eight weeks have passed', 'Lost one week in counting.', 'Weeks 3, 4, 5 and 6 are four weeks.'),
      err('Nothing: a chart cannot show the progress of a task', 'Missed what the filled part means.', 'The filled part shows the work done. It is compared with the date.'),
    ],
    why: 'Compare the filled part with the part of the bar that lies before today.',
  },
  {
    stem: 'A foreman, a banker and a village council are to follow the progress of a new market hall. They have no training in planning. Which picture suits the monthly meeting best?',
    correct: 'A Gantt chart with the finished part of each bar filled in',
    wrong: [
      err('A network with event times, floats and a critical path', 'Chose a tool for planners.', 'It is of use to the planners. Others need a lesson to read it.', true),
      err('A table with the variance of each activity', 'Chose figures on uncertainty.', 'It says nothing about how far the hall has come.'),
      err('A work breakdown structure with all 90 tasks', 'Chose a list without dates.', 'It shows what belongs to the work, but not when it is done.'),
    ],
    why: 'The great strength of a Gantt chart is that everybody can read it.',
  },
  {
    stem: 'A task of 40 hours is done by one person in five days. The work is to stay at 40 hours. When a second person is added, the software shows 2.5 days. The two would have to share one microscope. What should the planner think?',
    correct: 'The software divides the hours by the people. It does not know that the microscope is the bottleneck',
    wrong: [
      err('The software is right, since twice the people always need half the time', 'Took a rule of thumb for a law.', 'If they wait for the same microscope, the second person hardly helps.', true),
      err('The software is wrong, since a second person makes the task take twice as long', 'Turned the effect round.', 'More hands do not add hours of work here. They just may not save time.'),
      err('The software is wrong, since the work itself falls from 40 to 20 hours', 'Mixed up work and duration.', 'The hours of work stay at 40. Only the days are meant to get fewer.'),
    ],
    why: 'Work divided by people gives a duration on paper. Whether they can really work side by side has to be judged by someone who knows the job.',
  },
  {
    stem: 'A project was planned to end on 30 June. After each delay, the planner moved the bars and overwrote the old plan. The chart now shows an end on 15 September, and every bar is on time. What is wrong?',
    correct: 'No baseline was kept, so the chart hides a delay of eleven weeks',
    wrong: [
      err('Nothing, since the bars must be moved after each delay', 'Saw half of the rule.', 'The timeline should be updated. But the plan that was agreed on has to be kept beside it.', true),
      err('The bars should never have been moved, since a plan may not be changed', 'Forbade every update.', 'A chart with dates long past helps nobody.'),
      err('The chart should have been replaced by a network', 'Blamed the kind of chart.', 'A network that is overwritten hides the delay just as well.'),
    ],
    why: 'Keep the baseline and show the current plan next to it. Only then does a delay become visible.',
  },
  {
    stem: 'For the building of a school, the times are uncertain, many tasks depend on each other, and a day of delay is dear. The team has only a plain Gantt chart. What does it miss most?',
    correct: 'A network, which shows what depends on what and which tasks decide the end',
    wrong: [
      err('A second Gantt chart, which shows the same tasks in months instead of weeks', 'Changed the scale only.', 'A different scale does not show the links either.', true),
      err('A list of the lessons of the project, which shows what went wrong', 'Chose a paper from the closure.', 'The team needs help now, not at the end.'),
      err('Nothing, as a Gantt chart shows the dependence of tasks by the length of the bars', 'Misread the length of a bar.', 'The length shows how long a task takes.'),
    ],
    why: 'A plain bar chart shows neither links nor uncertainty clearly. For large projects it is used together with a network.',
  },
  {
    stem: 'The task “foundation” was typed in with 5 days and is linked to “walls”. The software shows the walls from Monday, although the crew does not work on that day. What was most likely forgotten?',
    correct: 'The calendar of the crew, which tells the software on which days they work',
    wrong: [
      err('The baseline of the project, which tells the software what was agreed', 'Chose the plan for comparison.', 'A baseline does not move any task.', true),
      err('The rate per hour of the crew, which tells the software what the days cost', 'Chose a figure for costs.', 'The rate changes the cost and not the dates.'),
      err('The outline of the tasks, which tells the software to which phase the walls belong', 'Chose the order of the list.', 'A phase adds up its subtasks. It does not know the free days.'),
    ],
    why: 'Dates follow from times, links and calendars. Each resource can have a calendar of its own.',
  },
  {
    stem: 'In project software, “install the oven” is linked to “deliver the oven” from finish to start. The delivery is moved back by a week, but the installation keeps its old date. The task is marked as manually scheduled. What explains this?',
    correct: 'With manual scheduling, a date that was typed in stays, whatever the link says',
    wrong: [
      err('The link must be missing, as a linked task always moves by itself', 'Overlooked the mode of scheduling.', 'The link is there. It moves only tasks that are scheduled automatically.', true),
      err('The software moves tasks only when they are critical', 'Mixed up critical and automatic.', 'Tasks with automatic scheduling move, critical or not.'),
      err('Finish to start ties the two starts, so the delay does not count', 'Mixed up two kinds of link.', 'Finish to start ties the start of the second task to the end of the first.'),
    ],
    why: 'Links and calendars set the dates only of tasks with automatic scheduling. For the others, the planner must look after the dates.',
  },
  {
    stem: 'At the end of week 5, the bars of all tasks in a chart are filled exactly up to the line of today. The manager says: “So we have spent just what we planned.” Is that right?',
    correct: 'No, the bars show that the work is on time. What it has cost, they do not show',
    wrong: [
      err('Yes, since work that is on time has also cost what was planned', 'Took progress for cost.', 'The team may have worked nights to be on time, and nights are dear.', true),
      err('No, since bars that end at today mean that the project is late', 'Misread the line of today.', 'Work up to today was due, and it is done.'),
      err('No, since a chart can show only the plan and never the progress', 'Limited the chart too much.', 'The filled part of each bar is the progress.'),
    ],
    why: 'The scale of a Gantt chart is time. Costs have to be followed separately.',
  },
  {
    stem: 'A plan has a bar for “paint the shop”, five days long. The planner learns that painting may take four days or nine, depending on the damp. What does the bar tell the reader about this?',
    correct: 'Nothing, as a bar has one length and does not show how uncertain it is',
    wrong: [
      err('It shows the average, as planners always draw the average', 'Read something into the bar.', 'The chart does not say how the five days were found.', true),
      err('It shows the longest time, as a bar always includes a reserve', 'Took the bar for a safe estimate.', 'Nine days are possible, and the bar has five.'),
      err('It shows that the painting is not critical, as its time may change', 'Mixed up uncertain and not critical.', 'A critical task may be uncertain as well.'),
    ],
    why: 'Uncertain times need more than one estimate for each task. A plain bar has room for one only.',
  },
];
