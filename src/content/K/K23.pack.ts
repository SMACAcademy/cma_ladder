/**
 * K23 Just in time and its measures: the topic pack. What just in time saves and risks in rupees, suppliers compared by whole cost,
 * making to demand or ahead, and measures that show, or hide, whether it works. How cards, takt and pull work belongs to T20.
 */
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';

const T = 'K23';

const concepts: Concept[] = [
  { id: 'c1', title: 'What small lots need', oneLiner: 'Little stock works only with quick set-ups, sound parts and cheap orders.', links: ['c2', 'c4'] },
  { id: 'c2', title: 'The yearly gain', oneLiner: 'Holding cost, rent and pay that end, less deliveries, leases and stops.', links: ['c1', 'c4'] },
  { id: 'c3', title: 'Suppliers by whole cost', oneLiner: 'Price, orders, stock, inspection, returns and delays belong together.', links: ['c2', 'c4'] },
  { id: 'c4', title: 'The risk in rupees', oneLiner: 'Expected stops × cost of each, and the buffer that costs least.', links: ['c2', 'c3'] },
  { id: 'c5', title: 'Make to order, or ahead?', oneLiner: 'Compare months in stock with overtime, piece by piece.', links: ['c2', 'c7'] },
  { id: 'c6', title: 'Measures of the flow', oneLiner: 'Time, the customer’s wish, what was missed and by how much, and the answer.', links: ['c7', 'c3'] },
  { id: 'c7', title: 'Measures that mislead', oneLiner: 'People do what they are measured by. Ask what the figure makes them do.', links: ['c6', 'c5'] },
];

// ---------------------------------------------------------------- the worked example

/** Madhavi Pumps changes its castings to daily deliveries. */
export const PLAN = { from: 2_400_000, to: 400_000, rate: 15, rent: 160_000, let: 75, pay: 210_000, people: 1, deliveries: 200, each: 700, lease: 90_000, stops: 6, stop: 20_000 } as const;
export const SAVED = [((PLAN.from - PLAN.to) * PLAN.rate) / 100, (PLAN.rent * PLAN.let) / 100, PLAN.people * PLAN.pay] as const;
export const SPENT = [PLAN.deliveries * PLAN.each, PLAN.lease, PLAN.stops * PLAN.stop] as const;
export const GAIN = SAVED.reduce((a, b) => a + b, 0) - SPENT.reduce((a, b) => a + b, 0);
/** Its buffer: stops of a day in a year with a buffer of 0 to 3 days, at ₹ 20,000 each, and ₹ 30,000 a year for each day of buffer. */
export const STOPS = [6, 2, 1, 0] as const;
export const BUFFER = STOPS.map((d, b) => (d * 20_000 + b * 30_000) / 1000);

const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c2',
    difficulty: 'medium',
    text: 'The works head of Madhavi Pumps says: “We set ₹ 20,00,000 free. That is our gain in the first year, and again in the second.” What is right?',
    hints: ['What is paid less in each year because of the smaller stock?'],
    working: '₹ 20,00,000 come out of the store once. Yearly: 15% of ₹ 20,00,000 = ₹ 3,00,000 of holding cost.',
    explanation: 'The ₹ 20,00,000 are money of the firm that lay in the store and now lies in the bank. What the firm gains each year is the holding cost of ₹ 3,00,000.',
    choices: [
      ['It is a gain in the first year only, and nothing after that', 'Took money set free for profit.', 'No profit arises when stock turns into cash.', 'key'],
      'It is cash once, and ₹ 3,00,000 of holding cost each year',
      ['It is a gain of ₹ 20,00,000 in each year', 'Counted the same stock again and again.', 'The stock can fall by this sum only once.'],
      ['It is no gain at all, as the castings have to be bought in any case', 'Overlooked the cost of holding.', 'Capital, insurance and loss of 15% a year end.'],
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'medium',
    text: 'In the drawing, a better road brings the stops without a buffer down from six a year to two, with a buffer of one day to one, and with two days to none. The other figures stay the same. Which buffer is best now?',
    hints: ['Work out stops × ₹ 20,000 + days × ₹ 30,000 for each size.'],
    working: 'No buffer: 2 × 20,000 = ₹ 40,000. One day: 20,000 + 30,000 = ₹ 50,000. Two days: ₹ 60,000.',
    explanation: 'No buffer, at ₹ 40,000 a year. The road has done what the stock did before. This is the order of just in time: first the cause, then the stock.',
    choices: [
      ['One day, as before', 'Kept the answer to the old figures.', 'One day now costs ₹ 50,000, against ₹ 40,000 without a buffer.', 'key'],
      ['Two days, as then no stop is left', 'Looked at the stops alone.', 'Two days of buffer cost ₹ 60,000 to save stops for ₹ 40,000.'],
      ['Half a day, as the stops have fallen', 'Guessed a size that is not in the figures.', 'Only whole days are known here.'],
      'None',
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

/** Yearly cost for each buffer: 1 px for ₹ 1 thousand. Each bar has its figure above and its name below. */
const barSvg =
  '<svg viewBox="0 0 360 190" role="img" xmlns="http://www.w3.org/2000/svg"><g fill="none" stroke="currentColor"><path d="M20 150H340" stroke-width="1"/>' +
  BUFFER.map((v, i) => `<rect x="${36 + i * 80}" y="${150 - v}" width="48" height="${v}" stroke-width="${i === 1 ? 2.5 : 1.5}"${i === 1 ? ' fill="currentColor" fill-opacity="0.25"' : ''}/>`).join('') +
  '</g><g font-family="sans-serif" font-size="12" fill="currentColor" text-anchor="middle">' +
  BUFFER.map((v, i) => `<text x="${60 + i * 80}" y="${142 - v}">${v}</text><text x="${60 + i * 80}" y="170">${['None', '1 day', '2 days', '3 days'][i]}</text>`).join('') +
  '</g></svg>';

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**What you know, and what is new**',
      'You already know how a works makes only what is asked for: takt, cards, small lots, the seven wastes (Lean management and just in time). This lesson asks the question of the cost accountant: **what does it bring in rupees, what does it risk, and how do we see whether it works?**',
      '',
      '**In short,** just in time means that goods arrive when they are needed. An actual order gives the signal (**demand-pull**), and stock is kept very low. Its advantages are less money and space tied up, fewer old or spoilt goods, faults that are found at once, and quick changes to what customers want. Its drawbacks are the other side of this: hardly any room for mistakes, much reliance on suppliers, more orders and trips, and no goods for a sudden large order.',
      '',
      '**Small lots have a price.** The best lot falls only with the square root of the cost of an order. For half the lot, the cost of an order must fall to a **quarter**. So the way to small stocks leads through quick set-ups, standing contracts and data that pass from computer to computer (**EDI**).',
      '',
      '**Before the start:** support from the top, time, training, a new layout, care of machines before they fail, places with about equal capacity, and a few suppliers whom the firm can trust.',
    ].join('\n'),
  },
  {
    type: 'example',
    title: 'Worked example: what does it bring in a year?',
    md: [
      'Madhavi Pumps wants its castings each day. Average stock would fall from ₹ 24,00,000 to ₹ 4,00,000. Capital, insurance and loss cost 15% of the stock a year. Three quarters of a store rented for ₹ 1,60,000 could be let at the same rent. One storekeeper, paid ₹ 2,10,000, would fill a vacant post. There would be 200 more deliveries at ₹ 700, a lease of ₹ 90,000 for a new gate, and about 6 stops of the line a year at ₹ 20,000.',
      '',
      'The firm gains **₹ 2,80,000 a year**. Each line passes the same test: **is it paid less, or more, in every year because of the change?**',
    ].join('\n'),
    table: {
      caption: 'Yearly gain of daily deliveries (₹)',
      head: ['Point', 'Working', 'Saved', 'Spent'],
      rows: [
        ['Holding cost', '15% of 20,00,000', '3,00,000', '—'],
        ['Rent of the store', '75% of 1,60,000', '1,20,000', '—'],
        ['Storekeeper', 'one post', '2,10,000', '—'],
        ['Deliveries', '200 × 700', '—', '1,40,000'],
        ['Lease of the gate', 'a year', '—', '90,000'],
        ['Stops', '6 × 20,000', '—', '1,20,000'],
        ['**Total**', '**gain 2,80,000**', '**6,30,000**', '**3,50,000**'],
      ],
    },
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'text',
    md: [
      '**The risk in rupees**',
      'A stop costs overtime for what can be made up later, and **contribution** for what is never sold. Pay for the time of the stop is due in any case. Multiply by the stops expected in a year, and put the sum beside the savings. Three questions follow:',
      '- **How many stops end the gain?** Here ₹ 2,80,000 ÷ ₹ 20,000 = 14 more than the six expected.',
      '- **Would a small buffer pay?** Compare its cost with the stops that it prevents.',
      '- **Which material?** Test each group alone. Seats and motors may gain, while screws and seals cost less to keep than to order.',
      '',
      '**The buffer of Madhavi Pumps.** One day of castings costs ₹ 30,000 a year. Without a buffer there are 6 stops a year, with one day 2, with two days 1, and with three days none. The drawing shows the yearly cost in ₹ thousand: one day is best, at ₹ 70,000.',
    ].join('\n'),
  },
  {
    type: 'diagram',
    svg: barSvg,
    alt: 'Four bars with the yearly cost of buffer and stops in ₹ thousand: 120 without a buffer, 70 with one day, 80 with two days and 90 with three days. The bar for one day is the lowest.',
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'table',
    table: {
      caption: 'What to measure, and what to beware of',
      head: ['Measure', 'What it asks', 'Beware'],
      rows: [
        ['Lead time', 'How long from the order to the goods in the customer’s hands?', 'An average can hide a few very late orders'],
        ['The customer’s wish', 'Which service does the customer really want?', 'Speed that nobody asked for costs money'],
        ['On time in full', 'What share came as promised, with nothing missing?', 'The share also rises when later dates are promised'],
        ['Missed, by how much', 'Minutes, hours or days? What did it cost?', 'A plain count treats all delays alike'],
        ['Answer to a failure', 'How soon was the customer told? Was the cause removed?', 'Learn from good deliveries too'],
        ['Stock turnover', 'How often is the average stock used up in a year?', 'Stock on one day can be made to look low'],
      ],
    },
  },
  {
    type: 'why',
    md: [
      '**Why not always make to order?**',
      'Because a season has to be met by something: by stock, or by hours at a higher rate. If a piece costs ₹ 12 for a month in stock and ₹ 20 more in overtime, one month ahead is cheaper than overtime, and two months ahead are dearer. So the best plan is often a mixture. Doubt about the orders speaks for overtime, since what was not made cannot stay unsold.',
      '',
      '**Why do good people work against just in time?**',
      'Because of what they are measured by. A buyer who is judged by price will take large lots. A shop that is judged by busy machines will fill the store. Neither is to blame. So change the measure before you change the people: one goal for the whole flow, from the supplier to the customer.',
      '',
      '**Who pays for the stock?** If the supplier now holds it, the cost has moved and not gone. It comes back in the price. Only shorter set-ups and smaller lots on both sides take it out of the chain.',
    ].join('\n'),
  },
];

// ---------------------------------------------------------------- cards

const card = cardMaker(T);

const cards = [
  card('c1', 'Demand-pull', 'An actual order gives the signal to make or bring a product.', 'A tray is filled again when it has been emptied.', 'Making to a forecast and calling it just in time.'),
  card('c1', 'Cost of an order for a smaller lot', 'Lot ÷ 3 needs an order cost ÷ 9.', '₹ 450 today, ₹ 50 for a third of the lot.', 'Letting the cost fall in the same ratio as the lot.'),
  card('c1', 'Drawbacks of just in time', 'Little room for mistakes, reliance on suppliers, more orders and trips, no goods for a sudden order.', 'One late lorry stops the line.', 'Naming the advantages only.'),
  card('c2', 'Yearly gain of just in time', 'Holding cost on the fall in stock + rent and pay that end − deliveries − leases − stops.', '₹ 6,30,000 − ₹ 3,50,000 = ₹ 2,80,000.', 'Adding the money that was set free.'),
  card('c2', 'Least fall in stock that pays', 'Other yearly cost of the change ÷ holding cost of one rupee of stock.', '₹ 1,80,000 ÷ 20% = ₹ 9,00,000.', 'Taking the cost of all deliveries, not only of the further ones.'),
  card('c3', 'Whole cost of a supplier', 'Price + orders + stock + inspection + returns + delays.', '₹ 4 less in price, and ₹ 6 more for faults.', 'Buying at the lowest price.'),
  card('c3', 'Highest rise in price for daily loads', '(Saving on stock and inspection − cost of more orders) ÷ pieces a year.', '₹ 36,000 ÷ 24,000 = ₹ 1.50 each.', 'Forgetting that the rise is paid on every piece.'),
  card('c4', 'Cost of a stop', 'Overtime for what is made up + contribution of what is never sold.', '60% made up, 40% lost.', 'Adding pay that is due in any case.'),
  card('c4', 'Buffer with the least cost', 'Add the cost of the buffer and of the stops that are left. Do this for each size.', '120, 70, 80, 90: one day is best.', 'Choosing none on principle, or full safety.'),
  card('c4', 'Stops until the gain is gone', 'Yearly gain ÷ cost of a stop, rounded down.', '₹ 2,80,000 ÷ ₹ 20,000 = 14.', 'Leaving out that some stops are already in the gain.'),
  card('c5', 'Ahead or in overtime?', 'Months in stock × monthly cost, against the higher pay for overtime.', '1 × ₹ 12 is below ₹ 20, and 2 × ₹ 12 is above it.', 'Filling the earliest month first.'),
  card('c6', 'On time in full', 'Orders without any fault ÷ all orders. Count orders with two faults once.', '200 − (18 + 12 − 5) = 175: 87.5%.', 'Taking the better of the two shares.'),
  card('c6', 'Throughput time ratio', 'Hours of work on an order ÷ its whole time in the works.', '6 ÷ 60 = 10%.', 'Trying to raise it by faster work and not by less waiting.'),
  card('c6', 'Four questions on delivery', 'How long? What does the customer want? What was missed, and by how much? What did we do about it?', 'Two days late is not 15 minutes late.', 'A plain count of missed loads.'),
  card('c7', 'Test for a measure', 'Ask: what would I do if I were paid by this figure?', 'Paid by price: large lots.', 'Blaming the person and keeping the measure.'),
  card('c7', 'Stock moved to the supplier', 'The cost stays in the chain and comes back in the price.', '10% saved here, 14% paid there.', 'Reporting it as a saving.'),
];

// ---------------------------------------------------------------- hand-written questions

const written: WrittenQuestion[] = [
  {
    conceptId: 'c6',
    difficulty: 'easy',
    text: 'A supplier made 200 deliveries. 18 were late, 12 were not complete, and 5 of these were both. What share came on time and in full?',
    hints: ['How many deliveries had at least one fault?'],
    working: '18 + 12 − 5 = 25 with a fault. 200 − 25 = 175. 175 ÷ 200 = 87.5%.',
    explanation: '87.5%. The five deliveries with both faults are in each of the two numbers, but each of them is one delivery only.',
    choices: [
      ['85%', 'Took off the five deliveries twice.', 'They are among the 18 and among the 12.', 'key'],
      ['91%', 'Looked at the time only.', 'Seven more were on time but not complete.'],
      '87.5%',
      ['97.5%', 'Took off only those with both faults.', 'One fault is enough.'],
    ],
  },
  {
    conceptId: 'c1',
    difficulty: 'easy',
    text: 'Which change prepares a works best for lots of a third of today’s size?',
    hints: ['What makes small lots dear?'],
    working: 'Three times as many lots need three times as many set-ups. Only shorter set-ups make room for them.',
    explanation: 'Shorter set-ups. With three times as many lots, the hours for setting up would triple. The best lot is a third only if a set-up costs a ninth.',
    choices: [
      ['A larger store near the line', 'Prepared for more stock.', 'Small lots are meant to need less room.', 'key'],
      ['A bonus for each unit made', 'Rewarded large lots.', 'Whoever is paid by units avoids set-ups.'],
      ['A yearly count of the stock', 'Chose a check of the past.', 'It does not make a small lot any cheaper.'],
      'Set-ups that take a small part of today’s time',
    ],
  },
  {
    conceptId: 'c3',
    difficulty: 'medium',
    text: 'A firm buys 20,000 seals a year. Supplier P asks ₹ 40 and delivers sound seals each day. Supplier Q asks ₹ 37. With Q, inspection would cost ₹ 0.50 a seal, 2% of the seals would come back at ₹ 60 each, and four late loads a year would cost ₹ 9,000 each. All else is equal. Which statement is right?',
    hints: ['Add up what Q brings beside its price, for the year.'],
    working: 'Q: 20,000 × ₹ 0.50 = ₹ 10,000. 400 × ₹ 60 = ₹ 24,000. 4 × ₹ 9,000 = ₹ 36,000. Together ₹ 70,000. The price saves 20,000 × ₹ 3 = ₹ 60,000.',
    explanation: 'P is better by ₹ 10,000 a year. With two late loads fewer, Q would be ahead. So the firm should ask how sure the four late loads are.',
    choices: [
      ['Q is better by ₹ 60,000', 'Looked at the price only.', 'The faults and delays of Q cost ₹ 70,000.', 'key'],
      ['Q is better by ₹ 26,000', 'Left out the late loads.', 'They cost ₹ 36,000 a year.'],
      'P is better by ₹ 10,000',
      ['P is better by ₹ 70,000', 'Forgot the lower price of Q.', 'It saves ₹ 60,000 a year.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'complex',
    text: 'A works can make 1,000 fans a month in normal hours, at the same pay whatever is made. Orders: 700 in the first month, 900 in the second and 1,300 in the third. A fan costs ₹ 12 for each month in stock and ₹ 20 more in overtime. Nothing is in stock at the start or wanted at the end. What is the least cost of storing and overtime?',
    hints: ['300 fans are missing in the third month. What does one of them cost in each way?', 'How many can the second month make?'],
    working: 'One month ahead ₹ 12, overtime ₹ 20, two months ahead ₹ 24. The second month has room for 100: 100 × ₹ 12 = ₹ 1,200. Overtime: 200 × ₹ 20 = ₹ 4,000. Together ₹ 5,200.',
    explanation: '₹ 5,200: 100 fans in the second month and 200 in overtime. To make the 200 in the first month would cost ₹ 4,800 in place of ₹ 4,000.',
    choices: [
      ['₹ 6,000', 'Made all 300 in overtime.', '100 can be made one month ahead for ₹ 12 each.', 'key'],
      '₹ 5,200',
      ['₹ 3,600', 'Stored all 300 for one month.', 'The second month has room for only 100.'],
      ['₹ 7,200', 'Made all 300 in the first month.', 'Two months in stock cost ₹ 24 a fan, more than overtime.'],
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'medium',
    text: 'After just in time was brought in, the share of orders sent on time rose from 88% to 97%. What should the director look at before praising the dispatch team?',
    hints: ['How could the share rise without any better service?'],
    working: 'The share compares the day of dispatch with the day that was promised. Later promises raise it too.',
    explanation: 'The days that were promised. If they moved from 6 to 15, customers wait longer than before, and the share still rises.',
    choices: [
      ['The number of people in the team', 'Moved to the cost of the team.', 'It does not show whether customers are served better.', 'key'],
      'Whether the promised dates have become later',
      ['Nothing, as 97% is above the usual level', 'Trusted one figure.', 'The same share can stand for quick or slow service.'],
      ['The value of the orders sent in the last month', 'Asked how much and not how well.', 'Sales can rise while service gets worse.'],
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

// ---------------------------------------------------------------- ladder

const ladder = [
  lessonLevel(T, 1, 'Lesson: what just in time brings, and what it risks'),
  cardsLevel(T, 2, 'Cards: gain, risk and measures'),
  questionLevel(T, 3, 'recognition', 'Know the ideas', 10, 0.8, {
    templateIds: ['K23.what-a-measure-tells', 'K23.match-the-term', 'K23.true-what-it-needs'],
    handwrittenIds: hwIds(T, 1, 2),
  }),
  questionLevel(T, 4, 'practice', 'First figures', 10, 0.7, {
    templateIds: ['K23.interest-saved-by-faster-turns', 'K23.yearly-cost-of-late-lorries', 'K23.on-time-and-in-full', 'K23.cost-share-of-the-long-delays'],
  }),
  questionLevel(T, 5, 'guided', 'Gain, lots and suppliers', 8, 0.7, {
    templateIds: ['K23.net-gain-of-the-change', 'K23.order-cost-that-makes-small-lots-right', 'K23.price-rise-that-uses-up-the-gain', 'K23.price-at-which-a-weak-supplier-is-even'],
  }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Which way fits?', 10, 0.7, {
    templateIds: ['K23.how-to-buy-each-part', 'K23.true-making-to-demand', 'K23.tf-measures-of-delivery', 'K23.waiting-to-cut-for-a-better-share'],
    handwrittenIds: hwIds(T, 3, 5),
  }),
  questionLevel(T, 7, 'medium', 'Risk and advice', 10, 0.7, {
    templateIds: ['K23.net-gain-of-the-change', 'K23.price-at-which-a-weak-supplier-is-even', 'K23.late-share-that-ends-the-gain', 'K23.busy-month-by-stock-or-overtime', 'K23.advice-on-measures-and-change'],
  }),
  questionLevel(T, 8, 'complex', 'Harder questions', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 4) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 180 }),
];

const glossary = [
  { term: 'Just in time (JIT)', definition: 'A way of working in which goods arrive or are made when they are needed, with very little stock.' },
  { term: 'Demand-pull', definition: 'An actual order, and not a forecast, gives the signal to make a product.' },
  { term: 'Kanban', definition: 'A card or other visible sign that a part must be brought or made again.' },
  { term: 'Electronic data interchange (EDI)', definition: 'Orders, dates and bills pass from the computer of one firm to that of another.' },
  { term: 'Lead time', definition: 'The time from taking an order to handing over the goods.' },
  { term: 'On time in full', definition: 'The share of orders that came on the promised day with nothing missing.' },
  { term: 'Stock-out', definition: 'A material is missing at the moment when the work needs it.' },
  { term: 'Buffer', definition: 'A small stock kept on purpose against delays or faults.' },
  { term: 'Holding cost', definition: 'Yearly cost of keeping stock: capital, space, insurance, damage and age.' },
  { term: 'Stock turnover', definition: 'Yearly use divided by average stock.' },
  { term: 'Throughput time ratio', definition: 'Time in which value is added to an order, divided by its whole time in the works.' },
  { term: 'Just in time purchasing', definition: 'Buying in small, frequent loads that arrive when the work needs them, mostly under a yearly contract.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P16',
    unitId: 'P16-M4',
    unitTitle: 'Activity based management and just in time (JIT)',
    title: 'Just in time and its measures',
    summary:
      'What just in time saves in a year, what late loads and stops may cost, the buffer that costs least, suppliers compared by their whole cost, making to order or ahead of a busy season, and measures of delivery that show, or hide, whether it works.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
