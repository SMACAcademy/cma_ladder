/**
 * C02 Cost, cost centre, cost unit and cost driver: the topic pack. Actual and notional cost, the
 * cost object, cost centres and their kinds, responsibility centres, simple and composite cost
 * units, cost driver rates, and the allocation and apportionment of cost.
 */
import { formatRupees as r } from '@/engine/math/money';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';
import { cardMaker, handWritten, hwIds, lessonChecks } from './costing.helpers';

const T = 'C02';

const concepts: Concept[] = [
  { id: 'c1', title: 'Cost, actual and notional', oneLiner: 'Cost is the value of resources given up. It may be paid in cash or be notional, and for a decision it includes the income given up elsewhere.', links: ['c2'] },
  { id: 'c2', title: 'Cost object', oneLiner: 'Anything whose cost is wanted: a product, a service, a customer, a contract or a department.', links: ['c3', 'c5'] },
  { id: 'c3', title: 'Cost centre', oneLiner: 'A part of the business, such as a department, a person or a machine, for which costs are collected.', links: ['c2', 'c4', 'c7'] },
  { id: 'c4', title: 'Responsibility centres', oneLiner: 'A cost centre answers for costs, a revenue centre for sales, a profit centre for both, and an investment centre for profit in relation to capital.', links: ['c3'] },
  { id: 'c5', title: 'Cost unit', oneLiner: 'The quantity of product or service in which cost is stated: a tonne, a kilowatt-hour, a room-day.', links: ['c2', 'c3'] },
  { id: 'c6', title: 'Cost driver', oneLiner: 'The factor that makes the cost of an activity rise or fall; the activity cost divided by it gives a rate.', links: ['c7', 'c5'] },
  { id: 'c7', title: 'Allocation and apportionment', oneLiner: 'Allocation charges a whole item to the one centre that caused it; apportionment divides a shared item on a fair basis.', links: ['c3', 'c6'] },
];

/** The bakery of the lesson; its figures are checked in the pack test. */
export const BAKERY = {
  rent: 40000,
  area: { baking: 500, packing: 300 },
  bakingOwn: 95000,
  loaves: 20000,
  deliveryCost: 36000,
  deliveries: 240,
} as const;
const area = BAKERY.area.baking + BAKERY.area.packing;
export const BAKERY_RESULT = {
  rentToBaking: (BAKERY.rent * BAKERY.area.baking) / area,
  bakingTotal: BAKERY.bakingOwn + (BAKERY.rent * BAKERY.area.baking) / area,
  perLoaf: (BAKERY.bakingOwn + (BAKERY.rent * BAKERY.area.baking) / area) / BAKERY.loaves,
  perDelivery: BAKERY.deliveryCost / BAKERY.deliveries,
};

const checks = lessonChecks(T, [
  {
    conceptId: 'c3',
    difficulty: 'easy',
    text: 'In the bakery of the lesson, what is the baking section?',
    hints: ['Is it a place where costs are collected, a measure of output, or a cause of cost?'],
    working: 'Costs are collected for the section and then charged to loaves.',
    explanation: 'The baking section is a cost centre. The loaf is the cost unit.',
    choices: [
      ['A cost unit', 'Took the place for the measure of output.', 'The cost unit is the loaf, which passes through the section.', 'key'],
      ['A cost driver', 'Took the place for a cause of cost.', 'A driver is a count of what causes cost, such as deliveries.'],
      'A cost centre',
      ['An investment centre', 'Gave the section responsibility for capital.', 'The section only bakes; it does not decide on capital spending.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'easy',
    text: 'The bakery makes 12 deliveries to one shop in the month. At the rate worked out in the lesson, how much delivery cost belongs to that shop?',
    hints: ['Multiply the rate for one delivery by the number of deliveries.'],
    working: '12 × ₹ 150 = ₹ 1,800.',
    explanation: 'The shop caused 12 deliveries at ₹ 150 each: ₹ 1,800.',
    choices: [
      ['₹ 150', 'Gave the rate for one delivery.', 'The shop took 12 deliveries.', 'key'],
      '₹ 1,800',
      ['₹ 3,000', 'Divided the delivery cost by 12.', 'That would charge the shop with a twelfth of all deliveries.'],
      ['₹ 36,000', 'Gave the whole delivery cost.', 'The other customers caused the other 228 deliveries.'],
    ],
  },
]);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**What does one loaf cost?**',
      'A bakery has a baking section, a packing section and a delivery van. It knows what it spent last month. It does not know what one loaf cost, nor what it costs to serve each shop.',
      'To find out, it needs four ideas.',
      '**Cost object**: the thing whose cost is wanted. Here it may be a loaf, or a shop that buys the loaves.',
      '**Cost centre**: a part of the business for which costs are collected. The baking section is one. A centre can be a department, a person or a machine.',
      '**Cost unit**: the quantity in which output is measured and cost is stated. Here it is one loaf.',
      '**Cost driver**: the factor that causes a cost. More deliveries mean more delivery cost, so deliveries drive it.',
    ].join('\n'),
  },
  {
    type: 'example',
    title: 'Worked example: from centre to unit, and from driver to customer',
    md: [
      `The factory rent is ${r(BAKERY.rent)}. Baking uses ${BAKERY.area.baking} square metres and packing ${BAKERY.area.packing}. The wages, flour and fuel of the baking section come to ${r(BAKERY.bakingOwn)}, and it baked 20,000 loaves.`,
      `1. The section’s own costs are **allocated** to it in full: ${r(BAKERY.bakingOwn)}.`,
      `2. The rent is shared by both sections, so it is **apportioned** by floor area: ${r(BAKERY.rent)} × 500 ÷ 800 = ${r(BAKERY_RESULT.rentToBaking)}.`,
      `3. The baking centre costs ${r(BAKERY_RESULT.bakingTotal)} in all. Each loaf bears ${r(BAKERY_RESULT.bakingTotal)} ÷ 20,000 = ${r(BAKERY_RESULT.perLoaf)}.`,
      `4. The van cost ${r(BAKERY.deliveryCost)} for ${BAKERY.deliveries} deliveries. The cost driver rate is ${r(BAKERY.deliveryCost)} ÷ ${BAKERY.deliveries} = ${r(BAKERY_RESULT.perDelivery)} a delivery.`,
      'A shop that takes a small order every day costs more to serve than one that takes the same loaves twice a week. The driver shows it; the cost per loaf does not.',
    ].join('\n'),
  },
  { type: 'check', question: checks[0] as Question },
  {
    type: 'table',
    table: {
      caption: 'Cost units of different businesses',
      head: ['Business', 'Cost unit', 'Kind'],
      rows: [
        ['Electricity company', 'Kilowatt-hour', 'Simple'],
        ['Cement factory', 'Tonne', 'Simple'],
        ['Cloth mill', 'Metre', 'Simple'],
        ['Brick kiln', 'Thousand bricks', 'Simple'],
        ['Firm of auditors', 'Chargeable hour', 'Simple'],
        ['Goods transport', 'Tonne-kilometre', 'Composite: weight and distance'],
        ['City bus service', 'Passenger-kilometre', 'Composite: people and distance'],
        ['Hotel', 'Room-day', 'Composite: rooms and days'],
        ['Hospital', 'Patient-day', 'Composite: patients and days'],
      ],
    },
  },
  {
    type: 'why',
    md: [
      '**Why do services need two measures in one unit?**',
      'Ten tonnes carried for 5 kilometres and ten tonnes carried for 500 kilometres are not the same service. A unit that counted only tonnes would treat them alike.',
      'So the two measures are multiplied, trip by trip, and then added. Multiplying total tonnes by total kilometres is wrong, because no lorry carried the whole load over the whole distance.',
    ].join('\n'),
  },
  {
    type: 'table',
    table: {
      caption: 'Four kinds of responsibility centre',
      head: ['Centre', 'The manager answers for', 'Example'],
      rows: [
        ['Cost centre', 'Costs', 'A paint shop that sells nothing'],
        ['Revenue centre', 'Sales', 'A sales office that takes orders at fixed prices'],
        ['Profit centre', 'Sales and costs', 'A branch shop that buys, prices and sells'],
        ['Investment centre', 'Profit in relation to capital used', 'A division that also decides on new machines'],
      ],
    },
  },
  { type: 'check', question: checks[1] as Question },
  {
    type: 'steps',
    title: 'Choosing where a cost goes',
    steps: [
      { title: 'Does it belong wholly to one centre?', md: 'If the centre and the exact amount are known, **allocate** it. A department’s own wages and metered power are allocated.' },
      { title: 'Is it shared?', md: 'If several centres use it, **apportion** it on a basis that reflects use: rent by floor area, canteen cost by number of workers.' },
      { title: 'Does an activity cause it?', md: 'If so, find the driver and work out a rate: activity cost ÷ number of times the driver occurred.' },
      { title: 'Carry it to the unit', md: 'Divide the cost of the centre by the cost units that passed through it.' },
    ],
  },
];

const card = cardMaker(T);
const cards = [
  card('c1', 'Actual and notional cost', 'An actual cost is incurred and recorded. A notional cost is charged although no cash is paid, so that figures can be compared fairly.', `A firm in its own building charges ${r(15000)} a month as notional rent, the rent of a similar building.`, 'Saying that nothing paid means nothing spent.'),
  card('c1', 'Opportunity cost', 'The value of the best alternative given up. It is not recorded in the books but matters in a decision.', `Using a hall that could be let for ${r(20000)} costs ${r(20000)}, even if the hall is owned.`, 'Counting only the amounts paid when two choices are compared.'),
  card('c2', 'Cost object', 'Anything for which a separate measure of cost is wanted. It may be a product, a service, a customer, a contract, a project or a department.', 'A bank finds the cost of serving its student customers; the group is the cost object.', 'Thinking that only products can be cost objects.'),
  card('c3', 'Cost centre', 'A location, person or group of persons, or machine, for which costs are collected. Costs then pass from it to cost units.', 'The machine shop of a pump maker collects wages, power and stores.', 'Confusing the centre (where cost is collected) with the unit (what output is measured in).'),
  card('c3', 'Personal and impersonal cost centres', 'A personal centre is a person or a group of persons. An impersonal centre is a place or a machine.', 'A team of travelling fitters is personal; the boiler house is impersonal.', 'Taking “personal” to mean the owner’s private expenses.'),
  card('c3', 'Operating and support-service centres', 'Operating centres work on the product or give the main service. Support-service centres serve the other centres, and their cost is later shared among them.', 'A weaving shed is an operating centre; the mill’s stores and power house are support-service centres.', 'Leaving the cost of support services out of the product.'),
  card('c4', 'Responsibility centres', 'Cost centre: costs. Revenue centre: sales. Profit centre: both. Investment centre: profit in relation to the capital used.', 'A branch shop that sets its prices and controls its costs is a profit centre.', 'Calling every department that is busy a profit centre. Without revenue it is a cost centre.'),
  card('c4', 'Judging an investment centre', 'Relate its profit to the capital it uses: profit ÷ capital × 100.', `A profit of ${r(300000)} on ${r(2000000)} is 15%, better than ${r(400000)} on ${r(4000000)}, which is 10%.`, 'Choosing the division with the bigger profit without looking at the capital.'),
  card('c5', 'Cost unit', 'The quantity of product or service in which cost is stated. It should be natural to the trade and easy to understand.', 'Cement is costed by the tonne and cloth by the metre.', 'Choosing a unit that does not measure what the business sells.'),
  card('c5', 'Composite cost unit', 'A unit that joins two measures, used mostly for services.', 'Tonne-kilometre, passenger-kilometre, room-day and patient-day.', 'Calling a tonne a composite unit. It is a single measure.'),
  card('c5', 'Working out tonne-kilometres', 'Multiply load by distance for each trip, then add the trips.', '6 tonnes for 100 km and 4 tonnes for 50 km make 600 + 200 = 800 tonne-kilometres.', 'Multiplying the total load by the total distance: 10 × 150 = 1,500 is wrong.'),
  card('c6', 'Cost driver', 'The factor that makes the cost of an activity rise or fall.', 'Set-ups drive machine set-up cost; purchase orders drive purchasing cost.', 'Dividing every overhead by the number of units made, whatever causes it.'),
  card('c6', 'Cost driver rate', 'Cost of the activity ÷ quantity of its driver. A product is charged rate × its own use.', `Set-ups cost ${r(30000)} for 50 set-ups: ${r(600)} each. A product with 8 set-ups bears ${r(4800)}.`, 'Adding two different drivers together to get one rate.'),
  card('c7', 'Cost allocation', 'Charging a whole item of cost to the one centre that caused it. The centre and the exact amount must both be known.', 'The store-keeper’s wages are charged to the stores department.', 'Calling the sharing of rent an allocation.'),
  card('c7', 'Cost apportionment', 'Dividing a shared item of cost between centres on a fair basis.', 'Rent by floor area; canteen cost by number of workers; lighting by number of lights.', 'Sharing equally, or using a basis that has nothing to do with the cost.'),
];

const handwritten: Question[] = handWritten(T, [
  {
    conceptId: 'c5',
    difficulty: 'easy',
    text: 'A courier firm’s cost depends on the weight carried and also on how far it is carried. Which cost unit takes both into account?',
    hints: ['Look for a unit that joins two measures.'],
    working: 'Weight and distance are joined in the tonne-kilometre.',
    explanation: 'A composite unit, the tonne-kilometre, counts both weight and distance.',
    choices: [
      ['A tonne', 'Counted the weight only.', 'A tonne carried 5 km and one carried 500 km would look the same.', 'key'],
      ['A kilometre', 'Counted the distance only.', 'An almost empty van and a full lorry would look the same.'],
      ['A passenger-kilometre', 'Chose the unit for carrying people.', 'The firm carries goods.'],
      'A tonne-kilometre',
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'medium',
    text: 'The head of a cinema fixes ticket prices, hires the staff and pays the running costs. A new projector can be bought only if the owners agree. What kind of centre is the cinema?',
    hints: ['Does the head control revenue, costs, capital, or some of these?'],
    working: 'Revenue and costs are under the head’s control, but capital spending is not.',
    explanation: 'It is a profit centre. It would be an investment centre only if the head also decided on capital spending.',
    choices: [
      ['An investment centre', 'Overlooked that capital spending is decided by the owners.', 'The head controls profit, not the capital used.', 'key'],
      'A profit centre',
      ['A revenue centre', 'Overlooked the control over costs.', 'The head hires staff and pays running costs too.'],
      ['A cost centre', 'Overlooked the control over ticket prices.', 'The cinema earns revenue, and the head influences it.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'medium',
    text: 'Two products are made in equal numbers. Product M is made in 2 long runs and Product N in 18 short runs, and the machines are set up afresh for each run. The set-up cost of the month is ₹ 40,000. How much should Product M bear?',
    conventions: ['Set-up cost is charged by the number of set-ups.'],
    hints: ['How many set-ups were there in all?'],
    working: '20 set-ups cost ₹ 40,000, or ₹ 2,000 each. Product M caused 2 of them: ₹ 4,000.',
    explanation: 'The driver is the number of set-ups, not the output. Product M bears ₹ 4,000 and Product N ₹ 36,000.',
    choices: [
      ['₹ 20,000', 'Shared the cost by output.', 'Equal output does not mean equal set-ups; Product N caused nine times as many.', 'key'],
      '₹ 4,000',
      ['₹ 36,000', 'Gave the share of Product N.', 'Product N had 18 of the 20 set-ups.'],
      ['₹ 2,000', 'Gave the cost of a single set-up.', 'Product M needed two set-ups.'],
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'medium',
    text: 'Each department of a factory has its own electricity meter, but one water bill covers the whole factory. How should the two costs reach the departments?',
    hints: ['For which cost is each department’s exact amount known?'],
    working: 'Metered electricity is known exactly for each department, so it is allocated. The water bill is shared, so it is apportioned.',
    explanation: 'Electricity is allocated and water is apportioned.',
    choices: [
      'Electricity allocated, water apportioned',
      ['Electricity apportioned, water allocated', 'Exchanged the two terms.', 'Allocation needs the exact amount for one department, which only the meters give.', 'key'],
      ['Both apportioned', 'Shared a cost whose exact amounts are known.', 'The meters show what each department used, so no sharing is needed.'],
      ['Both allocated', 'Allocated a cost that several departments share.', 'One water bill cannot belong wholly to one department.'],
    ],
  },
  {
    conceptId: 'c2',
    difficulty: 'complex',
    text: 'A printer finds the cost of (i) each order, (ii) the binding section and (iii) serving a large school. Which of these are cost objects?',
    hints: ['Is anything whose cost is wanted left out of the idea of a cost object?'],
    working: 'A cost object is anything whose cost is wanted. That covers an order, a department and a customer.',
    explanation: 'All three are cost objects. The binding section is a cost centre as well.',
    choices: [
      ['Only (i)', 'Limited cost objects to what is sold.', 'A department or a customer can be costed too.', 'key'],
      ['Only (i) and (iii)', 'Left out the binding section because it is a cost centre.', 'A cost centre can itself be a cost object when its cost is wanted.'],
      ['Only (ii)', 'Took “cost object” to mean “cost centre”.', 'The centre is only one kind of cost object.'],
      'All of (i), (ii) and (iii)',
    ],
  },
]);

const ladder = [
  lessonLevel(T, 1, 'Lesson: what does one loaf cost?'),
  cardsLevel(T, 2, 'Cards: object, centre, unit and driver'),
  questionLevel(T, 3, 'recognition', 'Know the terms', 10, 0.8, {
    templateIds: ['C02.term-from-description', 'C02.centre-unit-or-driver', 'C02.responsibility-centre', 'C02.unit-for-business', 'C02.driver-for-activity', 'C02.tf-cost-units'],
    handwrittenIds: hwIds(T, 1),
  }),
  questionLevel(T, 4, 'practice', 'First practice', 10, 0.7, { kinds: ['mcq'], difficulty: ['easy'] }),
  questionLevel(T, 5, 'guided', 'Guided practice', 8, 0.7, { kinds: ['mcq'], difficulty: ['medium'], handwrittenIds: hwIds(T, 2) }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Centres and responsibility', 10, 0.7, {
    templateIds: ['C02.operating-or-support-centre', 'C02.true-about-responsibility-centres', 'C02.allocation-or-apportionment', 'C02.true-about-terms', 'C02.true-about-cost'],
    handwrittenIds: hwIds(T, 4),
  }),
  questionLevel(T, 7, 'medium', 'Units, drivers and shares', 10, 0.7, {
    templateIds: ['C02.cost-per-tonne-kilometre', 'C02.cost-of-serving-a-customer', 'C02.apportion-by-floor-area', 'C02.result-of-a-profit-centre', 'C02.cost-with-notional-rent'],
    handwrittenIds: hwIds(T, 3),
  }),
  questionLevel(T, 8, 'complex', 'Harder questions', 8, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 5) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: exam pace', 20, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 72 }),
];

const glossary = [
  { term: 'Cost', definition: 'The money value of resources given up for a product, service or activity.' },
  { term: 'Notional cost', definition: 'A cost charged although no cash is paid, such as rent for the firm’s own building.' },
  { term: 'Opportunity cost', definition: 'The value of the best alternative given up.' },
  { term: 'Cost object', definition: 'Anything for which a separate measure of cost is wanted.' },
  { term: 'Cost centre', definition: 'A location, person or machine for which costs are collected.' },
  { term: 'Operating cost centre', definition: 'A centre that works on the product or gives the main service.' },
  { term: 'Support-service cost centre', definition: 'A centre that serves the other centres, such as stores or maintenance.' },
  { term: 'Revenue centre', definition: 'A part of the business whose manager answers mainly for sales.' },
  { term: 'Profit centre', definition: 'A part of the business whose manager answers for both revenue and cost.' },
  { term: 'Investment centre', definition: 'A part of the business judged by its profit in relation to the capital it uses.' },
  { term: 'Cost unit', definition: 'The quantity of product or service in which cost is stated.' },
  { term: 'Composite cost unit', definition: 'A cost unit that joins two measures, such as a tonne-kilometre.' },
  { term: 'Cost driver', definition: 'A factor that makes the cost of an activity change.' },
  { term: 'Allocation', definition: 'Charging a whole item of cost to one centre.' },
  { term: 'Apportionment', definition: 'Dividing a shared item of cost between centres on a fair basis.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P02',
    unitId: 'P02-M4',
    unitTitle: 'Fundamentals of cost accounting',
    title: 'Cost, cost centre, cost unit and cost driver',
    summary:
      'What is being costed, where costs are collected, how output is measured and what causes a cost: cost objects, cost centres and their kinds, profit, revenue and investment centres, the cost units of different industries, cost driver rates, and the allocation and apportionment of cost.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
