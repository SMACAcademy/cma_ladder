/**
 * T20 Lean operations and just in time: the topic pack. Value and waste, the seven wastes, pull instead of push, takt time and the
 * time through the works, kanban cards, small lots and short set-ups, the tools of lean work, and suppliers, gains and limits.
 */
import { cardsNeeded, flowTime, lotTime, taktSeconds } from '@/engine/operations/lean';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';
import { lineChart } from './T02.drawing';

const T = 'T20';

const concepts: Concept[] = [
  { id: 'c1', title: 'Value and waste', oneLiner: 'Find what the customer pays for, and cut the rest.', links: ['c2', 'c4'] },
  { id: 'c2', title: 'Seven wastes', oneLiner: 'Too much, waiting, transport, needless work, stock, movement, faults.', links: ['c1', 'c7'] },
  { id: 'c3', title: 'Just in time: pull, not push', oneLiner: 'A need starts the work, and not a forecast.', links: ['c5', 'c8'] },
  { id: 'c4', title: 'Takt and flow', oneLiner: 'One unit every so many seconds, and no waiting between steps.', links: ['c1', 'c6'] },
  { id: 'c5', title: 'Kanban cards', oneLiner: 'As many boxes as are used up in one round, and no more.', links: ['c3', 'c6'] },
  { id: 'c6', title: 'Small lots and short set-ups', oneLiner: 'Short set-ups allow small lots. Small lots cut stock and time.', links: ['c4', 'c5'] },
  { id: 'c7', title: 'Tools of lean work', oneLiner: 'Order, mistake-proofing, signals, small steps, levelling, upkeep.', links: ['c2', 'c6'] },
  { id: 'c8', title: 'Suppliers, gains and limits', oneLiner: 'Few, near and sure suppliers. Little stock also means little cover.', links: ['c3', 'c7'] },
];

// ---------------------------------------------------------------- the worked example: a works for school bags

export const BAGS = { minutes: 450, demand: 500, perHour: 120, hours: 2, safety: 25, box: 50, lot: 10, stations: 4 };
export const TAKT = taktSeconds(BAGS.minutes, BAGS.demand);
export const CARDS = cardsNeeded(BAGS.perHour, BAGS.hours, BAGS.safety, BAGS.box);
export const AS_LOT = lotTime(BAGS.lot, BAGS.stations, 1);
export const ONE_BY_ONE = flowTime(BAGS.lot, BAGS.stations, 1);

/** Bags finished at the last of four stations, minute by minute. */
const finished = (first: number): [number, number][] => [[0, 0], [first - 1, 0], [first - 1 + BAGS.lot, BAGS.lot], [44, BAGS.lot]];
const picture = lineChart({
  x: { from: 0, to: 44, ticks: [[10, '10'], [20, '20'], [30, '30'], [40, '40']], title: 'Minutes since the start' },
  y: { from: 0, to: 12, ticks: [[5, '5'], [10, '10']], title: 'Bags finished' },
  curves: [
    { points: finished(BAGS.stations), thick: true, name: { text: 'One by one', at: [10, 10.8] } },
    { points: finished(AS_LOT - BAGS.lot + 1), dashed: true, name: { text: 'As one lot', at: [23, 5] } },
  ],
});

const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c2',
    difficulty: 'easy',
    text: 'A works makes 800 bags a day because the machines are there. Only 500 are sold. Which waste comes first, and brings others with it?',
    hints: ['Where do the other 300 bags go?'],
    working: '300 bags a day too many. They have to be moved, stored, counted and perhaps thrown away.',
    explanation: 'Making too much. Stock, transport, searching and hidden faults follow from it.',
    choices: [
      ['Waiting, as the bags wait for buyers', 'Named a result.', 'They wait because they were made without need.', 'key'],
      ['Faults, as some of the bags will be damaged', 'Named a possible result.', 'Without the 300 bags, nothing could be damaged.'],
      'Making too much',
      ['None, as the machines are well used', 'Took use for value.', 'A machine that makes unsold goods costs more than one that stands still.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'medium',
    text: 'In the loop with 6 cards, a new trolley cuts the round of a card from 2 hours to 1 hour. How many cards are needed now?',
    hints: ['How many buckles are used up in one hour, with 25% to spare?'],
    working: '120 × 1 × 1.25 = 150 buckles. 150 ÷ 50 = 3 boxes.',
    explanation: 'Three. In half the time, half as many buckles are used up. So the stock may fall by half too.',
    choices: [
      ['12, as the boxes go round twice as often', 'Turned the relation round.', 'A quicker round needs fewer boxes on the way.', 'key'],
      '3, as only half as many buckles are used up in a round',
      ['6, as the demand has not changed', 'Looked at demand only.', 'What counts is the demand during one round.'],
      ['2, as 120 ÷ 50 is a little more than two', 'Left out the margin and rounded down.', 'With 25% to spare, 150 buckles are needed.'],
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**Twenty minutes of work in six days**',
      'A school bag needs 20 minutes of cutting, sewing and packing. But it stays in the works for six days. What happens in the rest of the time? It lies, waits, is carried and is counted. No customer pays for that.',
      '',
      '**Lean operations** ask of each step: does it add **value**? The rest is **waste**. The idea grew in Japanese car making, where money and space were short. Five principles lead the way:',
      '- **Value:** what does the customer pay for?',
      '- **Value stream:** what are all the steps, useful or not?',
      '- **Flow:** let the work move on without stops.',
      '- **Pull:** make only what the next step needs.',
      '- **Perfection:** begin again. There is always some waste left.',
      '',
      'In practice, this means teams that answer for their own work, machines set up **by product or in cells** and not by kind, faultless goods as the aim, and supply **just in time**.',
    ].join('\n'),
  },
  {
    type: 'table',
    table: {
      caption: 'Seven wastes, and a first step against each',
      head: ['Waste', 'In the bag works', 'First step'],
      rows: [
        ['Making too much (overproduction)', '800 bags made, 500 sold', 'Make at the pace of demand'],
        ['Waiting', 'Sewers wait for zips', 'Level the work, call for parts in time'],
        ['Transport', 'Cloth crosses the yard three times', 'Set the machines side by side'],
        ['Needless processing (over-processing)', 'A seam that nobody sees is sewn twice', 'Ask what the buyer needs'],
        ['Stock (inventory)', 'Buckles for five months', 'Order less, but more often'],
        ['Movement (motion)', 'Forty steps to the scissors', 'Put tools within reach'],
        ['Faults (defects)', 'Straps sewn on the wrong way', 'A template that fits in one way only'],
      ],
    },
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'example',
    title: 'Worked example: pace, cards and lots',
    md: [
      `**1. Takt time.** The works has ${BAGS.minutes} minutes a day after breaks, and ${BAGS.demand} bags are needed. ${BAGS.minutes} × 60 ÷ ${BAGS.demand} = **${TAKT} seconds**. Every ${TAKT} seconds, a bag has to be ready: neither later nor sooner.`,
      '',
      `**2. Kanban cards.** The sewers use ${BAGS.perHour} buckles an hour. It takes ${BAGS.hours} hours until an empty box comes back full. A box holds ${BAGS.box}, and ${BAGS.safety}% are added for safety.`,
      `${BAGS.perHour} × ${BAGS.hours} × 1.25 = 300 buckles. 300 ÷ ${BAGS.box} = **${CARDS} cards**, one for each box. More than 300 buckles can never lie about.`,
      '',
      `**3. Lots of ten or one by one.** Four stations need one minute each. If ten bags always wait for each other, the order takes 4 × 10 = **${AS_LOT} minutes**. If each bag moves on at once, the first is ready after 4 minutes, and the other nine follow minute by minute: **${ONE_BY_ONE} minutes**.`,
    ].join('\n'),
  },
  {
    type: 'diagram',
    svg: picture,
    alt: 'Finished bags against minutes since the start, for ten bags and four stations. One by one, the first bag is ready after 4 minutes and the tenth after 13. As one lot, nothing is finished until minute 30, and the tenth bag is ready after 40 minutes.',
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'text',
    md: [
      '**Just in time: pull, not push**',
      'With **push**, a plan says what is made, and each station passes it on. With **pull**, the use of a part starts the making of the next one. The signal is the **kanban**: a card, or simply an empty box. **Just in time** (JIT) means the right part, in the right number, at the right moment.',
      '',
      '**What JIT aims at:** only what customers want, only as fast as they use it, faultless, in the shortest time, without extras, without waste, and in a way that lets people grow in their work. A firm that reaches this has an advantage that rivals cannot copy quickly.',
      '',
      '**What JIT needs**',
      '- **Short set-ups.** Only then do small lots pay. Tools are laid ready while the machine still runs.',
      '- **A level mix:** some of each kind every day (**heijunka**).',
      '- **Sound parts.** A device that rules out a mistake is called **poka-yoke**. A lamp that calls for help is an **andon**.',
      '- **Machines that run.** Operators clean, oil and check them (**total productive maintenance**).',
      '- **Order at the workplace (5S):** sort, set in order, shine, standardise, sustain.',
      '- **People who improve** their own work in small steps (**kaizen**).',
      '- **Few suppliers,** near and sure, who know the plan of the coming weeks.',
    ].join('\n'),
  },
  {
    type: 'why',
    md: [
      '**Why should the stock fall slowly?**',
      'Stock is like water in a river. It covers the rocks: late trucks, breakdowns, faults, long set-ups. If the water is let out at once, the boat runs aground.',
      '- So take out **one card**, see what goes wrong, and remove the cause. Then take out the next.',
      '- **Gains:** less money in stock, less space, a shorter wait for customers, faults that are seen at once.',
      '- **Limits:** sharp seasons, long roads and parts that nobody else can make. There, some stock is wise.',
      '- If the supplier keeps the stock instead, nothing is won. Its cost comes back in the price.',
    ].join('\n'),
  },
];

// ---------------------------------------------------------------- cards

const card = cardMaker(T);

const cards = [
  card('c1', 'Lean operations', 'Giving customers what they value, with as little waste as possible.', 'A bag in one day instead of six.', 'Taking lean for a way to dismiss people.'),
  card('c1', 'Five principles of lean work', 'Value, value stream, flow, pull, perfection.', 'Ask, list, let it move, wait for the call, begin again.', 'Improving single steps without a look at the whole path.'),
  card('c1', 'Waste (muda)', 'All that costs something and adds nothing for the customer.', 'Carrying cloth across the yard.', 'Thinking of scrap only.'),
  card('c2', 'Seven wastes', 'Making too much, waiting, transport, needless processing, stock, movement, faults.', '800 made, 500 sold.', 'Mixing up transport (goods) and movement (people).'),
  card('c2', 'Why is making too much the worst waste?', 'It causes others: stock, transport, searching, hidden faults.', '300 bags too many a day need a hall.', 'Praising the machine that never stops.'),
  card('c3', 'Just in time', 'The right part, in the right number, at the right moment.', 'Seats arrive an hour before they are fitted.', 'Being early: that is waste too.'),
  card('c3', 'Push or pull?', 'Push: a plan starts the work. Pull: the use of a part starts it.', 'Monthly plan – empty box.', 'Calling every quick delivery “pull”.'),
  card('c3', 'What does just in time aim at?', 'Only what customers want, as fast as they use it, faultless, in the shortest time, without extras or waste, with people who grow in their work.', '528 bottles needed, 528 made.', 'Thinking of low stock only.'),
  card('c4', 'Takt time', 'Time available ÷ units demanded.', '450 × 60 ÷ 500 = 54 seconds.', 'Forgetting to take off the breaks.'),
  card('c4', 'Time in the works', 'Units in process ÷ output a day.', '3,000 bags ÷ 500 a day = 6 days.', 'Hoping that faster machines will shorten it, while the piles remain.'),
  card('c5', 'Kanban', 'A signal that calls for one more box: a card, a lamp, or an empty box.', 'Two boxes of bandages: the empty one is the order.', 'Making a box without a card.'),
  card('c5', 'Number of cards', 'Demand an hour × hours of a round × (1 + margin) ÷ parts in a box, rounded up.', '120 × 2 × 1.25 ÷ 50 = 6.', 'Rounding down.'),
  card('c6', 'Why do set-ups come before small lots?', 'With long set-ups, small lots would eat up the hours of the machine.', '4 hours a change: 8,000 at a time. 10 minutes: 500.', 'Ordering small lots and leaving the set-up as it is.'),
  card('c6', 'A lot or one by one?', 'Lot: units × stations × minutes. One by one: (units + stations − 1) × minutes.', '40 or 13 minutes for ten bags.', 'Leaving out the way of the first unit.'),
  card('c7', '5S', 'Sort, set in order, shine, standardise, sustain.', 'Each tool in its painted shape.', 'Stopping after the great cleaning day.'),
  card('c7', 'Poka-yoke', 'A device that makes a mistake impossible or shows it at once.', 'A plug that fits in one way only.', 'Asking people to be more careful instead.'),
  card('c7', 'Kaizen and andon', 'Kaizen: many small improvements by all. Andon: a signal that calls for help.', 'A table moved by a metre – a yellow lamp.', 'Punishing those who stop the line.'),
  card('c7', 'Heijunka', 'Levelling: some of each kind every day, at an even pace.', 'A, B, A, C and not all of A first.', 'Making equal numbers of all kinds, whatever the demand.'),
  card('c8', 'What does JIT ask of suppliers?', 'Sound parts, small and frequent loads, near and sure. In return: long contracts and an open plan.', 'Four loads a day from the next town.', 'Changing suppliers each year for the lowest price.'),
  card('c8', 'Where are the limits of JIT?', 'Sharp seasons, long roads, parts from a single source.', 'Kites before the festival.', 'Cutting all stocks at once.'),
];

// ---------------------------------------------------------------- hand-written questions

const written: WrittenQuestion[] = [
  {
    conceptId: 'c3',
    difficulty: 'easy',
    text: 'In a canteen, a new tray of rice is cooked when the last tray but one is taken from the counter. What kind of system is this?',
    hints: ['What starts the work: a plan or a need?'],
    working: 'The use of a tray is the signal for the next one.',
    explanation: 'A pull system. Use starts the work, and never more than a few trays are ready.',
    choices: [
      ['A push system, as rice is ready before a guest asks for it', 'Looked at the tray, not at the signal.', 'A small stock is part of a pull system too. What counts is what starts the next tray.', 'key'],
      'A pull system, as the use of a tray starts the next one',
      ['A forecast, as the cook knows when guests will come', 'Added something to the case.', 'No forecast is needed: the gap on the counter tells the cook.'],
      ['A project, as each tray has a beginning and an end', 'Took a word from another topic.', 'Rice is cooked again and again.'],
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'medium',
    text: 'The takt time is 54 seconds. A station needs 60 seconds for a bag. What follows?',
    hints: ['How many bags can this station make in the day of 450 minutes?'],
    working: '450 × 60 ÷ 60 = 450 bags. Needed: 500.',
    explanation: 'The station falls 50 bags a day behind the demand. Some of its work has to be moved to others or left out.',
    choices: [
      ['Nothing, as six seconds are within the usual limits', 'Overlooked the sum.', 'Six seconds for each bag add up to 50 bags a day.', 'key'],
      ['The other stations have to slow down to 60 seconds for good', 'Bent demand to the station.', 'Then customers would wait for 50 bags every day.'],
      'It makes only 450 of 500 bags a day, so some of its work has to go',
      ['The takt time has to be raised to 60 seconds for the works', 'Changed the measure.', 'Takt time comes from demand and time. No station can choose it.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'medium',
    text: 'A set-up takes 60 minutes. Films show that for 42 minutes people fetch, clean and warm tools, and could do so while the machine runs. How long would the machine stand still, and how many times as many set-ups fit into the same hours?',
    hints: ['Which minutes really need the machine to stand still?'],
    working: '60 − 42 = 18 minutes. 60 ÷ 18 = 3.33.',
    explanation: '18 minutes, and about 3.3 times as many set-ups. The work is the same, but most of it is done beforehand.',
    choices: [
      ['42 minutes, and about 1.4 times as many', 'Took the wrong part.', 'The 42 minutes are the ones that move out of the standstill.', 'key'],
      ['18 minutes, and about 1.4 times as many', 'Divided by the wrong figure.', '60 ÷ 42 is 1.43. The machine now stands still for 18 minutes.'],
      ['60 minutes, and as many as before', 'Overlooked the point.', 'People work as long as before, but the machine stands still for less time.'],
      '18 minutes, and about 3.3 times as many',
    ],
  },
  {
    conceptId: 'c8',
    difficulty: 'complex',
    text: 'Just in time would save ₹ 14 lakh a year on stock and space. More loads would cost ₹ 5 lakh. Twice a year, a late truck would stop the works for a day, at ₹ 3 lakh a day. A small stock of the critical part would cost ₹ 1 lakh a year and prevent both stops. What is best?',
    hints: ['Work out the gain with and without the small stock.'],
    working: 'Without: 14 − 5 − 2 × 3 = 3 lakh. With: 14 − 5 − 1 = 8 lakh.',
    explanation: 'Just in time with a small stock of the critical part. It gains ₹ 8 lakh a year, and without this stock only ₹ 3 lakh.',
    choices: [
      ['Just in time without any stock, which gains ₹ 9 lakh', 'Forgot the stops.', 'Two stops cost ₹ 6 lakh, so only ₹ 3 lakh remain.', 'key'],
      ['No just in time, as stops cost more than it saves', 'Compared the wrong figures.', 'Even with two stops, ₹ 3 lakh would be gained.'],
      'Just in time with the small stock, which gains ₹ 8 lakh',
      ['Just in time with the small stock, which gains ₹ 2 lakh', 'Counted the stops as well.', 'The small stock prevents them.'],
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'complex',
    text: 'In a month, a works stopped its line 48 times by the cord. The head of a sister works is proud: “Ours was stopped only twice.” Both have about 3% faults at the final check. What would you ask first?',
    hints: ['What does it mean if there are faults, but nobody stops the line?'],
    working: 'With the same share of faults, two stops mean that faults are passed on without being shown.',
    explanation: 'Why do people there not pull the cord? With 3% faults, two stops show silence and not quality.',
    choices: [
      ['How the first works can bring its 48 stops down to two', 'Took few stops for good quality.', 'Stops should become fewer because causes are removed, and not because nobody pulls.', 'key'],
      ['Which workers have pulled the cord most often, and why', 'Made it a matter of blame.', 'Whoever is blamed will not pull again.'],
      ['Whether the cord is needed at all, if faults are the same', 'Gave up the tool.', 'It has shown 48 causes that can now be worked on.'],
      'Why people in the sister works do not pull the cord',
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

// ---------------------------------------------------------------- ladder

const ladder = [
  lessonLevel(T, 1, 'Lesson: twenty minutes of work in six days'),
  cardsLevel(T, 2, 'Cards: wastes, cards and tools'),
  questionLevel(T, 3, 'recognition', 'Which waste is it?', 10, 0.8, {
    templateIds: ['T20.kind-of-waste', 'T20.true-lean', 'T20.true-just-in-time', 'T20.terms-and-meanings'],
    handwrittenIds: hwIds(T, 1),
  }),
  questionLevel(T, 4, 'practice', 'Takt, cards and the five S', 10, 0.7, {
    templateIds: ['T20.takt-time', 'T20.most-stock-in-a-loop', 'T20.which-of-the-five', 'T20.kind-of-waste'],
  }),
  questionLevel(T, 5, 'guided', 'Principles, flow and kanban', 10, 0.7, {
    templateIds: ['T20.principle-of-lean', 'T20.number-of-cards', 'T20.share-of-useful-time', 'T20.tf-small-lots'],
    handwrittenIds: hwIds(T, 2),
  }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Tools, set-ups and suppliers', 10, 0.7, {
    templateIds: ['T20.tool-of-lean', 'T20.how-often-each-kind', 'T20.days-in-the-works', 'T20.true-cards', 'T20.true-suppliers-and-limits'],
    handwrittenIds: hwIds(T, 3),
  }),
  questionLevel(T, 7, 'medium', 'All of it, at medium level', 10, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['medium'] }),
  questionLevel(T, 8, 'complex', 'Cases: where is the waste?', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 4, 5) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 150 }),
];

const glossary = [
  { term: 'Lean operations', definition: 'A way of working that gives customers value with as little waste as possible.' },
  { term: 'Waste', definition: 'All that costs something and adds nothing for the customer.' },
  { term: 'Value stream', definition: 'All steps, useful or not, from the order to the delivery.' },
  { term: 'Just in time', definition: 'Making and bringing what is needed, when it is needed, in the number needed.' },
  { term: 'Push system', definition: 'A system in which a plan or forecast starts the work.' },
  { term: 'Pull system', definition: 'A system in which the use of a part starts the making of the next one.' },
  { term: 'Kanban', definition: 'A card or other signal that calls for one more box of parts.' },
  { term: 'Takt time', definition: 'Time available divided by units demanded: the pace at which units have to be ready.' },
  { term: 'Set-up', definition: 'The work of getting a machine ready for another kind of product.' },
  { term: 'Poka-yoke', definition: 'A device that makes a mistake impossible or shows it at once.' },
  { term: 'Kaizen', definition: 'Improvement in many small steps, with everybody taking part.' },
  { term: 'Heijunka', definition: 'Levelling the mix and the volume of production over the days.' },
  { term: 'Andon', definition: 'A lamp, sound or board that shows trouble at once and calls for help.' },
  { term: '5S', definition: 'Sort, set in order, shine, standardise, sustain: five steps to order at the workplace.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P09',
    unitId: 'P09-M4',
    unitTitle: 'Production planning and control',
    title: 'Lean operations and just in time',
    theory: true,
    summary:
      'How a works cuts waste: value and the seven wastes, pull instead of push, takt time, the time through the works, the number of kanban cards, small lots and short set-ups, the tools of lean work, suppliers, and where just in time has its limits.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
