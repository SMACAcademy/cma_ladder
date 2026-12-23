/**
 * C21 Operating costing: the topic pack. What sets services apart, standing, running and maintenance
 * charges, composite units, tonne-km on two bases, passenger-km, fares and freight, hotel tariffs,
 * patient-days and other services.
 */
import { absoluteTonneKm, breakEvenDays, commercialTonneKm, fullRateDays, takingsFor, type Leg } from '@/engine/costing/service';
import { formatRupees as r } from '@/engine/math/money';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from './costing.helpers';

const T = 'C21';

const concepts: Concept[] = [
  { id: 'c1', title: 'Services and their costs', oneLiner: 'Group the cost of a service into standing, running and maintenance charges.', links: ['c2', 'c5'] },
  { id: 'c2', title: 'Units of service', oneLiner: 'Many services need a composite unit: one that joins two measures.', links: ['c1', 'c3'] },
  { id: 'c3', title: 'Absolute and commercial tonne-km', oneLiner: 'Weigh each stage by its own load, or take the total distance × the average load.', links: ['c2', 'c5'] },
  { id: 'c4', title: 'Passenger-km and seats filled', oneLiner: 'Kilometres run × passengers carried; a round trip covers the route twice.', links: ['c3', 'c6'] },
  { id: 'c5', title: 'Cost of running a vehicle', oneLiner: 'Some costs go with time and some with distance; empty kilometres cost money too.', links: ['c1', 'c6'] },
  { id: 'c6', title: 'Fares and freight', oneLiner: 'Commission and profit are often parts of takings, so divide the cost by what is left.', links: ['c4', 'c7'] },
  { id: 'c7', title: 'Room-days and hotel rents', oneLiner: 'Weigh the room-days let by the rent they bring, then spread the takings.', links: ['c6', 'c8'] },
  { id: 'c8', title: 'Hospitals and other services', oneLiner: 'Patient-days, contribution and break-even; meals, power and laundry have units of their own.', links: ['c2', 'c7'] },
];

// ---------------------------------------------------------------- figures used in the lesson

/** A truck: 12 tonnes for 50 km, 6 tonnes for 100 km, 9 tonnes back over 150 km. */
export const TRIP: readonly Leg[] = [{ km: 50, tonnes: 12 }, { km: 100, tonnes: 6 }, { km: 150, tonnes: 9 }];
export const ABSOLUTE = absoluteTonneKm(TRIP);
export const COMMERCIAL = commercialTonneKm(TRIP);

/** One mini-bus, one month: 30 km route, 4 round trips, 25 days, 40 seats, 75% full. */
export const BUS = {
  km: 4 * 2 * 30 * 25,
  passengers: (40 * 75) / 100,
  standing: { crew: 36_000, garage: 6000, tax: 4000, depreciation: 14_000 },
  repairs: 7200,
  fuel: (6000 * 1880) / 100,
} as const;
export const STANDING = Object.values(BUS.standing).reduce((a, b) => a + b, 0);
export const COST = STANDING + BUS.repairs + BUS.fuel;
export const PASSENGER_KM = BUS.km * BUS.passengers;
export const TAKINGS = takingsFor(COST, 8, 17);
export const FARE_ROUTE = (TAKINGS / PASSENGER_KM) * 30;

/** A small lodge: 20 single and 10 double rooms (at 1.5 times the rent), 360 days. */
export const LODGE = { single: (20 * 360 * 80) / 100, double: (10 * 360 * 60) / 100, cost: 5_400_000 } as const;
export const SINGLE_DAYS = fullRateDays([{ days: LODGE.single, rate: 1 }, { days: LODGE.double, rate: 1.5 }]);
export const LODGE_TAKINGS = takingsFor(LODGE.cost, 25);
export const SINGLE_RENT = LODGE_TAKINGS / SINGLE_DAYS;

/** A clinic: ₹ 1,500 a day, variable ₹ 900, fixed ₹ 24,00,000. */
export const CLINIC_NEED = breakEvenDays(2_400_000, 1500, 900);

const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });
const n = (x: number) => r(x).replace('₹ ', '');

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c4',
    difficulty: 'easy',
    text: `Next month the mini-bus of the worked example runs the same ${n(BUS.km)} km, but only half of its seats are filled. The total cost stays at ${r(COST)}. What happens to the cost of a passenger-km?`,
    hints: ['How many passengers does it now carry on average?'],
    working: `Passengers: 20 in place of 30. Passenger-km: ${n(BUS.km * 20)} in place of ${n(PASSENGER_KM)}. Cost of one: ₹ 1.50 in place of ₹ 1.00.`,
    explanation: 'It goes up by half. The same cost is spread over two-thirds of the passenger-km.',
    choices: [
      ['It falls by a third', 'Moved the cost of a unit with the number of units.', 'The total cost does not change, so fewer units mean a higher cost for each.', 'key'],
      ['It stays the same', 'Spread the cost over kilometres or seats.', 'The unit counts passengers carried.'],
      'It goes up by half',
      ['It doubles', 'Compared half-full with full.', 'The bus was 75% full before, not 100%.'],
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'medium',
    text: `The lodge still wants a profit of 25% of takings, but it must now also pay a booking site 15% of takings. Its other costs stay at ${r(LODGE.cost)}. What takings does it need?`,
    hints: ['What part of the takings is left for the other costs?'],
    working: `100% − 25% − 15% = 60%. ${r(LODGE.cost)} ÷ 60% = ${r(9_000_000)}.`,
    explanation: `It needs ${r(9_000_000)}. The other costs are 60% of takings.`,
    choices: [
      [r(7_560_000), 'Added 40% to the cost.', 'Both percentages are on takings, not on cost.', 'key'],
      [r(8_280_000), 'Added 15% to the old takings.', 'The site also gets its share of the extra takings.'],
      r(9_000_000),
      [r(6_352_941), 'Left out the profit.', 'The takings must leave 25% for profit as well.'],
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**Costing something you cannot hold**',
      'A bus journey, a night in a hotel and a day in a hospital have no weight and cannot be stored. **Operating costing**, also called service costing, finds what they cost. It is used by firms that sell a service, and by service departments inside a factory, such as a power house or a canteen.',
      '',
      'Services differ from goods in ways that matter for cost. They have no physical form. They are given and used at the same time. They cannot be kept: an empty seat is lost when the bus leaves, so there is no closing stock. No two occasions are quite alike. And the customer owns nothing afterwards, but has had the use of something.',
      '',
      'Like process costing, it finds an **average**: total cost ÷ units of service supplied. So the units supplied bear the cost of seats and rooms left empty. For a service department inside a firm, the cost accounting standards add a limit: the rate is based on normal capacity, or on actual use if that is higher, and any cost left over is treated as abnormal and kept out.',
      '',
      'The costs of a vehicle fall into three groups. **Standing charges** stay the same however far it runs, such as garage rent. **Running charges** go up with each kilometre, such as diesel. **Maintenance charges** keep it fit for the road, such as repairs. A **semi-variable** cost has a fixed and a variable part, like a driver paid by the month and also by the kilometre. Split it, and put each part in its own group.',
    ].join('\n'),
  },
  {
    type: 'table',
    table: {
      caption: 'Units of service',
      head: ['Service', 'Unit', 'What it joins'],
      rows: [
        ['Goods transport', 'Tonne-km', 'Weight and distance'],
        ['Buses, trains, airlines', 'Passenger-km', 'People and distance'],
        ['Hotels', 'Room-day or guest-day', 'Rooms or guests, and days'],
        ['Hospital wards', 'Patient-day or bed-day', 'Patients or beds, and days'],
        ['Out-patients; scans', 'Out-patient; case', 'A single measure'],
        ['Canteen; laundry', 'Meal served; 100 articles washed', 'A single measure'],
        ['Power house', 'Kilowatt-hour', 'Load and time'],
        ['College', 'Full-time student', 'Part-time students are turned into full-time ones'],
      ],
    },
  },
  {
    type: 'why',
    md: [
      '**Why tonne-km come in two kinds**',
      `A truck carries 12 tonnes for 50 km, 6 tonnes for the next 100 km, and 9 tonnes back over 150 km. Weigh each stage by its own load: 600 + 600 + 1,350 = **${n(ABSOLUTE)} absolute** tonne-km. Or take the total of 300 km and the simple average load of 9 tonnes: **${n(COMMERCIAL)} commercial** tonne-km.`,
      'Absolute tonne-km show the work done. The commercial figure is quicker, but it gives a short stage as much weight as a long one. The two agree if the load never changes, or if all the stages are equally long. An empty way back adds cost and no tonne-km. If a question does not name the basis, use absolute tonne-km and say so.',
    ].join('\n'),
  },
  {
    type: 'example',
    title: 'Worked example: a mini-bus',
    md: [
      `A mini-bus runs a route of 30 km. It makes 4 round trips a day on 25 days: 4 × 2 × 30 × 25 = **${n(BUS.km)} km**. Of its 40 seats 75% are filled, so ${BUS.passengers} passengers make **${n(PASSENGER_KM)} passenger-km**. Diesel and oil cost ₹ 1,880 for 100 km.`,
      '',
      `The cost of a passenger-km is ${r(COST)} ÷ ${n(PASSENGER_KM)} = **₹ 1.00**.`,
      '',
      `The crew gets 8% of takings, and the owner wants a profit of 17% of takings. So the ${r(COST)} is 75% of takings. Takings: ${r(COST)} ÷ 75% = **${r(TAKINGS)}**. That is about ₹ 1.33 a passenger-km, or **${r(FARE_ROUTE)}** for the whole route of 30 km.`,
    ].join('\n'),
    table: {
      caption: 'Operating cost statement of the month',
      head: ['Particulars', '₹'],
      rows: [
        ['Standing charges: crew', n(BUS.standing.crew)],
        ['Garage', n(BUS.standing.garage)],
        ['Road tax and insurance', n(BUS.standing.tax)],
        ['Depreciation', n(BUS.standing.depreciation)],
        ['**Total standing charges**', `**${n(STANDING)}**`],
        ['Maintenance charges: repairs and tyres', n(BUS.repairs)],
        ['Running charges: diesel and oil', n(BUS.fuel)],
        ['**Operating cost**', `**${n(COST)}**`],
      ],
    },
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'why',
    md: [
      '**Points on which vehicle questions turn**',
      '1. **Depreciation** by the year is a standing charge. At so much for each kilometre it is a running charge.',
      '2. **Tyres and repairs** are maintenance charges. Some statements put them with running charges. The total does not change.',
      '3. **Interest** on money borrowed is a finance cost. The cost standards show it apart from the cost of operation. If a question lists it among the costs of the service, include it with the standing charges and say so.',
      '4. **Time and distance.** Wages and insurance go with hours, and loading takes hours as well. Fuel goes with kilometres.',
      '5. **Empty running.** If a taxi runs 20% of its kilometres empty, the other 80% must bear the whole cost.',
      '6. **Months and years.** Bring all amounts to one period before you add.',
    ].join('\n'),
  },
  {
    type: 'steps',
    title: 'Fixing the rent of a hotel room',
    steps: [
      { title: 'Room-days let', md: `Rooms × days × occupancy. A lodge open for 360 days has 20 single rooms, 80% let, and 10 double rooms, 60% let: ${n(LODGE.single)} and ${n(LODGE.double)} room-days.` },
      { title: 'Weigh them by rent', md: `A double room costs the guest 1.5 times as much. Single room-days: ${n(LODGE.single)} + ${n(LODGE.double)} × 1.5 = **${n(SINGLE_DAYS)}**. An off-season day at half rent counts as 0.5 in the same way.` },
      { title: 'Takings', md: `Costs of the year are ${r(LODGE.cost)}, and profit is 25% of takings. Takings: ${r(LODGE.cost)} ÷ 75% = **${r(LODGE_TAKINGS)}**.` },
      { title: 'Rent', md: `${r(LODGE_TAKINGS)} ÷ ${n(SINGLE_DAYS)} = **${r(SINGLE_RENT)}** for a single room, and ${r(SINGLE_RENT * 1.5)} for a double.` },
      { title: 'Costs by room-days let', md: 'Attendants and lighting often go with rooms that are really let. Use plain room-days for these costs, and weighted ones only for the rent.' },
    ],
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'text',
    md: [
      '**Hospitals and other services**',
      'Patient-days are beds in use × days, and hired beds come on top. Salaries, rent and depreciation are fixed. Food, medicines and laundry vary with patients. Fees of doctors vary if they are paid for each visit, and are fixed if they are paid by the month.',
      '',
      `With this split you can find the break-even point. A clinic charges ₹ 1,500 a patient-day. Variable cost is ₹ 900 and fixed costs are ₹ 24,00,000 a year. Each patient-day leaves ₹ 600, so the clinic needs 24,00,000 ÷ 600 = **${n(CLINIC_NEED)} patient-days**.`,
      '',
      'Where services are unlike, give them **weights**. If a day in intensive care costs four times as much as a day in a general ward, count it as four. In a power house, divide by the units **supplied**, after what it uses itself, and take the sale of ash off the cost.',
    ].join('\n'),
  },
];

// ---------------------------------------------------------------- cards

const card = cardMaker(T);

const cards = [
  card('c1', 'What does operating costing find?', 'The cost of a service, as total cost ÷ units of service supplied.', 'Cost of a passenger-km or a patient-day.', 'Dividing by what the firm could have supplied.'),
  card('c1', 'Standing, running and maintenance charges', 'Standing: the same whatever the distance. Running: rise with each kilometre. Maintenance: repairs, tyres and servicing.', 'Garage rent; diesel; new tyres.', 'Putting the monthly pay of a driver under running charges.'),
  card('c1', 'Depreciation of a vehicle: standing or running?', 'Standing if charged by the year; running if charged for each kilometre.', '₹ 1,20,000 a year against ₹ 3 a km.', 'Treating it as standing in every case.'),
  card('c1', 'Why do services have no closing stock?', 'A service not sold today is lost.', 'An empty seat on a bus that has left.', 'Carrying the cost of empty rooms forward.'),
  card('c2', 'Composite unit of service', 'A unit that joins two measures.', 'Tonne-km, passenger-km, room-day, patient-day.', 'Using weight alone when distance matters too.'),
  card('c2', 'Units for a canteen, a laundry and a power house', 'Meal served; 100 articles washed; kilowatt-hour.', 'Cost of the canteen ÷ meals served.', 'Forcing a composite unit where one measure is enough.'),
  card('c3', 'Absolute tonne-km', 'Add up load × distance for each stage.', `12 × 50 + 6 × 100 + 9 × 150 = ${n(ABSOLUTE)}.`, 'Forgetting that goods were unloaded on the way.'),
  card('c3', 'Commercial tonne-km', 'Total distance × simple average of the loads of the stages.', `300 × 9 = ${n(COMMERCIAL)}.`, 'Weighing the average by distance, which gives the absolute figure.'),
  card('c3', 'When do absolute and commercial tonne-km agree?', 'When the load does not change, or when all the stages are equally long.', 'Two stages of 80 km each, with any loads.', 'Expecting them to agree always.'),
  card('c4', 'Passenger-km of a month', 'Buses × round trips × 2 × km one way × days × seats × % filled.', `1 × 4 × 2 × 30 × 25 × 40 × 75% = ${n(PASSENGER_KM)}.`, 'Counting a round trip as one length of the route.'),
  card('c5', 'Empty kilometres of a taxi', 'They cost money and earn none. Divide the whole cost by the paid kilometres.', '20% empty: divide by 80% of the distance.', 'Leaving out the fuel used on empty kilometres.'),
  card('c5', 'Costs by time and costs by distance', 'Wages and insurance go with hours; fuel and tyres go with kilometres.', 'Hours: running, loading and unloading.', 'Leaving out the time spent on loading.'),
  card('c6', 'Takings when commission and profit are on takings', 'Other costs ÷ (100% − commission % − profit %).', `${r(COST)} ÷ 75% = ${r(TAKINGS)}.`, 'Adding the percentages to the cost.'),
  card('c6', 'Profit on freight into profit on cost', 'p% on freight is p ÷ (100 − p) on cost.', '20% on freight is 25% on cost.', 'Using the same percentage on both.'),
  card('c7', 'Room-days at full rent', 'Room-days let × the part of the full rent that they bring, added up.', '3,000 off-season days at half rent count as 1,500.', 'Using plain room-days to fix the rent.'),
  card('c7', 'Hotel rent for a day', 'Takings needed ÷ weighted room-days.', `${r(LODGE_TAKINGS)} ÷ ${n(SINGLE_DAYS)} = ${r(SINGLE_RENT)}.`, 'Counting rooms that are not let.'),
  card('c8', 'Break-even point of a hospital', 'Fixed costs ÷ (charge − variable cost of a patient-day).', `24,00,000 ÷ 600 = ${n(CLINIC_NEED)} patient-days.`, 'Dividing the fixed costs by the whole charge.'),
  card('c8', 'Cost of a unit of power supplied', '(Coal, wages, upkeep − sale of ash) ÷ units supplied to users.', 'Units made less units used by the power house.', 'Dividing by all the units made.'),
];

// ---------------------------------------------------------------- hand-written questions

const written: WrittenQuestion[] = [
  {
    conceptId: 'c1',
    difficulty: 'easy',
    text: 'A tour firm pays each driver ₹ 18,000 a month and ₹ 3 for every km driven. How should these payments appear in the operating cost statement?',
    hints: ['Which part would be paid in a month without any trip?'],
    working: 'The ₹ 18,000 is due in any month. The ₹ 3 a km grows with distance.',
    explanation: 'The payment has a fixed and a variable part, and each goes to its own group.',
    choices: [
      ['Both as standing charges', 'Looked at who is paid, not at how the pay behaves.', 'The ₹ 3 a km goes up with distance.', 'key'],
      'Monthly pay as a standing charge, pay for km as a running charge',
      ['Both as running charges', 'Took all pay of drivers as a cost of driving.', 'The monthly pay is due even if no trip is made.'],
      ['Monthly pay as a standing charge, pay for km as a maintenance charge', 'Mixed up running and maintenance.', 'Maintenance keeps the vehicle fit for the road.'],
    ],
  },
  {
    conceptId: 'c3',
    difficulty: 'complex',
    text: 'A truck goes 100 km with 10 tonnes and comes back over the same 100 km with 4 tonnes. How do its absolute and commercial tonne-km compare?',
    hints: ['Work out both.'],
    working: 'Absolute: 10 × 100 + 4 × 100 = 1,400. Commercial: 200 × (10 + 4) ÷ 2 = 1,400.',
    explanation: 'They are equal, because the two stages are equally long.',
    choices: [
      ['The absolute figure is higher, as the full load is counted', 'Expected the two to differ whenever loads differ.', 'With stages of equal length, the simple average gives the right weight to each load.', 'key'],
      ['The commercial figure is higher, as it uses the whole distance', 'Thought that absolute tonne-km leave out part of the distance.', 'Both use all 200 km.'],
      'They are equal, as the two stages have the same length',
      ['They cannot be compared, as they are different units', 'Took the names for different units.', 'Both are tonne-km. Only the way of averaging differs.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'medium',
    text: 'Two depots are served by the same kind of lorry with the same load. Depot F is three times as far from the factory as Depot N. Loading and unloading take the same time at both. Which depot has the lower cost for one tonne-km?',
    hints: ['Over how many tonne-km is the time for loading spread?'],
    working: 'The cost of running one km is the same. The cost of loading and unloading time is the same for a trip, but F spreads it over three times the tonne-km.',
    explanation: 'Depot F. The time spent on loading is spread over more tonne-km.',
    choices: [
      ['Depot N, as a trip to it costs less', 'Compared the cost of a trip.', 'The question asks for the cost of one tonne-km.', 'key'],
      ['Neither, as the lorry and the load are the same', 'Forgot the time spent standing.', 'Loading time costs the same for a short trip and for a long one.'],
      ['Neither, as cost goes up in step with distance', 'Took all cost as cost of distance.', 'Part of the cost goes with loading time, which does not depend on distance.'],
      'Depot F, as loading time is spread over more tonne-km',
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'medium',
    text: 'A hotel lets rooms at ₹ 800 a day in the off-season, half its full rent. Attendants and supplies cost ₹ 200 for each room-day let. With its share of fixed costs, a room-day costs ₹ 1,150 on average. Should the hotel turn off-season guests away?',
    hints: ['Which costs would go if the room stayed empty?'],
    working: 'An off-season guest brings in ₹ 800 and adds ₹ 200 of cost. The other ₹ 600 helps to pay the fixed costs.',
    explanation: 'No. Each off-season room-day adds ₹ 600 towards costs that have to be paid anyway.',
    choices: [
      ['Yes, as each room-day loses ₹ 350', 'Compared the rent with the average cost.', 'Most of the ₹ 1,150 is fixed and stays if the room is empty.', 'key'],
      'No, as each room-day adds ₹ 600 towards fixed costs',
      ['No, as each room-day adds ₹ 800 to profit', 'Forgot the cost of attendants and supplies.', 'Each room-day let costs ₹ 200.'],
      ['Yes, as half rent can never cover the cost', 'Took a low price as a loss without looking at the added cost.', '₹ 800 is well above the ₹ 200 that a guest adds to cost.'],
    ],
  },
  {
    conceptId: 'c8',
    difficulty: 'complex',
    text: 'A nursing home pays doctors ₹ 400 for each patient-day. It now offers them a fixed ₹ 45,00,000 a year in place of this. It serves 12,000 patient-days a year. What will the change do at this level of work?',
    hints: ['Compare the two payments first. Then think about what happens to fixed cost.'],
    working: 'Now: 12,000 × ₹ 400 = ₹ 48,00,000. New: ₹ 45,00,000. Profit rises by ₹ 3,00,000. But the pay no longer falls when patients fall.',
    explanation: 'Profit goes up by ₹ 3,00,000, but more of the cost is now fixed, so a fall in patients would hurt more.',
    choices: [
      ['Raise profit by ₹ 3,00,000, and make a fall in patients hurt less', 'Took a fixed cost as a safe cost.', 'If patients fall, the fixed pay still has to be met.', 'key'],
      ['Lower profit by ₹ 45,00,000, as a new fixed cost is added', 'Forgot the fees that are no longer paid.', '₹ 48,00,000 of fees are saved.'],
      ['Leave profit as it is, as doctors are paid in either case', 'Did not compare the amounts.', 'The two payments differ by ₹ 3,00,000.'],
      'Raise profit by ₹ 3,00,000, but make a fall in patients hurt more',
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

// ---------------------------------------------------------------- ladder

const ladder = [
  lessonLevel(T, 1, 'Lesson: a mini-bus, a lodge and a clinic'),
  cardsLevel(T, 2, 'Cards: units and charges'),
  questionLevel(T, 3, 'recognition', 'Know the units and the charges', 10, 0.8, {
    templateIds: ['C21.kind-of-vehicle-cost', 'C21.unit-for-a-service', 'C21.unit-for-other-services', 'C21.true-operating-costing', 'C21.feature-of-a-service', 'C21.tf-operating-costing'],
    handwrittenIds: hwIds(T, 1),
  }),
  questionLevel(T, 4, 'practice', 'First figures', 10, 0.7, { kinds: ['mcq'], difficulty: ['easy'] }),
  questionLevel(T, 5, 'guided', 'Units of service, step by step', 8, 0.7, {
    templateIds: ['C21.absolute-tonne-km', 'C21.commercial-tonne-km', 'C21.passenger-km-of-a-month', 'C21.room-days-of-a-year', 'C21.patient-days-of-a-year'],
  }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Vehicles, fares and freight', 10, 0.7, {
    templateIds: ['C21.cost-of-a-passenger-km', 'C21.cost-of-a-hired-km', 'C21.takings-with-commission', 'C21.freight-with-profit', 'C21.break-even-occupancy'],
    handwrittenIds: hwIds(T, 3),
  }),
  questionLevel(T, 7, 'medium', 'Hotels, hospitals and power', 10, 0.7, {
    templateIds: ['C21.equal-single-room-days', 'C21.true-fares-and-tariffs', 'C21.cost-of-a-ward-patient-day', 'C21.cost-of-a-unit-of-power'],
    handwrittenIds: hwIds(T, 4),
  }),
  questionLevel(T, 8, 'complex', 'Harder questions', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 2, 5) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 150 }),
];

const glossary = [
  { term: 'Operating costing', definition: 'The method that finds the cost of a service. It is also called service costing.' },
  { term: 'Standing charges', definition: 'Costs of a vehicle that stay the same however far it runs.' },
  { term: 'Running charges', definition: 'Costs that go up with each kilometre run, such as fuel.' },
  { term: 'Maintenance charges', definition: 'Costs that keep a vehicle fit for the road, such as repairs and tyres.' },
  { term: 'Tonne-km', definition: 'One tonne of goods carried for one kilometre.' },
  { term: 'Absolute tonne-km', definition: 'Load × distance of each stage of a trip, added up.' },
  { term: 'Commercial tonne-km', definition: 'Total distance × the simple average of the loads of the stages.' },
  { term: 'Passenger-km', definition: 'One passenger carried for one kilometre.' },
  { term: 'Occupancy', definition: 'Seats, rooms or beds in use as a percentage of those on offer.' },
  { term: 'Room-day', definition: 'One hotel room let for one day.' },
  { term: 'Patient-day', definition: 'The care of one patient for one day.' },
  { term: 'Takings', definition: 'All the money received from customers in a period, such as fares or rents.' },
  { term: 'Empty running', definition: 'Kilometres that a vehicle covers without goods or paying passengers.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P08',
    unitId: 'P08-M5',
    unitTitle: 'Methods of costing',
    title: 'Operating costing: transport, hotels and healthcare',
    summary:
      'How services differ from goods; standing, running and maintenance charges; composite units; absolute and commercial tonne-km; passenger-km and seats filled; the cost of a vehicle and of a delivery; fares and freight with commission and profit on takings; hotel rents by season and by kind of room; patient-days, contribution and break-even in a hospital; and other services such as power, canteens and laundries.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
