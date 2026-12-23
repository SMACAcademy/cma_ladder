/**
 * C13 word templates: the standards as a family (c1), capacity (c2), material and packing (c3), employees
 * and direct expenses (c4), overheads (c5), utilities and repairs (c6), cost of production and transport
 * (c7), and the rules that run through all of them (c8). Every bank is our own wording of present rules.
 */
import type { Template } from '../api';
import { twoMarks } from './C10.shared';
import { named, pairs } from './C13.shared';
import { classifyTemplate, fact, factTemplate, item, matchTemplate, statementsTemplate, tfTemplate, type Category, type Fact } from './costing.shared';

// ---------------------------------------------------------------- c1

const std = (n: number, means: string): Category => ({ label: named(n), means });

const which = classifyTemplate({
  id: 'C13.which-standard',
  conceptId: 'c1',
  difficulty: 'easy',
  cats: {
    s2: std(2, 'CAS 2 is about how much a plant can make: installed, practical, normal and actual capacity.'),
    s3: std(3, 'CAS 3 is about the indirect costs of making goods or running a service.'),
    s5: std(5, 'CAS 5 is about the average cost of moving goods, inward and outward.'),
    s6: std(6, 'CAS 6 is about the value of material received, issued and used.'),
    s7: std(7, 'CAS 7 is about pay and benefits given for the service of employees.'),
    s8: std(8, 'CAS 8 is about power, steam, water and other inputs that do not enter the product.'),
    s9: std(9, 'CAS 9 is about material that holds, protects or carries the product.'),
    s10: std(10, 'CAS 10 is about expenses that can be traced to one cost object, other than material and pay.'),
    s11: std(11, 'CAS 11 is about the general management of the whole entity.'),
    s12: std(12, 'CAS 12 is about keeping an asset in working order or bringing it back to it.'),
  },
  ask: 'Which standard deals with this question first of all?',
  hints: ['Name the kind of cost, then the standard.'],
  items: [
    item('How should a firm treat the time a machine loses to planned servicing when it fixes what the plant can really make?', 's2', 's12', 'Practical capacity is installed capacity less such unavoidable stoppages.'),
    item('Which years should be averaged to find the normal output of a mill?', 's2', 's3', 'Normal capacity is fixed under the standard on capacity.'),
    item('On what volume are the fixed indirect costs of a machine shop charged to products?', 's3', 's11', 'Absorption of production overheads belongs here. Capacity itself is found under CAS 2.'),
    item('By which measure should the rent of a factory be shared among its shops?', 's3', 's11', 'Factory rent is a production overhead, and its sharing follows the standard on such overheads.'),
    item('Three depots receive goods over different distances. What freight should a tonne bear?', 's5', 's6', 'Freight is equalised by a weighted average.'),
    item('Does demurrage enter the average cost of carrying goods to a depot?', 's5', 's9', 'Demurrage and detention charges are left out of the cost of transportation.'),
    item('Is customs duty that will not be refunded added to the value of imported copper?', 's6', 's5', 'Receipts of material are valued at purchase price with duties that are not refunded.'),
    item('Some oil evaporates normally before it reaches the works. Who bears that loss?', 's6', 's9', 'The good quantity bears a normal loss of material.'),
    item('Workers live in houses for which the firm charges a low rent. What is their cost to the firm?', 's7', 's11', 'Benefits to employees are taken at their full cost, less what is recovered.'),
    item('A firm pays a large sum for voluntary retirement. In which years is it charged?', 's7', 's12', 'Separation cost is spread over the period that benefits.'),
    item('A diesel generator is kept ready in case the supply fails. Where does its upkeep go?', 's8', 's12', 'The cost of keeping a stand-by utility ready is a part of the cost of utilities.'),
    item('At what cost is steam sent from the boiler house to a sister unit?', 's8', 's3', 'Steam is a utility, and the cost of sending it to another unit is added.'),
    item('Is a blister strip for tablets charged to production or to distribution?', 's9', 's6', 'It is primary packing, and so a part of the cost of production.'),
    item('A crate goes out and comes back forty times. How much of its cost does one trip bear?', 's9', 's5', 'Reusable packing is charged by the number of uses expected.'),
    item('A mould is hired for one customer’s order. How is the hire charged?', 's10', 's12', 'Hire for a particular job can be traced to that job.'),
    item('A design fee is paid once, for a product that will be made over many years. How is it spread?', 's10', 's7', 'One-time direct expenses are spread over the estimated output or benefit.'),
    item('How does a group share the cost of its legal department among its divisions?', 's11', 's10', 'It is a cost of managing the entity as a whole.'),
    item('Office software is bought for five years of use. How much does one year bear?', 's11', 's8', 'Software of the administration is spread over its useful life.'),
    item('A furnace is overhauled once in four years. How is the bill charged?', 's12', 's7', 'A major overhaul is spread on a rational basis.'),
    item('A contractor repairs a crane on our premises and uses our spares. What did the job cost?', 's12', 's10', 'The contractor’s bill and our own resources are added together.'),
  ],
});

const numbers = matchTemplate({
  id: 'C13.match-number-and-title', conceptId: 'c1', difficulty: 'easy',
  intro: 'Match each Cost Accounting Standard with its subject.',
  heads: ['Standard', 'Subject'],
  hints: ['CAS 1 to 5 set the frame. CAS 6 to 12 follow the cost sheet: material, employees, utilities, packing, direct expenses, administration, repairs.'],
  pairs: pairs(1, 12),
});

const FAMILY: Fact[] = [
  fact('The standards aim at uniform and consistent ways of finding cost.', 'The standards aim at the same cost for the same product in all firms.', 'The method is made uniform. The cost still depends on each firm’s efficiency and prices.'),
  fact('If a later law conflicts with a standard, the law prevails.', 'If a later law conflicts with a standard, the standard prevails.', 'A standard cannot override the law of the land.'),
  fact('The standards are written by the Cost Accounting Standards Board.', 'The standards are written by the Registrar of Companies.', 'The board drafts them, and the council of the cost accountants’ professional body issues them.'),
  fact('The Companies Act, 2013 lets the government call for cost records and cost audit.', 'The Companies Act, 2013 asks every company in India for a yearly cost audit.', 'Only the classes of companies named in the rules are covered.'),
  fact('Each standard also says what a cost statement has to disclose.', 'Each standard stops at the measurement of a cost.', 'Presentation and disclosure follow measurement and assignment in every standard.'),
  fact('Standards on elements of cost apply to statements that need attestation, and to others.', 'Standards on elements of cost apply only to statements that need no attestation.', 'Their scope takes in statements that a cost accountant has to certify.'),
  fact('The standards help users to compare the costs of units and of periods.', 'The standards replace the financial accounting standards in the annual accounts.', 'They are made for cost statements. The annual accounts follow their own standards.'),
  fact('The board weighs Indian law and practice, and looks at standards abroad.', 'The board adopts the standards of other countries word for word.', 'Local laws, usage and business conditions are taken into account.'),
  fact('CAS 4 now covers services and goods acquired, and not just goods used within the firm.', 'CAS 4 still covers only goods used within the firm that makes them.', 'It was rewritten after the Goods and Services Tax came in.'),
  fact('CAS 2 on capacity was last revised in 2024.', 'CAS 2 on capacity has not changed since 2015.', 'The version of 2024 took the place of the version of 2015.'),
];

const family = factTemplate({
  id: 'C13.true-about-the-standards', conceptId: 'c1', difficulty: 'medium', about: 'the Cost Accounting Standards', facts: FAMILY,
  hints: ['Ask what a standard can do: fix a method, not a figure, and not the law.'],
});

// ---------------------------------------------------------------- c2

const capacity = classifyTemplate({
  id: 'C13.which-capacity',
  conceptId: 'c2',
  difficulty: 'easy',
  cats: {
    installed: { label: 'Installed capacity', means: 'It is the most a plant can make by its specification or by an expert’s study.' },
    practical: { label: 'Practical (achievable) capacity', means: 'It is installed capacity less stoppages inside the plant that cannot be avoided.' },
    normal: { label: 'Normal capacity', means: 'It is the output achieved or achievable on average over several normal periods.' },
    utilised: { label: 'Actual capacity utilisation', means: 'It is the output of the period as a percentage of installed capacity.' },
    idle: { label: 'Idle capacity', means: 'It is the part of installed capacity that was not used.' },
    licensed: { label: 'Licensed capacity', means: 'It is the output for which an authority has given a licence.' },
  },
  ask: 'Which measure of capacity is this?',
  hints: ['Is it what the plant could make, does make, makes on average, or may make by law?'],
  items: [
    item('The maker of a press states that it can stamp 9,000 plates a day.', 'installed', 'practical', 'It comes from the technical specification of the machine.'),
    item('No manual can be found, so an engineer estimates the most a kiln can fire under ideal conditions.', 'installed', 'normal', 'An expert’s estimate takes the place of the specification.'),
    item('From the most a loom can weave, a mill deducts weekly holidays, planned servicing and set-up time.', 'practical', 'installed', 'Unavoidable stoppages inside the plant are taken off.'),
    item('A plant’s figure is lowered because its ageing machines are less efficient.', 'practical', 'idle', 'Loss of efficiency through age is an internal factor.'),
    item('A soap works averages its output of the last four ordinary years.', 'normal', 'practical', 'The average of several normal periods is normal capacity.'),
    item('A mill leaves out the year of a long strike and averages the others.', 'normal', 'utilised', 'Periods with abnormal events are left out of the average.'),
    item('A unit made 63,000 tins against a possible 90,000 and reports 70%.', 'utilised', 'normal', 'Output of the period is measured against installed capacity.'),
    item('The cost statement shows that 82% of what was installed was used this year.', 'utilised', 'idle', 'The standard asks for this percentage in the cost statement.'),
    item('A bottling line could fill 50,000 cases but filled 38,000. The gap of 12,000 is reported.', 'idle', 'utilised', 'It is installed capacity less actual use.'),
    item('Orders were few, so a third of the installed looms stood still.', 'idle', 'practical', 'Lack of orders does not lower the capacity; it leaves it unused.'),
    item('A distillery may by its permit produce no more than 6 lakh litres a year.', 'licensed', 'installed', 'The limit is set by an authority and not by the machines.'),
  ],
});

const CAPACITY: Fact[] = [
  fact('Actual capacity utilisation is stated as a percentage of installed capacity.', 'Actual capacity utilisation is stated as a percentage of normal capacity.', 'The standard fixes installed capacity as the base.'),
  fact('Practical capacity is not reduced for a lack of orders.', 'Practical capacity is reduced for a lack of orders.', 'Only unavoidable causes inside the plant are deducted. Orders are an outside factor.'),
  fact('Three to five normal years may be averaged to find normal capacity.', 'The best of the last ten years is taken as normal capacity.', 'Normal capacity is an average, and abnormal periods are left out of it.'),
  fact('A bottleneck in the line is considered in fixing installed capacity.', 'A bottleneck in the line is ignored in fixing installed capacity.', 'The slowest linked stage limits what the whole line can make.'),
  fact('Installed capacity is fixed again from the date on which machines are added.', 'Installed capacity stays the same until the end of the year in which machines are added.', 'Any addition, removal or change calls for a new assessment from that date.'),
  fact('Machines taken on lease are counted in finding capacity.', 'Machines taken on lease are left out in finding capacity.', 'They add to what the entity can make, and machines let out reduce it.'),
  fact('Sizes of one product are brought to equivalent units before capacity is stated.', 'Sizes of one product are added together as they are to state capacity.', 'A large size may take the time of several small ones.'),
  fact('Output above installed capacity is called excess capacity utilisation.', 'Output above installed capacity is called idle capacity.', 'Idle capacity arises when output is below installed capacity.'),
  fact('Goods made for us by others are disclosed apart from our own output.', 'Goods made for us by others are added to the output of our own plant.', 'Output made in-house and output bought from job workers are shown separately.'),
];

const capacityThree = statementsTemplate({
  id: 'C13.statements-capacity', conceptId: 'c2', difficulty: 'complex', about: 'capacity under CAS 2', facts: CAPACITY,
  hints: ['Ask for each: which base, which causes, which periods?'],
});

// ---------------------------------------------------------------- c3

const material = classifyTemplate({
  id: 'C13.treat-in-material-cost',
  conceptId: 'c3',
  difficulty: 'easy',
  cats: {
    add: { label: 'Added to the cost of the material', means: 'Costs of buying and bringing the material, and duties that are not refunded, are added.' },
    less: { label: 'Deducted from the cost of the material', means: 'Discounts on the price, refunds, tax credits, subsidies and recoveries are deducted.' },
    distribution: { label: 'Charged to distribution overheads', means: 'Material used only to store and move finished goods is a cost of distribution.' },
    out: { label: 'Kept out of the cost of the material', means: 'Finance cost, penalties, abnormal losses and later changes in exchange rates are kept out.' },
  },
  ask: 'How is this treated under the standards on material and packing?',
  hints: ['Did it help to bring the material in, reduce what was paid, carry finished goods, or do none of these?'],
  items: [
    item('Insurance of a cargo of resin on its way to the works.', 'add', 'out', 'It is directly linked with the purchase.'),
    item('Import duty on steel that will not be refunded.', 'add', 'less', 'A duty that is not refunded is really borne by the firm.'),
    item('Freight on butter paper that wraps toffees.', 'add', 'distribution', 'Butter paper is primary packing, and freight inward is a part of its cost.'),
    item('Trade discount allowed by a supplier of yarn.', 'less', 'out', 'The cost is the price really charged.'),
    item('A government subsidy on the purchase of organic manure used as a raw material.', 'less', 'out', 'A subsidy on a material reduces its cost.'),
    item('Tax on chemicals for which a full credit is available.', 'less', 'add', 'If it is in the invoice, it is taken out, because the credit gives it back.'),
    item('A carrier’s payment for a normal leakage on the way.', 'less', 'add', 'What is recovered reduces the cost of the good quantity.'),
    item('Corrugated boxes in which cartons of soap travel to dealers.', 'distribution', 'add', 'They are secondary packing.'),
    item('Wooden pallets used only for moving finished tins to depots.', 'distribution', 'out', 'They help to transport the goods, so they belong to distribution.'),
    item('Interest on a loan taken to buy cotton.', 'out', 'add', 'Finance cost never enters the cost of material.'),
    item('Demurrage paid because a wagon was unloaded late.', 'out', 'add', 'Demurrage, detention charges and penalties are kept out.'),
    item('Labels wasted because the wrong text was printed on them.', 'out', 'distribution', 'It is an abnormal loss of packing material, less any scrap value.'),
    item('A rise in the dollar between the purchase and the payment.', 'out', 'add', 'The rate on the date of the transaction is used. Later changes are left out.'),
  ],
});

// ---------------------------------------------------------------- c4

const people = classifyTemplate({
  id: 'C13.employee-cost-or-direct-expense',
  conceptId: 'c4',
  difficulty: 'easy',
  cats: {
    employee: { label: 'Employee cost of the year', means: 'It is pay or a benefit given for the service of employees in this year.' },
    direct: { label: 'Direct expense', means: 'It is traced to one cost object, and is neither material nor pay.' },
    admin: { label: 'Administrative overhead', means: 'It is a cost of managing the whole entity, and is not paid to an employee.' },
    out: { label: 'Kept out of the cost of the year', means: 'Payments for past years, penalties and abnormal costs are kept out.' },
  },
  ask: 'Where do the standards place this cost?',
  hints: ['Is the receiver an employee? Is it for this year? Can it be traced to one job or product?'],
  items: [
    item('Ex gratia paid to the workers in addition to their bonus.', 'employee', 'out', 'Bonus, and ex gratia in place of it or on top of it, are employee cost.'),
    item('Commission of a full-time director, fixed as a percentage of profit.', 'employee', 'admin', 'Pay of executive directors is employee cost, even if it depends on profit.'),
    item('Free bus service for the factory staff.', 'employee', 'admin', 'Benefits in kind are employee cost, taken at what they cost the firm.'),
    item('The firm’s contribution to the provident fund of its workers.', 'employee', 'out', 'It is a part of what the firm gives for their service.'),
    item('Royalty for each copy of a game that is made.', 'direct', 'admin', 'It is linked with each unit of one product.'),
    item('Travel of an engineer to the site of one customer’s contract.', 'direct', 'employee', 'Travelling for a particular job is an expense of that job.'),
    item('Hire of a special crane for one bridge.', 'direct', 'admin', 'The equipment is hired for one job only.'),
    item('Software written only for the order of one customer.', 'direct', 'admin', 'It can be traced to that order.'),
    item('Sitting fees of a director who takes no part in daily management.', 'admin', 'employee', 'A non-executive director is not an employee, so the fee is an administrative overhead.'),
    item('Fee of a law firm for general advice to the company.', 'admin', 'direct', 'It serves the whole entity.'),
    item('Wages of an earlier year, now paid after a tribunal’s order.', 'out', 'employee', 'Pay for a past period is not employee cost of this year.'),
    item('Fine for breaking a labour law.', 'out', 'employee', 'Penalties never enter employee cost.'),
    item('Wages paid while the works was shut by a lockout.', 'out', 'employee', 'It is abnormal idle time.'),
  ],
});

// ---------------------------------------------------------------- c5

const OVERHEADS: Fact[] = [
  fact('Fixed production overheads are absorbed on the basis of normal capacity.', 'Fixed production overheads are absorbed on the basis of licensed capacity.', 'Then the cost of a unit does not rise merely because the plant was idle.'),
  fact('Variable production overheads are absorbed on actual production.', 'Variable production overheads are absorbed on installed capacity.', 'They arise only with what is really made.'),
  fact('Administration of the works belongs to production overheads.', 'Administration of the works belongs to administrative overheads.', 'Administrative overheads are those of the general management of the entity.'),
  fact('Under-absorbed overheads are shown in the reconciliation statement.', 'Under-absorbed overheads are added to the value of the closing stock.', 'The gap explains a part of the difference between costing and financial profit.'),
  fact('Overheads are shared by cause and effect, or by the benefits received.', 'Overheads are shared by the sales value of the products in every case.', 'These two principles guide every basis of sharing.'),
  fact('A stand-by facility is shared by the benefits expected from it.', 'A stand-by facility is shared by the hours for which it really ran.', 'It is kept ready for all who may need it, even if they do not use it.'),
  fact('Recoveries above the total production overheads are treated as other income.', 'Recoveries above the total production overheads are shown as negative overheads.', 'Overheads can be reduced to nil, and the rest is income.'),
  fact('The finance part of a finance lease is kept out of administrative overheads.', 'The whole rental of a finance lease is an administrative overhead.', 'The finance part goes with interest and financing charges. Rent of an operating lease is included in full.'),
  fact('The cost of a repair job done in our own workshop is a part of overheads.', 'The cost of a repair job done in our own workshop is no overhead, as nobody is paid.', 'Material, pay and expenses used for the job are its cost.'),
];

const overheads = factTemplate({
  id: 'C13.true-about-overheads', conceptId: 'c5', difficulty: 'medium', about: 'overheads under CAS 3 and CAS 11', facts: OVERHEADS,
  hints: ['For fixed cost think of normal capacity, for variable cost of actual output.'],
});

const basis = classifyTemplate({
  id: 'C13.basis-for-sharing',
  conceptId: 'c5',
  difficulty: 'medium',
  cats: {
    direct: { label: 'Assigned directly to one cost object', means: 'A cost that can be traced at a sensible expense is not shared at all.' },
    use: { label: 'Shared on actual use', means: 'Shared services are charged by the use each activity made of them.' },
    ready: { label: 'Shared on readiness to serve', means: 'Shared infrastructure is charged by the capacity kept ready for each user.' },
    rational: { label: 'Shared on a general basis, such as turnover', means: 'Costs of general management have no measure of use, so a rational basis is chosen.' },
  },
  ask: 'How does CAS 11 want this cost of the head office to be assigned?',
  hints: ['Can you trace it? If not, can you measure use? If not, was capacity kept ready?'],
  items: [
    item('A lawyer is engaged for the licence of one product alone.', 'direct', 'use', 'It can be traced to that product.'),
    item('Head office insures the plant of one division under a separate policy.', 'direct', 'rational', 'The premium belongs to that division only.'),
    item('Travel of an office team to set up one new branch.', 'direct', 'rational', 'The trip was made for that branch only.'),
    item('A payroll section counts the pay slips it prepares for each division.', 'use', 'rational', 'The number of slips measures the service really used.'),
    item('A car pool records the kilometres it runs for each department.', 'use', 'ready', 'Kilometres measure the actual use of the shared service.'),
    item('A printing room logs the pages printed for each department.', 'use', 'rational', 'Pages measure what each department used.'),
    item('A data centre reserves a fixed share of its servers for each division.', 'ready', 'use', 'The space is kept for the division whether it is used or not.'),
    item('A shared conference block has rooms set aside for each division all year.', 'ready', 'rational', 'Infrastructure that is kept ready is charged by what is kept.'),
    item('A leased data line gives each unit an agreed speed at all times.', 'ready', 'use', 'The agreed speed is available even if little is sent.'),
    item('Pay of the managing director’s office.', 'rational', 'use', 'Nobody can measure how much each unit used it, so a base such as turnover or headcount is chosen.'),
    item('Cost of the board meetings of the company.', 'rational', 'ready', 'It is general management for all units together.'),
    item('Pay of the company secretary’s department.', 'rational', 'direct', 'It serves the entity as a whole, and its use cannot be measured.'),
  ],
});

// ---------------------------------------------------------------- c6

const UTILITIES: Fact[] = [
  fact('Each kind of utility is a cost object of its own.', 'All utilities together are one cost object.', 'Steam, power and water have different users and different costs.'),
  fact('The cost of carrying a utility to its users is a part of its cost.', 'The cost of carrying a utility to its users is a selling overhead.', 'Power is useful only when it reaches the machine.'),
  fact('Power made for our own use bears no general administrative overheads.', 'Power made for our own use bears a share of the marketing overheads.', 'Its cost is made up of material, pay, direct expenses and factory overheads.'),
  fact('Power sent to another company bears a share of administrative overheads.', 'Power sent to another company bears only the cost of its fuel.', 'Transfers between companies carry that share and the cost of distribution.'),
  fact('Money from power supplied to outsiders is deducted from the cost of power.', 'Money from power supplied to outsiders is added to the sales of the product.', 'Recoveries bring down the net cost of the utility.'),
  fact('Preventive and breakdown maintenance are treated as separate activities.', 'Preventive and breakdown maintenance are always shown as one sum.', 'They have different causes. If the amounts matter, each is measured by itself.'),
  fact('A major overhaul is spread over the time that benefits from it.', 'A major overhaul is charged in full to the month in which it is done.', 'It restores the asset for several periods.'),
  fact('Spares that only keep an asset at its old standard are repair cost.', 'Spares that only keep an asset at its old standard are added to the asset.', 'Nothing is gained beyond the performance assessed before.'),
  fact('A repair bill includes the spares we hand to the contractor.', 'A repair bill excludes the spares we hand to the contractor.', 'All the resources used for the job are its cost.'),
  fact('Repairs after a major flood are kept out of the cost of repairs.', 'Repairs after a major flood are spread over the good units of the year.', 'The flood is an abnormal event.'),
];

const utilities = factTemplate({
  id: 'C13.true-about-utilities-and-repairs', conceptId: 'c6', difficulty: 'medium', about: 'utilities (CAS 8) and repairs (CAS 12)', facts: UTILITIES,
  hints: ['Which resources were used, for whom, and for how long will the benefit last?'],
});

// ---------------------------------------------------------------- c7

const SUPPLY: Fact[] = [
  fact('Material that a customer supplies free is included in the cost under CAS 4.', 'Material that a customer supplies free is left out of the cost under CAS 4.', 'The cost must show all the resources used, whoever paid for them.'),
  fact('The cost of a customer’s free mould is spread over the goods made with it.', 'The cost of a customer’s free mould is charged in full to the first lot.', 'It serves many units, so its amortised cost is taken.'),
  fact('CAS 4 uses normal capacity or actual use, whichever is higher.', 'CAS 4 uses normal capacity or actual use, whichever is lower.', 'Idle capacity must not raise the cost, and a busy period may lower it.'),
  fact('A royalty for the use of a brand is not a cost of production.', 'A royalty for the use of a technology is not a cost of production.', 'Technology serves the making of the goods. A brand serves their sale.'),
  fact('Interest is not a part of the cost of production under CAS 4.', 'Interest is a part of the cost of production under CAS 4.', 'Finance cost is kept apart from the cost of making goods.'),
  fact('Inward freight is a part of the cost of buying materials.', 'Inward freight is a part of the cost of sales.', 'Outward freight is the one that goes to the cost of sales.'),
  fact('Freight per unit is a weighted average that allows for distance.', 'Freight per unit is a simple average of the rates of all routes.', 'A route that carries more, or carries further, must count for more.'),
  fact('A basis chosen for sharing outward freight is followed consistently.', 'A basis for sharing outward freight is chosen afresh in each month.', 'Weight, volume or tonne-kilometres may be chosen, and then kept.'),
  fact('Own lorries: drivers, fuel, tyres, repairs and depreciation are all counted.', 'Own lorries: only the fuel is counted, as the rest would arise anyway.', 'The full operating cost of the fleet is the cost of transport.'),
  fact('Net value of a by-product is credited to the main product.', 'Net value of a by-product is added to the cost of the main product.', 'What it brings in lowers the cost of the product it comes with.'),
];

const supply = factTemplate({
  id: 'C13.true-about-supply-and-transport', conceptId: 'c7', difficulty: 'medium', about: 'cost of production (CAS 4) and transport (CAS 5)', facts: SUPPLY,
  hints: ['CAS 4 wants the cost of all resources in the goods. CAS 5 wants a fair average.'],
});

// ---------------------------------------------------------------- c8

const common = classifyTemplate({
  id: 'C13.common-treatment',
  conceptId: 'c8',
  difficulty: 'easy',
  cats: {
    include: { label: 'Included in the cost of the period', means: 'Normal costs of the period, and normal losses, are included.' },
    deduct: { label: 'Deducted from the related cost', means: 'Subsidies, grants, refunds and recoveries reduce the cost they relate to.' },
    exclude: { label: 'Left out of the cost', means: 'Abnormal costs, penalties, finance cost and imputed cost are left out.' },
    spread: { label: 'Spread over the periods or units that benefit', means: 'One-time payments with a lasting benefit are amortised.' },
  },
  ask: 'What is the common treatment under the standards on elements of cost?',
  hints: ['Normal or abnormal? Paid out or received? For one period or for many?'],
  items: [
    item('A grant received towards the training wages of new workers.', 'deduct', 'exclude', 'A grant reduces the cost to which it relates.'),
    item('Rent recovered from a neighbour who shares our water plant.', 'deduct', 'include', 'A recovery reduces the cost of the utility.'),
    item('Price refund from a supplier of spares.', 'deduct', 'exclude', 'The spares cost less than was first billed.'),
    item('Damages paid to a third party for an accident.', 'exclude', 'include', 'Fines, penalties and damages never enter cost.'),
    item('Rent assumed for a workshop that the firm owns.', 'exclude', 'include', 'It is an imputed cost. The standards keep it out, though a manager may still use it in a decision.'),
    item('Cost of clearing the yard after an earthquake.', 'exclude', 'spread', 'It is abnormal.'),
    item('Interest on a loan for a new boiler, when the cost of steam is found.', 'exclude', 'include', 'Finance cost is kept apart from the cost of every element.'),
    item('Lump sum paid for a technique that will serve 5 lakh units.', 'spread', 'include', 'Each unit bears its share of a one-time payment.'),
    item('Overhaul of a turbine, done once in five years.', 'spread', 'include', 'The benefit lasts until the next overhaul.'),
    item('Compensation under a voluntary retirement scheme.', 'spread', 'exclude', 'Later years save wages because of it, so they bear it.'),
    item('Packing material spoilt in ordinary handling.', 'include', 'exclude', 'A normal loss is a part of the cost of the good output.'),
    item('A price variance on standard cost material that arose in ordinary trading.', 'include', 'exclude', 'Variances with normal reasons bring standard cost back to actual cost.'),
    item('Wages for tea breaks.', 'include', 'exclude', 'It is normal idle time.'),
  ],
});

const RULES: Fact[] = [
  fact('A subsidy on wages is deducted from employee cost.', 'A subsidy on wages is shown as other income in the cost sheet.', 'A subsidy reduces the cost to which it relates.'),
  fact('Penalties are left out of cost and disclosed if they are material.', 'Penalties are added to cost and need no mention.', 'They are no part of the cost of any element, and the reader should know of them.'),
  fact('An abnormal cost is left out if it is material and can be measured.', 'An abnormal cost is spread over the good units if it is material.', 'Spreading it would make the cost of the period unfit for comparison.'),
  fact('A cash discount does not reduce the cost of a purchase.', 'A cash discount reduces the cost of a purchase like a trade discount.', 'It rewards early payment and is a matter of finance.'),
  fact('An accounting principle may change if a law or a standard asks for it.', 'An accounting principle may change whenever that lowers the cost.', 'The other good reason is a more fitting presentation.'),
  fact('A material change of method is disclosed with its effect.', 'A material change of method is disclosed only if it raises the cost.', 'If the effect cannot be found, that too is stated.'),
  fact('Disclosure may be in the statement, in a footnote or in a separate schedule.', 'Disclosure is made in a letter to the managers and not in the statement.', 'Any of these three places will do.'),
  fact('Imputed cost is kept out of the elements of cost.', 'Imputed cost is included in every element of cost.', 'It involves no outlay. It may help in decisions, but not in these statements.'),
  fact('An import is valued at the exchange rate on the date of the transaction.', 'An import is valued at the exchange rate on the date of payment.', 'What happens to the rate later is a matter of finance.'),
  fact('Dealings with related parties are disclosed.', 'Dealings with related parties are left out of the cost.', 'They stay in the cost, and the reader is told about them.'),
  fact('An item that is too small to matter need not be disclosed.', 'Every item has to be disclosed, however small it is.', 'Only what is material, significant and measurable is disclosed.'),
];

const rules = statementsTemplate({
  id: 'C13.statements-common-rules', conceptId: 'c8', difficulty: 'complex', about: 'rules that many of the standards share', facts: RULES,
  hints: ['Picture the cost of an ordinary period. Would the item belong in it?'],
});
const rulesTrue = factTemplate({
  id: 'C13.true-common-rules', conceptId: 'c8', difficulty: 'medium', about: 'measurement and disclosure under the standards', facts: RULES,
  hints: ['Think of the reader: which cost is comparable, and what has to be explained?'],
});
const tfRules = tfTemplate({ id: 'C13.tf-common-rules', conceptId: 'c8', difficulty: 'easy', facts: RULES, hints: ['Does the item belong to an ordinary period?'] });

export const wordTemplates: Template[] = [
  ...[which, numbers, family, capacity, capacityThree, material, people, overheads, basis, utilities, supply, common, rules, rulesTrue].map((t) => twoMarks(t)),
  tfRules,
];
