/**
 * C03 word templates: classification of costs by nature (c1), traceability (c2), function (c3) and
 * behaviour (c4), normal, abnormal and controllable costs (c6), and costs for decisions (c7). The
 * terms follow the cost accounting standard on classification: material, employee cost, expenses.
 */
import type { Template } from '../api';
import {
  classifyTemplate,
  fact,
  factTemplate,
  item,
  matchTemplate,
  pickTemplate,
  statementsTemplate,
  tfTemplate,
  type Category,
  type Fact,
} from './costing.shared';

// ---------------------------------------------------------------- c1: by nature of expense

type Nature = 'material' | 'employee' | 'expense';

export const natureTemplate = pickTemplate<Nature>({
  id: 'C03.nature-of-expense',
  conceptId: 'c1',
  difficulty: 'easy',
  cats: {
    material: { label: 'Material cost', means: 'Material cost is the cost of goods used up.' },
    employee: { label: 'Employee cost', means: 'Employee cost is all that is paid or given to employees for their work.' },
    expense: { label: 'Expenses', means: 'Expenses are costs other than material and employee cost.' },
  },
  asks: {
    material: 'Costs are being classified by nature. Which of these is a material cost?',
    employee: 'Costs are being classified by nature. Which of these is an employee cost?',
    expense: 'Costs are being classified by nature. Which of these comes under expenses?',
  },
  hints: ['Is it paid for goods used, for the work of employees, or for something else?'],
  items: [
    item('Cotton used by a weaving mill', 'material', 'expense', 'Goods used up are material.'),
    item('Lubricating oil for machines', 'material', 'expense', 'Oil is a material, even though it does not go into the product.'),
    item('Cartons used to pack the product', 'material', 'expense', 'Packing goods are a material.'),
    item('Spare parts drawn from the stores', 'material', 'expense', 'Goods drawn from stores are material.'),
    item('Bonus paid to machine operators', 'employee', 'expense', 'A bonus is paid to employees for their work.'),
    item('Employer’s contribution to the provident fund', 'employee', 'expense', 'Benefits given to employees are part of employee cost.'),
    item('Salary of the factory accountant', 'employee', 'expense', 'Salaries are employee cost, whether or not the person works on the product.'),
    item('Pay of workers for their annual leave', 'employee', 'expense', 'Leave pay is a benefit to employees.'),
    item('Rent of the factory', 'expense', 'material', 'It is neither material nor employee cost.'),
    item('Hire of a crane for a week', 'expense', 'employee', 'Hiring equipment is neither material nor employee cost.'),
    item('Royalty paid for using a patent', 'expense', 'material', 'It is neither material nor employee cost.'),
    item('Bill of an outside firm for polishing parts', 'expense', 'employee', 'The work is bought as a service; the polishers are not the firm’s employees.'),
  ],
});

type Basis = 'nature' | 'trace' | 'function' | 'behaviour' | 'process';

const BASES: Record<Basis, Category> = {
  nature: { label: 'Nature of expense', means: 'Nature of expense gives material cost, employee cost and expenses.' },
  trace: { label: 'Traceability to a cost object', means: 'Traceability gives direct and indirect costs.' },
  function: { label: 'Function', means: 'Function gives production, administration, selling, distribution, and research and development costs.' },
  behaviour: { label: 'Behaviour', means: 'Behaviour gives fixed, variable and semi-variable costs.' },
  process: { label: 'Nature of production process', means: 'The production process gives job, batch, contract, process and joint costs.' },
};

export const basisTemplate = classifyTemplate({
  id: 'C03.basis-of-classification',
  conceptId: 'c1',
  difficulty: 'easy',
  version: 2,
  cats: BASES,
  ask: 'On what basis have the costs been classified?',
  hints: ['What question does the grouping answer: what kind of cost, for which product, for what work, or how it moves with output?'],
  items: [
    item('A report has three columns: material cost, employee cost and expenses.', 'nature', 'trace', 'These are the three natures of expense.'),
    item('A clerk separates the cost of goods used, the cost of people and all other costs.', 'nature', 'function', 'Goods, people and other costs are the three natures of expense.'),
    item('Costs that can be charged straight to a product are listed apart from those that cannot.', 'trace', 'behaviour', 'The test is whether the cost can be traced to the product.'),
    item('A furniture maker separates direct costs from indirect costs.', 'trace', 'nature', 'Direct and indirect describe whether a cost can be traced to a cost object.'),
    item('Costs are grouped under production, administration, selling and distribution.', 'function', 'nature', 'Each group is a function of the business.'),
    item('A company wants to know what its sales office costs and what its deliveries cost.', 'function', 'trace', 'Selling and distribution are functions.'),
    item('Costs are grouped by whether they rise with output, stay the same, or do some of both.', 'behaviour', 'trace', 'The test is how the cost moves when output changes.'),
    item('Before fixing next month’s budget, a manager separates fixed costs from variable costs.', 'behaviour', 'function', 'Fixed and variable describe behaviour.'),
    item('Costs are collected separately for each batch, each contract and each continuous process.', 'process', 'function', 'The grouping follows the way in which the work is done.'),
    item('A refinery finds the common cost of two products that come out of one process, before they separate.', 'process', 'behaviour', 'A joint cost arises from the nature of the process.'),
    item('A dairy works out the joint cost of cream and skimmed milk, up to the point where the two separate.', 'process', 'function', 'A joint cost arises because one process gives several products.'),
  ],
});

export const matchClassTemplate = matchTemplate({
  id: 'C03.match-cost-and-example',
  conceptId: 'c1',
  difficulty: 'complex',
  intro: 'A factory makes wooden tables. Match each kind of cost with its best example.',
  heads: ['Kind of cost', 'Example'],
  hints: ['Fix the pair you are sure of first; it removes some options.'],
  pairs: [
    ['Direct material cost', 'Timber for the table tops'],
    ['Direct employee cost', 'Piece wages of the carpenters'],
    ['Direct expenses', 'Design fee for one special order'],
    ['Production overhead', 'Oil for the sawing machines'],
    ['Administration cost', 'Rent of the head office'],
    ['Selling cost', 'Newspaper advertisement'],
    ['Distribution cost', 'Fuel for the delivery van'],
    ['Research cost', 'Search for a new kind of glue'],
    ['Abnormal cost', 'Timber lost in a fire'],
    ['Semi-variable cost', 'Telephone rent plus call charges'],
  ],
});

// ---------------------------------------------------------------- c2: direct and indirect

type Trace = 'dm' | 'de' | 'dx' | 'in';

const TRACE: Record<Trace, Category> = {
  dm: { label: 'Direct material cost', means: 'Direct material can be traced to the product or order without undue effort.' },
  de: { label: 'Direct employee cost', means: 'Direct employee cost is for work done on the product or order itself.' },
  dx: { label: 'Direct expenses', means: 'Direct expenses are other costs incurred for one particular product or order.' },
  in: { label: 'Indirect cost (overhead)', means: 'An indirect cost is shared, or is too small to be worth tracing to one product.' },
};

export const traceTemplate = classifyTemplate({
  id: 'C03.direct-or-indirect',
  conceptId: 'c2',
  difficulty: 'easy',
  cats: TRACE,
  ask: 'How is this cost classified?',
  hints: ['Can the cost be traced to the product or order easily? If so, is it goods, work or something else?'],
  items: [
    item('A tailoring firm is costing a lot of shirts. The cloth cut for that lot.', 'dm', 'in', 'The cloth goes into the shirts and is easily measured for the lot.'),
    item('A cycle maker is costing one model. Tyres bought for that model.', 'dm', 'dx', 'Parts bought for the product are direct material.'),
    item('A pickle maker is costing its mango pickle. The jars in which it is filled.', 'dm', 'in', 'The first packing, without which the pickle cannot be sold, is direct material.'),
    item('A tailoring firm is costing a lot of shirts. Wages of the tailors who stitch that lot.', 'de', 'in', 'The work is done on the shirts themselves.'),
    item('A printer is costing one order. Wages of the operator for the hours spent on that order.', 'de', 'dx', 'The hours are recorded for the order.'),
    item('A builder is costing one house. Pay of the masons who work only on that house.', 'de', 'in', 'The pay belongs wholly to that house.'),
    item('A builder is costing one house. Hire of a crane used only for that house.', 'dx', 'in', 'It is not material or wages, but it is incurred for that house alone.'),
    item('A publisher is costing one book. Royalty paid to its writer on each copy.', 'dx', 'in', 'It is incurred for that book alone.'),
    item('A machine maker is costing a special order. Fee for a drawing made only for that order.', 'dx', 'in', 'It is incurred for that order alone.'),
    item('A tailoring firm is costing a lot of shirts. Sewing thread, too small in value to measure for each lot.', 'in', 'dm', 'It is not worth tracing, so it is treated as indirect material.'),
    item('A furniture maker is costing one table. Wages of the supervisor who looks after the whole workshop.', 'in', 'de', 'The supervisor serves all the products.'),
    item('A printer is costing one order. Rent of the building in which all orders are printed.', 'in', 'dx', 'The rent is shared by all orders.'),
  ],
});

const TRACE_FACTS: Fact[] = [
  fact('Whether a cost is direct depends on the cost object being costed.', 'A cost that is direct for one cost object is direct for every cost object.', 'A supervisor’s pay is direct for the department but indirect for one of its many products.'),
  fact('A material used in tiny amounts may be treated as indirect even though it goes into the product.', 'Every material that goes into the product must be treated as direct.', 'Nails or thread cost more to trace than the detail is worth.'),
  fact('Direct material, direct employee cost and direct expenses together make up prime cost.', 'Direct and indirect material together make up prime cost.', 'Prime cost holds only direct costs, of all three natures.'),
  fact('Indirect material, indirect employee cost and indirect expenses together make up overheads.', 'Overheads are made up of expenses only and never include material or wages.', 'Oil and a watchman’s pay are overheads too.'),
  fact('Hire of a machine for one particular order is a direct expense.', 'Hire of a machine for one particular order is a production overhead.', 'It is incurred for that order alone.'),
  fact('Wages of a factory cleaner are an indirect employee cost.', 'Wages of a factory cleaner are a direct employee cost.', 'The cleaner does not work on any one product.'),
  fact('Primary packing, without which the product cannot be sold or handled, is a production cost.', 'Primary packing, without which the product cannot be sold or handled, is a selling cost.', 'A tube holds the toothpaste itself, so it is part of making the product ready.'),
  fact('Extra packing used only to send goods to customers is a distribution cost.', 'Extra packing used only to send goods to customers is a direct material cost.', 'It is needed for transport, after the product is complete.'),
  fact('Classification by function groups costs by the kind of work for which they are incurred.', 'Classification by function groups costs by how they change with output.', 'How a cost changes with output is its behaviour.'),
  fact('One item of cost can be classified in several ways at the same time.', 'One item of cost can belong to only one classification.', 'Timber is a material cost by nature, direct by traceability, a production cost by function and variable by behaviour.'),
  fact('A joint cost is incurred for two or more products together, before they separate.', 'A joint cost is incurred for one product alone, after it separates from the others.', 'Milk is bought once for both the cream and the skimmed milk that come out of it.'),
  fact('A period cost, such as advertising, is charged to the profit of the period in which it is incurred.', 'A period cost, such as advertising, is carried in the value of unsold stock.', 'Only the cost of making the goods stays with them until they are sold.'),
  fact('Material used in making goods is a product cost.', 'Material used in making goods is a period cost.', 'It becomes part of the cost of the goods, and stays in stock until they are sold.'),
];

export const traceStatementsTemplate = statementsTemplate({
  id: 'C03.statements-direct-and-function',
  conceptId: 'c2',
  difficulty: 'complex',
  version: 2,
  about: 'direct, indirect, joint and period costs, and functions',
  facts: TRACE_FACTS,
  hints: ['Ask what is being costed before calling a cost direct.', 'Judge each statement by itself first.'],
});

// ---------------------------------------------------------------- c3: by function

type Func = 'production' | 'administration' | 'selling' | 'distribution' | 'research';

const FUNCS: Record<Func, Category> = {
  production: { label: 'Production cost', means: 'Production cost runs from the supply of material to the primary packing of the product.' },
  administration: { label: 'Administration cost', means: 'Administration cost is for general management of the business, not for making, selling or delivering.' },
  selling: { label: 'Selling cost', means: 'Selling cost is incurred to create demand and win orders.' },
  distribution: { label: 'Distribution cost', means: 'Distribution cost is for storing the finished product and carrying it to customers.' },
  research: { label: 'Research and development cost', means: 'Research and development cost is for finding and bringing in new or better products and methods.' },
};

const FUNCTION_ITEMS = [
  item('Power used by the machines in the workshop', 'production', 'administration', 'The machines make the product.'),
  item('Wages of the foreman in the assembly shop', 'production', 'administration', 'The foreman supervises the making of the product.'),
  item('Tubes into which toothpaste is filled', 'production', 'distribution', 'Primary packing is the last step of production.'),
  item('Repairs of factory machines', 'production', 'administration', 'The machines make the product.'),
  item('Rent of the head office', 'administration', 'production', 'The head office manages the whole business.'),
  item('Audit fee for the annual accounts', 'administration', 'selling', 'It belongs to the general running of the business.'),
  item('Salaries of the staff who keep the accounts', 'administration', 'selling', 'Keeping accounts is part of general management.'),
  item('Commission paid to salespeople', 'selling', 'distribution', 'It is paid for winning orders.'),
  item('Advertisement on a local radio station', 'selling', 'distribution', 'It is meant to create demand.'),
  item('Rent of the showroom', 'selling', 'administration', 'The showroom helps to win orders.'),
  item('Free samples given to shopkeepers', 'selling', 'distribution', 'Samples are meant to create demand.'),
  item('Fuel for the vans that deliver to customers', 'distribution', 'selling', 'It is for carrying finished goods to customers.'),
  item('Rent of the godown for finished goods', 'distribution', 'production', 'It is for keeping finished goods until they are sent out.'),
  item('Wooden crates used only to send goods to distant buyers', 'distribution', 'production', 'Packing for transport comes after production.'),
  item('Tests to find a cheaper substitute for copper', 'research', 'production', 'It is a search for a new material.'),
  item('Trial runs of a new model before regular production starts', 'research', 'production', 'Work done up to the start of regular production of a new product is development.'),
];

export const functionTemplate = classifyTemplate({
  id: 'C03.function-of-cost',
  conceptId: 'c3',
  difficulty: 'easy',
  cats: FUNCS,
  ask: 'Under which function does this cost fall?',
  hints: ['Is it for making, managing, winning orders, delivering, or finding something new?'],
  items: FUNCTION_ITEMS.map((i) => ({ ...i, text: `${i.text}.` })),
});

export const functionPickTemplate = pickTemplate<Func>({
  id: 'C03.example-of-a-function',
  conceptId: 'c3',
  difficulty: 'medium',
  cats: FUNCS,
  asks: {
    production: 'Which of these is a production cost?',
    administration: 'Which of these is an administration cost?',
    selling: 'Which of these is a selling cost?',
    distribution: 'Which of these is a distribution cost?',
  },
  hints: ['Selling wins the order; distribution delivers the goods.'],
  items: FUNCTION_ITEMS,
});

// ---------------------------------------------------------------- c4: behaviour

type Behaviour = 'fixed' | 'variable' | 'semi';

export const behaviourTemplate = pickTemplate<Behaviour>({
  id: 'C03.behaviour-of-cost',
  conceptId: 'c4',
  difficulty: 'easy',
  cats: {
    fixed: { label: 'Fixed cost', means: 'A fixed cost stays the same in total when output changes.' },
    variable: { label: 'Variable cost', means: 'A variable cost changes in total in line with output.' },
    semi: { label: 'Semi-variable cost', means: 'A semi-variable cost has a fixed part and a variable part.' },
  },
  asks: {
    fixed: 'Within the usual range of output, which of these is a fixed cost?',
    variable: 'Within the usual range of output, which of these is a variable cost?',
    semi: 'Within the usual range of output, which of these is a semi-variable cost?',
  },
  hints: ['What would the total be if output were nil, and what if it doubled?'],
  items: [
    item('Monthly rent of the factory', 'fixed', 'semi', 'The rent is the same whatever the output.'),
    item('Yearly insurance of the building', 'fixed', 'semi', 'The premium does not depend on output.'),
    item('Salary of the works manager', 'fixed', 'variable', 'The salary is the same whatever the output.'),
    item('Straight-line depreciation of the factory shed', 'fixed', 'variable', 'The same amount is charged every year.'),
    item('Timber used in making chairs', 'variable', 'semi', 'Twice the chairs need twice the timber.'),
    item('Wages paid at a rate for each piece', 'variable', 'fixed', 'More pieces mean more wages.'),
    item('Royalty of ₹ 5 on each unit made', 'variable', 'semi', 'The total rises by ₹ 5 with every unit.'),
    item('One carton for each unit packed', 'variable', 'fixed', 'The number of cartons follows the output.'),
    item('Phone bill with a monthly rental and a charge for each call', 'semi', 'variable', 'The rental is fixed and the calls vary.'),
    item('Power bill with a fixed charge and a rate for each unit used', 'semi', 'variable', 'One part is fixed and the other follows use.'),
    item('Pay of a salesperson: a salary and a commission on sales', 'semi', 'fixed', 'The salary is fixed and the commission varies.'),
    item('Van hire: a sum each month and a rate for each kilometre', 'semi', 'fixed', 'The monthly sum is fixed and the rest follows the distance.'),
  ],
});

const BEHAVIOUR_FACTS: Fact[] = [
  fact('Fixed cost per unit falls when output rises.', 'Fixed cost per unit stays the same when output rises.', 'The same total is spread over more units.'),
  fact('Variable cost per unit stays the same when output changes.', 'Variable cost per unit falls steadily when output rises.', 'It is the total variable cost that changes with output.'),
  fact('Total fixed cost stays the same within the usual range of output.', 'Total fixed cost rises in line with output.', 'Rent does not depend on the number of units made.'),
  fact('Total variable cost rises in proportion to output.', 'Total variable cost stays the same whatever the output.', 'Each unit adds the same amount.'),
  fact('A semi-variable cost is not nil even when output is nil.', 'A semi-variable cost is nil when output is nil.', 'Its fixed part is still payable.'),
  fact('A fixed cost may still change over time, for example when the rent is raised.', 'A fixed cost can never change, even over many years.', '“Fixed” means that it does not depend on output, not that it is frozen for ever.'),
  fact('When output doubles, a semi-variable cost rises but does not double.', 'When output doubles, a semi-variable cost also doubles.', 'Only its variable part doubles.'),
  fact('Total cost per unit falls as output rises, because fixed cost is spread over more units.', 'Total cost per unit rises as output rises, because more is spent in total.', 'Variable cost per unit is steady while fixed cost per unit falls.'),
  fact('Direct material is usually a variable cost.', 'Direct material is usually a fixed cost.', 'Each unit needs its own material.'),
];

export const behaviourFactsTemplate = factTemplate({
  id: 'C03.true-about-behaviour',
  conceptId: 'c4',
  difficulty: 'medium',
  about: 'fixed, variable and semi-variable costs, within the usual range of output,',
  facts: BEHAVIOUR_FACTS,
  hints: ['Keep “in total” and “per unit” apart.'],
});

export const behaviourStatementsTemplate = statementsTemplate({
  id: 'C03.statements-behaviour',
  conceptId: 'c4',
  difficulty: 'complex',
  about: 'how costs behave within the usual range of output',
  facts: BEHAVIOUR_FACTS,
  hints: ['Keep “in total” and “per unit” apart.', 'Try a rent of ₹ 10,000 with 100 units and with 200 units.'],
});

// ---------------------------------------------------------------- c6: normal, abnormal, controllable

export const abnormalTemplate = pickTemplate<'normal' | 'abnormal'>({
  id: 'C03.normal-or-abnormal',
  conceptId: 'c6',
  difficulty: 'easy',
  cats: {
    normal: { label: 'Normal cost', means: 'A normal cost is expected at the usual level of output and conditions.' },
    abnormal: { label: 'Abnormal cost', means: 'An abnormal cost arises from something irregular and unexpected.' },
  },
  asks: {
    normal: 'Which of these is a normal cost of production?',
    abnormal: 'Which of these is an abnormal cost?',
  },
  hints: ['Would the manager have expected it in an ordinary month?'],
  items: [
    item('Cloth lost as cuttings when shirts are cut to pattern', 'normal', 'abnormal', 'Some cuttings are expected in every lot.'),
    item('Loss in weight of grain on drying, within the usual limit', 'normal', 'abnormal', 'It is expected and within the limit.'),
    item('Wages for the time taken to set up machines between jobs', 'normal', 'abnormal', 'Setting up is part of the ordinary work.'),
    item('Wages for the short tea break in each shift', 'normal', 'abnormal', 'It happens every day and is planned.'),
    item('Spirit that evaporates within the expected 1%', 'normal', 'abnormal', 'It is expected in the process.'),
    item('Material destroyed by a fire in the stores', 'abnormal', 'normal', 'A fire is irregular and unexpected.'),
    item('Wages for four days lost in a sudden power failure', 'abnormal', 'normal', 'Such a long stoppage is not expected.'),
    item('Copper stolen from the yard', 'abnormal', 'normal', 'Theft is irregular and unexpected.'),
    item('Units scrapped because of a wrong drawing', 'abnormal', 'normal', 'The error is not a part of ordinary working.'),
    item('Stock spoiled when a flood entered the godown', 'abnormal', 'normal', 'A flood is irregular and unexpected.'),
  ],
});

const CONTROL_FACTS: Fact[] = [
  fact('An abnormal cost is kept out of the cost of the product.', 'An abnormal cost is spread over the good units of the product.', 'It would distort the product’s cost, so it is charged to the costing profit and loss account.'),
  fact('A normal loss is borne by the good units.', 'A normal loss is charged to the costing profit and loss account.', 'It is an expected part of making the product.'),
  fact('Whether a cost is controllable depends on whose authority is considered.', 'A cost is controllable or not in itself, whoever is in charge.', 'A foreman cannot change the factory rent, but the directors can choose another building.'),
  fact('A foreman can usually control the amount of material wasted in the shop.', 'A foreman can usually control the rent of the factory building.', 'Waste depends on supervision in the shop; the rent is settled at a higher level.'),
  fact('A cost that cannot be controlled this month may be controllable over a longer time.', 'A cost that cannot be controlled this month can never be controlled.', 'A lease can be ended or changed when it falls due.'),
  fact('A manager’s report should separate controllable from uncontrollable costs.', 'A manager’s report should blame the manager for every cost of the department.', 'People can answer only for what they can influence.'),
  fact('An abnormal cost may still be a sign that something needs attention.', 'An abnormal cost can be ignored, because it is left out of product cost.', 'It is reported separately so that managers can act on its cause.'),
  fact('A normal cost is one expected at the usual level of output.', 'A normal cost is the lowest cost ever recorded.', '“Normal” means expected under usual conditions, not the best ever.'),
];

export const controlFactsTemplate = factTemplate({
  id: 'C03.true-normal-and-controllable',
  conceptId: 'c6',
  difficulty: 'medium',
  about: 'normal, abnormal and controllable costs',
  facts: CONTROL_FACTS,
  hints: ['Normal: expected. Controllable: by whom, and within what time?'],
});

// ---------------------------------------------------------------- c7: costs for decisions

type Relevance = 'sunk' | 'opportunity' | 'pocket' | 'differential';

const RELEVANCE: Record<Relevance, Category> = {
  sunk: { label: 'Sunk cost', means: 'A sunk cost has already been incurred and cannot be changed by any decision now.' },
  opportunity: { label: 'Opportunity cost', means: 'An opportunity cost is the benefit given up by not taking the best alternative.' },
  pocket: { label: 'Out-of-pocket cost', means: 'An out-of-pocket cost needs a payment of cash to outsiders.' },
  differential: { label: 'Differential cost', means: 'A differential cost is the change in total cost between two choices or levels of output.' },
};

export const relevanceTemplate = classifyTemplate({
  id: 'C03.costs-for-decisions',
  conceptId: 'c7',
  difficulty: 'medium',
  cats: RELEVANCE,
  ask: 'Which cost concept does this describe?',
  hints: ['Already spent, given up, paid in cash, or the gap between two totals?'],
  items: [
    item('₹ 90,000 paid last year for a special tool that now has no use and no resale value.', 'sunk', 'pocket', 'The money is gone whatever is decided.'),
    item('The fee already paid for a market survey, when the firm is deciding whether to launch the product.', 'sunk', 'differential', 'The fee has been paid and is the same whether or not the product is launched.'),
    item('Money spent in the past that no decision can bring back.', 'sunk', 'opportunity', 'That is what sunk means.'),
    item('The rent a firm could earn by letting a hall that it uses for its own store.', 'opportunity', 'pocket', 'Using the hall means giving up the rent.'),
    item('The profit given up on Order B when the only free machine is used for Order A.', 'opportunity', 'differential', 'It is the benefit of the best alternative given up.'),
    item('The value of the best choice that was not taken.', 'opportunity', 'sunk', 'That is the meaning of opportunity cost.'),
    item('The part of the cost of a trip that must be paid in cash to outsiders, leaving out depreciation of the firm’s own lorry.', 'pocket', 'opportunity', 'Cash has to be paid; depreciation needs no payment.'),
    item('Cost that needs a cash payment, as against depreciation, which needs none.', 'pocket', 'sunk', 'The test is whether cash goes out.'),
    item('The rise in total cost when monthly output goes up from 5,000 to 6,000 units.', 'differential', 'pocket', 'It is the change in total cost between two levels of output.'),
    item('The difference between the total cost of working one shift and the total cost of working two.', 'differential', 'opportunity', 'Two totals are compared and the gap is taken.'),
  ],
});

const DECISION_FACTS: Fact[] = [
  fact('A cost is relevant to a decision only if it will differ between the choices.', 'A cost is relevant to a decision only if it is large.', 'A large cost that is the same either way does not affect the choice.'),
  fact('A sunk cost is not relevant to a decision.', 'A sunk cost is the most important cost in a decision.', 'It has been incurred already and cannot be changed.'),
  fact('An opportunity cost is relevant to a decision, although it is not entered in the books.', 'An opportunity cost is not relevant to a decision, because it is not entered in the books.', 'Giving up an income is as real as paying a cost.'),
  fact('Depreciation is not an out-of-pocket cost.', 'Depreciation is an out-of-pocket cost.', 'No cash is paid when depreciation is charged.'),
  fact('Relevant costs are future costs.', 'Relevant costs are past costs.', 'A decision can change only what has not yet happened.'),
  fact('A variable cost is usually relevant to a decision about extra output.', 'A variable cost is never relevant to a decision about extra output.', 'Extra units add extra variable cost.'),
  fact('Interest on the owner’s own capital is a notional cost.', 'Interest on the owner’s own capital is an out-of-pocket cost.', 'No cash is paid to an outsider.'),
  fact('A fixed cost that will stop if a product is dropped is relevant to that decision.', 'No fixed cost can ever be relevant to a decision.', 'What matters is whether the cost changes, not whether it is called fixed.'),
];

export const decisionTfTemplate = tfTemplate({
  id: 'C03.tf-costs-for-decisions',
  conceptId: 'c7',
  difficulty: 'medium',
  facts: DECISION_FACTS,
  hints: ['Will the amount be different if the other choice is made?'],
});

export const wordTemplates: Template[] = [
  natureTemplate,
  basisTemplate,
  matchClassTemplate,
  traceTemplate,
  traceStatementsTemplate,
  functionTemplate,
  functionPickTemplate,
  behaviourTemplate,
  behaviourFactsTemplate,
  behaviourStatementsTemplate,
  abnormalTemplate,
  controlFactsTemplate,
  relevanceTemplate,
  decisionTfTemplate,
] as Template[];
