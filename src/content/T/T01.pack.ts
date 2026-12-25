/**
 * T01 Operations management, scope, modern features and trends: the topic pack. The core of a business, the system
 * of inputs, conversion and outputs, goods and services, two aims that pull apart, the areas of work, and new ideas.
 */
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';
import { systemDrawing } from './T01.drawing';

const T = 'T01';

const concepts: Concept[] = [
  { id: 'c1', title: 'The core of a business', oneLiner: 'Operations makes, marketing sells, finance provides the money.', links: ['c2', 'c5'] },
  { id: 'c2', title: 'Inputs, conversion, outputs, control', oneLiner: 'A system that turns inputs into something worth more, and corrects itself.', links: ['c1', 'c3'] },
  { id: 'c3', title: 'Goods and services', oneLiner: 'Goods can be stored. Services come about with the customer present.', links: ['c2', 'c6'] },
  { id: 'c4', title: 'Two aims that pull apart', oneLiner: 'Serve customers well, and use resources well.', links: ['c5', 'c8'] },
  { id: 'c5', title: 'What belongs to operations', oneLiner: 'Site, layout, design, planning, quality, material and maintenance.', links: ['c1', 'c4'] },
  { id: 'c6', title: 'Four kinds of operations', oneLiner: 'Manufacture, supply, transport and service.', links: ['c3', 'c2'] },
  { id: 'c7', title: 'Features of modern operations', oneLiner: 'A weapon against rivals, close to services, clean, and often small.', links: ['c8', 'c4'] },
  { id: 'c8', title: 'Recent trends', oneLiner: 'Quality by all, no waste, quick change, fresh starts, whole chains.', links: ['c7', 'c4'] },
];

const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c3',
    difficulty: 'medium',
    text: 'The idli shop of the lesson closes at 2 p.m. with 60 idlis left, and its two cooks were idle from 11 on. The owner says: “Tomorrow we use the idle hours to cook for the morning rush of the next day.” What can be done in this way?',
    hints: ['What can wait until tomorrow, and what cannot?'],
    working: 'Batter, chutney base and clean pots can be kept. Fresh idlis and serving cannot.',
    explanation: 'Only the part that can be stored. The shop makes a good and a service together. Batter can be made ahead. Steaming and serving have to happen when guests are there.',
    choices: [
      ['Everything, as idlis are goods and goods can be stored', 'Overlooked that freshness is a part of the product.', 'Guests would get idlis of yesterday.', 'key'],
      'Batter and cleaning, but not fresh idlis and serving',
      ['Nothing, as a restaurant is a service from start to end', 'Overlooked the part that is a good.', 'Batter keeps well until the next day.'],
      ['Serving, if guests pay for it one day before', 'Mixed up paying and serving.', 'The guest still has to be there to be served.'],
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'medium',
    text: 'The idli shop buys a third steamer, so that nobody waits at 8 o’clock. It is used for one hour a day. How should this be judged?',
    hints: ['Which of the two aims gains, and which one loses?'],
    working: 'Customer service gains: a shorter wait. Use of resources loses: one hour out of eight.',
    explanation: 'It is a trade between the two aims. It pays if guests who would have left bring in more than the steamer costs.',
    choices: [
      ['It is wrong, as a machine must be used all day', 'Followed one aim without limit.', 'Shorter queues may be worth an idle steamer.', 'key'],
      ['It is right, as guests may never have to wait', 'Followed the other aim without limit.', 'With this rule, there would soon be ten steamers.'],
      ['It does not matter, as both aims stay the same', 'Overlooked the change.', 'Waiting gets shorter, and use gets lower.'],
      'It depends on what guests who no longer leave bring in',
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**The engine of the car**',
      'Think of a business as a car. Marketing looks at the road and says where to go. Finance is the fuel. **Operations** is the engine: it makes the goods or carries out the service. Without it, the others have nothing to sell and nothing to pay for.',
      '',
      'Marketing stands on the side of **demand**, and operations on the side of **supply**. The two should match. Too much capacity costs money. Too little sends customers away.',
      '',
      '**Operations management** plans, organises and controls all the work that turns inputs into goods and services. The older name, production management, was used mainly for goods. The newer one takes in hospitals, banks and bus lines as well.',
    ].join('\n'),
  },
  {
    type: 'diagram',
    svg: systemDrawing,
    alt: 'Three boxes in a row: inputs (material, people, money, machines, information), conversion (change of form, place, owner, or state of a customer) and outputs (goods, services and waste). An arrow leads from the outputs down to a box called feedback and control, which compares with the plan. From there, arrows lead back to the inputs and to the conversion.',
  },
  {
    type: 'example',
    title: 'Worked example: an idli shop as an operating system',
    md: [
      'A small shop sells idlis from 7 to 2. Between 8 and 9, guests stand in the street. After 11, it is quiet.',
      '',
      '**Look at it as a system.** The table shows the four parts. Note that the guest is a part of it: without a guest, no serving takes place.',
      '',
      '**Goods and service come together.** The idli is a good. Cooking it fresh, a clean table and a friendly word are a service. Batter can be made on the evening before. Serving cannot be stored.',
      '',
      '**Two aims.** Guests want hot idlis, at a fair price, without a long wait. This is **customer service**: the right thing, the right cost, the right time. The owner wants steamers and cooks in use all day. This is the **use of resources**. With a third steamer, the wait at 8 gets shorter, and the steamer stands still from 9 on. One aim gains, and the other loses.',
      '',
      '**A way that serves both:** a lower price from 11 to 12. Some guests come later. The queue gets shorter, and the quiet hour gets fuller.',
    ].join('\n'),
    table: {
      head: ['Part', 'In the idli shop'],
      rows: [
        ['Inputs', 'Rice, dal, two cooks, steamers, gas, orders of the guests'],
        ['Conversion', 'Grinding, steaming, serving'],
        ['Outputs', 'Hot idlis, guests who are fed, and some waste'],
        ['Feedback and control', 'Half-full plates, the length of the queue, takings against the plan'],
      ],
    },
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'table',
    table: {
      caption: 'What operations management has to settle',
      head: ['Area', 'Question', 'How long it binds'],
      rows: [
        ['Location and layout', 'Where does the works stand, and how is it arranged?', 'Many years'],
        ['Design of product and process', 'What is made, and how?', 'Years'],
        ['Planning and control', 'How much, when, and on which machine?', 'Months down to hours'],
        ['Materials', 'What is bought, stored and moved?', 'Months down to days'],
        ['Quality', 'Is it as it should be, and if not, why?', 'Each day'],
        ['Maintenance', 'Are the machines fit to run?', 'Each day'],
      ],
    },
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'text',
    md: [
      '**Four kinds of operations**',
      '- **Manufacture:** the form of something changes. Steel becomes a cupboard.',
      '- **Supply:** the owner changes, but not the form. A shop sells books.',
      '- **Transport:** the place changes. A bus brings people to work.',
      '- **Service:** somebody or something is treated or looked after. A dentist, a laundry.',
      '',
      '**What is new in modern operations?**',
      '- The way of working is a **weapon against rivals**: speed, quality, low cost.',
      '- **Services** go with the goods: training, repairs, advice.',
      '- **Smoke and dirt** give way to clean, safe and pleasant works.',
      '- **Small has become beautiful:** flexible machines let small plants and small batches compete.',
    ].join('\n'),
  },
  {
    type: 'text',
    md: [
      '**Recent trends in a few words**',
      '- **Total quality management:** everybody works for quality in each step, and not only an inspector at the end.',
      '- **Lean production:** cut whatever adds no value: stock, waiting, needless moves, faults.',
      '- **Agility:** switch quickly to other products, numbers and wishes.',
      '- **Re-engineering:** think a process through from a blank sheet, for a jump and not for a step.',
      '- **Supply chain management:** plan all firms from raw material to the last buyer as one chain.',
      '- **Time as a weapon:** new products and deliveries sooner than rivals.',
      '- **Global markets:** rivals, buyers and sites all over the world.',
      '- **New technology:** robots, sensors and shared data, if they fit the strategy.',
      '- **Involving workers:** more say, more skills, more responsibility.',
      '- **Care for the environment:** less waste and energy, from design to disposal.',
      '- **Downsizing:** fewer people and levels. It saves wages at once, and may cost knowledge later.',
      '',
      'A new idea helps only if a firm removes the cause of a trouble. To throw out the stock while suppliers are still late is not lean. It is a line that stands still.',
    ].join('\n'),
  },
  {
    type: 'why',
    md: [
      '**Why can the two aims not both be reached in full?**',
      'Think of an ambulance. You want it at your door within minutes. For this, it has to stand ready, unused, for most of the day. If it were on the road all day, it would be well used, and you would wait. Demand comes when it wants to come. Spare capacity is the price of a short wait. How much of it is right depends on what the wait costs the customer: little at a tea stall, a life in an emergency.',
    ].join('\n'),
  },
];

// ---------------------------------------------------------------- cards

const card = cardMaker(T);
const cards = [
  card('c1', 'Operations management', 'Planning, organising and controlling the work that turns inputs into goods and services.', 'Running a bakery, a ward or a bus line.', 'Thinking of factories only.'),
  card('c1', 'Three basic functions of a business', 'Operations makes, marketing wins orders, finance provides the money.', 'Paint shop, advertisement, bank loan.', 'Leaving out operations in a bank or a school.'),
  card('c1', 'Production management and operations management', 'The first was used mainly for the making of goods. The second takes in services as well.', 'A works; a works and a hospital.', 'Treating them as two unrelated subjects.'),
  card('c2', 'Operating system', 'Inputs, a conversion, outputs, and feedback that leads to control.', 'Dough, oven, bread, a look at the crust.', 'Forgetting the feedback.'),
  card('c2', 'Kinds of conversion', 'A change of form, place, owner, time, or of the state of a customer.', 'Weaving, transport, trade, storing, healing.', 'Seeing a conversion only where form changes.'),
  card('c2', 'Three steps of control', 'Measure the result, compare it with the plan, put things right.', 'Weigh a packet, compare with 500 g, adjust the machine.', 'Stopping after the measuring.'),
  card('c3', 'Why can a service not be stored?', 'It comes about while the customer receives it. Capacity not used today is lost.', 'An empty seat in a bus that has left.', 'Planning a hotel as if rooms could be kept for May.'),
  card('c3', 'Goods and services in one offer', 'Most offers are a mixture of both.', 'A restaurant: food, and cooking and serving.', 'Sorting each firm into one of two boxes.'),
  card('c4', 'Customer service as an aim', 'The right thing at the right cost and the right time.', 'The sofa as ordered, at the agreed price, before the wedding.', 'Taking service for politeness alone.'),
  card('c4', 'Use of resources as an aim', 'Getting the most out of people, machines, material and space, with little waste.', 'An oven that is used for 7 out of 8 hours.', 'Making goods for the shelf to keep machines busy.'),
  card('c4', 'Conflict of the two aims', 'More for one often means less for the other. Operations looks for a balance that fits the market.', 'More counters: shorter queues, idle clerks.', 'Driving one aim to its limit.'),
  card('c5', 'Areas of operations management', 'Location, layout, design of product and process, planning and control, materials, quality, maintenance.', 'Where? What and how? How much and when?', 'Counting advertising or loans among them.'),
  card('c5', 'Long and short decisions', 'Site and process bind for years, output plans for months, the sequence of jobs for hours.', 'New works; overtime in autumn; job 85 on press 2.', 'Settling a site by the orders of this week.'),
  card('c6', 'Manufacture and supply', 'In manufacture, form changes. In supply, the owner changes, but not the form.', 'A flour mill; a grocer.', 'Calling a wholesaler a manufacturer.'),
  card('c6', 'Transport and service', 'In transport, the place changes. In service, somebody or something is treated.', 'A courier; a dentist.', 'Counting a laundry as a manufacturer.'),
  card('c7', 'Operations as a competitive advantage', 'Winning customers by the way of working: speed, quality, low cost, flexibility.', 'Spectacles in two days instead of two weeks.', 'Seeing the works only as a cost.'),
  card('c7', 'Why has small become beautiful?', 'Flexible machines and computers make small plants and small batches cheap.', 'A printer that earns money with 50 copies.', 'Expecting the largest plant to win each time.'),
  card('c8', 'Lean and agile', 'Lean cuts waste. Agile switches quickly.', 'No stock between machines; a new design in twelve days.', 'Taking the two words for the same thing.'),
  card('c8', 'Total quality management and re-engineering', 'Steady small steps by everybody; one large jump from a blank sheet.', 'Weekly quality talks; eleven desks become one.', 'Calling any improvement re-engineering.'),
  card('c8', 'Supply chain management', 'Planning all firms from raw material to the last buyer as one chain.', 'Shop, soap maker and oil mill share their sales figures.', 'Pushing the own stock onto suppliers.'),
];

// ---------------------------------------------------------------- hand-written questions

const written: WrittenQuestion[] = [
  {
    conceptId: 'c1',
    difficulty: 'easy',
    text: 'A cinema has a manager for films and seats, one for advertising and one for the books. Which of them runs operations?',
    hints: ['Who sees to it that the service itself takes place?'],
    working: 'Showing films to guests is the service of a cinema.',
    explanation: 'The manager for films and seats. This is where the service comes about. The others win the guests and look after the money.',
    choices: [
      ['None of them, as a cinema makes nothing', 'Took operations for a factory.', 'A cinema turns films, seats and staff into an evening for its guests.', 'key'],
      ['The one for advertising, as guests come through it', 'Mixed up winning guests and serving them.', 'Advertising belongs to marketing.'],
      'The one for films and seats',
      ['The one for the books, as all costs meet there', 'Mixed up recording and doing.', 'The books belong to finance.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'easy',
    text: 'A firm buys mangoes from farmers and sells them, washed and sorted by size, to shops 600 km away. Which kind of operation is its **main** one?',
    hints: ['Whose mangoes are they before and after? Are they still mangoes?'],
    working: 'The owner changes from farmer to firm to shop. The form stays. Moving and sorting help the trade.',
    explanation: 'Supply. The firm owns the mangoes for a time and passes them on. It also moves and sorts them, as many firms combine several kinds of operations.',
    choices: [
      ['Transport, as the mangoes travel 600 km', 'Looked at the way only.', 'A carrier does not own the goods. This firm buys and sells them.', 'key'],
      'Supply, as it buys the mangoes and passes them on',
      ['Manufacture, as sorted mangoes are a new product', 'Took sorting for a change of form.', 'They are the same mangoes as before.'],
      ['Service, as the shops are treated well', 'Took good treatment for the main function.', 'What the shops buy are mangoes.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'medium',
    text: 'A works has to settle (1) which job runs next on the lathe, (2) in which state a second works is built, (3) how many people work in the peak season. In which order do these bind the firm, from the longest time to the shortest?',
    hints: ['How long would it take to undo each one?'],
    working: 'A works: decades. The season: months. The next job: hours.',
    explanation: '2, 3, 1. Each decision sets the frame for the next one: the site for the staff, and the staff for the jobs of the day.',
    choices: [
      '2, then 3, then 1',
      ['3, then 2, then 1', 'Put the season before the site.', 'People can be hired for months. A building stays for decades.', 'key'],
      ['1, then 3, then 2', 'Turned the order round.', 'The next job binds only for hours.'],
      ['2, then 1, then 3', 'Put a job of hours before a plan for months.', 'The staff of a season binds for longer than the next job.'],
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'medium',
    text: 'A maker of water pumps sells no better pumps than its rivals and asks the same price. Yet farmers prefer it: a fitter comes within four hours. Which features of modern operations are at work?',
    hints: ['What do farmers get beyond the pump, and what does it do for the firm?'],
    working: 'Help after the sale, and an advantage that comes from the way of working.',
    explanation: 'Service goes with the goods, and the operation behind it, fitters, parts and routes, is what wins customers.',
    choices: [
      ['None, as the pump itself is not better', 'Looked at the product only.', 'Farmers buy water in the field, and not a pump on paper.', 'key'],
      ['Small has become beautiful, and clean works', 'Named features that are not in the case.', 'Nothing is said about size or dirt.'],
      ['Only good advertising, as pumps are all alike', 'Took a real service for a promise.', 'The fitter really comes within four hours.'],
      'Services with the goods, used as an advantage over rivals',
    ],
  },
  {
    conceptId: 'c8',
    difficulty: 'complex',
    text: 'A hospital wants to shorten the wait for test results. Plan P: nurses, laboratory and doctors look each month for small savings of time. Plan Q: a team designs the whole way of a blood sample anew. Which names fit, and when is Q the better choice?',
    hints: ['Small steps by all, or one jump?'],
    working: 'P: steady improvement by everybody, as in total quality management. Q: re-engineering.',
    explanation: 'P is total quality management, Q re-engineering. Q is worth its risk when the present way is so roundabout that small steps cannot close the gap.',
    choices: [
      ['P is re-engineering; Q is better if time is short', 'Exchanged the two names.', 'Re-engineering is the fresh start, and it needs time and care.', 'key'],
      'P is total quality management; Q is better if the gap is wide',
      ['P is lean production; Q is better in any hospital', 'Made a rule for all cases.', 'A fresh start costs unrest and money, and small steps may be enough.'],
      ['Both are supply chain management; the cheaper one is better', 'Used a name that does not fit.', 'Nothing is said about other firms in the chain.'],
    ],
  },
  {
    conceptId: 'c2',
    difficulty: 'complex',
    text: 'A maker of biscuits weighs its packets at the end of the line. Light packets are opened and filled again. This has gone on for two years. What is weak in this control?',
    hints: ['What happens to the machine that fills too little?'],
    working: 'The output is corrected. The conversion is not.',
    explanation: 'Light packets are repaired, but their cause stays. Good feedback goes back to the filling machine, so that the next packets are right from the start.',
    choices: [
      ['Nothing, as no light packet leaves the works', 'Looked at the customers only.', 'The double work costs money each day.', 'key'],
      ['The scales, which should be bought new', 'Suspected the tool.', 'The scales do find the light packets.'],
      'The result never leads back to the filling machine',
      ['The weighing, which is not needed for biscuits', 'Threw out the control.', 'Without weighing, light packets would be sold.'],
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

// ---------------------------------------------------------------- ladder

const ladder = [
  lessonLevel(T, 1, 'Lesson: the engine of the business'),
  cardsLevel(T, 2, 'Cards: system, aims and trends'),
  questionLevel(T, 3, 'recognition', 'Who does what, and what is what?', 10, 0.8, {
    templateIds: ['T01.which-function', 'T01.which-part-of-the-system', 'T01.goods-or-services', 'T01.which-of-four-operations'],
    handwrittenIds: hwIds(T, 1, 2),
  }),
  questionLevel(T, 4, 'practice', 'Areas, features and trends', 10, 0.7, {
    templateIds: ['T01.which-area-of-operations', 'T01.which-modern-feature', 'T01.which-trend-of-method', 'T01.which-trend-around-the-works'],
  }),
  questionLevel(T, 5, 'guided', 'Aims and time spans', 8, 0.7, {
    templateIds: ['T01.which-aim', 'T01.which-aim-gains', 'T01.long-middle-or-daily', 'T01.true-operating-system'],
  }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Systems, services and aims', 10, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['medium'], handwrittenIds: hwIds(T, 3, 4) }),
  questionLevel(T, 7, 'complex', 'Judge the case', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 5, 6) }),
  questionLevel(T, 8, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 9, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 180 }),
];

const glossary = [
  { term: 'Operations', definition: 'The part of a business that makes the goods or carries out the services.' },
  { term: 'Operations management', definition: 'Planning, organising and controlling the work that turns inputs into goods and services.' },
  { term: 'Conversion', definition: 'The step in which inputs become something that is worth more to the customer.' },
  { term: 'Feedback', definition: 'Information on results that is compared with the plan and leads to a correction.' },
  { term: 'Customer service', definition: 'Giving customers the right thing at the right cost and the right time.' },
  { term: 'Use of resources', definition: 'How far the capacity of people, machines, material and space is really used.' },
  { term: 'Total quality management', definition: 'Steady work for quality by everybody in the firm, with the customer in view.' },
  { term: 'Lean production', definition: 'A way of working that cuts out whatever adds no value for the customer.' },
  { term: 'Agility', definition: 'The power to switch quickly to other products, numbers and wishes.' },
  { term: 'Re-engineering', definition: 'Designing a process anew from a blank sheet, in search of a jump in results.' },
  { term: 'Supply chain', definition: 'All firms through which goods pass, from raw material to the last buyer.' },
  { term: 'Downsizing', definition: 'Cutting the number of staff and of levels in a firm.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P09',
    unitId: 'P09-M1',
    unitTitle: 'Introduction to operations management',
    title: 'Operations management: scope, modern features and trends',
    summary:
      'Operations as the core of a business: inputs, conversion, outputs and control, goods and services, customer service against the use of resources, the areas of work, what is new in modern operations, and recent trends.',
    theory: true,
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
