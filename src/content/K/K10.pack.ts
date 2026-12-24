/**
 * K10 Make or buy, outsourcing and special orders: the topic pack. Cost that stops, several parts with hours short,
 * two short resources, extra equipment, services handed over, orders beyond the spare room, and where the answer turns.
 */
import { formatRupees as r } from '@/engine/math/money';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';

const T = 'K10';

const concepts: Concept[] = [
  { id: 'c1', title: 'What stops if the part is bought', oneLiner: 'Variable cost, whole steps of supervision and machines, and interest on stock may stop. Shares of rent do not.', links: ['c4', 'c8'] },
  { id: 'c2', title: 'Several parts and too few hours', oneLiner: 'Buy first the part whose extra cost is lowest for each hour that it frees.', links: ['c3', 'c7'] },
  { id: 'c3', title: 'Two resources short at once', oneLiner: 'The rankings may differ. Look for the plan that uses up both resources.', links: ['c2'] },
  { id: 'c4', title: 'More equipment, or buy the rest', oneLiner: 'A further machine must earn its cost on the units that the present ones cannot make.', links: ['c1', 'c2'] },
  { id: 'c5', title: 'Handing over a whole service', oneLiner: 'Work out each year of the contract, with single sums at the start and the cost of watching.', links: ['c1', 'c8'] },
  { id: 'c6', title: 'Orders larger than the spare room', oneLiner: 'Charge the order with the contribution of the work that it pushes out, cheapest hours first.', links: ['c7', 'c8'] },
  { id: 'c7', title: 'Buying parts to make room', oneLiner: 'A part may be bought, though dearer, if its hours earn more on an order.', links: ['c2', 'c6'] },
  { id: 'c8', title: 'Where the answer turns, and the risks', oneLiner: 'Give the price or volume at which the advice changes, and name what the figures leave out.', links: ['c5', 'c6'] },
];

// ---------------------------------------------------------------- the worked example

/** Dhruva Coolers: 2,400 machine hours a month, and demand for 650 coolers. */
export const PARTS = [
  { name: 'Tank', hours: 3, make: 420, buy: 510 },
  { name: 'Fan', hours: 2, make: 260, buy: 290 },
  { name: 'Pump', hours: 1, make: 150, buy: 175 },
] as const;
export const HOURS = 2400;
export const DEMAND = 650;
export const CONTRIBUTION = 900;
export const PER_COOLER = PARTS.reduce((s, p) => s + p.hours, 0);
export const NOW = HOURS / PER_COOLER;
export const MISSING = (DEMAND - NOW) * PER_COOLER;
/** Fans for every cooler, then pumps for the rest of the missing hours. */
export const FANS = DEMAND;
export const PUMPS = MISSING - DEMAND * 2;
export const EXTRA = FANS * 30 + PUMPS * 25;
export const RISE = (DEMAND - NOW) * CONTRIBUTION - EXTRA;
/** Pumps for every cooler first, as the foreman proposes. */
export const BY_UNIT = DEMAND * 25 + ((MISSING - DEMAND) / 2) * 30;
export const LEASE = 20_000;
export const LEASE_MONTHS = 6;
/** First check: the fan now costs ₹ 320. */
export const DEAR_FAN = DEMAND * 25 + ((MISSING - DEMAND) / 2) * 60;

const n = (x: number) => x.toLocaleString('en-IN');
const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c2',
    difficulty: 'complex',
    text: 'The supplier of fans puts the price up to ₹ 320. Tanks and pumps cost what they did. What is the least extra cost a month of finding the 1,500 missing hours now?',
    hints: ['Work out again what an hour costs through each part.'],
    working: 'Fan: (₹ 320 − ₹ 260) ÷ 2 = ₹ 30 an hour. Pump: ₹ 25. A tank also costs ₹ 30 an hour, so it does no better than a fan. So 650 pumps free 650 hours for ₹ 16,250, and 425 fans free 850 hours for ₹ 25,500. In all ₹ 41,750.',
    explanation: '₹ 41,750. The pump now ranks first, so the plan changes and not only its cost.',
    choices: [
      ['₹ 44,000', 'Kept the old plan of 650 fans and 200 pumps.', 'At ₹ 30 an hour the fan is now dearer than the pump at ₹ 25.', 'key'],
      ['₹ 24,500', 'Kept the old cost.', 'Fans are bought in this plan, and they cost ₹ 30 more each.'],
      '₹ 41,750',
      ['₹ 16,250', 'Stopped after the pumps.', 'All the pumps free only 650 of the 1,500 hours.'],
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'complex',
    text: 'Go back to the first prices. The hot season is now expected to last 5 months in place of 4. The machine can still be leased only for 6 months, at ₹ 20,000 a month. Which way is cheaper over the season?',
    hints: ['The lease is paid for months in which it is not needed.'],
    working: 'Buying: 5 × ₹ 24,500 = ₹ 1,22,500. Lease: 6 × ₹ 20,000 = ₹ 1,20,000.',
    explanation: 'The lease, by ₹ 2,500. One more hot month turns the answer.',
    choices: [
      ['Buying parts, by ₹ 22,000', 'Kept the answer for a season of 4 months.', 'The cost of buying grows with each month, and the lease does not.', 'key'],
      ['The lease, by ₹ 22,500', 'Paid the lease for 5 months only.', 'It runs for 6 months in any case.'],
      ['Buying parts, by ₹ 2,500', 'Took the dearer way for the cheaper one.', '₹ 1,20,000 is less than ₹ 1,22,500.'],
      'The lease, by ₹ 2,500',
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**“Should we do it ourselves?”**',
      'The same question comes up for a screw, a canteen and a large order. Each time the work competes for the firm’s hours, and someone outside would do it for a price.',
      '',
      'You know the first rules from the topics on make or buy and on limiting factors. Compare the price with the cost that stops. If hours are short, look at the cost of an hour and not of a unit. This topic goes on from there:',
      '- fixed cost that ends in whole steps',
      '- several parts, and more than one short resource',
      '- a further machine against more buying',
      '- a whole service handed over for some years',
      '- orders that find room only if something else goes out.',
    ].join('\n'),
  },
  {
    type: 'table',
    table: {
      caption: 'When the hours are full: five ways to find an hour, and what each one costs',
      head: ['Way', 'Cost of one hour'],
      rows: [
        ['Buy a part', '(Price − variable cost to make) ÷ hours that the part takes'],
        ['Make less of a usual product', 'Its contribution ÷ hours that it takes'],
        ['Work overtime', 'The overtime pay above what is paid anyway'],
        ['Lease a machine', 'Lease for the whole term ÷ hours really used'],
        ['Send one operation out', '(Charge − variable cost saved) ÷ hours that it takes'],
      ],
    },
  },
  {
    type: 'example',
    title: 'Worked example: Dhruva Coolers before the summer',
    md: [
      `A cooler needs one tank, one fan and one pump. All three are made on the same machines, which give ${n(HOURS)} hours a month. A cooler takes ${PER_COOLER} hours, so ${n(NOW)} can be made. It earns ${r(CONTRIBUTION)} when all its parts are made. In summer, ${n(DEMAND)} a month can be sold.`,
      '',
      `**Hours missing:** ${n(DEMAND - NOW)} × ${PER_COOLER} = ${n(MISSING)}.`,
      '',
      'The foreman says: “Buy pumps. They cost only ₹ 25 more than our own.” But a pump frees one hour, and a fan frees two. The table shows the cost of an hour.',
      '',
      `**Plan:** buy all ${n(FANS)} fans, which free ${n(FANS * 2)} hours. The other ${n(PUMPS)} hours come from ${n(PUMPS)} pumps.`,
      `**Extra cost:** ${n(FANS)} × ₹ 30 + ${n(PUMPS)} × ₹ 25 = **${r(EXTRA)}**. The foreman’s plan would cost ${r(BY_UNIT)}.`,
      `**Rise in profit:** ${n(DEMAND - NOW)} × ${r(CONTRIBUTION)} − ${r(EXTRA)} = **${r(RISE)}** a month.`,
    ].join('\n'),
    table: {
      caption: 'What an hour costs through each part',
      head: ['Part', 'Hours', 'Make', 'Buy', 'Extra cost', 'For an hour', 'Rank'],
      rows: PARTS.map((p) => [p.name, String(p.hours), r(p.make), r(p.buy), r(p.buy - p.make), r((p.buy - p.make) / p.hours), p.name === 'Fan' ? '1' : p.name === 'Pump' ? '2' : '3']),
    },
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'example',
    title: 'And if a machine is leased?',
    md: [
      `A further machine would give all ${n(MISSING)} hours. It costs ${r(LEASE)} a month, but only on a lease of ${LEASE_MONTHS} months. The summer lasts 4.`,
      '',
      `- Buying parts: 4 × ${r(EXTRA)} = ${r(4 * EXTRA)}`,
      `- Lease: ${LEASE_MONTHS} × ${r(LEASE)} = ${r(LEASE_MONTHS * LEASE)}`,
      '',
      `Buying is cheaper by ${r(LEASE_MONTHS * LEASE - 4 * EXTRA)}. By the month the lease looked better, ${r(LEASE)} against ${r(EXTRA)}. The two idle months turn the answer.`,
      '',
      'A machine that is bought or leased **beside** the present ones must earn its cost on the further units alone. If it covers its cost at 4,000 further units, and the present machines make 3,000, it pays from a total need of 7,000 and not from 4,000.',
    ].join('\n'),
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'steps',
    title: 'Handing over a whole service',
    steps: [
      { title: 'List what stops', md: 'Wages of those who leave, supplies, insurance, hire. Leave out shares of rent and office cost.' },
      { title: 'List what begins', md: 'The fee, and also the cost of checking the contractor’s bills and quality.' },
      { title: 'Add the sums that come once', md: 'Pay on leaving, charges for ending contracts early, and money from the sale of equipment.' },
      { title: 'Go year by year', md: 'A fee that rises by 10% a year against own cost that rises by 4% can turn a saving into a loss in the third year.' },
      { title: 'Ask about the way back', md: 'When the vans are sold and the drivers gone, the firm cannot easily refuse a higher fee. Fix the rise, the quality and the end of the contract in writing.' },
    ],
  },
  {
    type: 'why',
    md: [
      '**Why can buying a dearer part raise profit?**',
      'The books say that buying a fan loses ₹ 30. But the two hours it frees help to make a cooler that earns ₹ 900. When the machines are full, the question is not “is it cheaper to make?” but “what is the best thing to do with an hour?”',
      'In a quiet month the hours are worth nothing, and the firm should make every part again. So the same part may be bought in May and made in November.',
    ].join('\n'),
  },
  {
    type: 'why',
    md: [
      '**Why not hand over everything that is cheaper outside?**',
      'A price holds until the contract ends. A skill that has left the firm may never come back. Firms usually keep what sets them apart, what touches the customer’s safety, and what only one supplier could deliver.',
    ].join('\n'),
  },
];

// ---------------------------------------------------------------- cards

const card = cardMaker(T);
const cards = [
  card('c1', 'What to compare with the supplier’s price', 'The variable cost and the avoidable fixed cost of making, plus what the freed space or money would earn.', 'Also interest on stock that is held only for making.', 'Using the full cost from the books.'),
  card('c1', 'Workers “moved to other departments” when a part is bought', 'Their pay is saved only if the other work would have needed new workers.', 'Four moulders with no free post: nothing saved.', 'Taking a transfer in the books for a saving.'),
  card('c2', 'Which part to buy first when hours are short', 'The one with the lowest (price − variable cost) ÷ hours.', 'Fan ₹ 30 for 2 hours beats pump ₹ 25 for 1 hour.', 'Buying the part with the lowest extra cost per unit.'),
  card('c2', 'Several parts in one product', 'Count units for one product × hours for one unit. The parts must match, or sets stay incomplete.', '4 rotors × 3 hours = 12 hours a mixer.', 'Taking one unit of every part.'),
  card('c3', 'Two short resources, one part to buy', 'Units to buy = the larger of the two needs. Then multiply by the extra cost.', 'Short of 240 and 480 hours, part takes 4 and 2: 240 units.', 'Buying enough for one shortage only.'),
  card('c3', 'Two parts, two short resources', 'If the rankings disagree, solve for the plan that uses up both resources, and test the corner plans.', '4S + T = 880 and S + 3T = 660 give S = 180, T = 160.', 'Following one ranking to the end.'),
  card('c4', 'Total need at which a further machine pays', 'Present capacity + yearly cost of the machine ÷ (price − variable cost).', '3,000 + ₹ 36,000 ÷ ₹ 18 = 5,000.', 'Giving only the further units, 2,000.'),
  card('c4', 'Lease longer than the need', 'Charge the whole term to the months in which it is used.', '6 months paid, 4 used.', 'Comparing one month with one month.'),
  card('c5', 'Outsourcing and insourcing', 'Outsourcing: an outsider takes over work of the firm. Insourcing: the firm takes work back.', 'Laundry given out; vans bought again.', 'Calling every move abroad outsourcing.'),
  card('c5', 'Offshoring to an own unit; shared service centre', 'Offshoring: the work goes to another country. Shared service centre: one own unit serves the whole group.', 'Own test office abroad; one payroll office for six companies.', 'Taking either of them for outsourcing.'),
  card('c5', 'Sums that come once when a service is handed over', 'Pay on leaving, charges for ending contracts, legal fees, and money from the sale of equipment.', 'They fall in the first year of the contract.', 'Repeating them each year, or leaving them out.'),
  card('c5', 'Service level agreement', 'The part of the contract that fixes the quality due, how it is measured, and what the contractor pays if it falls short.', '98% of parcels on the same day, or a cut in the fee.', 'Agreeing on the fee alone.'),
  card('c6', 'Order that needs more than the spare hours', 'Variable cost of the order + contribution of the work pushed out. Push out the lowest contribution per hour first.', '440 hours: 200 at ₹ 13, then 240 at ₹ 39.', 'Charging fixed cost in place of lost contribution.'),
  card('c6', 'A smaller lot of an order', 'If the buyer will take it, compare the last part of the order with the work it pushes out.', 'The last 200 hours earn ₹ 40 and cost ₹ 55: leave them.', 'Taking the whole order because it shows a gain.'),
  card('c7', 'Highest price for a part while an order waits', 'Variable cost of the part + contribution of the order ÷ parts to be bought.', '₹ 53 + ₹ 14,820 ÷ 260 = ₹ 110.', 'Stopping at the variable cost.'),
  card('c8', 'Price at which buying is as good', '(Cost that stops + gain from freed space − new yearly cost) ÷ units, less freight.', 'Below it buy, above it make.', 'Adding the cost of checking in place of taking it off.'),
  card('c8', 'When usual customers ask for the order’s price', 'Gain on the order ÷ (usual sales × cut in price) = the share that eats up the gain.', '₹ 15,600 ÷ (2,000 × ₹ 30) = 26%.', 'Taking the whole contribution of those units as lost.'),
];

// ---------------------------------------------------------------- hand-written questions

const written: WrittenQuestion[] = [
  {
    conceptId: 'c5',
    difficulty: 'easy',
    text: 'A dairy closes its own milk-testing room and signs a contract with an outside laboratory. The room’s microscope is sold, and two testers are paid for leaving. Which item belongs to every year of the contract, and not to the first year alone?',
    hints: ['Which of them comes back each year?'],
    working: 'The sale and the pay on leaving happen once. The testers’ wages would have been paid each year.',
    explanation: 'The wages of the two testers, which are saved each year.',
    choices: [
      ['The money from the microscope', 'Took a single receipt for a yearly one.', 'It can be sold only once.'],
      'The wages of the two testers',
      ['The pay on leaving for the testers', 'Took a single payment for a yearly one.', 'They leave only once.', 'key'],
      ['The lawyer’s fee for the contract', 'Took a cost of the start for a yearly one.', 'The contract is drawn up once.'],
    ],
  },
  {
    conceptId: 'c1',
    difficulty: 'medium',
    text: 'A firm makes 8,000 valves a year at a variable cost of ₹ 50. A supplier asks ₹ 56. If valves are bought, one of two inspectors, paid ₹ 30,000 a year each, leaves, and stock of raw material worth ₹ 1,50,000 is no longer needed. The firm pays 12% interest a year. Which is cheaper, and by how much a year?',
    hints: ['Two sums besides the variable cost stop if the valves are bought.'],
    working: 'Extra price: 8,000 × ₹ 6 = ₹ 48,000. Saved: ₹ 30,000 + 12% of ₹ 1,50,000 = ₹ 30,000 + ₹ 18,000 = ₹ 48,000.',
    explanation: 'Neither. The extra price and the savings are both ₹ 48,000, so the choice rests on quality and supply.',
    choices: [
      ['Making, by ₹ 18,000', 'Left out the interest on the stock.', 'The stock is held only because the valves are made.', 'key'],
      ['Making, by ₹ 48,000', 'Left out all that stops besides the variable cost.', 'An inspector leaves, and less money is tied up.'],
      ['Buying, by ₹ 30,000', 'Took both inspectors as leaving.', 'One of them stays.'],
      'Neither, as both cost the same',
    ],
  },
  {
    conceptId: 'c3',
    difficulty: 'medium',
    text: 'A firm is short of 300 lathe hours and 300 fitting hours. Buying part X costs ₹ 8 more a unit and frees 1 lathe hour and 3 fitting hours. Buying part Y costs ₹ 8 more and frees 3 lathe hours and 1 fitting hour. The parts can be bought in any numbers. What is the least extra cost?',
    hints: ['Try buying some of each.'],
    working: 'X alone: 300 units. Y alone: 300 units. Both: X + 3Y = 300 and 3X + Y = 300 give 75 of each, 150 × ₹ 8 = ₹ 1,200.',
    explanation: '₹ 1,200, with 75 units of each. One part makes good what the other lacks.',
    choices: [
      ['₹ 2,400', 'Bought one part alone.', '300 units of either part are needed, half of whose effect is wasted.', 'key'],
      '₹ 1,200',
      ['₹ 800', 'Bought 100 units, enough for one shortage.', 'The other resource would still be 200 hours short.'],
      ['₹ 1,600', 'Bought 100 of each.', 'That frees 400 hours of both, more than is missing.'],
    ],
  },
  {
    conceptId: 'c8',
    difficulty: 'medium',
    text: 'A firm hands over its guards’ service. In the first year it saves ₹ 60,000. The contractor’s fee rises by ₹ 35,000 a year, and the cost of own guards would have risen by ₹ 10,000 a year. In which year does the arrangement first cost more than own guards?',
    hints: ['By how much does the saving shrink each year?'],
    working: 'The saving shrinks by ₹ 25,000 a year: ₹ 60,000, ₹ 35,000, ₹ 10,000, then −₹ 15,000.',
    explanation: 'In the fourth year. A contract for three years would still pay in each of its years.',
    choices: [
      ['In the second year', 'Took the first year in which the fee rises by more than own cost.', 'After a rise of ₹ 35,000 in the fee and ₹ 10,000 in own cost, ₹ 35,000 is still saved.'],
      ['In the third year', 'Left out the rise in own cost.', 'Own guards would become dearer too, by ₹ 10,000 a year.', 'key'],
      'In the fourth year',
      ['In the eighth year', 'Took only ₹ 10,000 a year off the saving.', 'The fee rises by ₹ 35,000 a year, so the saving shrinks by ₹ 25,000.'],
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'complex',
    text: 'A full workshop is offered an order with a contribution of ₹ 30,000 for 500 hours. A usual product earns ₹ 70 an hour. A part that takes 5 hours could be bought for ₹ 250 more than its variable cost, and 100 of them are needed in the month. What should the workshop do?',
    hints: ['What does an hour cost through the part?'],
    working: 'Through the part an hour costs ₹ 250 ÷ 5 = ₹ 50. 100 parts free 500 hours for ₹ 25,000. ₹ 30,000 − ₹ 25,000 = ₹ 5,000.',
    explanation: 'Take the order and buy the parts, for a gain of ₹ 5,000. The usual product stays untouched.',
    choices: [
      ['Refuse, as the order earns ₹ 60 an hour and usual work ₹ 70', 'Looked at one way of finding the hours.', 'Hours can also be found through the part, at ₹ 50.', 'key'],
      ['Take it in place of the usual product, for a gain of ₹ 30,000', 'Took the hours as free.', 'Usual work worth ₹ 35,000 would be lost.'],
      'Take it and buy the parts, for a gain of ₹ 5,000',
      ['Refuse, as each part costs ₹ 250 more than making it', 'Looked at the part by itself.', 'Its five hours earn ₹ 300 on the order.'],
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

// ---------------------------------------------------------------- ladder

const ladder = [
  lessonLevel(T, 1, 'Lesson: should we do it ourselves?'),
  cardsLevel(T, 2, 'Cards: making, buying and making room'),
  questionLevel(T, 3, 'recognition', 'What stops, what begins', 10, 0.8, {
    templateIds: ['K10.what-handing-over-does', 'K10.name-the-arrangement', 'K10.true-handing-over', 'K10.true-orders-and-room', 'K10.tf-handing-over'],
    handwrittenIds: hwIds(T, 1),
  }),
  questionLevel(T, 4, 'practice', 'First figures', 10, 0.7, { kinds: ['mcq'], difficulty: ['easy'], handwrittenIds: hwIds(T, 1) }),
  questionLevel(T, 5, 'guided', 'Machines, steps and more equipment', 8, 0.7, {
    templateIds: ['K10.cost-that-stops-if-bought', 'K10.make-or-buy-with-one-more-machine', 'K10.demand-at-which-more-equipment-pays', 'K10.cheapest-way-to-fill-a-gap'],
    handwrittenIds: hwIds(T, 2),
  }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Too few hours', 10, 0.7, {
    templateIds: ['K10.one-part-that-frees-both', 'K10.sets-when-one-part-is-bought', 'K10.order-that-pushes-out-usual-work', 'K10.most-to-pay-when-an-order-waits', 'K10.lowest-price-through-a-full-department'],
    handwrittenIds: hwIds(T, 3),
  }),
  questionLevel(T, 7, 'medium', 'Services, risks and the turning point', 10, 0.7, {
    templateIds: ['K10.first-year-after-handing-over', 'K10.jobs-at-which-own-service-is-as-cheap', 'K10.advice-on-a-proposal', 'K10.price-at-which-buying-is-as-good'],
    handwrittenIds: hwIds(T, 4),
  }),
  questionLevel(T, 8, 'complex', 'Harder questions', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 5) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 180 }),
];

const glossary = [
  { term: 'Make-or-buy decision', definition: 'The choice between making a part or doing a service and paying an outsider for it.' },
  { term: 'Outsourcing', definition: 'Giving work that the firm used to do itself to another firm, under a contract.' },
  { term: 'Insourcing', definition: 'Taking back into the firm work that outsiders did.' },
  { term: 'Offshoring', definition: 'Moving work to another country, to an own unit or to an outside firm.' },
  { term: 'Shared service centre', definition: 'One own unit that does a service for all branches or companies of a group.' },
  { term: 'Service level agreement', definition: 'The terms that fix the quality of a service and what follows if it falls short.' },
  { term: 'Avoidable fixed cost', definition: 'A fixed cost that ends if a part, line or service is given up.' },
  { term: 'Pay on leaving', definition: 'A sum paid once to workers whose posts end, also called redundancy pay or retrenchment compensation.' },
  { term: 'Special order', definition: 'A single order outside the usual trade, often at a lower price.' },
  { term: 'Spare capacity', definition: 'Hours or space that would stand idle.' },
  { term: 'Displaced contribution', definition: 'Contribution of the usual work that an order pushes out.' },
  { term: 'Core activity', definition: 'Work that sets a firm apart from its rivals and is therefore mostly kept inside.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P16',
    unitId: 'P16-M3',
    unitTitle: 'Decision making techniques',
    title: 'Make or buy, outsourcing and special orders',
    summary:
      'What really stops when a part is bought, which parts to buy when machines or two resources are short, when further equipment pays, how to judge the handing over of a whole service over several years, orders that must push something out, and the price or volume at which the advice turns.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
