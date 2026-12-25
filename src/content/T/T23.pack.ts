/**
 * T23 Project planning: the topic pack. What a project is and what limits it, the five phases of its life, the
 * documents of the plan, quality, the Gantt chart, and what project software such as MS Project can and cannot do.
 */
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';
import { ganttPicture } from './T24.drawing';

const T = 'T23';

const concepts: Concept[] = [
  { id: 'c1', title: 'What a project is', oneLiner: 'Work that is done once, for one aim, with a beginning and an end.', links: ['c2', 'c3'] },
  { id: 'c2', title: 'Time, cost, scope and quality', oneLiner: 'Four limits that hang together: move one, and another has to give.', links: ['c1', 'c5'] },
  { id: 'c3', title: 'The life of a project', oneLiner: 'Initiation, planning, execution, monitoring and control, closure.', links: ['c1', 'c4'] },
  { id: 'c4', title: 'The documents of a project', oneLiner: 'Charter, statement of work, breakdown, baseline, and plans for risk, change and communication.', links: ['c3', 'c6'] },
  { id: 'c5', title: 'Project quality', oneLiner: 'Define it, assure it, control it, improve it.', links: ['c2', 'c3'] },
  { id: 'c6', title: 'Gantt charts', oneLiner: 'Bars on a calendar: easy to read, but silent on what depends on what.', links: ['c4', 'c7'] },
  { id: 'c7', title: 'Project software', oneLiner: 'It works out dates and costs from the tasks, links, calendars and rates that you type in.', links: ['c6', 'c4'] },
];

// ---------------------------------------------------------------- the worked example: a library on wheels

/** Weeks counted from 0; `done` weeks of work are finished at the end of week 4. */
export const VAN = [
  { id: 'A', name: 'Buy the van', start: 0, end: 3, done: 3 },
  { id: 'B', name: 'Choose books', start: 1, end: 5, done: 2 },
  { id: 'C', name: 'Fit shelves', start: 3, end: 5, done: 1 },
  { id: 'D', name: 'Train driver', start: 3, end: 4, done: 1 },
  { id: 'E', name: 'Print posters', start: 4, end: 6, done: 0 },
  { id: 'F', name: 'First tour', start: 6, end: 7, done: 0 },
];
export const TODAY = 4;
const weeksOf = (x: { start: number; end: number }) => (x.end - x.start === 1 ? `Week ${x.end}` : `Weeks ${x.start + 1} to ${x.end}`);

const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c3',
    difficulty: 'medium',
    text: 'The library on wheels is half built. In the Monday meeting, the manager sees that the choice of books is a week behind, and asks a teacher to help. To which phase does this belong?',
    hints: ['Is something being made, or is progress compared with the plan?'],
    working: 'Progress is compared with the plan, and a gap is corrected.',
    explanation: 'Monitoring and control. It goes on all the time while the work is being done, and not after it.',
    choices: [
      ['Execution', 'Took the time for the task.', 'Choosing the books is execution. Finding the delay and acting on it is control.', 'key'],
      'Monitoring and control',
      ['Planning', 'Took each change of plan for the planning phase.', 'The plan exists. It is being corrected because of what has happened.'],
      ['Closure', 'Chose the end of the project.', 'The van has not even been on tour.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'medium',
    text: 'Look at the chart of the library on wheels again. At the end of week 4, nothing has been done on the posters (E). Is this activity behind?',
    hints: ['In which week does its bar begin?'],
    working: 'The bar of E covers weeks 5 and 6. By the end of week 4, none of it was due.',
    explanation: 'No. Its bar begins after today. Only work that lies to the left of the line of today can be late.',
    choices: [
      ['Yes, by two weeks, as none of the work is done', 'Took all open work for late work.', 'The two weeks lie in the future.', 'key'],
      ['Yes, by four weeks, as four weeks have passed', 'Counted from the start of the project.', 'The activity was not planned for those weeks.'],
      ['Nobody can say, as the chart shows no progress', 'Overlooked the filled parts.', 'The filled part of a bar shows the work done. Here there is none.'],
      'No, its work is planned for weeks 5 and 6',
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**Baking bread, or opening a bakery**',
      'Baking bread is work that comes back every day. That is **operations**. Opening the bakery is done once, and then it is over. That is a **project**: work with a beginning, an end and one aim, which brings about something new.',
      '',
      'Every project lives within four limits, its **constraints**.',
      '- **Time:** when must it be finished?',
      '- **Cost:** how much money is there?',
      '- **Scope:** what will be delivered, and what will not?',
      '- **Quality:** how good must it be?',
      '',
      'They hang together. Whoever asks for more scope with the same money and the same date will pay with quality. An honest manager says so before the work begins.',
    ].join('\n'),
  },
  {
    type: 'steps',
    title: 'The life of a project in five phases',
    steps: [
      { title: 'Initiation: shall we do it?', md: 'Is the project feasible, and is it worth its money? If so, the **project charter** is signed. It names goals, scope, stakeholders, main risks and the budget in outline, and it allows the project to begin.' },
      { title: 'Planning: how shall we do it?', md: 'The **statement of work** describes in detail what will be delivered. The **work breakdown structure** splits it into small parts. Each part gets a time, a cost and a person. Then come the plans for **risks**, **changes** and **communication**. The agreed plan is the **baseline**.' },
      { title: 'Execution: we do it', md: 'The team makes what was promised. Most of the money and time is normally spent here.' },
      { title: 'Monitoring and control: are we on course?', md: 'This runs **side by side with the execution**. Progress is compared with the baseline. Reports are given, gaps are corrected, and the timeline is updated.' },
      { title: 'Closure: what is left behind?', md: 'The result is handed over, documents are filed, accounts are closed and lessons are written down for the next project.' },
      {
        title: 'And through all of them: quality',
        md: [
          'Take the shelves of a library van.',
          '- **Definition:** what does “good” mean? The shelves must hold 300 kg on a bad road.',
          '- **Assurance:** is our way of working sound? An expert confirms the method of the carpenter.',
          '- **Control:** does the result meet the goal? A test drive with 300 kg of sand shows it.',
          '- **Improvement:** how do we keep a fault from coming back? Screws came loose, so all vans now get locking nuts.',
        ].join('\n'),
      },
    ],
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'example',
    title: 'Worked example: a library on wheels',
    md: [
      'A town wants to bring books to its villages in a van. The team has split the work into six activities and given each its weeks. In the bar chart below, the table becomes a picture.',
      '',
      'It is the evening of the last day of week 4. For the choice of books (B), three weeks of work were due: weeks 2, 3 and 4. Two are done. So B is **one week behind**. All other activities are on time.',
    ].join('\n'),
    table: {
      caption: 'Plan, and progress at the end of week 4',
      head: ['Activity', 'Planned for', 'Weeks of work done', 'Due by now'],
      rows: VAN.map((x) => [`${x.id} ${x.name}`, weeksOf(x), String(x.done), String(Math.max(0, Math.min(x.end, TODAY) - x.start))]),
    },
  },
  {
    type: 'diagram',
    svg: ganttPicture(VAN.map((x) => ({ name: x.name, start: x.start, end: x.end, done: x.done })), 7, 1, 'Weeks from the start', TODAY),
    alt: 'A Gantt chart with six bars over seven weeks. Buy the van: weeks 1 to 3, fully filled. Choose books: weeks 2 to 5, two of four weeks filled. Fit shelves: weeks 4 and 5, one week filled. Train driver: week 4, filled. Print posters: weeks 5 and 6, empty. First tour: week 7, empty. A thick dashed line marks today, the end of week 4. The filled part of “Choose books” ends one week before this line.',
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'table',
    table: {
      caption: 'Gantt charts: strengths and limits',
      head: ['Strengths', 'Limits'],
      rows: [
        ['Everybody can read them, from the foreman to the board', 'A plain chart does not show clearly what depends on what'],
        ['Plan and progress stand in one picture', 'It does not show how uncertain a time is'],
        ['A chart by work centres (**load chart**) shows who has too much to do', 'It is static: each change has to be entered'],
        ['Quickly drawn, on paper or on a screen', 'With hundreds of activities it is hard to follow'],
      ],
    },
  },
  {
    type: 'why',
    md: [
      '**Why keep the old plan when it is out of date?**',
      'After each delay, the timeline has to be updated. But if you overwrite the old plan, every bar is on time again, and nobody sees that the project will end three months late.',
      'So the agreed plan is kept as the **baseline**, and the current timeline is shown beside it. The gap between the two is the news.',
    ].join('\n'),
  },
  {
    type: 'text',
    md: [
      '**Project software such as MS Project**',
      'You type in the tasks and their times. The software does the reckoning.',
      '- **Outline:** a task that is indented becomes a **subtask** of the one above. The upper one is a **summary task**.',
      '- **Links:** finish to start (FS) is the usual one. Start to start (SS), finish to finish (FF) and start to finish (SF) are possible too, with waiting days if needed. A link sets the earliest date. A task may still be later for other reasons.',
      '- **Scheduling:** in the automatic mode, dates follow from times, links and calendars. In the manual mode, you set them yourself, and they stay even if a link says otherwise. In MS Project, new tasks are manual unless you change the setting.',
      '- **Resources:** people and machines are assigned to tasks, each with a calendar and a rate.',
      '- **Cost:** work × rate. A carpenter with 60 hours at ₹ 300 and a helper with 40 hours at ₹ 150 cost ₹ 18,000 + ₹ 6,000 = ₹ 24,000. Costs roll up from subtask to summary task to project.',
      '- **Critical tasks** can be marked in the chart. These are normally the tasks that cannot be late without moving the end. Progress can be entered in per cent.',
      '',
      '**A schedule is not a plan.** The software does not know which tasks a library needs, why the town wants it, what could go wrong or how good the shelves must be. That is for you to answer.',
    ].join('\n'),
  },
];

// ---------------------------------------------------------------- cards

const card = cardMaker(T);

const cards = [
  card('c1', 'What makes work a project?', 'It is done once, has a beginning and an end, and brings about something new.', 'Opening a bakery.', 'Calling the daily baking a project.'),
  card('c1', 'Operations', 'Work that goes on and on to make the same product or service.', 'Bottling milk in two shifts.', 'Managing it like a one-time task.'),
  card('c2', 'Four constraints of a project', 'Time, cost, scope and quality.', 'Date, budget, list of deliverables, standard.', 'Forgetting quality when the date is near.'),
  card('c2', 'More scope, same date, same budget: what gives way?', 'Quality, unless someone agrees to more time or money.', 'A gym is added to the hostel for nothing.', 'Saying yes without telling the client the price.'),
  card('c3', 'Five phases of a project', 'Initiation, planning, execution, monitoring and control, closure.', 'Idea, plan, work, checks, handover.', 'Placing the checks after the work instead of beside it.'),
  card('c3', 'What is decided in the initiation?', 'Whether the project is feasible and worth doing. The charter is its result.', 'Would enough visitors use the cable car?', 'Starting with a detailed timeline.'),
  card('c3', 'What happens in the closure?', 'Handover, filing of documents, closing of accounts, lessons learnt.', 'The client signs for all rooms.', 'Breaking up the team without collecting the papers.'),
  card('c4', 'Project charter', 'The document that allows a project to begin: goals, scope, stakeholders, risks, budget in outline.', 'Signed by the sponsor.', 'Expecting details of each task in it.'),
  card('c4', 'Statement of work', 'A detailed description of what will be delivered.', '40 beds, 3 baths, one lift.', 'Mixing it up with a report on hours worked.'),
  card('c4', 'Work breakdown structure', 'The whole work split into smaller and smaller parts.', 'Stand – walls, light, power.', 'Taking it for a timeline. It has no dates.'),
  card('c4', 'Baseline', 'The agreed plan that is kept for comparison.', 'Agreed end: 30 June. Now expected: 15 September.', 'Overwriting it after each delay.'),
  card('c4', 'Milestone', 'An important point in time that takes no time itself.', '“Roof finished.”', 'Giving it a length like an activity.'),
  card('c5', 'Quality assurance or quality control?', 'Assurance: is the way of working sound? Control: does the result meet the goal?', 'Method of welding confirmed; weld tested.', 'Using the two words for the same thing.'),
  card('c5', 'When is quality improvement needed?', 'When the same fault comes back. Then the process is changed.', 'Taps drip in each building.', 'Repairing the same fault again and again.'),
  card('c6', 'How to read a Gantt chart', 'Time runs to the right, activities are listed downwards. Position and length of a bar give start and duration.', 'A bar over weeks 4 and 5.', 'Reading the length as a cost.'),
  card('c6', 'What does a plain Gantt chart not show clearly?', 'What depends on what, and how uncertain the times are.', 'Painting after the roof: by need or by chance?', 'Reading a link into two bars that follow each other.'),
  card('c6', 'Work schedule and load chart', 'A work schedule lists tasks or orders. A load chart lists work centres and shows how busy each is.', 'Welding shop: 220 hours planned, 180 possible.', 'Mixing up the two.'),
  card('c7', 'Four links between tasks', 'Finish to start, start to start, finish to finish, start to finish.', 'SS + 2: starts two days after the other starts.', 'Reading every link as finish to start.'),
  card('c7', 'Automatic or manual scheduling?', 'Automatic: times, links and calendars set the dates. Manual: the user sets them, and they stay.', 'The delivery slips, and only a linked automatic task moves with it.', 'Expecting a manual task to move by itself.'),
  card('c7', 'Cost of a task in project software', 'Work in hours × rate per hour, added up over the people on the task.', '60 × ₹ 300 + 40 × ₹ 150 = ₹ 24,000.', 'Using one rate for all.'),
  card('c7', 'Schedule and plan', 'The schedule gives dates. The plan also covers scope, cost, quality, risk and people.', 'Software makes the first, people the second.', 'Taking a chart for a plan.'),
];

// ---------------------------------------------------------------- hand-written questions

const written: WrittenQuestion[] = [
  {
    conceptId: 'c1',
    difficulty: 'easy',
    text: 'A tea company does four things this year. Which one should it run as a project?',
    hints: ['Which one is over for good when its aim is reached?'],
    working: 'A project is done once and ends. Packing, plucking and tasting come back.',
    explanation: 'Building the visitor centre. It has a start, an end and one aim. The other three belong to operations.',
    choices: [
      ['Packing the new spring tea in 100 g boxes', 'Took a new product for a new task.', 'The tea is new, but the packing is the same as every year.', 'key'],
      ['Plucking the leaves in the 12 weeks of the season', 'Took a limited time for a project.', 'The season comes back each year with the same work.'],
      'Building a centre for visitors beside the garden',
      ['Tasting each lot before it leaves the factory', 'Took a check for a project.', 'There will always be a next lot.'],
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'medium',
    text: 'The sponsor of a new hospital wing has signed one page with the goals, the budget in outline, the main risks and the name of the project manager. What does this page do?',
    hints: ['Which phase is over when it is signed?'],
    working: 'Goals, outline budget, risks and a named manager: the project charter.',
    explanation: 'It is the charter. It ends the initiation: the project may begin, and the manager may use people and money for planning.',
    choices: [
      'It allows the project to begin, and the planning can start',
      ['It describes each room in detail, so that builders can offer a price', 'Took it for the statement of work.', 'One page with goals has no such details.', 'key'],
      ['It gives the dates with which progress will be compared', 'Took it for the baseline.', 'The baseline is agreed when the detailed plan is finished.'],
      ['It ends the project, as the sponsor has taken over the wing', 'Took it for the handover.', 'Nothing has been built yet.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'medium',
    text: 'In the load chart of a joinery, sawing has 160 hours of work in week 1 and 90 in week 2. It can do 130 hours a week. Polishing is planned for 100 hours in each week and can do 120. The work can be done in either week. What is the simplest remedy?',
    hints: ['Where is there too much, and where is there room for the same kind of work?'],
    working: 'Sawing: 160 − 130 = 30 hours too many in week 1; room for 130 − 90 = 40 hours in week 2.',
    explanation: 'Move 30 hours of sawing from week 1 to week 2. Then sawing has 130 and 120 hours, and both fit.',
    choices: [
      ['Give 30 hours of sawing in week 1 to polishing', 'Ignored how much room there is.', 'Polishing has only 20 free hours in week 1, and polishers may not be able to saw.', 'key'],
      ['Nothing, as 250 hours fit into 260', 'Added up the weeks.', 'The total fits, but week 1 alone does not. Something has to be moved.'],
      ['Work 30 hours of overtime at the saw in week 1', 'Paid for what can be had for nothing.', 'Week 2 has room for the work.'],
      'Move 30 hours of sawing from week 1 to week 2',
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'complex',
    text: 'Task P takes 10 days. Task Q takes 6 days and is linked to P by “finish to finish + 1 day”. By mistake, the planner types in “finish to start + 1 day”. What does the mistake do to the start of Q?',
    hints: ['When does Q end with the right link? When does it start with the wrong one?'],
    working: 'Right: Q ends after 10 + 1 = 11 days and starts after 11 − 6 = 5. Wrong: Q starts after 10 + 1 = 11 days.',
    explanation: 'Q starts after 11 days instead of 5, so six days too late. That is just the duration of Q.',
    choices: [
      ['It starts 1 day too late', 'Looked at the waiting day only.', 'The day is there with both links. What changes is the point of Q that is tied.', 'key'],
      'It starts 6 days too late',
      ['It starts 10 days too late', 'Took the correct start for 1.', 'That would be so if the right link were start to start.'],
      ['Nothing, as both links wait for the end of P', 'Looked at the first word of the link only.', 'One link ties the end of Q, the other its start.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'complex',
    text: 'A firm builds 20 identical bus shelters. After the first five, the tests show that all roofs leak at the same joint. Three things are done: the five roofs are sealed, the joint is designed anew, and the tests go on. Which of them is quality improvement?',
    hints: ['Which one changes the way in which the other 15 shelters will be built?'],
    working: 'Sealing and testing belong to control. Only the new joint changes the process.',
    explanation: 'The new joint. It removes the cause, so that the other 15 shelters do not leak. Sealing puts results right, and tests find faults.',
    choices: [
      ['Sealing the five roofs, as they are better afterwards', 'Took a repair for an improvement.', 'The next shelter would leak again.', 'key'],
      ['Going on with the tests, as faults are found in this way', 'Took finding for removing.', 'A test shows the fault but does not prevent it.'],
      'Designing the joint anew, as the cause is removed',
      ['All three, as each of them raises the quality', 'Did not tell the processes apart.', 'Tests and repairs are quality control.'],
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

// ---------------------------------------------------------------- ladder

const ladder = [
  lessonLevel(T, 1, 'Lesson: from the first idea to the last file'),
  cardsLevel(T, 2, 'Cards: phases, papers and charts'),
  questionLevel(T, 3, 'recognition', 'Projects, limits and phases', 10, 0.8, {
    templateIds: ['T23.which-is-a-project', 'T23.which-constraint', 'T23.which-phase', 'T23.true-projects'],
    handwrittenIds: hwIds(T, 1),
  }),
  questionLevel(T, 4, 'practice', 'Papers of a project, and first charts', 10, 0.7, {
    templateIds: ['T23.documents-and-contents', 'T23.true-gantt-charts', 'T23.cost-of-a-task', 'T23.which-document'],
  }),
  questionLevel(T, 5, 'guided', 'Quality, links and software', 10, 0.7, {
    templateIds: ['T23.which-quality-process', 'T23.which-link', 'T23.true-documents-and-quality', 'T23.true-project-software'],
    handwrittenIds: hwIds(T, 2),
  }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Charts, dates and costs', 10, 0.7, {
    templateIds: ['T23.bars-in-a-week', 'T23.start-from-a-link', 'T23.cost-on-the-summary-line', 'T23.tf-phases'],
    handwrittenIds: hwIds(T, 3),
  }),
  questionLevel(T, 7, 'medium', 'All of it, at medium level', 10, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['medium'] }),
  questionLevel(T, 8, 'complex', 'What the manager decides, what the chart tells', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 4, 5) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 150 }),
];

const glossary = [
  { term: 'Project', definition: 'Work that is done once, with a beginning, an end and one aim.' },
  { term: 'Operations', definition: 'Work that is repeated to make the same product or service.' },
  { term: 'Scope', definition: 'What a project will deliver, and what it will not.' },
  { term: 'Stakeholder', definition: 'A person or group that a project affects, or that can affect it.' },
  { term: 'Project charter', definition: 'The document that allows a project to begin and names its goals, scope, risks and outline budget.' },
  { term: 'Statement of work', definition: 'A detailed description of what a project will deliver.' },
  { term: 'Work breakdown structure', definition: 'The whole work of a project, split into smaller and smaller parts.' },
  { term: 'Baseline', definition: 'The agreed plan that is kept, so that progress can be compared with it.' },
  { term: 'Milestone', definition: 'An important point in a project that takes no time itself.' },
  { term: 'Quality assurance', definition: 'Evidence that the way of working is fit to reach the quality promised.' },
  { term: 'Quality control', definition: 'Comparing actual results with the goals, and acting on a shortfall.' },
  { term: 'Gantt chart', definition: 'A chart with one bar for each activity on a scale of time, named after Henry Gantt.' },
  { term: 'Load chart', definition: 'A bar chart or table that shows how much work each work centre has in each period.' },
  { term: 'Summary task', definition: 'A line in project software that adds up the subtasks below it.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P09',
    unitId: 'P09-M6',
    unitTitle: 'Project management',
    title: 'Project planning, life cycle, Gantt charts and project software',
    summary:
      'What makes work a project, its four constraints, the five phases from the first idea to the handover, the documents of a plan, project quality, reading and judging Gantt charts, and what software such as MS Project works out and what it leaves to you.',
    theory: true,
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
