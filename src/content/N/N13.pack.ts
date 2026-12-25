/**
 * N13 The learning curve: the topic pack. Goes on from the first topic on the curve in Paper 12: a rate from records, batches of any
 * size, the next unit, the end of learning, breaks and new people, prices and offers, and plans that forget learning.
 */
import { learningIndex } from '@/engine/costing/learning';
import { formatRupees as r } from '@/engine/math/money';
import { factor, hoursFor } from '@/generators/N/N13.shared';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';

const T = 'N13';

const concepts: Concept[] = [
  { id: 'c1', title: 'The curve and its two models', oneLiner: 'The rate belongs to the average of all units, or to the single unit. Say which.', links: ['c2', 'c3'] },
  { id: 'c2', title: 'The rate from records', oneLiner: 'Two totals and a log give the rate. A third total tests it.', links: ['c1', 'c4'] },
  { id: 'c3', title: 'Batches of any size', oneLiner: 'Total up to the last one, less the total before the first one.', links: ['c1', 'c4'] },
  { id: 'c4', title: 'The next unit and the end of learning', oneLiner: 'The next one takes less than the average. After the plateau all take the same.', links: ['c3', 'c5'] },
  { id: 'c5', title: 'Prices, bids and suppliers', oneLiner: 'Only the hours to come count.', links: ['c4', 'c6'] },
  { id: 'c6', title: 'Breaks and new people', oneLiner: 'Skill sits in people. Ask where on the curve they stand.', links: ['c5', 'c7'] },
  { id: 'c7', title: 'Plans and standards', oneLiner: 'Standards, cash and dates should follow the curve, and material should not.', links: ['c4', 'c6'] },
];

// ---------------------------------------------------------------- the worked example

/** Tungabhadra Coaches builds sleeper coaches: a first one of 2,000 hours, five made, an order for seven more, an hour at ₹ 300. */
export const COACH = { first: 2000, rate: 80, made: 5, more: 7, hour: 300, end: 8, level: 2 } as const;
export const total = (n: number): number => hoursFor(COACH.first, n, COACH.rate);
const { made, more } = COACH;
export const ORDER = total(made + more) - total(made);
export const LAST = total(COACH.end) - total(COACH.end - 1);
export const ENDED = total(COACH.end) - total(made) + (made + more - COACH.end) * LAST;
export const AFTER = total(COACH.level + more) - total(COACH.level);
export const FRESH = total(more);
/** A supplier’s offer for the seven coaches, for the second check of the lesson. */
export const OFFER = 1_600_000;
const n = (x: number) => Math.round(x).toLocaleString('en-IN');
const f = (x: number) => factor(x, COACH.rate).toLocaleString('en-IN', { minimumFractionDigits: 3 });

const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c3',
    difficulty: 'medium',
    text: 'In the worked example, a customer wants only 3 more coaches after the first 5. How many hours will they take?',
    conventions: [`Factor for 8 units: ${f(8)}. The first 5 took ${n(total(5))} hours.`],
    hints: ['Total for 8, less total for 5.'],
    working: `2,000 × 0.512 × 8 = 8,192 hours. 8,192 − 5,960 = 2,232 hours.`,
    explanation: '2,232 hours, or 744 for each. The average of the first five is 1,192 hours.',
    choices: [
      ['3,576 hours', 'Took the average of the first five.', 'The team is quicker now than it was on average.', 'key'],
      ['3,072 hours', 'Took the average of all eight.', 'It still holds the slow first ones.'],
      '2,232 hours',
      ['4,212 hours', 'Let the team begin at number 1.', 'It has built five already.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'medium',
    text: `In the worked example, a supplier offers to build the 7 coaches from the firm’s material for ${r(OFFER)} in all. The team has not had a break. Should the firm buy, if its hours cost ${r(300)} each and nothing else changes?`,
    hints: ['Which hours would the firm save?'],
    working: `${n(ORDER)} hours × ₹ 300 = ${r(ORDER * 300)}, against ${r(OFFER)}.`,
    explanation: `No. The 7 coaches would take ${n(ORDER)} hours and cost ${r(ORDER * 300)}. That is less than the offer.`,
    choices: [
      ['Yes, as 7 coaches at the average of the first five cost ₹ 25,03,200', 'Compared the offer with hours that are gone.', 'The next ones take fewer hours than the first five.', 'key'],
      ['Yes, as a team without a break has nothing left to learn', 'Mixed up a break and a plateau.', 'Without a break the team goes on learning.'],
      `No, as the hours to come cost only ${r(ORDER * 300)}`,
      ['No, as a firm should never buy what it can build', 'Made a rule without a look at the cost.', 'A lower offer would change the answer.'],
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

// ---------------------------------------------------------------- drawing: hours of each coach, with the average of all so far

const single = (k: number) => total(k) - (k === 1 ? 0 : total(k - 1));
const px = (k: number) => 40 + (k - 1) * 26;
const py = (h: number) => Math.round((200 - h * 0.08) * 10) / 10;
const twelve = Array.from({ length: made + more }, (_, i) => i + 1);
export const LINES = { average: twelve.map((k) => [px(k), py(total(k) / k)] as const), single: twelve.map((k) => [px(k), py(single(k))] as const) };
const path = (pts: readonly (readonly [number, number])[]) => pts.map(([a, b], i) => `${i === 0 ? 'M' : 'L'}${a} ${b}`).join(' ');
const curve =
  '<svg viewBox="0 0 360 236" role="img" xmlns="http://www.w3.org/2000/svg"><g stroke="currentColor" fill="none"><path d="M40 24V200H344"/>' +
  `<path d="${path(LINES.average)}" stroke-width="2"/><path d="${path(LINES.single)}" stroke-width="2" stroke-dasharray="5 4"/></g><g fill="currentColor">` +
  [...LINES.average, ...LINES.single.slice(1)].map(([a, b]) => `<circle cx="${a}" cy="${b}" r="2.5"/>`).join('') +
  '</g><g font-family="sans-serif" font-size="12" fill="currentColor">' +
  `<text x="52" y="38">${n(total(1))} hours</text><text x="196" y="96">average of all so far</text><text x="120" y="184">the single coach</text>` +
  `<g text-anchor="middle">${[1, 5, 12].map((k) => `<text x="${px(k)}" y="216">${k}</text>`).join('')}<text x="192" y="232">coaches made</text></g></g></svg>`;

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**What you know already**',
      'The topic “The learning curve” in Paper 12 gave the rule: **whenever the number made doubles, the average time of all units made so far falls to the learning rate.** With a formula: average = first time × x to the power b, and b = log of the rate ÷ log of 2.',
      '',
      'Real questions are less tidy. Records do not stop at a doubling. Batches have odd sizes. Teams leave, work rests, learning ends. All of this needs one thought:',
      '',
      '**Where on the curve does the team stand, and how far does it go?**',
      '',
      'Then hours = total up to the last one − total before the first one.',
      '',
      'Work of this kind passes through **three phases**: a slow start, a stretch of learning on which the curve holds, and a **plateau** on which the time stays the same.',
    ].join('\n'),
  },
  {
    type: 'steps',
    title: 'The rate from any two records',
    steps: [
      { title: 'Averages', md: 'A first coach took 2,000 hours, and five took 5,960. The average of five is 1,192, or **0.596** of the first time.' },
      { title: 'Index', md: 'log 0.596 ÷ log 5 = −0.2248 ÷ 0.6990 = **−0.322**.' },
      { title: 'Rate', md: '−0.322 × log 2 = −0.322 × 0.3010 = −0.0969. The antilog is 0.80: an **80%** curve.' },
      { title: 'Test', md: 'Two records always give some rate. Only a third one can show whether it holds. An average that falls less than the rate says is a warning.' },
    ],
  },
  {
    type: 'example',
    title: 'Worked example: seven more coaches, four answers',
    md: [
      `Tungabhadra Coaches has built 5 sleeper coaches on this curve. Now 7 more are ordered. How many hours?`,
      '',
      `1. **The team goes on.** Numbers 6 to 12: ${n(total(12))} − ${n(total(5))} = **${n(ORDER)} hours**.`,
      `2. **Learning ends with number 8.** Numbers 6 to 8: ${n(total(8))} − ${n(total(5))} = ${n(total(8) - total(5))}. Number 8 alone: ${n(total(8))} − ${n(total(7))} = ${n(LAST)}. Four more like it: ${n(4 * LAST)}. Together **${n(ENDED)} hours**.`,
      `3. **After a long break** the team works as if it had built only 2. Numbers 3 to 9: ${n(total(9))} − ${n(total(2))} = **${n(AFTER)} hours**.`,
      `4. **A new team** builds them. Numbers 1 to 7: **${n(FRESH)} hours**.`,
      '',
      `At ${r(300)} an hour, the same seven coaches cost ${r(ORDER * 300)} in the first case and ${r(FRESH * 300)} in the last. And the average of the first five, 1,192 hours, fits none of them.`,
    ].join('\n'),
    table: {
      caption: '80% curve, first coach 2,000 hours',
      head: ['Coaches made', 'Factor', 'Total hours'],
      rows: [1, 2, 5, 7, 8, 9, 12].map((x) => [String(x), f(x), n(total(x))]),
    },
  },
  {
    type: 'diagram',
    svg: curve,
    alt: `Two falling lines over 1 to 12 coaches. The average of all so far falls from 2,000 hours to ${n(total(12) / 12)}. The time of the single coach lies below it and falls to ${n(single(12))}.`,
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'text',
    md: [
      '**The next unit**',
      'After many units, the next one takes about **(1 + b) × the average so far**. On an 80% curve this is 0.678 of the average. So a price below the average may still pay for the next unit.',
      '',
      '**Prices and offers**',
      '- **Repeat order:** charge the hours that it adds.',
      '- **Make or buy:** compare the offer with the hours to come. The first ones are gone.',
      '- **Buy the dear first batch and build the rest?** Then the workshop starts at number 1 with the second batch. The learning was bought away.',
      '- **One price for all:** the first units bring a loss, and the last ones earn it back. If the customer stops early, the loss stays. Ask for a clause, or for a higher price at the start.',
      '',
      '**People**',
      'A second team does not take over the skill of the first. It starts at number 1 and learns by itself. So a split order costs more hours, but may be ready sooner. If people come and go, the firm’s curve is flatter than that of a steady team.',
    ].join('\n'),
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'table',
    table: {
      caption: 'Plans under learning',
      head: ['Plan', 'If learning is forgotten', 'Better'],
      rows: [
        ['Standard time', 'Large favourable variances without merit', 'Falls along the curve, fixed at the plateau'],
        ['Bonus on hours saved', 'Pays for what had to come', 'Measured against the curve'],
        ['Delivery dates', 'Too early at first, too late at the end', 'Few at first, more later'],
        ['Cash', 'Empty account in the first months', 'Loan or advance for the first units'],
        ['Material', 'Too little for a rising output', 'Same for each unit, more in a month'],
        ['Two works compared', 'The beginner looks bad', 'Compare at the same number made'],
      ],
    },
  },
  {
    type: 'why',
    md: [
      '**Why does a falling average not prove that people learn?**',
      'Suppose the first unit takes 1,000 hours and each later one 600. After two units the average is 800, after four 700, after eight 650. It falls all the time, though nobody has become quicker since the second unit. The slow first one just weighs less and less. Look at the newest units alone.',
      '',
      '**Why does the name of the model matter?**',
      'Say the first unit takes 100 hours and the second 75. In the **unit time model** this is a 75% curve. In the **cumulative average model** the average is 87.5, so it is an 87.5% curve. If you call it 75% and then use it on averages, you plan far too few hours. Some books mix the two. This topic uses the cumulative average model throughout.',
    ].join('\n'),
  },
];

// ---------------------------------------------------------------- cards

const card = cardMaker(T);

const cards = [
  card('c1', 'Learning rate: average or unit?', 'In the **cumulative average model** it belongs to the average of all units so far. In the **unit time model** it belongs to the single unit.', 'Second unit at 75% of the first: 75% in one model, 87.5% in the other.', 'Taking a rate from one model into the other.'),
  card('c1', 'Doubling the output', 'Total hours rise by (2 × rate − 1).', 'On an 80% curve, twice as many units take 60% more hours in all.', 'Adding 100% or 80%.'),
  card('c1', 'Learning curve on log paper', 'The averages lie on a straight line. Its slope is b.', 'A record off the line shows that something has changed.', 'Expecting a straight line on common paper.'),
  card('c2', 'Learning rate from two records', 'b = log of (later average ÷ first average) ÷ log of (later number ÷ first number). Log of the rate = b × log 2.', 'log 0.596 ÷ log 5 = −0.322, so 80%.', 'Dividing the total hours in place of the averages.'),
  card('c2', 'Learning rate over two doublings', 'The square root of the ratio of the averages.', '100 falls to 64 from 5 to 20 units: 80%.', 'Taking 64% for the rate, or half of the fall.'),
  card('c2', 'Testing a learning rate', 'A third record. If the average falls less than the rate says, learning has slowed, ended or begun anew.', '80%, 80%, then 100%: the newest units took as long as the first ones.', 'Trusting two records.'),
  card('c3', 'Hours of a batch', 'Total up to its last unit − total before its first unit.', 'Numbers 6 to 12: total for 12 − total for 5.', 'Multiplying the batch by an average.'),
  card('c3', 'Curve in lots', 'If the first time belongs to a lot, count in lots.', '60 sails in lots of 10: x = 6.', 'Using x = 60.'),
  card('c4', 'Time of the next unit', 'About (1 + b) × the average so far, once many have been made.', '80% curve: 0.678 × the average.', 'Planning the next one at the average.'),
  card('c4', 'Three phases of learning', 'Start-up: few units, many hours. Learning: the average falls at each doubling. Plateau: the time of a unit stays the same.', 'A standard for good is set in the third phase.', 'Thinking that hours rise again in the third phase.'),
  card('c4', 'Plateau', 'Nobody gets quicker any more. Each later unit takes the time of the unit at which learning ended.', 'Total for 8 − total for 7, for each one after number 8.', 'Giving the later ones the average of the first eight.'),
  card('c5', 'Repeat order or make or buy', 'Only the hours to come count, from the place where the team stands.', 'Five made, seven wanted: numbers 6 to 12.', 'Comparing an offer with the average on the cost sheet.'),
  card('c5', 'An order that is cut short', 'At one price for all, hours above the average of the whole order stay unpaid.', 'Stop after 2 of 8: number 1 and 2 were the dearest.', 'Signing without a clause for an early end.'),
  card('c5', 'Buying only the dear first batch', 'It moves the start of the curve to the second batch. Nothing is gained.', 'If it pays to build at all, build all.', 'Comparing batch by batch.'),
  card('c6', 'After a break', 'The team falls back to an earlier number and learns on from there.', 'As if it had built 2 and not 12.', 'Going on as before, or starting from nothing.'),
  card('c6', 'A second team', 'It starts at number 1 and learns by itself. More hours in all, but ready sooner.', '8 by one team, or 4 and 4 by two.', 'Letting both teams share one curve.'),
  card('c7', 'Standard time under learning', 'It falls along the curve and is fixed at the plateau.', 'Variance = hours that the curve allows − hours worked, × rate.', 'Taking the time of the first unit for good.'),
  card('c7', 'Cash for the first units', 'The first units take the most hours, and one price for all pays only for the average.', 'Plan a loan, or ask for an advance.', 'Showing equal wages for each unit.'),
];

// ---------------------------------------------------------------- hand-written questions

const written: WrittenQuestion[] = [
  {
    conceptId: 'c1',
    difficulty: 'easy',
    text: 'A first organ takes 400 hours and the second one 300. Someone writes “75% curve” into the plan. All tables of the firm are made for the cumulative average time model. Which rate belongs in the plan?',
    hints: ['Work out the average of both.'],
    working: '(400 + 300) ÷ 2 = 350. 350 ÷ 400 = 87.5%.',
    explanation: '87.5%. In this model the rate belongs to the average, and not to the second unit. With 75% the plan would hold far too few hours.',
    choices: [
      ['75%, as 300 is 75% of 400', 'Used the unit time model with tables of the other one.', 'The tables are made for averages.', 'key'],
      ['25%, as a quarter has been saved', 'Took the saving for the rate.', 'The rate is what remains, and it belongs to the average.'],
      '87.5%, as the average has fallen from 400 to 350 hours',
      ['50%, as one unit of two has been learned', 'Counted units.', 'The rate comes from the hours.'],
    ],
  },
  {
    conceptId: 'c2',
    difficulty: 'complex',
    text: 'Of a new pump, 10 had been made after 1,000 hours and 40 after 2,560 hours, all counted from the first one. Then 40 more were made in 2,240 hours. What do the records show?',
    conventions: ['The cumulative average time model applies.'],
    hints: ['From 10 to 40 there are two doublings.', 'How long did each of the last 40 take, and each of the 30 before them?'],
    working: 'Averages: 100, 64, and (2,560 + 2,240) ÷ 80 = 60. From 10 to 40: root of 0.64 = 80%. Numbers 11 to 40: 1,560 ÷ 30 = 52 hours each. Numbers 41 to 80: 2,240 ÷ 40 = 56 hours each.',
    explanation: 'Up to 40 pumps an 80% curve fits. After that each pump took 56 hours, more than the 52 of numbers 11 to 40. So skill was lost, or the work has changed. The average still fell, from 64 to 60, because even 56 is less than 64. It hides the setback.',
    choices: [
      ['An 80% curve that still holds, as the average keeps falling', 'Took a falling average for proof.', 'At 80% it would have fallen to 51.2 hours, and not to 60.', 'key'],
      'An 80% curve up to 40 pumps, and slower work after that than before',
      ['A 64% curve up to 40 pumps, and slower work after that', 'Took two doublings for one.', 'From 10 to 40 the number doubles twice. The root of 0.64 is 0.8.'],
      ['An 87.5% curve all the way, as 56 is 87.5% of 64', 'Compared the last ones with an average.', 'The rate compares averages of all units.'],
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'medium',
    text: 'A firm has built 200 lamps on an 80% curve, with an average of 50 hours. A customer offers to pay for 40 hours a lamp, material apart, for one more. The team has time. Does this lamp earn something?',
    conventions: ['The cumulative average time model applies. After many units, the next one takes about (1 + b) × the average, with b = −0.322. Hours are paid as they are worked.'],
    hints: ['How long does lamp 201 take?'],
    working: '0.678 × 50 = 33.9 hours.',
    explanation: 'Yes. Lamp 201 takes about 34 hours, and 40 are paid for. The average of 50 hours belongs to the past.',
    choices: [
      ['No, as each lamp takes 50 hours', 'Took the average for the next one.', 'The average still holds the slow first lamps.', 'key'],
      ['No, as the average would have to fall to 40 first', 'Looked at the average once more.', 'It is the hours of this one lamp that must be paid for.'],
      'Yes, as this lamp takes only about 34 hours',
      ['Yes, as the team has time and the hours cost nothing', 'Forgot a fact of the question.', 'The hours are paid as they are worked.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'complex',
    text: 'A firm bids for 4 ferries. Its first ferry will take 10,000 hours on an 80% curve. A rival with the same curve and the same cost of an hour has built 4 such ferries. Both would bid the hours that they need. How do the bids compare in hours?',
    conventions: ['The cumulative average time model applies.'],
    hints: ['The rival goes from number 5 to number 8.'],
    working: 'Firm: 10,000 × 0.64 × 4 = 25,600. Rival: 10,000 × 0.512 × 8 − 25,600 = 40,960 − 25,600 = 15,360.',
    explanation: 'The rival needs 15,360 hours, 40% less than the 25,600 of the firm. Only a lower wage, a better method or a hope of later orders could make up for this.',
    choices: [
      ['They are equal, as both have the same curve', 'Forgot the place on the curve.', 'The rival has the slow first four behind it.', 'key'],
      ['The rival needs 20% less, as the number has doubled', 'Took the fall of the average.', 'The average falls by 20%. The new ones alone take 40% less than the first four.'],
      ['The firm needs less, as learning is quickest at the start', 'Mixed up quick learning and few hours.', 'The hours fall fastest at the start, but from the highest level.'],
      'The rival needs 40% less',
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'easy',
    text: 'A works builds 12 looms with one team. To be quicker, the next 12 shall be built by two teams, half of each team old hands and half newcomers. What is the best guess for the hours?',
    hints: ['Where on the curve do such teams stand?'],
    working: 'Old hands stand at number 12, newcomers at number 0. The teams lie in between.',
    explanation: 'More hours than the old team would need, and fewer than two new teams. The old hands bring skill along, and the newcomers can learn from them. The first looms will show how much.',
    choices: [
      ['As many as the old team would need, since 12 looms have been built', 'Gave the skill to people who do not have it.', 'Half of the people have never built a loom.', 'key'],
      'More than the old team would need, but fewer than two new teams',
      ['As many as for the first 12, since the teams are new', 'Threw away the skill of the old hands.', 'They still know the work, and can teach it.'],
      ['Half as many, since there are two teams', 'Mixed up hours and days.', 'Two teams may need half the days. The hours add up.'],
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'medium',
    text: 'The standard for a new door was set at 10 hours, the time of the first one. In June 2,000 hours were worked on doors for which the standard allows 5,000. By the curve, 1,800 hours were to be expected. An hour costs ₹ 200. What should the report for June say?',
    hints: ['Split the variance: what learning explains, and what is left.'],
    working: 'Against the standard: 3,000 × ₹ 200 = ₹ 6,00,000 favourable. Expected from learning: 3,200 × ₹ 200 = ₹ 6,40,000. Left: 200 × ₹ 200 = ₹ 40,000 adverse.',
    explanation: 'Learning alone should have brought ₹ 6,40,000. So ₹ 40,000 adverse are left, and somebody should ask why June took 200 hours more than the curve allows.',
    choices: [
      ['₹ 6,00,000 favourable: a very good month', 'Stopped at an old standard.', 'More was to be expected from learning alone.', 'key'],
      ['₹ 6,40,000 favourable, all of it due to learning', 'Gave what was expected for what happened.', '2,000 hours were worked, and not 1,800.'],
      ['₹ 40,000 favourable, once learning is taken out', 'Read the sign the wrong way.', 'More hours were worked than the curve allows.'],
      '₹ 40,000 adverse, once learning is taken out',
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

// ---------------------------------------------------------------- ladder

const ladder = [
  lessonLevel(T, 1, 'Lesson: seven coaches, four answers'),
  cardsLevel(T, 2, 'Cards: rate, batches, plateau and prices'),
  questionLevel(T, 3, 'recognition', 'Know the curve and its models', 10, 0.8, {
    templateIds: ['N13.match-the-term', 'N13.true-of-the-two-models', 'N13.true-of-finding-the-rate', 'N13.what-the-event-does-to-the-curve'],
    handwrittenIds: hwIds(T, 1, 5),
  }),
  questionLevel(T, 4, 'practice', 'Doublings, lots and first money', 10, 0.7, {
    templateIds: ['N13.more-hours-for-twice-the-output', 'N13.wages-for-a-number-of-lots', 'N13.rate-over-two-doublings', 'N13.money-missing-at-the-first-delivery'],
  }),
  questionLevel(T, 5, 'guided', 'Batches and the next unit', 8, 0.7, {
    templateIds: ['N13.which-hours-does-the-case-need', 'N13.hours-of-the-middle-batch', 'N13.what-the-next-unit-takes', 'N13.tf-next-unit-and-plateau'],
  }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Rates, breaks and early ends', 10, 0.7, {
    templateIds: ['N13.rate-from-the-logs', 'N13.hours-after-a-long-break', 'N13.loss-when-the-customer-stops', 'N13.first-unit-that-costs-less-than-its-price'],
    handwrittenIds: hwIds(T, 3),
  }),
  questionLevel(T, 7, 'medium', 'Prices, contracts and plans', 10, 0.7, {
    templateIds: ['N13.price-or-contract', 'N13.plans-that-forget-learning', 'N13.three-statements-bids', 'N13.three-statements-plans'],
    handwrittenIds: hwIds(T, 6),
  }),
  questionLevel(T, 8, 'complex', 'Harder questions', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 2, 4) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 210 }),
];

const glossary = [
  { term: 'Learning curve', definition: 'The rule that hours for a unit fall in a steady pattern as more of them are made by the same people.' },
  { term: 'Learning rate', definition: 'The percentage to which the average time of all units falls when their number doubles. Also called the learning ratio.' },
  { term: 'Cumulative average time model', definition: 'The learning model in which the rate belongs to the average time of all units made so far.' },
  { term: 'Unit time model', definition: 'The learning model in which the rate belongs to the time of the single unit at a doubling.' },
  { term: 'Learning index', definition: 'The power b in the formula of the curve: log of the learning rate ÷ log of 2.' },
  { term: 'Marginal time', definition: 'The hours that the next unit adds to the total.' },
  { term: 'Plateau', definition: 'The stage at which learning has ended and each unit takes the same time.' },
  { term: 'Relearning', definition: 'Gaining back a skill that was lost through a break or through people who left.' },
  { term: 'Experience curve', definition: 'The learning curve carried over from labour hours to the whole cost of a product.' },
  { term: 'Break-off clause', definition: 'A term by which the customer pays for hours really worked if an order ends early.' },
];

export const INDEX_80 = Math.round(learningIndex(80) * 1000) / 1000;

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P16',
    unitId: 'P16-M12',
    unitTitle: 'Learning curve',
    title: 'The learning curve',
    summary:
      'Beyond the doubling: the learning rate from any two records, hours of unequal batches, the next unit, learning that ends, breaks and new teams, prices for repeat orders, make or buy, orders that are cut short, money for the first units, and standards that move with the curve.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
