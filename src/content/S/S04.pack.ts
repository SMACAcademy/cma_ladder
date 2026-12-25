/**
 * S04 The balanced scorecard: the topic pack. Paper 12 teaches the four perspectives, lead and lag measures and pay;
 * here the card is a tool of strategy: financial and strategic aims, the steps of building, the map, measures that
 * fit the strategy, progress towards targets, and the card in use.
 */
import { definePack } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';
import { cardMaker, checksOf, theoryLadder, writtenOf, type WrittenQuestion } from './S01.kit';
import { LAUNDRY, MAP_ALT, mapPicture } from './S04.drawing';

const T = 'S04';

const concepts: Concept[] = [
  { id: 'c1', title: 'Financial and strategic objectives', oneLiner: 'One kind names results in money, the other a stronger place in the market. A firm needs both.', links: ['c2'] },
  { id: 'c2', title: 'Why a balanced view', oneLiner: 'The scorecard joins both kinds of aims and links each job with the strategy, from the top down.', links: ['c1', 'c3'] },
  { id: 'c3', title: 'Four perspectives, four questions', oneLiner: 'Owners, customers, inner work, and learning and growth each ask the strategy a question.', links: ['c2', 'c5'] },
  { id: 'c4', title: 'Four steps to a scorecard', oneLiner: 'Intent first, then the design of the card, then the map, and exact metrics last.', links: ['c3', 'c5'] },
  { id: 'c5', title: 'The strategy map', oneLiner: 'Arrows of cause and effect lead from learning through work and customers to the final aim.', links: ['c4', 'c6'] },
  { id: 'c6', title: 'Objective, measure, target, initiative', oneLiner: 'Each line needs all four; the measure must fit the strategy, and progress is read as a share of the way.', links: ['c5', 'c7'] },
  { id: 'c7', title: 'The scorecard in use', oneLiner: 'Pass it down to those who can act, talk about it, and change it when the strategy changes.', links: ['c6', 'c2'] },
];

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c5',
    difficulty: 'easy',
    text: 'Shubhra Laundry proposes one more box for its map: “New sign above the gate”. Nobody can say which box above it would be helped. What should the laundry do with it?',
    hints: ['What does an arrow on the map stand for?'],
    working: 'Every box should help another box above it. This one helps none.',
    explanation: 'What supports no aim of the strategy does not belong on the map. The sign may still be bought, but not as a part of the strategy.',
    choices: [
      ['Put it at the top, as nothing stands above it', 'Took a loose box for the final aim.', 'At the top stands what the whole firm works for.', 'key'],
      ['Draw an arrow to profit, so that it looks complete', 'Drew a link that nobody can explain.', 'An arrow says that one thing leads to another. It must be meant.'],
      'Leave it off the map, as it helps no aim',
      ['Give it a target first, and look for a reason later', 'Turned the order around.', 'Exact figures come last and not first.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'medium',
    text: 'Shubhra Laundry wants fewer mix-ups. At the start there were 30 in 10,000 pieces, now there are 21, and the target is 10. The head says: “We are at 10 ÷ 21, so nearly half-way.” What is the right figure?',
    conventions: ['Progress is the share of the way from the starting level to the target that has been covered.'],
    hints: ['Where did the way begin, and how long is it?'],
    working: 'Whole way: 30 − 10 = 20. Covered: 30 − 21 = 9. 9 ÷ 20 = 45%.',
    explanation: 'The laundry has covered 9 of 20 steps, or 45%. The head’s figure, 48%, leaves out the starting level and is close only by chance.',
    choices: [
      ['30%, as mix-ups fell by 9 from 30', 'Divided by the starting level.', 'The way ends at 10 and not at nil.', 'key'],
      ['55%, as 11 of 20 are still to go', 'Took the part ahead for the part covered.', '55% is what is still to be done.'],
      ['90%, as 9 of 10 have been reached', 'Divided by the target.', 'The target is a level. The way is the distance from 30 to 10.'],
      '45%, as 9 of 20 steps have been made',
    ],
  },
];
const lessonQs = checksOf(T, checks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**Two kinds of objectives**',
      '- **Financial objectives** name results in the accounts: revenue, margin, return, earnings per share, cash flow.',
      '- **Strategic objectives** name a stronger place in the market and better prospects: a larger share, lower unit costs than rivals, new goods before others, deeper know-how, a wider net of dealers.',
      '',
      'A firm needs both. Without enough profit and cash it does not survive. Without a stronger position the profit will not last: this year’s figure can even be raised by saving on training and service, and the bill comes later. Position is an **early sign**, because firms that gain on their rivals tend to earn more in time.',
      '',
      '**The balanced scorecard**, developed by Robert Kaplan and David Norton, joins the two. Paper 12 looks at it as a way to measure and to pay. In short: four perspectives (financial, customer, internal process, learning and growth), measures that **lead** (they show what drives later results) and measures that **lag** (they show a result once it has come about). Here we ask how it carries a **strategy** from the board to each desk. It works from the **top down**: from strategic intent to daily targets.',
    ].join('\n'),
  },
  {
    type: 'steps',
    title: 'Four steps to a scorecard',
    steps: [
      { title: 'Settle the intent', md: 'Vision, mission and strategic intent: who are we, and what do we want to be?' },
      { title: 'Design the card', md: 'Choose the strategies that lead there, and what to watch in each perspective. Four questions help. How should we look to our **owners**? How to our **customers**? At which **work** must we excel? How do we keep our power to **learn and change**?' },
      { title: 'Map the strategy', md: 'Derive the activities and link them by cause and effect.' },
      { title: 'Fix the metrics', md: 'Settle exact figures: how is it measured, which level is wanted, and by when?' },
    ],
  },
  { type: 'diagram', svg: mapPicture(LAUNDRY), alt: MAP_ALT },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'example',
    title: 'Worked example: Shubhra Laundry',
    md: [
      'Shubhra Laundry washes for hospitals. Its vision: no patient shall ever lie on doubtful linen. Its strategy: be the most reliable laundry and not the cheapest. The picture shows its **strategy map**. Read each arrow as “if this gets better, then that will too”.',
      '',
      'Each box then becomes a full line with four parts. The table shows one line for each perspective. The measures fit the strategy: a cheap laundry would watch the cost of soap instead.',
      '',
      '**How far has the laundry come?** Punctual deliveries stood at 80% at the start. They are at 89% now, and the target is 98%. Progress = (89 − 80) ÷ (98 − 80) = 9 ÷ 18 = **50% of the way**. Do not divide 89 by 98: this would give credit for the 80% that were there from the beginning.',
    ].join('\n'),
    table: {
      caption: 'One line for each perspective',
      head: ['Objective', 'Measure', 'Target', 'Initiative'],
      rows: [
        ['More profit per kilogram', 'Profit per kilogram washed', '₹ 4 by March 2028', 'Prices that reward long contracts'],
        ['Hospitals stay for years', 'Contracts renewed', '19 of 20 this year', 'A visit to each hospital every month'],
        ['Linen always on time', 'Deliveries on time', '98% by March', 'A second van for the night'],
        ['Each bag can be traced', 'Bags with a chip', 'All by December', 'Chips and readers at each door'],
      ],
    },
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'text',
    md: [
      '**The card in use**',
      '- **Pass it down.** Each department gets lines that it can influence itself: the drivers watch punctual tours, the staff department watches training. All lines support those above.',
      '- **Talk about it.** The figures are the start of a talk: what is the cause, and what shall we do next?',
      '- **Test the arrows.** An arrow is an assumption. If linen is on time and hospitals still leave, the card has done its work: it shows that the link was wrong.',
      '- **Change it** when the strategy changes. Old measures pull people back to the old strategy.',
      '- **Keep it short.** A few measures in each perspective. A card copied from another firm measures the strategy of that firm.',
      '',
      'Bodies that do not work for profit put their **mission** at the top. Money then stands further down, as a means.',
    ].join('\n'),
  },
  {
    type: 'why',
    md: [
      '**Why do so many strategies stay on paper?**',
      'Because nobody at the counter knows what “be the most reliable” means on a Tuesday morning. The scorecard answers this. It turns the sentence into “leave the yard by 5.10” and shows why it matters: hospitals stay, and the laundry earns enough to go on. People who see this link can act without waiting for orders.',
    ].join('\n'),
  },
];

const card = cardMaker(T);
const cards = [
  card('c1', 'Financial objective', 'An aim about results in money: revenue, margin, return, cash flow.', 'Lift return on capital from 11% to 15%.', 'Taking market share for a financial objective.'),
  card('c1', 'Strategic objective', 'An aim about a stronger place in the market and better prospects.', 'Bring new goods to market before any rival.', 'Thinking that it is less serious as it is not in rupees.'),
  card('c1', 'Why both kinds are needed', 'Money keeps the firm alive. Position decides whether money will come later too.', 'Profit up by 20%, a fifth of the market lost.', 'Buying this year’s profit with next year’s customers.'),
  card('c2', 'Balanced scorecard', 'A method that links financial aims with strategic ones and turns a strategy into measures in four perspectives.', 'Developed by Robert Kaplan and David Norton.', 'Thinking that it drops the financial view.'),
  card('c2', 'Top-down approach', 'The card starts with strategic intent and ends with daily targets.', '“Most reliable” becomes “leave the yard by 5.10”.', 'Collecting figures first and looking for a strategy later.'),
  card('c3', 'Four questions of the scorecard', 'How do we look to owners? To customers? At which work must we excel? How do we keep learning?', 'Teach each worker a second skill: learning.', 'Leaving one question without an answer.'),
  card('c4', 'Four steps of building', 'Intent, design of the card, strategy map, metrics.', 'Mission first, formula last.', 'Beginning with the figures that are easy to get.'),
  card('c5', 'Strategy map', 'A picture that links aims in the four perspectives by cause and effect.', 'Training, clean work, loyal hospitals, profit.', 'Drawing arrows that nobody can explain.'),
  card('c5', 'Arrow on a map', 'An assumption: if this gets better, that will too. It has to be tested.', 'Fewer faults, but no more loyal buyers: the arrow was wrong.', 'Blaming the card for bad news.'),
  card('c5', 'Box without an arrow', 'It supports no aim. Question it or leave it off.', '“New office furniture.”', 'Taking it for the top of the map.'),
  card('c6', 'Four parts of a line', 'Objective, measure, target, initiative.', 'On time; share of parcels; 97% by March; route software.', 'Forgetting the project that will bring the change.'),
  card('c6', 'Measure that fits the strategy', 'It shows whether the firm wins in the way it has chosen.', 'Cheapest seats: minutes on the ground. Comfort: rating of the service.', 'Counting what is easy to count.'),
  card('c6', 'Progress on a line', '(Now − start) ÷ (target − start).', 'From 80 to 89, target 98: 9 ÷ 18 = 50%.', 'Dividing the present level by the target.'),
  card('c6', 'Pace for the rest of the way', 'Distance still to go ÷ periods left.', 'From 69 to 30 in 3 quarters: 13 a quarter.', 'Going on at the pace of the first plan.'),
  card('c7', 'Passing the card down', 'Each unit gets lines that it can influence and that support those above.', 'Dispatch: orders sent out on the day.', 'Measuring drivers by the profit of the firm.'),
  card('c7', 'Card and change of strategy', 'New aims need new measures. Old ones pull back to the old way.', 'From low price to quality: drop “output per hour”.', 'Keeping the card because it is familiar.'),
  card('c7', 'Scorecard without profit as the aim', 'The mission stands at the top, and money is a means.', 'A training trust: leavers in work after two years.', 'Thinking that only firms can use a scorecard.'),
];

const written: WrittenQuestion[] = [
  {
    conceptId: 'c1',
    difficulty: 'easy',
    text: 'The board of Tarang Boats notes four aims. Which of them is a **strategic** objective?',
    hints: ['Three of them can be read from the accounts.'],
    working: 'Cash, margin and dividend stand in the accounts. The lead in silent engines is about the place among rivals.',
    explanation: 'A lead over all rivals in silent engines strengthens the position and the prospects of the firm.',
    choices: [
      ['Hold cash for at least three months of wages', 'Took safety for strategy.', 'It is about financial strength.', 'key'],
      'Lead all rivals in silent engines by 2029',
      ['Raise the margin on boats from 9% to 12%', 'Took a higher figure for a stronger position.', 'Margin is a result in money.'],
      ['Pay a dividend of ₹ 5 on each share', 'Took a promise to owners for strategy.', 'It is about money paid to owners.'],
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'medium',
    text: 'A manager is asked to build a scorecard and begins by listing all figures that the computer already delivers. Why is this the wrong start?',
    hints: ['Which step comes first, and which last?'],
    working: 'Order: intent, design, map, metrics. The manager began with the last step.',
    explanation: 'The figures should follow from the strategy. Whoever starts with what is there measures the past way of working.',
    choices: [
      ['Computers do not deliver figures on customers', 'Looked at the source.', 'They may well do so. The order of the steps is what is wrong.', 'key'],
      ['The list should be made by the auditors', 'Looked at who does it.', 'Auditors would face the same question: which figures matter?'],
      'Metrics come last, after intent, design and map',
      ['Metrics come second, right after the intent', 'Placed the metrics too early.', 'Design and map come in between. Only then is it clear what to measure.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'medium',
    text: 'A line on the card of Tarang Boats reads: “Objective: safer boats. Measure: accidents per 1,000 trips. Target: 1 instead of 4 by next May.” Which part is missing, and what could it be?',
    hints: ['Aim, yardstick, level with a date. What is the fourth part?'],
    working: 'Objective: there. Measure: there. Target with date: there. Initiative: not there.',
    explanation: 'The line does not say what will be done. Training in rescue for all crews would be such a project.',
    choices: [
      'The initiative, such as rescue training for crews',
      ['The measure, such as accidents per 1,000 trips', 'Overlooked what is there.', 'The measure is given in the line.', 'key'],
      ['The target, such as 1 accident by next May', 'Overlooked what is there.', 'Level and date are given in the line.'],
      ['The perspective, such as the name of a manager', 'Mixed up the terms.', 'A perspective is a point of view, and a name is not one.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'complex',
    text: 'Tarang Boats assumes: trained crews → safer trips → more families book → more income. After two years crews are trained, accidents are down from 4 to 1, and as many families book as before. A survey shows that families do not know about the better safety. What follows for the map?',
    hints: ['Which arrow does not hold yet, and why?'],
    working: 'Crews to safety: holds. Safety to bookings: does not hold, as nobody knows of it.',
    explanation: 'Safety can bring families only if they hear of it. The map needs a box for this, such as “families know our record”.',
    choices: [
      ['Take training off the map, as it had no effect', 'Blamed an arrow that holds.', 'Accidents fell from 4 to 1. That is its effect.', 'key'],
      ['Turn the arrows around, as income comes first', 'Changed the direction.', 'Income is the result and not the start.'],
      ['Give up the map, as assumptions can be wrong', 'Threw out the tool.', 'The map showed where the thought was incomplete. That is its use.'],
      'Add a link: families must learn of the better safety',
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'complex',
    text: 'The boat yard of Tarang is judged by one line only: “income from tickets”. The builders shrug: “We never see a ticket.” Their boats often come back from repair late, and trips are cancelled. Which line would suit the yard and still serve the income of the firm?',
    hints: ['What can the yard influence, and how does it lead to tickets sold?'],
    working: 'The yard decides how soon a boat is back. Boats that are back on time mean fewer cancelled trips and more tickets.',
    explanation: 'The yard can influence this line itself, and it supports the income through trips that take place.',
    choices: [
      ['Income from tickets on Sundays, the best day', 'Kept a line that the yard cannot influence.', 'The builders see no more of Sunday tickets than of others.', 'key'],
      'Boats back from repair on the promised day',
      ['Posters printed for the summer season', 'Chose the line of another department.', 'Posters are a matter for sales.'],
      ['Hours that builders spend in the yard', 'Counted presence.', 'Hours do not bring a boat back in time.'],
    ],
  },
];
const handwritten = writtenOf(T, written);

const ladder = theoryLadder(T, {
  lesson: 'from strategy to a line on a card',
  cards: 'aims, map, lines and use',
  know: { title: 'Know the ideas', from: ['pick-financial-or-strategic', 'true-of-the-balanced-view', 'objective-for-a-perspective', 'which-step-of-building', 'what-the-line-lacks'] },
  easy: [1],
  guided: { title: 'Map and measures, step by step', from: ['missing-link-on-the-map', 'measure-that-fits-the-strategy', 'share-of-the-way-to-target', 'pace-for-the-rest-of-the-way'], hw: [2] },
  first: { title: 'Views and links', from: ['perspective-left-out', 'tf-balanced-view', 'missing-link-on-the-map', 'true-of-strategy-maps', 'which-step-of-building'] },
  second: { title: 'Lines, progress and use', from: ['measure-that-fits-the-strategy', 'share-of-the-way-to-target', 'pace-for-the-rest-of-the-way', 'whose-line-is-it', 'what-the-line-lacks'], hw: [3] },
  hard: [4, 5],
});

const glossary = [
  { term: 'Balanced scorecard', definition: 'A method that turns a strategy into objectives and measures in four perspectives and links financial with strategic aims.' },
  { term: 'Financial objective', definition: 'An aim about results in money, such as profit, return or cash flow.' },
  { term: 'Strategic objective', definition: 'An aim about a stronger place in the market and better prospects.' },
  { term: 'Perspective', definition: 'One of the four points of view of a scorecard: financial, customer, internal process, learning and growth.' },
  { term: 'Strategy map', definition: 'A picture of the aims of a firm, linked by arrows of cause and effect.' },
  { term: 'Measure', definition: 'The figure by which progress towards an objective is read.' },
  { term: 'Target', definition: 'The level of a measure that is to be reached by a date.' },
  { term: 'Initiative', definition: 'A project that is meant to move a measure towards its target.' },
  { term: 'Metric', definition: 'A measure with an exact rule for how it is worked out.' },
  { term: 'Strategic intent', definition: 'What the firm firmly wants to become; the starting point of the scorecard.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P09',
    unitId: 'P09-M8',
    unitTitle: 'Introduction to strategic management',
    title: 'The balanced scorecard',
    summary:
      'Financial and strategic objectives and why a firm needs both; the balanced scorecard as a bridge from strategy to daily work; the four steps of building it; the strategy map; measures that fit the strategy and progress towards a target; and the card in use.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
