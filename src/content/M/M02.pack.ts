/**
 * M02 Planning and decision-making: the topic pack. What planning is and where it falls short, its
 * steps and approaches, kinds of plans, planning premises, types of decisions, the decision process
 * and the conditions and techniques of deciding.
 */
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Card, Concept, Difficulty, LessonBlock, McqQuestion, OptionId } from '../types';

const T = 'M02';

const concept = (id: string, title: string, oneLiner: string, ...links: string[]): Concept => ({ id, title, oneLiner, links });

let cardNo = 0;
function card(conceptId: string, front: string, back: string, example: string, usualMistake: string): Card {
  cardNo += 1;
  return { id: `${T}.card.${String(cardNo).padStart(2, '0')}`, conceptId, front, back, example, usualMistake };
}

const IDS: readonly OptionId[] = ['a', 'b', 'c', 'd'];
type Slip = readonly [text: string, mistake: string, why: string];

/** A four-option question. `slips` are in option order with the answer put in at `answer`; the first slip is the key mistake. */
function mcq(id: string, conceptId: string, difficulty: Difficulty, text: string, answer: OptionId, correct: string, slips: readonly [Slip, Slip, Slip], hint: string, explanation: string): McqQuestion {
  const at = IDS.indexOf(answer);
  const places = IDS.filter((x) => x !== answer);
  const texts = slips.map((s) => s[0]);
  return {
    id,
    templateId: id.startsWith('lesson') ? 'lesson' : 'hw',
    topicId: T,
    conceptId,
    kind: 'mcq',
    difficulty,
    marks: 1,
    prompt: { text },
    conventions: [],
    hints: [hint],
    working: [{ title: 'Reasoning', text: explanation }],
    explanation,
    options: [...texts.slice(0, at), correct, ...texts.slice(at)].map((t, i) => ({ id: IDS[i] as OptionId, text: t })),
    answer,
    errors: slips.map(([, mistake, why], i) => ({ value: places[i] as OptionId, mistake, why, ...(i === 0 ? { key: true as const } : {}) })),
  };
}
const hw = (n: number) => `hw:${T}:${String(n).padStart(2, '0')}`;

const TITLE = 'Planning and decision-making';
const SUMMARY =
  'How managers decide today what to do tomorrow: the nature, steps and limits of planning, standing and single-use plans, the assumptions behind a plan, and how decisions are classed, made and supported by techniques.';
const LEVEL_TITLES = ['Lesson: a plan for a new branch', 'Cards: plans and decisions', 'Spot the idea', 'First practice', 'Steps and premises', 'Harder cases'] as const;

// ---------------------------------------------------------------- concepts

const concepts: Concept[] = [
  concept('c1', 'Nature and limits of planning', 'Deciding in advance what to do; primary, pervasive and flexible, but costly, slow and only as good as its forecasts.', 'c2', 'c5'),
  concept('c2', 'Steps and approaches', 'Eight steps from opportunities to review; plans may flow down, up, both ways or from a team.', 'c1', 'c4'),
  concept('c3', 'Kinds of plans', 'Standing plans are used again and again; single-use plans serve one occasion.', 'c2'),
  concept('c4', 'Planning premises', 'Assumptions about the conditions in which the plan will work: internal or external, controllable or not, tangible or not.', 'c2', 'c7'),
  concept('c5', 'Types of decisions', 'Programmed or not, strategic or routine, policy or operating, official or personal, individual or group.', 'c6'),
  concept('c6', 'The decision-making process', 'Diagnose, develop, evaluate, select, then implement and follow up, within limits of time and knowledge.', 'c5', 'c7'),
  concept('c7', 'Conditions and techniques', 'Certainty, risk, uncertainty and conflict, and the techniques that suit each problem.', 'c6', 'c4'),
];

// ---------------------------------------------------------------- lesson

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**Deciding today what to do tomorrow**',
      'Rehana runs a bakery and wants to grow. Rehana could simply rent a shop and hope. Instead, the first question is: what do we want, and what is the best way to get it? That is **planning**.',
      '',
      'Planning comes before the other functions, so it is the **primary** function. Owners and shift heads both do it, so it is **pervasive**. It works with facts and thought, so it is **intellectual**. It always involves a **choice**: with only one road there is nothing to plan. And since the future may surprise us, a good plan is **flexible**.',
      '',
      'It has limits too. A plan takes time and money, rests on forecasts that may fail, and can make people rigid. A plan made without those who must carry it out is often resisted.',
    ].join('\n'),
  },
  {
    type: 'steps',
    title: 'Worked example: the eight steps for a second bakery',
    steps: [
      { title: 'Study the opportunities', md: 'A new housing colony has 900 families and no bakery.' },
      { title: 'Set the objectives', md: 'Sell 300 loaves a day there within a year.' },
      { title: 'Fix the planning premises', md: 'Assume that flour stays near ₹ 40 a kg and that no big chain moves in.' },
      { title: 'List the alternatives', md: 'Rent a shop, run a van or supply through grocers.' },
      { title: 'Evaluate the alternatives', md: 'Compare the cost, risk and reach of the three.' },
      { title: 'Choose the best alternative', md: 'The van reaches most families for the least money.' },
      { title: 'Put the plan into action', md: 'Buy the van, hire a driver and fix the route and dates.' },
      { title: 'Review the plan', md: 'After three months compare sales with 300 loaves and adjust the route.' },
    ],
  },
  {
    type: 'table',
    table: {
      caption: 'Kinds of plans at the bakery',
      head: ['Plan', 'Use', 'Example'],
      rows: [
        ['Policy', 'Standing', 'Give old customers credit where it seems safe'],
        ['Procedure', 'Standing', 'Weigh, mix, rest, bake and cool, in that order'],
        ['Rule', 'Standing', 'No one enters the kitchen without a cap'],
        ['Budget', 'Single-use', 'Expected cost of ₹ 6,00,000 for the van this year'],
        ['Project', 'Single-use', 'Set up the van service by 1 July'],
      ],
    },
  },
  {
    type: 'why',
    md: [
      '**Why do managers settle for “good enough”?**',
      'A perfect choice needs every option, every result and endless time. Real managers have a few options, partial facts and a deadline. So they stop at the first option that meets their needs. This is called **bounded rationality**: the choice is sensible, but within limits. Searching has a cost, and beyond a point more search costs more than it saves.',
    ].join('\n'),
  },
  {
    type: 'text',
    md: [
      '**Deciding**',
      'A decision is a choice among alternatives. A **programmed** decision has a ready routine, such as reordering flour when ten bags are left. A **non-programmed** decision is new and needs fresh thought, such as what to do if the oven maker closes down.',
      '',
      'The process has five steps: diagnose the problem, develop alternatives, evaluate them, select one, then implement it and follow up. If the diagnosis is wrong, the other steps cannot save the decision.',
      '',
      'What is known about results matters. Under **certainty** the result is known. Under **risk** the chances are known. Under **uncertainty** even the chances are unknown. Under **conflict** the result depends on a rival. Under risk, weigh each result by its chance: a 60% chance of ₹ 1,00,000 and a 40% chance of ₹ 50,000 give an expected profit of ₹ 60,000 + ₹ 20,000 = ₹ 80,000.',
    ].join('\n'),
  },
  {
    type: 'check',
    question: mcq('lesson:M02:01', 'c3', 'easy', 'A bakery states: “Nobody may enter the kitchen without a cap.” Which kind of plan is this?', 'b', 'Rule', [
      ['Policy', 'Took an order for a guide.', 'A policy leaves room for judgment; this order leaves none.'],
      ['Procedure', 'Took one order for a series of steps.', 'A procedure sets out steps in order.'],
      ['Project', 'Took a lasting order for a one-time job.', 'The order applies every day.'],
    ], 'Is any judgment allowed?', 'An exact order that allows no choice is a rule.'),
  },
];

// ---------------------------------------------------------------- cards

const cards: Card[] = [
  card('c1', 'What is planning?', 'Deciding in advance what to do, how and when, by choosing among courses of action.', 'Fixing in March how many school bags to make for June.', 'Taking a guess or a wish for a plan.'),
  card('c1', 'Features of planning', 'Primary, goal-oriented, intellectual, pervasive, continuous, flexible, and always a choice among alternatives.', 'A foreman’s job list for tomorrow is planning too.', 'Thinking that only the top level plans.'),
  card('c1', 'Limits of planning', 'It costs money and time, rests on forecasts, can become rigid, and fails if people are left out or the planner lacks skill.', 'A plan built on good rain fails in a drought.', 'Blaming rigidity when the real fault is a wrong forecast.'),
  card('c2', 'Steps of planning', 'Opportunities, objectives, premises, list alternatives, evaluate, choose, act, review.', 'Listing three delivery routes comes before comparing them.', 'Setting premises before the objective.'),
  card('c2', 'Top-down and bottom-up planning', 'Top-down: the top plans and others carry out. Bottom-up: plans start with supervisors and rise for approval.', 'A head office that sends finished plans to branches is top-down.', 'Looking at who approves and not at where the plan begins.'),
  card('c2', 'Composite and team planning', 'Composite: broad limits from the top, drafts from below. Team: a chosen group drafts plans for the chief executive.', '“Grow by 8%; send us your drafts” is composite.', 'Calling every shared plan a team plan.'),
  card('c3', 'Standing and single-use plans', 'Standing plans guide repeated work: policies, procedures, rules. Single-use plans end with their purpose: budgets, projects, schedules.', 'A refund procedure is standing; the plan for one trade fair is single-use.', 'Calling a yearly budget standing because a new one is made each year.'),
  card('c3', 'Policy, procedure and rule', 'A policy guides and leaves room for judgment. A procedure lists steps in order. A rule orders one act with no choice.', '“Prefer local suppliers” is a policy; “no smoking” is a rule.', 'Calling a rule a policy.'),
  card('c4', 'Planning premises', 'Assumptions about the conditions in which the plan will work.', '“The tax rate will stay the same” is a premise.', 'Taking a goal or a task for a premise.'),
  card('c4', 'Controllable, semi-controllable, uncontrollable', 'The firm decides the first, influences the second and has no power over the third.', 'Own credit terms; share of the market; earthquakes.', 'Calling market share fully controllable.'),
  card('c4', 'Tangible and intangible premises', 'Tangible premises can be measured, such as machine hours. Intangible ones cannot, such as morale or reputation.', '900 units a day is tangible; high spirits are intangible.', 'Leaving out intangible premises because they have no number.'),
  card('c5', 'Programmed and non-programmed decisions', 'Programmed: repeated, with a set routine. Non-programmed: new and unusual, needing fresh study.', 'Granting casual leave; reacting to a ban on the product.', 'Thinking that “programmed” means made by a computer.'),
  card('c5', 'Policy and operating decisions', 'Policy decisions come from the top and bind the firm. Operating decisions carry them out.', 'The board grants a bonus; a clerk works it out.', 'Judging by the sum of money and not by the nature of the choice.'),
  card('c5', 'Organisational and personal decisions', 'Organisational: made in an official role and open to delegation. Personal: made as an individual and not open to delegation.', 'Signing an order for steel; choosing to retire.', 'Calling every choice made by a manager organisational.'),
  card('c6', 'Steps of decision-making', 'Identify and diagnose, develop alternatives, evaluate, select, implement and follow up.', 'Finding that late delivery, not price, hurts sales is diagnosis.', 'Jumping to solutions before finding the cause.'),
  card('c6', 'Bounded rationality', 'People decide sensibly within limits of time, facts and thinking power, so they accept a good-enough option.', 'Buying the first van that meets every basic need.', 'Reading it as choosing at random.'),
  card('c7', 'Certainty, risk, uncertainty, conflict', 'Result known; chances known; chances unknown; result depends on a rival.', 'Fixed deposit; 70% chance of rain; a new kind of product; a price war.', 'Using risk and uncertainty as one word.'),
  card('c7', 'Matching technique to problem', 'Limited resources: linear programming. Waiting lines: queuing. Rivals: game theory. Options drawn as branches with their chances: decision tree. Trial on a model: simulation. Projects: CPM and PERT. New ideas: brainstorming.', 'How many counters to open is a queuing problem.', 'Choosing a technique by its name and not by the key fact in the problem.'),
];

// ---------------------------------------------------------------- hand-written questions

const handwritten: McqQuestion[] = [
  mcq(hw(1), 'c3', 'easy', 'A college prepares a plan for its golden jubilee week. When the week ends, the plan will be of no further use. What kind of plan is it?', 'd', 'A single-use plan', [
    ['A standing plan', 'Took it for a plan used again.', 'A standing plan guides repeated work; this one ends with the week.'],
    ['A rule', 'Took a whole plan for one order.', 'A rule orders a single act and lasts.'],
    ['A policy', 'Took it for a general guide.', 'A policy guides decisions for years.'],
  ], 'Will it be used again?', 'A plan that is used up when its event is over is single-use.'),
  mcq(hw(2), 'c4', 'medium', 'A tea exporter plans on three assumptions: its own packing speed, the goodwill of its workers’ union, and the exchange rate. Which list classes them in that order?', 'a', 'Controllable, semi-controllable, uncontrollable', [
    ['Controllable, uncontrollable, semi-controllable', 'Swapped the last two.', 'The firm can influence its union but not the exchange rate.'],
    ['Semi-controllable, controllable, uncontrollable', 'Swapped the first two.', 'Packing speed is in the firm’s hands; goodwill also depends on the union.'],
    ['Uncontrollable, semi-controllable, controllable', 'Turned the order around.', 'No single exporter can set the exchange rate.'],
  ], 'For each one, ask who decides it.', 'The firm sets its packing speed, influences the union and has no power over the exchange rate.'),
  mcq(hw(3), 'c6', 'medium', 'Complaints rise at a hotel. The manager at once orders new furniture, but guests were unhappy about slow check-in. What should have been done first?', 'c', 'Find the real cause of the complaints', [
    ['Compare the prices of several furniture makers', 'Improved the wrong solution.', 'Better furniture at a better price would still not speed up check-in.'],
    ['Ask the staff to accept the decision', 'Went to implementation.', 'Acceptance cannot rescue a decision that solves the wrong problem.'],
    ['Check after a month whether guests like the furniture', 'Went to the follow-up.', 'The follow-up comes last; the fault lay at the start.'],
  ], 'Which step comes before thinking of solutions?', 'Diagnosis comes first. The cause was slow check-in, not furniture.'),
  mcq(hw(4), 'c7', 'medium', 'A trader can sell stock today for ₹ 5,00,000. Or the trader can wait: from past records there is a 50% chance of ₹ 7,00,000 and a 50% chance of ₹ 4,00,000. By expected value, what is best?', 'b', 'Wait: ₹ 5,50,000 is expected', [
    ['Sell today: waiting could bring only ₹ 4,00,000', 'Looked only at the worst result.', 'Expected value counts both results with their chances.'],
    ['Wait: ₹ 7,00,000 is expected', 'Took the best result as sure.', 'It has only a 50% chance.'],
    ['Sell today: ₹ 3,50,000 is expected from waiting', 'Left out the lower result.', 'The other half of the chance also brings ₹ 4,00,000.'],
  ], 'Weigh each result by its chance.', '50% of ₹ 7,00,000 is ₹ 3,50,000 and 50% of ₹ 4,00,000 is ₹ 2,00,000, which add up to ₹ 5,50,000. That is above ₹ 5,00,000.'),
  mcq(hw(5), 'c2', 'complex', 'Head office tells its branches: “Do not exceed last year’s spending, and aim for growth of about 5%.” Branches draft their own plans, and the two sides settle the final version together. Which approach is this?', 'c', 'Composite', [
    ['Top-down', 'Saw only the limits set by head office.', 'In a top-down approach, branches would receive a finished plan.'],
    ['Bottom-up', 'Saw only the drafts from branches.', 'In a bottom-up approach, head office would give no guidelines first.'],
    ['Team', 'Took joint settlement for a planning team.', 'A team approach gives the task to a small chosen group under the chief executive.'],
  ], 'Look at both directions of flow.', 'Broad limits flow down and drafts flow up, so the approach combines both.'),
  mcq(hw(6), 'c5', 'complex', 'The board decides that no goods will be sold on credit. A branch manager then refuses credit to a customer under that decision. A month later a flood ruins the branch, and the manager must decide what to do with no guide at all. How are the three decisions classed?', 'a', 'Policy; operating; non-programmed', [
    ['Operating; policy; non-programmed', 'Swapped the first two.', 'The board’s decision binds the firm; the branch manager only applies it.'],
    ['Policy; non-programmed; operating', 'Swapped the last two.', 'Refusing credit follows a clear line; the flood has no ready answer.'],
    ['Policy; operating; programmed', 'Missed that the last case is new.', 'A programmed decision needs a routine, and there is none here.'],
  ], 'Who decides, and is there a ready routine?', 'The board sets the policy, the manager carries it out, and the flood is a new problem without a routine.'),
];

// ---------------------------------------------------------------- glossary

const glossary = [
  { term: 'Planning', definition: 'Deciding in advance what is to be done and how.' },
  { term: 'Planning premise', definition: 'An assumption about the conditions in which a plan will work.' },
  { term: 'Standing plan', definition: 'A plan used again and again for the same kind of case, such as a policy, procedure or rule.' },
  { term: 'Single-use plan', definition: 'A plan made for one occasion and dropped when it is over, such as a budget or project.' },
  { term: 'Policy', definition: 'A general guide to decisions that leaves room for judgment.' },
  { term: 'Procedure', definition: 'A fixed series of steps for a repeated task.' },
  { term: 'Programmed decision', definition: 'A repeated decision that has a ready routine.' },
  { term: 'Non-programmed decision', definition: 'A decision on a new or unusual problem that needs fresh study.' },
  { term: 'Bounded rationality', definition: 'Sensible choice within limits of time, facts and thinking power.' },
  { term: 'Expected value', definition: 'The sum of each possible result multiplied by its chance.' },
  { term: 'Brainstorming', definition: 'A group calls out ideas freely and judges them later.' },
  { term: 'Heuristic', definition: 'A rule of thumb that helps to reach a workable answer step by step.' },
];

// ---------------------------------------------------------------- ladder

const idsAt = (...levels: Difficulty[]) => handwritten.filter((q) => levels.includes(q.difficulty)).map((q) => q.id);

const ladder = [
  lessonLevel(T, 1, LEVEL_TITLES[0]),
  cardsLevel(T, 2, LEVEL_TITLES[1]),
  questionLevel(T, 3, 'recognition', LEVEL_TITLES[2], 10, 0.8, { kinds: ['mcq'], difficulty: ['easy'] }),
  questionLevel(T, 4, 'practice', LEVEL_TITLES[3], 8, 0.7, { kinds: ['mcq'], difficulty: ['easy', 'medium'], handwrittenIds: idsAt('easy') }),
  questionLevel(T, 5, 'guided', 'Guided practice', 6, 0.7, { kinds: ['mcq'], difficulty: ['medium'] }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', LEVEL_TITLES[4], 10, 0.7, { kinds: ['mcq'], difficulty: ['medium'], handwrittenIds: idsAt('medium') }),
  questionLevel(T, 7, 'complex', LEVEL_TITLES[5], 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: idsAt('complex') }),
  questionLevel(T, 8, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq'], difficulty: ['easy', 'medium', 'complex'] }),
  // The Foundation exam gives 50 questions an hour: 72 seconds each.
  questionLevel(T, 9, 'challenge', 'Challenge: exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 72 }),
];

export const pack = definePack({
  topic: { id: T, courseId: 'P04', unitId: 'P04-M5', unitTitle: 'Fundamentals of management', title: TITLE, summary: SUMMARY, theory: true },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
