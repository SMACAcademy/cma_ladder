/**
 * S14 Management, operational and task control, and goal congruence: the topic pack. Levels and kinds of control, four
 * strategic controls, the operational control cycle, key results and indicators, and the agency problem.
 */
import { definePack } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';
import { cardMaker, checksOf, theoryLadder, writtenOf, type WrittenQuestion } from './S01.kit';
import { LOOP_ALT, loopPicture } from './S14.drawing';

const T = 'S14';

const concepts: Concept[] = [
  { id: 'c1', title: 'Control at every level', oneLiner: 'From the direction of the firm down to a single task; useful only if flexible, accurate and timely.', links: ['c2', 'c3', 'c4'] },
  { id: 'c2', title: 'Personal, output and behaviour control', oneLiner: 'Guide people face to face, set a target for the result, or lay down the way of working.', links: ['c1', 'c5'] },
  { id: 'c3', title: 'Four strategic controls', oneLiner: 'Check assumptions, keep a wide watch, react to shocks, and review the steps of the plan.', links: ['c1', 'c4'] },
  { id: 'c4', title: 'The operational control cycle', oneLiner: 'Set standards, measure, find deviations, act; task control does this for one single task.', links: ['c1', 'c3', 'c5'] },
  { id: 'c5', title: 'KRA, KPA and KPI', oneLiner: 'The few vital fields of results, the broad fields of duty, and the figures that measure them.', links: ['c2', 'c4', 'c6'] },
  { id: 'c6', title: 'Goal congruence and agency', oneLiner: 'Own aims should lead to the aims of the firm; pay, shares and audits help, each with its dangers.', links: ['c2', 'c5'] },
];

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c4',
    difficulty: 'easy',
    text: 'In the picture, the time for a gearbox may lie between 45 and 55 minutes. This week it was 53. What should the foreman do?',
    hints: ['Where does 53 lie?'],
    working: '45 ≤ 53 ≤ 55, so the gap of 3 minutes lies within the tolerance of 5.',
    explanation: 'Small swings are normal. The foreman goes on measuring.',
    choices: [
      ['Look for the cause and remove it', 'Reacted to a normal swing.', 'Action is called for only outside the tolerance.', 'key'],
      ['Raise the standard to 53 minutes', 'Moved the standard to the result.', 'One value within the range is no reason to revise it.'],
      'Go on measuring',
      ['Ask the board to rethink the strategy', 'Reacted far too strongly.', 'It is the deepest and rarest of all actions.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'medium',
    text: 'In the example, Tara of the East division rejects the project that would earn 18%. Which change would lead Tara to accept it?',
    hints: ['What is Tara paid for today?'],
    working: 'Today only the average return counts. If the profit above the cost of capital counted, the project would add ₹ 60,000.',
    explanation: 'If the bonus depends on the profit after the cost of capital, what is good for the firm is good for Tara too.',
    choices: [
      ['A higher bonus for the average return', 'Strengthened the cause.', 'The average would still fall if Tara accepted.', 'key'],
      ['A fine for each rejected project', 'Punished without looking.', 'Tara would then accept bad projects as well.'],
      ['A higher cost of capital for all', 'Made every project look worse.', 'It would not bring Tara’s interest closer to that of the firm.'],
      'A bonus for profit after the cost of capital',
    ],
  },
];
const lessonQs = checksOf(T, checks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**A plan is made. How do you know that it works?**',
      'By control. Control does not only mean finding mistakes. It keeps a firm on the way to its aim, and it takes place at four levels:',
      '- **Strategic control**: Is the direction of the firm still right?',
      '- **Management control**: Do the heads of divisions and departments use their means for the strategy?',
      '- **Operational control**: Do the results of a day, week or month meet the standards?',
      '- **Task control**: Is this one task done properly? Example: stock falls below 40 bags, so an order goes out.',
      '',
      'Keep management control apart from its neighbours. **Strategic planning** sets the aims and the strategy, is done seldom and looks years ahead. **Management control** takes this strategy as given and sees that the heads of divisions and departments carry it out with their people and money. **Operational and task control** watch the daily work itself.',
      '',
      'Within these levels, there are **three kinds** of control. **Personal control** works face to face, through a superior or a team. **Output control** sets a target for the result. **Behaviour control** lays down the way of working by budgets, standard steps and rules.',
      '',
      'Whatever its kind, a control system must be **flexible, accurate and timely**. It should show few figures, look at the long term as well, and reward success rather than punish failure.',
    ].join('\n'),
  },
  {
    type: 'table',
    table: {
      caption: 'Four types of strategic control',
      head: ['Type', 'Question', 'When?', 'Example'],
      rows: [
        ['Premise control', 'Do our assumptions still hold?', 'All the time, on named points', 'Is the subsidy still being paid?'],
        ['Strategic surveillance', 'Is anything going on out there?', 'All the time, without a fixed question', 'Sellers report what strikes them'],
        ['Special alert control', 'What does this shock mean for us?', 'At once, after a sudden event', 'The only works burns down'],
        ['Implementation control', 'Do the steps so far show that the plan works?', 'At milestones and in critical projects', 'Results of the first two shops abroad'],
      ],
    },
  },
  { type: 'diagram', svg: loopPicture(), alt: LOOP_ALT },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'example',
    title: 'Worked example: a good project is turned down',
    md: [
      'Tara leads the East division. Capital: ₹ 50,00,000. Profit: ₹ 12,50,000. Return: 12.5 ÷ 50 = **25%**. Tara’s bonus depends on this return.',
      '',
      'Now comes a project: investment ₹ 10,00,000, profit ₹ 1,80,000, so a return of **18%**. Capital costs the firm **12%**.',
      '',
      '**What Tara sees:** (12.5 + 1.8) ÷ (50 + 10) = 14.3 ÷ 60 = **23.8%**. The return falls, and so does the bonus. Tara says no.',
      '',
      '**What the firm sees:** profit 1,80,000 − cost of capital 1,20,000 = **₹ 60,000** gain a year. The firm would say yes.',
      '',
      'Tara is not a bad person. Tara does exactly what is paid for. There is no **goal congruence**: Tara’s own aim and the aim of the firm point in different directions.',
    ].join('\n'),
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'steps',
    title: 'From the goal to the measure',
    steps: [
      { title: 'KPA: field of duty', md: 'A **key performance area** is a broad field for which someone is responsible, such as safety or good use of resources. Four matter to every business: **money**, **content customers**, the **view of the market** on the firm, and **productivity**.' },
      { title: 'KRA: field of results', md: 'A **key result area** is one of the few fields in which results are vital. The 80/20 rule of thumb stands behind this: a fifth of the work often brings four fifths of the value. Three to five areas are enough. They are agreed on together, put in writing, and concern only what the person can influence.' },
      { title: 'KPI: figure', md: 'A **key performance indicator** measures how things stand. Field: “punctual supply”. Figure: “share of trips on time”.' },
      { title: 'Reward', md: 'Goal, measure and reward belong together. If the reward is for something else, people work for something else.' },
    ],
  },
  {
    type: 'text',
    md: [
      '**When someone decides for another**',
      'Owners (**principals**) leave decisions to managers (**agents**). The managers know more than the owners and have wishes of their own. This is the **agency problem**. It has two typical forms:',
      '- **Adverse selection**: before the contract. One chooses badly because the other side hides something.',
      '- **Moral hazard**: after the contract. Someone takes risks or shirks because others bear the cost and cannot see it.',
      '',
      '**Three kinds of pay** bring interests closer: a share of the profit, shares, and options on shares. Options give the right to buy at a fixed price later, so they gain if the share price rises. The danger: whoever is paid by figures is tempted to dress them up. So **reports and audits** are needed too.',
      '',
      'Goal congruence needs five things: people **know** the goals, have a clear **direction**, are **motivated**, get fitting **incentives**, and goals, measures and rewards are **connected**.',
    ].join('\n'),
  },
  {
    type: 'why',
    md: [
      '**Why is yearly feedback not enough for a strategy?**',
      'Think of a long drive. If you look at the map only on arrival, you learn that you took the wrong turning six hours ago. This is control by feedback: goal, action, result, comparison. For a day’s work this is good enough, as tomorrow you can do better.',
      '',
      'A strategy, however, takes years. By the time the results are in, the money is spent. So strategic control looks out of the window on the way: Is the bridge ahead still standing (premise)? What is going on left and right (surveillance)? A tree has just fallen (special alert)! And at the next town: are we where we wanted to be (milestone)?',
    ].join('\n'),
  },
];

const card = cardMaker(T);
const cards = [
  card('c1', 'Strategic control', 'Checks whether strategy and structure work and whether the direction is still right.', 'Will anyone buy cable television in ten years?', 'Taking it for a check of cash and stock.'),
  card('c1', 'Management control', 'Makes sure that heads of divisions and departments use their means for the strategy.', 'The budget of a division for the year.', 'Mixing it up with strategic planning, which sets the strategy, or with the weekly check of scrap.'),
  card('c1', 'Three qualities of a control system', 'Flexible, accurate, timely.', 'Figures on faults that come after ten weeks are of no use.', 'Thinking that exact but late figures will do.'),
  card('c1', 'Rules for good control', 'Few figures; long and short term; exceptions only; accepted by users; reward rather than punish.', 'A 64-page report that no one reads.', 'Measuring what is easy instead of what matters.'),
  card('c2', 'Personal control', 'One person, or a team, guides others face to face.', 'The head of the ward asks each nurse about the night.', 'Forgetting that colleagues control one another too.'),
  card('c2', 'Output control', 'A target for the result is set and measured. The way is left open.', 'A return of 18% this year.', 'Using it where the result cannot be measured.'),
  card('c2', 'Behaviour control', 'Rules, standard steps and budgets lay down how the work is done.', 'Fourteen steps for making a bed.', 'Thinking that it sets the goal. It sets the way.'),
  card('c3', 'Premise control', 'Checks whether the named assumptions of a strategy still hold.', 'Is interest still below 8%?', 'Mixing it up with the open watch of surveillance.'),
  card('c3', 'Strategic surveillance', 'Broad watch inside and outside the firm, without a fixed question.', 'Drivers report whatever strikes them.', 'Taking it for secret watching of staff.'),
  card('c3', 'Special alert control', 'Immediate review of the strategy after a sudden event.', 'A rival is bought overnight.', 'Waiting for the yearly meeting.'),
  card('c3', 'Implementation control', 'Judges the strategy by the steps so far: critical projects and milestones.', 'A look at two shops before the third opens.', 'Thinking that a milestone may only confirm the plan.'),
  card('c4', 'Four steps of operational control', 'Set standards, measure, find deviations and their cause, act.', '50 minutes; 62; 12 too many; adjust the machine.', 'Acting before the cause is known.'),
  card('c4', 'Three kinds of corrective action', 'Improve the work, revise the standard, or (seldom) rethink the strategy.', 'A new machine makes the old standard senseless.', 'Always blaming the workers.'),
  card('c4', 'Task control', 'Makes sure that one single task is done properly, often by a simple rule.', 'Stock below 40 bags: order 100.', 'Taking it for the control of a department.'),
  card('c5', 'KRA and KPI', 'KRA: a vital field of results. KPI: a figure that measures it.', '“Safe work” and “accidents per lakh hours”.', 'Naming a figure when a field is asked for.'),
  card('c5', 'Four important KPAs', 'Financials, customer satisfaction, market perception, productivity.', 'Profit; complaints; what buyers think of the brand; output for each person.', 'Looking at the money alone.'),
  card('c5', 'Problems with KRAs', 'They are unclear, daily trifles distract, or they are imposed from above.', 'Seventeen “key” areas for one post.', 'Making everything key.'),
  card('c6', 'Goal congruence', 'Own aims and the aims of the firm lead the same way.', 'A bonus for what helps the firm.', 'Thinking that people should have no aims of their own.'),
  card('c6', 'Five aspects of goal congruence', 'Communication and understanding, direction, motivation, incentives, connection of goal, measure and reward.', 'Crews know the goal, want it, and are paid for it.', 'Relying on money alone.'),
  card('c6', 'Adverse selection and moral hazard', 'Before the contract: hidden facts lead to a poor choice. After it: hidden conduct at the cost of others.', 'Hidden failures of an applicant; careless use of company cars.', 'Mixing up before and after.'),
  card('c6', 'Gain from share options', 'Number × (market price − fixed price)', '1,000 × (₹ 260 − ₹ 200) = ₹ 60,000', 'Counting from the price on the day of the grant.'),
];

const written: WrittenQuestion[] = [
  {
    conceptId: 'c3',
    difficulty: 'easy',
    text: 'The strategy of a solar firm assumes that the import duty on panels will stay at its present level. Each quarter an employee checks whether anything is about to change here. Which strategic control is this?',
    hints: ['Is there a fixed question?'],
    working: 'One named assumption is checked again and again.',
    explanation: 'It is premise control.',
    choices: [
      ['Strategic surveillance', 'Took a fixed question for an open watch.', 'Surveillance looks around without a named point.', 'key'],
      'Premise control',
      ['Special alert control', 'Took a regular check for a reaction to a shock.', 'Nothing sudden has happened.'],
      ['Implementation control', 'Took an assumption for a step of the plan.', 'No milestone or project is being reviewed.'],
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'medium',
    text: 'All seven crews of a garage exceed the standard of 6 repairs a day by far and reach 11 without haste, since a new lift has been in use. What is the right corrective action?',
    hints: ['Has the work changed, or the people?'],
    working: 'The standard dates from the time before the lift. All crews exceed it for the same reason.',
    explanation: 'The standard is out of date and should be raised, best in a talk with the crews.',
    choices: [
      ['Nothing, as results above the standard are always fine', 'Overlooked results that are too good.', 'A standard that is far too low is no guide any more.', 'key'],
      ['Put the crews under closer watch', 'Suspected the crews.', 'They work well.'],
      'Revise the standard',
      ['Rethink the strategy of the garage', 'Reacted too strongly.', 'The direction of the firm is not in question.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'medium',
    text: 'A manager has 2,000 options to buy shares at ₹ 150. When they were granted, the market price was ₹ 170. Now it is ₹ 235. What is the gain if all options are used and the shares are sold at once?',
    hints: ['What does the manager pay for a share?'],
    working: '2,000 × (235 − 150) = 2,000 × 85 = ₹ 1,70,000',
    explanation: 'The gain is counted from the fixed price of ₹ 150.',
    choices: [
      ['₹ 1,30,000', 'Reckoned from the market price at the grant.', '2,000 × (235 − 170). The manager pays ₹ 150 for a share and not ₹ 170.', 'key'],
      ['₹ 3,00,000', 'Gave the price to be paid.', '2,000 × 150 is what the shares cost the manager.'],
      ['₹ 4,70,000', 'Forgot the price to be paid.', '2,000 × 235 is what the sale brings in.'],
      '₹ 1,70,000',
    ],
  },
  {
    conceptId: 'c1',
    difficulty: 'complex',
    text: 'A bus company judges its drivers only by punctuality. Punctuality rises to 99%. At the same time, more and more passengers complain that buses pass full stops without halting. What is the best conclusion?',
    hints: ['How can a driver be punctual most easily?'],
    working: 'Whoever does not stop is on time. The measure rewards the wrong conduct, as it covers only one part of the aim.',
    explanation: 'The control does not follow the aim, which is to carry passengers. A second measure, such as complaints or passengers carried, has to be added.',
    choices: [
      ['The control works, as 99% is an excellent value', 'Took the measure for the aim.', 'A bus that is on time and leaves passengers behind fails.', 'key'],
      'The measure covers only a part of the aim and needs a second one',
      ['Drivers should be fined for each complaint', 'Reached for punishment.', 'Drivers would then have to choose between two penalties.'],
      ['Punctuality should no longer be measured', 'Threw out the good with the bad.', 'It matters, but not on its own.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'complex',
    text: 'A division has a capital of ₹ 40,00,000 and a return of 24%. A project of ₹ 8,00,000 would earn 17%. Capital costs the firm 11%. The head is paid by the return of the division. What will probably happen, and what does it cost the firm a year?',
    hints: ['Look at it first as the head does and then as the firm does.'],
    working: 'Division with the project: (9,60,000 + 1,36,000) ÷ 48,00,000 = 22.8%, below 24%, so the head rejects it. Firm: 8,00,000 × (17% − 11%) = ₹ 48,000.',
    explanation: 'The head rejects the project, and the firm loses ₹ 48,000 a year.',
    choices: [
      ['The head accepts it, as 17% is above 11%. Nothing is lost.', 'Thought like the firm.', 'The head is paid by the average of the division, which would fall.', 'key'],
      ['The head rejects it. The firm loses ₹ 1,36,000.', 'Left out the cost of capital.', 'The money for the project costs ₹ 88,000 a year.'],
      ['The head rejects it. The firm loses ₹ 56,000.', 'Compared with the return of the division.', '8,00,000 × (24% − 17%). For the firm, the cost of capital of 11% counts.'],
      'The head rejects it. The firm loses ₹ 48,000.',
    ],
  },
];
const handwritten = writtenOf(T, written);

const ladder = theoryLadder(T, {
  lesson: 'is the plan working?',
  cards: 'levels, kinds, steps and goals',
  know: { title: 'Know the kinds of control', from: ['which-level-of-control', 'which-kind-of-control', 'true-of-control', 'pick-output-or-behaviour', 'which-step-of-control'] },
  easy: [1],
  guided: { title: 'Strategic controls and key results, step by step', from: ['which-strategic-control', 'which-step-of-control', 'pick-result-area-or-indicator', 'which-corrective-action'], hw: [2] },
  first: { title: 'Controls at work', from: ['which-strategic-control', 'which-corrective-action', 'fault-in-the-control-system', 'tf-operational-control', 'how-many-exceptions'] },
  second: { title: 'Goals, pay and agency', from: ['gain-from-share-options', 'true-of-goal-congruence', 'true-of-key-results', 'what-the-firm-loses', 'whose-interest-wins'], hw: [3] },
  hard: [4, 5],
});

const glossary = [
  { term: 'Strategic control', definition: 'Checking whether the strategy and structure of a firm work and still point the right way.' },
  { term: 'Management control', definition: 'Making sure that heads of divisions and departments use their means for the strategy.' },
  { term: 'Operational control', definition: 'Comparing results of a short period with standards and correcting deviations.' },
  { term: 'Task control', definition: 'Making sure that one single task is carried out properly.' },
  { term: 'Output control', definition: 'Control by targets for the result.' },
  { term: 'Behaviour control', definition: 'Control by rules, standard steps and budgets for the way of working.' },
  { term: 'Premise control', definition: 'Checking the named assumptions on which a strategy rests.' },
  { term: 'Milestone', definition: 'A critical point in carrying out a plan at which it is reviewed.' },
  { term: 'Tolerance', definition: 'The range around a standard within which no action is taken.' },
  { term: 'Key result area (KRA)', definition: 'One of the few fields in which results are vital for success.' },
  { term: 'Key performance indicator (KPI)', definition: 'A figure that shows how far an aim has been met.' },
  { term: 'Goal congruence', definition: 'A state in which people who follow their own aims also serve the aims of the firm.' },
  { term: 'Agency problem', definition: 'A conflict of interest where one party decides on behalf of another.' },
  { term: 'Moral hazard', definition: 'The temptation to take risks or to shirk when others bear the cost and cannot see it.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P09',
    unitId: 'P09-M10',
    unitTitle: 'Formulation and implementation of strategy',
    title: 'Management, operational and task control, and goal congruence',
    summary:
      'How a firm sees whether its plan works: control from the strategy down to a single task; personal, output and behaviour control; four strategic controls; the operational cycle with tolerance and corrective action; key results and indicators; and how pay, shares and audits bring the aims of people and firm together.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
