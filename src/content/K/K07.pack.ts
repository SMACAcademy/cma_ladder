/**
 * K07 Lean accounting: the topic pack. Why the usual cost reports hold lean work back, the cost and profit of a value stream,
 * the box score, falling stock and reported profit, decisions, principles and limits. Lean work itself belongs to T20.
 */
import { toDecimals } from '@/engine/math/round';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';

const T = 'K07';
const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const concepts: Concept[] = [
  { id: 'c1', title: 'Why the usual reports get in the way', oneLiner: 'They praise busy steps and full stores, not flow to the customer.', links: ['c2', 'c5'] },
  { id: 'c2', title: 'Cost of a value stream', oneLiner: 'All costs of one family of products, week by week, with hardly any spreading.', links: ['c1', 'c3'] },
  { id: 'c3', title: 'The value stream statement', oneLiner: 'Sales less costs in plain words; stock and the firm’s own costs stand apart.', links: ['c2', 'c5'] },
  { id: 'c4', title: 'The box score', oneLiner: 'Flow, use of time and money, side by side for one stream.', links: ['c3', 'c6'] },
  { id: 'c5', title: 'Falling stock, falling profit, more cash', oneLiner: 'At full cost, fixed cost of earlier years comes out of the store.', links: ['c3', 'c1'] },
  { id: 'c6', title: 'Orders and the use of free time', oneLiner: 'Count what changes. Free time is worth what is done with it.', links: ['c4', 'c8'] },
  { id: 'c7', title: 'Principles and tools', oneLiner: 'Customer value, continuous improvement, respect for people.', links: ['c1', 'c4'] },
  { id: 'c8', title: 'Shared machines and limits', oneLiner: 'Simple figures need simple conditions: streams, little stock, steady work.', links: ['c2', 'c6'] },
];

// ---------------------------------------------------------------- the worked examples

/** The stream “Kettles” of Anvay Homeware, one week: before, after the change, and with the free time in use. */
export const PEOPLE_HOURS = 400;
export const WEEKS = [
  { sent: 800, waste: 140 }, { sent: 800, waste: 60 }, { sent: 1_120, waste: 60 },
].map(({ sent, waste }) => {
  const work = (sent * 15) / 60;
  const [sales, material, other] = [sent * 500, sent * 220, 1_60_000];
  return { sent, waste, work, free: PEOPLE_HOURS - work - waste, sales, material, other, profit: sales - material - other, average: Math.round((material + other) / sent) };
});
const [before, after, used] = WEEKS as [(typeof WEEKS)[0], (typeof WEEKS)[0], (typeof WEEKS)[0]];
const n = (x: number) => x.toLocaleString('en-IN');
const share = (x: number) => `${(100 * x) / PEOPLE_HOURS}%`;

/** Vedika Fans over four years: 10,000 sold a year; fixed cost of the factory ₹ 12,00,000. */
export const YEARS = [0, 1_500, 1_000, 0].map((down) => ({ down, profit: 5_00_000 - down * 120, cash: 5_00_000 + down * 180 }));
const bars = YEARS.map((y, i) => {
  const x = 34 + i * 82;
  const h = (v: number) => Math.round(v / 6_000);
  const lakh = (v: number) => toDecimals(v / 1_00_000, 1);
  return `<rect x="${x}" y="${170 - h(y.profit)}" width="24" height="${h(y.profit)}" fill="currentColor"/><rect x="${x + 32}" y="${170 - h(y.cash)}" width="24" height="${h(y.cash)}" fill="none" stroke="currentColor" stroke-width="1.5"/><text x="${x + 12}" y="${164 - h(y.profit)}" text-anchor="middle">${lakh(y.profit)}</text><text x="${x + 44}" y="${164 - h(y.cash)}" text-anchor="middle">${lakh(y.cash)}</text><text x="${x + 28}" y="187" text-anchor="middle">Year ${i + 1}</text>`;
}).join('');
const picture =
  `<svg viewBox="0 0 360 226" role="img" xmlns="http://www.w3.org/2000/svg"><path d="M20 170H344" fill="none" stroke="currentColor" stroke-width="1.5"/><g fill="currentColor" font-size="11">${bars}<rect x="34" y="204" width="11" height="11"/><text x="51" y="214">Profit (₹ lakh)</text><rect x="196" y="204" width="11" height="11" fill="none" stroke="currentColor" stroke-width="1.5"/><text x="213" y="214">Cash (₹ lakh)</text></g></svg>`;

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c4',
    difficulty: 'medium',
    text: 'After its change, the stream “Kettles” has 35% free time and the same profit as before. A director says: “Then the change was for nothing.” What is the best answer?',
    hints: ['What does the third column of the box score show?'],
    working: 'Before: 15% free, profit ₹ 64,000. After: 35% free, same profit. With 320 more kettles: ₹ 1,53,600.',
    explanation: 'The change has made room. Money comes when the room is used, for example with 320 more kettles a week.',
    choices: [
      ['Right: a change without more profit has failed', 'Looked at one line only.', 'Free time and days through the stream have changed.', 'key'],
      'The gain is room, which now needs a use',
      ['Wrong: pay has fallen by a fifth of its amount', 'Took free time for lower pay.', 'The same ten people are paid.'],
      ['Wrong: profit will rise by itself in the next weeks', 'Waited for the gain.', 'Without more orders or less bought work, nothing changes.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'medium',
    text: 'In year 3, Vedika Fans has cut its stock by a further 1,000 fans. Profit in the accounts is ₹ 3,80,000, against ₹ 5,00,000 before the cuts. A bank clerk asks whether the business has become worse. What is right?',
    hints: ['Each fan in stock carries ₹ 120 of fixed cost from an earlier year.'],
    working: '1,000 × ₹ 120 = ₹ 1,20,000 of fixed cost comes out of stock. In cash, 1,000 × ₹ 180 are not spent.',
    explanation: 'Sales, prices and costs are the same. ₹ 1,20,000 of the fixed cost of earlier years is charged now, and there is ₹ 1,80,000 more cash than in a year without a cut.',
    choices: [
      ['Yes: each fan now earns ₹ 12 less than it did before', 'Spread the fall over all fans.', 'Price and cost of a fan are the same.', 'key'],
      ['Yes: fixed cost has risen by ₹ 1,20,000 in this year', 'Took a charge for a payment.', 'It was paid in earlier years.'],
      'No: earlier fixed cost comes out, and cash has risen',
      ['No: the accounts are wrong and should show ₹ 5,00,000', 'Rejected the accounts.', 'They follow full costing. They only need to be explained.'],
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**Good work, bad report**',
      'A plant changes to lean work: small lots, short waits, little stock. Customers get their goods in days, no longer in weeks. Then the cost report arrives, full of red figures. Machines stand still. Overhead is “not recovered”. Profit is lower. What has gone wrong?',
      '',
      'Nothing. The report was made for another way of working. It asks whether each step is **busy**. Lean work asks whether goods **flow** to the customer.',
      '',
      '- Overhead recovered by hours rewards goods for the store.',
      '- A good price variance rewards steel for ten months.',
      '- Notes for each order and minute cost time and come too late.',
      '',
      'Lean accounting has two sides. It gives lean work the right figures. And it takes waste out of the work of accounting itself.',
    ].join('\n'),
  },
  {
    type: 'steps',
    title: 'From the cost of a stream to the profit of the firm',
    steps: [
      { title: 'Form value streams', md: 'A value stream takes in all steps for one family of products, from the order to the payment. One manager answers for it.' },
      { title: 'Add up its costs each week', md: 'Material, pay, machines, repairs and the space that it uses. All are **direct** costs of the stream. A buyer or an engineer who works for it alone belongs to it.' },
      { title: 'Keep the rest apart', md: 'Board, audit and yearly accounts are **business-sustaining costs**. They are not spread over the streams.' },
      { title: 'Write a plain statement', md: 'Sales − material − other costs of the stream = profit of the stream. No variances, no recovery.' },
      { title: 'Join it to the accounts', md: 'Profits of all streams − sustaining costs ± change in stock = profit in the accounts. If stock falls, the change is taken off. If it grows, it is added.' },
    ],
  },
  {
    type: 'example',
    title: 'Worked example: a box score',
    md: [
      `Anvay Homeware has a stream “Kettles” with ten people, or ${PEOPLE_HOURS} hours a week. A kettle takes 15 minutes, sells for ₹ 500 and needs material for ₹ 220. All other costs of the stream are ₹ 1,60,000 a week.`,
      '',
      `**The change:** shorter set-ups and tidy places cut the lost time from ${before.waste} to ${after.waste} hours. The money does not move: the same kettles are sold and the same people are paid. But free time grows from ${share(before.free)} to ${share(after.free)}.`,
      '',
      `**The use:** ${n(used.sent - after.sent)} more kettles a week need 80 hours. They bring ${n(used.sent - after.sent)} × (₹ 500 − ₹ 220) = **₹ ${n(used.profit - after.profit)} more profit**. The average cost of a kettle falls from ₹ ${before.average} to ₹ ${used.average}.`,
    ].join('\n'),
    table: {
      caption: 'Box score of the stream “Kettles”, one week',
      head: ['Line', 'Before', 'After the change', 'Free time in use'],
      rows: [
        ['Kettles sent for each person', '80', '80', '112'],
        ['Days through the stream', '18', '6', '6'],
        ['Productive time', ...WEEKS.map((w) => share(w.work))],
        ['Time used without value', ...WEEKS.map((w) => share(w.waste))],
        ['Free time', ...WEEKS.map((w) => share(w.free))],
        ['Sales (₹)', ...WEEKS.map((w) => n(w.sales))],
        ['Material (₹)', ...WEEKS.map((w) => n(w.material))],
        ['Other costs of the stream (₹)', ...WEEKS.map((w) => n(w.other))],
        ['Profit of the stream (₹)', ...WEEKS.map((w) => n(w.profit))],
      ],
    },
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'diagram',
    svg: picture,
    alt: 'Bars for four years of Vedika Fans, in ₹ lakh. Profit at full cost: 5.0, 3.2, 3.8 and 5.0. Cash: 5.0, 7.7, 6.8 and 5.0. While stock falls in years 2 and 3, profit is low and cash is high.',
  },
  {
    type: 'why',
    md: [
      '**Why does profit fall when stock is cut?**',
      'Vedika Fans sells 10,000 fans a year. Its factory has a fixed cost of ₹ 12,00,000, or ₹ 120 a fan. A fan has a variable cost of ₹ 180. At full cost, each fan in the store carries both.',
      '',
      'In year 2, the firm sells 10,000 fans and makes only 8,500. The other 1,500 come from the store and bring 1,500 × ₹ 120 = **₹ 1,80,000 of old fixed cost** into this year. So profit falls from ₹ 5,00,000 to ₹ 3,20,000. In cash, the firm saves 1,500 × ₹ 180 = ₹ 2,70,000, as it makes fewer fans.',
      '',
      'In year 4, stock no longer changes, and profit is back. The effect comes from the **change** in stock, not from its level. So tell owners and banks beforehand, and do not tie a bonus to this profit. Marginal costing would show no fall.',
    ].join('\n'),
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'text',
    md: [
      '**Decisions with a value stream**',
      'The average cost of a stream is a good guide to its trend. It is a poor guide to a single order. For an order, ask what **changes**: material, overtime, a special tool. Pay, machines and space are there in any case, as long as the box score shows free time.',
      '',
      'Free time can be used for more sales, for work that is now bought, or for improvement. If it is scarce, begin with the use that brings most for an hour. If it has no use, it saves no rupee.',
      '',
      '**Where the simple way ends**',
      '- A large machine used by several streams needs a rule: charge each for the hours that it uses, and show free hours as a cost of the firm.',
      '- Weekly costs mislead while material is bought for months. Low stock comes first.',
      '- Accounts for owners and tax still need a value for stock.',
      '- Prices in the long run must cover all costs, those of the firm included.',
    ].join('\n'),
  },
  {
    type: 'text',
    md: [
      '**Three principles**',
      '- **Customer value:** those who use figures inside the firm get the right ones in time.',
      '- **Continuous improvement:** accounting makes its own work simpler and better.',
      '- **Respect for people:** it looks for causes together with others and learns from them.',
      '',
      '**Tools**',
      '- A **value stream map** shows steps and waits, today and as they should be.',
      '- **Kaizen** means many small improvements. **Plan, do, check, act** is the loop for each of them.',
      '- **Visual boards** show goals and results at the place of work.',
      '- A **transaction elimination matrix** lists which entries can go, and when: only after the process is under control without them.',
      '- **Hoshin planning** carries the few aims of the firm down to each level.',
      '- **Sales, operations and financial planning** brings orders, capacity and money together each month.',
      '- **Target costing** starts from what a buyer would pay.',
      '- A **plain statement** shows sales and costs without variances.',
      '- A **performance measurement linkage chart** ties the measures of cell, stream, plant and firm to the strategy.',
      '',
      '**From principles to practice.** Another common list sorts practices and tools under five headings:',
      '- **Lean and simple accounting:** take waste out of entries and reports (maps, kaizen, plan-do-check-act).',
      '- **Accounting that supports lean change:** control and cost by stream (linkage chart, boards, box score, stream costing, target costing).',
      '- **Clear and timely information:** plain statements, figures on boards, decisions by what changes.',
      '- **Planning from a lean point of view:** hoshin planning, joint monthly planning, capacity and capital seen in the box score, investing in people.',
      '- **Stronger internal control:** fewer entries, but tested ones (elimination matrix, maps with controls), and a simple value for a low stock.',
    ].join('\n'),
  },
];

const card = cardMaker(T);
const cards = [
  card('c1', 'Lean accounting, two sides', 'Figures that support lean work, and accounting without waste of its own.', 'A weekly stream statement; nine steps of closing cut to five.', 'Seeing only the shop floor.'),
  card('c1', 'Why recovery of overhead misleads', 'It rewards hours worked, whether or not anybody has ordered the goods.', '9,000 lids made, 5,000 needed.', 'Reading “recovered” as “earned”.'),
  card('c2', 'Value stream', 'All steps for one family of products, from the order to the payment.', 'Sales, buying, making, sending and billing of kettles.', 'Taking a department for a stream.'),
  card('c2', 'Costs of a value stream', 'Material, pay, machines, repairs, support and the space used. All count as direct.', 'The buyer who orders for kettles only.', 'Spreading the head office over streams.'),
  card('c2', 'Average cost in a stream', 'Costs of the week ÷ units **sent** to customers.', '₹ 3,36,000 ÷ 800 = ₹ 420.', 'Dividing by units made.'),
  card('c3', 'Business-sustaining costs', 'Costs of the firm as a whole, shown outside the streams.', 'Board, audit, yearly accounts.', 'Forgetting that the streams must cover them.'),
  card('c3', 'From streams to accounts', 'Profits of streams − sustaining costs + rise (or − fall) in stock.', '9,10,000 − 2,40,000 − 1,30,000 = 5,40,000.', 'Adding a fall in stock.'),
  card('c4', 'Three parts of the box score', 'Operational, capacity, financial.', 'Days through the stream; free time; profit.', 'Looking at the money only.'),
  card('c4', 'Three kinds of time', 'Productive, used without value, free. Together 100%.', '50% + 35% + 15%.', 'Calling set-ups free time.'),
  card('c5', 'Stock falls: profit and cash', 'At full cost, profit falls by the units × fixed cost in each. Cash rises.', '1,500 × ₹ 120 = ₹ 1,80,000.', 'Taking the fall in profit for bad work.'),
  card('c5', 'When does the effect end?', 'As soon as stock stops falling.', 'Year 4: profit is back.', 'Stopping lean work after the first year.'),
  card('c6', 'Order below the average cost', 'It can pay, if free time is there and the price covers what the order adds.', 'Price ₹ 275, material ₹ 210, average cost ₹ 300.', 'Refusing it because of the average cost.'),
  card('c6', 'Free hours', 'They are worth what is done with them.', '80 hours for 320 more kettles: ₹ 89,600.', 'Multiplying them by the pay.'),
  card('c7', 'Three principles', 'Customer value, continuous improvement, respect for people.', 'The right figure on Monday at nine.', 'Using figures to blame people.'),
  card('c7', 'Five headings of lean accounting in practice', 'Lean and simple accounting; accounting that supports lean change; clear and timely information; planning from a lean point of view; stronger internal control.', 'Box score: supports lean change. Elimination matrix: internal control.', 'Mixing them up with the three principles.'),
  card('c7', 'Performance measurement linkage chart', 'Ties the measures of cell, stream, plant and firm to the strategy.', 'Aim: short waits. Stream: days from order to delivery. Cell: units each hour against the need.', 'Measures that pull in different directions.'),
  card('c7', 'Transaction elimination matrix', 'A list of entries that can go once a process is under control.', 'Scans of an order that is out after two days.', 'Dropping controls on the first day.'),
  card('c8', 'Shared machine', 'Charge each stream for the hours it uses. Free hours are a cost of the firm.', '₹ 1,92,000 ÷ 80 × 10 = ₹ 24,000.', 'Dividing by the hours used.'),
];

const written: WrittenQuestion[] = [
  {
    conceptId: 'c2',
    difficulty: 'easy',
    text: 'The stream “Pumps” has a cleaner who works in its hall only, a lawyer who drew up the statutes of the firm, and a designer who divides the week equally between pumps and fans. Whose pay belongs to the stream, and to what extent?',
    hints: ['For whom is the work done?'],
    working: 'Cleaner: pumps only, in full. Designer: half of the week. Lawyer: the firm as a whole.',
    explanation: 'The cleaner in full and half of the designer. The lawyer’s work sustains the firm.',
    choices: [
      ['None of them, as none of them makes a pump', 'Kept the old idea of direct cost.', 'In a stream, all who work for it are direct.', 'key'],
      'The cleaner in full and the designer by half',
      ['All three in full, as pumps need them all', 'Charged too much.', 'The lawyer works for the whole firm, and the designer for fans as well.'],
      ['The designer in full and the cleaner by half', 'Mixed up the two.', 'The cleaner works in this hall only.'],
    ],
  },
  {
    conceptId: 'c3',
    difficulty: 'medium',
    text: 'All streams of a firm together show a profit of ₹ 14 lakh for a month. Sustaining costs are ₹ 9 lakh. The accounts, with stock at full cost, show ₹ 2 lakh. All other figures agree. What has happened to stock?',
    hints: ['14 − 9 = 5. Why do the accounts show less?'],
    working: '14 − 9 = 5. Accounts: 2. Difference: −3. The change in stock is a fall of ₹ 3 lakh.',
    explanation: 'Stock has fallen by ₹ 3 lakh. The accounts charge goods from earlier months as well.',
    choices: [
      ['It has grown by ₹ 3 lakh', 'Took the wrong direction.', 'Growing stock would make the profit in the accounts higher.', 'key'],
      ['It has fallen by ₹ 12 lakh', 'Forgot the sustaining costs.', '14 − 9 = 5 is the starting point.'],
      ['It has not changed at all', 'Overlooked the gap.', 'Then the accounts would show ₹ 5 lakh.'],
      'It has fallen by ₹ 3 lakh',
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'complex',
    text: 'A stream has 100 free hours a week. A machine for a step that is **not** the narrow point would set free 40 more. It costs ₹ 25,000 a week in lease. The proposal says: “40 hours × ₹ 900 for pay and overhead = ₹ 36,000 saved.” There is no more demand, and no work is bought from outside. What does the lease change?',
    hints: ['Who will be paid less, once the hours are free?'],
    working: 'Sales: the same. Pay and overhead: the same. Lease: + ₹ 25,000 a week.',
    explanation: 'Profit falls by ₹ 25,000 a week. The hours are free already and have no use. ₹ 900 is a rate from the old cost system, not money.',
    choices: [
      ['Profit rises by ₹ 11,000 a week', 'Valued free hours at a rate.', 'Neither pay nor overhead falls.', 'key'],
      ['Profit rises by ₹ 36,000 a week', 'Forgot the lease as well.', 'The lease must be paid, and nothing is saved.'],
      ['Profit does not change at all', 'Saw only the free hours.', 'The lease is a new cost.'],
      'Profit falls by ₹ 25,000 a week',
    ],
  },
  {
    conceptId: 'c8',
    difficulty: 'medium',
    text: 'A stream makes two pumps. The small one needs 10 minutes at the narrow machine, the large one 30. This machine is always busy, and more small pumps could be sold. The stream earns well with the small pump. Its average cost is ₹ 800 for each pump sent. Sales wants to offer the large one at ₹ 850, as this is “above cost”. What is the best objection?',
    hints: ['How many small pumps could be made in the time of a large one?'],
    working: 'One large pump takes the time of three small ones at the narrow machine.',
    explanation: 'The average hides that the large pump takes three times as much of the scarce time. Its price must make up for three small pumps that are not made.',
    choices: [
      ['₹ 850 is below ₹ 800 plus a usual profit of 10%', 'Used the average as a base for the price.', 'The average does not fit either of the two pumps.', 'key'],
      'It takes the scarce time of three small pumps',
      ['A stream must never make two kinds of pumps', 'Took the stream too narrowly.', 'A family of products may have several members.'],
      ['The average cost leaves out the head office', 'Named a true but smaller point.', 'Even with it, the use of the narrow machine would be hidden.'],
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'medium',
    text: 'A firm has just begun with lean work. Stock lies in nine stores, and counts are often wrong. The accountant wants to drop all stock entries at once, “as lean accounting does not need them”. What do you advise?',
    hints: ['When is an entry waste, and when is it still a control?'],
    working: 'Condition for dropping an entry: the process is under control without it. Here, it is not yet.',
    explanation: 'First cut and order the stock. Then drop the entries step by step, as listed in a transaction elimination matrix.',
    choices: [
      ['Drop them now, as entries add no value', 'Forgot the condition.', 'While stock is large and unclear, they are the only control.', 'key'],
      ['Keep them for good, as the law asks for it', 'Went to the other extreme.', 'The law asks for a sound value of stock, not for each entry.'],
      'First bring stock down, then drop them in steps',
      ['Double them, as the counts are often wrong', 'Added waste.', 'More entries do not remove the cause of wrong counts.'],
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

const ladder = [
  lessonLevel(T, 1, 'Lesson: good work, bad report'),
  cardsLevel(T, 2, 'Cards: streams, box score and stock'),
  questionLevel(T, 3, 'recognition', 'What belongs where?', 10, 0.8, { templateIds: ['K07.where-the-cost-goes', 'K07.part-of-the-box-score', 'K07.match-tool-and-use', 'K07.true-of-value-stream-costs'] }),
  questionLevel(T, 4, 'practice', 'First costs of a stream', 10, 0.7, { kinds: ['mcq'], difficulty: ['easy'], handwrittenIds: hwIds(T, 1) }),
  questionLevel(T, 5, 'guided', 'Stream profit, free time, falling stock', 8, 0.7, { templateIds: ['K07.profit-of-a-value-stream', 'K07.capacity-that-is-free', 'K07.profit-while-stock-falls'], handwrittenIds: hwIds(T, 2) }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Reports, principles and limits', 10, 0.7, { templateIds: ['K07.report-that-misleads', 'K07.which-principle', 'K07.true-of-falling-stock', 'K07.tf-limits-of-lean-accounting'], handwrittenIds: hwIds(T, 4, 5) }),
  questionLevel(T, 7, 'medium', 'Medium mix', 10, 0.7, { kinds: ['mcq'], difficulty: ['medium'] }),
  questionLevel(T, 8, 'complex', 'Orders, free hours, cash and accounts', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 3) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 210 }),
];

const glossary = [
  { term: 'Lean accounting', definition: 'Accounting that supports lean work with simple, quick figures and removes waste from its own work.' },
  { term: 'Value stream', definition: 'All steps for one family of products, from the order of a customer to the payment.' },
  { term: 'Value stream costing', definition: 'Adding up all costs of a value stream, usually each week, without spreading them over orders.' },
  { term: 'Business-sustaining cost', definition: 'A cost of the firm as a whole that no value stream causes.' },
  { term: 'Box score', definition: 'A short table with operational, capacity and financial figures of one value stream.' },
  { term: 'Free capacity', definition: 'Time of people or machines that is neither productive nor used up by set-ups, rework and the like.' },
  { term: 'Value stream map', definition: 'A drawing of all steps, stocks and waits on the way to the customer.' },
  { term: 'Kaizen', definition: 'Steady improvement in small steps by those who do the work.' },
  { term: 'Hoshin planning', definition: 'A way to carry the few main aims of a firm down to each level. Also called policy deployment.' },
  { term: 'Transaction elimination matrix', definition: 'A plan that shows which entries can be dropped at which stage of lean work.' },
  { term: 'Overhead recovered', definition: 'Overhead charged to output at a rate set in advance.' },
  { term: 'Sales, operations and financial planning', definition: 'A monthly plan that joins expected orders, capacity and results.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P16',
    unitId: 'P16-M2',
    unitTitle: 'Quality cost management',
    title: 'Lean accounting',
    summary: 'Why usual cost reports hold lean work back; cost and profit of a value stream; the box score with flow, use of time and money; why reported profit falls while stock is cut and cash rises; orders and the use of free hours; principles, tools and limits.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
