/**
 * C01 word templates: the five terms (c1), objectives (c2), cost and financial accounting (c3), the
 * place of management accounting (c4), cost control and cost reduction (c5), methods and techniques
 * (c6) and the use of costs in decisions (c7). Every question is drawn from a bank of our own
 * statements or scenes, and `verify` finds the printed text in the bank again.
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
} from './costing.shared';

// ---------------------------------------------------------------- c1: the terms

type Term = 'cost' | 'costing' | 'accounting' | 'accountancy' | 'management';

const TERMS: Record<Term, Category> = {
  cost: { label: 'Cost', means: 'Cost is the money value of the resources used for something; it is an amount, not an activity.' },
  costing: { label: 'Costing', means: 'Costing is the technique and process of finding out what something costs, and no more than that.' },
  accounting: { label: 'Cost accounting', means: 'Cost accounting is the system that records, analyses and reports costs.' },
  accountancy: { label: 'Cost accountancy', means: 'Cost accountancy is the widest term: the whole discipline, practised as a science, an art and a profession.' },
  management: { label: 'Cost management', means: 'Cost management is acting on cost information: planning, controlling and lowering costs.' },
};

export const termTemplate = classifyTemplate({
  id: 'C01.term-from-meaning',
  conceptId: 'c1',
  difficulty: 'easy',
  cats: TERMS,
  ask: 'Which term is being described?',
  hints: ['Is it an amount, a way of finding the amount, a system of records, a whole discipline, or action taken on costs?'],
  items: [
    item('The money value of the wood, labour and other resources used up in making one table.', 'cost', 'costing', 'It is an amount of resources measured in money.'),
    item('What a clinic gives up, measured in rupees, to treat one patient.', 'cost', 'costing', 'Resources given up and measured in money are a cost, for a service as much as for a product.'),
    item('An amount, actual or notional, that can be attached to a product or service.', 'cost', 'accounting', 'Actual or notional spending attached to a thing is its cost.'),
    item('The technique and process of finding out what a product or service costs.', 'costing', 'accounting', 'Finding the cost is costing; recording and reporting it is a wider activity.'),
    item('Working out, by a set of rules, how much was spent on one batch of notebooks.', 'costing', 'accounting', 'The act of arriving at the figure is costing.'),
    item('A printer applies fixed rules to arrive at the figure for each order; nothing is yet recorded in a ledger or reported.', 'costing', 'accounting', 'Only the figure is being found, so this is costing.'),
    item('The system that records costs, traces them to departments and products, compares them with standards and reports them.', 'accounting', 'accountancy', 'Recording, analysing and reporting costs is cost accounting.'),
    item('A factory’s regular records of material, labour and overheads, kept so that a report on each product reaches managers every month.', 'accounting', 'costing', 'It goes beyond finding a figure: costs are recorded, analysed and reported.'),
    item('The entire discipline: costing and cost accounting principles applied as a science, an art and a practice to control costs and judge profitability.', 'accountancy', 'accounting', 'The whole discipline and its practice is cost accountancy.'),
    item('The widest of the terms used by the profession, which takes in costing, cost accounting and the control of costs.', 'accountancy', 'accounting', 'Cost accountancy includes the others.'),
    item('Redesigning a product and changing a supplier because cost reports show where money can be saved.', 'management', 'accounting', 'Cost information is being acted upon, which is cost management.'),
    item('Managers planning costs before production and taking steps to hold and lower them afterwards.', 'management', 'costing', 'Planning, controlling and lowering costs is cost management.'),
  ],
});

const TERM_FACTS: Fact[] = [
  fact('Cost accounting is wider than costing.', 'Costing is wider than cost accounting.', 'Costing only finds the cost; cost accounting also records, analyses and reports it.'),
  fact('Cost accountancy includes both costing and cost accounting.', 'Cost accounting includes both costing and cost accountancy.', 'Cost accountancy is the widest of the three terms.'),
  fact('A cost may include a notional amount for which no cash is paid.', 'A cost is always an amount that has been paid in cash.', 'Cost covers actual and notional amounts, such as a fair rent for the owner’s own building.'),
  fact('Services have costs that can be found, just as goods do.', 'Costs can be found only for goods that are manufactured.', 'A hospital, a bus service or a hotel finds its cost per patient, per kilometre or per room in the same way.'),
  fact('Cost accountancy is called a science because it rests on an organised body of principles.', 'Cost accountancy is called a science because its figures never need judgement.', 'It has settled principles, but applying them takes skill and judgement, which is why it is also an art.'),
  fact('Cost accountancy is called a practice because it needs steady, continuous application.', 'Cost accountancy is called a practice because it is done once, when a business starts.', 'Costs are found and controlled continuously, not once.'),
  fact('Cost management uses the figures that cost accounting supplies.', 'Cost management ends when the cost of a product has been found.', 'Finding the figure is the start; managing means planning, controlling and lowering the cost.'),
  fact('The word “costing” is mostly used with another word, as in job costing or standard costing.', 'The word “costing” means the total cost of a product.', 'Costing is a process, and the word before it names the method or technique used.'),
  fact('Cost is measured in money.', 'Cost is measured only in hours or in kilograms.', 'Hours and kilograms measure the resources used; their money value is the cost.'),
];

export const termFactsTemplate = factTemplate({
  id: 'C01.true-about-terms',
  conceptId: 'c1',
  difficulty: 'medium',
  about: 'cost, costing and related terms',
  facts: TERM_FACTS,
  hints: ['Put the terms in order of width: costing, then cost accounting, then cost accountancy.'],
});

export const termStatementsTemplate = statementsTemplate({
  id: 'C01.statements-terms',
  conceptId: 'c1',
  difficulty: 'complex',
  about: 'cost, costing and related terms',
  facts: TERM_FACTS,
  hints: ['Judge each statement by itself, then look for the matching option.', 'Costing finds; cost accounting records and reports; cost accountancy is the whole discipline.'],
});

// ---------------------------------------------------------------- c2: objectives

type Aim = 'cost' | 'financial' | 'tax';

const AIMS: Record<Aim, Category> = {
  cost: { label: 'An objective of cost accounting', means: 'Cost accounting finds, controls and reports costs for managers.' },
  financial: { label: 'A task of financial accounting', means: 'Financial accounting reports the results and position of the whole business.', chosen: 'Chose a task of financial accounting.' },
  tax: { label: 'A task outside cost accounting', means: 'Cost accounting supplies cost figures; it does not do this task.', chosen: 'Chose a task that lies outside cost accounting.' },
};

export const objectiveTemplate = pickTemplate({
  id: 'C01.objective-of-cost-accounting',
  conceptId: 'c2',
  difficulty: 'easy',
  cats: AIMS,
  asks: { cost: 'Which of these is an objective of cost accounting?' },
  hints: ['Look for a task about finding, controlling or using the cost of products, services or departments.'],
  items: [
    item('To find the cost per unit of each product', 'cost', 'financial', 'Finding what each product costs is the first objective of cost accounting.'),
    item('To give managers a basis for fixing selling prices', 'cost', 'financial', 'Cost data guide the price of a product or service.'),
    item('To show where material and time are being wasted', 'cost', 'financial', 'Cost reports disclose waste so that it can be stopped.'),
    item('To find which of several products is the more profitable', 'cost', 'financial', 'Comparing cost and revenue product by product shows where profit is made.'),
    item('To help control the stocks of material and work in progress', 'cost', 'financial', 'Stock control keeps down the money locked up in material, work in progress and finished goods.'),
    item('To supply data for budgets and for setting standards', 'cost', 'financial', 'Budgets and standards rest on cost data.'),
    item('To compare the efficiency of one department with another', 'cost', 'financial', 'Costs collected by department allow such a comparison.'),
    item('To show the financial position of the business on a date', 'financial', 'cost', 'The position on a date is shown by the balance sheet, which financial accounting prepares.'),
    item('To report the year’s overall profit to the owners', 'financial', 'cost', 'The overall result for the owners comes from the profit and loss account, prepared in financial accounting.'),
    item('To record amounts due from customers and to suppliers', 'financial', 'cost', 'Debtors and creditors belong to the financial books.'),
    item('To decide how much dividend each shareholder receives', 'tax', 'cost', 'A dividend is a sharing of profit decided by the company, not a cost.'),
    item('To give an independent opinion on the annual accounts', 'tax', 'cost', 'That is the work of an auditor.'),
    item('To raise long-term loans at the lowest interest rate', 'tax', 'cost', 'Raising funds is the work of financial management.'),
  ],
});

const OBJECTIVE_FACTS: Fact[] = [
  fact('Cost accounting breaks up total cost by element, process and product.', 'Cost accounting shows only the total cost of the whole business.', 'The break-up is the point: it shows where each rupee is spent.'),
  fact('Cost data help in preparing estimates and tenders.', 'Estimates and tenders have to be made without cost data.', 'Past costs are the starting point of an estimate for a new order.'),
  fact('Cost accounting can show that one product makes a loss even when the business as a whole makes a profit.', 'If the business as a whole makes a profit, no product can be making a loss.', 'A profitable product can hide a loss on another; only product-wise costs show it.'),
  fact('Cost accounting finds costs so that they can be controlled and used in decisions.', 'Finding the cost is the only objective of cost accounting.', 'Control, pricing, planning and decisions are objectives too.'),
  fact('Cost reports help managers find the source of waste.', 'Cost reports remove waste without any action by managers.', 'A report shows where the waste is; people have to act on it.'),
  fact('Cost accounting can be used by hospitals, hotels and transport firms.', 'Cost accounting can be used only by factories.', 'Any organisation that needs the cost of a product or service can use it.'),
  fact('Cost accounting guides the selling price, though the market also affects it.', 'Cost accounting alone fixes the selling price, whatever the market will pay.', 'Cost is one guide; demand and competitors matter as well.'),
  fact('Stock records kept for costing help limit the money locked up in stock.', 'Costing has nothing to do with stocks of material.', 'Control of material, work in progress and finished goods is one of its objectives.'),
  fact('A costing system should cost less to run than the benefit it brings.', 'A costing system should be as detailed as possible, whatever it costs to run.', 'Like any other tool, it must be worth its own cost.'),
];

export const objectiveStatementsTemplate = statementsTemplate({
  id: 'C01.statements-objectives',
  conceptId: 'c2',
  difficulty: 'complex',
  about: 'the objectives of cost accounting',
  facts: OBJECTIVE_FACTS,
  hints: ['Beware of the words “only”, “alone” and “whatever”.', 'Judge each statement by itself first.'],
});

export const objectiveTfTemplate = tfTemplate({
  id: 'C01.tf-objectives',
  conceptId: 'c2',
  difficulty: 'easy',
  facts: OBJECTIVE_FACTS,
  hints: ['Ask what a manager could do with the cost figures.'],
});

// ---------------------------------------------------------------- c3: cost and financial accounting

type Book = 'cost' | 'financial';

const BOOKS: Record<Book, Category> = {
  cost: { label: 'A feature of cost accounting', means: 'Cost accounting looks inside the business, product by product, for managers.', chosen: 'Chose a feature of cost accounting.' },
  financial: { label: 'A feature of financial accounting', means: 'Financial accounting reports on the business as a whole, mainly for outsiders.', chosen: 'Chose a feature of financial accounting.' },
};

export const featureTemplate = pickTemplate({
  id: 'C01.feature-cost-or-financial',
  conceptId: 'c3',
  difficulty: 'easy',
  cats: BOOKS,
  asks: {
    cost: 'Which of these is a feature of cost accounting rather than of financial accounting?',
    financial: 'Which of these is a feature of financial accounting rather than of cost accounting?',
  },
  hints: ['Financial accounting: the whole business, for outsiders. Cost accounting: each product or department, for managers.'],
  items: [
    item('It shows the profit of each product or job', 'cost', 'financial', 'Product-wise or job-wise profit comes from cost accounts.'),
    item('Its reports are prepared as often as managers need them', 'cost', 'financial', 'Cost reports may be daily, weekly or monthly.'),
    item('It uses estimates and standards as well as actual figures', 'cost', 'financial', 'Costs are often worked out before production, so estimates and standards are used.'),
    item('It records quantities and hours as well as amounts', 'cost', 'financial', 'Units, kilograms and hours are recorded along with money.'),
    item('It is meant mainly for managers inside the business', 'cost', 'financial', 'Managers plan, control and decide with cost reports.'),
    item('It groups costs by the purpose for which they are incurred', 'cost', 'financial', 'Costs are traced to departments, jobs and products, that is, by purpose.'),
    item('It shows the profit of the business as a whole', 'financial', 'cost', 'The overall result is shown by the profit and loss account.'),
    item('It is meant mainly for owners, lenders and other outsiders', 'financial', 'cost', 'Financial statements serve users outside day-to-day management.'),
    item('It ends in a balance sheet that shows financial position', 'financial', 'cost', 'The balance sheet is a financial statement.'),
    item('Its statements usually cover a full accounting year', 'financial', 'cost', 'Final accounts are normally drawn up at the end of the year.'),
    item('It values closing stock at the lower of cost and net realisable value', 'financial', 'cost', 'That is the financial accounting rule; cost accounts carry stock at cost.'),
    item('It records interest, donations and income tax of the business', 'financial', 'cost', 'Purely financial items stay out of the cost of a product.'),
  ],
});

const DIFFERENCE_FACTS: Fact[] = [
  fact('Both cost accounts and financial accounts can be kept by double entry.', 'Double entry is used in financial accounts but cannot be used in cost accounts.', 'The same principle and mostly the same vouchers serve both sets of accounts.'),
  fact('Cost accounts carry stock at cost.', 'Cost accounts carry stock at the lower of cost and net realisable value.', 'The lower-of-two rule belongs to financial accounts; cost accounts show what the stock cost.'),
  fact('Financial accounts record money amounts, while cost accounts also record quantities and hours.', 'Cost accounts record only money amounts, while financial accounts also record hours.', 'Units and hours are needed to find a cost per unit, so cost accounts keep them.'),
  fact('Cost accounts give the profit or loss of each product, job or service.', 'Cost accounts give only the profit or loss of the whole business.', 'The detail by product is what cost accounts add.'),
  fact('Financial accounts have to meet requirements of law, such as company and tax law.', 'Financial accounts are kept only if the managers want them.', 'Final accounts are needed under law; cost accounts mostly serve managers.'),
  fact('Company law requires certain classes of companies to keep cost records.', 'No law ever requires a company to keep cost records.', 'Keeping cost accounts is voluntary for most businesses, but the Companies Act, 2013 requires cost records from the classes of companies it covers.'),
  fact('A profit shown by the cost accounts may differ from the profit shown by the financial accounts.', 'The profit shown by the cost accounts and the financial accounts is always the same.', 'Items such as interest and donations, and different stock values, make the two differ; the difference is then reconciled.'),
  fact('Cost accounting grew because financial accounting does not give the detail that managers need.', 'Cost accounting grew because financial accounting could not find the overall profit.', 'Overall profit was never the problem; the missing part was detail on products and departments.'),
  fact('Cost accounts deal with facts and with estimates.', 'Cost accounts deal with facts only and never use estimates.', 'Standards and estimates are worked out before production begins.'),
  fact('Cost and financial accounts mostly start from the same invoices and vouchers.', 'Cost accounts and financial accounts never use the same invoices and vouchers.', 'One wage sheet or purchase invoice serves both sets of books.'),
];

export const differenceFactsTemplate = factTemplate({
  id: 'C01.true-cost-vs-financial',
  conceptId: 'c3',
  difficulty: 'medium',
  about: 'cost accounts and financial accounts',
  facts: DIFFERENCE_FACTS,
  hints: ['Ask who uses the figures, how detailed they are, and how stock is valued.'],
});

export const differenceStatementsTemplate = statementsTemplate({
  id: 'C01.statements-cost-vs-financial',
  conceptId: 'c3',
  difficulty: 'complex',
  about: 'cost accounts and financial accounts',
  facts: DIFFERENCE_FACTS,
  hints: ['Some statements describe what the two have in common.', 'Judge each statement by itself first.'],
});

// ---------------------------------------------------------------- c4: three branches

type Branch = 'financial' | 'cost' | 'management' | 'audit';

const BRANCHES: Record<Branch, Category> = {
  financial: { label: 'Financial accounting', means: 'Financial accounting records transactions and reports the result and position of the whole business.' },
  cost: { label: 'Cost accounting', means: 'Cost accounting finds and analyses the cost of products, services and departments.' },
  management: { label: 'Management accounting', means: 'Management accounting combines financial, cost and other information to advise managers on plans and policy.' },
  audit: { label: 'Auditing', means: 'Auditing is an independent examination of accounts already prepared.' },
};

export const branchTemplate = classifyTemplate({
  id: 'C01.branch-from-task',
  conceptId: 'c4',
  difficulty: 'easy',
  cats: BRANCHES,
  ask: 'To which branch does this work mainly belong?',
  hints: ['Whole business for outsiders, cost of a product, advice to managers from all sources, or an independent check?'],
  items: [
    item('Drawing up the balance sheet of Teesta Paper Works for its owners and its bank.', 'financial', 'cost', 'The balance sheet shows the position of the whole business to owners and outsiders.'),
    item('Recording sales, purchases, receipts and payments and finding the year’s overall profit.', 'financial', 'cost', 'Recording transactions and finding the overall result is financial accounting.'),
    item('Preparing the annual statements that a company must file under the law.', 'financial', 'audit', 'Statutory annual statements come from financial accounting; the auditor only examines them.'),
    item('Finding the cost of one kilogram of soap at each stage of manufacture.', 'cost', 'management', 'Finding the cost of a product stage by stage is cost accounting.'),
    item('Working out how much of the power bill belongs to each production department.', 'cost', 'financial', 'Tracing costs to departments is cost accounting.'),
    item('Comparing the actual material cost of a job with its standard cost and reporting the difference.', 'cost', 'management', 'Comparing actual and standard cost for a job is part of cost accounting.'),
    item('Combining cost reports, final accounts and market forecasts into advice on whether to open a second plant.', 'management', 'cost', 'Information from several sources is brought together to advise on policy, which is management accounting.'),
    item('Using ratios, budgets and economic forecasts to advise the board on next year’s policy.', 'management', 'financial', 'Advice on future policy from many sources is management accounting.'),
    item('Bringing financial data and data on prices, demand and competitors together to help managers plan.', 'management', 'cost', 'It draws on both financial and non-financial information to help managers plan.'),
    item('An outside professional checks the annual accounts and states whether they give a true and fair view.', 'audit', 'financial', 'An independent opinion on accounts already prepared is auditing.'),
  ],
});

const BRANCH_FACTS: Fact[] = [
  fact('Management accounting uses information from both cost accounts and financial accounts.', 'Management accounting uses only information from cost accounts.', 'It draws on both, and on outside data as well.'),
  fact('Management accounting is mainly about the future: plans and decisions.', 'Management accounting is mainly about recording past transactions.', 'Recording the past is the work of financial accounting; management accounting looks ahead.'),
  fact('Management accounting reports have no form fixed by law.', 'Management accounting reports must follow a form fixed by law.', 'They are for managers, so their form is whatever helps the decision.'),
  fact('Management accounting may use non-money information such as market share.', 'Management accounting never uses information that is not in money.', 'Demand, market share and staff turnover may all matter to a decision.'),
  fact('Financial accounts are read mainly by people outside day-to-day management.', 'Financial accounts are read mainly by foremen to control each job.', 'Owners, lenders and tax authorities rely on the financial statements; a foreman needs cost reports.'),
  fact('Cost accounting supplies much of the data that management accounting uses.', 'Cost accounting begins only after management accounting has finished.', 'Cost data are a raw material of management accounting.'),
  fact('A business that needs a loan shows the lender its financial statements.', 'A business that needs a loan shows the lender only its job cost sheets.', 'A lender looks at the profit and position of the whole business.'),
  fact('Cost accounting is concerned mainly with finding and controlling cost.', 'Cost accounting is concerned mainly with dividends and share capital.', 'Capital and dividends are financial matters.'),
  fact('Financial accounting looks mainly at what has already happened.', 'Financial accounting looks mainly at next year’s plans.', 'It records and reports completed transactions.'),
];

export const branchFactsTemplate = factTemplate({
  id: 'C01.true-three-branches',
  conceptId: 'c4',
  difficulty: 'medium',
  about: 'financial, cost and management accounting',
  facts: BRANCH_FACTS,
  hints: ['Who reads the report, and does it look back or ahead?'],
});

export const branchStatementsTemplate = statementsTemplate({
  id: 'C01.statements-three-branches',
  conceptId: 'c4',
  difficulty: 'complex',
  about: 'financial, cost and management accounting',
  facts: BRANCH_FACTS,
  hints: ['Who reads the report, and does it look back or ahead?', 'Judge each statement by itself first.'],
});

// ---------------------------------------------------------------- c5: control and reduction

type Step = 'find' | 'control' | 'reduce' | 'report';

const STEPS: Record<Step, Category> = {
  find: { label: 'Cost ascertainment', means: 'Cost ascertainment is only finding out what something has cost.' },
  control: { label: 'Cost control', means: 'Cost control keeps actual cost within a target already set.' },
  reduce: { label: 'Cost reduction', means: 'Cost reduction is a real and lasting fall in unit cost without harm to quality.' },
  report: { label: 'Cost reporting', means: 'Cost reporting is presenting cost figures to the managers who need them.' },
};

export const controlOrReductionTemplate = classifyTemplate({
  id: 'C01.control-or-reduction',
  conceptId: 'c5',
  difficulty: 'medium',
  cats: STEPS,
  ask: 'Which of these does the scene show?',
  hints: ['Control holds cost to a target; reduction questions the target itself and brings the unit cost down for good.'],
  items: [
    item('At Godavari Plastics the target for power is ₹ 4 a unit. When the actual figure reaches ₹ 4.60, the supervisor finds the cause and brings it back to ₹ 4.', 'control', 'reduce', 'Actual cost is brought back to a target already set.'),
    item('Each week Bhavani Mills compares wages with the budget and acts when the budget is exceeded.', 'control', 'report', 'Comparing with a budget and acting on the difference is control.'),
    item('Chambal Castings limits scrap to the 2% allowed in its standard and investigates anything above it.', 'control', 'reduce', 'The standard is accepted and the work is held to it.'),
    item('Vaigai Garments changes its cutting layout, so every shirt now needs less cloth, with no loss of quality.', 'reduce', 'control', 'Unit cost falls for good and quality is kept.'),
    item('Kutch Handlooms questions the present standard itself and redesigns the packing, saving ₹ 3 on every piece permanently.', 'reduce', 'control', 'The standard itself is challenged and unit cost falls for good.'),
    item('Mahanadi Metals replaces three operations with one, and the same part is now made at a lower cost.', 'reduce', 'control', 'A better method gives a lasting saving on every unit.'),
    item('The costing clerk of Nilgiri Foods adds up material, labour and overheads to see what a jar of pickle has cost.', 'find', 'report', 'Only the cost is being found.'),
    item('Periyar Rubber Works collects all the expenses of a finished order to learn its total cost.', 'find', 'report', 'Nothing is compared or changed; the cost is only found.'),
    item('A one-page statement of last week’s costs is placed before each foreman of Pampa Engineering Works on Monday.', 'report', 'find', 'The costs are already known; they are being presented to those who need them.'),
    item('Shivalik Woodcraft sends its managers a monthly statement that sets out the cost of each department.', 'report', 'control', 'The statement presents figures; no action on them is described.'),
  ],
});

const CONTROL_FACTS: Fact[] = [
  fact('Cost control works towards a target that has already been set.', 'Cost control begins by rejecting every target already set.', 'Control accepts the standard or budget and holds cost to it.'),
  fact('Cost reduction challenges the standards themselves.', 'Cost reduction accepts the standards as the best that can be done.', 'Reduction assumes that there is always a cheaper way of doing the same thing well.'),
  fact('A saving that lowers the quality of the product is not true cost reduction.', 'Any fall in unit cost is cost reduction, even if quality suffers.', 'The saving must leave the product fit for its purpose.'),
  fact('Cost reduction aims at a permanent saving.', 'Cost reduction aims at a saving that lasts only for a while.', 'A temporary fall, such as one from a passing drop in prices, is not cost reduction.'),
  fact('A fall in unit cost caused only by a temporary fall in material prices is not cost reduction.', 'A fall in unit cost caused only by a temporary fall in material prices is cost reduction.', 'The saving must be real and lasting, and come from the business’s own effort.'),
  fact('Cost control usually compares actual cost with a standard or a budget.', 'Cost control usually compares the actual cost with the selling price.', 'The yardstick for control is what the cost should have been.'),
  fact('Cost reduction is a continuous effort.', 'Cost reduction ends once the target cost is reached.', 'Every standard may be improved, so the effort goes on.'),
  fact('Cost control is mainly preventive: it keeps costs from going above the target.', 'Cost control begins only after the year has ended and the accounts are closed.', 'It works while costs are being incurred, when something can still be done.'),
];

export const controlFactsTemplate = factTemplate({
  id: 'C01.true-control-and-reduction',
  conceptId: 'c5',
  difficulty: 'medium',
  about: 'cost control and cost reduction',
  facts: CONTROL_FACTS,
  hints: ['One accepts the target; the other questions it.'],
});

// ---------------------------------------------------------------- c6: methods and techniques

type Method = 'job' | 'batch' | 'contract' | 'process' | 'service' | 'unit';

const METHODS: Record<Method, Category> = {
  job: { label: 'Job costing', means: 'Job costing finds the cost of each separate order made to a customer’s own requirements.' },
  batch: { label: 'Batch costing', means: 'Batch costing finds the cost of a group of identical articles made together and divides it by their number.' },
  contract: { label: 'Contract costing', means: 'Contract costing is for large works, mostly done at the customer’s site over a long period.' },
  process: { label: 'Process costing', means: 'Process costing is for goods that pass through a series of continuous stages.' },
  service: { label: 'Service (operating) costing', means: 'Service costing finds the cost of providing a service, such as a passenger-kilometre or a patient-day.' },
  unit: { label: 'Unit (output) costing', means: 'Unit costing divides the total cost of one uniform product, made in one operation, by the output.' },
};

export const methodTemplate = classifyTemplate({
  id: 'C01.method-from-business',
  conceptId: 'c6',
  difficulty: 'easy',
  cats: METHODS,
  ask: 'Which method of costing suits this business best?',
  hints: ['Separate orders, groups of identical articles, long site work, continuous stages, a service, or one uniform product?'],
  items: [
    item('A press prints wedding cards, each order to the customer’s own design.', 'job', 'batch', 'Each order is different, so the cost is found order by order.'),
    item('A workshop repairs vehicles, and each vehicle needs different work.', 'job', 'service', 'Every repair is a separate job with its own cost.'),
    item('An interior decorator furnishes one office at a time to each client’s taste within a few weeks.', 'job', 'contract', 'Each order is separate and short, so it is a job.'),
    item('A medicine maker produces 50,000 identical tablets at a time and then sets the machine for the next medicine.', 'batch', 'process', 'A group of identical articles made together is a batch.'),
    item('A toy factory makes 2,000 identical cars together, then 3,000 identical trains.', 'batch', 'job', 'The cost of each lot is divided by the number of toys in it.'),
    item('A builder puts up a bridge at the river site over three years.', 'contract', 'job', 'It is large, done at the site and takes a long time.'),
    item('A company lays 60 kilometres of highway for the State over two years.', 'contract', 'process', 'Long work at the customer’s site is costed contract by contract.'),
    item('Sugar passes from crushing to boiling to crystallising without a break.', 'process', 'unit', 'The product moves through continuous stages, each with its own cost.'),
    item('An oil refinery turns crude oil into finished products through connected stages.', 'process', 'batch', 'The output of one stage is the input of the next.'),
    item('A city bus company wants its cost per passenger-kilometre.', 'service', 'process', 'It sells a service, measured by a composite unit.'),
    item('A hospital wants its cost per patient-day.', 'service', 'job', 'It provides a service, measured by a composite unit.'),
    item('A quarry extracts one kind of stone in a single operation and divides its total cost by the tonnes raised.', 'unit', 'process', 'One uniform product from one operation needs only total cost divided by output.'),
  ],
});

type Technique = 'historical' | 'standard' | 'marginal' | 'absorption' | 'uniform';

const TECHNIQUES: Record<Technique, Category> = {
  historical: { label: 'Historical costing', means: 'Historical costing finds costs after they have been incurred.' },
  standard: { label: 'Standard costing', means: 'Standard costing sets costs in advance and studies the difference from actual cost.' },
  marginal: { label: 'Marginal costing', means: 'Marginal costing charges only variable costs to products.' },
  absorption: { label: 'Absorption costing', means: 'Absorption costing charges fixed as well as variable production costs to products.' },
  uniform: { label: 'Uniform costing', means: 'Uniform costing is the use of the same costing principles by several firms, so that they can compare.' },
};

export const techniqueTemplate = classifyTemplate({
  id: 'C01.technique-from-description',
  conceptId: 'c6',
  difficulty: 'medium',
  cats: TECHNIQUES,
  ask: 'Which technique of costing is this?',
  hints: ['Ask when the cost is found, which costs are charged to the product, and who else uses the same rules.'],
  items: [
    item('A firm finds the cost of an order only after the work is finished and all bills are in.', 'historical', 'absorption', 'Costs are found after they are incurred.'),
    item('A firm collects the actual costs of March in April; they come too late to change anything in March.', 'historical', 'standard', 'Past costs are found after the event, so they cannot control it.'),
    item('Before production, a firm fixes what a unit should cost, and later studies why the actual cost was different.', 'standard', 'historical', 'A predetermined cost is compared with the actual cost.'),
    item('A mill fixes 5 kg as the right quantity of yarn for a bedsheet and reports every variation from it.', 'standard', 'uniform', 'The norm is set in advance and variances from it are reported.'),
    item('A firm charges only variable costs to its products and sets the fixed costs of the period against total contribution.', 'marginal', 'absorption', 'Only variable costs are charged to products.'),
    item('To see how profit would change with volume, a firm separates fixed from variable cost and leaves fixed cost out of unit cost.', 'marginal', 'absorption', 'Keeping fixed cost apart from unit cost is marginal costing.'),
    item('Each unit made carries a share of factory rent as well as its own material and labour.', 'absorption', 'marginal', 'A share of fixed production cost is charged to each unit.'),
    item('Closing stock is valued to include a share of the fixed factory overheads.', 'absorption', 'marginal', 'Fixed production overheads enter stock values only when they are absorbed by units.'),
    item('Twelve sugar mills agree to classify and charge their costs by the same rules, so that they can compare results.', 'uniform', 'standard', 'Several firms use the same principles for comparison.'),
    item('An association of printers draws up one costing manual that all its members follow.', 'uniform', 'standard', 'Common principles across firms are uniform costing.'),
  ],
});

export const matchMethodsTemplate = matchTemplate({
  id: 'C01.match-methods',
  conceptId: 'c6',
  difficulty: 'complex',
  intro: 'Match each method or technique of costing with the description that fits it.',
  heads: ['Method or technique', 'Description'],
  hints: ['Fix the match you are sure of first; it removes some options.'],
  pairs: [
    ['Job costing', 'Cost of a separate order made to a customer’s requirements'],
    ['Batch costing', 'Cost of a lot of identical articles, divided by their number'],
    ['Contract costing', 'Cost of a large work at the customer’s site over a long time'],
    ['Process costing', 'Cost of each stage in continuous manufacture'],
    ['Service costing', 'Cost of a passenger-kilometre or a patient-day'],
    ['Unit costing', 'Total cost of one uniform product, divided by the output'],
    ['Standard costing', 'Cost set in advance and compared with actual cost'],
    ['Historical costing', 'Cost found after it has been incurred'],
    ['Marginal costing', 'Only variable costs charged to the product'],
    ['Uniform costing', 'The same costing principles used by several firms'],
  ],
});

// ---------------------------------------------------------------- c7: decisions

const DECISION_WRONG = {
  balance: err('The balance sheet of the whole business at the end of last year', 'Turned to the position of the whole business.', 'A balance sheet does not show the cost of a product, a part or an order.'),
  capital: err('The owner’s capital and drawings for the year', 'Turned to the owner’s account.', 'Capital and drawings say nothing about the cost of this choice.'),
  tax: err('The income tax paid by the business last year', 'Turned to a tax figure.', 'Income tax is a charge on the overall profit, not a cost of this choice.'),
  total: err('The total sales of the whole business last year', 'Used a figure for the whole business.', 'Total sales do not show what this choice costs or earns.'),
};

const D = DECISION_WRONG;
/** The tempting wrong choice of a scene: two figures that sound right, one of which does not change with the choice. */
const tempt = (text: string, mistake: string, why: string) => err(text, mistake, why, true);

export const decisionInformationTemplate = sceneTemplate({
  id: 'C01.information-for-a-decision',
  conceptId: 'c7',
  difficulty: 'medium',
  hints: ['Which figure would be different if the other choice were made?'],
  scenes: [
    { stem: 'Tungabhadra Tools makes a small spring and could buy it from a supplier instead. Which information does it need most?', correct: 'The cost it would save by not making the spring, and the supplier’s price', wrong: [tempt('The full cost of the spring with its share of factory rent, and the supplier’s price', 'Took costs that would go on as well.', 'The factory rent must be paid even if the spring is bought.'), err('The cost it would save by not making the spring, and the price of its finished tools', 'Compared the saving with the wrong price.', 'The choice is about the spring, so its own buying price is needed.'), D.balance, D.capital, D.tax], why: 'Making and buying are compared by setting the cost saved against the price to be paid.' },
    { stem: 'A hotel with empty rooms is asked for a low rate by a tour group in the off season. Which information does it need most?', correct: 'The extra cost of serving the group, and the rate offered', wrong: [tempt('The full cost of a room with its share of rent, and the rate offered', 'Took costs that do not change.', 'The rent of the building is the same whether the group comes or not.'), err('The normal room rate, and the rate offered', 'Compared two prices and no cost.', 'The rooms would stay empty, so the normal rate is not lost.'), D.balance, D.tax, D.total], why: 'The rooms are empty anyway, so the offer is judged by the extra revenue and the extra cost.' },
    { stem: 'Nilgiri Foods wonders whether to stop selling one of its five pickles. Which information does it need most?', correct: 'The revenue lost and the cost saved if that pickle is dropped', wrong: [tempt('The revenue lost and the full cost charged to that pickle', 'Took every cost charged to the product as saved.', 'Its share of factory rent and office costs would go on.'), err('The selling price of that pickle and the prices of the other four', 'Compared prices alone.', 'Prices do not show what is saved when the product stops.'), D.balance, D.total, D.tax], why: 'Dropping the product loses its revenue and saves only the costs that stop with it.' },
    { stem: 'Sutlej Sports Goods must quote for an order of 500 footballs. Which information does it need most?', correct: 'The estimated cost of the order, and the profit it wants to earn', wrong: [tempt('The price of the last order, and the profit that was earned on it', 'Relied on the last order.', 'Its quantity and its material prices may have been different.'), err('The estimated cost of the order, and the cost of advertising in the year', 'Left out the profit wanted.', 'A quotation adds the profit wanted to the cost of the order.'), D.balance, D.capital, D.tax], why: 'A quotation is an estimate of cost plus the profit wanted.' },
    { stem: 'Bhavani Mills has only 2,000 machine hours and two products that need them. Which information does it need most?', correct: 'What each product earns above its own cost for each machine hour', wrong: [tempt('What each product earns above its own cost for each unit sold', 'Ranked the products by the unit.', 'A unit that earns more may also take many more of the scarce hours.'), err('What price each product sells for in each of its markets', 'Looked at prices alone.', 'A high price may go with a high cost or with many machine hours.'), D.balance, D.total, D.tax], why: 'A limited resource goes first to the product that earns most from each unit of it.' },
    { stem: 'Chambal Castings plans to replace an old furnace with one that uses less power. Which information does it need most?', correct: 'The price of the new furnace, and the running costs it would save', wrong: [tempt('The price of the new furnace, and what the old one cost when bought', 'Gave weight to money already spent.', 'What the old furnace cost is the same whichever choice is made.'), err('The running costs of the new furnace, and the total sales of the year', 'Left out the outlay and the saving.', 'The price of the new furnace has to be set against what it saves.'), D.balance, D.capital, D.tax], why: 'The outlay is weighed against the savings; what the old furnace once cost cannot be changed now.' },
    { stem: 'Vaigai Garments wants to know whether a cut in price would pay if it sold more shirts. Which information does it need most?', correct: 'The extra units expected at the new price, and the variable cost of each', wrong: [tempt('The extra units expected at the new price, and the full cost of each', 'Charged fixed costs to the extra units.', 'Fixed costs do not rise with the extra shirts.'), err('The new price, and the number of shirts sold last year', 'Left out the extra units and their cost.', 'The cut can pay only through the extra shirts.'), D.balance, D.capital, D.tax], why: 'The extra shirts must bring in more than they cost, and enough to make up for the lower price on every shirt.' },
    { stem: 'A bus operator is thinking of a new route. Which information does it need most?', correct: 'The fares expected on the route, and the extra cost of running it', wrong: [tempt('The fares expected on the route, and its share of the depot’s rent', 'Took a cost that does not change.', 'The rent of the depot is the same with or without the route.'), err('The fares of the present routes, and the extra cost of the new one', 'Took the fares of other routes.', 'The new route must be judged by its own fares.'), D.balance, D.tax, D.capital], why: 'The route is worth running if its own fares exceed the cost it adds.' },
    { stem: 'Godavari Plastics may move its delivery work to an outside carrier. Which information does it need most?', correct: 'The delivery costs that would stop, and the carrier’s charge', wrong: [tempt('All the delivery costs, even those that go on, and the carrier’s charge', 'Took costs that would go on as saved.', 'A cost that must still be paid is not saved by using the carrier.'), err('The delivery costs that would stop, and the price of a new van', 'Left out the carrier’s charge.', 'The saving must be set against what the carrier asks.'), D.balance, D.capital, D.tax], why: 'Only the costs that would really stop can be set against the carrier’s charge.' },
  ],
});

const DECISION_FACTS: Fact[] = [
  fact('A lower price may be accepted for a while if it covers the extra cost of the order.', 'A price below full cost must be refused in every situation.', 'When capacity is idle, any price above the extra cost adds something towards fixed costs.'),
  fact('Money already spent and not recoverable should not affect a decision now.', 'Money already spent should be the main guide to a decision now.', 'It is the same whichever choice is made.'),
  fact('Cost data can help decide whether to make a part or to buy it.', 'Whether to make a part or to buy it can be decided from the balance sheet alone.', 'The choice turns on the cost saved and the price paid.'),
  fact('A price fixed without cost data may be too low to cover the cost.', 'A price fixed without cost data can never cause a loss.', 'Without the cost, nobody can tell whether the price leaves a profit.'),
  fact('Dropping a product saves only the costs that stop with it.', 'Dropping a product saves every cost that was charged to it.', 'Shared costs, such as factory rent, go on and must be borne by the other products.'),
  fact('Cost data support a decision, but the manager still has to weigh other matters such as quality.', 'Cost data settle every decision, so the manager need not look at anything else.', 'Quality, delivery and customers’ goodwill also count.'),
  fact('A product with the highest selling price is not always the most profitable.', 'The product with the highest selling price is always the most profitable.', 'Profit depends on the cost as well as the price.'),
  fact('Product-wise costs can show which product deserves more sales effort.', 'Only the total profit is needed to choose which product to push.', 'Total profit hides the differences between products.'),
];

export const decisionTfTemplate = tfTemplate({
  id: 'C01.tf-decisions',
  conceptId: 'c7',
  difficulty: 'medium',
  facts: DECISION_FACTS,
  hints: ['Ask what would change if the other choice were made.'],
});

export const wordTemplates: Template[] = [
  termTemplate,
  termFactsTemplate,
  termStatementsTemplate,
  objectiveTemplate,
  objectiveStatementsTemplate,
  objectiveTfTemplate,
  featureTemplate,
  differenceFactsTemplate,
  differenceStatementsTemplate,
  branchTemplate,
  branchFactsTemplate,
  branchStatementsTemplate,
  controlOrReductionTemplate,
  controlFactsTemplate,
  methodTemplate,
  techniqueTemplate,
  matchMethodsTemplate,
  decisionInformationTemplate,
  decisionTfTemplate,
] as Template[];
