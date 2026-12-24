/**
 * C30 word templates: what a single rate gets wrong (c1), activities, pools and drivers (c2), levels of
 * activity (c3), and when activity based costing is worth its cost (c7).
 */
import type { Template } from '../api';
import { twoMarks } from './C22.shared';
import { classifyTemplate, err, fact, factTemplate, item, matchTemplate, pickTemplate, sceneTemplate, statementsTemplate, tfTemplate, type Fact, type Scene } from './costing.shared';

// ---------------------------------------------------------------- c1

const ONE_RATE: Fact[] = [
  fact('A single labour hour rate assumes that all overhead rises and falls with labour hours.', 'A single labour hour rate finds the separate cause of each overhead.', 'One base stands for every cost, whether or not it causes that cost.'),
  fact('A product made in long runs tends to be charged too much under one volume-based rate.', 'A product made in long runs tends to be charged too little under one volume-based rate.', 'It has most of the hours, so it takes most of the set-up and order costs that short runs cause.'),
  fact('A special product made in small lots tends to be charged too little under one volume-based rate.', 'A special product made in small lots tends to be charged too much under one volume-based rate.', 'It has few hours, but each small lot still needs a set-up, orders and checks.'),
  fact('The more overhead there is beside direct labour, the more harm a wrong basis can do.', 'The more overhead there is beside direct labour, the less the choice of basis matters.', 'With a labour rate of 600%, a small error in labour time becomes a large one in overhead.'),
  fact('With one product only, a single rate and activity rates lead to the same overhead per unit.', 'With one product only, a single rate gives a lower overhead per unit than activity rates.', 'All the overhead belongs to the one product, however it is shared.'),
  fact('Changing to activity rates moves overhead from one product to another; the total stays as it was.', 'Changing to activity rates lowers the total overhead of the period.', 'A new way of charging does not by itself save any money.'),
  fact('Direct material and direct labour are charged in the same way under both systems.', 'Direct material is charged by cost drivers under activity based costing.', 'Direct costs are traced to the product already. Only the treatment of overhead changes.'),
  fact('A rate for each department still misleads if its costs are not caused by hours worked.', 'A rate for each department removes every error of a single rate for the whole works.', 'Set-ups or orders inside a department still do not follow its hours.'),
  fact('If every product uses each activity in proportion to its machine hours, a machine hour rate charges overhead correctly.', 'A machine hour rate can never charge overhead correctly.', 'The error comes from products that use the activities in different proportions.'),
  fact('A wrong product cost can lead a firm to push the wrong product or set the wrong price.', 'A wrong product cost does no harm, as long as total cost is right.', 'Prices, product mix and orders are decided product by product.'),
];
const oneRate = factTemplate({ id: 'C30.true-single-rate', conceptId: 'c1', difficulty: 'easy', about: 'charging overhead by one rate and by activities', facts: ONE_RATE, hints: ['Which costs really follow the hours?'] });
const oneRateTf = tfTemplate({ id: 'C30.tf-single-rate', conceptId: 'c1', difficulty: 'easy', facts: ONE_RATE, hints: ['Think of a product made once a year and one made every day.'] });

// ---------------------------------------------------------------- c2

const terms = classifyTemplate({
  id: 'C30.name-the-term',
  conceptId: 'c2',
  difficulty: 'easy',
  cats: {
    activity: { label: 'Activity', means: 'An activity is a piece of work that people and machines do, such as buying or inspecting.' },
    pool: { label: 'Cost pool', means: 'A cost pool is the sum of the costs of one activity.' },
    resource: { label: 'Resource cost driver', means: 'A resource driver measures how much of a resource an activity uses. It carries cost into the pools.' },
    driver: { label: 'Activity cost driver', means: 'An activity driver measures how much of an activity a product or customer uses. It carries cost out of the pools.' },
    object: { label: 'Cost object', means: 'A cost object is whatever we want to know the cost of.' },
  },
  ask: 'Which term of activity based costing fits best?',
  hints: ['Is it work, a sum of money, a measure, or the thing being costed?', 'Two measures: one brings cost into an activity, the other takes it out.'],
  items: [
    item('At a printing works, staff check the first ten sheets of every job.', 'activity', 'pool', 'Checking is work done. Its cost would be collected in a pool.'),
    item('Two people in a factory do nothing but chase late deliveries from suppliers.', 'activity', 'object', 'Chasing deliveries is a piece of work that uses up resources.'),
    item('The wages, the computer and the paper used in placing purchase orders come to ₹ 4,20,000 a year.', 'pool', 'activity', 'All the costs of one activity have been brought together.'),
    item('The total cost of moving materials, taken from six different ledger accounts, is shown as one figure.', 'pool', 'resource', 'Costs from several accounts are collected for one activity.'),
    item('The units of electricity used by cutting, welding and inspection settle how the bill is divided between them.', 'resource', 'driver', 'It shares a resource among activities, which is the first stage.'),
    item('The hours that a supervisor gives to each of three activities settle how the salary is split among them.', 'resource', 'driver', 'The hours carry a resource, the supervisor, to the activities.'),
    item('The floor space of stores, assembly and packing settles how much of the building rent each of them bears.', 'resource', 'pool', 'Floor space measures how much of the building each activity uses.'),
    item('The number of set-ups that a product has needed settles how much of the cost of setting up it bears.', 'driver', 'resource', 'It carries the cost of an activity to the products, which is the second stage.'),
    item('The number of orders that a customer sends in settles how much of the cost of the sales office that customer bears.', 'driver', 'object', 'Orders measure how much of the activity each customer uses.'),
    item('The hours that inspectors spend on a product settle how much of the cost of inspection it bears.', 'driver', 'resource', 'Here the use of an activity by products is being measured.'),
    item('A bank wants to know what one home loan costs it from the first form to the last instalment.', 'object', 'activity', 'The loan is what is being costed.'),
    item('A distributor finds out what it costs to serve a chain of medical shops for a year.', 'object', 'driver', 'A customer can be costed just like a product.'),
  ],
});

const kinds = classifyTemplate({
  id: 'C30.kind-of-driver',
  conceptId: 'c2',
  difficulty: 'medium',
  cats: {
    transaction: { label: 'Transaction driver', means: 'A transaction driver counts how many times an activity is done.' },
    duration: { label: 'Duration driver', means: 'A duration driver measures how long the activity takes.' },
    intensity: { label: 'Intensity driver', means: 'An intensity driver charges directly for the resources used each time the activity is done.' },
    volume: { label: 'Volume-based driver', means: 'A volume-based driver rises with every unit that is made.' },
  },
  ask: 'What kind of cost driver is used?',
  hints: ['Is the firm counting times, measuring time, charging what each job really used, or following output?'],
  items: [
    item('Every set-up is charged at the same ₹ 1,800, whether it is simple or hard.', 'transaction', 'duration', 'Only the number of set-ups counts, not how long each one took.'),
    item('The cost of the purchase office is charged by the number of orders placed.', 'transaction', 'volume', 'It counts how often the work is done, and orders do not follow units made.'),
    item('Goods inward cost is charged at ₹ 340 for each delivery received.', 'transaction', 'intensity', 'Each delivery counts once, whatever it really cost.'),
    item('A product whose machines take six hours to reset is charged twice as much as one whose machines take three.', 'duration', 'transaction', 'The charge follows the hours of setting up, not the number of set-ups.'),
    item('Inspection is charged at ₹ 260 for each hour that an inspector spends on a batch.', 'duration', 'intensity', 'Time is measured at one rate for every hour.'),
    item('A call centre charges its cost to products by the minutes spent on calls about each.', 'duration', 'transaction', 'Minutes measure how long the activity takes, not how many calls there were.'),
    item('For one hard set-up, the firm charges the product with the expert’s fee and the special tools used for that very set-up.', 'intensity', 'duration', 'The resources used on that occasion are charged directly.'),
    item('A clinic charges each complex operation with the actual staff, gases and equipment used for it.', 'intensity', 'transaction', 'Each case is costed by what it really consumed.'),
    item('Power for the presses is charged by machine hours, and each unit takes a quarter of an hour.', 'volume', 'duration', 'Machine hours move in step with the number of units made.'),
    item('Indirect material is charged at ₹ 3 on each unit made.', 'volume', 'transaction', 'The charge rises with every unit.'),
    item('Supervision is charged as a percentage of direct wages, and wages are paid by the piece.', 'volume', 'intensity', 'Piece wages follow output, so the charge does too.'),
  ],
});

const steps = classifyTemplate({
  id: 'C30.which-step-is-it',
  conceptId: 'c2',
  difficulty: 'easy',
  cats: {
    identify: { label: 'Identify the main activities', means: 'This step finds out what work is done.' },
    pool: { label: 'Collect cost into activity pools', means: 'This step finds what each activity costs.' },
    choose: { label: 'Choose a driver for each activity', means: 'This step settles what causes the cost of an activity.' },
    rate: { label: 'Work out the cost driver rates', means: 'This step divides the cost of a pool by the quantity of its driver.' },
    charge: { label: 'Charge activities to products', means: 'This step multiplies each rate by what a product used.' },
  },
  ask: 'Which step in setting up activity based costing is this?',
  hints: ['The order is: find the work, cost it, find its cause, work out a rate, charge it.'],
  items: [
    item('An accountant walks through the works and lists what the support staff spend their days on.', 'identify', 'choose', 'The accountant is finding out what activities there are.'),
    item('Two very small tasks, printing labels and sticking them on, are joined and treated as one piece of work.', 'identify', 'pool', 'It settles which pieces of work will be costed separately.'),
    item('Storekeepers record how much of their time goes on receiving goods and how much on issuing them, and their wages are split in that way.', 'pool', 'choose', 'The wages are being brought to the activities that use them.'),
    item('Rent, wages and power that belong to packing are added up to ₹ 7,60,000.', 'pool', 'rate', 'The costs of one activity are being collected.'),
    item('The team finds that receiving costs rise with the number of deliveries and not with their weight.', 'choose', 'identify', 'It is looking for what makes the cost of the activity move.'),
    item('After some argument, inspection hours are preferred to the number of inspections, because some checks take much longer.', 'choose', 'charge', 'The measure that best explains the cost is being settled.'),
    item('₹ 7,60,000 is divided by 3,800 parcels packed.', 'rate', 'charge', 'Cost of the pool ÷ quantity of the driver gives the rate.'),
    item('The firm finds that one purchase order costs it ₹ 450.', 'rate', 'pool', 'This is the cost of one unit of the driver.'),
    item('A product that took 26 orders is given 26 × ₹ 450 of ordering cost.', 'charge', 'rate', 'The rate is multiplied by the product’s own use.'),
    item('Each of four products is loaded with ₹ 200 for every parcel packed for it.', 'charge', 'pool', 'The cost leaves the pool and reaches the products.'),
  ],
});

const drivers = matchTemplate({
  id: 'C30.match-activity-and-driver',
  conceptId: 'c2',
  difficulty: 'medium',
  intro: 'Match each activity with the driver that best explains its cost.',
  heads: ['Activity', 'Cost driver'],
  hints: ['For each activity ask: what would make its cost go up?'],
  pairs: [
    ['Production scheduling', 'Number of production runs'],
    ['Buying materials', 'Number of purchase orders'],
    ['Receiving goods from suppliers', 'Number of deliveries received'],
    ['Moving parts inside the works', 'Number of material movements'],
    ['Staff welfare and payroll', 'Number of employees'],
    ['Billing the customers', 'Number of invoices raised'],
    ['Machining of parts', 'Number of machine hours'],
    ['Changing drawings of a product', 'Number of design changes'],
    ['Answering complaints', 'Number of complaints received'],
    ['Visits by sales staff', 'Number of calls on customers'],
  ],
});

// ---------------------------------------------------------------- c3

const LEVELS = {
  unit: { label: 'Unit level', means: 'Unit-level work is done for each unit made.' },
  batch: { label: 'Batch level', means: 'Batch-level work is done once for each batch or order, however many units it has.' },
  product: { label: 'Product level', means: 'Product-level work keeps one product in the range, whatever number is made.' },
  facility: { label: 'Facility level', means: 'Facility-level work keeps the whole works going and belongs to no one product.' },
};
const LEVEL_ITEMS = [
  item('Fixing a compressor into each refrigerator on the line', 'unit', 'batch', 'It is done for every unit.', 'Fixing a compressor into each refrigerator'),
  item('Power used by a press that stamps one plate at a time', 'unit', 'facility', 'Each plate stamped uses more power.', 'Power for a press that stamps one plate at a time'),
  item('Testing every pressure cooker before it is packed', 'unit', 'batch', 'Every single unit is tested.', 'Testing every cooker before it is packed'),
  item('Cleaning the mixing tank before a new colour of paint is made', 'batch', 'unit', 'It is done once for each batch of paint.', 'Cleaning the tank before each new colour'),
  item('Placing a purchase order for the cloth needed for one lot of shirts', 'batch', 'product', 'One order serves the whole lot.', 'Ordering cloth for one lot of shirts'),
  item('Checking the first five pieces of each run', 'batch', 'unit', 'The cost is the same for a run of 50 or of 5,000.', 'Checking the first five pieces of each run'),
  item('Moving a finished lot from the works to the store on one truck', 'batch', 'unit', 'One trip is made for each lot.', 'Taking each finished lot to the store'),
  item('Drawing a new design for one model of ceiling fan', 'product', 'batch', 'It supports one model, however many are made.', 'Designing a new model of fan'),
  item('Keeping the list of parts for a scooter model up to date', 'product', 'facility', 'It is needed as long as that model is made.', 'Keeping the parts list of one scooter model'),
  item('Yearly safety approval that the law requires for one kind of gas stove', 'product', 'facility', 'The approval belongs to one product.', 'Yearly approval of one kind of stove'),
  item('Salary of the works manager', 'facility', 'product', 'The manager serves the whole works.', 'Salary of the works manager'),
  item('Rent and property tax of the factory building', 'facility', 'batch', 'They are paid whatever is made in the building.', 'Rent and property tax of the factory'),
  item('Security guards and gardens of the works', 'facility', 'unit', 'They would be needed with any product range.', 'Security guards of the works'),
];
const levels = classifyTemplate({
  id: 'C30.level-of-an-activity',
  conceptId: 'c3',
  difficulty: 'easy',
  cats: LEVELS,
  ask: 'At which level does this cost arise?',
  hints: ['If one more unit were made, or one more batch, or one more product, or none of these, would the cost change?'],
  items: LEVEL_ITEMS,
});
const levelPick = pickTemplate({
  id: 'C30.pick-an-activity-of-a-level',
  conceptId: 'c3',
  difficulty: 'medium',
  cats: {
    unit: { ...LEVELS.unit, chosen: 'Chose a unit-level cost.' },
    batch: { ...LEVELS.batch, chosen: 'Chose a batch-level cost.' },
    product: { ...LEVELS.product, chosen: 'Chose a product-level cost.' },
    facility: { ...LEVELS.facility, chosen: 'Chose a facility-level cost.' },
  },
  items: LEVEL_ITEMS,
  asks: {
    unit: 'A firm makes the same number of batches as last year, but more units in each. Which cost will rise in step with the units?',
    batch: 'A firm makes the same number of units as last year, but in twice as many batches. Which cost will roughly double?',
    product: 'Which of these costs arises because one particular product is in the range, whatever number of it is made?',
    facility: 'Which of these costs has no driver that links it to units, batches or a single product, so that charging it to products needs an arbitrary basis?',
  },
  hints: ['Name the level of each cost first.'],
});

const LEVEL_FACTS: Fact[] = [
  fact('If the size of each batch is doubled, batch-level cost per unit falls to half.', 'If the size of each batch is doubled, batch-level cost per unit stays the same.', 'The same set-up and orders now serve twice as many units.'),
  fact('Set-up cost is fixed for a batch but varies with the number of batches.', 'Set-up cost varies with the number of units in a batch.', 'A machine is set up once, whether 10 or 1,000 units follow.'),
  fact('Product-level cost can be spread over the units of that product only.', 'Product-level cost should be shared by all the products of the firm.', 'It exists because of one product and would end with it.'),
  fact('Facility-level cost charged to products rests on an arbitrary basis.', 'Facility-level cost has a clear driver that links it to each unit.', 'It keeps the whole works open. No product causes more of it than another.'),
  fact('Many analysts leave facility-level cost out of product costs used for decisions, and deduct it in total.', 'Facility-level cost must be divided equally among the products.', 'An arbitrary share tells nobody anything useful about the product.'),
  fact('Unit-level activities can be charged by volume measures such as machine hours.', 'Unit-level activities must be charged by the number of set-ups.', 'They are done for every unit, so a measure of volume fits them.'),
  fact('An activity at batch level may be charged by the number of runs, orders or movements.', 'An activity at batch level is best charged by units made.', 'These measures count how often the batch-level work is done.'),
  fact('An old volume-based system treats batch and product costs as if they were caused by units.', 'An old volume-based system keeps batch and product costs apart from unit costs.', 'It puts all overhead on one volume measure.'),
  fact('A test made on every unit is a unit-level activity.', 'Testing is always a batch-level activity.', 'The level depends on how often the work is done. A test of a few pieces from each batch would be at batch level.'),
];
const levelStatements = statementsTemplate({ id: 'C30.statements-on-levels', conceptId: 'c3', difficulty: 'complex', about: 'the four levels of activity', facts: LEVEL_FACTS, hints: ['Ask how often each piece of work has to be done.'] });

// ---------------------------------------------------------------- c7

const suitable = pickTemplate({
  id: 'C30.who-gains-most',
  conceptId: 'c7',
  difficulty: 'medium',
  cats: {
    gain: { label: 'Gains from it', means: 'Overhead is high and products use it in different ways.', chosen: 'Chose a firm that would gain from it.' },
    little: { label: 'Gains little', means: 'One rate serves this firm well enough.', chosen: 'Chose a firm that would gain little.' },
  },
  asks: {
    gain: 'Which of these firms would gain most from activity based costing?',
    little: 'Which of these firms would gain least from activity based costing?',
  },
  hints: ['High overhead, varied products and support work that does not follow volume all point towards it.'],
  items: [
    item('A maker of 60 kinds of valve, some in lots of ten and some in lots of ten thousand', 'gain', 'little', 'Small lots cause far more set-ups and orders for each unit than large ones.'),
    item('A private hospital with thirty departments and costs that are mostly shared', 'gain', 'little', 'Patients use very different amounts of costly shared services.'),
    item('A printer with costly machines, few workers, and jobs from wedding cards to telephone books', 'gain', 'little', 'Overhead is high and the jobs differ greatly in what they need.'),
    item('A food company that sells to village shops and to big chains, with very different delivery and selling work', 'gain', 'little', 'The cost of serving customers differs, and volume does not explain it.'),
    item('A bank whose accounts range from simple savings to trade finance', 'gain', 'little', 'The services use the staff and systems in quite different ways.'),
    item('A tailoring unit where hand labour is nine-tenths of the cost and overhead is small', 'little', 'gain', 'Labour can be traced directly, and there is little overhead to share.'),
    item('A brickworks that makes one size of brick all the year round', 'little', 'gain', 'With one product, all overhead belongs to it on any basis.'),
    item('A salt refinery with one grade of salt and overhead that is mainly depreciation', 'little', 'gain', 'There is no second product to share the cost with, and depreciation is hard to cut by managing activities.'),
    item('A small unit that makes two similar pickles in equal batches with equal care', 'little', 'gain', 'Both use the activities alike, so one rate gives almost the same answer.'),
    item('A pump maker whose two models take the same hours, set-ups and orders for each unit', 'little', 'gain', 'The products use every activity in the same proportion.'),
  ],
});

const USES: Fact[] = [
  fact('Activity based costing can be used in banks, hospitals and hotels as well as in factories.', 'Activity based costing can be used only where goods are made.', 'Services too have costly support work and customers who use it unequally.'),
  fact('Some arbitrary sharing remains, for example of rent among the activities.', 'It removes all arbitrary sharing of cost.', 'A building serves many activities, and floor space is only a rough guide.'),
  fact('It should be brought in only if better information is worth more than it costs to collect.', 'It should be brought in by every firm, since accuracy is always worth its cost.', 'Counting drivers and keeping many pools takes time and money.'),
  fact('More pools and drivers may give a truer cost, but the system becomes dearer and harder to follow.', 'More pools and drivers make the system both truer and cheaper.', 'There is a trade-off between accuracy and simplicity.'),
  fact('A cost pool should hold costs that one driver can explain.', 'A cost pool should hold as many different costs as possible.', 'If a pool mixes costs with different causes, its rate misleads.'),
  fact('It shows managers what causes overhead, which helps them to reduce it.', 'It hides what causes overhead, so it is of no use in cost control.', 'Costs fall when the number of set-ups, orders or movements falls.'),
  fact('It can cover selling and distribution work, and not only factory overhead.', 'It is limited to factory overhead.', 'Orders, deliveries and visits are activities too.'),
  fact('It is seldom the best system for valuing stock in published accounts, so many firms use it beside the usual system.', 'A firm that uses it must give up its usual costing system.', 'Published accounts leave selling costs out of stock, while an internal study may include them.'),
  fact('Competitors’ very low prices on a firm’s high-volume goods can be a sign that its own costs are wrongly shared.', 'Competitors’ very low prices prove that they sell below cost.', 'The firm may be loading its simple goods with cost that its special goods cause.'),
  fact('It treats many fixed costs as costs that move with activities in the long run.', 'It treats every cost as fixed for ever.', 'Staff and equipment for set-ups or orders can be changed as the need for them changes.'),
];
const uses = factTemplate({ id: 'C30.true-gains-and-limits', conceptId: 'c7', difficulty: 'medium', about: 'the gains and limits of activity based costing', facts: USES, hints: ['It gives better information, but at a price.'] });
const usesStatements = statementsTemplate({ id: 'C30.statements-on-gains-and-limits', conceptId: 'c7', difficulty: 'complex', about: 'activity based costing', facts: USES, hints: ['Be careful with “always”, “only” and “all”.'] });

const DOUBT: Scene[] = [
  {
    stem: 'A maker of locks sells a plain padlock in millions and a safe lock in dozens. Its books show a thin margin on padlocks and a very fat one on safe locks, though safe locks are priced no higher than those of rivals. Rivals sell padlocks for less than this firm’s cost. What is the most likely reason?',
    correct: 'A volume-based rate loads padlocks with cost that safe locks cause',
    wrong: [
      err('Rivals sell padlocks at a loss to win the market', 'Explained the prices away without checking the firm’s own costs.', 'It is possible, but the fat margin on a hard product points to the way overhead is shared.', true),
      err('Safe locks are cheaper to make, since few of them are made', 'Believed the reported margin.', 'Small lots need more set-ups and checks for each unit, not fewer.'),
      err('Direct material has been charged to the wrong product', 'Blamed the direct costs.', 'Material is traced to each lock. The doubt lies in the overhead.'),
    ],
    why: 'A difficult product with a high margin at an ordinary price, and a simple one that rivals sell for less, are the usual signs that overhead is shared by volume.',
  },
  {
    stem: 'Under a labour hour rate, a department head is praised for cutting labour hours by 10%, since the overhead charged to the department falls too. The total overhead of the works has not changed. What does this show?',
    correct: 'The rate rewards fewer labour hours, not less overhead',
    wrong: [
      err('Cutting labour hours has saved overhead', 'Took a smaller charge for a smaller cost.', 'The overhead has only moved to other departments.', true),
      err('The overhead rate must have been set too low', 'Looked at the level of the rate.', 'Any rate per labour hour would have the same effect.'),
      err('The head should be charged with direct cost only', 'Gave up on overhead altogether.', 'The head does cause some overhead. It needs a driver that follows the cause.'),
    ],
    why: 'A charge by labour hours makes managers save hours, even when the cost comes from set-ups, orders or machines.',
  },
  {
    stem: 'After a change to activity based costing, the cost of a new product, made in trial lots, rises from ₹ 300 to ₹ 900 a unit. The sales head wants to drop it. What should the accountant point out?',
    correct: 'Cost per unit is high while lots are small, and may fall as sales grow',
    wrong: [
      err('Activity based costing must not be used for new products', 'Rejected the method because its answer was unwelcome.', 'The figure is true for the present small lots. The mistake would be to expect it to last.', true),
      err('The product should be dropped at once, as its true cost is now known', 'Took today’s cost for the cost in future.', 'Batch and product costs per unit fall sharply once lots are larger.'),
      err('The old figure of ₹ 300 is right for new products', 'Went back to the misleading figure.', 'It left out most of the set-ups and design work that the product causes.'),
    ],
    why: 'Trial lots carry the cost of set-ups and design over very few units. That is a reason to plan for larger lots, not by itself a reason to stop.',
  },
  {
    stem: 'An accountant puts inspection and machine repair in one pool and charges both by the number of inspections. Repairs depend on machine hours. What is wrong?',
    correct: 'The pool mixes costs with different causes, so its rate misleads',
    wrong: [
      err('Nothing is wrong, since both costs are factory overhead', 'Pooled the costs by department and not by cause.', 'A driver must explain all the cost in its pool.', true),
      err('Inspection cannot have a cost driver', 'Denied a clear driver.', 'The number of inspections, or inspection hours, explains it well.'),
      err('A pool may hold the cost of one ledger account only', 'Made the rule too narrow.', 'A pool often draws on many accounts, as long as one driver explains them.'),
    ],
    why: 'A good pool is homogeneous: one driver explains all of it. Products that need many inspections would here pay for repairs they did not cause.',
  },
  {
    stem: 'A works charges every set-up at ₹ 2,000. Set-ups for plain rods take 20 minutes, and those for threaded rods take four hours. Which change would improve the costs most?',
    correct: 'Charge by set-up hours in place of the number of set-ups',
    wrong: [
      err('Charge set-ups by the number of units made in each run', 'Went back to a volume measure.', 'A set-up costs the same for 50 rods as for 5,000.', true),
      err('Charge set-ups to plain rods only', 'Freed the product that uses most of the activity.', 'Threaded rods take far more time to set up.'),
      err('Leave set-ups out of product cost', 'Left out a real cost.', 'Products cause the set-ups, so they should bear them.'),
    ],
    why: 'When some set-ups take much longer than others, time explains the cost better than a count does. A duration driver replaces a transaction driver.',
  },
  {
    stem: 'A study finds 140 activities in a works of 200 people. The finance head plans a pool and a driver for each. What is the best advice?',
    correct: 'Join small activities that share a driver, and cost only the main ones',
    wrong: [
      err('Go ahead with them all, since more pools always mean better decisions', 'Forgot the cost of the system.', 'Counting 140 drivers may cost more than the truer figures are worth.', true),
      err('Give up, and keep one rate for the whole works', 'Went from one extreme to the other.', 'A handful of well-chosen pools often removes most of the error.'),
      err('Use one driver for all 140 pools', 'Kept the pools and lost their purpose.', 'With one driver the result is the same as with a single rate.'),
    ],
    why: 'Accuracy has to be weighed against cost and simplicity. Activities with the same driver give the same answer when they are pooled together.',
  },
  {
    stem: 'After the change to activity based costing, the total profit of a firm for the year is the same as before, though the profits of its products are quite different. No stock was held. The owner asks whether something is wrong. What is the right answer?',
    correct: 'No: the same overhead has only been shared in another way',
    wrong: [
      err('Yes: a better costing system should raise total profit at once', 'Expected a method of sharing to save money.', 'Profit rises only when managers act on the new figures.', true),
      err('Yes: the profit of each product should also be unchanged', 'Missed the purpose of the change.', 'If product profits did not change, there would have been no need for a new system.'),
      err('No: activity based costing leaves overhead out of profit', 'Thought that overhead disappears.', 'All the overhead is still charged, through more drivers.'),
    ],
    why: 'Without stock, total cost and total profit do not depend on how overhead is shared. The gain comes later, from better prices, product mix and less waste.',
  },
  {
    stem: 'A charity runs a hostel and a school in one building. Rent is 80% of its shared cost. A trustee expects activity based costing to give the exact cost of a pupil. What should the accountant say?',
    correct: 'Rent has no true driver here, so its share will still be a judgement',
    wrong: [
      err('The cost of a pupil will be exact, once rent has been given a driver', 'Expected complete accuracy.', 'Rent keeps the whole place open. Any split of it is only reasonable, never exact.', true),
      err('A charity cannot use activity based costing', 'Limited the method to business.', 'Any body with shared costs can use it. The difficulty here is the kind of cost.'),
      err('The rent should be charged to the hostel alone', 'Loaded one user with the whole cost.', 'The school uses the building too.'),
    ],
    why: 'Facility-level cost such as rent does not arise from any one activity. Where it is most of the overhead, the method adds little.',
  },
];
const doubts = sceneTemplate({ id: 'C30.what-the-figures-suggest', conceptId: 'c1', difficulty: 'complex', scenes: DOUBT, hints: ['What really causes the overhead, and does the driver follow it?'] });

export const wordTemplates: Template[] = [oneRate, terms, steps, levels, kinds, drivers, levelPick, suitable, uses, levelStatements, usesStatements, doubts, oneRateTf].map((t) => twoMarks(t as Template) as Template);
