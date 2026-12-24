/**
 * C30 Activity based costing: the topic pack. What a single rate gets wrong, activities, pools and
 * drivers, levels of activity, driver rates and product cost, drivers that must be counted, the
 * comparison with one rate, and when the method is worth its cost.
 */
import { activityCharges } from '@/engine/costing/abc';
import { formatRupees as r } from '@/engine/math/money';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from './costing.helpers';

const T = 'C30';

const concepts: Concept[] = [
  { id: 'c1', title: 'What a single rate gets wrong', oneLiner: 'One rate per hour loads simple goods made in long runs with costs that small, special lots cause.', links: ['c2', 'c6'] },
  { id: 'c2', title: 'Activities, pools and drivers', oneLiner: 'Resources are used by activities, and activities by products. A driver measures each of these two steps.', links: ['c1', 'c3', 'c4'] },
  { id: 'c3', title: 'Four levels of activity', oneLiner: 'Work is done for each unit, for each batch, for one product, or for the works as a whole.', links: ['c2', 'c5'] },
  { id: 'c4', title: 'Driver rates and product cost', oneLiner: 'Pool ÷ total driver gives a rate. Rate × a product’s own use, ÷ its own units, gives overhead per unit.', links: ['c2', 'c5'] },
  { id: 'c5', title: 'Counting runs, orders and inspections', oneLiner: 'Often the drivers are not given. Work them out from output, run size and orders for each run.', links: ['c4', 'c3'] },
  { id: 'c6', title: 'Comparing the two methods', oneLiner: 'Total overhead stays the same. What changes is the cost, and so the profit, of each product.', links: ['c1', 'c4'] },
  { id: 'c7', title: 'When the method is worth its cost', oneLiner: 'It pays where overhead is high and products differ in the support they need. It is never fully exact.', links: ['c1', 'c2'] },
];

// ---------------------------------------------------------------- the worked example

/** Revati Umbrellas: hand umbrellas in long runs and garden umbrellas in small lots. */
export const REVATI = {
  units: [10_000, 500],
  prime: [120, 400],
  price: [150, 500],
  hours: [10_000, 1000],
  pools: [
    { name: 'Machining', driver: 'Machine hours', cost: 110_000, use: [10_000, 1000] },
    { name: 'Setting up', driver: 'Set-ups', cost: 90_000, use: [10, 20] },
    { name: 'Buying', driver: 'Purchase orders', cost: 42_000, use: [30, 40] },
  ],
} as const;
export const CHARGED = activityCharges(REVATI.pools);
export const TOTAL = REVATI.pools.reduce((s, p) => s + p.cost, 0);
export const RATE = TOTAL / 11_000;
const n = (x: number) => r(x).replace('₹ ', '');
const paise = (x: number) => r(x, { paise: true });
const each = CHARGED.map((c, i) => c / (REVATI.units[i] as number)) as [number, number];

const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c5',
    difficulty: 'medium',
    text: 'Revati Umbrellas now makes its 500 garden umbrellas in 20 runs of 25. If it made them in 10 runs of 50, how would the set-up cost of one garden umbrella change?',
    conventions: ['One set-up costs ₹ 3,000, as in the example, and each run needs one.'],
    hints: ['Over how many umbrellas is one set-up spread?'],
    working: 'Now ₹ 3,000 ÷ 25 = ₹ 120 an umbrella. In runs of 50 it is ₹ 3,000 ÷ 50 = ₹ 60.',
    explanation: 'It would halve, from ₹ 120 to ₹ 60. Batch-level cost per unit falls when runs are longer.',
    choices: [
      ['It would stay at ₹ 120', 'Took set-up cost as fixed per unit.', 'A set-up costs the same whatever the size of the run, so longer runs spread it more thinly.', 'key'],
      'It would fall to ₹ 60',
      ['It would rise to ₹ 240', 'Moved the wrong way.', 'Fewer set-ups are needed for the same 500 umbrellas.'],
      ['It would fall to nothing', 'Thought that longer runs need no set-up.', 'Ten set-ups are still needed.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'medium',
    text: 'After the study, the owner of Revati Umbrellas says: “Our overhead must have been wrong all along.” What is the best reply?',
    hints: ['Compare the total charged under both methods.'],
    working: `Both methods charge ${r(TOTAL)} in all. The single rate gave garden umbrellas ₹ 22,000 of it and activity based costing gives them ${r(CHARGED[1] as number)}.`,
    explanation: 'The total was right. Only its division between the two products was wrong.',
    choices: [
      ['Yes, the total was too low', 'Mixed up the cost of a product with the cost of the firm.', 'The firm spends the same money under either method.', 'key'],
      ['Yes, set-ups had been left out of overhead', 'Thought that the old method missed a cost.', 'Set-up cost was in the total. It was spread by machine hours.'],
      ['No, both products had the right cost before', 'Defended the old figures.', 'The garden umbrella was charged ₹ 44 for work that costs ₹ 188.'],
      'No, only its division between products was wrong',
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**Two umbrellas and one rate**',
      'Revati Umbrellas makes 10,000 hand umbrellas a month in long runs. It also makes 500 garden umbrellas, in many small lots. All overhead is charged at one rate per machine hour. The books say that garden umbrellas earn the most.',
      '',
      'But think of the people in the background. They set up machines, place orders, check first pieces and move materials. Do they work for machine hours? No. They work each time a **new lot** starts. A small lot takes as much of their time as a large one.',
      '',
      'So a rate per machine hour, or per labour hour, does two things. It charges **too much** to goods made in long runs, which have most of the hours. It charges **too little** to goods made in small lots, which cause most of the support work. The more overhead there is, the worse the error.',
      '',
      '**Activity based costing** follows the work in two steps:',
      '- **Resources to activities.** Wages, rent and power are collected in a **cost pool** for each activity. A **resource driver**, such as time spent or floor space, shares a resource that serves several activities.',
      '- **Activities to products.** Each pool is charged through an **activity driver**, a measure of how much of the activity a product uses.',
    ].join('\n'),
  },
  {
    type: 'example',
    title: 'Worked example: Revati Umbrellas',
    md: [
      `Total overhead is ${r(TOTAL)} and there are 11,000 machine hours, so the single rate is ${r(RATE)}. A hand umbrella takes 1 hour and bears ${r(RATE)}. A garden umbrella takes 2 hours and bears ${r(2 * RATE)}.`,
      '',
      `By activity, the rates are ₹ 1,10,000 ÷ 11,000 = ₹ 10 a machine hour, ₹ 90,000 ÷ 30 = ₹ 3,000 a set-up and ₹ 42,000 ÷ 70 = ₹ 600 an order. The table charges each product for its own use.`,
      '',
      `Now look at profit. A garden umbrella sells at ₹ 500 and has a prime cost of ₹ 400. The single rate shows a profit of ₹ 56. By activity its overhead is ${r(each[1])}, so it **loses ₹ 88**. A hand umbrella sells at ₹ 150 with a prime cost of ₹ 120. Its profit is ₹ 15.20, not ₹ 8.`,
    ].join('\n'),
    table: {
      caption: 'Overhead charged by activity',
      head: ['Particulars', 'Hand umbrella', 'Garden umbrella', 'Total'],
      rows: [
        ...REVATI.pools.map((p) => {
          const rate = p.cost / (p.use[0] + p.use[1]);
          return [`${p.name}: ${p.driver.toLowerCase()} × ${r(rate)}`, ...p.use.map((u) => n(u * rate)), n(p.cost)];
        }),
        ['Total overhead (₹)', ...CHARGED.map((c) => n(c)), n(TOTAL)],
        ['Units', ...REVATI.units.map((u) => n(u)), '—'],
        ['Overhead per unit, by activity', paise(each[0]), paise(each[1]), '—'],
        ['Overhead per unit, single rate', paise(RATE), paise(2 * RATE), '—'],
      ],
    },
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'steps',
    title: 'How to work an activity based costing question',
    steps: [
      { title: 'Find the activities and their pools', md: 'List the main activities. If a resource serves several of them, share it first. Say machine upkeep of ₹ 45,000 serves set-ups, stores and inspection in the ratio 4 : 3 : 2. Then set-ups take ₹ 20,000 of it, and that is added to the set-up pool.' },
      { title: 'Choose a driver for each pool', md: 'A **transaction driver** counts how often work is done, such as the number of set-ups. A **duration driver** measures time, such as set-up hours. Use time when some jobs take far longer than others. An **intensity driver** charges for the very resources that a job used. It is the most exact and the dearest to run.' },
      { title: 'Count the drivers', md: 'They are often hidden. Output of 6,000 units in runs of 200 means 30 runs. If each run is inspected 3 times, there are 90 inspections. If goods go out in lots of 50, there are 120 dispatches.' },
      { title: 'Work out the rates', md: 'Rate = cost of the pool ÷ **total** quantity of the driver for **all** products.' },
      { title: 'Charge the products', md: 'Multiply each rate by the product’s own use. Add up, and divide by the product’s **own** units. Then add prime cost. Check that the overhead charged to all the products adds up to the total.' },
    ],
  },
  {
    type: 'table',
    table: {
      caption: 'Four levels of activity',
      head: ['Level', 'Done', 'Examples', 'Cost per unit falls when'],
      rows: [
        ['Unit', 'For every unit', 'Machining, testing each piece', 'Never, unless the work is done better'],
        ['Batch', 'Once for each lot or order', 'Set-ups, purchase orders, checking first pieces', 'Each lot is larger'],
        ['Product', 'To keep one product in the range', 'Design, parts lists, special tools, approvals', 'More units of that product are made'],
        ['Facility', 'To keep the works open', 'Rent, security, works manager', 'Total output rises'],
      ],
    },
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'why',
    md: [
      '**Why do firms not all use it, if it is so much better?**',
      'Because it costs money to run. Somebody must keep the pools and count set-ups, orders and inspections month after month. Where a firm has **one product**, or **little overhead**, or products that use all activities **in the same proportion**, a single rate gives nearly the same answer for less work.',
      '',
      'It is not exact either. Rent and the works manager’s salary have no true driver, so any share of them is a rough one. Many analysts leave such **facility-level** cost out of product cost and deduct it in total. A pool must also be **homogeneous**: one driver should explain all of it.',
      '',
      'The method gains most where overhead is high, products or customers are very different, and competition is keen. Watch for the signs: hard products that look very profitable, or rivals who sell simple products for less than your cost.',
    ].join('\n'),
  },
];

// ---------------------------------------------------------------- cards

const card = cardMaker(T);

const cards = [
  card('c1', 'Volume-based overhead rate', 'A rate per unit, labour hour or machine hour. It assumes that all overhead rises with the volume made.', '₹ 2,42,000 ÷ 11,000 machine hours = ₹ 22 an hour.', 'Thinking that set-ups and orders follow machine hours.'),
  card('c1', 'Which products does a single rate mislead about?', 'Goods made in long runs are charged too much, and special goods made in small lots too little.', 'A garden umbrella bore ₹ 44 of overhead but caused ₹ 188.', 'Turning it round.'),
  card('c2', 'Activity based costing in one line', 'Products use activities, and activities use resources. Cost follows the same path in the other direction.', 'Wages → placing orders → the product that needed the orders.', 'Thinking that it changes how direct material and labour are charged.'),
  card('c2', 'Cost pool', 'The total cost of one activity. It should be homogeneous: one driver explains all of it.', 'Wages, stationery and computer of the purchase office: ₹ 42,000.', 'Putting repairs and inspection in one pool.'),
  card('c2', 'Resource driver and activity driver', 'A resource driver carries cost into the pools. An activity driver carries it from the pools to the products.', 'Floor space shares rent among activities; set-ups charge the set-up pool to products.', 'Treating the two as one step.'),
  card('c2', 'Transaction, duration and intensity drivers', 'Transaction: how many times. Duration: how long. Intensity: the resources each job really used.', '30 set-ups; 85 set-up hours; the expert’s fee for one hard set-up.', 'Counting set-ups when some take ten times as long as others.'),
  card('c2', 'Cost object', 'Anything whose cost is wanted: a product, a service, a job, a customer.', 'One home loan; one chain of shops.', 'Thinking that only products can be cost objects.'),
  card('c3', 'Batch-level cost', 'Cost of work done once for each lot, however many units are in it.', 'A set-up of ₹ 3,000 is ₹ 120 a unit in lots of 25 and ₹ 60 in lots of 50.', 'Taking every inspection as batch level. A check of each run is; a test of every unit is unit level.'),
  card('c3', 'Product-level cost', 'Cost of keeping one product in the range, whatever number is made.', 'Design, special tools, a yearly approval.', 'Spreading it over all the products of the firm.'),
  card('c3', 'Facility-level cost', 'Cost of keeping the whole works going. No product causes it, so any share is arbitrary.', 'Rent, security, the works manager’s salary.', 'Looking for a true driver where there is none.'),
  card('c4', 'Cost driver rate', 'Cost of the pool ÷ total quantity of its driver for all products.', '₹ 90,000 ÷ 30 set-ups = ₹ 3,000.', 'Dividing by the use of one product only.'),
  card('c4', 'Overhead per unit under activity based costing', 'Add up rate × own use for every activity, then divide by the product’s own units.', '₹ 94,000 ÷ 500 = ₹ 188.', 'Dividing by the units of all products.'),
  card('c5', 'Drivers from run size', 'Runs = units ÷ units in a run. Then orders, inspections or movements = runs × number for each run.', '6,000 units in runs of 200: 30 runs; 3 inspections each: 90.', 'Taking the number for one run as the number for the year.'),
  card('c6', 'What changes and what does not', 'The total overhead stays the same. Only its division among products changes.', '₹ 2,42,000 is charged under both methods.', 'Saying that the new method has cut cost.'),
  card('c7', 'Where activity based costing pays', 'High overhead, varied products or customers, much work that does not follow volume, and keen competition.', 'A valve maker with 60 types in lots of every size.', 'Recommending it for a firm with one product.'),
  card('c7', 'Limits of activity based costing', 'It is costly to set up and run, some sharing stays arbitrary, and one driver seldom explains a pool perfectly.', 'Rent shared among activities by floor space.', 'Calling the result exact.'),
];

// ---------------------------------------------------------------- hand-written questions

const written: WrittenQuestion[] = [
  {
    conceptId: 'c1',
    difficulty: 'medium',
    text: 'A bakery makes bread every day in full ovens, and wedding cakes to order. Overhead is charged as a percentage of flour used. The baker wonders why cakes look so profitable. Which cost is most likely hidden?',
    hints: ['What does a cake need that has little to do with flour?'],
    working: 'A wedding cake uses little flour, so it bears little overhead. But each one needs a meeting with the customer, a design, special buying and a delivery of its own.',
    explanation: 'The design, meetings and separate deliveries that each cake causes. Bread is paying for them.',
    choices: [
      'The design, meetings and separate delivery for each cake',
      ['The flour used in the cakes', 'Looked at a direct cost.', 'Flour is charged to each product by the quantity used.', 'key'],
      ['The fuel used to bake the bread', 'Looked at the wrong product.', 'Bread uses much flour, so it bears its full share and more.'],
      ['The rent of the bakery', 'Chose a cost that neither product causes.', 'Rent does not make cakes look better than they are. The special work for each cake does.'],
    ],
  },
  {
    conceptId: 'c2',
    difficulty: 'medium',
    text: 'A repair shop charges the wages of its storekeeper to three activities: receiving, issuing and counting stock. It asks the storekeeper to note the hours spent on each. What do these hours serve as?',
    hints: ['Is cost going into the activities or coming out of them?'],
    working: 'The wages are a resource. The hours show how much of the resource each activity uses, so they carry cost into the pools.',
    explanation: 'A resource driver. An activity driver would then charge each pool to the jobs, for example by the number of parts issued.',
    choices: [
      ['An activity driver', 'Mixed up the two stages.', 'An activity driver carries cost from an activity to a job or product.', 'key'],
      ['A cost pool', 'Named the total in place of the measure.', 'The pool is the money collected for an activity.'],
      'A resource driver',
      ['A cost object', 'Named the thing being costed.', 'The jobs of the repair shop are its cost objects.'],
    ],
  },
  {
    conceptId: 'c3',
    difficulty: 'complex',
    text: 'A soap maker plans to double the output of its herbal soap next year. It will make the same number of batches, each twice as large. Material prices and methods stay the same. Which statement about cost per cake of soap is right?',
    hints: ['Take the four levels one by one.'],
    working: 'Unit-level cost per cake stays the same. Batch-level cost per cake halves, because each batch has twice the cakes. Product-level cost per cake halves too, because the same total is spread over twice the output.',
    explanation: 'Batch-level and product-level cost per cake both halve, while unit-level cost per cake does not change.',
    choices: [
      ['Every cost per cake halves, except direct material', 'Treated all overhead as fixed.', 'Power and other unit-level overhead rises with each cake, so it stays the same per cake.', 'key'],
      ['Only product-level cost per cake halves', 'Forgot the size of the batches.', 'The number of batches is unchanged, so batch cost is spread over twice the cakes as well.'],
      ['Cost per cake does not change', 'Treated all cost as variable.', 'Set-ups, design and approvals do not double.'],
      'Batch-level and product-level cost per cake both halve',
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'complex',
    text: 'A cement works makes a single grade of cement in one plant. Overhead is large, and most of it is depreciation of the kiln. A consultant offers to bring in activity based costing “to find the true cost of a bag”. What should the works answer?',
    hints: ['Is there another product that could be bearing the wrong cost?'],
    working: 'With one product, every rupee of overhead belongs to cement, whichever basis is used. The cost of a bag would come out the same. Depreciation of the kiln would not fall by managing activities either.',
    explanation: 'The cost of a bag would not change, so the study is not worth its price for that purpose.',
    choices: [
      ['Accept, because overhead is large', 'Looked at the size of overhead alone.', 'High overhead matters only if products share it in different proportions.', 'key'],
      'Decline, because with one product the cost of a bag stays the same',
      ['Accept, because depreciation will then be charged correctly', 'Expected a true driver for depreciation.', 'It belongs to the one product already.'],
      ['Decline, because the method cannot deal with overhead', 'Gave the wrong reason.', 'Dealing with overhead is just what the method is for.'],
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'easy',
    text: 'The set-up pool of a works is ₹ 80,000. Product A needs 12 set-ups and Product B 28. A trainee divides ₹ 80,000 by 12 to charge Product A. What is wrong?',
    hints: ['Who else uses the pool?'],
    working: 'The pool serves 12 + 28 = 40 set-ups. The rate is ₹ 80,000 ÷ 40 = ₹ 2,000, and A bears 12 × ₹ 2,000 = ₹ 24,000.',
    explanation: 'The rate must use all 40 set-ups. The trainee’s way would load Product A with the whole pool.',
    choices: [
      ['Nothing: the rate is ₹ 6,667 a set-up', 'Divided the whole pool by one product’s use.', 'Twelve set-ups at that rate would take the whole ₹ 80,000 and leave nothing for B.', 'key'],
      ['The pool should first be divided equally between A and B', 'Shared the pool without a driver.', 'B needs far more set-ups than A, so it should bear more.'],
      'The rate must be found over all 40 set-ups',
      ['The units of A should be used in place of set-ups', 'Went back to a volume measure.', 'Set-ups cause this cost, not units.'],
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

// ---------------------------------------------------------------- ladder

const ladder = [
  lessonLevel(T, 1, 'Lesson: two umbrellas and one rate'),
  cardsLevel(T, 2, 'Cards: pools, drivers and levels'),
  questionLevel(T, 3, 'recognition', 'Know the terms', 10, 0.8, {
    templateIds: ['C30.name-the-term', 'C30.which-step-is-it', 'C30.level-of-an-activity', 'C30.true-single-rate', 'C30.tf-single-rate'],
  }),
  questionLevel(T, 4, 'practice', 'First figures', 10, 0.7, { kinds: ['mcq'], difficulty: ['easy'], handwrittenIds: hwIds(T, 5) }),
  questionLevel(T, 5, 'guided', 'Rates and overhead per unit', 8, 0.7, {
    templateIds: ['C30.rate-from-a-share-of-overhead', 'C30.overhead-per-unit', 'C30.inspections-in-all', 'C30.cost-per-unit-from-run-size'],
  }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Drivers and levels', 10, 0.7, {
    templateIds: ['C30.kind-of-driver', 'C30.match-activity-and-driver', 'C30.pick-an-activity-of-a-level', 'C30.who-gains-most', 'C30.true-gains-and-limits'],
    handwrittenIds: hwIds(T, 1, 2),
  }),
  questionLevel(T, 7, 'medium', 'Cost by activity', 10, 0.7, {
    templateIds: ['C30.overhead-per-unit', 'C30.handling-by-value-of-material', 'C30.cost-per-unit-from-run-size', 'C30.error-of-a-single-rate'],
  }),
  questionLevel(T, 8, 'complex', 'Harder questions', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 3, 4) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 180 }),
];

const glossary = [
  { term: 'Activity', definition: 'A piece of work done in an organisation, such as setting up a machine or placing an order.' },
  { term: 'Activity based costing', definition: 'Charging overhead to products and services through the activities they use.' },
  { term: 'Cost pool', definition: 'The costs of one activity added together.' },
  { term: 'Resource driver', definition: 'A measure of how much of a resource an activity uses.' },
  { term: 'Activity driver', definition: 'A measure of how much of an activity a product, service or customer uses.' },
  { term: 'Transaction driver', definition: 'A driver that counts how many times an activity is done.' },
  { term: 'Duration driver', definition: 'A driver that measures the time an activity takes.' },
  { term: 'Cost driver rate', definition: 'The cost of an activity divided by the total quantity of its driver.' },
  { term: 'Batch', definition: 'A lot of units made or handled together after one set-up or under one order.' },
  { term: 'Facility-level cost', definition: 'The cost of keeping the whole works going, which no single product causes.' },
  { term: 'Volume-based rate', definition: 'An overhead rate per unit, labour hour or machine hour.' },
  { term: 'Homogeneous pool', definition: 'A cost pool in which one driver explains all of the cost.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P12',
    unitId: 'P12-M2',
    unitTitle: 'Activity based costing',
    title: 'Activity based costing: pools, drivers and product cost',
    summary:
      'Why one overhead rate misleads, activities, cost pools and drivers, the four levels of activity, driver rates and cost per unit, drivers counted from run and order sizes, the comparison with a single rate, and where activity based costing is worth its cost.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
