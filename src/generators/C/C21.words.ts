/**
 * C21 word templates: services and their costs (c1), composite units (c2), fares and tariffs (c6).
 * All from our own banks.
 */
import type { Template } from '../api';
import { classifyTemplate, fact, factTemplate, item, statementsTemplate, tfTemplate, type Fact } from './costing.shared';
import { twoMarks } from './C10.shared';

// ---------------------------------------------------------------- c1

const vehicle = classifyTemplate({
  id: 'C21.kind-of-vehicle-cost',
  conceptId: 'c1',
  difficulty: 'easy',
  cats: {
    standing: { label: 'Standing charge', means: 'A standing charge stays the same in a month, however far the vehicle runs.' },
    running: { label: 'Running charge', means: 'A running charge goes up with every kilometre or trip.' },
    maintenance: { label: 'Maintenance charge', means: 'A maintenance charge keeps the vehicle fit for the road.' },
    outside: { label: 'Not an operating cost', means: 'It is a use of profit or a repayment, not a cost of the service.' },
  },
  ask: 'Where does this belong in the operating cost statement of a transport firm?',
  conventions: ['Costs are grouped into standing, running and maintenance charges. Repairs, tyres and servicing are maintenance.'],
  hints: ['Would the firm pay it if the vehicle stood still for a month?'],
  items: [
    item('Garage rent paid each month.', 'standing', 'maintenance', 'The rent is due whether the vehicle runs or not.'),
    item('Yearly insurance premium of a bus.', 'standing', 'running', 'It does not change with the distance run.'),
    item('Depreciation of a truck, charged as an equal amount for each year.', 'standing', 'running', 'Charged by the year, it takes no notice of distance.'),
    item('Monthly salary of a driver.', 'standing', 'running', 'The driver is paid by the month and not by the kilometre.'),
    item('Diesel used on the trips.', 'running', 'maintenance', 'Every kilometre uses some fuel.'),
    item('Depreciation of a taxi, charged at a rate for each kilometre run.', 'running', 'standing', 'Charged by distance, it goes up with every kilometre.'),
    item('Engine oil and grease, used in step with the distance run.', 'running', 'maintenance', 'Their use goes with the kilometres, like that of fuel.'),
    item('Toll paid on each trip.', 'running', 'standing', 'No trip, no toll.'),
    item('Servicing of the vehicle at the workshop.', 'maintenance', 'running', 'It keeps the vehicle in good order.'),
    item('New tyres in place of worn ones.', 'maintenance', 'running', 'Under the grouping used here, tyres go with repairs.'),
    item('Income tax on the profit of the firm.', 'outside', 'standing', 'It depends on profit and is not a cost of running the vehicles.'),
    item('Repayment of the loan with which a bus was bought.', 'outside', 'standing', 'It pays back money borrowed. The cost of the bus comes in through depreciation.'),
  ],
});

const feature = classifyTemplate({
  id: 'C21.feature-of-a-service',
  conceptId: 'c1',
  difficulty: 'medium',
  cats: {
    intangible: { label: 'It cannot be seen or touched before it is bought', means: 'This is about a buyer who has nothing to look at or handle beforehand.' },
    together: { label: 'It is given and used at the same time', means: 'This is about the giver and the customer being present together.' },
    perishable: { label: 'It cannot be kept in stock', means: 'This is about capacity that is lost if it is not sold today.' },
    varies: { label: 'It differs from one occasion to the next', means: 'This is about quality that changes with the person, the time or the customer.' },
  },
  ask: 'Which feature of a service does this show best?',
  hints: ['Is the point about looking, about being present, about storing, or about quality?'],
  items: [
    item('An empty seat on this morning’s bus cannot be sold in the evening.', 'perishable', 'together', 'The seat-km are gone once the bus has left.'),
    item('A room left empty on Sunday brings in nothing on Monday.', 'perishable', 'varies', 'Yesterday’s room-day cannot be sold later.'),
    item('A clinic cannot store up check-ups in a quiet week for use in a busy one.', 'perishable', 'together', 'Work not done today is lost and cannot be laid aside.'),
    item('A patient has to be there while the doctor carries out the check-up.', 'together', 'perishable', 'The service is made and used in one act.'),
    item('A passenger travels while the driver drives.', 'together', 'intangible', 'The journey is produced and used up in the same hours.'),
    item('Two guests on the same day praise and blame the same hotel, as different staff served them.', 'varies', 'intangible', 'The service depends on who gives it.'),
    item('A haircut from the same shop turns out better on one day than on another.', 'varies', 'together', 'No two occasions are quite alike.'),
    item('A client pays for legal advice without any sample to inspect.', 'intangible', 'varies', 'Advice has no form that can be shown before the sale.'),
    item('A person who buys insurance gets only a promise, with nothing to hold or test.', 'intangible', 'perishable', 'The thing bought has no physical form.'),
  ],
});

const SERVICE_FACTS: Fact[] = [
  fact('Operating costing finds the cost of a service.', 'Operating costing finds the cost of a job made to order.', 'It is used by firms that carry, lodge or treat people, and by service departments.'),
  fact('A power house inside a factory can use operating costing.', 'Operating costing can be used only by firms that sell services to outsiders.', 'A service department supplies a service too, even if only to other departments.'),
  fact('Standing charges for each kilometre fall as a vehicle runs farther.', 'Standing charges for each kilometre stay the same as a vehicle runs farther.', 'The same amount is spread over more kilometres.'),
  fact('Running charges in total rise as a vehicle runs farther.', 'Running charges in total stay the same as a vehicle runs farther.', 'Each kilometre uses more fuel.'),
  fact('Depreciation by distance run is a running charge.', 'Depreciation by distance run is a standing charge.', 'It rises with each kilometre.'),
  fact('Semi-variable cost is split into its fixed and variable parts.', 'Semi-variable cost is left out of the operating cost statement.', 'Each part then goes with the charges that behave like it.'),
  fact('Services usually have no closing stock.', 'Unsold services are carried forward as closing stock.', 'An empty seat or room is lost when the day is over.'),
  fact('Cost of a service unit is total cost ÷ units of service supplied.', 'Cost of a service unit is total cost ÷ units the firm could have supplied.', 'Those who use the service bear the cost of what stood idle.'),
];

const trueService = factTemplate({
  id: 'C21.true-operating-costing', conceptId: 'c1', difficulty: 'easy', about: 'operating costing', facts: SERVICE_FACTS,
  hints: ['Think of a bus: what does the firm spend, and what does it sell?'],
});
const trueFalse = tfTemplate({
  id: 'C21.tf-operating-costing', conceptId: 'c1', difficulty: 'easy', facts: SERVICE_FACTS,
  hints: ['Test the statement with a bus or a hotel.'],
});

// ---------------------------------------------------------------- c2

const unitOfService = classifyTemplate({
  id: 'C21.unit-for-a-service',
  conceptId: 'c2',
  difficulty: 'easy',
  cats: {
    tonne: { label: 'Tonne-km', means: 'A tonne-km is one tonne of goods carried for one kilometre.' },
    passenger: { label: 'Passenger-km', means: 'A passenger-km is one person carried for one kilometre.' },
    room: { label: 'Room-day', means: 'A room-day is one room let for one day.' },
    patient: { label: 'Patient-day', means: 'A patient-day is the care of one patient for one day.' },
  },
  ask: 'Which cost unit suits this best?',
  hints: ['What does the customer pay for, and what else makes the cost grow: distance or time?'],
  items: [
    item('A firm carries cement from a factory to dealers.', 'tonne', 'passenger', 'Both the weight and the distance make the cost grow.'),
    item('A railway moves coal from the mines to power plants.', 'tonne', 'passenger', 'Its service is moving weight over a distance.'),
    item('A lorry owner takes sand to building sites at various distances.', 'tonne', 'room', 'Sand is measured by weight, and distance matters as well.'),
    item('A city bus service carries people on many routes.', 'passenger', 'tonne', 'People are carried, over different distances.'),
    item('An airline flies travellers between cities.', 'passenger', 'tonne', 'The service is measured by travellers and distance.'),
    item('A metro railway wants to compare the cost of its short and long lines.', 'passenger', 'tonne', 'The number of riders alone would hide the distance.'),
    item('A lodge lets single rooms to travellers by the day.', 'room', 'patient', 'It sells the use of a room for a day.'),
    item('A resort at a hill station fixes a tariff for the season.', 'room', 'passenger', 'Its guests pay for rooms by the day.'),
    item('A nursing home looks after people who stay for some days after surgery.', 'patient', 'room', 'Care depends on how many people stay and for how long.'),
    item('The intensive care unit of a hospital measures its work.', 'patient', 'room', 'The people treated and the days of care both count.'),
  ],
});

const otherUnit = classifyTemplate({
  id: 'C21.unit-for-other-services',
  conceptId: 'c2',
  difficulty: 'medium',
  cats: {
    power: { label: 'Kilowatt-hour', means: 'A kilowatt-hour measures electric power by load and time.' },
    meal: { label: 'Meal served', means: 'A meal served measures the work of a kitchen.' },
    student: { label: 'Full-time student for a year', means: 'A full-time student measures teaching; two half-time students count as one.' },
    wash: { label: '100 articles washed', means: 'Articles washed measure the work of a laundry.' },
  },
  ask: 'Which cost unit suits this best?',
  hints: ['What does this department or firm turn out?'],
  items: [
    item('The generator room of a textile mill supplies all its sheds.', 'power', 'meal', 'Its output is electric energy.'),
    item('A solar plant on a factory roof feeds the machines.', 'power', 'wash', 'What it gives is measured by load and hours.'),
    item('The canteen of a factory feeds workers on two shifts.', 'meal', 'student', 'Its work is counted in meals.'),
    item('A caterer supplies lunches to offices.', 'meal', 'wash', 'Each lunch supplied is a unit of its service.'),
    item('A college runs some courses by day and others for half the hours.', 'student', 'meal', 'Part-time students are turned into full-time ones and then counted.'),
    item('A school wants to compare its yearly cost with that of another school.', 'student', 'meal', 'The number taught for a year is the fair measure.'),
    item('The department of a hospital that cleans bed sheets and uniforms.', 'wash', 'meal', 'Its work is the number of pieces cleaned.'),
    item('A hotel sends towels and linen to its own wash house.', 'wash', 'student', 'The pieces washed measure this service.'),
  ],
});

const UNIT_FACTS: Fact[] = [
  fact('A composite unit joins two measures, such as weight and distance.', 'A composite unit joins material cost and labour cost.', 'It is a measure of service, not a sum of costs.'),
  fact('Absolute tonne-km weigh each stage by its own load.', 'Absolute tonne-km use the average load for the whole trip.', 'The average load is used for commercial tonne-km.'),
  fact('Commercial tonne-km use total distance × average load.', 'Commercial tonne-km add up the load × distance of each stage.', 'Load × distance added up stage by stage gives absolute tonne-km instead.'),
  fact('Absolute and commercial tonne-km agree if the load never changes.', 'Absolute and commercial tonne-km can never agree.', 'With one load on all stages, its average is that load.'),
  fact('An empty return trip adds cost but no tonne-km.', 'An empty return trip adds tonne-km but no cost.', 'Fuel and time are used, though no goods are carried.'),
  fact('A round trip covers the route twice.', 'A round trip covers the route once.', 'The vehicle goes and comes back.'),
  fact('Passenger-km are based on seats filled.', 'Passenger-km are based on all the seats, filled or empty.', 'Only the filled seats are service sold.'),
  fact('Occupied room-days are used to find the cost of a room-day sold.', 'All room-days, let or not, are used to find the cost of a room-day sold.', 'The rooms that are let must bear the whole cost.'),
];

const threeUnits = statementsTemplate({
  id: 'C21.three-statements-units', conceptId: 'c2', difficulty: 'complex', about: 'units of service', facts: UNIT_FACTS,
  hints: ['Try each statement on a trip with two stages and two loads.'],
});

// ---------------------------------------------------------------- c6

const PRICE_FACTS: Fact[] = [
  fact('A profit of 20% on takings is 25% on cost.', 'A profit of 20% on takings is 20% on cost.', 'If takings are 100, the cost is 80, and 20 on 80 is 25%.'),
  fact('Commission on takings is found after the takings are known.', 'Commission on takings can be found from the cost alone, as a percentage of it.', 'It is a part of the takings, so cost is first divided by what is left of 100%.'),
  fact('With commission of 10% and profit of 15% on takings, other costs are 75% of takings.', 'With commission of 10% and profit of 15% on takings, other costs are 125% of takings.', 'Commission, profit and other costs make up the whole of the takings.'),
  fact('A lower off-season rent raises the full rent needed in the season.', 'A lower off-season rent has no effect on the rent needed in the season.', 'If off-season guests pay less, the others must bring in more.'),
  fact('Higher occupancy lowers the fixed cost of a room-day sold.', 'Higher occupancy raises the fixed cost of a room-day sold.', 'The same fixed cost is spread over more room-days.'),
  fact('Rent of double rooms at twice the single rent makes one double room-day equal two single ones.', 'Rent of double rooms at twice the single rent makes two double room-days equal one single one.', 'A double room-day brings in as much as two single room-days.'),
  fact('More patients raise total food cost in a hospital.', 'More patients leave total food cost in a hospital unchanged.', 'Food varies with patient-days.'),
  fact('More patients, within the beds it has, leave the rent of a hospital unchanged.', 'More patients, within the beds it has, raise the rent of a hospital.', 'The rent is fixed for the building, however many beds are in use.'),
  fact('A fare for each passenger-km makes a longer journey cost more.', 'A fare for each passenger-km makes every journey cost the same.', 'The fare is multiplied by the distance.'),
];

const truePrices = factTemplate({
  id: 'C21.true-fares-and-tariffs', conceptId: 'c6', difficulty: 'medium', about: 'fares, rents and occupancy', facts: PRICE_FACTS,
  hints: ['Try easy figures: takings of ₹ 100, or a hotel with 10 rooms.'],
});

export const wordTemplates: Template[] = [twoMarks(vehicle), twoMarks(feature), twoMarks(trueService), trueFalse, twoMarks(unitOfService), twoMarks(otherUnit), twoMarks(threeUnits), twoMarks(truePrices)];
