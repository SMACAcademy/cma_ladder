/**
 * C11 word templates: direct expenses and how they are measured (c1, c2), collecting, coding and
 * classifying overheads (c3), principles and bases of apportionment (c4), primary distribution (c5)
 * and the methods of secondary distribution (c6, c7). Every question comes from a bank of our own
 * statements or scenes.
 */
import type { Template } from '../api';
import { twoMarks } from './C10.shared';
import { classifyTemplate, fact, factTemplate, item, matchTemplate, statementsTemplate, tfTemplate, type Fact } from './costing.shared';

// ---------------------------------------------------------------- c1: what a direct expense is

const kindOfExpense = classifyTemplate({
  id: 'C11.kind-of-expense',
  conceptId: 'c1',
  difficulty: 'easy',
  cats: {
    direct: { label: 'Direct expense of the job or product', means: 'A direct expense is linked to one product, job or service, and is neither material nor employee cost.' },
    production: { label: 'Production overhead', means: 'A production overhead is an indirect cost of making goods, shared by many products.' },
    admin: { label: 'Administrative overhead', means: 'An administrative overhead is a cost of the general management of the business.' },
    selling: { label: 'Selling or distribution overhead', means: 'These are costs of winning orders and of moving finished goods to customers.' },
  },
  ask: 'Under which head does this cost come?',
  conventions: ['Each amount is large enough to be worth tracing.'],
  hints: ['Can it be linked to one job or product? If not, which activity does it serve?'],
  items: [
    item('Hire of a crane brought in for one bridge contract only.', 'direct', 'production', 'The hire is caused by one contract and can be traced to it.'),
    item('Fee paid to an artist for the design of one customer’s trophy.', 'direct', 'admin', 'The design serves a single job, so its cost goes to that job.'),
    item('Royalty paid to the owner of a patent for every pump produced.', 'direct', 'production', 'It arises with each unit of one product and is traced to it.'),
    item('A mould that can be used only for one customer’s order.', 'direct', 'production', 'It has no use beyond that order, so the order bears it.'),
    item('Software written for a single client project.', 'direct', 'admin', 'The project alone caused the cost.'),
    item('Travel of engineers to the site of one installation job.', 'direct', 'selling', 'The trip was made for one job and is charged to it.'),
    item('Payment to an outside workshop for plating the parts of one product.', 'direct', 'production', 'Job charges for one product are traced to that product.'),
    item('Insurance of the factory building.', 'production', 'admin', 'All products made in the building share it.'),
    item('Lubricating oil for the machines of the factory.', 'production', 'direct', 'It keeps all the machines running and cannot be linked to one product.'),
    item('Salary of the foreman who looks after several jobs.', 'production', 'direct', 'The foreman’s time is shared by many jobs.'),
    item('Fee for the audit of the annual accounts.', 'admin', 'production', 'It is a cost of running the company as a whole.'),
    item('Rent of the head office.', 'admin', 'production', 'The head office serves general management.'),
    item('Cost of a stall at a trade fair showing all the products.', 'selling', 'admin', 'It is spent to win customers for every product.'),
    item('Diesel for the vans that deliver goods to dealers.', 'selling', 'production', 'It arises after the goods are ready for despatch.'),
  ],
});

const DIRECT_FACTS: Fact[] = [
  fact('Direct expenses are part of prime cost.', 'Direct expenses are part of works overheads.', 'Prime cost is direct material, direct employee cost and direct expenses.'),
  fact('A direct expense leaves no physical trace in the product.', 'A direct expense can be seen and weighed in the product.', 'What can be found in the product is material. A design fee or a hire charge pays for a service.'),
  fact('An expense is direct when it can be linked to a cost object.', 'An expense is direct when it is paid in cash at once.', 'The test is whether it can be traced, not how or when it is paid.'),
  fact('An expense too small to be worth tracing may go into overheads.', 'Every traceable expense must be traced, however small it is.', 'Tracing has to be economical. A trifling item costs more to trace than it tells.'),
  fact('The same cost can be direct for a department and indirect for a product.', 'A cost that is direct for a department is also direct for its products.', 'It depends on the cost object. A department’s own rent is not traceable to a unit made there.'),
  fact('Direct expenses are also called chargeable expenses.', 'Direct expenses are also called period expenses.', 'They are charged straight to the job or product that caused them.'),
  fact('Hire of a tool for one job is a direct expense of that job.', 'Hire of a tool for one job is a factory overhead.', 'Only that job needed it.'),
  fact('Wages of workers on one job are employee cost, not direct expenses.', 'Wages of workers on one job are direct expenses.', 'Direct expenses are what remains after material and employee cost.'),
  fact('Royalty for each unit produced is traced to the product that carries it.', 'Royalty for each unit produced is shared by all products of the firm.', 'The payment rises with each unit of one product, so there is nothing to share out.'),
];

const trueDirect = factTemplate({
  id: 'C11.true-direct-expenses', conceptId: 'c1', difficulty: 'easy', about: 'direct expenses', facts: DIRECT_FACTS,
  hints: ['Ask whether the cost can be traced to one product, job or service.'],
});

// ---------------------------------------------------------------- c2: measuring direct expenses

const measure = classifyTemplate({
  id: 'C11.how-cas-10-treats-it',
  conceptId: 'c2',
  difficulty: 'medium',
  cats: {
    add: { label: 'Include it in full', means: 'The full cost belongs to this period when all the benefit is in this period.' },
    spread: { label: 'Spread it over output', means: 'A one-time payment that helps future output is spread over the output expected to benefit.' },
    less: { label: 'Deduct it', means: 'Help received and money recovered bring the direct expense down to its net cost.' },
    out: { label: 'Leave it out', means: 'Abnormal costs, penalties, finance costs and costs only imagined are not direct expenses.' },
  },
  ask: 'How is this dealt with when the direct expenses of the product for the year are measured under CAS 10?',
  conventions: ['Each amount is material and can be measured.'],
  hints: ['Is it a real, normal cost? Does it help only this year’s output?'],
  items: [
    item('A lump sum paid for know-how that will be used for the next 80,000 units.', 'spread', 'add', 'All 80,000 units gain from it, so each bears a share.'),
    item('A one-time licence fee that lets the firm make the product for six years.', 'spread', 'add', 'The benefit runs over the output of six years, not over one year.'),
    item('A die bought for the product, good for about 2,00,000 castings.', 'spread', 'add', 'The cost follows the castings made in each period.'),
    item('A government grant received towards the hire of testing equipment for the product.', 'less', 'out', 'A grant for a direct expense lowers the cost of the product.'),
    item('Money recovered from another firm for sharing the special equipment hired.', 'less', 'out', 'A recovery that relates to a direct expense is taken off it.'),
    item('Trade discount allowed on the bill for hiring the equipment.', 'less', 'out', 'The expense is measured at the price paid after trade discount.'),
    item('Damages paid to a customer for late delivery of the job.', 'out', 'add', 'Penalties and damages are kept out of direct expenses.'),
    item('Interest on a loan taken to pay the design fee.', 'out', 'add', 'Finance costs do not form part of direct expenses.'),
    item('Extra hire paid because a flood stopped the work for a month.', 'out', 'add', 'It is an abnormal cost, which would distort the cost of the product.'),
    item('An assumed rent for the firm’s own equipment used on the job.', 'out', 'add', 'No such cost was incurred: it is imputed.'),
    item('Job charges paid to an outside shop for this year’s output.', 'add', 'spread', 'The benefit is all in this year’s output.'),
    item('Hire of a mixer used on this product throughout the year.', 'add', 'spread', 'The hire belongs to the year in which the mixer was used.'),
    item('Royalty at a fixed sum for each unit made this year.', 'add', 'spread', 'It relates only to the units made this year.'),
  ],
});

const MEASURE_FACTS: Fact[] = [
  fact('Finance costs are kept out of direct expenses.', 'Finance costs of a job are added to its direct expenses.', 'How a job is financed does not change what it costs to do it.'),
  fact('A lump-sum know-how fee is spread over the output it will help.', 'A lump-sum know-how fee is charged in full in the year of payment.', 'Later units gain from it too, so they bear a share.'),
  fact('A subsidy for a direct expense is deducted from that expense.', 'A subsidy for a direct expense is shown as other income only.', 'The product should bear only the net cost.'),
  fact('Penalties paid to an authority are not direct expenses.', 'Penalties paid to an authority are direct expenses of the job.', 'A penalty comes from a breach, not from making the product.'),
  fact('Input tax for which credit is available is left out of the expense.', 'Input tax is always added to the expense, credit or no credit.', 'A tax that comes back as credit is not a cost.'),
  fact('An abnormal part that can be measured is taken out.', 'An abnormal part is left in, as it was really spent.', 'Cost should show normal conditions, or one bad month would mislead.'),
  fact('Imputed costs are not included in direct expenses.', 'Imputed costs are included in direct expenses.', 'The standard measures costs that were incurred, not costs assumed for comparison.'),
  fact('With standard costs, normal variances are part of the direct expense.', 'With standard costs, all variances are left out of the direct expense.', 'Only variances with abnormal causes are left out.'),
  fact('Large direct expenses are shown as a separate cost head.', 'Large direct expenses are shown merged with overheads.', 'The reader of a cost statement can then see each head, such as royalties or job charges.'),
];

const threeDirect = statementsTemplate({
  id: 'C11.three-statements-measuring', conceptId: 'c2', difficulty: 'complex', about: 'measuring direct expenses under CAS 10', facts: MEASURE_FACTS,
  hints: ['Only real, normal and traceable costs stay in, after any help received.'],
});

// ---------------------------------------------------------------- c3: collecting, coding and classifying

const sourceDocument = classifyTemplate({
  id: 'C11.source-document',
  conceptId: 'c3',
  difficulty: 'easy',
  cats: {
    stores: { label: 'Stores requisition', means: 'A stores requisition shows material drawn from the store.' },
    time: { label: 'Time card', means: 'A time card or job card shows how workers spent their hours.' },
    invoice: { label: 'Supplier’s invoice', means: 'An invoice shows services and goods bought from outside.' },
    journal: { label: 'Journal voucher', means: 'A journal voucher records costs for which no cash is paid now, such as depreciation.' },
  },
  ask: 'From which document is this overhead collected?',
  hints: ['Was something drawn from the store, was time spent, was a bill received, or was it only a book entry?'],
  items: [
    item('Cotton waste issued to clean the machines.', 'stores', 'invoice', 'It is indirect material drawn from the store.'),
    item('Grease drawn for the maintenance workshop.', 'stores', 'invoice', 'The requisition carries the overhead code and the department.'),
    item('Nails and glue issued to the carpentry shop for general use.', 'stores', 'time', 'Small indirect items leave the store on a requisition.'),
    item('Hours for which machine operators waited for repairs.', 'time', 'journal', 'Idle hours are booked on the workers’ cards.'),
    item('Hours spent by a production worker on sweeping the shop floor.', 'time', 'stores', 'The card shows the hours that were not spent on jobs.'),
    item('Time of a fitter on routine servicing of machines.', 'time', 'invoice', 'The hours are booked against a code for servicing.'),
    item('Electricity supplied to the factory for the month.', 'invoice', 'journal', 'The supplier’s bill gives the amount.'),
    item('Repairs to the roof done by an outside contractor.', 'invoice', 'time', 'The contractor sends a bill.'),
    item('Depreciation of factory machines.', 'journal', 'invoice', 'No outsider sends a bill, so a voucher records it.'),
    item('A notional rent for the firm’s own factory, charged in its cost books.', 'journal', 'invoice', 'Nothing is paid; it is only an entry.'),
    item('This month’s part of insurance paid earlier for the whole year.', 'journal', 'invoice', 'The share of a prepaid cost is brought in by a voucher.'),
  ],
});

const COLLECT_FACTS: Fact[] = [
  fact('Each class of overhead is given a code or standing order number.', 'Each customer’s order is given its own overhead code number.', 'Like items are then booked together from every document.'),
  fact('A cost pool should hold costs that behave in a similar way.', 'A cost pool should hold costs that were paid on the same day.', 'One basis can then be fair for the whole pool.'),
  fact('Depreciation on factory machines is a factory overhead.', 'Depreciation on factory machines is an office overhead.', 'It follows the function the asset serves.'),
  fact('Classification by function shows which activity caused the cost.', 'Classification by element shows which activity caused the cost.', 'By element means indirect material, indirect labour and indirect expenses.'),
  fact('Whether an overhead is controllable depends on whose level is asked about.', 'Whether an overhead is controllable is fixed by its nature alone.', 'A foreman cannot control the factory rent; a director may.'),
  fact('Development cost comes after research and ends when production starts.', 'Development cost comes before research and ends when research starts.', 'Research finds the idea; development turns it into a product.'),
  fact('Research not aimed at any product cannot be charged to a product at once.', 'Research not aimed at any product is a direct expense of the next one.', 'No product has yet had a benefit from it.'),
  fact('Indirect material is drawn on a requisition that shows the department.', 'Indirect material is charged to departments only at the year end.', 'The document itself brings the cost to the right department.'),
  fact('Codes make it quick to group, compare and control overheads.', 'Codes are needed only for direct material and wages.', 'Overheads have many small items, so grouping them helps most.'),
];

const trueCollecting = factTemplate({
  id: 'C11.true-collecting-overheads', conceptId: 'c3', difficulty: 'medium', about: 'collecting and classifying overheads', facts: COLLECT_FACTS,
  hints: ['Think of the way from the document to the code, and from the code to the group.'],
});

// ---------------------------------------------------------------- c4: principles and bases

const basisFor = classifyTemplate({
  id: 'C11.basis-for-an-expense',
  conceptId: 'c4',
  difficulty: 'easy',
  cats: {
    area: { label: 'Floor area', means: 'Floor area suits costs that come with the space used.' },
    people: { label: 'Number of employees', means: 'The number of employees suits costs spent on people.' },
    value: { label: 'Value of machines', means: 'The value of machines suits costs that rise with what the machines are worth.' },
    power: { label: 'Horse power × hours run', means: 'Horse power times hours suits costs of driving the machines.' },
  },
  ask: 'Which basis is the fairest for sharing this cost among the departments?',
  conventions: ['There are no separate meters or records that show the exact cost of each department.'],
  hints: ['What makes this cost larger: space, people, costly machines or running them?'],
  items: [
    item('Rent and local taxes of the factory.', 'area', 'people', 'A department that takes more space causes more rent.'),
    item('Cooling and heating of the whole building.', 'area', 'people', 'The larger the space, the more it takes to cool or heat it.'),
    item('Upkeep and painting of the factory building.', 'area', 'value', 'It follows the space that each department takes.'),
    item('Canteen loss borne by the firm.', 'people', 'area', 'Each worker may use the canteen.'),
    item('Cost of the time office that keeps attendance.', 'people', 'area', 'More workers mean more records.'),
    item('Welfare and first-aid costs.', 'people', 'area', 'They are spent on people.'),
    item('Salary of supervisors who watch over workers in all the departments.', 'people', 'value', 'The larger the team, the more watching it needs.'),
    item('Depreciation of machinery, at one rate for all.', 'value', 'power', 'At one rate, dearer machines carry more depreciation.'),
    item('Insurance of plant and machinery.', 'value', 'area', 'The premium depends on the value insured.'),
    item('Electric power for driving the machines.', 'power', 'value', 'Both the size of the motors and the hours they run decide the use of power.'),
    item('Steam that drives the machines of three shops.', 'power', 'area', 'It follows the power each shop draws and for how long.'),
  ],
});

const PRINCIPLE_FACTS: Fact[] = [
  fact('A cost caused by one department alone is allocated to it whole.', 'A cost caused by one department alone is shared by all departments.', 'Sharing is needed only where several departments caused the cost.'),
  fact('CAS 3 shares overheads by cause and effect, or by benefits received.', 'CAS 3 shares overheads by the ability of each department to pay.', 'These two principles tie the charge to what the department did or gained.'),
  fact('A stand-by facility is shared on the benefits expected from it.', 'A stand-by facility is shared on the hours it was really used.', 'It is kept ready for all, even in a month in which nobody uses it.'),
  fact('Meter readings are a better basis for lighting than light points.', 'Light points are a better basis for lighting than meter readings.', 'A meter measures the use itself; the number of points only suggests it.'),
  fact('Apportionment always holds some element of judgement.', 'Apportionment gives a figure as exact as an invoice.', 'Different fair bases give different answers, so the figures need care in decisions.'),
  fact('The basis chosen should be simple enough to use every month.', 'The basis chosen should change with the profit of the month.', 'A basis must be fair, but its cost must stay below its use.'),
  fact('A production department works on the product itself.', 'A production department works only for other departments.', 'Departments that work for others, such as stores or repairs, are service departments.'),
  fact('A basis is kept unchanged unless there is good reason to change it.', 'A basis is changed often, so that every department gets a turn.', 'Costs of different periods can be compared only when the basis is steady.'),
];

const truePrinciples = factTemplate({
  id: 'C11.true-principles-of-sharing', conceptId: 'c4', difficulty: 'medium', about: 'charging overheads to departments', facts: PRINCIPLE_FACTS,
  hints: ['A fair charge follows what caused the cost, or who gained from it.'],
});

const ideaOfShare = classifyTemplate({
  id: 'C11.idea-behind-the-share',
  conceptId: 'c4',
  difficulty: 'medium',
  cats: {
    services: { label: 'Services received', means: 'Here each department is charged according to the service it gets.' },
    ability: { label: 'Ability to pay', means: 'Here the departments that earn the most bear the largest shares.' },
    survey: { label: 'Survey or analysis', means: 'Here a study over a period fixes the shares, because no ready basis fits.' },
    efficiency: { label: 'Efficiency', means: 'Here the shares rest on production targets, and beating the target lowers the cost of a unit.' },
  },
  ask: 'On which idea are the overheads shared?',
  hints: ['What was looked at before the shares were fixed: service taken, income, a study, or targets?'],
  items: [
    item('Repairs cost is charged on the hours that the repair crew spent in each department.', 'services', 'efficiency', 'More hours of repair mean more service received.'),
    item('Stores cost is charged on the number of requisitions each department raised.', 'services', 'survey', 'Each requisition is a service given by the store.'),
    item('The department with the most profitable product bears the largest part of canteen cost.', 'ability', 'services', 'The share follows income, not the use of the canteen.'),
    item('Service costs are shared in the ratio of the income that each department’s products bring in.', 'ability', 'services', 'The higher the income, the higher the charge.'),
    item('Letters were counted for a year, and postage has been shared in that proportion ever since.', 'survey', 'services', 'A past study, not a monthly record of use, fixed the shares.'),
    item('A two-month study of telephone calls was used to fix the share of each department in the bill.', 'survey', 'services', 'The shares come from the study, since no regular record is kept.'),
    item('Each department takes overheads on its target output. One that makes more has a lower cost per unit.', 'efficiency', 'ability', 'The charge is tied to a target, so good work lowers the unit cost.'),
    item('Overheads are fixed on production targets, so that a shop that falls short shows a higher unit cost.', 'efficiency', 'ability', 'The unit cost reveals how each shop did against its target.'),
  ],
});

// ---------------------------------------------------------------- c5 to c7: distribution

const DISTRIBUTION_FACTS: Fact[] = [
  fact('Primary distribution charges overheads to every department.', 'Primary distribution charges overheads to production departments only.', 'Service departments get their share first and pass it on in the second stage.'),
  fact('After secondary distribution, service departments have no balance left.', 'After secondary distribution, service departments keep half of their cost.', 'Products pass only through production departments, which must recover the whole.'),
  fact('Secondary distribution leaves the total overhead unchanged.', 'Secondary distribution increases the total overhead.', 'It only moves costs from one department to another.'),
  fact('Direct wages of a service department are part of its overhead.', 'Direct wages of a service department are left out of its overhead.', 'It makes no product, so all its costs are indirect for the products.'),
  fact('An allocated item goes to its department without any basis.', 'An allocated item is split on the basis of floor area.', 'It belongs to that department alone, so there is nothing to split.'),
  fact('Different items of overhead may be shared on different bases.', 'One basis must be used for all items of overhead.', 'Rent follows space, power follows running time, and so on.'),
  fact('Material used by the repairs shop itself is an overhead of that shop.', 'Material used by the repairs shop itself is part of prime cost.', 'The shop serves others and has no product to charge.'),
  fact('The primary totals of all departments add up to the total overhead.', 'The primary totals of all departments add up to more than the total overhead.', 'Every rupee is given to one department only.'),
];
const METHOD_FACTS: Fact[] = [
  fact('The direct method ignores services between service departments.', 'The direct method shares out services between service departments.', 'It takes each service cost straight to the production departments.'),
  fact('The step method begins with the department that serves the most others.', 'The step method begins with the department that serves the fewest others.', 'More of the service between departments is then captured.'),
  fact('In the step method a closed department receives no further cost.', 'In the step method a closed department is opened again for later costs.', 'That is why the step method cannot deal with service in both directions.'),
  fact('Repeated distribution goes on until the balances are too small to matter.', 'Repeated distribution stops after each department is closed once.', 'Each round sends back a smaller amount than the one before.'),
  fact('Simultaneous equations and repeated distribution give the same result.', 'Simultaneous equations always give more than repeated distribution.', 'Both follow the same percentages; only rounding can make them differ.'),
  fact('The simultaneous method first finds the full cost of each service department.', 'The simultaneous method first finds the profit of each service department.', 'The full cost is its own cost with its share of the other department.'),
  fact('Reciprocal methods suit departments that serve each other.', 'Reciprocal methods suit departments that serve only production.', 'Where no service passes between them, the direct method gives the same result.'),
  fact('With equations, percentages are applied to the full cost of a department.', 'With equations, percentages are applied to the primary cost of a department.', 'The full cost includes what came from the other service department.'),
  fact('Trial and error finds the full service costs by repeated estimates.', 'Trial and error shares service costs without any percentages.', 'The two costs are worked again and again until they stop changing.'),
];

const whichMethod = classifyTemplate({
  id: 'C11.method-of-secondary-distribution',
  conceptId: 'c6',
  difficulty: 'medium',
  cats: {
    direct: { label: 'Direct method', means: 'The direct method takes each service cost straight to production departments.' },
    step: { label: 'Step method', means: 'The step method closes service departments one after the other and never goes back.' },
    repeated: { label: 'Repeated distribution method', means: 'Repeated distribution goes round and round until the balances are negligible.' },
    equations: { label: 'Simultaneous equations method', means: 'This method solves for the full cost of each service department before sharing.' },
  },
  ask: 'Which method of secondary distribution is this?',
  hints: ['How does it deal with the work that service departments do for each other?'],
  items: [
    item('Stores and canteen costs go only to the machine and assembly shops, though stores staff eat in the canteen.', 'direct', 'step', 'The service between the two service departments is ignored.'),
    item('The 10% that the power house gives to the repairs shop is left out, and the rest is shared by the production shops.', 'direct', 'step', 'Service to another service department is not counted.'),
    item('Two service departments are closed, and neither gets a charge from the other.', 'direct', 'repeated', 'No service between them is recognised.'),
    item('The time office is closed first, then stores with its share of the time office, then repairs.', 'step', 'repeated', 'Each is closed once, in order, and gets nothing after that.'),
    item('Repairs is charged with canteen cost, but the canteen is not charged with repairs.', 'step', 'direct', 'Service is recognised in one direction only.'),
    item('Service departments are put in order of how many others they serve, and closed in that order.', 'step', 'equations', 'The order matters because a closed department stays closed.'),
    item('Stores is closed, then opened again by a share of repairs, and closed again with a smaller amount.', 'repeated', 'step', 'The same departments come up again with smaller balances.'),
    item('Percentages are applied over and over until less than one rupee is left.', 'repeated', 'equations', 'The work stops only when the balance is negligible.'),
    item('Let s be the full cost of stores and r that of repairs; s and r are found before anything is shared.', 'equations', 'repeated', 'The full costs are solved first.'),
    item('The full cost of the power house is written as its own cost plus 20% of the full cost of repairs, and the same for repairs.', 'equations', 'repeated', 'Two statements in two unknowns are solved together.'),
    item('Each service cost is shared just once, after algebra has found what it comes to with the other’s share.', 'equations', 'step', 'Once the full cost is known, one sharing is enough.'),
  ],
});

const matchService = matchTemplate({
  id: 'C11.match-service-and-basis',
  conceptId: 'c6',
  difficulty: 'medium',
  intro: 'Match each service department with the best basis for sharing its cost among the departments it serves.',
  heads: ['Service department', 'Basis'],
  pairs: [
    ['Canteen', 'Number of employees in each department'],
    ['Stores', 'Number of requisitions raised'],
    ['Repairs and maintenance', 'Repair hours spent for each department'],
    ['Power house', 'Units of electricity taken'],
    ['Internal transport', 'Tonnes moved × distance'],
    ['Quality control', 'Number of inspections'],
    ['Purchase office', 'Number of purchase orders'],
    ['Boiler house', 'Kilograms of steam taken'],
  ],
  hints: ['Look for the measure that rises when a department uses more of the service.'],
});

const trueMethods = factTemplate({
  id: 'C11.true-secondary-methods', conceptId: 'c7', difficulty: 'medium', about: 'the methods of secondary distribution', facts: METHOD_FACTS,
  hints: ['The methods differ in what they do with service between service departments.'],
});

const threeDistribution = statementsTemplate({
  id: 'C11.three-statements-distribution', conceptId: 'c7', difficulty: 'complex', about: 'distributing overheads', facts: [...DISTRIBUTION_FACTS, ...METHOD_FACTS],
  hints: ['Follow a rupee: which department has it now, and where can it go next?'],
});

const tfPrimary = tfTemplate({
  id: 'C11.tf-primary-distribution', conceptId: 'c5', difficulty: 'easy', facts: [...DISTRIBUTION_FACTS, ...PRINCIPLE_FACTS.slice(0, 4)],
  hints: ['In the first stage every department gets a share.'],
});

export const wordTemplates: Template[] = [
  ...[kindOfExpense, trueDirect, measure, threeDirect, sourceDocument, trueCollecting, basisFor, truePrinciples, ideaOfShare, whichMethod, matchService, trueMethods, threeDistribution].map((t) => twoMarks(t)),
  tfPrimary,
];
