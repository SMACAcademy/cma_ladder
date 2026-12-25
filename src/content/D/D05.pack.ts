/**
 * D05 Presenting data: the topic pack, a theory topic with some figures. Why data are shown and to whom, five aims, data
 * presentation architecture and its steps, dashboards with their measures, and the design of reports.
 */
import { toDecimals } from '@/engine/math/round';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';

const T = 'D05';

const concepts: Concept[] = [
  { id: 'c1', title: 'Why data are shown', oneLiner: 'To tell a finding that is known, or to search for one that is not.', links: ['c2', 'c3'] },
  { id: 'c2', title: 'Doing it right', oneLiner: 'Weigh the objective, the audience, the technology and the skills of the team.', links: ['c1', 'c4'] },
  { id: 'c3', title: 'Aims of presentation', oneLiner: 'To support a decision, inform, influence, tell a story, and be clear and complete.', links: ['c1', 'c7'] },
  { id: 'c4', title: 'Data presentation architecture', oneLiner: 'Which data go to whom, when, how fresh, in what form and by which way.', links: ['c2', 'c5'] },
  { id: 'c5', title: 'Steps of the work', oneLiner: 'Needs, data, form, tool, building and testing, care.', links: ['c4', 'c6'] },
  { id: 'c6', title: 'Dashboards', oneLiner: 'A few key figures on one screen, each with a yardstick and a date.', links: ['c5', 'c7'] },
  { id: 'c7', title: 'Report design', oneLiner: 'Find the story, give the context, and tell it fairly.', links: ['c3', 'c6'] },
];

// ---------------------------------------------------------------- the worked example

/** The dashboard of a courier firm after nine months: area, weight, target and actual. */
export const AREAS = [
  { area: 'Parcels carried (thousand)', weight: 50, target: 360, actual: 342 },
  { area: 'Delivered on time (% of parcels)', weight: 30, target: 95, actual: 95 },
  { area: 'New customers', weight: 20, target: 200, actual: 260 },
] as const;
export const reached = AREAS.map((a) => (100 * a.actual) / a.target);
export const counted = reached.map((x) => Math.min(x, 120));
export const score = counted.reduce((s, x, i) => s + (x * (AREAS[i]?.weight ?? 0)) / 100, 0);

const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c4',
    difficulty: 'medium',
    text: 'A team has the right data. It argues whether bars or a line would show them better. Someone else asks whether the store heads need these data at all, and at what hour. How do the two questions differ?',
    hints: ['Which question is only about the picture?'],
    working: 'Bars or a line: how to show data that have been chosen. That is visualisation. Who needs what, and when: that is the wider task of data presentation architecture.',
    explanation: 'The first is about visualisation, and the second about data presentation architecture, of which visualisation is one part.',
    choices: [
      ['Both are about visualisation, since both are about a chart', 'Saw only the picture.', 'Who needs the data and when has to be settled before any picture.', 'key'],
      'The first is visualisation, the second presentation architecture',
      ['The first is presentation architecture, the second visualisation', 'Exchanged the two.', 'The choice of bars or a line is the narrower question.'],
      ['Neither has to do with presentation, only with data cleaning', 'Named another stage.', 'The data are right already.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'easy',
    text: 'The share of parcels that come late went from 5% to 6%. One paper writes “up by 1 percentage point”, another “up by 20%”. Who is right?',
    hints: ['1 point on a base of 5: what part is that?'],
    working: '6 − 5 = 1 percentage point. 1 ÷ 5 = 20% of the old rate.',
    explanation: 'Both are right. The first gives the difference of the two rates, the second gives it as a part of the old rate.',
    choices: [
      ['Only the first, since 6 − 5 = 1', 'Took the difference for the only way.', '1 is a fifth of 5, so “up by 20%” is true as well.', 'key'],
      ['Only the second, since a rate must be compared with a rate', 'Rejected the plain difference.', 'The difference in points is correct if it is called so.'],
      ['Neither, since it is up by 6%', 'Took the new rate for the change.', '6% is where the rate stands now.'],
      'Both, as they measure the change in two ways',
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**Why show data at all?**',
      'People see a shape sooner than they read a table. A picture can show a trend, a gap or an odd value at a glance. It helps in two ways:',
      '- **Declarative**: the finding is known, and the picture tells it to others.',
      '- **Exploratory**: nobody knows the finding yet, and the picture helps to search for it.',
      '',
      '**What visualisation is for**',
      '- **Better analysis**: the eye goes to the places that need attention.',
      '- **Quicker decisions**: a shape is taken in sooner than a long table.',
      '- **Making sense of complicated data**: trends and faults show up in large amounts of data.',
      '',
      '**Four things to weigh before you draw**',
      '- **Objective**: which decision should this help?',
      '- **Audience**: what do the readers know, and what do they need?',
      '- **Technology**: on which device will they see it?',
      '- **Skills of the team**: can we build it, and keep it up?',
      '',
      '**What presenting data aims at**',
      'It supports a **decision**, passes on a **message**, **influences** what people do, or tells a **story** from problem to solution. In every case it has to be **clear and complete**. If readers need exact figures, give them a table.',
    ].join('\n'),
  },
  {
    type: 'table',
    table: {
      caption: 'Data presentation architecture: questions between the data and the reader',
      head: ['Question', 'Example'],
      rows: [
        ['What does each reader need to know?', 'The buyer: which goods run out this week'],
        ['Which data, over what period, in what detail?', 'Sales by shop and day for three years'],
        ['How often must they be refreshed?', 'Stock each hour, prices each week'],
        ['When does the reader need to see it?', 'Friday morning, before orders go out'],
        ['Which form of display fits?', 'Bars from the longest delay to the shortest'],
        ['By which way should it reach the reader?', 'A message on the driver’s phone'],
      ],
    },
  },
  {
    type: 'text',
    md: [
      '**Wider than drawing**',
      '**Data presentation architecture** (DPA) is the skill of finding, shaping and showing data so that each reader gets what matters, in time, and can act on it. **Visualisation** is one part of it: how to show data that have been chosen.',
      '',
      'It aims to give each reader the right data in the most direct way, and to leave out noise. The work goes through these steps:',
      '- Identify the **requirements**: purpose, readers, data.',
      '- **Collect and prepare** the data.',
      '- Choose the **form of display**.',
      '- Select the **tool**.',
      '- **Build** the frame for storing, processing and showing, and **test** it.',
      '- **Improve and maintain** it, as data and needs change.',
      '',
      'Some texts count building and testing as two steps. The order follows from the sense: the need comes before the data, and the form before the tool.',
    ].join('\n'),
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'example',
    title: 'Worked example: one score for a courier firm',
    md: [
      'After nine months a courier firm puts three figures on its dashboard. Each counts as actual ÷ target, but with no more than 120%, so that one great success cannot hide a failure.',
      '',
      `The score is ${counted.map((c, i) => `${toDecimals(c, 0)}% × ${AREAS[i]?.weight}%`).join(' + ')} = **${toDecimals(score, 1)}%**.`,
      '',
      `It looks fine, since it is above 100%. Yet the main business, parcels carried, is 5% behind. Without the limit, new customers would count as 130% and the score would be ${toDecimals(score + 2, 1)}%. So show the parts beside the score, and never the score alone.`,
    ].join('\n'),
    table: {
      caption: 'Dashboard after nine months',
      head: ['Figure', 'Weight', 'Target to date', 'Actual', 'Reached', 'Counts as'],
      rows: AREAS.map((a, i) => [a.area, `${a.weight}%`, String(a.target), String(a.actual), `${toDecimals(reached[i] ?? 0, 0)}%`, `${toDecimals(counted[i] ?? 0, 0)}%`]),
    },
  },
  {
    type: 'text',
    md: [
      '**Dashboards**',
      'A **dashboard** brings the key figures for one purpose together on one screen. There are several levels:',
      '- **Strategic**: a few figures against long-term goals, for top management.',
      '- **Tactical**: plans of a department by the week or month.',
      '- **Operational**: what is happening now, for staff who can act at once.',
      '- **Analytical**: past data to dig into, for analysts in search of a cause.',
      '',
      'Each figure needs a **yardstick** (target, plan, last year) and a **date**. Refresh it as often as its use requires. Compare with the plan **to date**, not with that of the whole year. And say whether a change is meant in **percentage points** or in **per cent** of the old rate.',
      '',
      'A dashboard has limits. A green light may only mean that the target was low. And if one figure alone counts, people work for the figure and forget the aim.',
      '',
      '**Report design**',
      '- **Find the story** in clean data. **Give context**, such as the plan or last year.',
      '- Let the **heading** state the finding. Lead from the question to the finding, and on to the action.',
      '- Pick the **picture** that fits. Keep **one style** of colours and names.',
      '- Name the **source**, the unit and the period. Before a report goes to outsiders, take out private facts.',
    ].join('\n'),
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'why',
    md: [
      '**Why start with the reader and not with the data?**',
      'Data are patient. They allow a hundred pages, all of them correct. Only the reader’s decision tells which page is worth making.',
      '',
      'Take one stock file. The storekeeper wants to know what runs out today. The buyer wants to know what sells slowly. The finance head wants to know how much money is tied up. One file, three questions, three pages. If you begin with the file, you will print all of it, and none of them will find an answer.',
    ].join('\n'),
  },
];

// ---------------------------------------------------------------- cards

const card = cardMaker(T);

const cards = [
  card('c1', 'Declarative or exploratory?', 'Declarative: a known finding is told. Exploratory: the picture helps to search for one.', 'Slide for the board; plot of sales against rainfall.', 'Showing readers the whole search in place of the finding.'),
  card('c1', 'Chart or table?', 'A chart for the shape, a table for the exact figures.', 'A bar shows about 40, a table 41.7.', 'Making readers guess a figure from a bar.'),
  card('c1', 'Three objectives of data visualisation', 'Better analysis, quicker decisions, and making sense of complicated data.', 'Late payments on a map: the eye finds the bad district at once.', 'Thinking that it is there to decorate a report.'),
  card('c2', 'Four things to weigh before drawing', 'Objective, audience, technology, skills of the team.', 'A light page for field staff with old phones.', 'Starting with the program.'),
  card('c2', 'Whom does a page serve?', 'The reader who has to decide. The same data may need several pages.', 'Buyer: slow goods. Finance head: money tied up.', 'One page for everybody.'),
  card('c3', 'Aims of presenting data', 'Decision, communication, influence, story, and clarity with completeness.', 'Three machines side by side for a manager who has to buy one.', 'Influencing by leaving out what does not suit.'),
  card('c3', 'Data story', 'Situation, problem, action, result, each shown by data.', 'Waste was high; cause found; change made; waste fell.', 'A list of charts without a thread.'),
  card('c4', 'Data presentation architecture', 'The skill of finding, shaping and showing data so that each reader gets what matters, in time, and can act on it.', 'Which data, to whom, when, how fresh, in what form, by which way.', 'Taking it for another word for charts.'),
  card('c4', 'DPA or visualisation?', 'Visualisation asks how to show data already chosen. DPA also asks which data, for whom and when.', '“Bars or a line?” against “Does the store head need it?”', 'Exchanging the wider with the narrower.'),
  card('c4', 'Refreshing or timing?', 'Refreshing: how old may the data be? Timing: when does the reader see them?', 'Hourly stock; page on Friday morning.', 'Paying for data by the second for a monthly meeting.'),
  card('c5', 'Steps in setting up a presentation', 'Requirements, data, form of display, tool, building and testing, care.', 'Ask the users before you choose the program.', 'Buying the tool first.'),
  card('c5', 'What belongs to care?', 'Keeping a page right and useful once it runs.', 'Add a new branch, remove a chart that nobody opens.', 'Leaving the page alone after the first day.'),
  card('c6', 'Dashboard', 'A screen that brings the key figures for one purpose together, with yardsticks, refreshed as often as needed.', 'Five figures against the plan.', 'Putting everything on it.'),
  card('c6', 'Four levels of dashboards', 'Strategic, tactical, operational, analytical.', 'Board; department; shop floor; analyst.', 'Showing a board the machines of this minute.'),
  card('c6', 'Plan to date', 'The part of the yearly plan that was due by now.', '1,200 a year, 9 months: 900 were due.', 'Comparing nine months with the whole year.'),
  card('c6', 'Percentage points or per cent?', 'Points: difference of two rates. Per cent: this difference as a part of the old rate.', '5% to 6%: 1 point, or 20%.', 'Writing “%” for both.'),
  card('c6', 'Can a green light mislead?', 'Yes. It only says that a target was met, not that the target was right.', 'A low target is met with ease.', 'Asking no more questions once all is green.'),
  card('c7', 'What should a heading do?', 'State the finding.', '“Late payments doubled in the north”, not “Payments by region”.', 'Naming only the subject.'),
  card('c7', 'What must every chart in a report carry?', 'Unit, period and source.', '38 what? Days, lakhs or per cent?', 'Thinking that readers will know.'),
];

// ---------------------------------------------------------------- hand-written questions

const written: WrittenQuestion[] = [
  {
    conceptId: 'c1',
    difficulty: 'easy',
    text: 'A young accountant shows the finance head all 40 charts that were drawn while searching for the cause of a loss. The finance head looks tired. What went wrong?',
    hints: ['Who needs the search, and who needs the result?'],
    working: 'The 40 charts were exploratory: they served the search. The finance head needs a declarative page with the finding.',
    explanation: 'The charts of the search were shown in place of the finding. The reader needs the result, and two or three charts to prove it.',
    choices: [
      ['The charts should have had more colour', 'Looked at the dress.', '40 coloured charts would be as tiring.', 'key'],
      'The search was shown in place of the finding',
      ['The search should have been left out altogether', 'Threw away the work.', 'Without the search there would be no finding.'],
      ['The finance head should learn to read charts', 'Blamed the reader.', 'The page has to fit its reader.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'medium',
    text: 'A firm buys a costly program for charts. Then it finds out that its drivers, who were to use it, only have simple phones. Which step was done too late?',
    hints: ['What should the firm have known before it bought anything?'],
    working: 'Who the readers are and which devices they have belongs to the requirements. These come before the choice of the tool.',
    explanation: 'The requirements, with the readers and their devices, should have been identified before the tool was chosen.',
    choices: [
      ['Maintaining the page', 'Named the last step.', 'Care cannot put right a tool that does not reach the readers.', 'key'],
      ['Collecting the data', 'Named another step.', 'Nothing shows that data were missing.'],
      ['Testing the finished page', 'Found the fault at the end.', 'A test would show the fault, but only after the money was spent.'],
      'Identifying the requirements',
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'medium',
    text: 'A call centre puts one figure on its wall: the average length of a call, with the target “at most 3 minutes”. After a month it is down from 5 to 2.8 minutes, and calls have gone up by half. What is the likeliest reason?',
    hints: ['What would you do as a clerk if only the length of the call counted?'],
    working: 'Clerks end calls quickly. Customers whose trouble is not solved ring again, so there are more calls.',
    explanation: 'Clerks work for the figure: calls are cut short, and customers have to ring again.',
    choices: [
      ['The service has become much better', 'Trusted the green figure.', 'Satisfied customers do not ring again. Half as many calls again points the other way.', 'key'],
      'Calls are cut short, and customers ring again',
      ['The clock of the system has gone wrong', 'Blamed the machine without a sign.', 'A clock error would not bring in more calls.'],
      ['The target should have been 2 minutes', 'Wanted more of the same.', 'A harder target would make it worse.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'complex',
    text: 'A firm plans sales of ₹ 1,200 lakh for the year. A fourth of this is due in the festival quarter, October to December, and half in January to March. By 31 December ₹ 540 lakh has been sold. The dashboard compares with 9/12 of the plan. What should it show?',
    hints: ['How much of the plan was really due by the end of December?'],
    working: 'Due in January to March: 600. So 600 was due by 31 December. 540 ÷ 600 = 90%. With 9/12, or 900, it would be 60%.',
    explanation: 'Half of the plan, ₹ 600 lakh, was due by then, so 90% has been reached. The even spread gives 60% and a false alarm.',
    choices: [
      ['60%, since 9 of 12 months have passed', 'Spread the plan evenly.', 'Half of the sales are planned for the last quarter.', 'key'],
      ['45%, since 540 is set against the whole year', 'Compared with the whole year.', 'January to March had not begun.'],
      '90%, since half of the plan was due by then',
      ['180%, since only a fourth was due by then', 'Counted the festival quarter only.', 'April to September had its share of the plan too: another fourth.'],
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'complex',
    text: 'A report says: “Customer satisfaction rose from 3.9 to 4.0 out of 5.” Last year 2,000 customers replied. This year 90 did, all of them members of the loyalty club. Which change to the report is needed most?',
    hints: ['Are the two groups alike?'],
    working: 'Loyal customers are likely to be more satisfied, and they are few. The two averages stand for different groups.',
    explanation: 'It must say that this year’s figure rests on 90 loyal customers, so the two years cannot be compared.',
    choices: [
      ['Show the rise as 2.6%, which sounds clearer', 'Changed the form of the figure.', 'The comparison stays unfair in any form.', 'key'],
      ['Draw the axis from 3.8 to 4.1, so that the rise can be seen', 'Made a doubtful rise look large.', 'The picture would mislead even more.'],
      ['Leave out last year’s figure, since it is lower', 'Hid the yardstick.', 'The reader would still not know who replied.'],
      'State who replied each year, and drop the claim of a rise',
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

// ---------------------------------------------------------------- ladder

const ladder = [
  lessonLevel(T, 1, 'Lesson: begin with the reader'),
  cardsLevel(T, 2, 'Cards: aims, architecture and dashboards'),
  questionLevel(T, 3, 'recognition', 'Know the ideas', 10, 0.8, {
    templateIds: ['D05.to-tell-or-to-explore', 'D05.true-of-showing-data', 'D05.tf-showing-data', 'D05.which-aim-of-presentation', 'D05.true-of-dashboards'],
    handwrittenIds: hwIds(T, 1),
  }),
  questionLevel(T, 4, 'practice', 'Aims, plans and reports', 10, 0.7, { templateIds: ['D05.target-reached-so-far', 'D05.which-aim-of-presentation', 'D05.true-of-report-design', 'D05.which-dashboard'] }),
  questionLevel(T, 5, 'guided', 'From the need to the page', 10, 0.7, { templateIds: ['D05.which-question-of-the-architect', 'D05.which-step-of-the-work', 'D05.what-suits-the-reader'] }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Figures on a dashboard', 10, 0.7, {
    templateIds: ['D05.points-or-per-cent', 'D05.pace-needed-to-reach-the-goal', 'D05.which-figure-turns-red', 'D05.which-dashboard'],
    handwrittenIds: hwIds(T, 3),
  }),
  questionLevel(T, 7, 'medium', 'Architecture and readers', 10, 0.7, {
    templateIds: ['D05.true-of-presentation-architecture', 'D05.which-question-of-the-architect', 'D05.true-of-planning-a-display', 'D05.what-suits-the-reader'],
    handwrittenIds: hwIds(T, 2),
  }),
  questionLevel(T, 8, 'complex', 'Harder questions', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 4, 5) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 180 }),
];

const glossary = [
  { term: 'Data visualisation', definition: 'Showing data in pictures such as charts, maps and dashboards.' },
  { term: 'Declarative visualisation', definition: 'A picture that tells a finding which is already known.' },
  { term: 'Exploratory visualisation', definition: 'A picture that helps to search data for a finding.' },
  { term: 'Data presentation architecture', definition: 'The skill of finding, shaping and showing data so that each reader gets what matters, in time, and can act on it.' },
  { term: 'Dashboard', definition: 'A screen that brings the key figures for one purpose together, with yardsticks.' },
  { term: 'Key performance indicator', definition: 'A figure that shows how well an important goal is being reached.' },
  { term: 'Strategic dashboard', definition: 'A dashboard with a few key figures against long-term goals, for top management.' },
  { term: 'Operational dashboard', definition: 'A dashboard that shows what is happening now, so that staff can act at once.' },
  { term: 'Plan to date', definition: 'The part of a plan that was due by the present day.' },
  { term: 'Percentage point', definition: 'The unit for the plain difference between two percentages.' },
  { term: 'Data story', definition: 'A presentation that leads by data from a situation and a problem to an action and its result.' },
  { term: 'Refresh rate', definition: 'How often the data behind a page are renewed.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P11',
    unitId: 'P11-M10',
    unitTitle: 'Data presentation: visualisation and graphs',
    title: 'Presenting data: purpose, architecture and dashboards',
    summary:
      'Telling and exploring with pictures, what to weigh before drawing, five aims of presentation, data presentation architecture and its steps, dashboards with plans to date, pace, weighted scores and warning lights, and fair report design.',
    theory: true,
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
