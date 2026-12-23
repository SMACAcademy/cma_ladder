/**
 * C02 word templates: cost, actual and notional (c1), cost object (c2), cost centre (c3),
 * responsibility centres (c4), cost unit (c5), cost driver (c6), and allocation and apportionment
 * (c7). Every question comes from a bank of our own statements or scenes.
 */
import type { Template } from '../api';
import {
  classifyTemplate,
  err,
  fact,
  factTemplate,
  item,
  matchTemplate,
  pickTemplate,
  sceneTemplate,
  statementsTemplate,
  tfTemplate,
  type Category,
  type Fact,
  type Scene,
} from './costing.shared';

// ---------------------------------------------------------------- the four terms

type Term = 'object' | 'centre' | 'unit' | 'driver';

const TERMS: Record<Term, Category> = {
  object: { label: 'Cost object', means: 'A cost object is anything whose cost is wanted, such as a product, a customer or a contract.' },
  centre: { label: 'Cost centre', means: 'A cost centre is a part of the business for which costs are collected.' },
  unit: { label: 'Cost unit', means: 'A cost unit is the quantity of product or service by which cost is measured.' },
  driver: { label: 'Cost driver', means: 'A cost driver is the factor that makes the cost of an activity rise or fall.' },
};

export const termTemplate = classifyTemplate({
  id: 'C02.term-from-description',
  conceptId: 'c2',
  difficulty: 'easy',
  cats: TERMS,
  ask: 'Which term fits?',
  hints: ['A place where costs are collected, a quantity that measures output, a cause of cost, or anything whose cost is wanted?'],
  items: [
    item('Anything for which a separate measurement of cost is wanted: a product, a service, a customer or a project.', 'object', 'unit', 'The widest term: whatever we want to know the cost of.'),
    item('A bank wants to know what it costs to serve its student customers as a group. That group is the ...', 'object', 'centre', 'The group is the thing whose cost is wanted; costs are not collected at a place called “students”.'),
    item('A film company finds the full cost of one film, collected from many departments. The film is the ...', 'object', 'centre', 'The film is what is being costed.'),
    item('A part of a factory, such as the paint shop, for which all costs are collected together.', 'centre', 'object', 'Costs are first collected there and then passed on to products.'),
    item('The maintenance section, with its own code number in the accounts, to which its wages and stores are charged.', 'centre', 'driver', 'It is a section for which costs are collected.'),
    item('One large machine for which running costs are collected separately.', 'centre', 'unit', 'A single machine can be a cost centre when costs are collected for it.'),
    item('The quantity of product or service, such as a tonne or a room-day, for which cost is stated.', 'unit', 'object', 'It is a measure of output.'),
    item('A cement works reports its cost as so many rupees for each tonne. The tonne is the ...', 'unit', 'driver', 'The tonne measures the output to which cost is related.'),
    item('The factor that causes the cost of an activity to change.', 'driver', 'unit', 'It explains why the cost rises or falls.'),
    item('Inspection cost rises with every extra hour spent on inspection. Inspection hours are the ...', 'driver', 'unit', 'The hours cause the cost, so they are its driver.'),
    item('The cost of setting up machines depends on how many times they are set up. The number of set-ups is the ...', 'driver', 'centre', 'Each set-up causes more cost.'),
  ],
});

const TERM_FACTS: Fact[] = [
  fact('A product, a customer, a contract or a department can each be a cost object.', 'Only a finished product can be a cost object.', 'Anything whose cost is wanted is a cost object.'),
  fact('A cost unit is a measure of the volume of output.', 'A cost unit is a department in which costs are collected.', 'The department is a cost centre; the unit measures what is produced.'),
  fact('Costs are usually collected for cost centres first and then charged to cost units.', 'Costs are usually charged to cost units first and then collected for cost centres.', 'The shared costs of a department are gathered before they can be divided over its output.'),
  fact('Direct material can be charged straight to a cost unit.', 'Direct material must always pass through a service department first.', 'It can be traced to the unit, so no step in between is needed.'),
  fact('A cost driver explains why a cost changes.', 'A cost driver is the person who approves a cost.', 'It is a factor such as the number of orders or of machine hours.'),
  fact('A composite cost unit joins two measures, as in a tonne-kilometre.', 'A composite cost unit is the total of all the units made in a year.', 'Two measures are needed when cost depends on both, such as weight and distance.'),
  fact('A cost unit should be one that is natural to the trade and easy to understand.', 'Every business should use the kilogram as its cost unit.', 'The unit follows the practice of the industry: a kilowatt-hour for power, a room-day for a hotel.'),
  fact('One business may use several cost centres.', 'A business can have only one cost centre.', 'Each department, section or machine may be a centre, as far as is useful.'),
  fact('The cost unit of a service business is often a composite one.', 'A service business can have no cost unit, because it makes no goods.', 'Passenger-kilometres and patient-days measure services.'),
  fact('The number of purchase orders can drive the cost of the purchasing section.', 'The purchasing section costs the same whether it places ten orders or a thousand.', 'Each order brings paperwork and follow-up, so more orders mean more cost.'),
];

export const termFactsTemplate = factTemplate({
  id: 'C02.true-about-terms',
  conceptId: 'c2',
  difficulty: 'medium',
  about: 'cost objects, centres, units and drivers',
  facts: TERM_FACTS,
  hints: ['Centre: where costs are collected. Unit: what output is measured in. Driver: what causes the cost. Object: what is being costed.'],
});

export const termStatementsTemplate = statementsTemplate({
  id: 'C02.statements-terms',
  conceptId: 'c5',
  difficulty: 'complex',
  about: 'cost objects, centres, units and drivers',
  facts: TERM_FACTS,
  hints: ['Judge each statement by itself first.', 'Centre: where. Unit: how much. Driver: why. Object: what.'],
});

// ---------------------------------------------------------------- c1: cost

const COST_FACTS: Fact[] = [
  fact('A cost is measured by the resources given up, in money.', 'A cost is measured by the price at which the product is sold.', 'The selling price also holds the profit, or falls short of the cost.'),
  fact('A notional cost is charged although no cash is paid.', 'A notional cost is a cost paid in advance.', 'A fair rent for the firm’s own building is an example.'),
  fact('A notional rent makes the cost of a firm with its own building comparable with that of a firm that pays rent.', 'A notional rent is charged so that the firm can recover cash paid to a landlord.', 'No landlord is paid; the charge puts both firms on the same footing.'),
  fact('Depreciation is a cost although no cash is paid when it is charged.', 'Depreciation is not a cost, because no cash is paid when it is charged.', 'It is the part of an asset used up in the period.'),
  fact('Income tax on profit is not a part of the cost of a product.', 'Income tax on profit is a part of the cost of a product.', 'Tax is worked on the profit that is left after all costs.'),
  fact('For a decision, the value of the best alternative given up is a cost.', 'For a decision, the value of the best alternative given up is a gain.', 'This is opportunity cost: using a room yourself means losing the rent it would bring.'),
  fact('Cost is always the cost of something: a product, a service or an activity.', 'Cost has the same meaning whether or not we say what it is the cost of.', 'A figure of cost is useful only when it is tied to a cost object.'),
  fact('Routine cost records are kept at the amounts actually incurred.', 'Routine cost records are kept at the amounts expected ten years later.', 'Actual, historical figures are recorded; other cost ideas are brought in for decisions.'),
];

export const costFactsTemplate = factTemplate({
  id: 'C02.true-about-cost',
  conceptId: 'c1',
  difficulty: 'medium',
  about: 'cost',
  facts: COST_FACTS,
  hints: ['Cost is about resources given up, whether or not cash is paid.'],
});

// ---------------------------------------------------------------- c3: cost centres

export const centreExampleTemplate = pickTemplate({
  id: 'C02.centre-unit-or-driver',
  conceptId: 'c3',
  difficulty: 'easy',
  cats: TERMS,
  asks: {
    centre: 'Which of these is most likely to be a cost centre?',
    unit: 'Which of these is most likely to be a cost unit?',
    driver: 'Which of these is most likely to be a cost driver?',
  },
  hints: ['A place, person or machine; a quantity of output; or a count of what causes cost?'],
  items: [
    item('The welding shop', 'centre', 'unit', 'It is a department for which costs are collected.'),
    item('The boiler house', 'centre', 'driver', 'It is a location for which costs are collected.'),
    item('The stores department', 'centre', 'driver', 'It is a department for which costs are collected.'),
    item('The operation theatre of a hospital', 'centre', 'unit', 'It is a location for which costs are collected.'),
    item('A tonne of cement', 'unit', 'centre', 'It is a quantity of output for which cost is stated.'),
    item('A room-day in a hotel', 'unit', 'driver', 'It measures the service sold.'),
    item('A passenger-kilometre', 'unit', 'driver', 'It measures the service of a bus or train.'),
    item('A thousand bricks', 'unit', 'centre', 'It is a quantity of output for which cost is stated.'),
    item('The number of machine set-ups', 'driver', 'centre', 'Each set-up causes cost.'),
    item('The number of purchase orders placed', 'driver', 'unit', 'Each order causes cost.'),
    item('The number of deliveries made', 'driver', 'unit', 'Each delivery causes cost.'),
    item('The number of design changes', 'driver', 'centre', 'Each change causes cost.'),
  ],
});

type Kind = 'operating' | 'support';

export const centreKindTemplate = pickTemplate<Kind>({
  id: 'C02.operating-or-support-centre',
  conceptId: 'c3',
  difficulty: 'medium',
  cats: {
    operating: { label: 'Operating cost centre', means: 'An operating centre works directly on the product or gives the main service.' },
    support: { label: 'Support-service cost centre', means: 'A support-service centre serves the other centres.' },
  },
  asks: {
    operating: 'Which of these is an operating (production) cost centre?',
    support: 'Which of these is a support-service cost centre?',
  },
  hints: ['Does it work on the product or give the main service, or does it serve the other departments?'],
  items: [
    item('The machine shop of a pump maker', 'operating', 'support', 'The product is worked on there.'),
    item('The assembly line of a cycle factory', 'operating', 'support', 'The product is put together there.'),
    item('The weaving shed of a textile mill', 'operating', 'support', 'The cloth is made there.'),
    item('The baking section of a bread factory', 'operating', 'support', 'The product is made there.'),
    item('The operation theatre of a hospital', 'operating', 'support', 'The hospital’s main service, treatment, is given there.'),
    item('The call floor of a customer-service company', 'operating', 'support', 'Answering calls is the main service it sells.'),
    item('The maintenance section of a cycle factory', 'support', 'operating', 'It keeps the machines of the other departments running.'),
    item('The stores department of a textile mill', 'support', 'operating', 'It holds and issues material for the departments that make the cloth.'),
    item('The power house of a paper mill', 'support', 'operating', 'It supplies power to the other departments.'),
    item('The staff canteen of a pump maker', 'support', 'operating', 'It serves the workers of all departments.'),
    item('The laundry of a hospital', 'support', 'operating', 'It serves the wards and the operation theatre.'),
    item('The help desk for the computers of a bank', 'support', 'operating', 'It serves the bank’s own departments.'),
  ],
});

const CENTRE_FACTS: Fact[] = [
  fact('A cost centre may be a location, a person or group of persons, or a machine.', 'A cost centre must be a separate building.', 'Any part of the business may be chosen, so long as costs are collected for it.'),
  fact('When costs are collected for one person or for a team, the centre is a personal one.', 'When the owner’s private expenses are collected, the centre is a personal one.', 'A sales representative or a team of fitters may be a personal cost centre.'),
  fact('A machine or a department is an impersonal cost centre.', 'A machine or a department is a personal cost centre.', 'A centre that is not a person or a group of persons is impersonal.'),
  fact('The cost of a support-service centre is later shared among the centres it serves.', 'The cost of a support-service centre is left out of the cost of the product.', 'Without the power house or the stores, nothing could be made, so their cost reaches the product through the other centres.'),
  fact('Splitting costs by centre shows which department spends more than it should.', 'Splitting costs by centre hides which department spends more than it should.', 'Each head of department can be shown the costs of that department.'),
  fact('Costs are collected for a centre before a cost per unit is worked out.', 'A cost per unit is worked out before any cost is collected for a centre.', 'The cost of the centre is divided by the output that passes through it.'),
  fact('An operating centre works on the product or gives the main service.', 'An operating centre only serves the other centres.', 'A centre that serves the others is a support-service centre.'),
  fact('The number of cost centres depends on the control a business wants and the work it causes.', 'The law fixes the number of cost centres in every factory.', 'More centres give more detail but also more record-keeping.'),
  fact('The head of a cost centre is normally answerable for the costs under that person’s control.', 'The head of a cost centre is answerable for the selling price of the product.', 'Prices belong to those in charge of revenue.'),
];

export const centreStatementsTemplate = statementsTemplate({
  id: 'C02.statements-cost-centres',
  conceptId: 'c3',
  difficulty: 'complex',
  about: 'cost centres',
  facts: CENTRE_FACTS,
  hints: ['Think of the machine shop and the stores of one factory.', 'Judge each statement by itself first.'],
});

// ---------------------------------------------------------------- c4: responsibility centres

type Resp = 'cost' | 'revenue' | 'profit' | 'investment';

const RESP: Record<Resp, Category> = {
  cost: { label: 'Cost centre', means: 'The manager of a cost centre answers for costs only.' },
  revenue: { label: 'Revenue centre', means: 'The manager of a revenue centre answers mainly for sales, not for the cost of the product.' },
  profit: { label: 'Profit centre', means: 'The manager of a profit centre answers for both costs and revenue.' },
  investment: { label: 'Investment centre', means: 'The manager of an investment centre answers for profit and for the capital used to earn it.' },
};

export const responsibilityTemplate = classifyTemplate({
  id: 'C02.responsibility-centre',
  conceptId: 'c4',
  difficulty: 'easy',
  cats: RESP,
  ask: 'What kind of responsibility centre is this?',
  hints: ['List what the manager answers for: costs, sales, both, or both and the capital used.'],
  items: [
    item('The head of the maintenance section is judged by whether the section keeps within its cost budget. It sells nothing.', 'cost', 'profit', 'Only costs are under the manager’s charge.'),
    item('The paint shop earns no revenue of its own; its supervisor answers for wages, paint and power used there.', 'cost', 'profit', 'The supervisor answers for costs alone.'),
    item('The dispatch section of a mail-order firm is judged by its cost for each parcel. It has no say in prices.', 'cost', 'revenue', 'Its performance is measured by cost only.'),
    item('A regional sales office takes orders at prices fixed by the head office and is judged by the value of its sales.', 'revenue', 'profit', 'The office answers for sales, not for product cost.'),
    item('The booking office of a theatre is judged by the tickets it sells. It does not control the cost of the shows.', 'revenue', 'profit', 'Only revenue is in its charge.'),
    item('The manager of one branch shop buys its goods, sets its prices, pays its staff and is judged by the profit of the shop. New equipment is decided by the head office.', 'profit', 'investment', 'Costs and revenue are both in the manager’s hands, but not capital spending.'),
    item('The head of a hotel’s restaurant answers for its takings and for its costs. The hotel’s owners decide on any capital spending.', 'profit', 'investment', 'Revenue and cost, but not capital, are under the manager’s charge.'),
    item('A division head controls costs and prices and also decides which machines to buy. The division is judged by its profit in relation to its capital.', 'investment', 'profit', 'The manager answers for profit and for the capital used.'),
    item('The head of a subsidiary decides on new plants and is judged by the return the subsidiary earns on the money invested in it.', 'investment', 'profit', 'The yardstick is the return on capital.'),
  ],
});

const RESP_FACTS: Fact[] = [
  fact('The manager of a profit centre answers for both revenue and cost.', 'The manager of a profit centre answers for revenue only.', 'Profit is revenue less cost, so both count.'),
  fact('An investment centre is judged by its profit in relation to the capital it uses.', 'An investment centre is judged by its costs alone.', 'A large profit may still be poor if it needed a very large capital.'),
  fact('A cost centre is judged by how well it keeps its costs within the budget.', 'A cost centre is judged by the profit it makes on its sales.', 'It has no sales of its own.'),
  fact('A revenue centre is judged mainly by its sales.', 'A revenue centre is judged mainly by the cost of making the product.', 'The cost of production belongs to the factory.'),
  fact('A manager should be judged on matters that the manager can influence.', 'A manager should be judged on every cost of the business, whoever controls it.', 'Holding people answerable for what they cannot influence serves no purpose.'),
  fact('An investment centre has wider responsibility than a profit centre.', 'A profit centre has wider responsibility than an investment centre.', 'It adds responsibility for capital spending.'),
  fact('A production department that sells nothing is usually a cost centre.', 'A production department that sells nothing is usually a profit centre.', 'With no revenue there is no profit to measure.'),
  fact('A branch that fixes its own prices and controls its own costs can be a profit centre.', 'A branch can never be a profit centre, because it is only a part of the business.', 'A part of the business can be a profit centre if its revenue and its costs can be measured.'),
];

export const responsibilityFactsTemplate = factTemplate({
  id: 'C02.true-about-responsibility-centres',
  conceptId: 'c4',
  difficulty: 'medium',
  about: 'responsibility centres',
  facts: RESP_FACTS,
  hints: ['Go up step by step: costs, sales, profit, profit in relation to capital.'],
});

// ---------------------------------------------------------------- c5: cost units

interface Trade {
  business: string;
  unit: string;
  /** The tempting wrong unit, then others. All are clearly unsuitable for this business. */
  wrong: [string, string, string, string];
}

const TRADES: Trade[] = [
  { business: 'an electricity company', unit: 'Kilowatt-hour', wrong: ['Tonne', 'Passenger-kilometre', 'Chargeable hour', 'Metre'] },
  { business: 'a cement factory', unit: 'Tonne', wrong: ['Tonne-kilometre', 'Kilowatt-hour', 'Metre', 'Room-day'] },
  { business: 'a goods transport company', unit: 'Tonne-kilometre', wrong: ['Passenger-kilometre', 'Kilowatt-hour', 'Chargeable hour', 'Metre'] },
  { business: 'a city bus service', unit: 'Passenger-kilometre', wrong: ['Tonne-kilometre', 'Room-day', 'Kilowatt-hour', 'Tonne'] },
  { business: 'a hospital ward', unit: 'Patient-day', wrong: ['Passenger-kilometre', 'Kilowatt-hour', 'Tonne', 'Metre'] },
  { business: 'a hotel letting rooms', unit: 'Room-day', wrong: ['Patient-day', 'Passenger-kilometre', 'Tonne', 'Kilowatt-hour'] },
  { business: 'a firm of auditors', unit: 'Chargeable hour', wrong: ['Room-day', 'Patient-day', 'Tonne', 'Metre'] },
  { business: 'a car maker', unit: 'One vehicle', wrong: ['Passenger-kilometre', 'Tonne-kilometre', 'Kilowatt-hour', 'Room-day'] },
  { business: 'a cloth mill', unit: 'Metre', wrong: ['Tonne-kilometre', 'Kilowatt-hour', 'Room-day', 'Chargeable hour'] },
  { business: 'a brick kiln', unit: 'Thousand bricks', wrong: ['Metre', 'Kilowatt-hour', 'Tonne-kilometre', 'Room-day'] },
  { business: 'an office canteen', unit: 'One meal', wrong: ['Room-day', 'Tonne', 'Kilowatt-hour', 'Chargeable hour'] },
  { business: 'a town water works', unit: 'Kilolitre', wrong: ['Kilowatt-hour', 'Metre', 'Tonne-kilometre', 'Patient-day'] },
];

const UNIT_USE: Record<string, string> = {
  'Kilowatt-hour': 'A kilowatt-hour measures electricity.',
  Tonne: 'A tonne measures goods made or sold by weight.',
  'Tonne-kilometre': 'A tonne-kilometre measures the carriage of goods: weight and distance.',
  'Passenger-kilometre': 'A passenger-kilometre measures the carriage of people.',
  'Patient-day': 'A patient-day measures the care of one patient for one day.',
  'Room-day': 'A room-day measures one hotel room let for one day.',
  'Chargeable hour': 'A chargeable hour measures professional work billed by time.',
  Metre: 'A metre measures goods made in lengths, such as cloth.',
  'One vehicle': 'Each vehicle is a complete product of its own, so the cost is found for one vehicle.',
  'Thousand bricks': 'One brick costs very little, so bricks are counted and costed by the thousand.',
  'One meal': 'A canteen sells meals, so the cost is found for one meal.',
  Kilolitre: 'A kilolitre, 1,000 litres, measures water supplied.',
};

export const unitForBusinessTemplate = sceneTemplate({
  id: 'C02.unit-for-business',
  conceptId: 'c5',
  difficulty: 'easy',
  hints: ['What does the business sell, and how is it measured?'],
  scenes: TRADES.map(
    (t): Scene => ({
      stem: `Which cost unit is the most suitable for ${t.business}?`,
      correct: t.unit,
      wrong: t.wrong.map((w, i) => err(w, 'Chose the unit of another trade.', UNIT_USE[w] as string, i === 0 ? true : undefined)),
      why: UNIT_USE[t.unit] as string,
    }),
  ),
});

export const matchUnitTemplate = matchTemplate({
  id: 'C02.match-business-and-unit',
  conceptId: 'c5',
  difficulty: 'complex',
  intro: 'Match each business with the cost unit that suits it best.',
  heads: ['Business', 'Cost unit'],
  hints: ['Start with the business whose unit you are sure of; it removes some options.'],
  pairs: [
    ['Electricity company', 'Kilowatt-hour'],
    ['Goods transport', 'Tonne-kilometre'],
    ['City bus service', 'Passenger-kilometre'],
    ['Hospital ward', 'Patient-day'],
    ['Hotel', 'Room-day'],
    ['Firm of auditors', 'Chargeable hour'],
    ['Cloth mill', 'Metre'],
    ['Cement factory', 'Tonne'],
    ['Brick kiln', 'Thousand bricks'],
    ['Water works', 'Kilolitre'],
  ],
});

const UNIT_FACTS: Fact[] = [
  fact('A tonne-kilometre is one tonne of goods carried for one kilometre.', 'A tonne-kilometre is one tonne of goods, whatever the distance.', 'It joins two measures, because cost depends on both weight and distance.'),
  fact('A room-day suits a hotel, because it counts both the rooms let and the days.', 'A tonne suits a hotel, because its furniture has weight.', 'The unit must measure what the business sells.'),
  fact('A patient-day is a composite cost unit.', 'A tonne of cement is a composite cost unit.', 'A composite unit joins two measures, such as patients and days; a tonne is a simple unit.'),
  fact('The cost unit may be a group of articles, such as a thousand bricks.', 'The cost unit must always be a single article.', 'One brick costs so little that a thousand is the more useful unit.'),
  fact('Two businesses in the same trade usually choose the same cost unit.', 'Two businesses in the same trade must always choose different cost units.', 'A common unit lets their costs be compared.'),
  fact('An audit firm can measure its work in chargeable hours.', 'An audit firm cannot measure its work, because it makes no goods.', 'Time billed to clients is a good measure of a professional service.'),
  fact('The cost per unit is the total cost divided by the number of cost units.', 'The cost per unit is the number of cost units divided by the total cost.', 'The question is how many rupees each unit takes.'),
  fact('Electricity is measured in kilowatt-hours.', 'Electricity is measured in passenger-kilometres.', 'Passenger-kilometres measure the carriage of people.'),
];

export const unitTfTemplate = tfTemplate({
  id: 'C02.tf-cost-units',
  conceptId: 'c5',
  difficulty: 'easy',
  facts: UNIT_FACTS,
  hints: ['A cost unit must measure what the business makes or sells.'],
});

// ---------------------------------------------------------------- c6: cost drivers

interface Activity {
  activity: string;
  driver: string;
  wrong: [string, string, string, string];
}

const ORDERS = 'Number of purchase orders';
const SETUPS = 'Number of machine set-ups';
const INSPECT = 'Hours spent on inspection';
const DELIVER = 'Number of deliveries';
const STAFF = 'Number of employees';
const INVOICE = 'Number of sales invoices';
const DESIGN = 'Number of design changes';
const MOVES = 'Number of material movements';

const ACTIVITIES: Activity[] = [
  { activity: 'getting machines ready for a new batch', driver: SETUPS, wrong: [INSPECT, ORDERS, INVOICE, DELIVER] },
  { activity: 'checking the quality of finished parts', driver: INSPECT, wrong: [SETUPS, ORDERS, STAFF, INVOICE] },
  { activity: 'ordering material from suppliers', driver: ORDERS, wrong: [INVOICE, SETUPS, INSPECT, STAFF] },
  { activity: 'sending goods to customers', driver: DELIVER, wrong: [ORDERS, SETUPS, INSPECT, DESIGN] },
  { activity: 'running the staff canteen', driver: STAFF, wrong: [DELIVER, SETUPS, INVOICE, INSPECT] },
  { activity: 'billing customers', driver: INVOICE, wrong: [ORDERS, SETUPS, INSPECT, STAFF] },
  { activity: 'altering the drawings of a product', driver: DESIGN, wrong: [INSPECT, DELIVER, INVOICE, ORDERS] },
  { activity: 'shifting material from the stores to the machines', driver: MOVES, wrong: [INSPECT, INVOICE, DESIGN, STAFF] },
];

const DRIVER_USE: Record<string, string> = {
  [ORDERS]: 'Purchase orders drive the cost of buying material.',
  [SETUPS]: 'Set-ups drive the cost of getting machines ready.',
  [INSPECT]: 'Inspection hours drive the cost of checking quality.',
  [DELIVER]: 'Deliveries drive the cost of sending goods out.',
  [STAFF]: 'The number of employees drives the cost of staff services.',
  [INVOICE]: 'Sales invoices drive the cost of billing customers.',
  [DESIGN]: 'Design changes drive the cost of drawing-office work.',
};

export const driverTemplate = sceneTemplate({
  id: 'C02.driver-for-activity',
  conceptId: 'c6',
  difficulty: 'easy',
  hints: ['What would have to happen more often for this cost to rise?'],
  scenes: ACTIVITIES.flatMap((a): Scene[] =>
    [`Which is the most suitable cost driver for the activity of ${a.activity}?`, `A firm wants to share out the cost of ${a.activity} by what causes it. Which measure should it use?`].map((stem) => ({
      stem,
      correct: a.driver,
      wrong: a.wrong.map((w, i) => err(w, 'Chose the driver of another activity.', DRIVER_USE[w] as string, i === 0 ? true : undefined)),
      why: `The cost of ${a.activity} rises with the ${a.driver.charAt(0).toLowerCase()}${a.driver.slice(1)}.`,
    })),
  ),
});

// ---------------------------------------------------------------- c7: allocation and apportionment

type Charge = 'allocate' | 'apportion';

export const allocationTemplate = pickTemplate<Charge>({
  id: 'C02.allocation-or-apportionment',
  conceptId: 'c7',
  difficulty: 'medium',
  cats: {
    allocate: { label: 'Allocation', means: 'Allocation charges a whole item to the one centre that caused it.' },
    apportion: { label: 'Apportionment', means: 'Apportionment divides a shared item between centres on a fair basis.' },
  },
  asks: {
    allocate: 'Which of these is an example of cost allocation?',
    apportion: 'Which of these is an example of cost apportionment?',
  },
  hints: ['Does the whole amount belong to one centre, or is a shared amount being divided?'],
  items: [
    item('Wages of the store-keeper charged to the stores department', 'allocate', 'apportion', 'The whole amount belongs to one department.'),
    item('Paint thinner drawn by the paint shop charged to the paint shop', 'allocate', 'apportion', 'The whole amount belongs to one department.'),
    item('Repair bill of a lathe charged to the lathe shop', 'allocate', 'apportion', 'The whole amount belongs to one department.'),
    item('Power read on the assembly shop’s own meter charged to that shop', 'allocate', 'apportion', 'The meter shows exactly what the shop used, so nothing is shared.'),
    item('Overtime of the maintenance crew charged to the maintenance section', 'allocate', 'apportion', 'The whole amount belongs to one section.'),
    item('Factory rent divided between departments by floor area', 'apportion', 'allocate', 'One rent serves all departments, so it is divided.'),
    item('Works manager’s salary divided by the number of workers in each shop', 'apportion', 'allocate', 'The manager looks after all the shops, so the salary is divided.'),
    item('Canteen cost divided by the number of workers in each department', 'apportion', 'allocate', 'The canteen serves all departments, so its cost is divided.'),
    item('Factory lighting bill divided by the number of lights in each shop', 'apportion', 'allocate', 'One bill covers all the shops, so it is divided.'),
    item('Insurance of the factory building divided by floor area', 'apportion', 'allocate', 'One policy covers all departments, so its cost is divided.'),
  ],
});

const CHARGE_FACTS: Fact[] = [
  fact('Allocation charges a whole item of cost to one centre.', 'Allocation divides one item of cost between several centres.', 'Dividing a shared item is apportionment.'),
  fact('Apportionment needs a fair basis, such as floor area for rent.', 'Apportionment needs no basis, because the amount belongs to one centre.', 'A shared cost has to be divided by something that reflects its use.'),
  fact('Floor area is a suitable basis for sharing factory rent.', 'The number of purchase orders is a suitable basis for sharing factory rent.', 'Rent is paid for space, so space is the fair basis.'),
  fact('The number of workers is a suitable basis for sharing canteen cost.', 'Floor area is a better basis than the number of workers for sharing canteen cost.', 'People use the canteen; an empty hall does not.'),
  fact('A cost can be allocated only when its exact amount for the centre is known.', 'A cost can be allocated even when no one knows which centre caused it.', 'If the centre and the amount are not known exactly, the cost has to be apportioned.'),
  fact('The basis of apportionment should be reviewed from time to time.', 'The basis of apportionment can never be changed once it has been chosen.', 'Departments grow and move, so an old basis may become unfair.'),
  fact('Power can be allocated when each department has its own meter.', 'Power must be shared by floor area even when each department has its own meter.', 'A meter gives the exact use, so no sharing is needed.'),
  fact('An activity cost can be shared by its driver, such as the number of orders.', 'An activity cost must be shared equally, whatever caused it.', 'Those who cause more of the activity should bear more of its cost.'),
];

export const chargeStatementsTemplate = statementsTemplate({
  id: 'C02.statements-allocation',
  conceptId: 'c7',
  difficulty: 'complex',
  about: 'charging costs to cost centres',
  facts: CHARGE_FACTS,
  hints: ['Allocation: a whole item to one centre. Apportionment: a shared item divided.', 'Judge each statement by itself first.'],
});

export const wordTemplates: Template[] = [
  termTemplate,
  termFactsTemplate,
  termStatementsTemplate,
  costFactsTemplate,
  centreExampleTemplate,
  centreKindTemplate,
  centreStatementsTemplate,
  responsibilityTemplate,
  responsibilityFactsTemplate,
  unitForBusinessTemplate,
  matchUnitTemplate,
  unitTfTemplate,
  driverTemplate,
  allocationTemplate,
  chargeStatementsTemplate,
] as Template[];
