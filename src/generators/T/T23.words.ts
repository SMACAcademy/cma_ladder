/** T23 word templates: projects and operations, constraints, phases of the life cycle, documents, quality, charts and software. */
import type { Template } from '../api';
import { twoMarks } from '../C/C10.shared';
import { classifyTemplate, fact, factTemplate, item, matchTemplate, pickTemplate, sceneTemplate, statementsTemplate, tfTemplate, type Fact } from '../C/costing.shared';
import { CHART_SCENES, MANAGER_SCENES } from './T23.scenes';

type Work = 'project' | 'routine';
const whichIsAProject = pickTemplate<Work>({
  id: 'T23.which-is-a-project',
  conceptId: 'c1',
  difficulty: 'easy',
  cats: {
    project: { label: 'Project', means: 'A project is done once and has an end.', chosen: 'Chose work that is done once and then ends.' },
    routine: { label: 'Routine work', means: 'Routine work goes on and on.', chosen: 'Chose work that comes back again and again.' },
  },
  asks: { project: 'Which of these is a project?', routine: 'Which of these is routine work (operations), and not a project?' },
  hints: ['Will the work be over one day because its aim is reached?'],
  items: [
    item('Building a second kitchen for a hospital', 'project', 'routine', 'It ends when the kitchen is handed over.'),
    item('Moving a firm to new accounting software', 'project', 'routine', 'It ends when the new software is in use.'),
    item('Organising the 50th birthday of a college', 'project', 'routine', 'The day comes once, and then the work is over.'),
    item('Bringing a new solar lamp to the market', 'project', 'routine', 'It ends with the launch. Making the lamps afterwards is routine.'),
    item('Digging a well for a village school', 'project', 'routine', 'It ends when the well gives water.'),
    item('Filming a documentary on river dolphins', 'project', 'routine', 'One film is made, and then the team breaks up.'),
    item('Merging two warehouses into one', 'project', 'routine', 'It ends when the second one is empty.'),
    item('Restoring the paintings of an old temple', 'project', 'routine', 'It ends when the last painting is done.'),
    item('Testing a new vaccine for poultry', 'project', 'routine', 'It ends with the result of the test.'),
    item('Laying a cable to an island', 'project', 'routine', 'It ends when the island has power.'),
    item('Cooking 600 lunches a day in a hospital', 'routine', 'project', 'The same work comes back each day.'),
    item('Entering the bills of suppliers each week', 'routine', 'project', 'There will be new bills next week.'),
    item('Bottling milk in two shifts', 'routine', 'project', 'The same product is made over and over.'),
    item('Answering the calls of customers', 'routine', 'project', 'The calls do not come to an end.'),
    item('Paying salaries at the end of the month', 'routine', 'project', 'It is repeated each month in the same way.'),
    item('Cleaning the platforms of a station', 'routine', 'project', 'They have to be cleaned again tomorrow.'),
    item('Sorting letters in a post office', 'routine', 'project', 'The next sack of letters is on its way.'),
    item('Running a bus line between two towns', 'routine', 'project', 'The bus goes every day, with no end planned.'),
    item('Checking the pressure of a boiler every hour', 'routine', 'project', 'The check is repeated for as long as the boiler runs.'),
    item('Watering the plants of a nursery', 'routine', 'project', 'The plants need water day after day.'),
  ],
});

type Limit = 'time' | 'cost' | 'scope' | 'quality';
const whichConstraint = classifyTemplate<Limit>({
  id: 'T23.which-constraint',
  conceptId: 'c2',
  difficulty: 'easy',
  cats: {
    time: { label: 'Time', means: 'Time is about the date by which the project must be finished.' },
    cost: { label: 'Cost', means: 'Cost is about the budget of the project.' },
    scope: { label: 'Scope', means: 'Scope is about what is to be delivered, and what is not.' },
    quality: { label: 'Quality', means: 'Quality is about how good the result has to be.' },
  },
  ask: 'Which constraint of the project does this concern most directly?',
  hints: ['Is it about when, for how much, what, or how good?'],
  items: [
    item('“The hall must be ready before the wedding season starts.”', 'time', 'quality', 'It sets a date.'),
    item('“The client now wants a car park as well.”', 'scope', 'cost', 'Something is added to what has to be delivered. More money may follow, but that is the result.'),
    item('“The bank will not lend us more than ₹ 40 lakh for this.”', 'cost', 'scope', 'It limits the money for the project.'),
    item('“The water must have fewer than 5 parts of iron in a million.”', 'quality', 'scope', 'It is a standard that the result must meet.'),
    item('“Furniture is not part of our job. The school buys it.”', 'scope', 'cost', 'It draws the line between what is delivered and what is not.'),
    item('“The permit runs out on 31 March, and we must be done by then.”', 'time', 'scope', 'It sets the last possible day.'),
    item('“Of 1,000 test calls, 995 must get through.”', 'quality', 'scope', 'It states how good the result has to be.'),
    item('“Each week of the crane eats up another ₹ 90,000 of the budget.”', 'cost', 'time', 'What is running short is the money.'),
    item('“The app will handle orders, but not payments.”', 'scope', 'quality', 'It says what the app will do and what it will leave out.'),
    item('“The paint must last ten years in sea air.”', 'quality', 'time', 'The ten years describe how good the paint is, not how long the project takes.'),
    item('“The exhibition opens on 2 October, with or without us.”', 'time', 'scope', 'The date is fixed.'),
    item('“The sponsor gives ₹ 6,00,000 and not a rupee more.”', 'cost', 'time', 'It is a ceiling for spending.'),
    item('“We were hired for two bridges, not for the road between them.”', 'scope', 'cost', 'It is about what has to be delivered.'),
    item('“No tile may be more than 1 mm out of line.”', 'quality', 'scope', 'It is a standard for the finished work.'),
  ],
});

type Phase = 'start' | 'plan' | 'do' | 'watch' | 'close';
const whichPhase = classifyTemplate<Phase>({
  id: 'T23.which-phase',
  conceptId: 'c3',
  difficulty: 'easy',
  cats: {
    start: { label: 'Initiation', means: 'In the initiation it is decided whether the project makes sense at all.' },
    plan: { label: 'Planning', means: 'Planning settles how, when, by whom and for how much the work will be done.' },
    do: { label: 'Execution', means: 'In the execution the things that were promised are made.' },
    watch: { label: 'Monitoring and control', means: 'Monitoring and control compares progress with the plan and corrects it.' },
    close: { label: 'Closure', means: 'In the closure the result is handed over and the project is wound up.' },
  },
  ask: 'To which phase of the project does this work belong?',
  hints: ['Has the project been approved? Is there a plan? Is the work done?'],
  items: [
    item('The directors look at a first study and ask whether a cable car could ever pay.', 'start', 'plan', 'The project has not yet been approved. Its business value is being judged.'),
    item('The sponsor signs a document that names the goals, the budget and the project manager.', 'start', 'plan', 'This is the project charter. With it the project begins officially.'),
    item('A list is drawn up of all the people who will gain or lose by the new road.', 'start', 'watch', 'The stakeholders are named at the very beginning, for the charter.'),
    item('The team breaks the building of a hostel down into 60 packages of work.', 'plan', 'do', 'This is the work breakdown structure. Nothing has been built yet.'),
    item('The team thinks of what could go wrong, and what to do then.', 'plan', 'watch', 'A plan for risks is made before the work begins.'),
    item('It is settled who gets which report, and how often.', 'plan', 'watch', 'This is the communication plan.'),
    item('Each task gets a date and a person who will do it.', 'plan', 'do', 'The timeline and the team are part of the plan.'),
    item('Masons lay the walls, and electricians pull the cables.', 'do', 'plan', 'Here the result is made. Most of the money is spent now.'),
    item('Programmers write the booking pages of the new website.', 'do', 'plan', 'The thing that was promised is being built.'),
    item('Trainers teach 200 nurses to use the new system, as the plan says.', 'do', 'close', 'The training is part of what the project has to deliver.'),
    item('In the weekly meeting, the work done is compared with the timeline.', 'watch', 'do', 'Progress is measured against the plan.'),
    item('Two painters are moved to the west wing, because it is a week behind.', 'watch', 'do', 'A gap was found, and the manager corrects it.'),
    item('The timeline is updated after a delivery has come late.', 'watch', 'plan', 'The first plan exists already. It is being adjusted to what has happened.'),
    item('The client signs that all rooms have been taken over.', 'close', 'watch', 'The result is handed over.'),
    item('The team writes down what it would do in a different way next time.', 'close', 'watch', 'Lessons are collected when the work is over.'),
    item('All drawings and contracts are put into one archive, and the team breaks up.', 'close', 'do', 'The project is being wound up.'),
  ],
});

type Doc = 'charter' | 'sow' | 'wbs' | 'risk' | 'change' | 'talk' | 'baseline';
const whichDocument = classifyTemplate<Doc>({
  id: 'T23.which-document',
  conceptId: 'c4',
  difficulty: 'medium',
  cats: {
    charter: { label: 'Project charter', means: 'The charter starts the project: goals, scope, stakeholders, main risks and budget in outline.' },
    sow: { label: 'Statement of work', means: 'The statement of work describes in detail what will be delivered.' },
    wbs: { label: 'Work breakdown structure', means: 'The work breakdown structure splits the whole work into smaller and smaller parts.' },
    risk: { label: 'Risk plan', means: 'The risk plan names what could go wrong and how to lessen it.' },
    change: { label: 'Change management plan', means: 'The change management plan settles how wishes for changes are handled.' },
    talk: { label: 'Communication plan', means: 'The communication plan settles who is told what, when and how.' },
    baseline: { label: 'Baseline', means: 'The baseline is the agreed plan with which progress is compared.' },
  },
  ask: 'Which document of the project answers this?',
  hints: ['Each document has one main question. What is asked here?'],
  items: [
    item('“Who allowed this project, and what is it meant to achieve?”', 'charter', 'sow', 'The charter gives the project its official start and its aims.'),
    item('“How large is the budget in outline, and who are the stakeholders?”', 'charter', 'talk', 'Both are listed in the charter, before detailed planning begins.'),
    item('“What was the business reason for doing this at all?”', 'charter', 'sow', 'The charter ties the project to the aims of the firm.'),
    item('“How many copies of the manual do we have to deliver, and in which languages?”', 'sow', 'wbs', 'Details of what is delivered are in the statement of work.'),
    item('“Which rooms does the contract cover, and to what standard are they to be finished?”', 'sow', 'charter', 'The statement of work spells out the deliverables.'),
    item('“Into which smaller tasks does ‘build the kitchen’ fall?”', 'wbs', 'sow', 'The work breakdown structure goes from the whole to the parts.'),
    item('“Has any piece of work been forgotten?”', 'wbs', 'baseline', 'As the breakdown shows the whole work in parts, a gap is easy to see there.'),
    item('“What do we do if the only supplier of the lift fails?”', 'risk', 'change', 'It is a danger thought of in advance.'),
    item('“How likely is a flood in July, and how can we lessen the harm?”', 'risk', 'baseline', 'The risk plan lists dangers and answers to them.'),
    item('“The client wants a larger terrace. Who decides, and on which form?”', 'change', 'sow', 'The way from a wish to a decision is laid down in the change management plan.'),
    item('“Who has to agree before the design is altered?”', 'change', 'talk', 'The plan for changes names the people who approve them.'),
    item('“Does the mayor get a report each week or each month?”', 'talk', 'change', 'The communication plan fixes who is told what, and how often.'),
    item('“How will the neighbours hear about the night work?”', 'talk', 'risk', 'Neighbours are stakeholders, and the way to tell them is planned.'),
    item('“Are we ahead of what was agreed at the start, or behind it?”', 'baseline', 'wbs', 'Progress is measured against the baseline.'),
    item('“What date did we first agree on for the roof?”', 'baseline', 'charter', 'The baseline keeps the agreed dates, even when the current timeline moves.'),
  ],
});

type Quality = 'define' | 'assure' | 'control' | 'improve';
const whichQuality = classifyTemplate<Quality>({
  id: 'T23.which-quality-process',
  conceptId: 'c5',
  difficulty: 'medium',
  cats: {
    define: { label: 'Quality definition', means: 'Quality definition settles in advance what “good” means, so that faults are prevented.' },
    assure: { label: 'Quality assurance', means: 'Quality assurance gives proof that the way of working is fit to bring the quality that was promised.' },
    control: { label: 'Quality control', means: 'Quality control compares actual results with the goals and reacts to a shortfall.' },
    improve: { label: 'Quality improvement', means: 'Quality improvement changes the way of working, so that a gap does not come back.' },
  },
  ask: 'Which process of project quality management is this?',
  hints: ['Is a standard being set, a way of working confirmed, a result measured, or a way of working changed?'],
  items: [
    item('Before the first wall is built, the team and the client agree on how smooth the plaster must be.', 'define', 'assure', 'The standard is set before the work begins.'),
    item('Every member of the team learns what counts as a fault in the new software.', 'define', 'control', 'Everyone gets to know what is meant by quality. Nothing is measured yet.'),
    item('The team lists the wishes of the patients and turns them into standards for the new ward.', 'define', 'improve', 'Needs become standards.'),
    item('An outside expert goes through the methods of the welders and confirms to the client that they are sound.', 'assure', 'control', 'The methods are confirmed, not the single weld.'),
    item('The donor receives evidence that the training follows tested procedures.', 'assure', 'define', 'Evidence on the way of working gives the donor confidence.'),
    item('It is checked that all testers follow the written procedure and that their tools are in order.', 'assure', 'control', 'The process is looked at, and not its result.'),
    item('Forty cubes of concrete are crushed, and their strength is compared with the goal.', 'control', 'assure', 'Actual results are compared with the goal.'),
    item('Two of 60 rooms are too damp. They are dried again before the painters come.', 'control', 'improve', 'A shortfall in the result is found and put right.'),
    item('Each page of the new website is opened on five telephones, and faults are noted.', 'control', 'assure', 'The result itself is tested.'),
    item('Damp rooms came up on three floors. The team now lets the plaster dry for two weeks instead of one.', 'improve', 'control', 'The process is changed, so that the fault does not come back.'),
    item('The team asks why so many drawings contain mistakes, and changes the steps in which they are made.', 'improve', 'define', 'A weakness in the system is looked for and removed.'),
    item('After many wrong deliveries, the way of ordering is designed anew.', 'improve', 'assure', 'A process of the project is redesigned to close a gap.'),
  ],
});

type Link = 'fs' | 'ss' | 'ff' | 'sf';
const whichLink = classifyTemplate<Link>({
  id: 'T23.which-link',
  conceptId: 'c7',
  difficulty: 'medium',
  cats: {
    fs: { label: 'Finish to start (FS)', means: 'With FS, the second task starts when the first is finished.' },
    ss: { label: 'Start to start (SS)', means: 'With SS, the start of the second task follows the start of the first.' },
    ff: { label: 'Finish to finish (FF)', means: 'With FF, the end of the second task follows the end of the first.' },
    sf: { label: 'Start to finish (SF)', means: 'With SF, the second task can end only when the first has started.' },
  },
  ask: 'Which type of link leads from the first task to the second one?',
  conventions: ['The first word of a link names the point of the first task, the second word that of the second task.'],
  hints: ['Which point of the first task counts, its start or its end? And which point of the second?'],
  items: [
    item('First task: pour the floor. Second task: put up the shelves. The shelves go up once the floor is finished.', 'fs', 'ss', 'The end of the first sets the start of the second.'),
    item('First task: get the permit. Second task: dig the trench. No digging before the permit is there.', 'fs', 'ff', 'The start of the digging waits for the end of the first task.'),
    item('First task: write the script. Second task: shoot the film. Shooting starts when the script is complete.', 'fs', 'ss', 'The end of the first sets the start of the second.'),
    item('First task: dig a long trench. Second task: lay the pipe in it. The laying starts two days after the digging has started.', 'ss', 'fs', 'What counts is the start of both tasks. They then run side by side.'),
    item('First task: hold a course. Second task: film the course. The camera starts together with the course.', 'ss', 'ff', 'Start is tied to start.'),
    item('First task: pick the mangoes. Second task: pack them. Packing starts one day after picking has begun.', 'ss', 'fs', 'The packers do not wait for the last mango. Only the starts are tied.'),
    item('First task: write the chapters. Second task: check them. Checking cannot end before the last chapter is written.', 'ff', 'fs', 'The end of the checking is tied to the end of the writing.'),
    item('First task: build the rooms. Second task: put in the cables. The cables must be finished two days after the rooms are finished.', 'ff', 'ss', 'End is tied to end.'),
    item('First task: test the machine. Second task: write the test report. The report can be closed only when the tests are over.', 'ff', 'fs', 'The report may start early, but its end waits for the end of the tests.'),
    item('First task: run the new telephone system. Second task: run the old one. The old one can stop only when the new one has started.', 'sf', 'fs', 'The start of the first sets the end of the second.'),
    item('First task: the day guard comes on duty. Second task: the night guard keeps watch. The night watch ends only when the day guard has started.', 'sf', 'fs', 'The start of the first sets the end of the second.'),
    item('First task: open the new bridge. Second task: run the ferry. The ferry goes on until the bridge opens.', 'sf', 'fs', 'The start of the bridge ends the work of the ferry.'),
  ],
});

// ---------------------------------------------------------------- facts

const PROJECT_FACTS: Fact[] = [
  fact('A project has a beginning and an end.', 'A project goes on without an end, like the daily work of a factory.', 'Work that goes on and on is called operations.'),
  fact('A project brings about something that was not there before in this form.', 'A project makes the same product again and again.', 'Its product or service is unique in some way.'),
  fact('If the scope grows, time or cost will usually have to grow too, or quality will suffer.', 'The scope can grow freely without any effect on time, cost or quality.', 'The constraints hang together. More work needs more time, more money or a lower standard.'),
  fact('Projects and routine work often call for different ways of managing.', 'Projects are managed in the same way as routine work.', 'Routine work can be refined over years. In a project, much is done for the first time.'),
  fact('The scope of a project says what will be delivered, and what will not.', 'The scope of a project says how long it will take.', 'How long it takes is the constraint of time.'),
  fact('A project uses people, materials, money and other resources that are limited.', 'A project needs no resources of its own, as it is done beside the daily work.', 'Sharing resources with the daily work is one of the hard tasks of a project manager.'),
  fact('A project can be finished in time and within budget and still fail on quality.', 'A project that is finished in time and within budget has met all its constraints.', 'Scope and quality count as well.'),
  fact('The team of a project may come from several departments.', 'The team of a project has to come from one department.', 'Engineers, buyers, accountants and sellers may all be needed for a time.'),
  fact('Setting up a new canteen is a project, and running it is not.', 'Running a canteen is a project, and setting it up is not.', 'Setting it up ends one day. Cooking comes back every day.'),
];

const PHASE_FACTS: Fact[] = [
  fact('The feasibility of a project is judged in its initiation phase.', 'The feasibility of a project is judged in its closure phase.', 'It must be known before much money is spent.'),
  fact('Monitoring and control goes on side by side with the execution.', 'Monitoring and control begins when the execution is over.', 'A delay can be corrected only while the work is going on.'),
  fact('Most of the money and the working time is normally spent in the execution phase.', 'Most of the money and the working time is normally spent in the initiation phase.', 'In the execution the things that were promised are made.'),
  fact('In the closure phase the result is handed over to the client or to the people who will run it.', 'In the closure phase the client is asked for the first time what is wanted.', 'The closure passes the result on to those who will use it. Their wishes had to be known much earlier.'),
  fact('Lessons are written down at the end, so that the next project can do better.', 'Lessons are left out at the end, as each project is unique.', 'Tasks differ, but many mistakes come back.'),
  fact('The project charter is approved before the detailed plan is made.', 'The project charter is written when the project is over.', 'The charter allows the project to begin.'),
  fact('Team members and other resources are assigned to tasks in the planning phase.', 'Team members and other resources are assigned to tasks in the closure phase.', 'In the closure, the team breaks up.'),
  fact('The plan may be changed during the execution, if events call for it.', 'The plan may not be changed once the execution has begun.', 'Changes are allowed, but in an orderly way and with approval.'),
  fact('Status meetings and reports are tools of monitoring and control.', 'Status meetings and reports are tools of the initiation.', 'They show how far the work has come, compared with the plan.'),
];

const DOCUMENT_FACTS: Fact[] = [
  fact('A work breakdown structure splits the whole work of a project into smaller parts.', 'A work breakdown structure lists the machines that have broken down.', 'Small parts can be timed, costed and given to someone.'),
  fact('The project charter names the stakeholders and the main risks.', 'The project charter gives the hours of each worker for each day.', 'The charter is an outline. Details come with the plan.'),
  fact('The statement of work describes the deliverables in detail.', 'The statement of work reports how many hours were worked last week.', 'It is written in advance, so that both sides know what is to be delivered.'),
  fact('The baseline is the agreed plan with which progress is compared.', 'The baseline is the lowest price that a supplier has offered.', 'Without an agreed plan, nobody can say what “late” means.'),
  fact('A risk plan is made before the risks come true.', 'A risk plan is made after a loss has happened.', 'Its aim is to lessen the chance or the harm of what may go wrong.'),
  fact('A change management plan settles who may approve a change, and how.', 'A change management plan forbids all changes.', 'Changes will be asked for. The plan keeps them in order.'),
];
const QUALITY_FACTS: Fact[] = [
  fact('Quality control compares the results reached with the goals.', 'Quality control sets the goals for quality.', 'The goals are set earlier, in the quality definition.'),
  fact('Quality assurance looks at the way of working, and gives evidence that it is sound.', 'Quality assurance measures each finished piece and repairs the bad ones.', 'Measuring results is quality control.'),
  fact('Quality improvement changes the way of working to close a gap.', 'Quality improvement lowers the standard until there is no gap.', 'The aim is to reach the standard, not to move it.'),
  fact('It is better to prevent a fault than to find it at the end.', 'It is better to find a fault at the end than to prevent it.', 'A fault built in early is dear to put right later.'),
  fact('Quality in a project means that the needs and expectations of the stakeholders are met.', 'Quality in a project means that the most expensive material is used.', 'A simple shed can be of good quality, if it does what it is meant to do.'),
];

const GANTT_FACTS: Fact[] = [
  fact('In a Gantt chart, time runs from left to right.', 'In a Gantt chart, time runs from top to bottom.', 'The activities are listed from top to bottom.'),
  fact('The length of a bar in a Gantt chart shows how long the activity takes.', 'The length of a bar in a Gantt chart shows how much the activity costs.', 'The scale of the chart is time.'),
  fact('Two bars that lie above each other in the same weeks stand for work done side by side.', 'Two bars that lie above each other in the same weeks show a mistake in the plan.', 'Many activities of a project can go on at the same time.'),
  fact('A Gantt chart is easy to read, even for people who know nothing of planning methods.', 'A Gantt chart can be read only by people who have learnt network analysis.', 'Bars on a calendar explain themselves.'),
  fact('A plain Gantt chart does not show clearly which activity has to wait for which.', 'A plain Gantt chart shows at a glance which activity has to wait for which.', 'Bars that follow each other may depend on each other, or not. A network shows it.'),
  fact('A Gantt chart has to be updated when jobs or times change.', 'A Gantt chart on paper updates itself when jobs or times change.', 'The chart is static. It shows what was known when it was drawn.'),
  fact('A Gantt chart does not show how uncertain the times of the activities are.', 'A Gantt chart shows how uncertain the times of the activities are.', 'Each bar has one length only.'),
  fact('A load chart shows the work given to each machine, workshop or person over time.', 'A load chart shows the weight of the goods on a lorry.', 'It helps to see who has too much to do and who has too little.'),
  fact('A work schedule lists tasks or orders at the left, and a load chart lists work centres.', 'A work schedule lists work centres at the left, and a load chart lists tasks or orders.', 'The load chart is about who is busy when.'),
  fact('Progress can be shown in a Gantt chart by filling a part of the bar.', 'Progress cannot be shown in a Gantt chart.', 'The filled part is compared with the date of today.'),
];

const SOFTWARE_FACTS: Fact[] = [
  fact('Project software works out dates from times, links and calendars, but the user has to say which tasks are needed.', 'Project software finds out by itself which tasks are needed.', 'What has to be done, and why, is for the people to decide.'),
  fact('When a linked task runs late, the software can move the tasks that follow it.', 'When a linked task runs late, the tasks that follow it have to be typed in again.', 'That is the main use of links, if tasks are scheduled automatically.'),
  fact('If you indent a task, it turns into a subtask of the line above.', 'If you indent a task, it is deleted from the plan.', 'The line above becomes a summary task and adds up its subtasks.'),
  fact('The cost of a person on a task is the work in hours times the rate per hour.', 'The cost of a person on a task is the length of the project times the rate per hour.', 'Only the hours of work on this task count.'),
  fact('The costs of the subtasks are added up in their summary task.', 'The cost of a summary task is that of its dearest subtask.', 'Costs roll up from the tasks to the phases, and from there to the project.'),
  fact('Each resource may have its own calendar of working days.', 'All resources must have the same calendar of working days.', 'A guard may work on Sunday while the office is closed.'),
  fact('With manual scheduling, the user sets the dates of a task.', 'With manual scheduling, the software moves the dates of a task by itself.', 'Moving dates by links and calendars is automatic scheduling.'),
  fact('To let links move the dates, tasks must be scheduled automatically.', 'Links move the dates of all tasks, whichever way they are scheduled.', 'A date typed in for a manually scheduled task stays where it is.'),
  fact('A schedule is one part of a project plan.', 'A schedule and a project plan are the same thing.', 'The plan also covers scope, cost, quality, risk and people. The schedule is about dates.'),
  fact('Software can mark the critical tasks in the bar chart.', 'Software cannot find the critical tasks of a plan.', 'It works through the links just as one does by hand.'),
  fact('Tracking needs reports of the progress that was really made.', 'Tracking works without any reports, as the software knows how far the work has come.', 'The software compares only what someone has typed in.'),
];

export const wordTemplates: Template[] = [
  ...([
    whichIsAProject,
    whichConstraint,
    whichPhase,
    matchTemplate({
      id: 'T23.documents-and-contents',
      conceptId: 'c4',
      difficulty: 'easy',
      intro: 'Match each term of project planning with its meaning.',
      heads: ['Term', 'Meaning'],
      pairs: [
        ['Project charter', 'The document that allows the project to begin'],
        ['Statement of work', 'A detailed description of what is to be delivered'],
        ['Work breakdown structure', 'The whole work, split into smaller and smaller parts'],
        ['Baseline', 'The agreed plan with which progress is compared'],
        ['Risk plan', 'What could go wrong, and what to do about it'],
        ['Communication plan', 'Who is told what, when and how'],
        ['Change management plan', 'How wishes for something different are decided on'],
        ['Milestone', 'An important point in time that has no length'],
        ['Deliverable', 'A result that the project has to hand over'],
        ['Stakeholder', 'A person or group that the project affects'],
        ['Sponsor', 'The one who orders and pays for the project'],
      ],
      hints: ['Start with the term you are surest of. It rules out some options.'],
    }),
    factTemplate({ id: 'T23.true-gantt-charts', conceptId: 'c6', difficulty: 'easy', about: 'Gantt charts', facts: GANTT_FACTS, hints: ['Picture bars on a calendar.'] }),
    factTemplate({ id: 'T23.true-projects', conceptId: 'c1', difficulty: 'easy', about: 'projects', facts: PROJECT_FACTS, hints: ['Think of building a house and of baking bread every day.'] }),
    whichDocument,
    whichQuality,
    whichLink,
    factTemplate({ id: 'T23.true-documents-and-quality', conceptId: 'c5', difficulty: 'medium', about: 'the documents and the quality of a project', facts: [...DOCUMENT_FACTS, ...QUALITY_FACTS], hints: ['Ask of each document which question it answers.'] }),
    factTemplate({ id: 'T23.true-project-software', conceptId: 'c7', difficulty: 'medium', about: 'project software such as MS Project', facts: SOFTWARE_FACTS, hints: ['What can be worked out from times, links and rates, and what cannot?'] }),
    statementsTemplate({ id: 'T23.three-statements', conceptId: 'c3', difficulty: 'complex', about: 'projects and their planning', facts: [...PHASE_FACTS, ...DOCUMENT_FACTS, ...QUALITY_FACTS, ...GANTT_FACTS, ...SOFTWARE_FACTS], hints: ['Judge each statement by itself, and only then look at the options.'] }),
    sceneTemplate({ id: 'T23.manager-decides', conceptId: 'c2', difficulty: 'complex', scenes: MANAGER_SCENES, hints: ['Which constraint, phase or document is at stake?'] }),
    sceneTemplate({ id: 'T23.what-the-chart-tells', conceptId: 'c6', difficulty: 'complex', scenes: CHART_SCENES, hints: ['What does the chart or the software know, and what does it not know?'] }),
  ] as Template[]).map(twoMarks as (t: Template) => Template),
  tfTemplate({ id: 'T23.tf-phases', conceptId: 'c3', difficulty: 'medium', facts: PHASE_FACTS, hints: ['Go through the phases from the first idea to the archive.'] }) as unknown as Template,
];
