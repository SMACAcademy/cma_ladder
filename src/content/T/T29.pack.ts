/**
 * T29 Spare parts management: the topic pack. What makes spares different, kinds of spares, the service level that pays,
 * stock for a lead time, insurance and capital spares, rotable parts, and running the store.
 */
import { formatRupees as r } from '@/engine/math/money';
import { chanceOfAtLeast, chanceTable, costOfSpares, levelThatPays, sparesWithMachine, stockForLevel } from '@/engine/operations/spares';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';
import { needPicture } from './T29.drawing';

const T = 'T29';

const concepts: Concept[] = [
  { id: 'c1', title: 'What makes spares different', oneLiner: 'The need comes from failures, and a cheap part can stop a dear machine.', links: ['c2', 'c8'] },
  { id: 'c2', title: 'Four kinds of spares', oneLiner: 'Regular, insurance, capital and rotable spares. Each kind asks for its own rule.', links: ['c1', 'c4', 'c5', 'c6', 'c7'] },
  { id: 'c3', title: 'The service level that pays', oneLiner: 'Loss for one too few ÷ (loss for one too few + loss for one too many).', links: ['c4'] },
  { id: 'c4', title: 'Stock for the lead time', oneLiner: 'The smallest number that is enough with the wanted chance. What lies above the average is the buffer.', links: ['c3', 'c2'] },
  { id: 'c5', title: 'Insurance spares', oneLiner: 'Compare the price with chance × loss that the spare avoids.', links: ['c2', 'c6'] },
  { id: 'c6', title: 'Capital spares', oneLiner: 'Buy one more as long as the chance of needing it × the loss without it is not below its price.', links: ['c5', 'c2'] },
  { id: 'c7', title: 'Rotable spares', oneLiner: 'They go round: machine, workshop, shelf, machine. A shorter round needs fewer of them.', links: ['c2', 'c8'] },
  { id: 'c8', title: 'Running the store', oneLiner: 'One code for each part, records of use, news of every change, and no dead stock.', links: ['c1', 'c7'] },
];

// ---------------------------------------------------------------- worked figures

/** Seals of filling machines: four are needed on average until the next delivery. */
export const SEALS = { mean: 4, few: 5400, many: 600 } as const;
export const UP_TO = chanceTable(SEALS.mean, 9);
export const LEVEL = levelThatPays(SEALS.few, SEALS.many);
export const STOCK = stockForLevel(UP_TO, LEVEL);

/** Spare gears bought with a press: chances that exactly 0 to 4 are needed in its life. */
export const GEARS = { chances: [0.45, 0.3, 0.15, 0.07, 0.03], price: 200_000, loss: 1_200_000 } as const;
export const NUMBER = sparesWithMachine(GEARS.chances, GEARS.price, GEARS.loss);
export const TAIL = [1, 2, 3, 4].map((n) => chanceOfAtLeast(GEARS.chances, n));
export const TOTAL = [0, 1, 2, 3, 4].map((n) => Math.round(costOfSpares(GEARS.chances, n, GEARS.price, GEARS.loss)));

const pct = (p: number) => `${Math.round(1000 * p) / 10}%`;
const plain = (x: number) => r(Math.round(x)).replace('₹ ', '');
const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c4',
    difficulty: 'medium',
    text: 'In the example of the seals, a clerk suggests a stock of 4, “because 4 are needed on average”. How often would the seals run out?',
    hints: ['With what chance are at most 4 needed?'],
    working: 'At most 4 needed: 62.9%. More than 4: 100% − 62.9% = 37.1%.',
    explanation: 'In about 37 of 100 lead times, more than 4 seals are needed. The average need alone is a poor stock.',
    choices: [
      ['Never, as the average need is covered', 'Took the average for the highest need.', 'In many periods the need is above its average.', 'key'],
      ['In about 63 of 100 lead times', 'Gave the cases in which the stock is enough.', '62.9% is the chance that at most 4 are needed.'],
      'In about 37 of 100 lead times',
      ['In about 5 of 100 lead times', 'Read the line for a stock of 7.', '100% − 94.9% is the risk with 7 seals in stock.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'medium',
    text: 'In the example of the gears, the maker lowers the price from ₹ 2,00,000 to ₹ 1,00,000 each. How many should be bought with the press now?',
    hints: ['What does the third gear save on average, and the fourth?'],
    working: 'Third gear: 10% × ₹ 12,00,000 = ₹ 1,20,000. Fourth gear: 3% × ₹ 12,00,000 = ₹ 36,000.',
    explanation: 'Three. The third gear saves ₹ 1,20,000 on average, which is now more than its price. The fourth saves only ₹ 36,000.',
    choices: [
      ['Two, as the chances have not changed', 'Overlooked the new price.', 'The rule compares the saving with the price, and the price has fallen.', 'key'],
      'Three, as the third now saves more than it costs',
      ['Four, as four may be needed one day', 'Bought for the rarest case.', 'The fourth saves ₹ 36,000 on average and costs ₹ 1,00,000.'],
      ['Four, as at half the price twice as many can be had', 'Kept the money spent the same.', 'Not the sum spent decides, but what each further gear saves.'],
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**Why are spare parts not like other material?**',
      'The need for steel follows from the plan of production. The need for a **spare part** follows from failures, and nobody knows their dates. A seal for ₹ 50 can stop a line that earns ₹ 50,000 an hour. On the other hand, money lies still in parts that are never used.',
      'The first question for each part is therefore: **what stops without it, how likely is that, and how long does a new one take?** There are four kinds:',
      '- **Regular spares** are cheap and used up all the time: belts, filters, fuses. They need a stock that lasts until the next delivery.',
      '- **Insurance spares** will most likely never be used. They are held because their lack would be a disaster: the main shaft of a mill.',
      '- **Capital spares** are dear, last for years, and are hard to get later. A few are bought together with the machine.',
      '- **Rotable spares** are repaired and used again: engines, pumps, starter motors.',
    ].join('\n'),
  },
  {
    type: 'diagram',
    svg: needPicture(UP_TO, SEALS.mean, STOCK),
    alt: `Bars show how likely it is that 0 to 9 seals are needed until the next delivery. They are highest at 3 and 4. A stock of ${STOCK} covers all bars from 0 to ${STOCK}. The average need of ${SEALS.mean} and a buffer of ${STOCK - SEALS.mean} make up this stock.`,
  },
  {
    type: 'example',
    title: 'Worked example: how many seals should be in stock?',
    md: [
      `Until the next delivery, ${SEALS.mean} seals are needed on average. If one is missing, the firm loses ${r(SEALS.few)}. If one is left over, it loses ${r(SEALS.many)}. The table shows how likely it is that a stock is enough, if failures come by pure chance.`,
      '',
      `**The service level that pays** is the chance of having enough up to which one more seal is worth its cost: ${r(SEALS.few)} ÷ (${r(SEALS.few)} + ${r(SEALS.many)}) = **${pct(LEVEL)}**.`,
      '',
      `**The stock.** 6 seals are enough with a chance of ${pct(UP_TO[6] as number)}, which is below ${pct(LEVEL)}. 7 are enough with ${pct(UP_TO[7] as number)}. So **${STOCK} seals** are needed. If the level lies between two lines, take the higher number.`,
      '',
      `**The buffer stock** is what lies above the average need: ${STOCK} − ${SEALS.mean} = **${STOCK - SEALS.mean} seals**.`,
    ].join('\n'),
    table: { head: ['Seals in stock', 'Chance that they are enough'], rows: UP_TO.slice(3).map((p, i) => [String(i + 3), i + 3 === STOCK ? `**${pct(p)}**` : pct(p)]) },
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'why',
    md: [
      '**Why is a very high service level so dear?**',
      `From 4 to 5 seals, the chance of having enough rises by ${pct((UP_TO[5] as number) - (UP_TO[4] as number))}. From 8 to 9, it rises by only ${pct((UP_TO[9] as number) - (UP_TO[8] as number))}, and the ninth seal costs as much as the fifth. The last ones lie on the shelf nearly all the time. This is worth it only if a missing part does very great harm.`,
    ].join('\n'),
  },
  {
    type: 'example',
    title: 'Worked example: parts that are bought once',
    md: [
      '**Insurance spare.** A shaft breaks in the life of a mill with a chance of 2%, and at most one such failure is counted. It would cost ₹ 3,00,00,000 without a spare and ₹ 50,00,000 with one. The spare saves on average 2% × ₹ 2,50,00,000 = **₹ 5,00,000**. At a price of ₹ 4,00,000 it is worth buying, at ₹ 6,00,000 it is not.',
      '',
      `**Capital spares.** With a press, gears can be bought for ${r(GEARS.price)} each. Later they are not made any more, and each missing gear costs ${r(GEARS.loss)}. An unused gear is worth nothing. The table gives the chances. Judge **one gear after the other**: the second gear is used if at least two are needed.`,
      '',
      `Two gears save more than they cost, the third does not. So **${NUMBER} gears** are bought. The last column proves it: price of all gears + expected loss for missing ones is lowest there.`,
    ].join('\n'),
    table: {
      caption: 'Spare gears for the press (₹)',
      head: ['Gear', 'Chance that exactly so many are needed', 'Chance that this gear is used', 'It saves on average', 'Total cost with so many'],
      rows: GEARS.chances.map((p, k) => [
        k === 0 ? 'None' : String(k), pct(p), k === 0 ? '–' : pct(TAIL[k - 1] as number), k === 0 ? '–' : plain((TAIL[k - 1] as number) * GEARS.loss), k === NUMBER ? `**${plain(TOTAL[k] as number)}**` : plain(TOTAL[k] as number),
      ]),
    },
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'steps',
    title: 'Rotable spares: count the units that are away',
    steps: [
      { title: 'How many leave the machines in a week?', md: 'Each of 60 buses gets another gearbox every 30 weeks: 60 ÷ 30 = 2 a week.' },
      { title: 'How long is each one away?', md: 'Waiting, repair, test and transport back to the shelf take 5 weeks together. Waiting often takes longest.' },
      { title: 'How many are away at any time?', md: '2 × 5 = **10 gearboxes** on average. The firm needs these 10 and a few more for uneven weeks.' },
      { title: 'What if the round gets shorter?', md: 'With 3 weeks, only 2 × 3 = 6 are away, and 4 gearboxes are free. So send faulty units to the workshop on the same day.' },
    ],
  },
  {
    type: 'text',
    md: [
      '**Running the store**',
      '- **One code** for each part, so that it is not held under two names.',
      '- **Records** show how often each part is used, for which machine, and how long delivery takes. Fast moving parts can be forecast from them. Slow moving ones must be judged by the harm of a shortage.',
      '- The store gets the **plan of services** and hears of each machine that comes, goes or is changed.',
      '- **Suppliers** are chosen by price, quality and delivery time. Some hold the parts themselves and deliver within hours.',
      '- If a maker gives up a type, a **last buy** covers the years that are left.',
      '- **Dead stock** has no machine any more. It is sold or scrapped. A part that has not moved for years is not always dead: ask first what stops without it.',
    ].join('\n'),
  },
];

// ---------------------------------------------------------------- cards

const card = cardMaker(T);

const cards = [
  card('c1', 'Why are spares harder to plan than material?', 'The need comes from failures, whose dates nobody knows.', 'A plan tells how much flour is needed, but not when a mixer will break.', 'Planning spares from the sales plan.'),
  card('c1', 'Three questions for each spare part', 'What stops without it? How likely is that? How long does a new one take?', 'A lift motor: ten weeks without a lift.', 'Judging a part by its price alone.'),
  card('c2', 'Regular spares', 'Cheap parts that are used up all the time and in fair numbers.', 'Belts, filters and fuses.', 'Buying each one only when it is needed.'),
  card('c2', 'Insurance spares', 'Parts that will most likely never be used, but whose lack would be a disaster.', 'The main shaft of the only mill.', 'Scrapping them because they do not move.'),
  card('c2', 'Capital spares', 'Dear, long-lived parts that are hard to get later. A few are bought with the machine.', 'Two heavy gears bought with a press.', 'Waiting until the first one is needed.'),
  card('c2', 'Rotable spares', 'Units that are taken out, repaired and used again.', 'Starter motors, pumps, aircraft engines.', 'Counting only new units as stock.'),
  card('c3', 'Service level', 'The chance that the stock is enough for the need of a period.', '95%: the stock is enough in 95 of 100 periods.', 'Taking it for the share of the stock that is used.'),
  card('c3', 'Which service level pays?', 'Loss for one too few ÷ (loss for one too few + loss for one too many).', '5,400 ÷ (5,400 + 600) = 90%.', 'Setting the loss for one left over above the line.'),
  card('c3', 'Loss for one spare too many', 'What it costs less what it still brings at the end.', '₹ 1,500 − ₹ 900 = ₹ 600.', 'Taking the whole price, though the part can be sold.'),
  card('c4', 'Buffer stock from a table of chances', 'Smallest number that reaches the level − average need in the lead time.', '7 − 4 = 3 seals.', 'Giving 7, the whole stock, as the buffer.'),
  card('c4', 'The level lies between two lines of the table', 'Take the higher number.', '88.9% and 94.9%, wanted 90%: take the second.', 'Taking the nearer one.'),
  card('c4', 'Average need in the lead time', 'Machines × lead time ÷ average life of the part.', '40 machines, 20 months, lead time 2 months: 4.', 'Giving the need of one month.'),
  card('c5', 'When is an insurance spare worth its price?', 'If chance × loss that it avoids is higher than the price. At most one failure is counted.', '2% × ₹ 2,50,00,000 = ₹ 5,00,000, against ₹ 4,00,000.', 'Comparing the full loss with the price.'),
  card('c5', 'What does a spare not save?', 'The time for the exchange itself.', '40 days without the spare, 5 with it: 35 days saved.', 'Counting all 40 days as saved.'),
  card('c6', 'How many capital spares?', 'Go on as long as P(at least so many needed) × loss is not below the price.', '55%, 25%, 10% of ₹ 12 lakh; price ₹ 2 lakh: two.', 'Using the chance that exactly so many are needed.'),
  card('c6', 'Why is the second spare worth less than the first?', 'It is used only if at least two are needed, which is less likely.', '25% against 55%.', 'Buying all or none.'),
  card('c7', 'How many rotable units are away?', 'Units taken out in a week × weeks until they are ready again.', '2 × 5 = 10 gearboxes.', 'Counting only the days of the repair and not the waiting.'),
  card('c8', 'Dead stock', 'Parts for which no machine is left, or which are spoiled.', 'Belts for looms that were sold.', 'Calling every part dead that has not moved for years.'),
  card('c8', 'Last buy', 'The last purchase of a part before its maker gives it up.', 'Six control cards for the eight years that a machine will still run.', 'Hoping that the part can be had later.'),
];

// ---------------------------------------------------------------- hand-written questions

const written: WrittenQuestion[] = [
  {
    conceptId: 'c2',
    difficulty: 'easy',
    text: 'A metro railway holds four groups of parts. Which one is a group of insurance spares?',
    hints: ['Which one does the railway hope never to use?'],
    working: 'Brake pads: regular. Door motors: rotable. Wheels bought with the trains: capital. Main transformer: insurance.',
    explanation: 'The second main transformer. It will most likely never be needed, but the line would stand still for months without it.',
    choices: [
      ['Brake pads, of which some hundreds are used up in a year', 'Took frequent use for a rare disaster.', 'Parts that are used up all the time are regular spares.'],
      ['Door motors, which are exchanged, repaired and used again', 'Took a rotable part for an insurance.', 'These motors go round between train, workshop and shelf.'],
      'A second main transformer, in case the first burns out',
      ['Twelve sets of wheels, bought with the trains for their life', 'Took capital spares for insurance spares.', 'These wheels are expected to be used in the course of the years.', 'key'],
    ],
  },
  {
    conceptId: 'c3',
    difficulty: 'medium',
    text: 'A missing valve costs ₹ 7,600. A valve is bought for ₹ 1,000, and one left over is sold for ₹ 600 at the end of the year. Which service level pays?',
    hints: ['What is lost for a valve that is left over?'],
    working: 'One too many: ₹ 1,000 − ₹ 600 = ₹ 400. ₹ 7,600 ÷ (₹ 7,600 + ₹ 400) = 95%.',
    explanation: '95%. A valve too many costs only ₹ 400, as ₹ 600 comes back.',
    choices: [
      ['88%', 'Took the whole price as the loss for one left over.', '₹ 600 of the ₹ 1,000 comes back.', 'key'],
      ['93%', 'Took what a valve brings for what is lost.', '₹ 600 is the income. The loss is ₹ 400.'],
      '95%',
      ['5%', 'Set the loss for one too many above the line.', 'A dear shortage speaks for a high level.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'medium',
    text: 'The gearbox of a ropeway fails in the life of the ropeway with a chance of 5%, and at most one failure is counted. Without a spare, a failure costs ₹ 1,20,00,000, with a spare ₹ 20,00,000. Up to which price is the spare worth buying?',
    hints: ['What does the spare save if the gearbox fails?'],
    working: '₹ 1,20,00,000 − ₹ 20,00,000 = ₹ 1,00,00,000. 5% of it = ₹ 5,00,000.',
    explanation: '₹ 5,00,000. The spare saves ₹ 1,00,00,000 in 5 of 100 cases.',
    choices: [
      ['₹ 6,00,000', 'Forgot that a failure still costs something.', 'With a spare, ₹ 20,00,000 is lost all the same.', 'key'],
      ['₹ 7,00,000', 'Added the two losses.', 'What counts is the difference that the spare makes.'],
      '₹ 5,00,000',
      ['₹ 1,00,000', 'Took the loss that remains.', '5% of ₹ 20,00,000 is lost with the spare.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'complex',
    text: 'For a lathe, no spare spindle is needed with a chance of 60%, exactly one with 25%, two with 10%, three with 5%. A spindle costs ₹ 60,000 with the lathe. Each one that is missing later costs ₹ 5,00,000. How many should be bought?',
    hints: ['With what chance are at least two needed?'],
    working: 'First: 40% × ₹ 5,00,000 = ₹ 2,00,000. Second: 15% × ₹ 5,00,000 = ₹ 75,000. Third: 5% × ₹ 5,00,000 = ₹ 25,000.',
    explanation: 'Two. The second saves ₹ 75,000 on average, more than its price of ₹ 60,000. The third saves ₹ 25,000.',
    choices: [
      ['One, as the second saves only ₹ 50,000', 'Used the chance that exactly two are needed.', 'The second is also used if three are needed: 10% + 5%.', 'key'],
      'Two, as the second saves ₹ 75,000',
      ['None, as most lathes never need a spindle', 'Looked at the most likely case only.', 'In 40 of 100 cases at least one is needed.'],
      ['Three, so that no case is left uncovered', 'Wanted full safety.', 'The third saves ₹ 25,000 on average and costs ₹ 60,000.'],
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'complex',
    text: 'A taxi firm exchanges 3 starter motors a week. A motor is ready again after 6 weeks, of which 4 are spent waiting for a free place in the workshop. The firm owns 18 spare motors, and still taxis often wait. Which step helps most?',
    hints: ['How many motors are away at any time, and why?'],
    working: 'Away now: 3 × 6 = 18, so on average the shelf is empty. With 1 week of waiting: 3 × 3 = 9.',
    explanation: 'All 18 spare motors are away on average. If the waiting falls from 4 weeks to 1, only 9 are away, and 9 are on the shelf.',
    choices: [
      ['Buy three more motors, so that one week is covered', 'Added stock to a slow round.', 'This covers uneven weeks a little, but 18 motors would still be on their way.', 'key'],
      ['Repair the motors in the taxis, so that no spare is needed', 'Gave up the exchange.', 'Each taxi would then stand still for the whole repair.'],
      'Cut the wait at the workshop from four weeks to one',
      ['Test the motors less, so that they come back a day earlier', 'Saved at the wrong place.', 'A day is little, and motors that fail again cost more.'],
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

// ---------------------------------------------------------------- ladder

const ladder = [
  lessonLevel(T, 1, 'Lesson: a part for ₹ 50 stops the line'),
  cardsLevel(T, 2, 'Cards: kinds and rules'),
  questionLevel(T, 3, 'recognition', 'Kinds of spares', 10, 0.8, {
    templateIds: ['T29.name-the-spare', 'T29.what-to-do-with-it', 'T29.true-about-spares'],
    handwrittenIds: hwIds(T, 1),
  }),
  questionLevel(T, 4, 'practice', 'First figures', 8, 0.7, {
    templateIds: ['T29.service-level-that-pays', 'T29.average-need-in-the-lead-time', 'T29.expected-loss-without-the-spare', 'T29.yearly-cost-of-dead-stock'],
  }),
  questionLevel(T, 5, 'guided', 'How sure should the firm be?', 8, 0.7, {
    templateIds: ['T29.level-from-prices', 'T29.buffer-stock', 'T29.chance-of-running-out', 'T29.tf-service-level'],
    handwrittenIds: hwIds(T, 2),
  }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Dear parts and parts that go round', 10, 0.7, {
    templateIds: ['T29.worth-of-one-more-spare', 'T29.units-in-the-workshop', 'T29.true-about-rotables', 'T29.pick-the-spare'],
    handwrittenIds: hwIds(T, 3),
  }),
  questionLevel(T, 7, 'medium', 'Running the store', 8, 0.7, {
    templateIds: ['T29.true-about-the-store', 'T29.what-went-wrong'],
  }),
  questionLevel(T, 8, 'complex', 'How many, and is it worth it?', 10, 0.7, {
    templateIds: ['T29.stock-that-pays', 'T29.gain-from-an-insurance-spare', 'T29.spares-to-buy-with-the-machine', 'T29.saving-by-a-shorter-round', 'T29.advice-on-spares', 'T29.three-statements-on-dear-spares'],
    handwrittenIds: hwIds(T, 4, 5),
  }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 210 }),
];

const glossary = [
  { term: 'Spare part', definition: 'A part held to replace one that has failed or is worn out.' },
  { term: 'Regular spare', definition: 'A cheap part that is used up often and evenly.' },
  { term: 'Insurance spare', definition: 'A part that will most likely never be used, held because its lack would be a disaster.' },
  { term: 'Capital spare', definition: 'A dear, long-lived part, bought in a small number with the machine.' },
  { term: 'Rotable spare', definition: 'A unit that is taken out, repaired and used again.' },
  { term: 'Lead time', definition: 'The time from the order until the parts arrive.' },
  { term: 'Service level', definition: 'The chance that the stock is enough for the need of a period.' },
  { term: 'Buffer stock', definition: 'The stock held above the average need in the lead time.' },
  { term: 'Expected loss', definition: 'The chance of a failure times the loss that it would bring.' },
  { term: 'Dead stock', definition: 'Parts that nobody can use any more.' },
  { term: 'Last buy', definition: 'The last purchase of a part before its maker stops making it.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P09',
    unitId: 'P09-M7',
    unitTitle: 'Economics of maintenance and spares management',
    title: 'Spare parts management',
    summary:
      'What makes spare parts different from other material; regular, insurance, capital and rotable spares; the service level that pays; stock and buffer for the lead time from a table of chances; when an insurance spare is worth its price; how many capital spares to buy with a machine; rotable units on their round; running the store.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
