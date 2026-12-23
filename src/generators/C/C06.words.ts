/**
 * C06 word templates: cost accounting and its systems (c1), cost objects and centres (c2), cost terms
 * (c3), classification (c4), behaviour (c5) and doubtful items in a cost sheet (c6). Every bank is our own.
 */
import type { Template } from '../api';
import { twoMarks } from './C10.shared';
import { classifyTemplate, fact, factTemplate, item, matchTemplate, statementsTemplate, tfTemplate, type Fact } from './costing.shared';

// ---------------------------------------------------------------- c1

const system = classifyTemplate({
  id: 'C06.which-costing-system',
  conceptId: 'c1',
  difficulty: 'easy',
  cats: {
    historical: { label: 'Historical costing', means: 'It finds costs only after they have been incurred.' },
    absorption: { label: 'Absorption costing', means: 'It charges fixed and variable production costs to the units made.' },
    marginal: { label: 'Marginal (direct) costing', means: 'It charges only variable costs to the units and writes off fixed costs against the period.' },
    standard: { label: 'Standard costing', means: 'It sets costs in advance and studies the gaps between them and actual costs.' },
    uniform: { label: 'Uniform costing', means: 'It is the use of the same costing rules by several firms or units of one industry.' },
  },
  ask: 'Which costing system or practice is this?',
  hints: ['Look at when costs are found, which costs reach the unit, and who follows the rules.'],
  items: [
    item('A printer adds up the cost of each month after the month is over, and has nothing to compare it with.', 'historical', 'standard', 'Costs are collected only after the event, so they show what happened but come too late to control it.'),
    item('A pump maker learns the cost of an order only when the last bill for it has come in.', 'historical', 'absorption', 'The cost is found after it has been incurred.'),
    item('A tile factory values its stock at material, wages and a share of all factory costs, rent included.', 'absorption', 'marginal', 'Fixed factory costs such as rent are carried in the value of the units.'),
    item('Every fan leaving a works is charged with a rate that covers variable and fixed factory overheads.', 'absorption', 'marginal', 'The rate lets the units bear fixed production cost too.'),
    item('A toy maker values stock at variable cost only, and charges the whole factory rent to the month.', 'marginal', 'absorption', 'Fixed cost is treated as a cost of the period, not of the units.'),
    item('A manager is shown sales less variable cost for each product, and fixed cost as one figure below.', 'marginal', 'absorption', 'Products carry variable cost only, and fixed cost is met out of what remains.'),
    item('Before the year begins, a bakery fixes what a loaf should cost, and later studies every gap.', 'standard', 'historical', 'Costs are set in advance and compared with what is actually spent.'),
    item('A cloth mill lays down the yarn and hours a metre should take, and reports each difference.', 'standard', 'uniform', 'A cost set from specifications is the measure for actual cost.'),
    item('Nine sugar mills agree to use the same cost heads and the same bases for sharing overheads.', 'uniform', 'standard', 'Common rules make their costs comparable. It is a practice, not a separate method.'),
    item('Members of a trade body follow one costing manual so that each can compare itself with the others.', 'uniform', 'historical', 'The aim is a fair comparison between firms that use the same principles.'),
  ],
});

const BRANCHES: Fact[] = [
  fact('Cost accounting finds the profit of each product or job.', 'Cost accounting finds only the profit of the business as a whole.', 'The profit of the whole business is what the financial accounts show.'),
  fact('Cost reports may be prepared daily or weekly, as managers need them.', 'Cost reports may be prepared only once, at the end of the financial year.', 'They serve planning and control, so they follow the needs of managers.'),
  fact('Management accounting uses facts in money and other facts as well.', 'Management accounting uses only figures expressed in money.', 'Hours lost, quality and market share help in decisions too.'),
  fact('A costing system should cost less than the benefit it brings.', 'A costing system should record every detail, whatever that costs.', 'Needless detail makes the system costly and slow.'),
  fact('A costing system must suit the process and the products of the firm.', 'A costing system designed for one firm suits every other firm.', 'A job workshop and a cement plant collect their costs in different ways.'),
  fact('Cost audit checks the cost records and whether costing rules were followed.', 'Cost audit checks only that the totals of the cost records are right.', 'It looks at the principles applied as well as the arithmetic.'),
  fact('Cost control keeps cost within a target that was set beforehand.', 'Cost control finds a permanent cut in the unit cost by questioning the target.', 'Questioning the target itself in search of a lasting saving is cost reduction.'),
  fact('Cost figures rest partly on estimates, such as the sharing of overheads.', 'Cost figures are exact, because every rupee is shown by a bill.', 'Issue prices, shared overheads and joint costs all need a chosen method.'),
  fact('Management accounting draws on cost data, but goes on to planning and policy.', 'Management accounting stops at finding the cost of each unit made.', 'It uses costs, budgets and forecasts to help managers decide.'),
];

const branches = factTemplate({
  id: 'C06.true-about-cost-accounting', conceptId: 'c1', difficulty: 'medium', about: 'cost accounting and its uses', facts: BRANCHES,
  hints: ['Think of who reads the report and what it is for.'],
});

// ---------------------------------------------------------------- c2

const centre = classifyTemplate({
  id: 'C06.which-responsibility-centre',
  conceptId: 'c2',
  difficulty: 'easy',
  cats: {
    cost: { label: 'Cost centre', means: 'Its manager answers for costs only.' },
    revenue: { label: 'Revenue centre', means: 'Its manager answers for sales income, and not for the cost of what is sold.' },
    profit: { label: 'Profit centre', means: 'Its manager answers for both costs and revenues.' },
    invest: { label: 'Investment centre', means: 'Its manager answers for profit and also for the capital used to earn it.' },
  },
  ask: 'What kind of responsibility centre is this?',
  hints: ['List what the manager is judged on: costs, income, both, or both and the money invested.'],
  items: [
    item('The head of a machine shop is judged on how much the shop spends for its output.', 'cost', 'profit', 'Only spending is under this manager’s control.'),
    item('A maintenance crew has a yearly budget, and its leader explains every overspend.', 'cost', 'revenue', 'The crew earns no income; it is judged on cost.'),
    item('The human resources department must stay within the amount allowed to it.', 'cost', 'invest', 'It has costs and no sales.'),
    item('The booking counter of a cinema is judged only on the tickets it sells.', 'revenue', 'profit', 'The counter raises income and does not decide what it costs to run the cinema.'),
    item('A regional sales office has a sales target. Prices and product costs are decided elsewhere.', 'revenue', 'profit', 'It is measured by the sales it brings in.'),
    item('The donations desk of a charity is measured by the money it collects.', 'revenue', 'cost', 'Raising income is its only task.'),
    item('A bakery outlet of a hotel sets its own prices, buys its own flour and reports a profit each month.', 'profit', 'revenue', 'It controls both income and costs, but not large investments.'),
    item('The manager of a printing division answers for its sales and all its costs, but head office buys the presses.', 'profit', 'invest', 'Costs and revenues are in this manager’s hands; the capital is not.'),
    item('A division head decides on new plants and is judged by the return on the capital used.', 'invest', 'profit', 'Return on capital brings in the money invested as well as the profit.'),
    item('The head of a subsidiary may buy or sell machines, and is measured by profit against the assets held.', 'invest', 'profit', 'The assets are part of the measure, so this is more than a profit centre.'),
  ],
});

const OBJECTS: Fact[] = [
  fact('A cost object can be a product, a customer, a project or an activity.', 'A cost object can only be a product that is sold.', 'Anything whose cost is wanted can be a cost object.'),
  fact('A cost unit measures output, such as a tonne or a tonne-kilometre.', 'A cost unit is a department in which costs are collected.', 'A place where costs are collected is a cost centre.'),
  fact('A patient-day joins two measures, so it is a composite cost unit.', 'A patient-day counts patients only, so it is a simple cost unit.', 'Both the number of patients and the days they stay drive the cost.'),
  fact('A crane with its own cost record can be an impersonal cost centre.', 'Only a group of people can be a cost centre.', 'A cost centre may be personal or impersonal: a place, a machine or a group of them.'),
  fact('A tool room that serves the shops is a support-service cost centre.', 'A tool room that serves the shops is an operating cost centre.', 'Operating centres work on the product or service itself.'),
  fact('Allocation charges a whole cost to the one centre that caused it.', 'Allocation divides a common cost between several centres.', 'Dividing a common cost on a suitable basis is apportionment.'),
  fact('Apportionment spreads a common cost over the centres that share the benefit.', 'Apportionment charges overheads to each unit of output.', 'Charging overheads to units is absorption.'),
  fact('Absorption is the last step: overheads of a centre are charged to its output.', 'Absorption is the first step: overheads are collected from the bills.', 'Costs are collected, allocated and apportioned before a rate charges them to units.'),
  fact('Overheads spent above those absorbed mean under-absorption.', 'Overheads spent above those absorbed mean over-absorption.', 'The output has been charged with less than was spent.'),
];

const objects = statementsTemplate({
  id: 'C06.statements-objects-units-centres', conceptId: 'c2', difficulty: 'medium', about: 'cost objects, units and centres', facts: OBJECTS,
  hints: ['A centre collects costs. A unit measures output. An object is whatever you want the cost of.'],
});

// ---------------------------------------------------------------- c3

const terms = matchTemplate({
  id: 'C06.match-cost-terms',
  conceptId: 'c3',
  difficulty: 'easy',
  intro: 'Match each cost with the case that shows it.',
  heads: ['Cost', 'Case'],
  hints: ['Has money been paid, will it be paid, or is nothing paid at all?'],
  pairs: [
    ['Sunk cost', 'Money spent last year on a design that has been dropped'],
    ['Opportunity cost', 'Rent given up by using a hall instead of letting it'],
    ['Imputed cost', 'Interest charged in the cost books on the owners’ own capital'],
    // The case of an avoidable cost is paid in cash too, so this one is a payment that cannot be avoided.
    ['Out-of-pocket cost', 'Cash to be paid next month for a safety test the law demands'],
    ['Avoidable cost', 'Hire of a van that ends if a route is closed'],
    ['Conversion cost', 'Wages, direct expenses and factory overheads of turning cloth into shirts'],
    ['Prime cost', 'Cloth, stitching wages and a royalty on each shirt'],
    ['Abnormal cost', 'Goods ruined by an unexpected flood'],
    ['Standard cost', 'What a shirt should cost by its specification'],
  ],
});

const TERMS: Fact[] = [
  fact('A sunk cost cannot be changed by any decision taken now.', 'A sunk cost can be recovered if the right decision is taken now.', 'The money is spent or committed whatever is decided.'),
  fact('An imputed cost involves no payment.', 'An imputed cost is always paid in cash within the year.', 'It is assumed for comparison, like interest on own capital.'),
  fact('The opportunity cost of a choice is the value of the best alternative given up.', 'The opportunity cost of a choice is the total of all the alternatives given up.', 'Only one other course could have been taken, so only the best one counts.'),
  fact('A past price is irrelevant to a decision, but a present price may matter.', 'A past price is the best guide to every decision about the future.', 'A decision changes only what is still to be paid or received.'),
  fact('A cost may be beyond one manager’s control and within that of a senior.', 'A cost that a foreman cannot control is beyond everybody’s control.', 'Control depends on the level of authority and on the time allowed.'),
  fact('Depreciation of a machine already owned is not an out-of-pocket cost.', 'Depreciation of a machine already owned is an out-of-pocket cost.', 'No money leaves the firm when depreciation is charged.'),
  fact('An unavoidable cost goes on even if the activity is stopped.', 'An unavoidable cost ends when the activity is stopped.', 'A cost that ends with the activity is avoidable.'),
  fact('A fixed cost is relevant if the decision will change it.', 'A fixed cost can never be relevant to a decision.', 'What counts is whether the cost differs between the choices.'),
];

const termsTf = tfTemplate({ id: 'C06.tf-cost-terms', conceptId: 'c3', difficulty: 'easy', facts: TERMS, hints: ['Ask what the decision can still change.'] });

// ---------------------------------------------------------------- c4

const place = classifyTemplate({
  id: 'C06.place-the-doubtful-item',
  conceptId: 'c4',
  difficulty: 'medium',
  cats: {
    direct: { label: 'Direct cost of the product', means: 'It can be traced to the product without undue trouble.' },
    production: { label: 'Production overheads', means: 'These are indirect costs of making the product, including the administration of the factory itself.' },
    admin: { label: 'Administrative overheads', means: 'These are costs of managing the business as a whole.' },
    sellingd: { label: 'Selling and distribution overheads', means: 'These are costs of winning sales and of handling goods from the time they are ready for despatch.' },
    out: { label: 'Not a part of the cost of the year’s output', means: 'Abnormal costs, penalties, and costs of earlier years are kept out of the cost of the output.' },
  },
  ask: 'For a maker of furniture, where does this belong?',
  conventions: ['Costs are classified as Cost Accounting Standard 1 asks.'],
  hints: ['Is it normal for the year? Can it be traced to the product? If not, what work was it for?'],
  items: [
    item('Royalty paid to a designer for every chair made.', 'direct', 'sellingd', 'It is a direct expense, as it is paid on each chair made.'),
    item('Hire of a special mould used for one order only.', 'direct', 'production', 'It can be traced to that order, so it is a direct expense.'),
    item('Freight paid to bring timber to the factory.', 'direct', 'sellingd', 'It is a part of the cost of the timber.'),
    item('Salary of the clerk who keeps the job records of the factory.', 'production', 'admin', 'Administration of the factory itself is counted with production overheads.'),
    item('Oil and cleaning cloths for the machines.', 'production', 'direct', 'They are indirect materials of the factory.'),
    item('Pay of the timekeeper at the factory gate.', 'production', 'admin', 'The work serves the factory and cannot be traced to a product.'),
    item('Fees for the yearly audit of the company.', 'admin', 'production', 'The audit concerns the whole business.'),
    item('Salary of the company secretary.', 'admin', 'production', 'The post serves the general management of the company.'),
    item('Wooden crates used only to carry finished tables to dealers.', 'sellingd', 'direct', 'This is secondary packing. It helps to transport the goods, so it is a distribution cost.'),
    item('Repacking of chairs at a depot in another town.', 'sellingd', 'production', 'Work on goods after they are ready for despatch is distribution.'),
    item('Commission of travelling sales agents.', 'sellingd', 'admin', 'It is a cost of winning sales.'),
    item('Pay of earlier years, now due under a court order.', 'out', 'direct', 'It is employee cost of the past and not a cost of this year’s production.'),
    item('Demurrage paid because timber was cleared late from the port.', 'out', 'direct', 'It is a charge for delay. The standard on material keeps it out of cost.'),
    item('Timber burnt in an unusual fire.', 'out', 'production', 'It is an abnormal cost, which is not charged to the output.'),
  ],
});

const CAS1: Fact[] = [
  fact('One cost can appear in several classifications at the same time.', 'One cost can appear in only one classification.', 'A glue bill is material by nature, indirect by traceability and variable by behaviour.'),
  fact('A cost is direct if it can be assigned to the cost object at a sensible expense.', 'A cost is direct whenever it changes with the output.', 'Traceability decides, not behaviour. Power can be variable and still indirect.'),
  fact('Selling and distribution overheads together are marketing overheads.', 'Selling and administrative overheads together are marketing overheads.', 'Marketing covers winning the order and delivering the goods.'),
  fact('Administration of the factory is included in production overheads.', 'Administration of the factory is included in administrative overheads.', 'Administrative overheads are the cost of managing the entity as a whole.'),
  fact('Primary packing holds and protects the product for its user.', 'Primary packing is the outer case used to carry many products.', 'The outer case that helps to store and move goods is secondary packing.'),
  fact('Interest and finance charges are kept apart from administrative overheads.', 'Interest and finance charges are a part of administrative overheads.', 'They are the cost of money, and are shown separately.'),
  fact('A change in classification that matters to the product’s cost is disclosed.', 'A change in classification may be made freely without a word about it.', 'The same classes are kept from period to period, and a material change is stated.'),
  fact('The same salary is direct for its department and indirect for the product.', 'A salary that is direct for its department is direct for every product.', 'Whether a cost is direct depends on the cost object chosen.'),
  fact('Trade discounts are deducted in finding the cost of material.', 'Trade discounts are shown as an income beside the cost of material.', 'The cost is what the firm really has to pay for the goods.'),
];

const cas1 = factTemplate({
  id: 'C06.true-about-classification', conceptId: 'c4', difficulty: 'medium', about: 'the classification of cost', facts: CAS1,
  hints: ['Name the basis first: nature, traceability, function, behaviour or process.'],
});

// ---------------------------------------------------------------- c5

const behaviour = classifyTemplate({
  id: 'C06.behaviour-with-steps',
  conceptId: 'c5',
  difficulty: 'easy',
  cats: {
    fixed: { label: 'Fixed', means: 'Its total stays the same over the whole range.' },
    variable: { label: 'Variable', means: 'Its total rises in proportion to output.' },
    semi: { label: 'Semi-variable', means: 'It has a fixed part and a part that follows output.' },
    step: { label: 'Step (semi-fixed)', means: 'It is constant for a range of output and then jumps to a new level.' },
  },
  ask: 'As monthly output moves between 1,000 and 6,000 units, how does the total of this cost behave?',
  hints: ['Imagine the graph of the total cost: level, sloping from zero, sloping from above zero, or a staircase.'],
  items: [
    item('Rent of the factory at ₹ 90,000 a month.', 'fixed', 'step', 'The rent is the same at every output in the range.'),
    item('Yearly insurance of the building, spread over the months.', 'fixed', 'semi', 'It does not depend on output.'),
    item('A royalty of ₹ 4 for each unit made.', 'variable', 'semi', 'The total is ₹ 4 multiplied by the units.'),
    item('Cloth at 2 metres for each unit.', 'variable', 'step', 'Twice the output takes twice the cloth.'),
    item('Piece wages at ₹ 30 a unit, with no guaranteed minimum.', 'variable', 'semi', 'Pay follows the units exactly.'),
    item('A telephone plan with a monthly rent and a charge for each call made for an order.', 'semi', 'variable', 'The rent is fixed and the calls follow activity.'),
    item('A delivery van: a monthly permit and fuel for each trip.', 'semi', 'step', 'The permit is fixed and the fuel varies.'),
    item('Machine service at ₹ 5,000 a month and ₹ 2 for each unit made.', 'semi', 'variable', 'The graph starts at ₹ 5,000 and then slopes upwards.'),
    item('One supervisor at a fixed salary for every 2,000 units or part of them.', 'step', 'variable', 'The cost jumps when output passes 2,000 and again at 4,000.'),
    item('Hired sheds, each holding up to 1,500 units of the month’s output.', 'step', 'fixed', 'A new shed is hired whenever the last one is full.'),
    item('Machines on monthly hire, one for every 3,000 units.', 'step', 'semi', 'The hire doubles in one jump when output passes 3,000.'),
  ],
});

// ---------------------------------------------------------------- c6

const DOUBTS: Fact[] = [
  fact('Money from normal factory scrap is deducted in finding the works cost.', 'Money from normal factory scrap is added to the profit as an income.', 'It is a recovery of factory cost.'),
  fact('GST for which a credit is allowed is not a cost of the material.', 'GST is a cost of the material even when a credit is allowed.', 'The credit gives the tax back.'),
  fact('GST for which no credit is allowed is added to the cost of the item.', 'GST is never a part of cost, whether or not a credit is allowed.', 'A tax that cannot be recovered is really borne by the firm.'),
  fact('Wages earned but not yet paid are included in the cost of the period.', 'Wages earned but not yet paid are left out until they are paid.', 'Cost follows the work done, not the payment.'),
  fact('Interest and income tax are left out of the cost of sales.', 'Interest and income tax are the last items of the cost of sales.', 'Interest is a cost of finance, and income tax is levied on profit.'),
  fact('Free samples are a selling overhead.', 'Free samples are deducted from sales in the cost sheet.', 'They are given away to win customers.'),
  fact('Selling overheads are charged only to the units sold.', 'Selling overheads are shared by all the units produced.', 'Unsold stock has not yet caused any selling cost.'),
  fact('Material lost in an abnormal accident is kept out of the cost sheet.', 'Material lost in an abnormal accident raises the cost of the good units.', 'It is charged to the Costing Profit and Loss Account.'),
  fact('Cash discount received is a financial item and not a cut in prime cost.', 'Cash discount received is deducted from the direct wages.', 'It rewards early payment, which is a matter of finance.'),
  fact('Finished goods in stock do not carry selling overheads.', 'Finished goods in stock carry a share of the selling overheads.', 'They are valued at cost of production.'),
];

const doubts = statementsTemplate({
  id: 'C06.statements-doubtful-items', conceptId: 'c6', difficulty: 'complex', about: 'items in a cost sheet', facts: DOUBTS,
  hints: ['For each item ask: did it cost the firm something, in this period, in the normal course of making and selling?'],
});

export const wordTemplates: Template[] = [
  ...[system, branches, centre, objects, terms, place, cas1, behaviour, doubts].map((t) => twoMarks(t)),
  termsTf,
];
